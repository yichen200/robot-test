import Peer from 'peerjs'
import QRCode from 'qrcode'
const $=id=>document.getElementById(id)
const lan=location.search==='?lan'
const options={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}}
const token=(n=16)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('')
const remote=location.hash.startsWith('#remote=')
let peer,link,approved=false,last=0,timeout,code
const notify=s=>$('notice').textContent=s
function push(data){if(link?.open)link.send(data)}
function end(text){
 clearTimeout(timeout)
 const p=peer;peer=null;link=null;approved=false
 p?.destroy()
 if(remote){$('phoneDesign').disabled=true;if($('studio').open)window.mobileStudio.message(text);$('pad').disabled=true;$('retry').hidden=false}
 else{$('qr').hidden=true;$('allow').hidden=true;$('copy').hidden=true;$('create').hidden=false;$('end').hidden=true;$('pair').lastChild.textContent='Pair phone'}
 notify(text)
}
// Classroom LAN mode uses only the computer running lan.mjs.
function localPeer(id){
 const events={},listeners={}
 const socket=new WebSocket('ws://'+location.host+'/link')
 const connection={
  get open(){return socket.readyState===1},
  on:(name,cb)=>listeners[name]=cb,
  close:()=>socket.close(),
  send:data=>socket.send(JSON.stringify(data))
 }
 const local={
  on:(name,cb)=>events[name]=cb,
  destroy:()=>socket.close(),
  connect:to=>{socket.send('phone '+to);return connection}
 }
 socket.onopen=()=>{if(remote)events.open(id);else socket.send('host '+id)}
 socket.onmessage=e=>{
  if(e.data==='ready')events.open(id)
  else if(e.data==='joined'){if(!remote)events.connection(connection);listeners.open?.()}
  else{try{listeners.data?.(JSON.parse(e.data))}catch(e){console.error(e)}}
 }
 socket.onclose=()=>{if(listeners.close)listeners.close();else events.error?.({type:'network'})}
 return local
}
function init(){
 const p=peer=lan?localPeer('robotlab-'+token()):new Peer('robotlab-'+token(),options)
 p.on('error',e=>{if(peer===p&&!approved&&e.type!=='webrtc')end('Connection failed. Check the network and scan a fresh code.')})
 timeout=setTimeout(()=>{if(peer===p&&!approved)end('Pairing expired. Create a new code on the computer.')},120000)
 return p
}
function watch(c){
 last=Date.now()
 c.on('close',()=>{if(link===c)end('Disconnected. Pair again on the computer.')})
 c.on('error',()=>{if(link===c)end('Connection lost. Pair again.')})
}
setInterval(()=>{
 if(approved&&link?.open){
  if(Date.now()-last>30000)return end('Connection timed out. Pair again.')
  push({type:'ping'})
 }
},4000)
function host(){
 let review=null
 $('studio').addEventListener('close',()=>{
  if(!review)return
  const done=window.mobileStudio.snapshot().rev!==review.rev
  if(link===review.c)push({type:'review',done,text:done?'Layout applied on the computer.':'Computer declined the layout. Edit and resend.'})
  $('reviewNote').hidden=true;review=null
 })
 const dialog=$('pairBox')
 $('pair').onclick=()=>{dialog.showModal();if(!peer)$('create').click()}
 $('dismiss').onclick=()=>dialog.close()
 $('end').onclick=()=>end('Session ended. The simulation continues on this computer.')
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('copy').dataset.url);notify('Private link copied. Open it on one phone.')}catch{prompt('Copy the private link', $('copy').dataset.url)}}
 $('create').onclick=()=>{
  if(location.protocol==='file:'){notify('Open this page on GitHub Pages or start the LAN server first. A local file cannot be scanned from another device.');return}
  if(peer)return
  $('create').hidden=true;$('end').hidden=false
  notify('Connecting to '+(lan?'your local server':'PeerJS Cloud')+'…')
  const p=init(),key=token()
  p.on('open',async id=>{
   if(peer!==p)return
   const url=location.href.split('#')[0]+'#remote='+id+'.'+key
   $('copy').dataset.url=url
   await QRCode.toCanvas($('qr'),url,{width:252,margin:3,color:{dark:'#00382e'}})
   if(peer!==p||link)return
   $('qr').hidden=false;$('copy').hidden=false
   notify('Scan with your phone camera. This invitation expires in two minutes.')
  })
  p.on('connection',c=>{
   c.on('error',()=>{})
   c.on('open',()=>{
    if(link||peer!==p){c.close();return}
    setTimeout(()=>{if(link!==c)c.close()},8000)
   })
   c.on('data',data=>{
    if(!data||peer!==p)return
    if(!link&&data.type==='join'&&data.key===key){
     link=c;watch(c);code=token(3).toUpperCase()
     $('qr').hidden=true;$('copy').hidden=true;$('allow').hidden=false
     notify('Check that your phone shows '+code+'. Approve only a matching phone.')
     push({type:'confirm',code});dialog.open||dialog.showModal();return
    }
    if(link!==c||!approved)return
    last=Date.now()
    if(data.type==='command'&&typeof data.text==='string'&&data.text.length<=180&&data.text.trim()){
     if($('studio').open)return push({type:'event',text:'The computer is editing the layout. Try again after it closes.'})
     window.lab.send(data.text)
    }
    if(data.type==='layout'){
     let text
     try {
      const map=data.map
      if(!map||JSON.stringify(map).length>30000)throw Error()
      const clean={format:7,project:map.project,width:map.width,length:map.length,start:map.start,blind:!!map.blind,
       zones:map.zones.map(({name,x,y,d})=>({name,x,y,d})),
       boxes:map.boxes.map(({kind,x,y,w,h,turn,name})=>({kind,x,y,w,h,turn,name})),
       cargo:map.cargo.map(({id,color,s,z})=>({id,color,s,z}))}
      text=window.mobileStudio.review(clean,data.rev)
     }catch{text='Invalid layout.'}
     if(text)push({type:'review',done:false,text})
     else review={c,rev:data.rev}
    }
    if(data.type==='snapshot')window.lab.capture()
   })
  })
 }
 $('allow').onclick=()=>{
  if(!link?.open)return end('The phone disconnected.')
  approved=true;clearTimeout(timeout);last=Date.now()
  $('allow').hidden=true;$('pair').lastChild.textContent='Phone linked'
  notify('One phone connected. End this session before handing control to another student.')
  push({type:'ready'});status();dialog.close()
 }
 function status(){
  if(!approved)return
  const state=window.lab.mobile()
  push({type:'status',...state,...window.mobileStudio.snapshot()})
 }
 window.addEventListener('robot-update',status)
 new MutationObserver(records=>{
  if(!approved)return
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue
   const im=node.querySelector('img')
   push({type:'event',text:node.textContent,mine:node.classList.contains('me'),image:im?.src})
  }
  status()
 }).observe($('feed'),{childList:true})
}
function phone(){
 const [id,key]=location.hash.slice(8).split('.')
 document.title='RobotLab · Remote'
 let layout=null,rev=0,pending95=false
 const studio=$('studio')
 document.body.replaceChildren(studio)
 const mount=document.createElement('div')
 document.body.append(mount)
 mount.innerHTML=`<main id="remote"><div class="remoteTitle"><b>RobotLab</b><button id="phoneDesign" disabled>Edit layout</button></div>
 <div id="notice" role="status">Connecting to the simulator…</div>
 <button id="retry" hidden>Retry connection</button>
 <div id="summary"><strong id="phase">Waiting for approval</strong><div id="task">Keep the simulator open on your computer.</div></div>
 <div id="timeline" role="log"></div>
 <fieldset id="pad" disabled><div class="row"><select aria-label="Cargo" id="cargo"></select> → <select aria-label="Destination" id="dest"></select><button class="accent" id="move">Move</button></div>
 <div class="row" id="actions"><button id="pause">Pause</button><button id="snap">Snapshot</button><button id="cancel">Cancel</button><button id="leave">Exit</button></div>
 <div id="replies"></div>
 <form id="phoneForm"><input id="text" placeholder="Send a robot command" aria-label="Command" maxlength="180" autocomplete="off" required><button class="accent">Send</button></form></fieldset></main>`
 window.submitLayout=(map,rev)=>{
  if(!approved||!link?.open)return false
  pending95=true;$('phoneDesign').disabled=true;push({type:'layout',map,rev});return true
 }
 $('phoneDesign').onclick=()=>{if(layout&&approved)window.mobileStudio.open(layout,rev)}
 $('retry').onclick=()=>location.reload()
 if(!/^robotlab-[a-f0-9]{32}$/.test(id)||!key)return end('Invalid link. Scan the QR code again.')
 let lastTask11="",stock=[],zones=[],places=[],lastRev,inventory='',commands=''
 function optionsFor(node,list){
  const old=node.value
  node.replaceChildren(...list.map(([value,label])=>new Option(label,value)))
  if(list.some(v=>v[0]===old))node.value=old
 }
 function destinations(){
  const empty=$('cargo').value==='@empty'
  $('move').textContent=empty?'Go':'Move'
  if(empty){optionsFor($('dest'),places.map(n=>[n,n]));$('move').disabled=!$('dest').value;return}
  const obj=stock.find(o=>o.id===$('cargo').value)
  optionsFor($('dest'),zones.flatMap((name,i)=>i&&obj&&i!==obj.z&&stock.filter(o=>o.z===i).length<3?[[name,name]]:[]))
  $('move').disabled=!$('dest').value||!obj||obj.z<0
 }
 const send=text=>{if(approved&&link?.open)push({type:'command',text})}
 $('cargo').onchange=destinations
 $('move').onclick=()=>send($('cargo').value==='@empty'?'Go to '+$('dest').value:'Move '+$('cargo').value+' to '+$('dest').value)
 $('pause').onclick=()=>send($('pause').textContent)
 $('cancel').onclick=()=>send('Cancel')
 $('snap').onclick=()=>push({type:'snapshot'})
 $('leave').onclick=()=>end('You left this session.')
 $('phoneForm').onsubmit=e=>{e.preventDefault();send($('text').value.trim());$('text').value=''}
 const p=init()
 p.on('open',()=>{
  const c=link=p.connect(id,{reliable:true})
  watch(c)
  c.on('open',()=>push({type:'join',key}))
  c.on('data',m=>{
   if(c!==link||!m)return
   last=Date.now()
   if(m.type==='confirm'){notify('Pairing code · '+m.code+' · Approve on computer');return}
   if(m.type==='ready'){approved=true;clearTimeout(timeout);$('pad').disabled=false;notify('Connected · Computer simulation');return}
   if(!approved)return
   if(m.type==='review'){pending95=false;$('phoneDesign').disabled=!layout;window.mobileStudio.message(m.text,m.done);notify(m.text);return}
   if(m.type==='status'){
    layout=m.map;rev=m.rev;$('phoneDesign').disabled=pending95||!!m.job||!layout
    $('phase').textContent=m.phase;$('task').textContent=m.task
    $('pause').textContent=m.paused?'Resume':'Pause';$('pause').disabled=!m.active
    $('cancel').disabled=!m.job
    if(lastRev!==m.rev){lastRev=m.rev;$('timeline').replaceChildren();inventory=''}
    let sig=JSON.stringify([m.stock,m.zones])
    if(sig!==inventory){
     inventory=sig;stock=m.stock;zones=m.zones;places=m.places||zones
     optionsFor($('cargo'),[...stock.map(o=>[o.id,o.id+' · '+(zones[o.z]||'AGV')]),['@empty','No cargo']])
     destinations()
    }
    if(sig+m.rev!==lastTask11&&!m.job&&m.phase==='Ready'&&layout?.project?.crate&&stock.some(o=>o.id===layout.project.crate)){
     lastTask11=sig+m.rev;$("cargo").value=layout.project.crate;destinations()
     const name=zones[layout.project.to];if([...$('dest').options].some(o=>o.value===name))$('dest').value=name
    }
    $('move').disabled=!!m.job||!$('dest').value
    $('cargo').disabled=$('dest').disabled=!!m.job
    if(commands!==JSON.stringify(m.choices)){
     commands=JSON.stringify(m.choices)
     $('replies').replaceChildren(...m.choices.map(label=>{
      const b=document.createElement('button');b.textContent=label;b.onclick=()=>send(label.replace(/^→ /,'').split(' · ')[0]);return b
     }))
    }
   }
   if(m.type==='event'){
    const log=$('timeline'),div=document.createElement('div')
    div.textContent=m.text;if(m.mine)div.className='mine'
    if(m.image?.startsWith('data:image/jpeg;base64,')){const im=new Image();im.alt='Simulator camera';im.onload=()=>log.scrollTop=log.scrollHeight;im.src=m.image;div.append(im)}
    log.append(div);while(log.children.length>80)log.firstChild.remove();log.scrollTop=log.scrollHeight
   }
  })
 })
}
if(remote)phone();else host()
