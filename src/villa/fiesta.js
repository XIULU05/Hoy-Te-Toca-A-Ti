import {T,V,pi,tau,sin,cos,abs,hypot,min,max,sqrt,clip,smooth,angle,lerp,group,egg,box,halo,mist,lit,light} from './arte.js'
import {ground} from './valle.js'
import {cue,crescendo,prefs} from './audio.js'
export function shot(position,target){
 const m=new T.Matrix4().lookAt(position,target,V(0,1,0))
 return {pos:position,q:new T.Quaternion().setFromRotationMatrix(m)}
}
export function mixShot(a,b,k){
 return {pos:a.pos.clone().lerp(b.pos,k),q:a.q.clone().slerp(b.q,k)}
}
export function fiesta(w){
 const {scene,robert,hero,p,camera,village}=w
 const bursts=Array.from({length:8},(_,j)=>{
  let g=new T.BufferGeometry(),color=[0xffb034,0xfa6685,0xffdc8b,0x53fafa,0xa48aff,0xff8ebd,0xffc763,0xfe8257][j]
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(1800*3),3))
  const f=new T.Points(g,new T.PointsMaterial({size:.428,map:mist,transparent:true,color,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  f.frustumCulled=false;f.visible=false;scene.add(f)
  return {f,color,previous:-1}
 })
 const flash=new T.PointLight(0xffdd88,0,27);scene.add(flash)
 let start,initial,robertStart,tick=-1,lastTime=0
 const clock=shot(V(38.91,7.34,8.48),V(38.91,7.24,4.14))
 const sky=shot(V(35,3.521,18.948),V(35,10.851,4.343))
 const final=shot(V(35.76,1.128,22.71),V(35.96,2.567,16.49))
 function begin(){
  robert.root.visible=true;start=p.clone();robertStart=robert.root.position.clone()
  initial={pos:camera.position.clone(),q:camera.quaternion.clone()};tick=-1;lastTime=0
  for(const b of bursts)b.previous=-1
  crescendo()
 }
 function fireworks(t,deck){
  let peak=0
  bursts.forEach((b,j)=>{
   const {f}=b,q=t-j*.648
   f.visible=q>=0
   if(q<0)return
   const period=t>15?10.74:5.37,age=q%period,rise=1.322,life=age-rise,n=f.geometry.attributes.position
   if(age>4.85){f.visible=false;b.previous=-1;return}
   const x=deck?deck.x+(j%2?1:-1)*(24+.55*j):36+[ -13,13,-8,15,8,-16,11,-11 ][j],y=deck?deck.y+6+(j%3)*2.54:11.479+j%3*1.853,z=deck?deck.z+36:-2+j%2*2.1
   f.position.set(x,0,z)
   f.material.opacity=clip(1-max(0,life-1.31)/2.076)*(prefs.reduced?.67:1)
   if(life<0){
    f.geometry.setDrawRange(0,42)
    for(let k=0;k<42;k++)n.setXYZ(k,.124*sin(2*k),max(0,age-.007*k)/rise*y,.104*cos(2*k))
   }else{
    if(b.previous<0)cue('boom',clip((x-36)/12,-1,1))
    const k0=1-life/.81
    if(k0>peak){peak=k0;flash.position.set(x,5.6,7);flash.color.set(b.color)}
    f.geometry.setDrawRange(0,1800)
    for(let k=0;k<1800;k++){
     const i=k%120,u=i*2.4,h=i/60-1,s=sqrt(1-h*h),a=max(0,life-.043*Math.floor(k/120)),r=(4.33+.847*sin(i*98))*(1-Math.exp(-a*1.86))
     const form=(j+Math.floor(q/period))%5,theta=i*tau/120
     const drift=a*a*.64
     if(form===1)n.setXYZ(k,r*sin(theta)**3,y+r*(13*cos(theta)-5*cos(2*theta)-2*cos(3*theta)-cos(4*theta))/16-drift,.14*sin(u))
     else if(form===2||form===3){
      const v=theta+(form===2?.29*a:0),size=(form===2?.56+.45*(i%2):.69+.31*cos(5*theta))*4.83*(1-Math.exp(-a*2))
      n.setXYZ(k,cos(v)*size,y+size*sin(v)-drift,.25*r*sin(v))
     }else n.setXYZ(k,s*cos(u)*r,y+r*h-drift*(form===4?1.73:1),s*sin(u)*r)
    }
   }
   b.previous=life;n.needsUpdate=true
  })
  flash.intensity=peak*(prefs.reduced?13:91)
 }
 function update(t,ui){
  const walk=smooth(t/4.29),between=V(35.327,.1,16.185)
  p.lerpVectors(start,between.clone().add(V(.411,0,0)),walk);p.y=ground(p.x,p.z)
  const rp=robert.root.position
  rp.lerpVectors(robertStart,p.clone().add(V(-.828,0,0)),smooth(t/1.262));rp.y=ground(rp.x,rp.z)
  // Hold hands while walking toward the clearing, then turn together toward midnight.
  const heading=Math.atan2(start.x-35.738,start.z-16.185)
  hero.root.rotation.y=robert.root.rotation.y=heading*(1-smooth((t-3.08)/1.21))
  let dt=max(0,t-lastTime);lastTime=t
  for(const [j,a] of [robert,hero].entries())a.animate(t,dt*(1-walk)*2,walk===1?0:1.48,0,0,j?-1:1)
  let follow=shot(V(p.x-.321,2.133,p.z+5.176),V(p.x-.4,1.29,p.z))
  let view=mixShot(initial,follow,smooth(t/1.43))
  if(t>=4.12)view=mixShot(view,clock,smooth((t-4.12)/1.88))
  if(t>=16)view=mixShot(clock,sky,smooth((t-16)/2.67))
  if(t>=19.67)view=mixShot(sky,final,smooth((t-19.67)/3.207))
  let s=clip(t-6,0,10)
  village.clock(t>=16?0:86340+50*smooth(t/6)+s)
  if(t>=6&&Math.floor(s)!==tick){
   tick=Math.floor(s);ui.number(tick===10?'':String(10-tick))
   if(tick===10){cue('midnight');cue('crowd');ui.message('¡Medianoche!  ·  Campanas y fuegos artificiales',2760)}
   else cue('tick')
  }
  fireworks(t-16)
  return view
 }
 return {begin,update,fireworks,clear(){for(const b of bursts)b.f.visible=false;flash.intensity=0}}
}
