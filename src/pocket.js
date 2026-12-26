// The floor uses metres. Both projection and touch picking use this transform.
const studio=$('studio'),island=$('island')
let flat=false,night=false,zoomMap=1,panX=0,panY=0,patternTab='all',gesture=null,layoutRev=0,awaiting=false
let projectMap,unprojectMap,hotspots=[]
let grainTile
function grain(g){
 if(!grainTile){
  grainTile=document.createElement('canvas');grainTile.width=grainTile.height=180
  const ctx=grainTile.getContext('2d'),im=ctx.createImageData(180,180)
  let seed=37
  for(let i=0;i<im.data.length;i+=4){
   seed=seed*16807%2147483647
   im.data[i]=im.data[i+1]=im.data[i+2]=seed%2?255:0
   im.data[i+3]=seed%21
  }
  ctx.putImageData(im,0,0)
 }
 return g.createPattern(grainTile,'repeat')
}
function glyph(g,pt,flat,labStyle=false){
 const poly=(points,c,edge)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke()}}
 function quad(x,y,w,h,z){return [[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]].map(([a,b])=>pt(a,b,z))}
 function box(x,y,w,h,z,v,top,front,side){
  const a=quad(x,y,w,h,z),b=quad(x,y,w,h,z+v)
  if(!flat){poly([a[1],a[2],b[2],b[1]],side);poly([a[2],a[3],b[3],b[2]],front)}
  poly(b,top)
 }
 function line(ps,c,n){g.strokeStyle=c;g.lineWidth=n;g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
 function piece(k,x,y,w,h,turn=0){
  if(isAsset(k)){
   const parts=parts10(k,x,y,w,h,turn)
   parts.sort((a,b)=>a[2]-b[2]||a[1]+.64*a[0]-b[1]-.64*b[0])
   for(const [u,v,z,dx,dy,dz,col] of parts)box(u,v,dx,dy,z,dz,'#'+col,tint10(col,.79),tint10(col,.59))
   return
  }
  const rim=(z,height)=>box(x,y,w,h,z,height,'#e19b4d','#b76d30','#874f24')
  if(labStyle&&k==='zone'){
   box(x,y,w,h,0,.35,'#477784','#365967','#163b48')
   box(x,y,w,h,.35,.1,'#f2f9fa','#b7d4d9','#799aa6')
   for(let j=-1;j<=1;j++){
    let X=x+(w>h?j*.89:0),Y=y+(w>h?0:j*.89)
    box(X,Y,.79,.79,.45,.02,'#77adb7','#598792','#426571')
    box(X,Y,.7,.7,.47,.01,'#d4e7eb','#72919e','#537780')
   }
   return
  }
  if(labStyle&&k==='wall'){
   box(x,y,w,h,0,1.4,'#90adb3','#d8e5e9','#90acb4')
   box(x,y,w,h,1.4,.09,'#528995','#2c6472','#124d62')
   return
  }
  if(k==='wall'){
   const across=w>=h,n=Math.max(1,Math.round(Math.max(w,h)/1.55)),dx=across?w/n:w,dy=across?h:h/n
   box(x,y,w,h,0,1.47,'#887e43','#373638','#28292c')
   for(let i=0;i<n;i++){
    const a=x+(across?(i+.5)*dx-w/2:0),b=y+(across?0:(i+.5)*dy-h/2)
    const grad=(z,v,colors)=>{
     const m=g.createLinearGradient(...pt(a-dx/2,b-dy/2,z+v),...pt(a+dx/2,b+dy/2,z))
     colors.forEach((col,t)=>m.addColorStop(t/(colors.length-1),col));return m
    }
    const part=(z,v,top,front,side,lip)=>{
     const l=quad(a,b,dx+lip,dy+lip,z),u=quad(a,b,dx+lip,dy+lip,z+v)
     if(!flat){
      for(const [r,t,col] of [[1,2,side],[2,3,front]]){
       const ps=[l[r],l[t],u[t],u[r]]
       poly(ps,col);poly(ps,grain(g))
       line([u[r],l[r]],'#ffffff44',.7)
      }
     }
     poly(u,top);line([u[3],u[0],u[1]],'#fffed287',.85)
    }
    part(.025,1.21,'#898988',grad(0,1.2,['#3c3a39','#868483','#676565','#383736']),'#5c5d60',-.018)
    part(1.25,.24,grad(1.25,.24,['#ffe56a','#fff0a1','#f9d738']),'#e1b51d','#ae8514',.006)
   }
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
 function crateAt(x,y,z,c,w=.76,id=''){
  g.save();g.shadowColor='#15191baa';g.shadowBlur=w*7;g.shadowOffsetY=4
  poly(quad(x,y,w,w,z),'#141722a0');g.restore()
  box(x,y,w,w,z,w*.83,c,c,'#31514a')
  if(!flat){
   const F=(a,b)=>pt(x+w*a,y+w*.5,z+w*b)
   const panel=(l,r,b,t,color)=>poly([F(l,b),F(r,b),F(r,t),F(l,t)],color)
   panel(-.5,.5,0,.83,'#10141c55')
   for(let a of [-.47,.39])panel(a,a+.08,.04,.78,'#0002')
   panel(-.5,.5,.66,.83,'#0005')
   if(id){
    panel(-.33,.33,.13,.56,'#faf9ee')
    const [a,b]=F(0,.39),[r,t]=F(1,.39)
    g.save();g.transform(r-a,t-b,0,Math.hypot(r-a,t-b)*.91,a,b);g.scale(.01,.01)
    g.fillStyle='#121416';g.textAlign='center';g.textBaseline='middle';g.font='bold 28px Arial';g.fillText(id,0,0,60);g.restore()
    for(let j=0;j<18;j++)panel(-.27+j*.03,-.26+j*.03+(j%3)*.005,.16,.23,'#17191b')
   }
  }
  box(x,y,w*1.06,w*1.06,z+w*.83,w*.11,c,'#28483f','#1e4233')
  box(x,y,w*.53,w*.28,z+w*.94,.02,'#fffbee','#efe8dc','#efe8dc')
 }
 return {poly,quad,line,box,piece,crateAt}
}
function paint(){
 if(!studio.open||!draft)return
 const w=island.clientWidth,h=island.clientHeight
 if(!w||!h)return
 const ratio=Math.min(3,devicePixelRatio||1.5)
 renderFloor101(island,w,h,ratio,flat,night,zoomMap,panX,panY,selected,hotspots,null)
 $('pSize').textContent=draft.width+' × '+draft.length+' m   ·   '+draft.cargo.length+ (draft.cargo.length===1?' crate':' crates')
 // selection
 island.classList.toggle('place94',!!tool)
 const title=document.createElement('strong'),metric=document.createElement('span'),action=document.createElement('em'),obj=current()
 title.textContent=tool?icons[tool][0]:obj.name||icons[obj.kind][0]
 metric.textContent=tool?'Place on plan':'X '+obj.x.toFixed(1)+'  Y '+obj.y.toFixed(1)+' m'
 action.textContent=tool?'Cancel':'Edit'
 $('pPick').replaceChildren(title,metric,action)
 $('pUndo').disabled=!undo.length;$('pDelete').disabled=!selected
 $('pSave').disabled=awaiting||$('apply').disabled
 $('pTop').textContent=flat?'3D view':'Top view'
 $('pSave').textContent=awaiting?'In review':route11?.alt?'Use destination':isPhone?'Send layout':$('apply').textContent
 $('pZoom').textContent=(+zoomMap.toFixed(1))+'×'
 for(const b of $('cards').children)b.classList.toggle('chosen',tool===b.dataset.piece)
}
function shelf(){
 $('cards').replaceChildren()
 $('kit10').value=patternTab
 $('cards').scrollLeft=$('shelf').scrollTop=0
 for(const k of kits[patternTab]){
  const btn=document.createElement('button'),c=document.createElement('canvas'),type=isDock(k)?'zone':k
  btn.dataset.piece=k;c.width=210;c.height=156;btn.append(c,icons[k][0]);$('cards').append(btn)
  if(type==='zone'){btn.classList.add('dock10');btn.title='Delivery dock · Accepts crates'}
  const g=c.getContext('2d')
  const [w,h]=isAsset(k)?furniture[k].slice(1):({zone:[3.5,1.8],parking:[2,2],wall:[3.3,.65],tank:[2.1,2.1],rack:[3.5,1.5],crate:[1,1]})[type]
  const height=isAsset(k)?Math.max(...parts10(k,0,0,w,h).map(p=>p[2]+p[5])):({zone:.5,parking:.1,wall:1.5,tank:2.2,rack:2.5,crate:1})[type]
  const s=Math.min(180/(w*.85+h*.53),127/((w*.53+h*.85)*.51+height*.85))
  const pt=(x,y,z=0)=>[105+s*(x*.85-y*.53),76+s*((x*.53+y*.85)*.51+(height/2-z)*.85)]
  g.fillStyle='#3e525f25';g.beginPath();g.ellipse(106,122,70,13,0,0,pi*2);g.fill()
  glyph(g,pt,false,patternTab==="chemistry").piece(type,0,0,w,h)
  btn.onclick=()=>{if(Date.now()<suppress)return;choose(tool===k?'':k);if(!tool)feedback();paint()}
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);pull={x:e.clientX,y:e.clientY,k}}
  btn.onpointermove=e=>{
   if(!pull)return
   if(!pull.on&&(desk94()?e.clientX-pull.x:side93()?pull.x-e.clientX:pull.y-e.clientY)>13){pull.on=true;choose(k);paint()}
   if(pull.on){let p=studio.classList.contains('blue')?pointer(e):coords(e);if(inside(p))place(p,true);else paint()}
  }
  btn.onpointercancel=()=>{pull=null;paint()}
  btn.onpointerup=e=>{
   if(pull?.on){suppress=Date.now()+250;let p=studio.classList.contains('blue')?pointer(e):coords(e);pull=null;if(inside(p))place(p,false);else{choose('');feedback()}paint()}
   pull=null
  }
 }
}
function side93(){return matchMedia('(orientation:landscape) and (max-height:600px)').matches}
const fingers93=new Map()
let pinch93=null
function fit93(){zoomMap=1;panX=panY=0;paint()}
$('fit93').onclick=fit93
function reset93(){gesture=null;pinch93=null;fingers93.clear();fit93()}
window.addEventListener('resize',()=>{if(studio.open&&!studio.classList.contains('sheet'))reset93()})
let pull=null,suppress=0
function uv(e){const b=island.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
function coords(e){return unprojectMap(uv(e))}
function touchHit(p){
 const pt=projectMap(...p)
 const list=hotspots.slice().reverse(),ctx=island.getContext('2d')
 ctx.save();ctx.resetTransform()
 const q=list.find(h=>h.len&&Math.abs(pt[0]-h.uv[0])<h.len/2&&Math.abs(pt[1]-h.uv[1])<11)||list.find(h=>h.hull&&ctx.isPointInPath(h.hull,...pt))||list.find(h=>!h.len&&dist(pt,h.uv)<11)
 ctx.restore()
 return q?q.i:hitAt(p)
}
island.onpointerdown=e=>{
 island.setPointerCapture(e.pointerId)
 fingers93.set(e.pointerId,uv(e))
 if(fingers93.size>=2){
  const [a,b]=fingers93.values()
  if(gesture?.saved&&gesture.move){const q=current();[q.x,q.y]=gesture.start;undo.pop();properties()}
  gesture=null
  pinch93={start:Math.max(5,dist(a,b)),zoom:zoomMap,anchor:unprojectMap([(a[0]+b[0])/2,(a[1]+b[1])/2])}
  return
 }
 const p=coords(e),hit=touchHit(p),preview=studio.classList.contains('preview')
 if(tool&&!preview){
  if(tool==='crate'&&hit>0&&hit<draft.zones.length&&hitAt(p)!==hit)place(pos(draft.zones[hit]),false)
  else if(inside(p))place(p,false);else note('Tap inside the floor.',true)
  paint();return
 }
 if(hit>=0&&!preview){selected=hit;preview111=hit;properties()}
 gesture={id:e.pointerId,p,screen:uv(e),start:pos(current()),x:panX,y:panY,move:hit>=0&&!preview}
 paint()
}
island.onpointermove=e=>{
 if(fingers93.has(e.pointerId))fingers93.set(e.pointerId,uv(e))
 if(pinch93&&fingers93.size===2){
  const [a,b]=fingers93.values()
  zoomMap=Math.min(6,Math.max(1,pinch93.zoom*dist(a,b)/pinch93.start))
  paint()
  const [x,y]=projectMap(...pinch93.anchor)
  panX+=(a[0]+b[0])/2-x;panY+=(a[1]+b[1])/2-y
  paint();return
 }
 const a=gesture;if(!a||a.id!==e.pointerId)return
 const u=uv(e)
 if(!a.saved&&dist(u,a.screen)<5)return
 if(a.move){
  if(!a.saved)remember()
  const p=coords(e),q=current()
  q.x=snap(Math.min(draft.width/2-.4,Math.max(.4-draft.width/2,a.start[0]+p[0]-a.p[0])))
  q.y=snap(Math.min(draft.length/2-.4,Math.max(.4-draft.length/2,a.start[1]+p[1]-a.p[1])))
  moving103()
 }else{
  const limit=(n,l)=>Math.max(-l,Math.min(l,n))
  panX=limit(a.x+u[0]-a.screen[0],island.clientWidth*zoomMap)
  panY=limit(a.y+u[1]-a.screen[1],island.clientHeight*zoomMap)
 }
 a.saved=true;paint()
}
island.onlostpointercapture=island.onpointerup=island.onpointercancel=e=>{fingers93.delete(e.pointerId);if(fingers93.size<2)pinch93=null;if(gesture?.id===e.pointerId){gesture=null;properties()}}
function sheet(mode){
 studio.classList.remove('sheet','mapOnly','itemOnly')
 if(mode){studio.classList.add('sheet',mode);studio.querySelector('.studioBody').scrollTop=0}
 paint()
}
let original95=''
function lock95(on){
 for(const el of ['world','pMap','shelf','pBottom'])$(el).inert=on
}
function dismiss95(){
 if(studio.classList.contains('sheet'))return sheet()
 if(awaiting||JSON.stringify(draft)===original95)return studio.close()
 $('confirm95').showModal()
}
$('closeStudio').onclick=$('pClose').onclick=dismiss95
$('sheetClose').onclick=()=>sheet()
$('stay95').onclick=()=>$('confirm95').close()
$('leave95').onclick=()=>{$('confirm95').close();studio.close()}
function startStudio(l){
 $('reviewNote').hidden=true;$('pattern').value=l.project?.title==='Chemistry lab'?'chemistry':'empty';original95=JSON.stringify(l)
 lock95(false)
 const mobile=isPhone||innerWidth<=910||side93()
 switch94(mobile);studio.classList.toggle('hand',mobile);studio.classList.remove('preview','sheet','mapOnly','itemOnly')
 fingers93.clear();pinch93=null; $('pocket').inert=false;awaiting=false;gesture=null;zoomMap=1;panX=panY=0;flat=false;patternTab='all'
 patternTab=Object.keys(kits).find(key=>key!=='all'&&l.boxes.some(o=>isAsset(o.kind)&&kits[key].includes(o.kind)))||'all';draft=null;undo=[];$('toast').textContent='';loadDraft(l)
 studio.showModal()
 shelf();paint()
 feedback()

}
$('pDone').onclick=()=>sheet()
$('pMap').onclick=()=>sheet('mapOnly')
$('pTools').onclick=()=>sheet('allTools')
$('pPick').onclick=()=>{if(tool){choose('');feedback()}else sheet('itemOnly')}

$('pSave').onclick=()=>$('apply').click()
$('pTop').onclick=()=>{flat=!flat;fit93()}
$('pZoom').onclick=()=>{zoomMap=zoomMap<2?2:zoomMap<4?4:1;panX=panY=0;paint()
 if(zoomMap>1){
  const hit=hotspots.find(o=>o.i===selected)
  if(hit){const [x,y]=projectMap(hit.x,hit.y,.8);panX=island.clientWidth/2-x;panY=island.clientHeight/2-y;paint()}
 }}
$('pNight').onclick=()=>{night=!night;$('world').classList.toggle('dark',night);$('pNight').setAttribute('aria-pressed',String(night));paint()}
for(let k of ['Rotate','Delete','Undo'])$('p'+k).onclick=()=>{choose('');$(k==='Delete'?'remove':k.toLowerCase()).click()}
$('kit10').onchange=e=>{patternTab=e.target.value;choose('');shelf();feedback()}
$('loadSample').addEventListener('click',()=>{
 patternTab=['two11','chain112'].includes($('pattern').value)?'chemistry':Object.hasOwn(kits,$('pattern').value)?$('pattern').value:'all';shelf();paint()
})
new ResizeObserver(paint).observe(island)
studio.addEventListener('click',e=>{if(e.target===studio&&studio.classList.contains('sheet'))sheet()})
studio.addEventListener('cancel',e=>{if(e.target===studio){e.preventDefault();dismiss95()}})
for(const k of ['blank','resizeMap','loadSample','restoreDraft'])$(k).addEventListener('click',()=>{if(!$('toast').textContent&&dimensions()){zoomMap=1;panX=panY=0;sheet()}})
window.mobileStudio={
 open:(map,rev)=>{layoutRev=rev;startStudio(map)},
 message:(text,done=false)=>{lock95(false);$('pocket').inert=false;awaiting=false;note(text,!done);paint();if(done&&studio.open)studio.close()},
 review:(map,rev)=>{
  if(job||studio.open||$('guide').open||$('pairBox').open)return 'Close the computer dialog or finish the current mission first.'
  if(revision!==rev)return 'The computer layout changed. Reopen Layout to sync.'
  const error=check(map);if(error)return error
  startStudio(map);$('reviewNote').hidden=false;feedback();return ''
 },
 snapshot:()=>({map:design,rev:revision})
}

function desk94(){return studio.classList.contains('desk94')}
function switch94(mobile){
 studio.classList.toggle('desk94',!mobile)
 studio.classList.remove('blue')
 $('blue94').textContent='Blueprint'
 if(mobile){
  $('phoneTask11').before($('world'))
  $('shelf').append($('groups'),$('cards'))
 }else{
  studio.querySelector('.mapHolder').append($('world'))
  $('tools').after($('groups'),$('cards'))
 }
}
$('blue94').onclick=()=>{
 const on=studio.classList.toggle('blue')
 $('blue94').textContent=on?'× Blueprint':'Blueprint'
 choose('');feedback()
}
island.addEventListener('wheel',e=>{
 if(!desk94()||gesture)return
 e.preventDefault()
 const anchor=coords(e),[a,b]=uv(e)
 zoomMap=Math.max(1,Math.min(6,zoomMap*Math.exp(-e.deltaY*.0018)))
 if(zoomMap===1){fit93();return}
 paint()
 const [x,y]=projectMap(...anchor)
 panX+=a-x;panY+=b-y;paint()
},{passive:false})

function renderFloor101(island,w,h,ratio,flat,night,zoomMap,panX,panY,selected,hotspots,out){
 if(island.width!==Math.round(w*ratio)||island.height!==Math.round(h*ratio)){island.width=Math.round(w*ratio);island.height=Math.round(h*ratio)}
 const g=island.getContext('2d')
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h)
 const A=draft.width/2,B=draft.length/2,c=flat?1:.84,s=flat?0:.543,f=flat?1:.68
 const wide=!out&&side93(), dx=out?90:wide?155:desk94()?62:36, dy=out?78:wide?32:desk94()?95:143
 const scale=zoomMap*Math.max(.5,Math.min(Math.max(65,w-dx)/(2*A*c+2*B*s+.8),Math.max(65,h-dy)/(2*f*(A*s+B*c)+(flat?.6:2.1))))
 const ox=w/2+panX,oy=h/2+panY+(!out&&desk94()?14:0)+(flat?-2:scale*.49)
 const P=(a,b,z=0)=>[ox+scale*(a*c-b*s),oy+scale*((a*s+b*c)*f-(flat?0:z*.7332))]
 if(!out)projectMap=P
 if(!out)unprojectMap=([u,v])=>{const x=(u-ox)/scale,y=(v-oy)/(scale*f);return [(x*c+y*s)/(c*c+s*s),(y*c-x*s)/(c*c+s*s)]}
 const {box,quad,line,poly,piece,crateAt}=glyph(g,P,flat,chem115(draft))
 const labStyle=chem115(draft)
 g.lineJoin='round';g.save();g.shadowColor=out?'#1b3b414a':'#020b12ac';g.shadowBlur=22*ratio;g.shadowOffsetY=14*ratio
 box(0,0,A*2+.54,B*2+.54,-.64,.6,'#839299','#52636d','#364653');g.restore()
 const floor=quad(0,0,A*2,B*2,0);const wash=g.createRadialGradient(w*.42,h*.28,0,w*.5,h*.5,Math.max(w,h)*.68)
 ;(labStyle?['#edf6f7','#d7e6e9','#adc5ce']:['#e4e3df','#c7c8cb','#959699']).forEach((v,i)=>wash.addColorStop(i/2,v))
 poly(floor,night?'#344652':flat?'#d4dedb':wash);if(!labStyle)poly(floor,grain(g))
 for(let i=-Math.floor(A);i<=A;i++)line([P(i,-B),P(i,B)],night?'#ffffff25':flat?'#4054602e':'#50505814',.65)
 for(let j=-Math.floor(B);j<=B;j++)line([P(-A,j),P(A,j)],night?'#ffffff25':flat?'#4054602e':'#50505814',.65)
 box(0,-B,2*A+.34,.3,0,1.57,'#d9e1e5','#889ba6','#586b78')
 box(-A,0,.3,2*B,0,1.57,'#d9e1e5','#7d939f','#657987')
 if(labStyle){
  box(0,-B+.18,A*2,.09,.49,.09,'#326a77','#47858a','#518590')
  for(let i=-B+1.5;i<B-1;i+=3)box(-A+.17,i,.07,2.7,.55,.9,'#f5fafb','#92aeb4','#b6d9e5')
 }else for(let i=-A+1;i<A-.5;i+=2.5)box(i,-B+.16,1.1,.07,.51,.65,night?'#ffefad':'#a6bab0',night?'#ffd188':'#7b9e9a','#88755d')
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
 if(!out&&!wide&&zoomMap===1&&!panX&&!panY){
  dimension(P(-A,B+off),P(A,B+off),draft.width+' m')
  dimension(P(A+off,-B),P(A+off,B),draft.length+' m')
 }
 const border=quad(0,0,2*A-.84,2*B-.84,.01)
 line([...border,border[0]],labStyle?'#79adb5':'#f6d691',labStyle?2:1)
 for(let a=-A+.4;a<=A;a+=2)box(a,-B+.15,.105,.18,0,1.62,'#b3c5cf','#536671','#394d56')
 for(let b=-B+.4;b<B;b+=2)box(-A+.16,b,.18,.105,0,1.62,'#b3c5cf','#536671','#394d56')
 const all=draft.zones.map((q,i)=>({i,k:i?'zone':'parking',b:i?bay(q):bbox(q.x,q.y,1.8,2),q})).concat(draft.boxes.map((q,j)=>({i:j+draft.zones.length,k:q.kind,b:bbox(q.x,q.y,q.w,q.h),q})))
 const preview=out||studio.classList.contains('preview')
 hotspots.length=0
 for(const obj of all){
  const [l,t,r,b]=obj.b
  Object.assign(obj,{x:(l+r)/2,y:(t+b)/2,w:r-l,h:b-t})
  g.save()
  g.beginPath();floor.forEach(([x,y])=>g.lineTo(x,y));g.clip()
  if(!flat&&obj.k!=='parking'){
   for(let j=12;j>0;j--)poly(quad(obj.x+.037*j,obj.y+.028*j,obj.w+j*.019,obj.h+j*.019,0),'#18131908')
   g.shadowColor='#181319b0';g.shadowBlur=scale*.32*ratio
   poly(quad(obj.x,obj.y,obj.w,obj.h,0),'#211b2080')
  }
  g.restore()
  if(obj.k==='zone'&&!labStyle){
   const horiz=obj.w>obj.h,dx=horiz?obj.w:obj.h
   const stripe=(a,b)=>P(obj.x+(horiz?a:b),obj.y+(horiz?b:a))
   const L=dx/2+.1
   poly([stripe(-L,-.99),stripe(L,-.99),stripe(L,.99),stripe(-L,.99)],'#f9cd28')
   for(let v of [-.99,.83])for(let t=-L+.02;t<L-.26;t+=.36)
    poly([stripe(t,v),stripe(t+.18,v),stripe(t+.29,v+.16),stripe(t+.11,v+.16)],'#202027')
  }
  if(!out?.plain&&obj.k==='zone'){
   const stop=P(...pos(obj.q))
   line([stop,P(obj.x,obj.y)],'#2f535c',1.6)
   g.beginPath();g.arc(...stop,5,0,pi*2);g.fillStyle='#143e48';g.fill();g.strokeStyle='white';g.lineWidth=1;g.stroke()
  }
 }
 if(!out&&$('clearance').checked){
  g.save();g.beginPath();floor.forEach(([a,b])=>g.lineTo(a,b));g.clip();g.setLineDash([5,4])
  for(const [a,b,c,d] of expanded(draft)){
   const points=quad((a+c)/2,(b+d)/2,c-a,d-b,0)
   poly(points,'#db942313','#875819a0')
  }
  g.restore()
 }
 if((out&&!out.plain)||(!out&&route11&&!pull?.on&&!gesture?.move)){
  const routePreview=out?out.r:route11
  g.lineCap='round'
  g.save()
  const alt=!out&&routePreview.alt
  if(alt){
   const pts=routePreview.original.map(p=>P(...p))
   line(pts,'#ffffffdd',7);line(pts,'#00775d',4.5)
  }
  for(const [leg,tone] of [[routePreview.pickup,'#bd6600'],[routePreview.delivery,alt?'#1264b0':'#007a62']]){
   if(!leg)continue
   const points=leg.map(p=>P(...p))
   if(points.length>1){
    if(alt&&leg===routePreview.delivery)g.setLineDash([8,8])
    line(points,'#ffffffdf',7)
    line(points,tone,4);g.setLineDash([])
    for(let j=1;j<points.length;j++){
     const [a,b]=points[j-1],[u,v]=points[j]
     if(Math.hypot(u-a,v-b)<36)continue
     g.save();g.translate((a+u)/2,(b+v)/2);g.rotate(Math.atan2(v-b,u-a))
     line([[-4,-5],[3,0],[-4,5]],'white',5);line([[-4,-5],[3,0],[-4,5]],tone,2.5);g.restore()
    }
   }
   for(const [a,b] of points){g.fillStyle=tone;g.beginPath();g.arc(a,b,4,0,pi*2);g.fill()}
  }
  g.restore()
 }
 // Draw rear footprints first. The center of a long wall can lie in front of its nearer neighbour.
 const behind=(a,b)=>{
  const [l,t,r,d]=a.b,[L,T,R,D]=b.b
  return (r<=L+.0001||d<=T+.0001)&&!(R<=l+.0001||D<=t+.0001)
 }
 const pending=all.splice(0).sort((a,b)=>a.x*s+a.y*c-b.x*s-b.y*c)
 while(pending.length){
  const i=pending.findIndex(o=>!pending.some(q=>q!==o&&behind(q,o)))
  all.push(pending.splice(Math.max(0,i),1)[0])
 }
 for(const {x,y,w:ww,h:hh,i,k,q} of all){
  if(!preview&&i===selected){
   const pts=quad(x,y,ww+.18,hh+.18,0)
   line([...pts,pts[0]],'#04514b',4);line([...pts,pts[0]],'#71ffde',2.4)
  }
  if(k==='zone'&&!flat){
   const h=ww>hh
   const F=(t,z)=>P(x+(h?t:-.78),y+(h?-.78:-t),z)
   for(let v of [-1.52,1.52])line([F(v,0),F(v,1.94)],'#373738',Math.max(1,scale*.066))
   const face=(l,r,b,t,col)=>poly([F(l,b),F(r,b),F(r,t),F(l,t)],col)
   const paint=g.createLinearGradient(...F(-1.6,1.85),...F(1.6,.5))
   ;(labStyle?['#386777','#7299a6','#256071']:['#525356','#b2b2b5','#77787f']).forEach((v,i)=>paint.addColorStop(i/2,v))
   face(-1.62,1.62,.48,1.91,'#444349');face(-1.59,1.59,.55,1.88,paint)
   line([F(-1.6,1.89),F(1.6,1.89)],'#eeeeeec0',1)
   for(let t of [-1.51,0,1.51])for(let z of [.56,1.84]){
    const [a,b]=F(t,z)
    g.beginPath();g.arc(a,b,Math.max(1,.058*scale),0,pi*2);g.fillStyle='#1e1d21';g.fill()
    g.fillStyle='#ccc';g.fillRect(a-.02*scale,b-.035*scale,.031*scale,.028*scale)
   }
   face(-1,1,.88,1.67,'#fafafa')
   const [a,b]=F(0,1.27),[r,t]=F(1,1.27)
   g.save();g.transform(r-a,t-b,0,scale*.7332,a,b);g.scale(.01,.01)
   g.font='bold 31px Arial';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#15161a';g.fillText(q.name,0,-8,182)
   g.font='17px monospace';g.fillText((labStyle?'LAB 0':'BAY 0')+i,0,19,154);g.restore()
  }
  piece(k,x,y,ww,hh,q.turn)
  if(k==='zone')for(const o of draft.cargo.filter(m=>m.z===i)){
   const d=q.d*pi/2
   crateAt(x+(o.s-1)*.96*cos(d),y+(o.s-1)*.96*sin(d),.48,palette[o.color]||'#478476',.76,o.id)
  }
  if(!preview&&i===selected){
   const pts=quad(x,y,ww+.18,hh+.18,0)
   for(const u of flat?pts:pts.slice(1)){g.fillStyle='#053d35';g.fillRect(u[0]-3,u[1]-3,6,6);g.fillStyle='white';g.fillRect(u[0]-2,u[1]-2,4,4)}
  }
  const foot=quad(x,y,ww,hh,0),roof=quad(x,y,ww,hh,flat?0:isAsset(k)?Math.max(...parts10(k,x,y,ww,hh,q.turn).map(p=>p[2]+p[5])):k==='wall'?1.49:k==='tank'?2:k==='rack'?2.5:.48)
  const hull=new Path2D()
  ;[roof[0],roof[1],foot[1],foot[2],foot[3],roof[3]].forEach(([a,b])=>hull.lineTo(a,b));hull.closePath()
  hotspots.push({i,x,y,hull,uv:P(x,y,k==='tank'||k==='rack'?1.6:k==='wall'?1:.3)})
 }
 if(!out)warningOverlay103(g,P,wide?8:10)
 if(out?.plain)return
 const occupied=[]
 const reserved=!out&&route11?[...route11.pickup,...route11.original,...route11.delivery,...(route11.onward||[])].map(p=>P(...p)):[]
 const onward=(out?out.r:route11)?.onward
 if(onward&&(out||(!pull?.on&&!gesture?.move))){
  const pts=onward.map(v=>P(...v)),tone='#7933ba'
  g.save();g.lineCap='round';line(pts,'#fff',8);line(pts,tone,5)
  for(let j=1;j<pts.length;j++){
   const [a,b]=pts[j-1],[u,v]=pts[j],n=Math.ceil(Math.hypot(u-a,v-b)/9)
   for(let k=0;k<=n;k++)reserved.push([a+(u-a)*k/n,b+(v-b)*k/n])
   if(n>2){
    g.save();g.translate((u+a)/2,(v+b)/2);g.rotate(Math.atan2(v-b,u-a))
    line([[-4,-6],[4,0],[-4,6]],'#fff',6);line([[-4,-6],[4,0],[-4,6]],tone,3);g.restore()
   }
  }
  for(const [x,y] of [pts[0],pts.at(-1)]){g.beginPath();g.arc(x,y,5,0,pi*2);g.fillStyle=tone;g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke()}
  g.restore()
 }
 for(const obj of all.filter(o=>o.q.name).sort((a,b)=>(b.i===selected)-(a.i===selected))){
  const [cx,cy]=P(obj.x,obj.y)
  if(cx<0||cy<0||cx>w||cy>h)continue
  const [x,y]=P(obj.x,obj.y,obj.i?(flat?1.4:3.2):1.1),name=obj.q.name
  const text=obj.i?name+(draft.cargo.some(o=>o.z===obj.i)?' · '+draft.cargo.filter(o=>o.z===obj.i).map(o=>o.id).join('/'):''):name
  g.font=out?'600 15px Arial':desk94()?'600 13px system-ui':'600 11px system-ui'
  const len=Math.min(out?214:desk94()?158:112,g.measureText(text).width+20)
  let u,v
  const outward=cx<w/2?-1:1
  const spots=flat&&obj.i?[[cx,cy+(cy<h/2?-1:1)*(obj.h*scale/2+14)],[cx,cy+(cy<h/2?1:-1)*(obj.h*scale/2+14)],[cx,cy]]:!obj.i&&(out||desk94())?[[cx-62,cy-27],[cx+60,cy-24],[cx,cy-35]]:!obj.i?[[cx-39,cy-21],[cx+39,cy-21],[cx,cy-21]]:wide&&scale<16?[[cx+outward*(len/2+18),cy-6],[x,y-9],[cx,cy+18]]:[[x,y-11],[cx,cy+20],[cx+outward*(len/2+17),cy]]
  if(onward&&obj.k==='zone'&&cy>h/2)spots.unshift([cx,cy+obj.h*scale*.55+20])
  for(let delta of (out?[0,-34,34,-68,68,102,-102]:[0,-23,23,-46,46,-69,69,0,-23,23,-46,46]).entries()){
   const [attempt,shift]=delta;delta=shift
   for(const [a,b] of spots){
    const left=wide&&b+delta<182?77:1,right=wide?76:1
    const X=Math.max(left+len/2,Math.min(w-right-len/2,a)),Y=b+delta
    if(attempt<7&&reserved.some(([px,py])=>Math.abs(px-X)<len/2+6&&Math.abs(py-Y)<15))continue
    if(X+len/2>w-right+1||Y<(out?19:wide?11:desk94()?53:69)||Y>h-(out?19:wide?11:desk94()?14:61)||occupied.some(([p,q,n])=>Math.abs(p-X)<(len+n)/2+3&&Math.abs(q-Y)<(out?32:22)))continue
    u=X;v=Y;break
   }
   if(u!==undefined)break
  }
  if(u===undefined)continue
  occupied.push([u,v,len])
  if(Math.hypot(cx-u,cy-v)>23){line([[cx,cy],[u,v]],'#fff9',2.4);line([[cx,cy],[u,v]],'#203640',1)}
  g.fillStyle=!out&&unreachable103.has(obj.i)?'#b21029':!out&&route11?.alt===obj.i?'#125898':obj.i===selected?'#005842':'#102631f2';g.beginPath();g.roundRect(u-len/2,v-(out?14:9),len,out?28:18,out?6:3);g.fill()
  label(g,text,u,v,'#fff9e8',out?15:desk94()?13:11,len-9);hotspots.push({i:obj.i,x:obj.x,y:obj.y,uv:[u,v],len})
 }
}
function image101(t,r,kind){
 const plain=kind==='model',ratio=2
 const paper=document.createElement('canvas'),g=paper.getContext('2d')
 const W=1280,H=720,split=plain?W:870
 paper.width=W*ratio;paper.height=H*ratio;g.scale(ratio,ratio)
 const background=g.createRadialGradient(split*.48,280,40,split/2,360,670)
 background.addColorStop(0,'#fdfcf8');background.addColorStop(1,'#dce5e2')
 g.fillStyle=background;g.fillRect(0,0,W,H)
 const stage=document.createElement('canvas')
 renderFloor101(stage,split,H,ratio,false,false,1,0,0,-1,[],{plain,r})
 g.drawImage(stage,0,0,split,H)
 if(plain)return paper
 g.fillStyle='#fcfbf6';g.fillRect(split,0,W-split,H)
 const x=split+34,green='#064e41',ink='#102e2d',muted='#516a65'
 function write(value,X,Y,font,color=ink,width=340){
  g.font=font;g.fillStyle=color;g.fillText(value,X,Y,width)
 }
 function wrap(text,y,font,lineHeight,limit=630){
  const startY=y,lines=[]
  g.font=font
  let buf=''
  for(const c of text.replace(/\s+/g,' ')){
   if(g.measureText(buf+c).width>340){
    const space=buf.lastIndexOf(' '),take=space>buf.length*.55?space+1:buf.length
    lines.push(buf.slice(0,take))
    y+=lineHeight;buf=buf.slice(take)
   }
   buf+=c
  }
  if(buf)lines.push(buf)
  if(y>limit && lineHeight>12)return wrap(text,startY,font.replace(/(\d+)px/,(_,n)=>(n-1)+'px'),lineHeight-1,limit)
  lines.forEach((line,i)=>write(line,x,startY+i*lineHeight,font,ink))
  return y+lineHeight
 }
 g.fillStyle=green;g.fillRect(x,37,31,4)
 write('ROBOTLAB   /   COLL 100',x+44,44,'bold 14px monospace',green)
 const title=t.title||'Robot delivery'
 const end=wrap(title,104,'bold '+(title.length>36?25:32)+'px Georgia',35,176)
 write(t.team||'Facility simulation',x,end-5,'16px Arial',muted)
 const y=Math.max(220,end+36)
 g.fillStyle='#d5ded7';g.fillRect(x,y-20,340,1)
 write('DELIVERY PLAN',x,y+10,'bold 14px monospace',green)
 const rows=[['Start',draft.zones[draft.start].name],['Pickup',draft.zones[r.cargo.z].name+'  ·  '+r.cargo.id],[r.follow?'Transfer':'Delivery',draft.zones[r.to].name]]
 if(r.follow)rows.push(["Delivery",draft.zones[r.follow].name])
 rows.forEach(([step,name],i)=>{
  const Y=y+46+i*(r.follow?36:44)
  g.fillStyle=['#477599','#ca790a','#007a62','#8346bf'][i];g.beginPath();g.arc(x+6,Y-5,5,0,Math.PI*2);g.fill()
  write(step,x+22,Y,'16px Arial',muted,82)
  write(name,x+114,Y,'bold 17px Arial',ink,222)
 })
 write(r.total+' m',x,y+195,'bold 32px Arial',green)
 write('planned travel',x+145,y+193,'16px Arial',muted)
 if(t.goal)wrap(t.goal,y+237,'16px Arial',21)
 g.fillStyle='#d5ded7';g.fillRect(x,H-77,340,1)
 write(draft.width+' × '+draft.length+' m     /     '+draft.zones.length+' stations     /     '+draft.cargo.length+(draft.cargo.length===1?' crate':' crates'),x,H-40,'bold 14px monospace',muted)
 return paper
}
