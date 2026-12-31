import {T,V,pi,tau,sin,cos,abs,hypot,min,max,clip,smooth,angle,lerp,group,egg,box,pool,halo,mist,lit,light,canvasTexture,wood,red,ivory,gold,cyl} from './arte.js'
import {onBridge,stream,ground,pathDistance} from './valle.js'
import {paperPlane} from './regalos.js'
import {angleTo} from './actores.js'
import {cue,step,prefs,stopSteps} from './audio.js'
// Cost grid includes the single bridge, all walls and the stepped borders of the plaza.
export function routes(nav){
 const w=145,h=115,unit=1/3,grid=new Float32Array(w*h),dist=new Float32Array(w*h)
 const coords=i=>[i%w*unit,Math.floor(i/w)*unit-6]
 const id=(x,z)=>Math.round(x/unit)+w*Math.round((z+6)/unit)
 for(let i=0;i<grid.length;i++){
  const [x,z]=coords(i)
  if(nav.valid(x,z))grid[i]=1+.87*min(2,pathDistance(x,z))
 }
 const clear=(x,z,a,b)=>{
  const steps=Math.ceil(hypot(x-a,z-b)*9)
  for(let i=1;i<=steps;i++)if(!nav.valid(lerp(x,a,i/steps),lerp(z,b,i/steps)))return false
  return true
 }
 function search(x,z){
  dist.fill(Infinity)
  const q=[]
  for(let i=0;i<grid.length;i++){
   if(!grid[i])continue
   const [a,b]=coords(i),d=hypot(x-a,z-b)
   if(d<1.191){dist[i]=d/unit;q.push(i)}
  }
  const inQ=new Set(q)
  for(let j=0;j<q.length;j++){
   const a=q[j];inQ.delete(a)
   for(const offset of [1,-1,w,-w,1+w,1-w,w-1,-w-1]){
    const b=a+offset
    if(!grid[b])continue
    if(Math.abs(offset)!==1&&Math.abs(offset)!==w&&(!grid[a+Math.sign(offset)*w]||!grid[b-Math.sign(offset)*w]))continue
    const v=dist[a]+grid[b]*(abs(offset)===1||abs(offset)===w?1:1.414)
    if(v+.001<dist[b]){
     dist[b]=v
     if(!inQ.has(b)){q.push(b);inQ.add(b)}
    }
   }
  }
 }
 let key=''
 return (p,g)=>{
  if(!g)return null
  if(key!==g){key=g;search(g.x,g.z)}
  const d=hypot(p.x-g.x,p.z-g.z)
  if(d<2.17)return g
  if(d<9.2&&clear(p.x,p.z,lerp(p.x,g.x,1-1/d),lerp(p.z,g.z,1-1/d)))return g
  let k=id(p.x,p.z),best=Infinity,out
  for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
   let a=k+i+j*w
   if(!grid[a]||dist[a]>best)continue
   let [x,z]=coords(a),r=hypot(x-p.x,z-p.z)
   if(r>2.55||r<.3)continue
   const cost=dist[a]+r*.76
   if(cost<best&&clear(p.x,p.z,x,z)){best=cost;out={x,z}}
  }
  return out||g
 }
}
export function effects(scene){
 const plane=paperPlane(scene),dust=Array.from({length:19},()=>egg(scene,light,0,0,0,.016,undefined,undefined,6))
 const planeLight=new T.PointLight(0xffa13d,3.4,3.4);scene.add(planeLight)
 const print=canvasTexture(64,128,c=>{
  c.fillStyle='#dcdcf8';c.beginPath();c.roundRect(4,3,56,119,26);c.fill();c.strokeStyle='#62569a';c.lineWidth=6
  for(let j=0;j<6;j++){c.beginPath();c.moveTo(10,j*18+12);c.lineTo(32,j*18+22);c.lineTo(54,j*18+12);c.stroke()}
 })
 const steps=Array.from({length:40},()=>pool(scene,0,0,0,.252,.39,0x746599,.76,print))
 let index=0
 function footprint(p,t,rotation){
  const side=(index++%2?1:-1),s=.134*side,deck=onBridge(p.x,p.z)
  step(deck,side*.162)
  if(deck||hypot(p.x-36.08,p.z-9.8)<6.69)return
  const a=steps[index%steps.length],x=p.x+s*cos(rotation),z=p.z-s*sin(rotation)
  a.visible=true;a.position.set(x,ground(x,z)+.033,z)
  a.rotation.y=rotation;a.userData.time=t
 }
 const breath=halo(scene,0,0,0,.5,0xfffaff,.28)
 function update(p,t,dt,g,landing,idle,hero){
  for(const a of steps){
   a.visible=a.userData.time!==undefined&&t-a.userData.time<17
   if(a.visible)a.material.opacity=.71*clip(1-(t-a.userData.time)/17)
  }
  const f=(idle-10.54)%4
  breath.visible=idle>10.54&&f<1.68
  if(breath.visible){
   breath.position.set(.1,1.556,-.369-f*.268).applyQuaternion(hero.quaternion).add(p);breath.material.opacity=.283*sin(f*pi/1.68);breath.scale.setScalar(.24+.46*f)
  }
  plane.visible=planeLight.visible=!!g
  for(const a of dust)a.visible=!!g
  if(!g)return
  const a=angleTo(p.x,p.z,g.x,g.z),dx=-sin(a),dz=-cos(a),d=min(2.12,hypot(g.x-p.x,g.z-p.z)*.74)
  const k=landing>=0?1-smooth(landing/2.01):0
  const dest=V(p.x+dx*d-k*4.38,p.y+1.594+.351*abs(dz)+.108*sin(t*2.97)+k*1.76,p.z+dz*d-4*k)
  plane.position.lerp(dest,landing>=0?1:1-Math.exp(-dt*8));plane.rotation.set(.187,a,.182*sin(t*3),'YXZ')
  planeLight.position.copy(plane.position)
  dust.forEach((b,j)=>{
   let f=(j/dust.length+t*.76)%1
   b.position.copy(plane.position);b.position.x-=dx*f*1.18+.054*sin(j+t);b.position.z-=dz*f*1.18;b.position.y+=.068*cos(t+j)-f*f*.557
   b.scale.setScalar(.019*(1.47-f))
  })
 }
 return {footprint,update}
}
export function stroll(w,keys){
 const {p,hero,nav,camera}=w
 let view=-.126,yaw=view,pitch=.215,tilt=pitch,vx=0,vz=0,idle=0,drag=null,pan=0,framing=0
 const canvas=w.renderer.domElement
 const pad=document.createElement('div'),knob=document.createElement('i')
 pad.className='palanca';pad.append(knob);canvas.parentElement.append(pad)
 let finger=null,sx=0,sz=0
 function release(){
  finger=null;sx=sz=0;knob.style.transform=''
 }
 function steer(e){
  if(e.pointerId!==finger)return
  const r=pad.getBoundingClientRect(),x=(e.clientX-r.x)/r.width*2-1,z=(e.clientY-r.y)/r.height*2-1
  const d=hypot(x,z),k=d>.17?1/max(1,d):0
  sx=x*k;sz=z*k;knob.style.transform='translate('+sx*86+'%,'+sz*86+'%)'
 }
 pad.onpointerdown=e=>{if(finger===null){pad.setPointerCapture(e.pointerId);finger=e.pointerId;steer(e)}}
 pad.onpointermove=steer
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(e.pointerId===finger)release()}
 const react=()=>{idle=0}
 const reset=()=>{stopSteps();release();keys.clear();vx=vz=0;drag=null;react()}
 const center=g=>{react();view=yaw+angle((g?angleTo(p.x,p.z,g.x,g.z):hero.root.rotation.y)-yaw);tilt=.286}
 const aim=(x,z)=>{hero.root.rotation.y=angleTo(p.x,p.z,x,z)}
 function movement(dt){
  const has=k=>keys.has(k)
  let x=(has('KeyD')||has('ArrowRight'))-(has('KeyA')||has('ArrowLeft')),z=(has('KeyS')||has('ArrowDown'))-(has('KeyW')||has('ArrowUp'))
  x+=sx;z+=sz
  const m=hypot(x,z),r=(has('ShiftLeft')||has('ShiftRight')?4.67:2.48)/max(1,m)
  if(m||drag)react();else idle+=dt
  if(!m)stopSteps()
  const damp=1-Math.exp(-(m?12:19)*dt)
  vx+=((x*cos(yaw)+z*sin(yaw))*r-vx)*damp;vz+=((z*cos(yaw)-x*sin(yaw))*r-vz)*damp
  const a=p.x,b=p.z;
  if(!w.overlook)(w.inside||nav).move(p,vx*dt,vz*dt)
  const d=hypot(p.x-a,p.z-b)
  if(d>.0002)hero.root.rotation.y+=angle(angleTo(a,b,p.x,p.z)-hero.root.rotation.y)*(1-Math.exp(-dt*13))
  return d
 }
 function follow(dt,landing=false){
  const f=(idle-16)%25,shift=idle>16&&!prefs.reduced?(Math.floor((idle-16)/25)%2?-1:1)*.384*smooth(f/9)*(1-smooth((f-11)/9)):0
  pan=lerp(pan,shift,1-Math.exp(-dt*5))
  yaw+=(view-yaw)*(1-Math.exp(-dt*10));pitch=lerp(pitch,tilt,1-Math.exp(-dt*8))
  if(w.overlook)return {hide:true}
  const library=w.inside?.door.kind==='library',entry=library?smooth((p.z-1.2)/2.7):0
  const guest=w.guests?.nearby()?.root.position
  const facing=guest?cos(yaw-angleTo(p.x,p.z,guest.x,guest.z)):0
  framing=lerp(framing,prefs.reduced?0:smooth((facing-.71)/.26),1-Math.exp(-dt*5.3))
  const a=yaw+pan,dist=(w.inside?4.05+1.17*entry:4.51)+2.8*abs(pan)-1.21*framing,side=(w.inside?.79+1.02*entry:1.025)+1.21*framing,eye=V(p.x,p.y+1.558+entry*.73,p.z)
  let offset=V(dist*cos(pitch)*sin(a)+side*cos(a),dist*sin(pitch),dist*cos(pitch)*cos(a)-side*sin(a))
  let f0=1
  for(let i=.09;i<=1;i+=.027){
   const x=p.x+i*offset.x,z=p.z+i*offset.z,y=eye.y+i*offset.y
   const actors=w.inside?w.inside.people||[]:w.village.people
   const inWay=a=>a.visible&&y<a.position.y+(a.userData.height||2.25)&&hypot(x-a.position.x,z-a.position.z)<.39
   if(i>.29&&(actors.some(inWay)||w.robert.root.parent===(w.inside?.scene||w.scene)&&inWay(w.robert.root))){f0=max(.25,i-.052);break}
   if((!w.inside&&pitch<0&&eye.y+i*offset.y<ground(p.x+i*offset.x,p.z+i*offset.z)+.235)||(w.inside||nav).blocked(p.x+i*offset.x,p.z+i*offset.z,.147,eye.y+i*offset.y)){f0=max(.038,i-.067);break}
  }
  return {pos:eye.addScaledVector(offset,f0),q:new T.Quaternion().setFromEuler(new T.Euler(-pitch,a+.349*framing,0,'YXZ')),hide:f0<.245}
 }
 function bind(live){
  let anchorX,anchorY
  canvas.onpointerdown=e=>{
   if(!live())return
   react();canvas.classList.remove('cursor-free')
   if(e.pointerType==='mouse'){
    if(document.fullscreenElement&&!document.pointerLockElement)canvas.requestPointerLock?.()?.catch(()=>{})
    return
   }
   anchorX=e.clientX;anchorY=e.clientY;drag=e.pointerId;canvas.setPointerCapture(e.pointerId)
  }
  function rotate(e){
   if(!live()||e.pointerType!=='touch'&&canvas.classList.contains('cursor-free')||!document.hasFocus())return
   let dx=e.movementX,dy=e.movementY
   if(e.pointerType==='touch'){dx=e.clientX-anchorX;dy=e.clientY-anchorY;anchorX=e.clientX;anchorY=e.clientY}
   if(!Number.isFinite(dx+dy)||!(dx||dy))return
   react()
   view-=dx*6.7*prefs.sensitivity/innerWidth
   tilt=clip(tilt+dy*1.73*prefs.sensitivity/innerHeight,w.overlook?-.89:-.32,1.01)
  }
  canvas.onpointermove=e=>{if(!document.pointerLockElement&&(e.pointerType==='mouse'||e.pointerId===drag))rotate(e)}
  document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas)rotate(e)})
  canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null
  document.addEventListener('pointerlockchange',()=>{
  reset();canvas.classList.toggle('cursor-free',!document.pointerLockElement&&live())
 })
 document.addEventListener('keydown',e=>{
  if(!live()||e.code!=='KeyQ'||e.repeat)return
  if(document.pointerLockElement)document.exitPointerLock()
  else canvas.classList.toggle('cursor-free')
  })
 }
 return {get stepping(){return !!(sx||sz)||[...keys].some(k=>/^(Key[WASD]|Arrow)/.test(k))},get pitch(){return pitch},look(a,b=.24){pan=0;view=yaw=a;pitch=tilt=b;reset()},get idle(){return idle},get yaw(){return yaw},get pan(){return pan},reset,react,center,aim,movement,follow,bind}
}
