import {prefs,adjust,cue,bell,soundPause} from './audio.js'
export const intro='Hola, Vayholine. Sé que este año has tenido que recorrer un camino bastante largo. Así que, antes de que termine, quise construir un pequeño lugar donde pudieras descansar un ratito. Dejé algunas cosas para ti. Espero que te guste. — Robert ♡'
export const greeting=['¡Por fin llegaste! Estaba empezando a pensar que te habías quedado tomando chocolate','Me queda un último regalo para ti. Este quería entregártelo personalmente']
export const last='Ojalá este año te devuelva un poquito de todo lo bonito que tú les das a los demás. Con amor, Robert'
async function loadThemes(cards,byId){
 const url=new URL('./assets/villa/lectura/temas.json',document.baseURI)
 const themes=await (await fetch(url)).json()
 async function picture(path){
  const image=new Image()
  image.src=new URL(path,url).href
  await image.decode()
  return image
 }
 await Promise.all(cards.map(async card=>{
  const theme=themes.find(t=>t.id===card.id)
  if(!theme)throw Error('Falta el tema de la carta '+card.id)
  const [reverse,paper]=await Promise.all([picture(card.id===1?'../reverso.webp':theme.reverso),picture(theme.papel)])
  byId.set(card.id,{...theme,reverse,paper})
 }))
}
export function ui(host,cards,save,actions){
 const themes=new Map(),ready=loadThemes(cards,themes)
 host.innerHTML=`<canvas aria-label="Aldea de invierno"></canvas>
 <div class="hud">
  <button data-btn="album" aria-label="Álbum de recuerdos"> <span id="count"></span></button>
  <span id="hour"></span>
  <div><button data-btn="mute"></button><button data-btn="full" aria-label="Pantalla completa"></button><button data-btn="settings" aria-label="Configuración"></button><button data-btn="pause" aria-label="Pausa y ajustes"></button></div>
 </div>
 <button id="action" data-btn="act" hidden></button>
 <button id="skip" data-btn="skip" hidden>Omitir  ›</button>
 <div class="subtitle-v" role="status"></div>
 <div class="dialogue" hidden><div class="rune"></div><p></p><div class="choices"></div><button data-btn="next">Continuar  ›</button></div>
 <div class="book" hidden>
  <div class="card-space"><button class="card" aria-label="Girar la tarjeta"><span class="foil"><img alt=""><i></i></span><span class="reverse"></span></button></div>
  <div class="parchment"><div class="seal" aria-hidden="true"></div><div class="lugar"></div><h2></h2><div class="rule">✦</div>
   <div class="paragraph"></div>
   <nav><button aria-label="Anterior" data-btn="prev">‹</button><span class="dots"></span><button aria-label="Siguiente" data-btn="next">›</button></nav>
  </div><span class="turn-label">Pulsa la tarjeta para girarla</span>
 </div>
 <div class="countdown"></div>
 <div class="newyear" hidden><div>¡Feliz 2027,</div><em>Vayholine!</em><div class="underline"><img src="./assets/paper-plane.svg" alt=""></div></div>
 <div class="farewell" hidden><span></span><button data-btn="walk">Seguir explorando</button><button data-btn="repeat">Repetir celebración</button></div>`
 const $=s=>host.querySelector(s),book=$('.book'),dialog=$('.dialogue'),card=$('.card'),content=$('.paragraph')
 const show=(s,v)=>$(s).hidden=!v
 const click=(s,f)=>{$('[data-btn="'+s+'"]').onclick=f}
 let index=-1,page=0,reread=false,call=null,transition=0,timer,mode='',back
 function state(value){
  if(value!=='walk'&&document.pointerLockElement)document.exitPointerLock()
  if(value==='walk')$('canvas').classList.remove('cursor-free')
  mode=value;host.dataset.mode=value;show('.hud',value==='walk');show('#action',false)
  show('.dialogue',['talk','album','pause','choose'].includes(value))
  show('.book',['card','read','flip'].includes(value));show('#skip',value==='open')
  show('.newyear',value==='greeting'||value==='end');show('.farewell',value==='end')
  if(value!=='final')$('.countdown').textContent=''
  actions.reset()
 }
 function sync(){
  $('#count').textContent=save.count+' / 7'
  $('[data-btn=mute]').textContent=prefs.mute?'Activar sonido':'Silenciar'
  $('[data-btn=mute]').setAttribute('aria-label',$('[data-btn=mute]').textContent)
  host.classList.toggle('muted',prefs.mute)
  host.classList.toggle('reduced',prefs.reduced)
  adjust()
 }
 function choice(label,f){
  let b=document.createElement('button');b.textContent=label;b.onclick=f;$('.choices').append(b)
 }
 function talk(label,text,next,kind='talk',ok='Continuar  ›'){
  const theme=label==='Robert'?'robert':label.includes('viajero')||['Steve','Enderman','Creeper','Comerciante ambulante'].includes(label)?'aldeano':label.includes('Chocolate')?'chocolate':kind==='choose'?'peluches':kind==='album'?'correos':label.includes('río')?'vayholine':'narrador'
  dialog.dataset.theme=theme
  dialog.style.setProperty('--frame','url("../../assets/villa/ampliacion/'+theme+'.webp")')
  state(kind);$('.rune').textContent=label;$('.dialogue p').textContent=text;$('.choices').replaceChildren()
  $('[data-btn=next]').textContent=ok;call=next
 }
 function walk(){document.activeElement?.blur();state('walk');sync();actions.resume()}
 function pause(){
  soundPause(true);back=mode
  talk('Noche de invierno','WASD para caminar · Mayús para correr · Mueve el ratón para mirar · R para seguir el avión · E para interactuar · M para el álbum · Q para liberar el ratón',()=>{soundPause(false);walk()},'pause','Reanudar')
  const f=$('.choices')
  for(const [key,name] of Object.entries({sensitivity:'Sensibilidad',music:'Música',fx:'Ambiente y efectos',captions:'Subtítulos',reduced:'Movimiento reducido'})){
   let label=document.createElement('label');label.textContent=name
   let i=document.createElement('input');i.type=typeof prefs[key]==='boolean'?'checkbox':'range';i.min=key==='sensitivity'?.15:0;i.max=key==='sensitivity'?2.4:1;i.step=.01;i.checked=prefs[key];i.value=prefs[key]
   i.oninput=()=>{prefs[key]=i.type==='checkbox'?i.checked:+i.value;sync()};label.append(i);f.append(label)
  }
  choice('Pantalla completa',full)
  choice('Volver a la portada',()=>{soundPause(false);actions.exit()})
  if(save.finished&&!actions.inside())choice('Repetir celebración',()=>{soundPause(false);actions.repeat()})
  if(save.count===7&&!save.finished)choice('Retomar la celebración',actions.repeat)
 }
 function flat(b){
  for(const key of ['--pitch','--yaw','--gleam','--drift'])b.style.removeProperty(key)
 }
 window.addEventListener('blur',()=>{if(mode==='album')dialog.querySelectorAll('.choices button').forEach(flat)})
 function album(){
  talk('Álbum de recuerdos',save.count?'Toca una carta para volver a leerla.':'Aquí se guardarán tus siete recuerdos.',walk,'album','Volver')
  for(let i=0;i<save.count;i++){
   choice(cards[i].titulo,()=>openCard(i,true))
   const thumb=$('.choices').lastChild
   const inside=document.createElement('span')
   inside.textContent=thumb.textContent;thumb.replaceChildren(inside)
   thumb.onpointerleave=thumb.onblur=()=>flat(thumb)
   thumb.onpointermove=e=>{
    if(prefs.reduced||e.pointerType!=='mouse')return
    const r=thumb.getBoundingClientRect(),x=Math.max(-1,Math.min(1,2*(e.clientX-r.left)/r.width-1)),y=Math.max(-1,Math.min(1,2*(e.clientY-r.top)/r.height-1))
    thumb.style.setProperty('--pitch',(-5*y)+'deg');thumb.style.setProperty('--yaw',(5*x)+'deg')
    thumb.style.setProperty('--gleam',(50+x*36)+'%');thumb.style.setProperty('--drift',(-3*x)+'px')
   }
   thumb.style.setProperty('--art','url("'+new URL('./assets/villa/'+cards[i].id+'.webp',document.baseURI).href+'")')
  }
 }
 function openCard(i,again=false){
  const theme=themes.get(cards[i].id)
  book.dataset.theme=theme.id
  for(const key of ['ink','text','wax','back'])book.style.setProperty('--'+key,theme[key])
  for(const key of ['reverse','paper'])book.style.setProperty('--'+key,'url("'+theme[key].src+'")')
  $('.seal').textContent=['✦','❄','♥','☽','❧','♡','✧'][theme.id-1]
  $('.lugar').textContent=theme.lugar
  index=i;reread=again;page=0;state('card')
  $('.foil img').src='./assets/villa/'+cards[i].id+'.webp';$('.foil img').alt=cards[i].titulo
  card.style.cssText='';book.classList.remove('spread','turned')
  card.focus({preventScroll:true})
  if(again)bell(736)
 }
 function flip(){
  if(mode!=='card')return
  state('flip');cue('page');card.style.cssText='';book.classList.add('turned')
  clearTimeout(transition)
  transition=setTimeout(()=>{state('read');book.classList.add('spread');renderPage();$('nav [data-btn=next]').focus({preventScroll:true})},prefs.reduced?30:774)
 }
 function renderPage(){
  const c=cards[index];$('.parchment h2').textContent=c.titulo;content.textContent=c.paginas[page];content.scrollTop=0
  $('.dots').innerHTML=c.paginas.map((_,i)=>'<i class="'+(i===page?'current':'')+'"></i>').join('')
  $('[data-btn=prev]').disabled=page===0
  $('nav [data-btn=next]').textContent=page===c.paginas.length-1?'✓':'›'
 }
 function next(){
  if(mode==='card')return flip()
  if(mode==='read'){
   cue('page')
   if(++page<cards[index].paginas.length)return renderPage()
   if(reread)album()
   else {sync();actions.finish(index)}
  }else if(!dialog.hidden)call?.()
  else if(mode==='walk')actions.interact()
  else if(mode==='open')actions.skip()
 }
 function prev(){if(mode==='read'&&page>0){page--;cue('page');renderPage()}}
 function escape(){
  if(mode==='walk')pause()
  else if(!dialog.hidden){if(['album','choose','pause'].includes(mode))call?.();else next()}
  else if(!book.hidden){clearTimeout(transition);if(reread)album();else actions.cancel()}
  else if(mode==='open')actions.skip()
 }
 book.onclick=e=>{
  const b=card.parentElement.getBoundingClientRect()
  if(mode==='card'&&(!e.detail||e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom))flip()
 }
 book.onpointermove=e=>{
  if(prefs.reduced||mode!=='card')return
  const b=card.parentElement.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
  if(x<0||y<0||x>1||y>1){card.style.cssText='';return}
  card.style.cssText='--rx:'+(y-.5)*-22+'deg;--ry:'+(x-.5)*26+'deg;--x:'+x*100+'%;--y:'+y*100+'%'
 }
 book.onpointerleave=()=>card.style.cssText=''
 function full(){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else document.documentElement.requestFullscreen?.().catch(()=>message('Usa F11 para ampliar la ventana',3000,true))
 }
 click('full',full);click('settings',pause)
 click('album',album);click('mute',()=>{prefs.mute=!prefs.mute;sync()});click('pause',pause);click('act',actions.interact)
 click('prev',prev);click('skip',actions.skip);click('walk',walk);click('repeat',actions.repeat)
 host.querySelectorAll('[data-btn=next]').forEach(b=>b.onclick=next)
 $('.farewell span').textContent=last
 function message(text,duration=2000,force=false){
  clearTimeout(timer);$('.subtitle-v').textContent=force||prefs.captions?text:''
  timer=setTimeout(()=>$('.subtitle-v').textContent='',duration)
 }
 sync()
 return {ready,state,get mode(){return mode},get page(){return page},sync,walk,album,openCard,talk,escape,next,prev,message,choice,pause,
  clock(v){$('#hour').textContent=v},
  prompt(v,id){
   const b=$('#action')
   show('#action',!!v)
   if(!v||b.dataset.label===v&&b.dataset.id===String(id))return
   b.dataset.label=v;b.dataset.id=id
   const icon=id?'regalo-0'+id:v.includes('Biblioteca')?'biblioteca':v.includes('mirador')?'mirador':v.includes('Torre')?'torre':v.includes('Chocolate')?'chocolate':v.includes('Correo')?'correos':v.includes('Peluches')?'peluches':v.includes('Acariciar')?'generico-verde':'generico-azul'
   b.classList.toggle('gift-action',!!id)
   b.style.backgroundImage='url("./assets/villa/ampliacion/'+icon+'.webp")'
   b.textContent='E · '+(v==='Hablar con Robert'?'Recibir regalo':id&&v.startsWith('Releer')?'Releer':v)
   b.title=v
  },
  number(v){$('.countdown').textContent=v}}
}
