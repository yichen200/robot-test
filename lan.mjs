import { WebSocketServer } from 'ws'
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import {networkInterfaces} from 'node:os'
const html=readFileSync(new URL('./docs/index.html',import.meta.url))
const server=createServer((req,res)=>{
 if(!['/','/?lan'].includes(req.url)){res.writeHead(404);res.end();return}
 if(req.url==='/'){res.writeHead(302,{Location:'/?lan'});res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(html)
}).listen(8080,'0.0.0.0',()=>{
 try{ for(const v of Object.values(networkInterfaces()).flat())if(!v.internal&&v.family==='IPv4')console.log('Open on the computer: http://'+v.address+':8080/?lan')}catch{console.log("Use http://<LAN-IP>:8080/?lan")}
})
const rooms=new Map()
const ws=new WebSocketServer({server,maxPayload:512000})
ws.on('connection',(socket,req)=>{
 socket.on('error',()=>socket.terminate())
 if(req.headers.origin!=='http://'+req.headers.host||req.url!=='/link')return socket.close()
 let id
 const timer=setTimeout(()=>{if(!id)socket.close()},6000)
 socket.on('message',data=>{
  if(!id){
   const [role,name]=data.toString().split(' ')
   if(!/^robotlab-[0-9a-f]{32}$/.test(name))return socket.close()
   if(role==='host'&&!rooms.has(name)){
    id=name;rooms.set(id,socket);socket.send('ready');return
   }
   const h=rooms.get(name)
   if(role!=='phone'||!h||h.other)return socket.close()
   id=name;socket.other=h;h.other=socket;h.send('joined');socket.send('joined');return
  }
  if(socket.other?.readyState===1&&socket.other.bufferedAmount<2000000)socket.other.send(data.toString())
 })
 socket.on('close',()=>{
  clearTimeout(timer)
  if(rooms.get(id)===socket)rooms.delete(id)
  socket.other?.close()
 })
})
