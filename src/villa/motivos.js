import {T,group,mesh,box,curve,cyl,halo,egg,gold,light,star,pi,tau,smooth,sin,cos} from './arte.js'
export function emblem(base,i){
 const g=group(base),parts=[]
 if(i===0){
  box(g,0xffdfa4,0,0,0,.49,.31,.05,.019)
  curve(g,0xb65a35,[[-.229,.131,.031],[0,-.034,.031],[.229,.131,.031]],.012)
  egg(g,0xb42731,0,-.029,.042,.055,.054,.019)
  star(g,light,0,-.028,.064,.028)
 }
 if(i===1){
  for(let j=0;j<10;j++){
   const a=tau*j/10
   curve(g,0xe3f9ff,[[0,0,0],[.43*cos(a),.237*sin(a)-.056,0],[.93*cos(a),.677*sin(a),0]],.005)
  }
  for(const radius of [.46,.71])curve(g,0xc2ebff,Array.from({length:11},(_,j)=>[radius*cos(j*tau/10),radius*.681*sin(j*tau/10),0]),.006,28)
 }
 if(i===2){
  cyl(g,0xf79732,0,0,0,.22,.17,.295,32)
  cyl(g,0x74312b,0,.155,0,.204,.207,.012,32)
  mesh(g,new T.TorusGeometry(.116,.021,8,24),gold,.229,0,0)
  star(g,light,0,0,.221,.083)
  for(const s of [-1,1])parts.push(curve(g,0xffdfbc,[[.072*s,.16,0],[.119*s,.297,0],[.034*s,.432,0],[.128*s,.641,0]],.012))
 }
 if(i===3){
  const moon=new T.Shape()
  moon.moveTo(.193,.368);moon.bezierCurveTo(-.548,.492,-.54,-.557,.225,-.362)
  moon.bezierCurveTo(-.187,-.253,-.228,.258,.193,.368)
  mesh(g,new T.ExtrudeGeometry(moon,{depth:.045,bevelThickness:.018,bevelSize:.013}),light)
  parts.push(star(g,light,.111,.064,.038,.135))
 }
 if(i===4)for(const s of [-1,1]){
  const lamp=group(g,s*.587,0,.061)
  cyl(lamp,light,0,0,0,.133,.104,.291,6)
  cyl(lamp,gold,0,.192,0,.046,.175,.111,6)
  cyl(lamp,gold,0,-.161,0,.139,.152,.044,6)
  for(const x of [-.087,.087])box(lamp,0x944122,x,0,.079,.018,.283,.018)
  halo(lamp,0,0,.021,1.37,0xff9226)
  parts.push(lamp)
 }
 if(i===5)for(const s of [-1,1]){
  const ribbon=curve(g,s>0?0xffd38c:0xf87697,Array.from({length:41},(_,j)=>{
   const a=j*pi/40
   return [s*.761*sin(a)**3,.048*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),0]
  }),.023,60)
  parts.push(ribbon)
 }
 if(i===6){
  mesh(g,new T.TorusGeometry(.541,.013,6,54),gold)
  for(let j=0;j<7;j++)parts.push(star(g,light,0,0,.042,.071))
  curve(g,light,[[0,.38,0],[0,0,0],[.21,.04,0]],.018)
 }
 if(i!==4)halo(g,0,0,-.01,1.86,[0xff9c24,0x6288ff,0xff8424,0xa17dff,0xffae21,0xff6489,0xffaf1e][i],.78)
 return (u,t)=>{
  const k=smooth((u-.19)/.288),fade=1-smooth((u-.641)/.263)
  g.visible=k*fade>.001
  if(!g.visible)return
  g.scale.setScalar(k*fade)
  g.position.set(i===0?-.41*k:i===3?.527*cos(k*pi):0,.724+k*(i===4?.541:.74),i===1?.012:.497)
  g.rotation.z=.04*sin(t*6)
  if(i===2)parts.forEach((a,j)=>{a.rotation.z=.155*sin(9*t+j);a.scale.y=.63+.28*sin(t*6+j)})
  if(i===3)parts[0].rotation.z=k*pi
  if(i===4)parts.forEach((a,j)=>a.position.y=.071*sin(t*5+j))
  if(i===5)parts.forEach((a,j)=>{a.position.x=(j?1:-1)*.72*(1-k);a.geometry.setDrawRange(0,Math.floor(k*60)*36)})
  if(i===6)parts.forEach((a,j)=>{
   const r=.54*(1-smooth((u-.596)/.237)),theta=j*tau/7
   a.position.set(r*sin(theta),r*cos(theta),.05);a.scale.setScalar(smooth((u-.217-j*.057)*19))
  })
 }
}
