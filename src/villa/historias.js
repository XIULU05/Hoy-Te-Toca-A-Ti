import {paginas} from './contenido.js'
import {prefs,cue,adjust} from './audio.js'
export function stories(host,back){
 const overlay=document.createElement('section')
 overlay.className='relato';overlay.hidden=true
 overlay.innerHTML='<button class="foto"><img alt=""></button><article><div tabindex="0"><h2></h2><section></section></div></article><nav><button class="titulo"></button><button>Volver al libro</button><button>Ver todo</button><button>Silenciar</button><button class="alternar">Ver ilustración</button></nav><button aria-label="Cerrar historia">×</button>'
 host.append(overlay)
 const [pic,title,close,all,audio,toggle,x]=overlay.querySelectorAll('button')
 const paper=overlay.querySelector('article div'),text=paper.querySelector('section')
 let active=false,steps=[],elapsed=0,index=0,reading=false
 const themes=['navidad','cine','campo','boda','gemelos','hogar','enero']
 for(const b of [title,close,all,audio,toggle,x])b.classList.add('ac')
 x.classList.add('x')
 let generation=0,origin,returning=false
 function art(n){
  const id=++generation
  const load=async(key,file)=>{
   overlay.style.removeProperty(key)
   if(!file)return
   const img=new Image()
   img.src='./assets/villa/ampliacion/'+file+'.webp'
   try{
    await img.decode()
    if(active&&generation===id)overlay.style.setProperty(key,'url("'+img.src+'")')
   }catch{} // Papel clásico si falla la carga.
  }
  load('--textil','fondo-'+n)
  load('--hoja',n>1?'marco-'+n:null)
 }
 toggle.onclick=()=>{
  const showing=overlay.classList.toggle('solo-arte')
  toggle.textContent=showing?'Ver relato':'Ver ilustración'
  cue('page')
 }
 function soundLabel(){audio.textContent=prefs.mute?'Activar sonido':'Silenciar'}
 audio.onclick=()=>{prefs.mute=!prefs.mute;adjust();soundLabel()}
 const flip=(a,origin,duration)=>{
  if(prefs.reduced)return
  const b=a.getBoundingClientRect()
  a.animate([{transformOrigin:'0 0',transform:'translate('+(origin.left-b.left)+'px,'+(origin.top-b.top)+'px) scale('+origin.width/b.width+') rotate(-.65deg)',filter:'drop-shadow(0 0 0 transparent)'},{transformOrigin:'0 0',transform:'none'}],{duration,easing:'cubic-bezier(.23,.73,.29,1)'})
 }
 function complete(){
  for(;index<steps.length;index++)steps[index].style.visibility='visible'
  all.disabled=true
 }
 function read(){
  if(reading){if(overlay.classList.contains("solo-arte"))toggle.click();return}
  reading=true;cue('page')
  const old=pic.getBoundingClientRect()
  pic.getAnimations().forEach(a=>a.cancel())
  overlay.classList.add('opened')
  if(pic.offsetWidth)flip(pic,old,720)
  paper.scrollTop=0;elapsed=prefs.reduced?1:-.58
  if(prefs.reduced)complete()
  paper.focus({preventScroll:true})
 }
 pic.onclick=title.onclick=read;all.onclick=complete
 // Homografía desde la foto plana al cuadrilátero de la página proyectada.
 function project([[a,b],[c,d],[e,f],[g,h]],width,height){
  const u=c-e,v=g-e,w=a-c+e-g,x=d-f,y=h-f,z=b-d+f-h
  const det=u*y-v*x,k=(w*y-v*z)/det,l=(u*z-w*x)/det
  return 'matrix3d('+[(c-a+k*c)/width,(d-b+k*d)/width,0,k/width,
   (g-a+l*g)/height,(h-b+l*h)/height,0,l/height,0,0,1,0,a,b,0,1].join(',')+')'
 }
 function exit(){
  if(!active||returning)return
  returning=true;generation++;cue('page')
  const source=pic.firstChild,rect=source.getBoundingClientRect(),to=origin.rect()
  const reduced=prefs.reduced||!rect.width
  const duration=reduced?120:540
  overlay.inert=true
  const animations=[]
  const animate=(node,frames,ms,delay=0)=>{
   const a=node.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.22,.66,.32,1)',fill:'both'})
   animations.push(a);return a
  }
  let flying,restore
  if(!reduced){
   flying=source.cloneNode()
   flying.style.cssText='position:fixed;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;border-radius:1vh;width:'+rect.width+'px;height:'+rect.height+'px'
   host.append(flying);pic.style.visibility='hidden'
   restore=origin.hide()
   animate(flying,[{transform:'translate('+rect.left+'px,'+rect.top+'px)'},{transform:project(to.corners,rect.width,rect.height)}],440,100)
   if(reading)animate(paper.parentNode,[{clipPath:'inset(0)'},{clipPath:'inset(0 100% 0 0)'}],250)
  }
  const fade=animate(overlay,[{opacity:1},{opacity:0}],duration-(reduced?0:100),reduced?0:100)
  const finish=()=>{
   if(!returning)return
   returning=false;removeEventListener('resize',finish)
   restore?.();flying?.remove()
   for(const a of animations)a.cancel()
   overlay.inert=false;pic.style.visibility=''
  active=false;overlay.hidden=true;generation++;overlay.style.removeProperty('--hoja');overlay.style.removeProperty('--textil');pic.getAnimations().forEach(a=>a.cancel())
  pic.firstChild.removeAttribute('src');text.replaceChildren();steps=[];back()
   origin.button.focus({preventScroll:true});origin=null
  }
  addEventListener('resize',finish,{once:true})
  fade.onfinish=fade.oncancel=finish
 }
 close.onclick=x.onclick=exit
 return {get active(){return active},exit,key(code){
  if(returning)return
  if(code==='Escape')exit()
  if(['Space','KeyE','ArrowRight'].includes(code))reading?complete():read()
 },open(n,source){
  origin=source
  for(const b of overlay.querySelectorAll('.ac'))b.dataset.ac=themes[n]
  const [name,body]=paginas[n]
  active=true;reading=false;steps=[];index=0;elapsed=0
  art(n+1);toggle.textContent='Ver ilustración'
  overlay.hidden=false;overlay.classList.remove('opened','solo-arte');soundLabel();all.disabled=false
  pic.firstChild.src='./assets/villa/ampliacion/futuro'+(n+1)+'.webp'
  pic.setAttribute('aria-label','Leer '+name);title.textContent=name
  paper.firstChild.textContent=name;text.replaceChildren()
  const segmenter=Intl.Segmenter?new Intl.Segmenter('es',{granularity:'grapheme'}):null
  for(const part of body.split('\n\n')){
   const p=document.createElement('p');p.setAttribute('aria-label',part);p.setAttribute('role','group')
   for(const ch of segmenter?Array.from(segmenter.segment(part),v=>v.segment):Array.from(part)){
    const span=document.createElement('span');span.setAttribute('aria-hidden','true');span.textContent=ch
    span.style.visibility='hidden';p.append(span);steps.push(span)
   }
   text.append(p)
  }
  cue('page');flip(pic,origin.rect(),650);pic.focus({preventScroll:true})

 },update(dt){
  if(!reading||!active||returning)return
  elapsed+=dt
  while(elapsed>0&&index<steps.length){
   const s=steps[index++];s.style.visibility='visible'
   elapsed-=/[.!?…]/.test(s.textContent)?.196:s.textContent===','?.066:.019
  }
  if(index===steps.length)all.disabled=true
 }}
}
