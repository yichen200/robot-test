// Asset footprint in metres. Delivery stations use the standard gripper dock.
const furniture={
 building:['Building',3.6,2.4],booth:['Gatehouse',2,1.6],parcel:['Parcel lockers',2,.8],hedge:['Planter',2.8,1],seat:['Park bench',2,.8],canopy:['Shelter',3,1.6],block:['Blank block',2,2],
 bed:['Patient bed',2.4,1.2],cart:['Supply cart',1.2,.8],screen:['Privacy screen',2,.4],locker:['Med cabinet',1.6,.8],
 books:['Bookshelf',2.8,.8],desk:['Study desk',2.4,1.8],kiosk:['Self checkout',1,.8],trolley:['Book cart',1.4,.8],
 island:['Island bench',5.8,1.6],analyzer:['Analyzer',4,1.2],reagents:['Reagent shelf',3.2,.8],
 bench:['Lab bench',2.8,1.2],hood:['Fume hood',2,1.2],cabinet:['Safety cabinet',1.4,.8],sink:['Wash station',1.6,1]
}
const docks={gate:'Main gate',lobby:'Lobby',pharmacy:'Pharmacy',ward:'Ward desk',returns:'Book returns',sort:'Sorting',samples:'Sample intake',analysis:'Analysis'}
const kits={
 neighborhood:['gate','lobby','building','booth','parcel','hedge','seat','canopy','wall','parking','crate'],
 all:['zone','parking','wall','tank','rack','crate','block'],
 hospital:['pharmacy','ward','bed','cart','screen','locker','crate','wall','parking'],
 library:['returns','sort','books','desk','kiosk','trolley','crate','wall','parking'],
 chemistry:['samples','analysis','island','reagents','analyzer','bench','hood','cabinet','sink','crate','wall','parking']
}
const isAsset=k=>Object.hasOwn(furniture,k),isDock=k=>Object.hasOwn(docks,k)
kits.custom=['block','zone','building','canopy','booth','parcel','hedge','seat','desk','locker','kiosk','bench','rack','tank','wall','crate']
function floor10(k){
 if(k==='chemistry'){
  const lab=(kind,x,y,w,h,name,turn=0)=>({...ob(kind,x,y,w,h),turn,...(name?{name}:{})})
  return {format:7,width:24,length:22,start:0,
   zones:[station('Home',-9,6.8),station('Intake',-8.6,-2.4,3),station('Analysis',8.6,2.4,1)],
   boxes:[
    lab('island',-4.4,-5,5.8,1.6,'Workbench'),lab('island',4.4,-5,5.8,1.6,'Bench B'),
    lab('island',-4.4,0,5.8,1.6,'Bench C',2),lab('island',4.4,0,5.8,1.6,'Bench D'),
    lab('island',-4.4,5,5.8,1.6,'Bench E',2),lab('island',4.4,5,5.8,1.6,'Bench F',2),
    lab('cabinet',-10,-9.8,1.4,.8),lab('hood',-7.6,-9.8,2.4,1.2,'Hood'),
    lab('hood',-5,-9.8,2.4,1.2),lab('reagents',-1.8,-9.8,3.2,.8,'Reagents'),
    lab('sink',1.4,-9.8,2.4,1.2),lab('analyzer',5,-9.8,4,1.2,'Instruments'),
    lab('bench',9,-9.8,3.6,1.2),
    lab('sink',-7.8,9.8,2.4,1.2,'Wash area',2),lab('bench',-4.6,9.8,3.6,1.2,null,2),
    lab('analyzer',5,9.8,4,1.2,'Spectrometer',2),lab('reagents',9,9.8,3.2,.8,null,2),
    lab('cabinet',-11,1.8,1,1.6,null,3),lab('cabinet',-11,3.6,1,1.6,null,3),
    lab('bench',10.8,-5.8,1.2,3.2,null,1),lab('sink',10.8,-2.6,1.2,2.4,null,1)],
   cargo:[{id:'S1',color:'green',z:1,s:1}],
   project:{title:'Chemistry lab',team:'',goal:'After the ID check, take sealed mock sample S1 through the bench aisles to the analyst at Analysis.',crate:'S1',to:2}}
 }


 if(k==='neighborhood'){
  const item=(kind,name,x,y)=>({...ob(kind,x,y,...furniture[kind].slice(1)),name})
  return {format:7,width:22,length:18,start:0,zones:[station('Home',-8,1),station('Main gate',-7,-4),station('East lobby',7,4,2)],
  boxes:[item('building','Building A',0,-6),item('building','Building B',7,-6),item('booth','Security',-3.4,-5.6),item('parcel','Parcel hub',-7,6),item('hedge','',0,0),item('hedge','',0,2),item('seat','',0,3.2),item('canopy','Bus stop',0,6.6),item('hedge','',6,0)],
  cargo:[{id:'P1',color:'green',z:1,s:1}],project:{title:'Neighborhood delivery',team:'',goal:'Deliver a parcel from the main gate to the east lobby. Keep the courtyard clear.',crate:'P1',to:2}}
 }
 const [a,b,...assets]=kits[k]
 const coords=k==='hospital'?[[-6,4],[-2,-5],[5,-4],[1,4]]:k==='library'?[[-5,4],[0,-5],[5,-4],[1,4]]:[[0,-5],[5,-4],[-6,4],[1,4]]
 const boxes=coords.map(([x,y],i)=>ob(assets[i],x,y,...furniture[assets[i]].slice(1)))
 boxes.push(ob('wall',-1,0,6,.8))
 if(k==='hospital')boxes.push(ob('bed',-6,6,2.4,1.2))
 if(k==='library')boxes.push(ob('books',-5,6,2.8,.8))
 if(k==='chemistry')boxes.push(ob('bench',0,-3,2.8,1.2))
 const id={hospital:'M1',library:'B1',chemistry:'S1'}[k]
 return {format:7,width:20,length:16,start:0,zones:[station('Home',-7,0),station(docks[a],-6,-4),station(docks[b],6,4,2)],boxes,cargo:[{id,color:'green',z:1,s:1}],project:{title:{hospital:'Hospital supplies',library:'Library returns',chemistry:'Chemistry teaching lab'}[k],goal:'',team:'',crate:id,to:2}}
}
// The thumbnails, studio and WebGL simulation share the same geometry.
function parts10(k,x,y,w,h,turn=0,real=false){
 const parts=[],white='eef2ee',steel='809499',dark='314553',aqua='229b9b',wood='b78550',ink='25333b',gold='e8b43b',glass='a7d6df'
 function put(a,b,z,u,v,t,c){
  for(let i=0;i<turn;i++) [a,b,u,v]=[-b,a,v,u]
  parts.push([x+a*w,y+b*h,z,u*w,v*h,t,c])
 }
 const feet=(t,c=steel)=>{for(const i of [-1,1])for(const j of [-1,1])put(.42*i,.38*j,0,.065,.12,t,c)}
 function books(z,n){
  for(let i=0;i<n;i++)put(-.42+(i+.5)*.84/n,.06,z,.82/n,.63,.22+(i*7%5)*.025,[dark,'b75e42',aqua,'d9b265','e7dfc3','5d7963'][i%6])
 }
 function doors(col){
  for(let i of [-1,1]){
   put(i*.24,.46,.18,.455,.07,1.56,col)
   put(i*.055,.497,.88,.025,.006,.29,ink)
  }
 }
 if(['island','analyzer','reagents'].includes(k)){
  const island=k==='island',rack=k==='reagents',n=island?6:4
  put(0,0,0,.94,.82,.13,ink)
  put(0,0,.13,.97,.9,.81,'728a94')
  for(const s of island?[-1,1]:[1])for(let i=0;i<n;i++){
   const X=((i+.5)/n-.5)*.96
   put(X,s*.458,.15,.95/n,.034,.76,i%3?'dee8eb':'b7d4d9')
   put(X,s*.48,.77,.42/n,.018,.037,dark)
  }
  put(0,0,.94,1,1,.085,'243c49')
  if(rack||island){
   const count=rack?3:2
   for(const X of [-.455,0,.455])put(X,0,1.025,.018,.14,rack?1.16:.78,steel)
   for(let l=0;l<count;l++){
    const z=1.27+l*.39
    put(0,0,z,.94,rack?.84:.24,.048,'d5e5ea')
    put(0,rack?.41:.116,z,.94,.018,.052,'38858b')
    if(!real)for(let j=0;j<10;j++){
     if(island&&((j+2*l+Math.round(x+y))%4===0))continue
     let X=(j-4.5)*.086
     put(X,0,z+.05,.041,.145,.21,j%3?'965426':'89c5cb')
     put(X,0,z+.26,.031,.11,.055,j%2?'255da1':'dedfd8')
    }
   }
   if(island){
    put(-.32,.29,1.025,.19,.32,.14,white)
    put(-.32,.31,1.165,.105,.18,.035,'74a9b8')
    put(-.32,.42,1.166,.07,.05,.025,ink)
    put(.3,-.31,1.025,.16,.28,.15,'498ea1')
    for(let j=0;j<6;j++)put(.24+j*.024,-.3,1.175,.016,.055,.125,j%2?'ef9f45':'51d3c2')
    put(-.26,-.29,1.025,.21,.29,.025,white)
    put(-.26,-.29,1.05,.18,.24,.014,ink)
    put(-.26,-.14,1.05,.013,.03,.28,steel);put(-.26,-.21,1.33,.013,.17,.045,steel)
   }
  }else{
   put(-.25,0,1.025,.37,.77,.49,white)
   put(-.25,-.05,1.515,.32,.58,.06,'6c9cab')
   put(-.25,.39,1.13,.24,.021,.23,ink)
   put(-.28,.41,1.17,.14,.018,.14,'50baba')
   for(let j=0;j<3;j++){
    let z=1.025+j*.29
    put(.09,-.06,z,.21,.68,.28,'e0e5e6')
    put(.09,.29,z+.11,.17,.04,.07,j===1?aqua:steel)
   }
   put(.336,-.12,1.025,.07,.09,.4,steel)
   put(.336,-.09,1.305,.216,.08,.53,ink)
   put(.336,-.04,1.34,.2,.025,.46,'316985')
   for(let j=0;j<7;j++)put(.258+j*.025,-.02,1.39,.014,.015,.04+.22*Math.abs(sin(j*2)),aqua)
   put(.334,.28,1.025,.19,.21,.04,ink)
  }
  return parts
 }
 if(k==='building'||k==='booth'){
  const n=1
  put(0,0,0,.98,.98,.14,dark)
  for(let j=0;j<n;j++){
   const z=.14+1.45*j
   put(0,0,z,.94,.94,1.4,'d9c9ab')
   for(let i of [-1,1]){
    for(let a of [-.31,0,.31]){
     put(i*.472,a,z+.48,.012,.22,.64,dark);put(i*.48,a,z+.54,.01,.19,.52,glass)
     put(a,i*.472,z+.48,.22,.012,.64,dark);put(a,i*.48,z+.54,.19,.01,.52,glass)
    }
   }
   put(0,0,z+1.4,1,1,.05,white)
  }
  put(0,.484,.14,.23,.027,1.15,dark);put(0,.498,.2,.17,.004,1,steel)
  put(0,0,n*1.45+.14,.96,.96,.1,'586d79');put(-.23,-.15,n*1.45+.24,.26,.36,.18,white)
 }else if(k==='parcel'){
  put(0,0,0,1,.95,1.72,dark)
  for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
   put(i*.19,.485,.09+j*.4,.18,.03,.38,i===0?gold:white)
   put(i*.19+.058,.502,.25+j*.4,.027,.006,.07,ink)
  }
  put(0,0,1.72,1,1,.08,aqua)
 }else if(k==='hedge'){
  put(0,0,0,1,1,.38,'bfae96');put(0,0,.38,.94,.86,.06,'594833')
  for(let i=-2;i<=2;i++)put(i*.18,0,.44,.185,.76,.37+.08*(i%2),i%2?'658955':'4d7657')
 }else if(k==='seat'){
  feet(.43,dark)
  for(let i=0;i<5;i++)put(0,i*.172-.33,.43,1,.15,.08,wood)
  for(let i of [-1,1])put(i*.42,-.42,.4,.06,.07,.59,dark)
  for(let i=0;i<3;i++)put(0,-.39,.57+i*.15,1,.1,.13,wood)
 }else if(k==='canopy'){
  put(0,0,0,1,1,.1,steel);feet(2,dark);put(0,-.38,.2,.8,.05,1.66,glass)
  put(0,0,2,1,1,.13,aqua);put(0,0,2.13,.94,.9,.04,white)
  put(0,-.2,.1,.69,.22,.4,steel);put(0,-.2,.5,.76,.3,.08,wood)
 }else if(k==='block'){
  put(0,0,0,1,1,.13,dark);put(0,0,.13,.98,.98,1.02,'829aa5');put(0,0,1.15,1,1,.08,white)
 }else if(k==='bed'){
  feet(.41,dark);put(0,0,.39,.96,.95,.13,steel);put(0,0,.52,.92,.92,.16,white)
  put(.11,0,.68,.68,.91,.1,'70bbca');put(-.34,0,.68,.19,.65,.12,'fffaf2')
  for(const i of [-1,1]){
   put(i*.48,0,.34,.04,.99,.64,white);put(i*.48,0,.98,.04,.99,.06,aqua)
   put(-.12,i*.48,.59,.48,.04,.27,white)
  }
 }else if(k==='cart'||k==='trolley'){
  feet(.2,ink);for(let i of [-1,1])put(.46*i,0,.18,.06,.98,1.01,steel)
  for(let z of [.17,.62,1.07])put(0,0,z,.99,1,.07,k==='cart'?aqua:wood)
  if(k==='cart'){
   for(let z of [.26,.71]){put(0,0,z,.85,.88,.29,white);put(0,.45,z+.14,.25,.04,.04,steel)}
   put(0,0,1.14,.95,.9,.02,white)
   for(let i of [-1,1])put(.26*i,0,1.16,.31,.56,.14,i>0?glass:dark)
  }else{books(.24,9);books(.69,9)}
 }else if(k==='screen'){
  for(let i of [-1,1])put(.47*i,0,0,.055,1,.08,dark)
  for(let j=-1;j<=1;j++)put(.32*j,0,.23,.312,.13,1.46,'81bdbc')
  for(let j=0;j<4;j++)put(-.48+j*.32,0,.08,.024,.19,1.7,steel)
  put(0,0,1.75,1,.21,.05,white)
 }else if(k==='cabinet'||k==='locker'){
  const col=k==='cabinet'?gold:white
  put(0,-.04,0,1,.92,1.85,k==='cabinet'?'a47422':steel);doors(col)
  put(0,0,1.85,1,1,.06,k==='cabinet'?gold:aqua)
  for(let j of [-1,1])put(.24*j,.5,1.32,.26,.01,.16,k==='cabinet'?ink:glass)
 }else if(k==='books'){
  for(let i of [-1,1])put(.47*i,0,0,.06,1,2.15,wood)
  put(0,-.46,0,.93,.08,2.14,'684428')
  for(let j=0;j<=5;j++){put(0,0,.06+j*.41,.94,1,.07,wood);if(j<5)books(.13+j*.41,16)}
 }else if(k==='desk'){
  for(let i of [-1,1]){
   put(i*.44,0,0,.05,.41,.77,dark)
   put(0,i*.37,0,.07,.09,.42,steel);put(0,i*.37,.42,.26,.24,.08,aqua);put(0,i*.48,.47,.26,.04,.46,aqua)
  }
  put(0,0,.77,1,.49,.09,'d1a368')
  for(let i of [-1,1])put(.14*i,.06*i,.86,.15,.15,.034,white)
 }else if(k==='kiosk'){
  put(0,0,0,.84,.83,.1,ink);put(0,-.13,.1,.57,.56,.87,steel)
  put(0,0,.97,1,1,.08,wood);put(0,-.28,1.05,.86,.21,.56,dark)
  put(0,-.16,1.1,.74,.05,.44,glass);put(0,.18,1.05,.56,.28,.025,aqua)
 }else{
  put(0,0,0,.91,.85,1,'64878a')
  for(let i=-1;i<=1;i++){put(.305*i,.44,.12,.29,.045,.8,'c6d6d6');put(.305*i,.47,.78,.13,.02,.04,steel)}
  put(0,0,1,1,1,.09,dark)
  if(k==='hood'){
   put(0,-.46,1.09,1,.08,1.18,steel)
   for(let i of [-1,1])put(.46*i,0,1.09,.08,1,1.22,white)
   put(0,.42,1.62,.84,.05,.45,glass);put(0,.42,1.58,.84,.06,.05,steel)
   put(0,0,2.07,1,1,.25,white);put(0,0,2.32,.37,.5,.23,steel);put(.29,.5,2.13,.2,.01,.11,aqua)
   for(let j=-3;j<=3;j++)put(j*.044,0,2.55,.024,.4,.012,dark)
   put(-.23,.04,1.09,.22,.34,.17,'e2ecee');put(-.23,.04,1.26,.13,.18,.24,'be7736')
   put(-.23,.04,1.5,.09,.13,.056,'344958')
  }else if(k==='sink'){
   put(0,0,1.09,.76,.8,.05,steel);put(0,0,1.14,.66,.64,.01,ink)
   put(-.18,.02,1.15,.05,.1,.01,steel)
   put(.4,-.29,1.1,.09,.16,.25,aqua)
   put(0,-.37,1.14,.05,.06,.35,white);put(0,-.19,1.47,.05,.42,.05,white)
  }else{
   put(0,-.29,1.09,.82,.29,.39,steel);put(0,-.29,1.48,.89,.33,.055,white)
   if(!real)for(let j=-2;j<=2;j++){put(j*.15,-.28,1.535,.07,.16,.19,glass);put(j*.15,-.28,1.725,.04,.09,.05,j%2?gold:aqua)}
   put(-.24,.18,1.09,.23,.38,.16,white)
   put(-.24,.12,1.25,.17,.19,.025,steel);put(-.24,.30,1.25,.11,.056,.023,aqua)
   put(-.24,.12,1.275,.1,.13,.15,glass)
   put(-.24,.12,1.425,.1,.13,.032,'234e70')
   put(.34,-.28,1.09,.2,.24,.13,'428eb0')
   for(let j=0;j<4;j++)put(.27+j*.045,-.28,1.22,.025,.09,.115,j%2?'c37934':'e2ecee')
  }
 }
 return parts
}
function tint10(c,k){return '#'+[0,2,4].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')}

function chem115(map){
 return /chemistry|chemical lab/i.test(map.project?.title||'')||map.boxes.some(o=>o.kind==='hood')
}
function finish115(g,W,H){
 const w=100*W,h=100*H
 g.fillStyle='#dce6e8';g.fillRect(-w,-h,2*w,2*h)
 g.fillStyle='#bacfd2';g.fillRect(-w,-h,2*w,2*h)
 for(let x=-w;x<w;x+=100)for(let y=-h;y<h;y+=100){
  g.fillStyle=['#dbe6e8','#d9e5e7','#dce7e9'][Math.floor(rnd()*3)]
  g.fillRect(x,y,99,99)
 }
 g.strokeStyle='#80b4ba';g.lineWidth=16;g.strokeRect(-w+12,-h+12,2*w-24,2*h-24)
 if(W>=8&&H>=7&&!design.boxes.some(o=>Math.abs(o.x)<o.w/2+2.6&&Math.abs(o.y+2.6)<o.h/2+.8)&&!design.zones.some(q=>Math.abs(q.x)<4.3&&Math.abs(q.y+2.6)<3.8)){
  g.save();g.translate(0,-260);g.fillStyle='#6b9ba6';g.strokeStyle='#6b9ba6';g.lineWidth=6;g.lineJoin='round'
  g.beginPath();g.moveTo(-229,-52);g.lineTo(-191,-52);g.moveTo(-223,-52);g.lineTo(-223,-18);g.lineTo(-255,41);g.lineTo(-165,41);g.lineTo(-197,-18);g.lineTo(-197,-52);g.moveTo(-236,6);g.lineTo(-184,6);g.stroke()
  g.font='bold 45px Arial';g.fillText('CHEMISTRY LAB',-130,-4)
  g.font='24px Arial';g.fillText('S A M P L E   A N A L Y S I S',-128,35);g.restore()
 }
 for(const [i,q] of design.zones.entries()){
  g.save();g.translate(q.x*100,q.y*100);g.rotate(q.d*pi/2)
  if(!i){g.fillStyle='#28618a';g.fillRect(-90,-100,180,200);g.font='bold 80px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('P',0,12)}
  else{g.fillStyle='#b4d7d9';g.fillRect(-165,-288,330,166)}
  g.strokeStyle=i?'#52919b':'white';g.lineWidth=3;g.setLineDash([16,10]);g.strokeRect(-78,-86,156,172)
  g.fillStyle=i?'#366c77':'white';g.font='bold 24px Arial';g.textAlign='center';g.fillText(i?'0'+i:q.name.toUpperCase(),0,i?8:52,140);g.restore()
 }
}
function vessels115(o){
 const first=faces.length
 const w=o.turn%2?o.h:o.w,h=o.turn%2?o.w:o.h
 const F=(x,y,z,r,a,b,c)=>tube([x*w,y*h,z],[x*w,y*h,z+a],r,c,12,b)
 if(o.kind==='bench'||o.kind==='hood'||o.kind==='island'){
  for(let j=0;j<2;j++){
   const x=.12+j*.155,y=.1+j*.09,r=Math.min(w*.066,h*.095)*(1-j*.19)
   F(x,o.kind==='island'?y+.14:y,o.kind==='island'?1.025:1.09,r,o.kind==='island'?.17:.105,r*.82,j?'cf8739':'1c96ae')
   F(x,o.kind==='island'?y+.14:y,1.195,r*.82,.14,r*.32,'b6dae1')
   F(x,o.kind==='island'?y+.14:y,1.335,r*.32,.115,r*.32,'d7edf1')
   F(x,o.kind==='island'?y+.14:y,1.45,r*.41,.02,r*.41,'85becd')
  }
 }
 if(o.kind==='bench')for(let i=-2;i<=2;i++){
  const r=Math.min(w*.031,h*.084)
  F(i*.15,-.28,1.535,r,.19,r,i%2?'935129':'6ca4b5')
  F(i*.15,-.28,1.595,r*1.015,.075,r*1.015,'f4f5ee')
  F(i*.15,-.28,1.725,r,.038,r*.55,'91acb5')
  F(i*.15,-.28,1.763,r*.61,.06,r*.61,'265883')
 }
 convert(first,(o.turn||0)*pi/2,o.x,o.y)
}

function islandGlass116(o){
 const first=faces.length,rack=o.kind==='reagents'
 const w=o.turn%2?o.h:o.w,h=o.turn%2?o.w:o.h
 for(let l=0;l<(rack?3:2);l++)for(let j=0;j<10;j++){
  if(!rack&&((j+2*l+Math.round(o.x+o.y))%4===0))continue
  const X=(j-4.5)*.086*w,z=1.318+l*.39,r=Math.min(.09,w*.03,h*.09)
  const bottle=(a,b,s,c)=>tube([X,0,z+a],[X,0,z+b],r*s,c,8)
  const shoulder=.155+.022*((j*3+l)%4)
  bottle(0,shoulder,1,(j+l)%3?'965125':'80b9c5')
  bottle(.062,.147,1.02,'f9f7ed')
  bottle(shoulder,shoulder+.052,.68,(j+l)%2?'2454a2':'e2d3bb')
 }
 convert(first,(o.turn||0)*pi/2,o.x,o.y)
 if(!rack)vessels115(o)
}
