import {T,group,mesh,box,halo,pool,wood,dark,gold,pi,sin,cos} from './arte.js'
const base='./assets/villa/ampliacion/',cache=new Map()
export function asset(id){
 if(!cache.has(id))cache.set(id,load(id).catch(e=>{cache.delete(id);throw e}))
 return cache.get(id)
}
async function load(id){
 const [lod,b,map]=await Promise.all([id<5?fetch(base+id+'-lejos.bin').then(r=>r.arrayBuffer()):null,fetch(base+id+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),new T.TextureLoader().loadAsync(base+id+'.jpg')])
 const g=new T.BufferGeometry(),n=new Uint32Array(b,0,1)[0]
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(b,4,n*3),3))
 g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3))
 const norms=new Int8Array(b,4+12*n,4*n)
 for(let i=0;i<n;i++)g.attributes.normal.setXYZ(i,norms[i*4]/127,norms[i*4+1]/127,norms[i*4+2]/127)
 g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(b,4+16*n,n*2),2,true))
 g.setIndex(new T.BufferAttribute(new Uint32Array(b,4+20*n),1))
 g.rotateY(-pi/2);g.computeBoundingBox()
 const c=g.boundingBox.getCenter(new T.Vector3()),size=g.boundingBox.getSize(new T.Vector3())
 g.translate(-c.x,-g.boundingBox.min.y,-c.z)
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const material=new T.MeshStandardMaterial({map,roughness:.89,side:id>=5?T.DoubleSide:T.FrontSide})
 material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   vec3 texel=diffuseColor.rgb;
   float hot=smoothstep(.43,.92,texel.r)*smoothstep(.09,.43,texel.g)*smoothstep(.07,.34,texel.r-texel.b);
   totalEmissiveRadiance+=texel*(.125+hot*1.85);
  `)
 }
 // Keep the bezel, removing the disk with painted hands beneath the live clock.
 function trimDial(geo){
  if(id!==4)return
  const idx=geo.index.array,p=geo.attributes.position,out=[]
  for(let i=0;i<idx.length;i+=3){
   let inside=true
   for(let j=i;j<i+3;j++){
    const v=idx[j]
    if(p.getZ(v)<size.z*.25||Math.hypot(p.getX(v)+.07*size.x/5.02,p.getY(v)-size.y*.524)>.68*size.x/5.02){inside=false;break}
   }
   if(!inside)out.push(idx[i],idx[i+1],idx[i+2])
  }
  geo.setIndex(out)
 }
 trimDial(g)
 const obj=new T.Mesh(g,material)
 if(lod){
  const low=new T.BufferGeometry()
  for(const [key,att] of Object.entries(g.attributes))low.setAttribute(key,att)
  low.setIndex(new T.BufferAttribute(new Uint32Array(lod),1));trimDial(low);g.distant=low
 }
 obj.castShadow=obj.receiveShadow=true
 obj.userData={w:size.x,h:size.y,d:size.z}
 return obj
}
export function facade(scene,nav,shades,lamps,prototype,x,z,r,w,label,kind,variant,off){
 const a=group(scene,x,-.09,z),id=prototype.userData,building=prototype.clone(),k=w/id.w,d=k*id.d,h=k*id.h
 a.rotation.y=r;a.add(building);building.scale.setScalar(k)
 const front=kind==='tower'?d*.41:d*.45
 const hinge=group(a,w*off-.66,.16,front)
 const threshold=group(hinge,.66,0,.02)
 if(kind!=='tower')box(threshold,0x8b6043,0,.054,.08,1.45,.108,.5,.044)
 halo(a,w*off,1.62,front+.15,2.48,0xffac47,.23)
 pool(a,0,.218,0,w*1.58,d*1.58,0x35244d,.82)
 box(a,0x68535c,0,-.07,0,w*.844,.39,d*.799,.09)
 const dx=x+cos(r)*off*w+sin(r)*(d*.5+.31),dz=z-sin(r)*off*w+cos(r)*(d*.5+.31)
 nav.solid(x,z,w*.456,d*.454,r,h)
 shades.push([x,z,w*.79]);lamps.push([dx,dz,2.6])
 return {detail(camera,q){const limit=(kind==='tower'?21:14)+q*4;building.geometry=camera.position.distanceTo(a.position)>limit?prototype.geometry.distant:prototype.geometry},x:dx,z:dz,r,label,kind,variant,hinge,a,h,d,model:kind==='tower'?9:kind==='library'?8:[6,7,5][variant]}
}
export function roomPiece(scene,id,model){
 const m=model.clone(),{w,h,d}=m.userData
 const width=[10.55,10.35,10.42,10.5,9.85][id-5],scale=width/w
 m.scale.setScalar(scale)
 m.position.set(0,-[.48,.44,.54,.67,.64][id-5],-3.38-d*scale*.5)
 if(id<=7){
  // Extract the rear display furniture. Omit roof, platform, side walls and façade.
  const src=m.geometry,ix=src.index.array,p=src.attributes.position,out=[]
  const zCut=id===6?.11:.18
  for(let j=0;j<ix.length;j+=3){
   const i=ix[j],x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(Math.abs(x)>.42*w||z>d*zCut||y*scale<.57||y*scale>5.09)continue
   out.push(ix[j],ix[j+1],ix[j+2])
  }
  const fragment=new T.BufferGeometry()
  for(const [key,value] of Object.entries(src.attributes))fragment.setAttribute(key,value)
  fragment.setIndex(out);m.geometry=fragment
  m.scale.z=1.95/(d*(.5+zCut));m.position.z=-5.48+.5*d*m.scale.z
  box(scene,wood,0,2.27,-5.47,9.8,4.8,.14)
  box(scene,wood,0,.358,-4.36,9.8,.716,2.09,.057)
  box(scene,gold,0,.695,-3.34,9.6,.066,.09)
 }
 scene.add(m)
 return m
}
