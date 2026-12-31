import {paginas,dedicatoria} from './contenido.js'
import {stories} from './historias.js'
import {T,group,box,lit,mesh,pi,cos,sin,smooth,clip,lerp,canvasTexture} from './arte.js'
import {prefs,cue,december} from './audio.js'

const titles=['Nuestro futuro imaginado',...paginas.map(p=>p[0]),'Para mi amada emperatriz','Contraportada']
const dedication=dedicatoria.split('\n').flatMap(p=>p?p.match(/.{1,33}(?:\s|$)/g).map(s=>s.trim()):[''])
const gild='#edbf66'
function label(c,text,x,y,px,color,limit=1170){
 c.fillStyle=color;c.textBaseline='middle';c.textAlign='center'
 c.font='italic '+px+'px Carta, Georgia, serif';c.fillText(text,x,y,limit)
}
function border(c,x,y,w,h,r,color,stroke){
 c.beginPath();c.roundRect(x,y,w,h,r)
 if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function paint(i,img){
 const cover=i===0||i===9
 const texture=canvasTexture(1378,1728,(c,w,h)=>{
  if(cover){
   c.drawImage(img,0,0,w,h)
   if(!i){
    c.shadowColor='#090521';c.shadowBlur=10
    label(c,'Nuestro futuro',749,664,81,'#ffdfa0',694)
    label(c,'imaginado',749,766,92,'#ffe4a5',641)
   }
   return
  }
  const bg=c.createLinearGradient(0,0,w,h)
  ;['#e8bd87','#fff2d2','#fff6db','#ecc286'].forEach((v,k)=>bg.addColorStop(k/3,v))
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  for(let k=0;k<55000;k++){c.fillStyle=k%2?'#68380c16':'#ffffff32';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
  for(let k of [27,40])border(c,k,k,w-2*k,h-2*k,23,'#ae793c',k===27?6:2)
  for(const s of [-1,1]){
   c.save();c.translate(s<0?81:w-81,850);c.scale(s,1)
   for(let j=-9;j<=9;j++){
    c.fillStyle=j%3?'#b07b42':'#885432';c.beginPath();c.ellipse(0,j*79,8,23,j%2?.55:-.55,0,2*pi);c.fill()
   }
   c.restore()
  }
  if(img){
   c.shadowColor='#40160f9c';c.shadowBlur=19;c.shadowOffsetY=5
   border(c,170,58,1038,1550,22,'#b27e3c')
   c.shadowBlur=c.shadowOffsetY=0;c.drawImage(img,177,65,1024,1536)
   // El título interactivo se sitúa sobre la página desde el DOM.
  }else{
   label(c,'✦',689,254,114,'#b87a30')
   label(c,titles[i],689,405,76,'#772139',1030)
   dedication.forEach((line,j)=>label(c,line,689,624+j*81,59,'#542b29',1080))
   label(c,'Atentamente,',689,1358,49,'#772139')
   label(c,'tu amado emperador',689,1432,68,'#772139',900)
   c.strokeStyle='#bc8629';c.lineWidth=3;c.beginPath();c.moveTo(167,487);c.bezierCurveTo(56,1515,324,1660,967,1546);c.quadraticCurveTo(1105,1518,1215,1608);c.stroke()
   for(const [x,y] of [[167,487],[967,1546]]){c.shadowColor='#ffbf21';c.shadowBlur=36;label(c,'✦',x,y,85,'#da9422')}
  }
 })
 texture.userData.original=img
 texture.anisotropy=8
 return texture
}
function desk(scene){
 const wood=canvasTexture(2048,896,(c,w,h)=>{
  for(let j=0;j<h;j++){
   c.fillStyle='hsl('+(20+Math.sin(j*.13)*3)+' 58% '+(24+5*Math.random()+2*Math.cos(j*.042))+'%)'
   c.fillRect(0,j,w,1)
  }
  for(let j=0;j<1200;j++){
   c.strokeStyle=j%2?'#2807002e':'#f79e5338';c.beginPath()
   for(let i=0;i<=w;i+=10)c.lineTo(i,j*.77+5*Math.sin(.01*i+j*.018)+9*Math.sin(i*.003-j*.1))
   c.stroke()
  }
  for(let j=0;j<h;j+=171){c.fillStyle='#31100bc9';c.fillRect(0,j,w,4);c.fillStyle='#feaa6a55';c.fillRect(0,j+4,w,2)}
  for(let x of [370,w-370]){
   const halo=c.createRadialGradient(x,0,0,x,0,700)
   halo.addColorStop(0,'#ffd274');halo.addColorStop(.45,'#ff832887');halo.addColorStop(1,'#f9772700')
   c.fillStyle=halo;c.fillRect(0,0,w,h)
  }
 })
 const table=mesh(scene,new T.PlaneGeometry(9.72,4.25),new T.MeshBasicMaterial({map:wood}),0,-.86,-.31)
 table.rotation.x=.017
 const shadow=canvasTexture(512,384,c=>{c.fillStyle='#150613';c.filter='blur(12px)';c.fillRect(36,28,440,328)})
 return mesh(scene,new T.PlaneGeometry(6.23,3.95),new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.91,depthWrite:false}),0,-.09,-.23)
}
// The same surface carries recto and verso. Curvature is integrated from the binding.
function leaf(parent,back){
 const g=new T.PlaneGeometry(1,1,54,12)
 const a=g.attributes
 if(back)for(let j=0;j<a.uv.count;j++)a.uv.setX(j,1-a.uv.getX(j))
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(a.position.count*3),3))
 const m=new T.MeshBasicMaterial({vertexColors:true,side:back?T.BackSide:T.FrontSide})
 const page=mesh(parent,g,m);page.frustumCulled=false
 return page
}
function bend(page,f,cover,offset,shade){
 const {position:p,color:c}=page.geometry.attributes
 const flex=cover?0:sin(pi*f),w=cover?2.53:2.406,h=cover?3.174:3.022
 for(let j=0;j<=12;j++){
  const v=1-j/12
  let x=0,z=offset
  for(let k=0;k<=54;k++){
   const u=k/54,b=k+j*55,theta=pi*f+flex*(1.51*(u-.42)+.37*(.5-v)*u)
   if(k){x+=w*cos(theta)/54;z+=w*sin(theta)/54}
   const crown=cover?0:.096*sin(pi*u)+.088*(1-Math.exp(-u*15))
   p.setXYZ(b,x,(v-.5)*h+.083*flex*u*u,z+crown)
   const value=1-(cover?0:.51*Math.exp(-u*19)+.096*u**5)-.27*flex*(.6+.4*cos(u*pi))-.37*shade*Math.exp(-u*3)
   c.setXYZ(b,value,value,value)
  }
 }
 p.needsUpdate=c.needsUpdate=true
}

export function future(host,panel,w){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,30)
 const shadow=desk(scene),book=group(scene)
 const backdrop=canvasTexture(768,432,()=>{});scene.background=backdrop
 const stacks=[-1,1].map(s=>{
  const a=group(book),base=group(a)
  box(base,lit(0x17284a),1.266,0,-.135,2.532,3.184,.104,.038)
  box(base,lit(0xd3a766),1.247,0,-.084,2.493,3.148,.019,.022)
  for(let j=0;j<13;j++){
   const k=j*.009
   box(base,lit(j%2?0xa56636:0xffdf9e),1.251-k*.5,0,-.075+j*.006,2.502-k,3.11-k*1.32,.008,.015)
  }
  for(const y of [-1,1]){
   const edge=group(base,2.51,y*1.57,-.061)
   for(let j=0;j<2;j++)box(edge,lit(j?0xc78438:0xffdd81),j?-.028:-.096,j?-.096*y:-.028*y,.014,j?.047:.218,j?.218:.047,.082,.016)
  }
  base.scale.x=s
  return a
 })
 box(book,lit(0x142646),0,0,-.113,.18,3.204,.13,.038)
 box(book,lit(0xc68e38),0,-1.567,-.073,.136,.387,.029)
 box(book,lit(0x1a2542),0,-1.567,-.048,.109,.367,.021)
 const sheets=[leaf(book,true),leaf(book,false),leaf(book,false),leaf(book,true)]
 const retain=new Set([0])
 const maps=new Map(),loading=new Map()
 function page(i){
  if(i<0||i>9||maps.has(i))return
  if(!loading.has(i))loading.set(i,(async()=>{
   let image
   if(i!==8){
    image=new Image();image.src='./assets/villa/ampliacion/'+(i===9?'hoja8':i===0?'hoja0':'futuro'+i)+'.webp'
    await image.decode()
   }
   if(retain.has(i))maps.set(i,paint(i,image))
  })().finally(()=>loading.delete(i)))
  return loading.get(i)
 }
 const nav=document.createElement('nav');nav.hidden=true;nav.className='special folio'
 nav.innerHTML='<button class="ac ant">Anterior</button><output class="ac pagina" aria-live="polite"></output><button class="ac sig">Siguiente</button><button class="ac x" aria-label="Cerrar el álbum">×</button>'
 host.append(nav)
 const [prev,next,close]=nav.querySelectorAll('button')
 let current=0,target=0,time=1,intro=0,session=0,waiting=false,closing=false
 function label(){
  prev.disabled=waiting||time<1||current<=0;next.disabled=waiting||time<1||current>=5
  nav.querySelector('output').textContent=waiting?'Abriendo…':current===0?'':current===5?'':current+'  /  4'
  nav.dataset.spread=current
 }
 async function prepare(n){
  waiting=true;retain.add(n*2-1);retain.add(n*2);label()
  const token=session
  try{
   await Promise.all([page(n*2-1),page(n*2)])
   if(session!==token)return false
   waiting=false;label()

   return true
  }catch{
   if(session===token){nav.hidden=true;restore();panel.message('No se pudo cargar la ilustración. Inténtalo de nuevo.',3600,true)}
   return false
  }
 }
 function preload(){
  retain.clear();retain.add(0)
  for(let i=current*2-1;i<=current*2+2;i++)retain.add(i)
  for(const [k,map] of maps)if(!retain.has(k)){map.dispose();maps.delete(k)}
  for(const k of retain)page(k)?.catch(()=>{})
 }
 async function move(dir){
  const n=current+dir
  if(intro<1||closing||time<1||waiting||n<0||n>5)return
  if(await prepare(n)&&!closing){target=n;time=0;cue('page');label()}
 }
 const story=stories(host,()=>{sound.textContent=prefs.mute?'Activar sonido':'Silenciar';panel.sync();nav.hidden=false})
 const buttons=[0,1].map(j=>{
  const b=document.createElement('button');b.className='ilustracion';nav.append(b)
  b.onclick=()=>{
   if(waiting||closing||time<1||intro<1||story.active)return
   const id=current*2-1+j
   story.open(id-1,{button:b,id,spread:current,side:j,rect:()=>picture(j),hide:()=>mask(id)})
   nav.hidden=true
  }
  return b
 })
 const sound=document.createElement('button');sound.className='albumSound ac'
 sound.onclick=()=>{prefs.mute=!prefs.mute;panel.sync();sound.textContent=prefs.mute?'Activar sonido':'Silenciar'}
 nav.append(sound)
 const captions=buttons.map(b=>{
  const caption=document.createElement('button')
  caption.className='ac etiqueta';caption.onclick=()=>b.click()
  nav.append(caption);return caption
 })
 for(const c of nav.querySelectorAll('.ac'))c.dataset.ac='libro'

 // Proyectar las cuatro esquinas de la región pintada sobre la hoja curvada.
 function picture(j){
  camera.aspect=w.camera.aspect
  camera.position.set(0,-1.12,6.82*Math.max(1,1.53/camera.aspect))
  camera.lookAt(0,-.05,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const corner=(x,y)=>{
   const u=j?x/1378:1-x/1378
   const crown=.096*sin(pi*u)+.088*(1-Math.exp(-u*15))
   const p=book.localToWorld(new T.Vector3((j?1:-1)*2.406*u,(.5-y/1728)*3.022,crown)).project(camera)
   return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]
  }
  const corners=[corner(177,65),corner(1201,65),corner(1201,1601),corner(177,1601)]
  const [[left,top],[right],[,bottom]]=corners
  return {corners,left,top,width:right-left,height:bottom-top}
 }
 function mask(id){
  const map=maps.get(id),ctx=map.image.getContext('2d')
  ctx.fillStyle='#f6e3c3';ctx.fillRect(177,65,1024,1536)
  map.needsUpdate=true;w.renderer.render(scene,camera)
  return ()=>{
   ctx.drawImage(map.userData.original,177,65,1024,1536)
   map.needsUpdate=true;w.renderer.render(scene,camera)
  }
 }
 let from,dest,seal=0,wasVisible
 // Hold the real lectern for the first frames of the detail view, and reverse on exit.
 const veil=document.createElement('canvas')
 veil.style.cssText='pointer-events:none;position:absolute;inset:0;width:100%;height:100%'
 let lastView=false
 function dissolve(){
  const c=w.renderer.domElement
  veil.width=c.width;veil.height=c.height
  veil.getContext('2d').drawImage(c,0,0)
  host.append(veil)
  const anim=veil.animate([{opacity:1},{opacity:0}],{duration:310,easing:'ease-out'})
  anim.onfinish=()=>{veil.remove();veil.width=veil.height=1}
 }
 function restore(){
  w.camera.position.copy(from.position);w.camera.quaternion.copy(from.quaternion);w.hero.root.visible=wasVisible
  w.inside.update(0,w.camera)
  nav.hidden=true;december(false);panel.walk()
  for(const map of maps.values())map.dispose()
  maps.clear();retain.clear();retain.add(0)
 }
 function exit(){
  if(story.active){story.exit();return}
  if(!closing){closing=true;session++;waiting=false;cue('page');nav.hidden=true}
 }
 prev.onclick=()=>move(-1);next.onclick=()=>move(1);close.onclick=exit
 function show(k,i,f,z,shade,cover=false){
  const a=sheets[k],map=maps.get(i)
  a.visible=!!map
  if(map){if(a.material.map!==map){a.material.map=map;a.material.needsUpdate=true}bend(a,f,cover,z,shade)}
 }
 return {scene,camera,get current(){return current},get stable(){return !waiting&&time===1&&intro===1},open(){
  const {renderer}=w,ctx=backdrop.image.getContext('2d')
  renderer.render(w.inside.scene,w.camera)
  ctx.filter='blur(7px) brightness(60%)';ctx.drawImage(renderer.domElement,-16,-12,800,456);backdrop.needsUpdate=true
  lastView=false;session++;intro=0;current=target=0;time=1;closing=false;seal=0
  from=w.camera.clone();dest=from.clone();wasVisible=w.hero.root.visible
  const cover=w.inside.cover,center=cover.getWorldPosition(new T.Vector3())
  const corners=[[-.526,.66],[.526,.66],[-.526,-.66],[.526,-.66]].map(([x,y])=>cover.localToWorld(new T.Vector3(x,y,0)))
  dest.quaternion.copy(cover.getWorldQuaternion(new T.Quaternion()))
  dest.position.copy(center).add(new T.Vector3(0,0,1).applyQuaternion(dest.quaternion))
  dest.updateMatrixWorld()
  const projected=corners.map(v=>v.project(dest))
  const extent=Math.max(...projected.map(v=>Math.max(Math.abs(v.y)/.875,Math.abs(v.x)/.79)))
  dest.position.lerpVectors(center,dest.position,extent)
  sound.textContent=prefs.mute?'Activar sonido':'Silenciar'
  panel.message('');panel.state('future');nav.hidden=true;prepare(0).then(ok=>{if(ok)preload()});cue('page');december(true)
 },key(k){
  if(story.active)return story.key(k)
  if(k==='Escape')exit()
  else if(k==='ArrowLeft')move(-1)
  else if(k==='ArrowRight'||k==='KeyE'||k==='Space')move(1)
 },update(dt,aspect){
  story.update(dt)
  if(story.active)return
  const delta=prefs.reduced?1:dt/.851
  if(closing&&intro>=1&&current!==0&&current!==5&&time===1)seal=clip(seal+delta)
  if(!closing||time===1&&(current===0||current===5||seal===1))intro=clip(intro+(closing?-delta:delta))
  if(closing&&intro===0){restore();return}
  if(intro<1){
   const k=smooth(intro)
   w.camera.position.lerpVectors(from.position,dest.position,k);w.camera.quaternion.slerpQuaternions(from.quaternion,dest.quaternion,k)
   w.hero.root.visible=wasVisible&&intro<.16
  }
  if(!closing&&intro===1&&!waiting&&!story.active)nav.hidden=false
  camera.aspect=aspect
  camera.position.set(0,-1.12,6.82*Math.max(1,1.53/aspect))
  camera.lookAt(0,-.05,0);camera.updateProjectionMatrix()
  if(time<1){time=clip(time+dt/(prefs.reduced?.08:1.01));if(time===1){current=target;label();preload()}}
  const a=Math.min(current,target),turn=time<1,f=turn?(target>current?smooth(time):1-smooth(time)):0
  const pos=seal?1-smooth(seal):a+f,open=clip(pos)*clip(5-pos)
  book.position.x=1.258*(clip(pos-4)-clip(1-pos))
  shadow.scale.x=.52+.48*open
  stacks[0].scale.x=clip(pos);stacks[1].scale.x=clip(5-pos)
  stacks[0].visible=pos>0;stacks[1].visible=pos<5
  for(const sheet of sheets)sheet.visible=false
  book.updateMatrixWorld(true)
  const pick=(x,y)=>book.localToWorld(new T.Vector3(x,y,.084)).project(camera)
  buttons.forEach((b,j)=>{
   const caption=captions[j]
   caption.hidden=b.hidden=turn||current<1||current>4||(current===4&&j===1)||closing
   if(b.hidden)return
   const name=titles[current*2-1+j]
   if(caption.textContent!==name)caption.textContent=name
   b.setAttribute('aria-label','Ampliar '+name)
   const l=pick((j-1)*2.406,1.51),r=pick(j*2.406,-1.51)
   const center=pick((j-.5)*2.406,-1.383)
   caption.style.cssText='left:'+50*(1+center.x)+'%;top:'+50*(1-center.y)+'%;width:'+42*(r.x-l.x)+'%'
   b.style.cssText='left:'+50*(1+l.x)+'%;top:'+50*(1-l.y)+'%;width:'+50*(r.x-l.x)+'%;height:'+46*(l.y-r.y)+'%'
  })
  if(seal){
   show(1,current*2,0,0,seal)
   show(3,current*2-1,pos,.098,0,true);show(2,0,pos,.098,0,true)
  }else if(!turn&&(current===0||current===5))show(current===0?1:0,current===0?0:9,current===0?0:1,.09,0,true)
  else{
   const shade=sin(f*pi)
   show(0,2*a-1,1,0,shade*f)
   show(1,2*a+(turn?2:0),0,0,shade*(1-f))
   if(turn){
    const rigid=a===0||a===4
    show(2,2*a,f,rigid?.106:.008,0,rigid)
    show(3,2*a+1,f,rigid?.106:.008,0,rigid)
   }
  }
 },render(){
  if(story.active)return
  const detail=intro===1&&maps.has(0)
  if(lastView!==detail&&!prefs.reduced){
   if(detail){
    w.hero.root.visible=false
    w.renderer.render(w.inside.scene,dest)
   }else w.renderer.render(scene,camera)
   dissolve()
  }
  lastView=detail
  if(!detail){w.renderer.render(w.inside.scene,w.camera);return}
  w.renderer.render(scene,camera)
 }}
}
