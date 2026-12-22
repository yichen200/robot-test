import subprocess,sys,urllib.request as u,json,time,unittest,socket,base64
from pathlib import Path
class Test(unittest.TestCase):
    def start(self,n,short=False):
        with socket.socket() as sock:
            sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
        self.url='http://127.0.0.1:'+str(port)
        p=subprocess.Popen([sys.executable,str(Path(__file__).with_name('server.py')),'--red',str(n),'--port',str(port)]+(['--demo-timeout','1.5'] if short else []),stdout=subprocess.PIPE,text=True)
        self.addCleanup(p.stdout.close);self.addCleanup(p.wait);self.addCleanup(p.terminate)
        self.key=p.stdout.readline().split()[-1]
        assert b'Robot Lab' in u.urlopen(self.url).read()
    def req(self,path='state',msg='',key=None):
        return json.load(u.urlopen(u.Request(self.url+'/'+path,msg.encode(),{'X-Key':key or self.key}),timeout=3))
    def finish(self):
        for i in range(100):
            s=self.req()
            if not s['busy']:
                for _,_,img in s['events']:
                    if img:assert base64.b64decode(img).startswith(b'\xff\xd8')
                return s['events']
            time.sleep(.1)
        self.fail('timeout')
    def test_delivery(self):
        self.start(1);self.req('send','把红块送到实验室并拍照')
        e=self.finish();self.assertEqual(sum(bool(x[2]) for x in e),2)
        self.assertIn('目的地',e[-1][1])
    def test_missing(self):
        self.start(0);self.req('send','deliver the red block to lab a');self.assertIn('不抓取',self.finish()[-1][1])
    def test_duplicate(self):
        self.start(2);self.req('send','把红块送到实验室并拍照');self.assertIn('不抓取',self.finish()[-1][1])
    def test_cancel(self):
        self.start(1)
        for args,code in [(('state','','bad'),403),(('send','不要巡检生产区'),400)]:
            with self.assertRaises(u.HTTPError) as e:self.req(*args)
            self.assertEqual(e.exception.code,code)
        self.req('send','inspect production')
        with self.assertRaises(u.HTTPError) as e:self.req('send','return home')
        self.assertEqual(e.exception.code,409)
        self.req('stop');self.assertIn('未完成',self.finish()[-1][1])
    def test_heartbeat(self):
        self.start(1,True);self.req("send","把红块送到实验室并拍照")
        time.sleep(2.2)
        self.assertTrue(any("心跳超时" in row[1] for row in self.finish()))
    def test_inspection(self):
        self.start(1)
        for task in ['巡检生产区','inspect lab a','盘点装卸区','返回起点']:
            self.req('send',task);self.assertEqual(self.finish()[-1][1],'任务结束')
if __name__=='__main__':unittest.main()
