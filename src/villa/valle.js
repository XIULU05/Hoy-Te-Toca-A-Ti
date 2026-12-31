import {T,V,M,giftMap,pi,tau,sin,cos,sqrt,hypot,abs,min,max,clip,smooth,rand,lerp,mesh,group,egg,box,rod,curve,cyl,star,pool,halo,light,wood,dark,glass,red,gold,snow,finish,bake,mist} from './arte.js'
import {Reflector} from '../../assets/vendor/Reflector.js'
const river=[]
for(const [a,b,c,d] of [[[-50,660],[260,610],[310,465],[570,483]],[[570,483],[830,501],[1010,522],[1250,245]]]){
 for(let i=0;i<=100;i++){
  const u=i/100,v=1-u,at=k=>M(a[k]*v**3+3*b[k]*u*v*v+3*c[k]*u*u*v+d[k]*u**3)
  river.push([at(0),at(1)])
 }
}
export function stream(x){
 const i=river.findIndex(p=>p[0]>=x)
 if(i<=0)return i<0?9:27
 const [a,b]=river[i-1],[c,d]=river[i];return lerp(b,d,(x-a)/(c-a))
}
const routes=[[[476,232],[493,167],[493,102],[474,12],[453,-39]],[[852,148],[849,185],[816,233]],[[525,755],[530,707],[560,666],[605,638],[685,585],[560,395],[469,340],[405,322],[325,325],[325,268]],[[605,638],[702,684]],[[405,322],[476,232],[567,209],[600,167]],[[560,395],[593,285],[626,246],[670,186]],[[815,316],[1058,311]],[[914,209],[1046,182]],[[405,322],[350,401]],[[325,325],[135,403]],[[560,395],[648,283],[670,230],[810,245]],[[560,395],[822,295]],[[855,166],[786,123]],[[902,153],[938,120]],[[958,172],[1060,123]],[[994,245],[1090,214]],[[949,323],[1000,355]],[[848,320],[765,375]]]
const segments=routes.flatMap(line=>line.slice(1).map(([x,z],i)=>{
 let [a,b]=line[i],u=x-a,v=z-b;return [a,b,u,v,1/(u*u+v*v)]
}))
export function pathDistance(x,z){
 x*=25;z*=25
 let m=max(0,sqrt((x-902)**2+(z-245)**2)-168)**2
 for(const [a,b,u,v,k] of segments){let f=clip(((x-a)*u+(z-b)*v)*k);m=min(m,(x-a-u*f)**2+(z-b-v*f)**2)}
 return sqrt(m)/25
}
const bx=24.9,bz=19.6,ba=Math.atan2(125,190),bc=cos(ba),bs=sin(ba)
export const bridgeLength=hypot(125,190)/50
export const cross=(x,z)=>[(x-bx)*bc-(z-bz)*bs,(x-bx)*bs+(z-bz)*bc]
const ridge=l=>.079+.96*cos(clip(l/bridgeLength,-1,1)*pi/2)
export const onBridge=(x,z)=>{let [r,l]=cross(x,z);return abs(r)<1.3&&abs(l)<bridgeLength}
function powder(x,z,d=pathDistance(x,z),e=abs(z-stream(x))){
 if(z<4.56&&x>9.73&&x<23.28)return .057+.011*sin(x*1.81+z*2.91)
 if(hypot(x-36.08,z-9.8)<7.61)return .033
 const f=smooth((d-.55)/1.75),swell=.174+.107*sin(x*2+z)+.084*cos(2.31*z-x)+.06*sin(x*3.42-z*2.19)
 return .013*sin(z*3.2+x)+.014*cos(x*3.89)+.025*sin(z*1.3+x*2)+f*swell*smooth((e-1.6)/2)
   -.245*smooth((z-stream(x))/2)*smooth((28-z)/5)*smooth((24-x)/4)
   -1.19*smooth((2.675+.68*smooth((24-x)/4)*smooth((x-10)/4)+.11*sin(x*3.8+z)+.09*cos(x*5.1)-e)/1.162)
}
export function ground(x,z){return onBridge(x,z)?ridge(cross(x,z)[1]):powder(x,z)}
export function navigation(){
 const walls=[]
 function solid(x,z,w,d=w,rotation=0,height=4){walls.push({x,z,w,d,c:cos(rotation),s:sin(rotation),height})}
 function blocked(x,z,pad=.22,y=0){
  return walls.some(o=>{const r=pad+(y>1.42&&o.height>=5&&o.height!==8?.76:0);return o.height>y&&abs((x-o.x)*o.c-(z-o.z)*o.s)<o.w+r&&abs((x-o.x)*o.s+(z-o.z)*o.c)<o.d+r})
 }
 function valid(x,z){
  if(x<1.8||z<(x>=10&&x<=23?-6:.6)||x>46||z>31.5||blocked(x,z))return false
  let [r,l]=cross(x,z)
  if(abs(l)<bridgeLength&&abs(r)<1.59)return abs(r)<.956
  return abs(z-stream(x))>2.44+.68*smooth((24-x)/4)*smooth((x-10)/4)
 }
 function move(p,dx,dz){
  const free=(x,z)=>valid(x,z)&&!api.guests?.some(({root,radius})=>{
   const c=root.position,d=hypot(x-c.x,z-c.z)
   return d<radius+.32&&d<hypot(p.x-c.x,p.z-c.z)
  })
  const n=Math.ceil(hypot(dx,dz)/.075)
  for(let i=0;i<n;i++){
   let x=p.x+dx/n,z=p.z+dz/n
   if(free(x,z)){p.x=x;p.z=z;continue}
   let [r,l]=cross(p.x,p.z)
   if(abs(l)<bridgeLength&&abs(r)<1){
    const dl=(dx*bs+dz*bc)/n
    if(free(p.x+dl*bs,p.z+dl*bc)){p.x+=dl*bs;p.z+=dl*bc;continue}
   }
   if(free(x,p.z))p.x=x
   if(free(p.x,z))p.z=z
  }
  p.y=ground(p.x,p.z)
 }
 const api={solid,blocked,valid,move}
 return api
}
export function atmosphere(scene){
 const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{night:{value:0}},
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray; uniform float night;
 float hash(vec2 p){return fract(sin(dot(p,vec2(19.31,67.17)))*4101.1);}
 void main(){
 vec3 r=normalize(ray);float h=max(0.,r.y);
 vec3 c=mix(vec3(.95,.42,.62),vec3(.27,.28,.61),smoothstep(.075,.253,h));
 c=mix(c,vec3(.042,.06,.24),smoothstep(.23,.61,h));
 c=mix(c,c*vec3(.32,.34,.59),night);
 vec2 p=vec2(atan(r.z,r.x),r.y)*103.;
 vec2 a=floor(p);float dust=hash(a);
 c+=step(.89,dust)*(1.-smoothstep(0.,.14,length(fract(p)-.2-.56*vec2(hash(a+2.),hash(a+1.)))))*dust;
 gl_FragColor=vec4(c,1.);}`})
 const dome=mesh(scene,new T.SphereGeometry(115,48,24),sky,24,0,16);dome.castShadow=dome.receiveShadow=false
 for(let j=0;j<3;j++){
  const g=new T.PlaneGeometry(1,1,340,10),v=g.attributes.position,colors=[]
  for(let i=0;i<v.count;i++){
   const a=tau*(v.getX(i)+.5),b=v.getY(i)+.5,R=67-j*10+1.6*sin(a*23+j)
   const h=10-j*1.4+3*sin(a*12+j*2)+1.64*cos(a*23)+.78*sin(a*81)+rand()*.65
   v.setXYZ(i,24+sin(a)*R,b*h-2,16+cos(a)*R)
   const color=new T.Color([0x6666ac,0x555498,0x6760a1][j]).lerp(new T.Color(0xdac5ff),smooth((b-.68-rand()*.17)*5)*(j===2?.07:.64))
   colors.push(...color.toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  const hills=mesh(scene,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:false}))
  hills.castShadow=hills.receiveShadow=false
 }
 scene.fog=new T.FogExp2(0x8983c5,.031)
 const moon=new T.DirectionalLight(0xffc384,2.14);moon.position.set(9,12,-8)
 moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);moon.shadow.bias=-.00027;moon.shadow.normalBias=.022
 Object.assign(moon.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.05,far:54});moon.shadow.camera.updateProjectionMatrix()
 const ambient=new T.HemisphereLight(0xd6daff,0xb893c8,1.64)
 const fill=new T.DirectionalLight(0xbacbff,1.06);fill.position.set(-6,5,7)
 scene.add(ambient,moon,moon.target,fill)
 const snowG=new T.BufferGeometry(),flakes=new Float32Array(3*3200)
 for(let i=0;i<flakes.length;i+=3){flakes[i]=rand()*52;flakes[i+1]=rand()*15;flakes[i+2]=rand()*38}
 snowG.setAttribute('position',new T.BufferAttribute(flakes,3))
 let lastShadow=-1
 const nightFog=new T.Color(0x463d89)
 const points=new T.Points(snowG,new T.PointsMaterial({map:mist,size:.086,opacity:.79,transparent:true,depthWrite:false}));scene.add(points)
 return (t,dt,p,night,quality)=>{
  sky.uniforms.night.value=night
  // El giro de cámara no cambia la luz. Actualizar antes al desplazarse.
  const moved=moon.target.position.distanceToSquared(p)
  const interval=moved>.008?1/30:1/[12,16,21][quality]
  if(moved>.0625||t-lastShadow>=interval){
   lastShadow=t
   moon.position.set(p.x+14,21,p.z-13);moon.target.position.copy(p);moon.shadow.needsUpdate=true
  }
  moon.shadow.autoUpdate=false;moon.intensity=1.95-.86*night
  ambient.intensity=1.71-.42*night;scene.fog.color.set(0x8983c5).lerp(nightFog,night)
  for(let i=0;i<flakes.length;i+=3){
   if(scene.userData.holdSnow)break
   flakes[i+1]-=dt*(.26+i%11*.065);flakes[i]+=dt*.19*cos(t+i);if(flakes[i+1]<0)flakes[i+1]=15
  }
  snowG.attributes.position.needsUpdate=true;snowG.setDrawRange(0,quality?3200:1200)
 }
}
// Heightfield and footpath share the collision sampler. Bake local pools of lamplight and occlusion.
export function terrain(scene,lamps,shades){
 const g=new T.PlaneGeometry(63,47,390,300).rotateX(-pi/2).translate(24,0,16),v=g.attributes.position,colors=[]
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i),d=pathDistance(x,z),e=abs(z-stream(x)),h=powder(x,z,d,e)
  v.setY(i,h)
  const c=new T.Color(0x9098d5).lerp(new T.Color(0xdad9fc),smooth((h+.1)*2)*.84)
  c.lerp(new T.Color(0xe9d6de),.72*(1-smooth((d+sin(5*x+z)*.056-.58)/.42)))
  c.lerp(new T.Color(0x7375ad),1-smooth((e-1.75)/.67))
  for(const [a,b,r] of shades){const u=((a-x)**2+(b-z)**2)/(r*r);if(u<1)c.multiplyScalar(.44+.56*smooth(u))}
  for(const [a,b,r] of lamps){const u=((a-x)**2+(b-z)**2)/(r*r);if(u<1)c.lerp(new T.Color(0xffae69).multiplyScalar(2.55),.74*(1-smooth(sqrt(u))))}
  colors.push(...c.toArray())
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const land=mesh(scene,g,finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),'snow'));land.castShadow=false
 const shader=Reflector.ReflectorShader
 const water=new Reflector(new T.PlaneGeometry(64,32),{textureWidth:704,textureHeight:396,multisample:0,clipBias:.002})
 water.rotation.x=-pi/2;water.position.set(24,-.203,18);scene.add(water)
 const mat=water.material;mat.uniforms.seconds={value:0}
 mat.vertexShader='varying vec2 pos;\n'+shader.vertexShader.replace('vUv =','pos=position.xy;vUv =')
 mat.fragmentShader=`varying vec2 pos;uniform float seconds;
 float hash(vec2 p){return fract(sin(dot(p,vec2(41.23,98.15)))*7458.64);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 `+shader.fragmentShader.replace(/vec4 base = texture2DProj[^]*?#include <tonemapping_fragment>/,`
 // Advect broad swells and capillary waves downstream at different speeds.
 float phase=seconds*.85;
 vec2 q=pos+vec2(phase,.11*sin(pos.x*1.55+phase)+.035*sin(pos.x*4.7+phase*2.));
 float roll=noise(q*vec2(1.45,6.5));
 float n=.36*roll+.38*noise(vec2(q.x*3.,q.y*19.+roll*2.8+phase))+
 .26*noise(vec2(pos.x*5.2+phase*3.,pos.y*41.+roll*4.-phase*1.4));
 float streak=sin(q.y*27.+q.x*2.+roll*5.+phase*1.8);
 vec2 uv=vUv.xy/vUv.w+vec2(.031,.088)*(n-.5)+vec2(.002,.006)*streak;
 vec3 reflection=texture2D(tDiffuse,uv).rgb;
 vec3 tint=mix(vec3(.022,.042,.14),vec3(.12,.19,.46),n*n);
 vec3 c=tint+reflection*.44+vec3(.6,.25,.04)*smoothstep(.38,.75,reflection.r);
 c+=vec3(.5,.64,1.)*smoothstep(.61,.87,n)*(.12+.35*smoothstep(.68,1.,streak));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>`)
 const reflect=water.onBeforeRender;let frame=0,divisor=1
 water.onBeforeRender=function(...args){if(frame++%divisor===0)reflect.apply(this,args)}
 const perimeter=mesh(scene,new T.PlaneGeometry(142,119),0xa9a9d6,24,-1.93,16);perimeter.rotation.x=-pi/2;perimeter.castShadow=false
 const shore=group(scene)
 for(const s of [-1,1]){
  const ice=new T.PlaneGeometry(1,1,420,3),v=ice.attributes.position
  for(let i=0;i<v.count;i++){
   const x=24+54*v.getX(i),d=1.86+.13*sin(4*x)+.065*cos(6.52*x)+v.getY(i)*.91
   v.setXYZ(i,x,-.182+.012*sin(8*x),stream(x)+s*d)
  }
  ice.computeVertexNormals()
  mesh(scene,ice,new T.MeshStandardMaterial({color:0x9daee4,side:T.DoubleSide,roughness:.24,transparent:true,opacity:.73}))
  for(let i=0;i<38;i++){
   const x=rand()*48,z=stream(x)+s*(rand()*1.9+1.12),r=.17+rand()*.51
   if(abs(cross(x,z)[0])<1.62||hypot(x-giftMap[1][0],z-giftMap[1][1])<2.1)continue
   egg(shore,0x645473,x,-.23,z,r,.72*r,r*.85,9)
   egg(shore,snow,x,-.23+.49*r,z,r*.95,.45*r,r*.83)
  }
 }
 bake(shore)
 // Short broken lines of foam follow the curved bed in world space.
 const eddies=new T.BufferGeometry(),lines=new Float32Array(152*6)
 eddies.setAttribute('position',new T.BufferAttribute(lines,3))
 const foam=new T.LineSegments(eddies,new T.LineBasicMaterial({color:0xbde5ff,transparent:true,opacity:.47,depthWrite:false}))
 foam.frustumCulled=false;scene.add(foam)
 // No calcular la reflexión de la aldea cuando el cauce queda fuera del campo visual.
 const frustum=new T.Frustum(),projection=new T.Matrix4()
 const reaches=Array.from({length:16},(_,i)=>{
  const x=i*4-8,z=stream(x),end=stream(x+4)
  return new T.Box3(V(x,-.25,min(z,end)-3.8),V(x+4,-.14,max(z,end)+3.8))
 })
 return (t,q,camera)=>{
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const visible=reaches.some(box=>frustum.intersectsBox(box))
  if(!visible)frame=0
  water.visible=foam.visible=visible
  if(!visible)return
  mat.uniforms.seconds.value=t;divisor=q>1?2:q?3:5
  for(let i=0;i<152;i++){
   const lane=sin(i*123.67),x=53-((i*14.128+t*(.94-.46*abs(lane)))%58),len=.047+.174*(.5+.5*sin(t*3+i*3.75))
   for(let j=0;j<2;j++){
    const a=x+len*j
    eddies.attributes.position.setXYZ(i*2+j,a,-.18,stream(a)+1.37*lane+.097*sin(a*1.17+t+i))
   }
  }
  eddies.attributes.position.needsUpdate=true
 }
}

export function bridge(scene){
 const deck=group(scene,bx,0,bz);deck.rotation.y=ba
 const L=bridgeLength,step=L*2/38
 for(let i=0;i<38;i++){
  let z=-L+(i+.5)*step
  box(deck,[0x90472c,0x874329,0x9b5836][i%3],0,ridge(z)-.086,z,2.62,.17,step+.019,.018).rotation.x=.33*sin(z*pi/(2*L))
  for(let s of [-1,1]){
   cyl(deck,dark,s*1.045,ridge(z)+.004,z,.029,.029,.011,8)
   egg(deck,snow,s*1.24,ridge(z)+.025,z,.18,.057,.26,8)
  }
 }
 for(let s of [-1,1]){
  const x=s*1.23
  for(let i=0;i<7;i++){
   const z=-L+i*L/3,y=ridge(z)
   box(deck,wood,x,y+.27,z,.21,1.72,.24,.026)
   for(let h of [.26,1])box(deck,dark,x,y+h,z,.238,.099,.264,.017)
   egg(deck,snow,x,y+1.14,z,.19,.122,.194)
   if(i===6)break
   const end=z+L/3
   for(let [h,c,r] of [[-.36,dark,.195],[.94,wood,.095],[1.024,snow,.067],[.27,wood,.056]]){
    rod(deck,c,[x,y+h,z],[x,ridge(end)+h,end],r)
   }
   const pos=u=>[x-s*.053,lerp(y,ridge(end),u)+.911-.301*sin(pi*u),lerp(z,end,u)]
   curve(deck,dark,[0,.25,.5,.75,1].map(pos),.014)
   for(let j=0;j<4;j++){
    const [a,b,d]=pos((j+.5)/4);egg(deck,j%2?light:glass,a,b-.036,d,.054,.07,.054,8)
    if(j%2)halo(deck,a,b-.056,d,.61,0xff932a,.87)
   }
  }
 }
 bake(deck,'wood')
}
export function trees(scene,nav,shades){
 const all=[],models=[]
 function fir(detail,bare=false){
  const a=group();cyl(a,wood,0,.64,0,.13,.235,1.4)
  const tiers=detail?7:5
  for(let j=0;j<tiers;j++){
   const r=1.63*(1-.78*j/(tiers-1)),y=.69+j*(4.1/(tiers-1)),n=detail?64:40
   for(let b=0;b<2;b++){
    const g=new T.PlaneGeometry(1,1,n,8),v=g.attributes.position
    const profile=b?[[.025,.06],[.06,.26],[.17,.28],[.37,.39],[.57,.54],[.81,.78],[.934,.919],[1,.885],[.925,.75]]:[[.02,.13],[.12,.18],[.2,.21],[.36,.32],[.59,.56],[.82,.813],[1,1],[.93,.78],[.65,.04]]
    for(let k=0;k<v.count;k++){
     const i=Math.floor(k/(n+1)),u=(k%(n+1))*tau/n+j*.63,[f,w]=profile[i],lobes=sin(6*u+j)+.48*cos(3*u+j)
     const rad=w*r*(1+.105*lobes*f+.045*sin(11*u-j))
     v.setXYZ(k,rad*sin(u),y+(1-f)*(.79+r*.315)+b*.266-f*.119*lobes*sqrt(r),rad*cos(u))
    }
    g.computeVertexNormals()
    mesh(a,g,b?snow:[0x16383b,0x205047,0x174443][j%3])
   }
  }
  if(detail&&!bare){
   const garland=[]
   for(let i=0;i<155;i++){
    const f=i/155,u=f*5.25*tau,r=1.77-f*1.34,x=r*sin(u),z=r*cos(u),y=.62+4.62*f-.085*cos(5*u)
    garland.push([x,y,z]);egg(a,i%5?i%2?light:glass:i%10?red:gold,x,y,z,i%5?.039:.116,undefined,undefined,8)
    if(i%7===0)halo(a,x,y,z,.61)
   }
   curve(a,0xaf6526,garland,.016,156)
   star(a,light,0,5.73,0,.42);halo(a,0,5.73,0,2.22,0xffb034,.85)
  }
  bake(a)
  for(const m of a.children)if(m.isMesh)m.material.side=T.DoubleSide
  return a
 }
 models.push(fir(false),fir(true))
 function plant(x,z,k,detail=false,collide=true){
  const a=models[+detail].clone();scene.add(a);a.position.set(x,detail?.03:max(-.2,ground(x,z)-.21),z);a.scale.setScalar(k);a.rotation.y=detail?0:rand()*tau
  all.push(a);if(collide){nav.solid(x,z,k*.55);shades.push([x,z,2.4*k])}
 }
 const plazaTree=fir(true,true)
 scene.add(plazaTree);scene.userData.plazaTree=plazaTree
 plazaTree.position.set(36.08,.03,9.8);plazaTree.scale.setScalar(1.19)
 shades.push([36.08,9.8,2.85])
 plant(5.42,11.77,1.04,true)
 for(const [x,z,k] of [[395,743,1.4],[804,730,1.327],[806,658,1.14],[950,601,1.15],[1090,556,1],[1134,654,1.33],[201,730,1],[310,672,1.13],[121,745,1.3],[100,220,1.36],[221,2,1.08],[212,84,1.37],[690,394,.87],[73,95,1.08],[425,163,.59],[174,378,.819],[49,338,1.03],[593,-63,.72],[250,-96,.64],[381,584,.78],[986,652,.86]])plant(M(x),M(z),k)
 for(let s of [-1,1]){
  for(let i=0;i<24;i++)plant(-5+i*2.54,16+s*(23.46+rand()*5),.54+rand()*.72,false,false)
  for(let i=0;i<17;i++)plant(24+s*(24+rand()*4),-3+i*2.54,.77+rand(),false,false)
 }
 const bush=group(scene)
 for(let i=0;i<101;i++){
  const x=rand()*48,z=i<55?stream(x)+(i%2?1:-1)*(2.68+rand()*.91):rand()*32
  if((z<5&&x>10&&x<23)||giftMap.some(([a,b])=>hypot(x-a,z-b)<1.97)||(z>15&&x>33&&x<39)||(z>26&&x>17&&x<28)||pathDistance(x,z)<1.28||!nav.valid(x,z)||abs(cross(x,z)[0])<1.49)continue
  const y=ground(x,z),r=.18+rand()*.49
  egg(bush,0x654c5d,x,y,z,r,.69*r,r*.78,9)
  egg(bush,snow,x,y+.51*r,z,.94*r,.44*r,.77*r)
  for(let j=-1;j<=1;j++){
   let a=x+.24*j+.26,b=y+.54+r*.4-.15*abs(j),d=z+.36
   rod(bush,dark,[x+.27,y,d],[a,b,d],.022,5)
   egg(bush,red,a,b,d,.084,undefined,undefined,8)
   egg(bush,0x264e3d,a-.075,b-.17,d,.055,.127,.061,7).rotation.z=.73
  }
 }
 // A sheltered line of lamps marks the visitor's clearing.
 for(const x of [2.16,6.52]){
  cyl(bush,wood,x,1.53,13.41,.066,.116,3.18)
  egg(bush,snow,x,3.12,13.41,.159,.124,.151)
 }
 const strand=[]
 for(let j=0;j<=18;j++){
  const x=2.16+j*4.36/18,y=2.983-.52*sin(pi*j/18)
  strand.push([x,y,13.41])
  if(j%2===1){egg(bush,light,x,y-.064,13.41,.068,.084,.07,8);halo(scene,x,y,13.41,.46)}
 }
 curve(bush,dark,strand,.016,23)
 bake(bush)
 return (t,eye)=>all.forEach((a,i)=>{
  a.rotation.z=.008*sin(1.2*t+i)
  const r=a.scale.x,h=(eye.y-a.position.y)/r,d=hypot(a.position.x-eye.x,a.position.z-eye.z)
  a.visible=h>6||d>r*max(.45,1.968-h*.252)
 })
}
