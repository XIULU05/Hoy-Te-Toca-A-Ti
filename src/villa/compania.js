import {angle,sin,cos,hypot,min,max} from './arte.js'
import {angleTo} from './actores.js'
import {ground} from './valle.js'

// Follow the player's own traversable path, retaining its corners at doorways.
export function company(w){
 const {p,robert}=w,b=robert.root,q=b.position
 let trail=[],room,blocked=0
 function place(space){
  room=w.inside
  ;(room?.scene||w.scene).add(b)
  trail=[p.clone()];blocked=0
  for(const sign of [-1,1])for(const offset of [1.31,.87,2.04,2.91]){
   const a=w.hero.root.rotation.y+sign*offset,x=p.x+1.26*sin(a),z=p.z+1.26*cos(a)
   if(space.valid(x,z)&&[.33,.66].every(t=>space.valid(p.x+t*(x-p.x),p.z+t*(z-p.z)))){
    q.set(x,room?0:ground(x,z),z);b.rotation.y=angleTo(x,z,p.x,p.z);return
   }
  }
  q.copy(p)
 }
 return function follow(t,dt,pet){
  const space=w.inside||w.nav
  b.visible=!w.overlook
  if(!b.visible){trail=[];return}
  if(!trail.length||room!==w.inside||q.distanceTo(p)>5.4||blocked>.85)place(space)
  if(trail.at(-1).distanceTo(p)>.128)trail.push(p.clone())
  if(pet||(room?.door.kind==='shop'&&p.z<1.5&&q.distanceTo(p)<2.2))trail=[p.clone()]
  let left=0,last=p
  for(let i=trail.length-1;i>=0;i--){left+=last.distanceTo(trail[i]);last=trail[i]}
  const x=q.x,z=q.z,dist=hypot(x-p.x,z-p.z)
  if(!pet&&!(room?.door.kind==='shop'&&p.z<1.5&&dist<2.2)&&(dist>1.34||left>2.02)){
   let budget=min(4.85,1.72+1.71*max(0,dist-1.2))*min(dt,.1)
   while(trail.length&&budget>.001){
    const a=trail[0],dx=a.x-q.x,dz=a.z-q.z,d=hypot(dx,dz)
    if(d<.045){trail.shift();continue}
    const step=min(budget,d)
    space.move(q,dx*step/d,dz*step/d);budget-=step
    if(step<d)break
   }
  }else if(dist<.87){
   const a=dist>.01?angleTo(p.x,p.z,x,z):w.hero.root.rotation.y+1.57
   space.move(q,-sin(a)*dt*1.56,-cos(a)*dt*1.56)
   trail=[p.clone()]
  }
  if((room?.door.kind==='shop'&&p.z<1.5)||pet){
   const s=q.x>p.x?1:-1
   const dx=p.x+s*1.45-q.x,dz=p.z+(pet?-.66:.26)-q.z,d=hypot(dx,dz)
   if(d>.047){
    const f=min(1,dt*2.46/d)
    space.move(q,dx*f,dz*f)
   }
  }
  // Give the over-the-shoulder camera a clear line past Robert.
  if(!w.inside&&!pet&&dist<1.72){
   const cam=w.camera.position,dx=cam.x-p.x,dz=cam.z-p.z,length=hypot(dx,dz)||1
   const side=((q.x-p.x)*dz-(q.z-p.z)*dx)/length
   if(((q.x-p.x)*dx+(q.z-p.z)*dz)/length>.25&&Math.abs(side)<.94){
    const drift=(side<0?-1:1)*min(dt*1.76,.94-Math.abs(side))
    space.move(q,dz/length*drift,-dx/length*drift)
   }
  }
  const move=hypot(q.x-x,q.z-z)
  blocked=move<.002&&dist>1.78?blocked+dt:0
  const turn=move>.002?angleTo(x,z,q.x,q.z):angleTo(q.x,q.z,p.x,p.z)
  b.rotation.y+=angle(turn-b.rotation.y)*(1-Math.exp(-dt*(move>.002?11:3)))
  robert.animate(t,move,move/dt||0)
 }
}
