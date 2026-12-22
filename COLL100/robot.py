"""A1 Pro adapter for supervised, fixed-fixture teaching only."""
import math,time,io,sys,select,json
from pathlib import Path
import rclpy
from rclpy.action import ActionClient
from rclpy.qos import qos_profile_sensor_data
from nav2_msgs.action import NavigateToPose
from sensor_msgs.msg import CompressedImage
from action_msgs.msg import GoalStatus
from PIL import Image

def approve(text,c):
    if not sys.stdin.isatty():raise RuntimeError('真机需要前台交互终端')
    import termios
    termios.tcflush(sys.stdin,termios.TCIFLUSH)
    print(text,'确认现场安全后输入 YES，否则回车取消',flush=True)
    for _ in range(600):
        if c.is_set():break
        if select.select([sys.stdin],[],[],.1)[0]:
            if sys.stdin.readline().strip()=='YES' and not c.is_set():return
            break
    raise RuntimeError('未授权或超时')

class Robot:
    def __init__(self,cfg):
        rclpy.init(args=[])
        self.cfg=cfg;self.node=rclpy.create_node('coll100')
        self.nav=ActionClient(self.node,NavigateToPose,'/navigate_to_pose')
        self.frame=None;self.fault=False
        self.sub=self.node.create_subscription(CompressedImage,cfg['camera'],self.receive,qos_profile_sensor_data)
        self.pub=None
        if any(cfg['arm'].values()):
            from dofbot_pro_interface.msg import ArmJoints
            self.msg=ArmJoints
            self.fields=ArmJoints.get_fields_and_field_types()
            self.pub=self.node.create_publisher(ArmJoints,'/arm6_joints',1)
            for step in ('pick','place'):
                rows=cfg['arm'][step]
                if not 1<=len(rows)<=20:raise ValueError('请完整示教两套动作')
                for row in rows:self.message(row)
    def receive(self,m):
        self.frame=(m.header.stamp.sec*10**9+m.header.stamp.nanosec,bytes(m.data))
    def wait(self,f,t,c=None):
        end=time.monotonic()+t
        while not f.done():
            if time.monotonic()>end or (c and c.is_set()):raise RuntimeError('超时或取消')
            rclpy.spin_once(self.node,timeout_sec=.08)
        return f.result()
    def go(self,z,c):
        if self.fault:raise RuntimeError('导航状态未确认，请现场停止并重启系统')
        point=self.cfg['points'][z]
        if not point:raise RuntimeError('未记录点位 '+z)
        if z=='dock' and not self.pub:print('仅可巡检，未启用机械臂')
        x,y,yaw=point
        if not all(math.isfinite(v) for v in point):raise ValueError('点位无效')
        if not self.nav.wait_for_server(timeout_sec=3):raise RuntimeError('Nav2 未就绪')
        approve('允许车辆前往 '+z+' '+str(point)+'？检查定位、路径、急停及机械臂收纳。',c)
        g=NavigateToPose.Goal();g.pose.header.frame_id='map'
        g.pose.header.stamp=self.node.get_clock().now().to_msg()
        pos=g.pose.pose;pos.position.x=float(x);pos.position.y=float(y)
        pos.orientation.z=math.sin(yaw/2);pos.orientation.w=math.cos(yaw/2)
        if c.is_set():raise RuntimeError('取消')
        self.fault=True
        try:h=self.wait(self.nav.send_goal_async(g),4)
        except Exception:
            print('目标状态未知！立即现场急停',flush=True);raise
        if not h.accepted:
            self.fault=False;raise RuntimeError('目标被拒绝')
        result=h.get_result_async()
        try:r=self.wait(result,100,c)
        except Exception:
            print('请求停止导航，现场检查',flush=True)
            try:
                self.wait(h.cancel_goal_async(),2)
                self.wait(result,2)
                self.fault=False
            except Exception:print('取消未确认！立即现场急停',flush=True)
            raise
        self.fault=False
        if r.status!=GoalStatus.STATUS_SUCCEEDED:raise RuntimeError('导航未成功')
    def photo(self,z,c):
        if c.wait(.6):raise RuntimeError('取消')
        start=self.node.get_clock().now().nanoseconds;self.frame=None
        end=time.monotonic()+5
        while time.monotonic()<end and not c.is_set():
            rclpy.spin_once(self.node,timeout_sec=.1)
            if self.frame and start<self.frame[0]<=self.node.get_clock().now().nanoseconds:
                return Image.open(io.BytesIO(self.frame[1])).convert('RGB')
        raise RuntimeError('无新图像，检查压缩话题、时间戳和相机')
    def message(self,row):
        if len(row)!=7 or any(type(v)!=int or not 0<=v<=180 for v in row[:6]) or type(row[6])!=int or not 1500<=row[6]<=5000:
            raise ValueError('动作需六个整数角度及1500–5000毫秒')
        m=self.msg()
        if 'joint1' in self.fields and 'time' in self.fields:
            for i,v in enumerate(row[:6],1):
                k='joint'+str(i);setattr(m,k,float(v) if self.fields[k] in ('float','double','float32','float64') else v)
            m.time=row[6]
        elif 'joints' in self.fields and 'run_time' in self.fields:
            m.joints=list(map(float,row[:6]));m.run_time=row[6]
        else:raise ValueError(str(self.fields))
        return m
    def arm(self,step,c):
        if not self.pub:raise RuntimeError('未启用机械臂')
        approve(step+' 请确认停车、治具对齐、夹爪位置、物品与净空。',c)
        if self.pub.get_subscription_count()!=1:raise RuntimeError('机械臂订阅数不为1')
        for row in self.cfg['arm'][step]:
            if c.is_set():raise RuntimeError('取消')
            self.pub.publish(self.message(row))
            if c.wait(row[6]/1000+.6):raise RuntimeError('已发出的动作可能继续，请现场急停')
        approve('请目视确认 '+step+' 成功且机械臂回到行驶姿态。',c)

if __name__=='__main__':
    from tf2_ros import Buffer,TransformListener
    path=Path(__file__).with_name('config.json')
    cfg=json.loads(path.read_text())
    z=sys.argv[1]
    if z not in cfg['points']:sys.exit('home / plant / lab / dock')
    rclpy.init();n=rclpy.create_node('coll100_teach')
    buf=Buffer();listener=TransformListener(buf,n)
    end=time.monotonic()+3
    while time.monotonic()<end:rclpy.spin_once(n,timeout_sec=.1)
    tf=buf.lookup_transform('map',cfg['base'],rclpy.time.Time())
    if abs(n.get_clock().now().nanoseconds-rclpy.time.Time.from_msg(tf.header.stamp).nanoseconds)>2e9:sys.exit('TF stale')
    t=tf.transform.translation;q=tf.transform.rotation
    pose=[t.x,t.y,math.atan2(2*(q.w*q.z+q.x*q.y),1-2*(q.y*q.y+q.z*q.z))]
    print(z,pose)
    if input('Save YES? ')=='YES':
        cfg['points'][z]=pose;path.write_text(json.dumps(cfg,indent=2))
