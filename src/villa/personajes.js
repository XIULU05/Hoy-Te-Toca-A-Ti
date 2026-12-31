import {T,group,egg,box,rod,pool,wood,dark,ivory,pi,sin,cos,smooth,clip,abs,max,lerp} from './arte.js'
import {GLTFLoader} from '../../assets/vendor/GLTFLoader.js'
import {clone} from '../../assets/vendor/SkeletonUtils.js'

let library
function spawn(parent,name){
 const root=clone(library.getObjectByName(name))
 parent.add(root)
 const get=label=>root.getObjectByName(label+name)
 const skin=get('Piel')
 skin.castShadow=skin.receiveShadow=true
 skin.material.map.anisotropy=4
 const hips=get('Cadera'),torso=get('Torso'),head=get('Cabeza')
 const legs=[-1,1].map(s=>({s,thigh:get('Muslo'+s),knee:get('Rodilla'+s),foot:get('Pie'+s),arm:get('Brazo'+s),elbow:get('Codo'+s)}))
 return {root,get,skin,hips,torso,head,legs,height:hips.position.y}
}
export async function pareja(scene){
 library=(await new GLTFLoader().loadAsync('./assets/villa/invierno.glb')).scene
 return ['Vayholine','Robert'].map(name=>{
  const {root,get,skin,hips,torso,head,legs,height}=spawn(scene,name)
  pool(root,0,.054,0,1.42,1.04)
  let phase=0
  function animate(t,distance=0,speed=0,idle=0,reach=0,hold=0,gesture=null,low=0){
   const prev=phase
   phase+=distance*pi/(.61+speed*.045)
   const sip=gesture==='taza',pet=gesture==='caricia',lift=clip((reach-.936)/.412)
   const reachWeight=gesture?clip(reach/(sip?.936:pet?.97:.741)):0
   const crouch=pet?low*reachWeight:0
   const liftArm=sip?lerp(1.14,1.47,lift):pet?1.08-.55*low+.075*sin(t*8):.66
   const turn=sip?.12*(1-lift):.06
   const fold=sip?.23+.48*lift:pet?.59:.65
   const w=clip(speed/2.21),stride=sin(phase)*w,rest=smooth((idle-10)*.65)*(1-smooth((idle-23)*.4))
   hips.position.y=height-.26*crouch-.016*w+.028*abs(stride)
   hips.rotation.y=-stride*.068
   torso.rotation.set(-.48*crouch-.025*speed+.012*sin(t*2.63),stride*.156,.018*sin(t*1.56)*(1-w)+.042*rest)
   head.rotation.set(.018*sin(t*2)+rest*.17-reach*.121,.066*sin(t*1.14)-stride*.09-.43*rest,.027*sin(t*1.7))
   for(const {s,thigh,knee,foot,arm,elbow} of legs){
    const swing=max(0,cos(phase)*s)*w,grip=hold===s
    thigh.rotation.x=.797*crouch+stride*s*(.324+.032*speed)+.054*w+.14*swing
    knee.rotation.x=-1.57*crouch-.51*swing-.058*w
    foot.rotation.x=.773*crouch+.19*swing-.119*stride*s
    arm.rotation.order='YXZ'
    arm.rotation.x=grip?.07:lerp(-stride*s*.361+.03,gesture?liftArm:1.06,gesture?reachWeight:reach)
    arm.rotation.y=s*turn*reachWeight
    arm.rotation.z=s*(grip?.039:lerp(.034+.015*sin(t*2.7),-.17-(sip?.18*lift:0),reachWeight))
    elbow.rotation.set(gesture?lerp(.068+.059*w,fold,reachWeight):.068+.059*w+reach*.28,s*.55*reachWeight,-s*.37*reachWeight)
   }
   return Math.floor(phase/pi)!==Math.floor(prev/pi)
  }
  return {root,get,animate}
 })
}
const roles=['Panadero','Trenzas','Abuela','Explorador','Orejeras','Lector','Bufanda','Capa','Lector','Trenzas','Explorador','Bufanda']
export function resident(parent,index){
 const name=roles[index],{root,get,hips,torso,head,legs,height}=spawn(parent,name)
 const music=index===11,free=['Bufanda','Explorador'].includes(name)
 root.scale.setScalar(1.14)
 if(index>=8){const skin=get('Piel');skin.material=skin.material.clone();skin.material.color.set([0xf3dbc2,0xb9d4ff,0xffdfba,0xe7d4ff][index-8])}
 if(music){
  const v=group(torso,-.108,.259,-.287)
  v.rotation.z=.9
  for(const h of [0,.167])egg(v,0xac4c19,0,h,0,.137,.103,.049)
  box(v,dark,0,.193,-.048,.039,.49,.038)
  rod(get('Mano1'),ivory,[0,-.155,0],[-.31,.314,-.097],.012)
 }
 pool(root,0,.05,0,1.22,.929)
 let wave=0
 return {root,head,pose(t,walking,greet,dance){
  const f=sin(t*7.2),step=walking?.32:dance?.18:0
  wave=lerp(wave,greet?1:0,.13)
  hips.position.y=height+abs(f)*(dance?.125:walking?.026:0)
  torso.rotation.set(.012*sin(t*2.37),f*step*.23,sin(t*(dance?4:1.43))*(dance?.119:.029))
  head.rotation.set(.039*sin(t*2.32)-wave*.139,.143*sin(t*1.37),.049*cos(t*2))
  for(const {s,thigh,knee,arm,elbow} of legs){
   const raise=s>0?wave:0
   thigh.rotation.x=f*step*s
   knee.rotation.x=-step*max(0,cos(t*7.2)*s)
   arm.rotation.x=music?.39+.09*f*s:free?-.44*f*step*s+.148*raise:.035*sin(t*2)
   arm.rotation.z=s*(free&&!music?dance?.143+.061*f:raise*(.104+.052*f):.018)
   elbow.rotation.x=music?.28:free?.218*raise:0
   elbow.rotation.z=free?s*raise*.074:0
  }
 }}
}
