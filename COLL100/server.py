import argparse,json,threading,secrets,time,hmac
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from mission import Sim,parse,mission
p=argparse.ArgumentParser()
p.add_argument('--bind',default='127.0.0.1')
p.add_argument('--port',type=int,default=8080)
p.add_argument('--real',action='store_true')
p.add_argument('--red',type=int,choices=[0,1,2],default=1)
p.add_argument('--demo-timeout',type=float,default=5)
a=p.parse_args()
timeout=5 if a.real else a.demo_timeout
root=Path(__file__).resolve().parent
cfg=json.loads((root/'config.json').read_text())
if a.real:
    from robot import Robot
    hw=Robot(cfg)
else:hw=Sim(a.red)
token=secrets.token_hex(8)
lock=threading.RLock()
events=[];running=False;last=0;cancel=threading.Event()
def log(msg,img=None):
    with lock:
        print(msg,flush=True)
        events.append([time.strftime('%H:%M:%S'),msg,img])
        del events[:-16]
def run(t):
    global running
    try:mission(hw,t,cancel,log,cfg['roi'])
    except Exception as e:log('暂停 / 未完成 · '+str(e))
    finally:
        with lock:running=False
def watch():
    while True:
        time.sleep(.25)
        with lock:
            if running and time.monotonic()-last>timeout and not cancel.is_set():
                cancel.set();log('手机心跳超时，已请求取消')
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def reply(self,data,status=200):
        html=isinstance(data,bytes)
        if not html:data=json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type',('text/html' if html else 'application/json')+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers();self.wfile.write(data)
    def do_GET(self):
        if self.path=='/':return self.reply((root/'index.html').read_bytes())
        self.reply({},404)
    def do_POST(self):
        global last,running
        if not hmac.compare_digest(self.headers.get('X-Key','').encode(),token.encode()):return self.reply('配对码错误',403)
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<=n<=512:raise ValueError()
            msg=self.rfile.read(n).decode()
        except ValueError:return self.reply('格式错误',400)
        with lock:
            if self.path=='/state':
                last=time.monotonic()
                return self.reply(dict(real=a.real,busy=running,events=list(events)))
            if self.path=='/stop':
                cancel.set();log('收到取消请求，请现场核实');return self.reply('已请求取消')
            if self.path!='/send':return self.reply({},404)
            if running:return self.reply('已有任务',409)
            try:t=parse(msg)
            except ValueError as e:return self.reply(str(e),400)
            running=True;last=time.monotonic();cancel.clear();log('收到 · '+msg)
            threading.Thread(target=run,args=(t,),daemon=True).start()
            self.reply('已接收')
s=ThreadingHTTPServer((a.bind,a.port),Handler)
print('REAL' if a.real else 'SIM',a.bind,a.port,'KEY',token,flush=True)
threading.Thread(target=watch,daemon=True).start()
try:s.serve_forever()
except KeyboardInterrupt:
    cancel.set()
    for _ in range(60):
        if not running:break
        time.sleep(.1)
