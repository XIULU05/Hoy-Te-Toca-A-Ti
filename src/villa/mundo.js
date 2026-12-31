import {T,V,M,pi,cos,sin,min,max,group,egg,box,red,gold,giftMap} from './arte.js'
import {navigation,atmosphere,bridge,terrain,trees,ground} from './valle.js'
import {town} from './pueblo.js'
import {pareja} from './actores.js'
export async function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.052,155)
 const actors=pareja(scene)
 const nav=navigation(),lamps=giftMap.map(([x,z])=>[x,z,1.72]),shades=[]
 const air=atmosphere(scene),village=await town(scene,nav,shades,lamps)
 bridge(scene)
 const wind=trees(scene,nav,shades),river=terrain(scene,lamps,shades)
 const [hero,robert]=await actors;robert.root.visible=false
 const p=hero.root.position;p.set(21,ground(21,30.2),30.2)
 const resize=q=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(min(devicePixelRatio,1920/innerWidth)*[.65,.84,1][q]);renderer.setSize(innerWidth,innerHeight,false)
 }
 resize(2)
 function update(t,dt,night,q){
  for(const d of village.doors)d.detail?.(camera,q)
  air(t,dt,p,night,q);wind(t,camera.position);river(t,q,camera);village.update(t)
 }
 return {scene,renderer,camera,hero,robert,p,village,nav,update,resize}
}
