import {canvasTexture,tau,curve,egg,light,T,group,V,box,cyl,rod,halo,mesh,bake,wood,gold,dark,glass,sin,cos,pi,smooth,clip,lerp,mist} from './arte.js'
import {cue,prefs,bell} from './audio.js'

export function elevator(scene,moving){
 const shaft=group(scene)
 for(const side of [-1,1]){
  box(shaft,dark,side*4.82,10,-1,.18,11,12)
  box(shaft,wood,side*3.92,10,-3.96,1.86,11,.22)
  for(let i=0;i<5;i++){
   const h=5.32+i*2.2
   box(shaft,gold,side*3.97,h,-3.81,1.84,.065,.09)
   for(let j=0;j<3;j++)box(shaft,glass,side*(3.44+j*.414),h+1,-3.82,.316,1.57,.05)
   box(shaft,dark,side*3.95,h+1,-3.73,1.65,.067,.08)
  }
 }
 box(shaft,dark,0,12.78,-6.75,10,8,.25)
 bake(shaft,'wood')
 const cab=group(scene,0,0,-2.23),frame=group(cab),doors=[]
 for(const s of [-1,1]){
  const gate=group(cab,s*.68,0,1.06)
  doors.push(gate)
  box(gate,wood,0,.38,0,1.34,.74,.08,.04)
  for(let j=-3;j<=3;j++)rod(gate,gold,[j*.184,.68,0],[j*.184,2.91,0],.019)
  for(const y of [.12,.693,1.12,2.79])box(gate,gold,0,y,0,1.35,.051,.12)
  for(const x of [-.64,.64])box(gate,wood,x,1.428,0,.076,2.85,.101)
  mesh(gate,new T.TorusGeometry(.196,.031,8,28),gold,0,1.726,.04)
  mesh(gate,new T.PlaneGeometry(1.23,2.08),new T.MeshPhongMaterial({color:0x93cfff,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}),0,1.79,.016)
  bake(gate,'wood')
  for(const z of [-1,1])cyl(frame,gold,s*1.431,1.48,z,.071,.08,2.96)
  for(let j=-4;j<=4;j++)cyl(frame,wood,s*1.41,.55,j*.225,.036,.036,1.1)
  rod(frame,gold,[s*1.41,1.089,-1.02],[s*1.41,1.089,1.02],.06)
  rod(scene,gold,[s*1.53,0,-2.4],[s*1.53,15,-2.4],.055)
  for(let j=0;j<6;j++){
   const wheel=group(scene,2.36*s,1.58+j*2.32,-2.58)
   mesh(wheel,new T.TorusGeometry(.831,.089,6,32),gold)
   for(let i=0;i<18;i++){
    const u=i*pi/9
    box(wheel,gold,.93*sin(u),.93*cos(u),0,.122,.176,.093).rotation.z=-u
    if(i%3===0)rod(wheel,wood,[0,0,0],[.8*sin(u),.8*cos(u),0],.048)
   }
   bake(wheel);moving.push(t=>wheel.rotation.z=(j%2?1:-1)*s*.59*t)
   box(scene,dark,0,2.32*j+2.06,-3.26,9,.19,.15)
   halo(scene,s*1.65,2.32*j+2.17,-2.38,1.43,0xffad54,.58)
  }
 }
 for(const h of [.041,2.96])box(frame,wood,0,h,0,3,.146,2.32,.06)
 for(const h of [.145,2.86])box(frame,gold,0,h,0,3.02,.062,2.37)
 box(frame,glass,0,2.75,0,.77,.08,.48)
 bake(frame,'wood')
 return (height,open)=>{
  cab.position.y=height
  doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.68+1.29*open))
 }
}

function aurora(parent){
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
  uniforms:{time:{value:0}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec3 ray;
   uniform float time;
   void main(){
    vec3 r=normalize(ray);
    float u=atan(r.x,r.z),v=r.y,t=time*.14;
    float band=.13+.082*sin(5.*u+t)+.077*cos(8.*u+.85*t)+.126*abs(sin(3.*u));
    float ripple=sin(84.*u+1.6*sin(32.*u+t))+cos(126.*u+t)+sin(264.*u+t);
    float light=exp(-abs(v-band)*10.)*smoothstep(.0,.19,v)*(.85+.07*ripple);
    vec3 color=mix(vec3(.03,.77,.95),vec3(.06,1.19,.77),smoothstep(.07,.21,v-band));
    light*=.093+.83*smoothstep(.19,.79,abs(u));
    gl_FragColor=vec4(color,light);
   }`
 })
 const dome=mesh(parent,new T.SphereGeometry(49,48,28),m)
 dome.receiveShadow=dome.castShadow=false
 const a=[]
 for(let i=0;i<1900;i++){
  const u=i*2.39996,r=46,v=.12+.81*(i*.617%1)
  a.push(r*cos(u)*cos(v),r*sin(v),r*sin(u)*cos(v))
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const stars=new T.Points(g,new T.PointsMaterial({map:mist,transparent:true,depthWrite:false,color:0xbedfff,size:.38,blending:T.AdditiveBlending,fog:false}))
 parent.add(stars)
 return t=>{m.uniforms.time.value=t;stars.material.opacity=.67+.21*sin(2.47*t)}
}
export function lookout(w){
 const tower=w.village.doors.find(d=>d.kind==='tower')
 const root=group(w.scene,tower.a.position.x,tower.h*.736,tower.a.position.z+tower.d*.74),terrace=group(root)
 root.visible=false
 box(terrace,wood,0,-.153,0,7,.29,4.1,.08)
 for(let j=-7;j<=7;j++)box(terrace,j%2?0x98684b:0x845438,0,0,j*.259,6.96,.062,.252)
 box(terrace,wood,.56,.48,-1.1,2.55,.12,.64,.042)
 box(terrace,wood,.56,.77,-1.4,2.55,.61,.11,.035)
 for(const x of [-.46,1.58])box(terrace,wood,x,.24,-1.1,.12,.51,.44)
 for(let s of [-1,1]){
  for(let i=0;i<8;i++)cyl(terrace,wood,s*3.36,.5,-1.88+.54*i,.067,.108,.97)
  box(terrace,wood,s*3.36,1,0,.22,.17,4.01)
  box(terrace,0xfff4fb,s*3.36,1.1,0,.23,.082,4.01)
  // El arco deja libre el centro del cielo y el paso al borde del balcón.
  const arch=group(terrace,s*2.362,0,1.959)
  box(arch,dark,0,1.861,0,.231,3.79,.249,.029)
  box(arch,wood,0,1.871,-.109,.148,3.83,.064)
  for(const h of [1.09,2.557,2.729,3.564]){
   box(arch,wood,0,h,0,.35,.127,.347,.034)
   box(arch,gold,0,h+.069,0,.335,.023,.33)
  }
  const beam=[[0,2.548,0],[-.17*s,3.09,0],[-.627*s,3.435,0],[-1.28*s,3.646,0],[-2.362*s,3.788,0]]
  curve(arch,wood,beam,.11,24)
  curve(arch,gold,beam.map(([x,y])=>[x,y-.06,-.09]),.017,24)
  box(arch,wood,-s*.182,1.16,0,.49,.14,.41,.037)
  for(const [x,z] of [[s*3.33,-1.81],[s*2.077,1.918]]){
   box(terrace,dark,x,1.16,z,.4,.13,.4)
   for(let i of [-1,1])for(let j of [-1,1])box(terrace,gold,x+i*.127,1.42,z+j*.127,.034,.508,.034)
   cyl(terrace,dark,x,1.827,z,.048,.314,.223,4).rotation.y=pi/4
   egg(terrace,gold,x,1.96,z,.066)
   egg(terrace,light,x,1.44,z,.118,.19,.15)

   box(terrace,glass,x,1.38,z,.26,.489,.26)
   box(terrace,wood,x,1.68,z,.42,.104,.42)
   halo(root,x,1.42,z,1.58,0xffbd61,.81)
  }
 }
 for(let i=-10;i<=10;i++){
  cyl(terrace,wood,i*.331,.48,1.92,.064,.11,.96)
  egg(terrace,wood,i*.331,.548,1.92,.129,.214,.129)
  cyl(terrace,gold,i*.331,.756,1.92,.092,.098,.039)
 }
 box(terrace,wood,0,1,1.92,6.94,.15,.214)
 box(terrace,0xfff4fb,0,1.1,1.92,6.97,.087,.244)
 bake(terrace,'wood')
 const draw=aurora(root)
 let since=0
 return {root,get time(){return since},begin(){since=0;root.visible=true},update(dt,yaw,pitch){
  since+=dt;draw(since)
  w.camera.position.copy(root.position).add(w.p).add(V(0,1.71,0))
  w.camera.rotation.set(-pitch,yaw,0,'YXZ')
 }}
}
