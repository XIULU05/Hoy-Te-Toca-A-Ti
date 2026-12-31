import {cue} from './audio.js'
import {plush} from './regalos.js'
export {pareja} from './personajes.js'
import {resident} from './personajes.js'
function woodland(scene,fox){
 const root=group(scene),head=group(root,0,.47,.249),tail=group(root,0,.309,-.23)
 const coat=fox?0xc45525:0x655265,cream=0xffebcb,boots=0x392132
 egg(root,coat,0,.306,0,.186,.201,.326)
 egg(root,cream,0,.263,.186,.142,.168,.139)
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   egg(root,coat,s*.11,.16,k*.166,.064,.143,.065)
   egg(root,boots,s*.11,.059,k*.166+.016,.068,.051,.091)
  }
  const ear=group(head,.124*s,.123,0);ear.rotation.z=-s*.214
  cyl(ear,coat,0,.022,0,.007,.088,.225,5)
  cyl(ear,0xf29785,0,.039,.038,.001,.048,.131,4)
 }
 egg(head,coat,0,0,0,.212,.174,.168)
 for(const s of [-1,1]){
  egg(head,cream,.066*s,-.057,.134,.102,.067,fox?.103:.064)
  egg(head,boots,s*.094,.019,.151,.026,.036,.023)
  egg(head,ivory,s*.094+.006,.031,.172,.007)
  if(!fox)for(const y of [-.02,.02])rod(head,cream,[s*.092,-.048,.179],[s*.251,-.044+y,.181],.003)
 }
 egg(head,boots,0,-.036,fox?.232:.201,.033,.022,.024)
 if(fox){
  egg(tail,coat,0,.1,-.216,.113,.127,.279).rotation.x=.42
  egg(tail,cream,0,.192,-.409,.087,.095,.141).rotation.x=.5
 }else curve(tail,coat,[[0,0,0],[0,.092,-.122],[0,.332,-.14],[.02,.403,-.216]],.038)
 bake(head);bake(tail);pool(root,0,.029,0,.82,1.03)
 return {root,pose(t,f){head.rotation.set(.06*sin(2.2*t)-f*.25,.23*sin(t*1.2),.27*f);tail.rotation.y=sin(t*(3+f))*.56}}
}
export function local(parent,index){
 if(index!==12)return resident(parent,index)
 const root=group(parent),body=group(root,0,.559,0),torso=group(body),head=group(body,0,.685,0)
 // El viajero cúbico conserva su diseño propio.
 const hat=0x92193d,wool=0xc02145,skin=0xae603d,hair=0x32131b
 const legs=[],arms=[]
 function form(p,c,x,y,z,w,h,d){return box(p,c,x,y,z,w*2,h*2,d*2)}
 form(torso,wool,0,.148,0,.288,.381,.217)
 form(head,skin,0,.012,0,.321,.322,.306)
 form(head,hair,0,.121,.066,.34,.289,.303)
 for(const s of [-1,1]){
  form(head,0x21121c,s*.126,-.019,-.28,.039,.054,.033)
  form(head,ivory,s*.126,-.001,-.31,.011,.012,.009)
  const arm=group(body,s*.284,.326,0);arms.push(arm)
  form(arm,wool,0,-.143,0,.111,.218,.129);form(arm,hat,0,-.344,0,.094,.116,.092)
  const leg=group(root,s*.132,.533,0);legs.push(leg)
  form(leg,0x36304b,0,-.194,0,.119,.271,.119)
  form(leg,wood,0,-.415,-.042,.137,.129,.197)
  bake(leg);bake(arm)
 }
 bake(head);bake(torso)
 pool(root,0,.056,0,1.4,.998)
 return {root,head,pose(t,walking,greet,dance){
  body.position.y=.559+.014*sin(t*2.7)+abs(sin(t*5))*(dance?.196:walking?.048:0)
  body.rotation.z=sin(t*(dance?4:1.43))*(dance?.19:.04)
  head.rotation.y=.24*sin(t*1.37)
  for(let j=0;j<2;j++){
   const f=sin(t*7.2+j*pi)
   legs[j].rotation.x=walking?f*.431:dance?f*.271:0
   arms[j].rotation.x=walking?-.56*f:.193
   arms[j].rotation.z=(j?1:-1)*(dance?2.28+.389*f:greet&&j?2.184+.353*f:.278)
  }
 }}
}
export function inhabitants(scene,village,hero){
 const origins=[[28.1,8.45],[41.68,12],[42.1,7.6],[30.6,9.5],[31.35,8.11],[30.98,10.6],[10.26,12.75],[36.4,5.48],[40.22,8.55],[41.32,9.19],[41.42,7.86],[33.1,6.985],[4,15.9]]
 const residents=origins.map(([x,z],j)=>{
  const actor=local(scene,j);actor.root.scale.setScalar(j>=3&&j<6?.837:j===12?1:1.108+j%3*.036)
  actor.root.position.set(x,ground(x,z),z);return actor
 })
 const balls=[3,4,5].map(()=>egg(scene,snow,0,0,0,.097))
 const calf=bovine(scene),cow=bovine(scene),birds=[plush(scene,5),plush(scene,5)],squirrel=plush(scene,7),bunny=plush(scene,3)
 for(const [animal,x,z,k] of [[calf,14.55,-2.614,.891],[cow,13.345,.588,1.113],[squirrel,17.71,8.02,.427],[bunny,15.89,5.49,.54]]){
  animal.root.position.set(x,ground(x,z),z);animal.root.scale.setScalar(k)
 }
 const bird=plush(scene,5);bird.root.scale.setScalar(.426)
 bird.root.children.filter(a=>a.isMesh).forEach(a=>a.visible=false)
 const fence=V(16.56,.994,4.341),bun=hero.get('Cabeza')
 let lastTime=0,flight=0
 village.releaseBird=()=>{flight=0;village.flight=0;bird.root.position.copy(fence)}
 const companion=Array.from({length:7},(_,i)=>{const a=plush(scene,i);a.root.scale.setScalar(.633);return a})
 const farm=[]
 for(const [i,x,z] of [[0,11.56,-2.39],[1,12.42,-4.74],[2,16.187,2.768],[3,20.672,-.88],[4,16.76,-.39]]){
  const a=group(scene),hen=i>=2,coat=hen?(i===3?0xe28b40:0xffdbab):0xfff1d6
  if(hen){
   egg(a,coat,0,.225,0,.168,.18,.223)
   egg(a,coat,0,.413,.159,.132)
   for(let j=-1;j<=1;j++)egg(a,red,0,.538,.139+j*.055,.032,.061,.055)
   cyl(a,gold,0,.397,.311,.003,.055,.119).rotation.x=pi/2
   for(let j=-1;j<=1;j++)egg(a,0x603640,.081*j,.315,-.17,.055,.12,.068).rotation.x=-.55
   for(let k of [-1,1]){
    egg(a,0x321b1e,k*.085,.437,.248,.024)
    rod(a,gold,[k*.064,.018,.03],[k*.064,.167,.01],.018)
   }
  }else{
   egg(a,coat,0,.43,0,.297,.328,.422)
   for(let j=0;j<27;j++){
    const r=j*2.4,h=j/27*1.64-.76,f=Math.sqrt(1-h*h)
    egg(a,coat,.241*f*sin(r),.447+.282*h,.356*f*cos(r),.146)
   }
   egg(a,0x543132,0,.559,.383,.209,.242,.218)
   for(let k of [-1,1]){
    egg(a,dark,k*.205,.665,.384,.124,.066,.072)
    egg(a,ivory,k*.097,.586,.571,.034);egg(a,0x291622,k*.096,.586,.596,.022)
    for(let m of [-1,1])cyl(a,dark,.149*k,.151,.195*m,.066,.046,.278)
   }
   for(let j=-1;j<=1;j++)egg(a,coat,j*.104,.754,.451,.111)
  }
  bake(a);const shadow=pool(a,0,.045,0,hen?.646:1.2,hen?.73:1.36)
  farm.push({a,i,x,z,shadow,hen,phase:i*2.54})
 }
 const friends=[squirrel,bunny,woodland(scene,false),woodland(scene,true)]
 const paths=[[17.54,7.76],[11.45,1.37],[13.53,2.75],[18.95,.83]]
 friends.forEach((a,j)=>a.phase=j*3.27)
 village.animals=[calf.root,cow.root,...farm.map(o=>o.a),...friends.map(o=>o.root)]
 const handover=[]
 village.people=residents.map(a=>a.root)
 function update(t,p,fest,pet,selected,rest,cam,focus){
  const gather=smooth(fest/5),dance=fest>=16
  residents.forEach(({root,pose},i)=>{
   const [a,b]=origins[i],u=t+i*3.83,pace=clip(.24+sin(.62*u)),kids=i>=3&&i<6,walker=i===6||i===7
   const turn=i===0?pi:i===1?.31:i===2?pi-1.08:i===12?2.1:angleTo(a,b,36,10)
   let x=a,z=b,angle=turn,moving=false
   if(kids){x+=.735*sin(u*1.61);z+=.509*cos(u*1.61);moving=true;angle=u*1.61-1.57}
   if(walker){const f=sin(u*.573);x+=1.429*f;z+=.67*f;angle=cos(u*.573)>0?-2.01:1.13;moving=abs(cos(u*.573))>.2}
   if(i>=8&&i<11)angle=angleTo(x,z,40.36,10)
   if(fest<0)handover[i]=[x,z]
   else{
    const q=i/12*4.72-2.36
    const from=handover[i]||[x,z]
    x=lerp(from[0],36.08+sin(q)*5.55,gather);z=lerp(from[1],10.2-cos(q)*4.29,gather)
    angle=angleTo(x,z,36.08,14.9);moving=gather<1
   }
   const near=hypot(x-p.x,z-p.z)
   if(near<2.21&&fest<0)angle=angleTo(x,z,p.x,p.z)
   root.visible=!(i===12&&fest>=0)&&(i>=3||fest>=0)&&hypot(x-cam.position.x,z-cam.position.z)<26
   root.position.set(x,ground(x,z)+.055,z);root.rotation.y+=Math.atan2(sin(angle-root.rotation.y),cos(angle-root.rotation.y))*.16
   pose(u,moving,(near<3.1||kids)&&sin(u*2)>.03,dance)
   if(kids){
    const ball=balls[i-3],k=u%2/2;ball.visible=fest<0&&!focus
    ball.position.set(lerp(x,origins[3+(i-2)%3][0],k),1+sin(pi*k)*1.42,lerp(z,origins[3+(i-2)%3][1],k))
   }
  })
  farm.forEach(animal=>{
   const {a,i,x,z,hen}=animal,active=village.pet===a&&pet>0
   // Pause the patrol during contact. Resume from the same point after the stroke.
   if(!active)animal.phase+=clip(t-lastTime,0,.14)*(hen?1.3:.61)
   const k=animal.phase,u=x+.256*sin(k),v=z+.133*cos(k)
   const affection=active?sin(pi*pet):0,weight=smooth(affection*1.59)
   a.position.set(u,ground(u,v)+.014*abs(sin(t*6+i)),v)
   const facing=angleTo(p.x,p.z,u,v)
   if(active){
    const hands=palmCenter(hero),front=hen?.124:.443
    const contact=V(hands.x-front*sin(facing),a.position.y,hands.z-front*cos(facing))
    const lift=smooth((1-pet-.224)/.232)*smooth((pet-.184)/.221)
    contact.y+=clip(hands.y-a.position.y-(hen?.50-.29*lift:.804),0,hen?.92:.101)
    a.position.lerp(contact,weight)
   }
   animal.shadow.position.y=ground(a.position.x,a.position.z)+.034-a.position.y
   const turn=.757*cos(k)
   a.rotation.set((hen?.157*sin(k*4):.044*sin(k))*(1-weight),turn+weight*Math.atan2(sin(facing-turn),cos(facing-turn)),.035*sin(k*6)+affection*.07)
  })
  for(const [j,a] of [calf,cow].entries()){
   const {x,z}=a.root.position,dist=hypot(x-p.x,z-p.z)
   const petting=village.pet===a.root?pet:0
   const goal=dist<2.85||petting?angleTo(p.x,p.z,x,z):(j?.928:.64)+.137*sin(t)
   const diff=goal-a.root.rotation.y
   a.root.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-min(.15,t-lastTime)*8))
   a.pose(t+j,petting,hero)
  }
  for(const [j,a] of friends.entries()){
   const active=village.pet===a.root&&pet>0,f=active?sin(pi*pet):0
   if(!active)a.phase+=min(.12,t-lastTime)*(.86+.41*sin(t*.65+j))
   const k=a.phase,[cx,cz]=paths[j],x=cx+.721*sin(k),z=cz+.241*cos(k)
   const hop=(j<2?.165:.038)*max(0,cos(k*6))*abs(cos(k))
   a.root.position.set(x,ground(x,z)+hop*(1-f),z)
   const dir=Math.atan2(.721*cos(k),-.241*sin(k)),face=angleTo(p.x,p.z,x,z)
   a.root.rotation.y=dir+smooth(f*1.4)*Math.atan2(sin(face-dir),cos(face-dir))
   a.pose(k,f)
  }
  birds.forEach((b,i)=>{
   const f=max(0,sin(t*.749+i*.42))
   b.root.position.set(14.95+i*.386+f*1.5,1.004+f*2.4,4.344+f*.622)
   b.root.scale.setScalar(.392);b.root.rotation.y=i?-.614:.614;b.pose(t+i)
  })
  const welcome=p.x>10.4&&p.x<21.85&&p.z<4.59&&p.z>-1.28&&rest>1.34&&!pet&&!focus&&fest<0
  const before=flight
  flight=clip(flight+min(.1,t-lastTime)*(welcome?.603:-.746));lastTime=t
  if(before<1&&flight===1)cue('bird')
  village.flight=flight
  const k=smooth(flight),flutter=sin(pi*k)
  bird.root.position.copy(fence)
  if(k>0){
   bird.root.position.lerp(bun.localToWorld(V(.071,.778,.176)),k)
   bird.root.position.y+=1.815*flutter
  }
  bird.root.rotation.y=.49+.21*sin(t*2)+flutter*2.48
  bird.pose(t)
  bird.feet.forEach((a,j)=>a.rotation.z=(j?1:-1)*flutter*(1.02+.928*sin(t*31)))
  companion.forEach((a,j)=>{
   a.root.visible=selected===j&&fest>=0
   if(a.root.visible){a.root.position.set(p.x+.846,.121+.159*abs(sin(t*4)),p.z);a.pose(t)}
  })
 }
 return update
}
export const angleTo=(x,z,a,b)=>Math.atan2(x-a,z-b)

import {T,V,M,pi,tau,sin,cos,hypot,abs,min,max,clip,smooth,rand,lerp,mesh,group,egg,box,rod,curve,cyl,star,pool,halo,light,wood,dark,glass,ivory,gold,snow,red,bake,canvasTexture,lit,mist,finish} from './arte.js'
import {ground,onBridge} from './valle.js'
function palmCenter(hero){
 return hero.get('Mano1').getWorldPosition(V()).lerp(hero.get('Mano-1').getWorldPosition(V()),.5)
}
// A quadruped, separate from the miniature stitched cow on the seventh box.
function bovine(parent){
 const root=group(parent),body=group(root),head=group(root,0,1.089,.64),tail=group(root,0,1.027,-.634)
 const ears=[]
 const milk=0xffe5c8,spot=0x30232b,nose=0xf39582
 egg(body,milk,0,.82,0,.425,.44,.813,22)
 egg(body,spot,.027,.867,-.324,.421,.431,.478,20)
 egg(body,milk,0,.647,.39,.389,.29,.28)
 for(let s of [-1,1]){
  egg(body,spot,s*.324,.809,.299,.102,.221,.256,14)
  for(let b of [-1,1]){
   const x=.225*s,z=.439*b
   cyl(body,milk,x,.4,z,.139,.086,.634,12)
   egg(body,spot,x,.104,z,.109,.104,.128)
   egg(body,milk,x,.402,z,.118,.155,.117)
  }
 }
 egg(head,milk,0,0,0,.356,.408,.374,20)
 egg(head,spot,-.157,.12,.061,.248,.316,.312,18)
 egg(head,spot,.239,.024,.177,.109,.159,.172,14)
 for(let s of [-1,1]){
  const ear=group(head,.296*s,.128,.021);ears.push(ear)
  egg(ear,spot,.101*s,0,0,.213,.098,.136)
  egg(ear,nose,.122*s,0,.057,.16,.065,.098)
  bake(ear)
  curve(head,0xeabc74,[[s*.21,.258,0],[s*.271,.382,.018],[s*.243,.52,.04]],.054)
  egg(head,0x1c1321,s*.169,.018,.337,.051,.074,.049)
  egg(head,ivory,s*.169-.012,.041,.373,.018)
 }
 egg(head,nose,0,-.161,.343,.291,.19,.18,24)
 for(let s of [-1,1])egg(head,0x80382f,.126*s,-.128,.494,.028,.042,.018)
 curve(head,dark,[[-.067,-.241,.502],[0,-.264,.501],[.067,-.241,.502]],.009)
 cyl(head,red,0,-.314,-.044,.282,.29,.096)
 cyl(head,gold,0,-.417,.24,.059,.118,.147);egg(head,dark,0,-.491,.246,.034)
 curve(tail,spot,[[0,0,0],[.09,-.169,-.253],[.055,-.552,-.268]],.029)
 egg(tail,spot,.05,-.574,-.269,.069,.102,.071)
 bake(body);bake(head);bake(tail);pool(root,0,.073,0,1.697,2.622)
 return {root,pose(t,pet=0,hero){
  head.rotation.set(.074*sin(t*2.14)-.212*sin(pet*pi),.187*sin(t*1.53),.079*cos(t*2)+.098*sin(pet*pi))
  head.position.y=1.033+.172*sin(pet*pi)+.042*sin(t*1.922)
  const f=smooth(pet*4.15)*smooth((1-pet)*4.09)
  head.position.z=.64
  if(f>0){
   const hand=root.worldToLocal(palmCenter(hero))
   head.rotation.x=lerp(head.rotation.x,.328+.082*sin(t*8),f)
   head.rotation.y*=1-f
   head.position.y=lerp(head.position.y,clip(hand.y-.237,.831,1.251),f)
   head.position.z=lerp(.64,clip(hand.z-.316,.502,.883),f)
  }
  for(const [j,ear] of ears.entries())ear.rotation.z=(j?1:-1)*(.397+.096*sin(2*t+j)+f*.374*sin(t*12+j))
  tail.rotation.z=(.444+f*.31)*sin(t*2.31+f*4)
 }}
}
