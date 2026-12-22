"""Shared controller. No shell commands or arbitrary model outputs from clients."""
import io,base64
from PIL import Image,ImageDraw

def parse(s):
    s=' '.join(s.lower().strip(' .。').split())
    for k,terms in {
        'plant':['巡检生产区','inspect production','inspect the production room','检查生产区并拍照'],
        'lab':['巡检实验室','inspect lab a','inspect laboratory a','检查实验室并拍照'],
        'dock':['盘点装卸区','count red blocks','inspect loading area'],
        'move':['把红块送到实验室并拍照','deliver the red block to lab a','把红块从装卸区送到实验室'],
        'home':['返回起点','return home']}.items():
        if s in terms:return k
    raise ValueError('未识别，未执行。请使用下方示例完整指令。')

def analyze(im,box):
    im=im.convert('RGB')
    im.thumbnail((800,600))
    w,h=im.size
    x,y,a,b=[round(v*d) for v,d in zip(box,(w,h,w,h))]
    crop=im.crop((x,y,a,b)).resize((160,120))
    red={i for i,(r,g,b1) in enumerate(crop.getdata()) if r>105 and r>1.65*g and r>1.65*b1}
    draw=ImageDraw.Draw(im)
    draw.rectangle((x,y,a,b),outline='yellow',width=2)
    count=0
    while red:
        stack=[red.pop()]; pts=[]
        while stack:
            i=stack.pop();u,v=i%160,i//160;pts.append((u,v))
            for j in (i-160,i+160,i-1 if u else -1,i+1 if u<159 else -1):
                if j in red:red.remove(j);stack.append(j)
        if len(pts)<100:continue
        count+=1
        xs,ys=zip(*pts)
        draw.rectangle((x+min(xs)*(a-x)/160,y+min(ys)*(b-y)/120,x+(max(xs)+1)*(a-x)/160,y+(max(ys)+1)*(b-y)/120),outline='cyan',width=3)
    f=io.BytesIO();im.save(f,'JPEG',quality=82)
    return count,base64.b64encode(f.getvalue()).decode()

class Sim:
    def __init__(self,n):
        self.n=n;self.loaded=False;self.delivered=False
    def go(self,z,c):
        if c.wait(1):raise RuntimeError('取消')
    def photo(self,z,c):
        im=Image.new('RGB',(640,360),'#25394d');d=ImageDraw.Draw(im)
        d.text((20,16),'SIMULATION   /   '+z.upper(),fill='white')
        d.rectangle((50,100,590,290),fill='#97a9b8')
        n={'dock':self.n,'plant':1,'lab':int(self.delivered)}.get(z,0)
        for i in range(n):d.rectangle((125+i*120,155,185+i*120,220),fill='#da3232')
        d.rectangle((455,155,515,220),fill='#274adc')
        return im
    def arm(self,step,c):
        if c.wait(.6):raise RuntimeError('取消')
        if step=='pick':self.n-=1;self.loaded=True
        else:self.delivered=True;self.loaded=False

def mission(hw,task,c,log,roi):
    def check():
        if c.is_set():raise RuntimeError('任务中断，请核实车体与机械臂状态')
    def visit(z):
        check();log('前往 '+z);hw.go(z,c);check();log('导航到达 '+z)
    def see(z):
        check();n,img=analyze(hw.photo(z,c),roi);check()
        log(f'{z} · 黄框内红色连通区域 {n} 个，青框标出。请核对原场景。',img)
        return n
    if task!='move':
        visit(task)
        if task!='home':see(task)
        log('任务结束');return
    if hasattr(hw,'pub') and (not hw.pub or not hw.cfg['points']['lab']):raise RuntimeError('配送前请配置机械臂及实验室点位')
    visit('dock')
    if see('dock')!=1:raise RuntimeError('红色目标不唯一或缺失，不抓取')
    check();hw.arm('pick',c);check()
    log('抓取步骤结束，前往交付点')
    visit('lab');hw.arm('place',c);check()
    if see('lab')!=1:raise RuntimeError('交付画面不符合预期，请人工核对')
    log('目的地可见一个红色区域，请人工确认是否为指定物品')
