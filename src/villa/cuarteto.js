import {T,group,V,pool,smooth,clip,sin,cos,pi,angle,hypot,lerp} from './arte.js'
import {ground} from './valle.js'
import {shot} from './fiesta.js'

// Solo después de la historia. Primer punto de cada paseo = sitio en la fiesta.
const walks=[
 [[32.37,13.28],[30.26,13.27],[28.43,12.51]],
 [[34.1,13.18],[33.88,14.4],[33.28,15.65]],
 [[39.35,13.37],[39.57,10.23],[39.69,6.92]],
 [[40.49,12.57],[40.64,11.47],[40.39,10.22]]
]
const roles=[
 {name:'Steve',x:19.24,z:26.26,span:.67,dir:1.31,neck:.382,hip:.189,radius:.39,
  lines:['Vayholine, ¿viste ese avión de papel? Yo traje madera para hacer un puente y tú ya tenías uno precioso.','Esta noche guardé el pico. Quería ver cómo se encienden las luces del otro lado del río.']},
 {name:'Creeper',x:39.74,z:28.51,span:.71,dir:-1.03,neck:.31,hip:.091,radius:.33,
  lines:['Sssss… ¡Shhh! Estoy practicando cómo acercarme sin espantar a los conejos. ¿Me salió bien?','Tranquila, Vayholine. Esta noche los únicos que van a estallar son los fuegos artificiales.']},
 {name:'Enderman',x:7.83,z:18.09,span:.63,dir:1.44,neck:.528,hip:.365,radius:.36,
  lines:['Podía aparecer en cualquier parte y elegí esta orilla. Mira cómo caben todas las estrellas en el río.','Te iba a traer un bloque de nieve, pero se me derritió en las manos. ¿Nos quedamos un ratito aquí?']},
 {name:'Comerciante ambulante',x:-2.423,z:-2.644,span:0,dir:.426,neck:.361,hip:.118,radius:.34,
  lines:['Mmm… por una esmeralda te doy un mapa. Aunque para ver el futuro, Vayholine, basta con abrir el libro del atril.','Recorrí medio mundo buscando el mejor sitio para leer. Resulta que era este sillón, junto a la chimenea.']}
]
const base='./assets/villa/ampliacion/'
async function load(){
 const loader=new T.TextureLoader()
 const [data,map,orm,normalMap]=await Promise.all([
  fetch(base+'cuarteto.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
  ...['viajero.jpg','cuarteto-orm.jpg','cuarteto-normal.png'].map(name=>loader.loadAsync(base+name))
 ])
 for(const a of [map,orm,normalMap]){a.flipY=false;a.anisotropy=4}
 map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.7,.7),
  metalnessMap:orm,roughnessMap:orm,metalness:.68,roughness:1,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.14})
 let cursor=0
 function read(Type,count){
  const a=new Type(data,cursor,count);cursor+=a.byteLength;return a
 }
 return roles.map((role,i)=>{
  const [n,length]=read(Uint32Array,2),p=read(Float32Array,n*3),normals=read(Int8Array,n*4)
  const uv=read(Float32Array,n*2),faces=read(Uint16Array,length)
  cursor=(cursor+3)&~3
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(normals,4),3,0,true))
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setIndex(new T.BufferAttribute(faces,1))
  return animateModel(role,i,g,material)
 })
}
// Los vértices conservan su UV y normal de origen. Los pesos se calculan en la escala de Tripo.
function animateModel(role,id,g,material){
 const {name,x,z,dir,span,neck,hip,radius}=role
 let seated=id===3
 const body=new T.SkinnedMesh(g,material),p=g.attributes.position
 const standing=seated?p.clone():null
 const joint=(label,y=0)=>{
  const b=new T.Bone();b.name=label;b.position.y=y;return b
 }
 const bones=[joint('Base'),joint('Cuello',neck),joint('Pie izq',hip),joint('Pie der',hip),joint('Brazo izq',neck),joint('Brazo der',neck)]
 body.add(bones[0]);bones[0].add(...bones.slice(1))
 const weights=new Float32Array(p.count*4),ids=new Uint16Array(p.count*4)
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j),side=+(x>0)
  const head=smooth((y-neck+.021)/.042)
  const arm=id===0?smooth((Math.abs(x)-.058)/.026)*smooth((y-.14)/.054):
   id===2?smooth((Math.abs(x)-.048)/.021)*smooth((y-.094)/.045):0
  const leg=(1-arm)*smooth((hip+.016-y)/.049)
  const step=id===1?side^+(z>0):side
  ids.set([0,1,2+step,4+side],4*j)
  weights.set([(1-head)*(1-arm-leg),head,(1-head)*leg,(1-head)*arm],4*j)
  if(seated){
   // La parte alta del muslo descansa en el cojín. Las botas caen delante del borde.
   const knee=smooth((.158-y)/.062)
   p.setXYZ(j,x,y+.013*knee,z+.139*knee)
  }
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(ids,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
 body.bind(new T.Skeleton(bones));body.receiveShadow=body.castShadow=true
 const root=group();root.name=name;root.add(body)
 const scale=seated?3.18:3.59
 body.scale.setScalar(scale)
 g.computeBoundingBox()
 const height=g.boundingBox.max.y*scale
 root.userData.height=height+.03
 const shadow=pool(root,0,seated?.347:.036,seated?-.164:0,seated?1.09:radius*3.5,seated?.88:1.17,0x281b44,.77)
 const place=(a,b)=>root.position.set(a,seated?.45:ground(a,b)-.006,b)
 place(x,z);body.rotation.y=dir
 let phase=1.89,steps=0,attention=0,turn=dir,joined=false,wasParty=false,way=1,direction=1,restTime=0
 const path=walks[id],location=V()
 function sit(value){
  if(seated===value)return
  seated=value;g.setAttribute('position',value?p:standing)
  g.computeBoundingBox();g.computeBoundingSphere();body.boundingSphere=null
  shadow.position.set(0,seated?.347:.036,seated?-.164:0)
  if(seated){location.copy(root.position);place(x,z);body.rotation.y=dir}
  else root.position.copy(location)
 }
 function join(){
  const [a,b]=path[0]
  place(a,b);way=1;direction=1;restTime=id*.48;joined=true
  body.rotation.y=Math.atan2(35.44-a,16.18-b)
 }
 const actor={root,body,name,id,radius,height,lines:role.lines,line:0,
  sit,get seated(){return seated},path,
  update(t,dt,player,focused,reduced,party=-1,free=false){
   const celebrating=party>=0
   if(!seated&&(celebrating&&!wasParty||free&&!joined))join()
   wasParty=celebrating
   const pos=root.position,d=hypot(player.x-pos.x,player.z-pos.z)
   root.visible=seated||celebrating||d<=17
   body.castShadow=seated||celebrating||d<8
   const face=Math.atan2(player.x-pos.x,player.z-pos.z)
   let pace=0
   if(celebrating){
    turn=Math.atan2(35.44-pos.x,16.18-pos.z)
   }else if(free&&!seated){
    if(d<1.96||focused)turn=face
    else if(restTime>0)restTime-=dt
    else{
     const [a,b]=path[way],distance=hypot(a-pos.x,b-pos.z)
     const stride=Math.min(distance,dt*(reduced?.38:.68))
     turn=Math.atan2(a-pos.x,b-pos.z)
     if(distance<=stride+.001){
      place(a,b)
      if(way===0||way===path.length-1){direction*=-1;restTime=2.35}
      way+=direction
     }else{
      place(pos.x+sin(turn)*stride,pos.z+cos(turn)*stride)
      pace=1;steps+=stride*(id===1?14:8)
     }
    }
   }else if(!seated&&d>2.65&&!focused&&!reduced){
    phase+=dt*(1-.083*id)
    const k=phase%10,forward=k<5,v=clip((k%5-.6)/2.58),side=forward?1:-1
    const u=(smooth(v)*2-1)*side
    const a=x+sin(dir)*u*span,b=z+cos(dir)*u*span
    const distance=hypot(pos.x-a,pos.z-b)
    // Partir del centro del sendero sin un salto en el primer fotograma.
    const travel=Math.min(1,dt*.94/Math.max(distance,.0001))
    place(lerp(pos.x,a,travel),lerp(pos.z,b,travel))
    steps+=distance*travel*(id===1?16:10)
    pace=clip(distance*travel/Math.max(.0001,dt*.59))
    turn=distance>.015?Math.atan2(a-pos.x,b-pos.z):dir+(forward?0:pi)
   }else turn=seated?dir:face
   if(!root.visible)return
   const k=1-Math.exp(-dt*5.7)
   body.rotation.y+=angle(turn-body.rotation.y)*k
   attention+=((focused?1:0)-attention)*k
   const rest=reduced?0:1
   const swing=pace*sin(steps)*[.15,.32,.086,.125][id]*rest
   bones[2].rotation.x=swing;bones[3].rotation.x=-swing
   bones[4].rotation.x=-swing*.66
   bones[5].rotation.x=swing*.66-(id===0?.134:0)*attention*rest
   bones[4].rotation.z=id===2?-.019*sin(t*1.7)*rest:0
   bones[5].rotation.z=-bones[4].rotation.z
   const looking=seated||d<2.65
   bones[1].rotation.y=(looking?clip(angle(face-body.rotation.y),-.24,.24):.093*sin(1.6*t+id))*rest
   bones[1].rotation.x=(.029*sin(2.7*t+id)+attention*.074*sin(t*5.21)+(id===2&&looking?.117:0))*rest
   body.position.y=(.006*sin(2.78*t+id)+pace*.024*Math.abs(cos(steps)))*rest
   const beat=celebrating?rest*smooth((party-14.5)/1.6):0
   const rhythm=t*5.8+id*1.43
   body.rotation.z=beat*sin(rhythm)*[.085,.113,.045,.07][id]
   if(beat){
    body.position.y+=beat*Math.abs(sin(rhythm))*[.12,.18,.085,.1][id]
    bones[1].rotation.x+=beat*.12*sin(rhythm)
    if(id===0||id===2)bones[5].rotation.x-=beat*(id===0?.81:.31)*(.83+.33*cos(rhythm))
   }
   shadow.material.opacity=.72-.075*pace
  }}
 return actor
}

export async function guests(w){
 const list=await load(),outdoors=list.slice(0,3),merchant=list[3]
 for(const a of outdoors){
  w.scene.add(a.root)
  w.village.people.push(a.root)
 }
 w.nav.guests=outdoors
 // Si una partida antigua se guardó justo en un punto de aparición, cede el sitio.
 for(const a of outdoors){
  const pos=a.root.position
  if(pos.distanceTo(w.p)<1){
   const {dir,span}=roles[a.id],sign=(pos.x-w.p.x)*sin(dir)+(pos.z-w.p.z)*cos(dir)>0?1:-1
   pos.x+=sin(dir)*span*sign;pos.z+=cos(dir)*span*sign;pos.y=ground(pos.x,pos.z)
  }
 }
 return {outdoors,merchant,
  nearby(){
   const {p,inside}=w
   const actors=inside?inside.door.kind==='library'?[merchant]:[]:outdoors
   return actors.find(a=>{
    const q=a.root.position
    return hypot(q.x-p.x,q.z-p.z)<(inside?1.84:1.79)&&(inside||!w.nav.blocked((p.x+q.x)/2,(p.z+q.z)/2,.04,1))
   })
  },
  update(t,dt,focus,reduced,party,finished){
   const outside=party>=0||finished
   if(outside&&outdoors.length===3){outdoors.push(merchant);w.village.people.push(merchant.root)}
   if(w.inside){
    if(w.inside.door.kind==='library'){
     if(merchant.root.parent!==w.inside.scene)w.inside.scene.add(merchant.root)
     merchant.sit(true);merchant.update(t,dt,w.p,focus===merchant,reduced)
    }
   }else{
    if(outside){
     if(merchant.root.parent!==w.scene)w.scene.add(merchant.root)
     merchant.sit(false)
    }
    for(const a of outdoors)a.update(t,dt,w.p,focus===a,reduced,party,finished)
   }
  }}
}

// El encuadre se elige al empezar el saludo y no cambia durante la conversación.
export function portrait(actor,p,nav,people){
 const q=actor.root.position,aim=Math.atan2(p.x-q.x,p.z-q.z)
 const indoor=actor.seated
 const target=q.clone();target.y+=actor.height*(indoor?.58:actor.id===2?.585:.717)
 let best,cost=Infinity
 for(const side of [-1,1])for(const offset of [.89,1.18,.64,1.41]){
  const a=aim+side*offset,dist=indoor?3.04:actor.id===2?3.83:3.52
  const pos=V(q.x+dist*sin(a),target.y+.61,q.z+dist*cos(a))
  const bad=indoor?Math.abs(pos.x)>4.72||pos.z<-3.15||Math.abs(pos.x)<1.22&&pos.z> -1.6:
   [1,.87,.72,.59,.46,.33,.22].some(f=>[p,q].some(v=>nav.blocked(lerp(v.x,pos.x,f),lerp(v.z,pos.z,f),.39,pos.y)))
  let crowd=0
  if(!indoor)for(const a of people){
   if(!a.visible||a===actor.root)continue
   const r=a.position
   for(const target of [p,q]){
    const x=pos.x-target.x,z=pos.z-target.z
    const k=clip(((r.x-target.x)*x+(r.z-target.z)*z)/(x*x+z*z))
    if(k>.04&&hypot(target.x+k*x-r.x,target.z+k*z-r.z)<.68)crowd+=4
   }
  }
  const score=crowd+(bad?10:0)+Math.abs(offset-.89)+(indoor?Math.abs(angle(a-.426)):0)
  if(score<cost){
   const center=target.clone();center.x+=.43*sin(aim);center.z+=.43*cos(aim)
   best=shot(pos,center);cost=score
  }
 }
 return best
}
