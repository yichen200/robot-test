// The floor uses metres. Both projection and touch picking use this transform.
const studio=$('studio'),island=$('island')
let flat=false,night=false,zoomMap=1,panX=0,panY=0,patternTab='all',gesture=null,layoutRev=0,awaiting=false
let projectMap,unprojectMap,hotspots=[]
function glyph(g,pt,flat){
 const poly=(points,c,edge)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke()}}
 function quad(x,y,w,h,z){return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]].map(([a,b])=>pt(a,b,z))}
 function box(x,y,w,h,z,v,top,front,side){
  const a=quad(x,y,w,h,z),b=quad(x,y,w,h,z+v)
  if(!flat){poly([a[1],a[2],b[2],b[1]],side);poly([a[2],a[3],b[3],b[2]],front)}
  poly(b,top)
 }
 function line(ps,c,n){g.strokeStyle=c;g.lineWidth=n;g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function piece(k,x,y,w,h){
  const rim=(z,height)=>box(x,y,w,h,z,height,'#e19b4d','#b76d30','#874f24')
  if(k==='wall'){
   box(x,y,w,h,0,1.35,'#d3dce2','#768993','#556b77')
   box(x,y,w+.04,h+.04,1.35,.12,'#e7b459','#d39c41','#a37027')
   for(let t of [-.44,.44])box(x+(w>h?w*t:0),y+(h>=w?h*t:0),w>h?.15:w+.04,h>=w?.15:h+.04,0,1.48,'#a0adb5','#394b56','#243641')
  }else if(k==='tank'){
   box(x,y,w,h,0,.16,'#6e7e75','#49564c','#354536')
   const u=Math.hypot(pt(1,0)[0]-pt(0,0)[0],pt(1,0)[1]-pt(0,0)[1])*(flat?1:1.2)
   let count=Math.max(1,Math.floor(Math.max(w,h)/Math.min(w,h)))
   for(let j=0;j<count;j++){
    let t=(j+.5)/count-.5,a=x+(w>h?w*t:0),b=y+(h>=w?h*t:0),r=Math.min(w,h)*u*.41
    function drum(z,depth,r,c){
     let [X,Y]=pt(a,b,z+depth),y0=pt(a,b,z)[1]
     const fill=g.createLinearGradient(X-r,0,X+r,0)
     ;['#768583','#edf1e8','#aebbb2','#576d6c'].forEach((e,i)=>fill.addColorStop(i/3,e))
     function ellipse(y,color){g.beginPath();g.ellipse(X,y,r,r*(flat?1:.61),0,0,pi*2);g.fillStyle=color;g.fill()}
     if(!flat){ellipse(y0,fill);g.fillStyle=fill;g.fillRect(X-r,Y,2*r,y0-Y)}
     ellipse(Y,c)
    }
    drum(.16,1.75,r,'#e2e4d9');drum(1.91,.13,r*.78,'#a8b8af');drum(2.04,.17,r*.28,'#bc7441')
   }
  }else if(k==='rack'){
   const n=Math.max(1,Math.round(Math.max(w,h)/1.1)),dx=w>h?w/n:w,dy=w>h?h:h/n
   for(let z of [0,.88,1.76]){
    rim(z,.1)
    for(let j=0;j<n;j++){
     const a=x+(w>h?(j+.5)*dx-w/2:0),b=y+(h>=w?(j+.5)*dy-h/2:0)
     box(a,b,dx*.82,dy*.77,z+.11,.54,'#efd5a2','#c38d54','#a37542')
     box(a,b,.1,dy*.77,z+.65,.01,'#fff0cb','#ddd','#aaa')
    }
   }
   for(let a of [-1,1])for(let b of [-1,1])box(x+a*(w-.12)/2,y+b*(h-.12)/2,.13,.13,0,2.51,'#92a4af','#485c69','#304653')
  }else if(k==='zone'){
   box(x,y,w,h,0,.25,'#44716a','#37544d','#193f37')
   box(x,y,w*.96,h*.94,.25,.1,'#e6af5b','#ce8938','#ae6d2f')
   box(x,y,w*.91,h*.85,.35,.08,'#809d93','#53766c','#3c544d')
   for(let t=-5;t<=5;t++)box(x+(w>h?t*w*.079:0),y+(h>=w?t*h*.079:0),w>h?w*.059:w*.76,w>h?h*.76:h*.059,.43,.05,'#cbdbdf','#aaa','#999')
  }else if(k==='parking'){
   box(x,y,w,h,0,.08,'#487b97','#355673','#355673')
   line([...quad(x,y,w*.9,h*.9,.09),quad(x,y,w*.9,h*.9,.09)[0]],'#fff',1.3)
   const [a,b]=pt(x,y,.1);label(g,'P',a,b,'white',16)
  }else crateAt(x,y,0,'#58a084',w)
 }
 function crateAt(x,y,z,c,w=.76){
  box(x,y,w,w,z,w*.83,c,c,'#31514a')
  box(x,y,w*1.06,w*1.06,z+w*.83,w*.11,c,'#28483f','#1e4233')
  box(x,y,w*.53,w*.28,z+w*.94,.02,'#fffbee','#efe8dc','#efe8dc')
 }
 return {poly,quad,line,box,piece,crateAt}
}
function paint(){
 if(!studio.open||!studio.classList.contains('hand')||!draft)return
 const w=island.clientWidth,h=island.clientHeight
 if(!w||!h)return
 const ratio=Math.min(3,devicePixelRatio||1.5)
 if(island.width!==Math.round(w*ratio)||island.height!==Math.round(h*ratio)){island.width=Math.round(w*ratio);island.height=Math.round(h*ratio)}
 const g=island.getContext('2d')
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h)
 const A=draft.width/2,B=draft.length/2,c=flat?1:.84,s=flat?0:.543,f=flat?1:.68
 const scale=zoomMap*Math.min((w-40)/(2*A*c+2*B*s),(h-(flat?154:92))/(2*f*(A*s+B*c)+(flat?0:2.1)))
 const ox=w/2+panX,oy=h/2+panY+(flat?-8:scale*.62)
 const P=projectMap=(a,b,z=0)=>[ox+scale*(a*c-b*s),oy+scale*((a*s+b*c)*f-(flat?0:z*.86))]
 unprojectMap=([u,v])=>{const x=(u-ox)/scale,y=(v-oy)/(scale*f);return [(x*c+y*s)/(c*c+s*s),(y*c-x*s)/(c*c+s*s)]}
 const {box,quad,line,poly,piece,crateAt}=glyph(g,P,flat)
 g.lineJoin='round';g.save();g.shadowColor='#020b12ac';g.shadowBlur=22;g.shadowOffsetY=16
 box(0,0,A*2+.54,B*2+.54,-.64,.6,'#839299','#52636d','#364653');g.restore()
 const floor=quad(0,0,A*2,B*2,0);poly(floor,night?'#344652':'#a9b5b9')
 for(let i=-Math.floor(A);i<=A;i++)line([P(i,-B),P(i,B)],night?'#ffffff25':'#40546050',.65)
 for(let j=-Math.floor(B);j<=B;j++)line([P(-A,j),P(A,j)],night?'#ffffff25':'#40546050',.65)
 box(0,-B,2*A+.34,.3,0,1.57,'#d9e1e5','#889ba6','#586b78')
 box(-A,0,.3,2*B,0,1.57,'#d9e1e5','#7d939f','#657987')
 for(let i=-A+1;i<A-.5;i+=2.5)box(i,-B+.16,1.1,.07,.51,.65,night?'#ffefad':'#a6bab0',night?'#ffd188':'#7b9e9a','#88755d')
 // Dimension lines run parallel to the real floor boundaries.
 function dimension(start,end,txt){
  const [a,b]=start,[x,y]=end
  g.save();g.translate(a,b);g.rotate(Math.atan2(y-b,x-a))
  const len=Math.hypot(x-a,y-b)
  line([[0,0],[len,0]],'#c1d4dbab',.85)
  for(let i of [0,len])line([[i,-4],[i,4]],'#c1d4db',1)
  g.translate(len/2,0);if(x<a)g.rotate(pi)
  g.fillStyle='#202e37';g.fillRect(-26,-8,52,16)
  g.font='11px monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e0ecef';g.fillText(txt,0,0)
  g.restore()
 }
 const off=flat?12/scale:1.65
 if(zoomMap===1&&!panX&&!panY){
  dimension(P(-A,B+off),P(A,B+off),draft.width+' m')
  dimension(P(A+off,-B),P(A+off,B),draft.length+' m')
 }
 const border=quad(0,0,2*A-.84,2*B-.84,.01)
 line([...border,border[0]],'#f6d691',1)
 for(let a=-A+.4;a<=A;a+=2)box(a,-B+.15,.105,.18,0,1.62,'#b3c5cf','#536671','#394d56')
 for(let b=-B+.4;b<B;b+=2)box(-A+.16,b,.18,.105,0,1.62,'#b3c5cf','#536671','#394d56')
 const all=draft.zones.map((q,i)=>({i,k:i?'zone':'parking',b:i?bay(q):bbox(q.x,q.y,1.8,2),q})).concat(draft.boxes.map((q,j)=>({i:j+draft.zones.length,k:q.kind,b:bbox(q.x,q.y,q.w,q.h),q})))
 const preview=studio.classList.contains('preview')
 hotspots=[]
 for(const obj of all){
  const [l,t,r,b]=obj.b
  Object.assign(obj,{x:(l+r)/2,y:(t+b)/2,w:r-l,h:b-t})
  poly(quad(obj.x+.2,obj.y+.22,obj.w+.19,obj.h+.14,0),'#132e4140')
  if(obj.k==='zone'){
   const stop=P(...pos(obj.q))
   line([stop,P(obj.x,obj.y)],'#2f535c',1.6)
   g.beginPath();g.arc(...stop,5,0,pi*2);g.fillStyle='#143e48';g.fill();g.strokeStyle='white';g.lineWidth=1;g.stroke()
  }
 }
 if(preview&&testRoute){
  const route=testRoute.map(([x,y])=>P(x,y))
  line(route,'#133f34',6);line(route,'#73f6cf',3)
 }
 all.sort((a,b)=>a.x*s+a.y*c-b.x*s-b.y*c)
 for(const {x,y,w:ww,h:hh,i,k,q} of all){
  piece(k,x,y,ww,hh)
  if(k==='zone')for(const o of draft.cargo.filter(m=>m.z===i)){
   const d=q.d*pi/2
   crateAt(x+(o.s-1)*.96*cos(d),y+(o.s-1)*.96*sin(d),.48,palette[o.color]||'#478476')
  }
  if(!preview&&i===selected){
   const pts=quad(x,y,ww+.18,hh+.18,0)
   g.save();g.shadowBlur=0;g.shadowColor='#38bca4'
   line([...pts,pts[0]],'#04514b',4);line([...pts,pts[0]],'#71ffde',2.4)
   for(const u of pts){g.fillStyle='#053d35';g.fillRect(u[0]-3,u[1]-3,6,6);g.fillStyle='white';g.fillRect(u[0]-2,u[1]-2,4,4)}
   g.restore()
  }
  hotspots.push({i,x,y,uv:P(x,y,k==='tank'||k==='rack'?1.6:k==='wall'?1:.3)})
 }
 for(const obj of all.filter(o=>o.q.name)){
  const [x,y]=P(obj.x,obj.y,obj.i?1.4:1.1),name=obj.q.name
  const text=obj.i?name+(draft.cargo.some(o=>o.z===obj.i)?' · '+draft.cargo.filter(o=>o.z===obj.i).map(o=>o.id).join('/'):''):name
  g.font='600 11px system-ui'
  const len=Math.min(118,g.measureText(text).width+14),u=Math.max(len/2+3,Math.min(w-len/2-3,x)),v=y-10
  g.fillStyle=obj.i===selected?'#005842':'#102631f2';g.beginPath();g.roundRect(u-len/2,v-9,len,18,3);g.fill()
  label(g,text,u,v,'#fff9e8',11,len-9);hotspots.push({i:obj.i,x:obj.x,y:obj.y,uv:[u,v],len})
 }
 $('pSize').textContent=draft.width+' × '+draft.length+' m   ·   '+draft.cargo.length+ (draft.cargo.length===1?' crate':' crates')
 // selection
 const title=document.createElement('strong'),metric=document.createElement('span'),action=document.createElement('em'),obj=current()
 title.textContent=tool?icons[tool][0]:obj.name||icons[obj.kind][0]
 metric.textContent=tool?'Place on plan':'X '+obj.x.toFixed(1)+'  Y '+obj.y.toFixed(1)+' m'
 action.textContent=tool?'Cancel':'Edit'
 $('pPick').replaceChildren(title,metric,action)
 $('pUndo').disabled=!undo.length;$('pDelete').disabled=!selected
 $('pSave').disabled=awaiting||$('apply').disabled
 $('pSave').textContent=awaiting?'In review':isPhone?'Send layout':'Apply layout'
 $('pZoom').textContent=zoomMap+'×'
 $('pTop').textContent=flat?'Iso view':'Top view'
 for(const b of $('cards').children)b.classList.toggle('chosen',tool===b.dataset.piece)
}
function shelf(){
 $('cards').replaceChildren()
 for(const b of $('groups').children)b.classList.toggle('chosen',b.dataset.tab===patternTab)
 for(const k of ['zone','parking','wall','tank','rack','crate']){
  if(patternTab!=='all'&&patternTab!==(['zone','parking','crate'].includes(k)?'work':'plant'))continue
  const btn=document.createElement('button'),c=document.createElement('canvas')
  btn.dataset.piece=k;c.width=210;c.height=156;btn.append(c,icons[k][0]);$('cards').append(btn)
  const g=c.getContext('2d'),s=({zone:44,parking:57,wall:50,tank:39,rack:32,crate:76})[k]
  const pt=(x,y,z=0)=>[105+s*(x*.85-y*.53),({zone:88,parking:79,wall:105,tank:112,rack:116,crate:105})[k]+s*((x*.53+y*.85)*.51-z*.85)]
  g.fillStyle='#3e525f25';g.beginPath();g.ellipse(106,122,70,13,0,0,pi*2);g.fill()
  const [w,h]=({zone:[3.5,1.8],parking:[2,2],wall:[3.3,.65],tank:[2.1,2.1],rack:[3.5,1.5],crate:[1,1]})[k]
  glyph(g,pt,false).piece(k,0,0,w,h)
  btn.onclick=()=>{if(Date.now()<suppress)return;choose(tool===k?'':k);if(!tool)feedback();paint()}
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);pull={x:e.clientX,y:e.clientY,k}}
  btn.onpointermove=e=>{
   if(!pull)return
   if(!pull.on&&pull.y-e.clientY>13){pull.on=true;choose(k);paint()}
   if(pull.on){let p=coords(e);if(inside(p))place(p,true);else paint()}
  }
  btn.onpointercancel=()=>{pull=null;paint()}
  btn.onpointerup=e=>{
   if(pull?.on){suppress=Date.now()+450;let p=coords(e);if(inside(p))place(p,false);paint()}
   pull=null
  }
 }
}
let pull=null,suppress=0
function uv(e){const b=island.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function coords(e){return unprojectMap(uv(e))}
function touchHit(p){
 const pt=projectMap(...p)
 const q=hotspots.slice().reverse().find(h=>h.len?Math.abs(pt[0]-h.uv[0])<h.len/2&&Math.abs(pt[1]-h.uv[1])<10:dist(pt,h.uv)<13)
 return q?q.i:hitAt(p)
}
island.onpointerdown=e=>{
 if(gesture)return
 island.setPointerCapture(e.pointerId)
 const p=coords(e),hit=touchHit(p),preview=studio.classList.contains('preview')
 if(tool&&!preview){
  if(tool==='crate'&&hit>0&&hit<draft.zones.length&&hitAt(p)!==hit)place(pos(draft.zones[hit]),false)
  else if(inside(p))place(p,false);else note('Tap inside the floor.',true)
  paint();return
 }
 if(hit>=0&&!preview){selected=hit;properties()}
 gesture={id:e.pointerId,p,screen:uv(e),start:pos(current()),x:panX,y:panY,move:hit>=0&&!preview}
 paint()
}
island.onpointermove=e=>{
 const a=gesture;if(!a||a.id!==e.pointerId)return
 const u=uv(e)
 if(!a.saved&&dist(u,a.screen)<5)return
 if(a.move){
  if(!a.saved)remember()
  const p=coords(e),q=current()
  q.x=snap(Math.min(draft.width/2-.4,Math.max(.4-draft.width/2,a.start[0]+p[0]-a.p[0])))
  q.y=snap(Math.min(draft.length/2-.4,Math.max(.4-draft.length/2,a.start[1]+p[1]-a.p[1])))
  note('X '+q.x+' m   /   Y '+q.y+' m')
 }else{
  const limit=(n,l)=>Math.max(-l,Math.min(l,n))
  panX=limit(a.x+u[0]-a.screen[0],island.clientWidth*.65)
  panY=limit(a.y+u[1]-a.screen[1],island.clientHeight*.65)
 }
 a.saved=true;paint()
}
island.onlostpointercapture=island.onpointerup=island.onpointercancel=e=>{if(gesture?.id===e.pointerId){gesture=null;properties()}}
function sheet(mode){
 studio.classList.remove('sheet','mapOnly','itemOnly')
 if(mode){studio.classList.add('sheet',mode);studio.querySelector('.studioBody').scrollTop=0}
 paint()
}
function startStudio(l){
 const mobile=isPhone||innerWidth<=910
 studio.classList.toggle('hand',mobile);studio.classList.remove('preview','sheet','mapOnly','itemOnly')
 $('pocket').inert=false;awaiting=false;gesture=null;zoomMap=1;panX=panY=0;flat=false;patternTab='all'
 draft=null;undo=[];$('toast').textContent='';loadDraft(l)
 studio.showModal()
 if(mobile){$('pPreview').textContent='Route';shelf();paint();note('Select a piece, then tap the floor. Drag to move.')}
}
$('pDone').onclick=()=>sheet()
$('pMap').onclick=()=>sheet('mapOnly')
$('pTools').onclick=()=>sheet('allTools')
$('pPick').onclick=()=>{if(tool){choose('');feedback()}else sheet('itemOnly')}
$('pClose').onclick=()=>$('closeEdit').click()
$('pSave').onclick=()=>$('apply').click()
$('pTop').onclick=()=>{flat=!flat;panX=panY=0;paint()}
$('pZoom').onclick=()=>{zoomMap=zoomMap===1?1.5:zoomMap===1.5?2:1;panX=panY=0;paint()}
$('pNight').onclick=()=>{night=!night;$('world').classList.toggle('dark',night);$('pNight').setAttribute('aria-pressed',String(night));paint()}
$('pPreview').onclick=()=>{choose('');$('pPreview').textContent=studio.classList.toggle('preview')?'Build':'Route';feedback()}
for(let k of ['Rotate','Delete','Undo'])$('p'+k).onclick=()=>{choose('');$(k==='Delete'?'remove':k.toLowerCase()).click()}
$('groups').onclick=e=>{if(e.target.dataset.tab){patternTab=e.target.dataset.tab;choose('');shelf();paint()}}
new ResizeObserver(paint).observe(island)
studio.addEventListener('click',e=>{if(e.target===studio&&studio.classList.contains('sheet'))sheet()})
studio.addEventListener('cancel',e=>{if(studio.classList.contains('sheet')){e.preventDefault();sheet()}})
for(const k of ['blank','resizeMap','loadSample','restoreDraft'])$(k).addEventListener('click',()=>{if(!$('toast').textContent&&dimensions()){zoomMap=1;panX=panY=0;sheet()}})
window.mobileStudio={
 open:(map,rev)=>{layoutRev=rev;startStudio(map)},
 message:(text,done=false)=>{$('pocket').inert=false;awaiting=false;note(text,!done);paint();if(done&&studio.open)studio.close()},
 review:(map,rev)=>{
  if(job||studio.open||$('guide').open||$('pairBox').open)return 'Close the computer dialog or finish the current mission first.'
  if(revision!==rev)return 'The computer layout changed. Reopen Layout to sync.'
  const error=check(map);if(error)return error
  startStudio(map);$('reviewNote').hidden=false;return ''
 },
 snapshot:()=>({map:design,rev:revision})
}
