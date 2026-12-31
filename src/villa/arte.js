import * as T from '../../assets/vendor/three.module.js'
import {RoundedBoxGeometry} from '../../assets/vendor/RoundedBoxGeometry.js'
import {mergeGeometries} from '../../assets/vendor/BufferGeometryUtils.js'
export {T}
export const V=(...p)=>new T.Vector3(...p), {sin,cos,abs,min,max,hypot,exp,sqrt,PI:pi}=Math, tau=2*pi
export const clip=(x,a=0,b=1)=>max(a,min(b,x)), lerp=(a,b,u)=>a+(b-a)*u, smooth=x=>clip(x)**2*(3-2*clip(x)), angle=x=>Math.atan2(sin(x),cos(x))
let seed=28127
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
export const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent?.add(g);return g}
export const wood=0x8a4b35, dark=0x4f2b30, snow=0xe4e2ff, gold=0xfab148, red=0xb82930
export const lit=c=>new T.MeshBasicMaterial({color:c})
export const light=lit(0xffee99),glass=lit(0xffb443),ivory=lit(0xfff4d0)
const materials=new Map(), shapes=new Map()
function cache(key,make){if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
export function mesh(p,geo,c,x=0,y=0,z=0){
 if(!c.isMaterial){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:c===gold?.36:.86,metalness:c===gold?.28:0}))
  c=materials.get(c)
 }
 const a=new T.Mesh(geo,c);p.add(a);a.position.set(x,y,z);a.receiveShadow=a.castShadow=!c.isMeshBasicMaterial;return a
}
export function box(p,c,x,y,z,w,h,d,r=0){
 const geo=r?cache('b'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,1,r)):cache('b',()=>new T.BoxGeometry())
 const a=mesh(p,geo,c,x,y,z);if(!r)a.scale.set(w,h,d);return a
}
export function egg(p,c,x,y,z,w,h=w,d=w,n=12){
 const a=mesh(p,cache('e'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.63))),c,x,y,z)
 a.scale.set(w,h,d);return a
}
export const cyl=(p,c,x,y,z,r,b,h,n=16)=>mesh(p,cache('c'+[r,b,h,n],()=>new T.CylinderGeometry(r,b,h,n)),c,x,y,z)
export function rod(p,c,a,b,r,n=8){
 const v=V(...a),w=V(...b),o=cyl(p,c,...v.clone().lerp(w,.5).toArray(),r,r,v.distanceTo(w),n)
 o.quaternion.setFromUnitVectors(V(0,1,0),w.sub(v).normalize());return o
}
export function curve(p,c,points,r,n=12){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>V(...q))),n,r,6,false),c)
}
export function star(p,c,x,y,z,r){
 const shape=new T.Shape()
 for(let i=0;i<10;i++){const s=r*(i%2?.47:1);shape[i?'lineTo':'moveTo'](sin(i*pi/5)*s,cos(i*pi/5)*s)}
 shape.closePath()
 return mesh(p,new T.ExtrudeGeometry(shape,{depth:r*.18,bevelSize:r*.055,bevelThickness:r*.055,bevelSegments:2}),c,x,y,z)
}
export function canvasTexture(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;return tex
}
export const mist=canvasTexture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 for(const [k,v] of [[0,1],[.17,.71],[.47,.22],[.76,.054],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+v+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
export function halo(p,x,y,z,size,c=0xff922e,opacity=.68){
 const a=new T.Sprite(new T.SpriteMaterial({map:mist,color:c,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
 a.position.set(x,y,z);a.scale.setScalar(size);p.add(a);return a
}
export function pool(p,x,y,z,w,d,c=0x34214f,opacity=.77,map=mist){
 const a=mesh(p,cache('plane',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map,color:c,transparent:true,opacity,depthWrite:false}),x,y,z)
 a.rotation.order='YXZ';a.rotation.x=-pi/2;a.scale.set(w,d,1);return a
}
// Surface grain and warm silhouette facing away from the camera.
export function finish(m,kind='cloth'){
 m.customProgramCacheKey=()=>kind
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 localPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPt=position;')
  s.fragmentShader='varying vec3 localPt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=localPt;
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    diffuseColor.rgb*=.932+.124*grain;
    ${kind==='cloth'?'float weave=sin(523.*q.x+sin(170.*q.y))*cos(462.*q.y+cos(205.*q.z)); diffuseColor.rgb*=1.+weave*.078;':''}
    ${kind==='wood'?'float f=sin(q.y*177.+3.*sin(q.x*6.+q.z*7.)+sin(q.z*71.+q.x*47.));diffuseColor.rgb*=.96+.065*f;':''}
    ${kind==='snow'?'diffuseColor.rgb+=.32*smoothstep(.976,1.,grain)*max(0.,sin(q.x*35.+q.y*21.));':''}`)
  .replace('#include <opaque_fragment>',`float rim=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);
    outgoingLight+=vec3(.65,.27,.065)*rim*max(0.,normal.y*.64+normal.x*.76)*${kind==='cloth'?'1.0':'.33'};
    #include <opaque_fragment>`)
 }
 return m
}
const batches={}
function shared(key){
 if(!batches[key])batches[key]=key==='lit'?new T.MeshBasicMaterial({vertexColors:true}):finish(new T.MeshStandardMaterial({vertexColors:true,roughness:key==='metal'?.35:.88,metalness:key==='metal'?.22:0}),key)
 return batches[key]
}
// Only called on generated rigid pieces, never on the GLB rigs or mapped materials.
export function bake(root,style='cloth'){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),bins={},old=[]
 root.traverse(a=>{
  if(!a.isMesh||a.material.map||a.material.transparent||a.material.isShaderMaterial||a.material.vertexColors)return
  const key=a.material.isMeshBasicMaterial?'lit':a.material.metalness?'metal':style
  const g=a.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,a.matrixWorld))
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  const count=g.attributes.position.count,colors=new Float32Array(count*3)
  for(let i=0;i<count;i++)a.material.color.toArray(colors,i*3)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  ;(bins[key]??=[]).push(g);old.push(a)
 })
 old.forEach(a=>a.removeFromParent())
 for(const [k,geos] of Object.entries(bins)){
  const g=mergeGeometries(geos);mesh(root,g,shared(k));geos.forEach(x=>x.dispose())
 }
 return root
}
export const M=n=>n/25
export const giftMap=[[700,681],[482,395],[644,279],[476,229],[346,373],[796,297],[948,325]].map(pair=>pair.map(M))
