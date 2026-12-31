import {guests,portrait} from './cuarteto.js'
import {skyLetter} from './estelar.js'
import {decorate} from './arbol.js'
import {future} from './album.js'
import {lookout} from './torre.js'
import {world} from './mundo.js'
import {T,V,M,pi,cos,sin,group,egg,box,red,gold,angle,abs,hypot,clip,smooth,lerp,min,max,light,mesh,cyl,halo,star} from './arte.js'
import {ground,stream,onBridge} from './valle.js'
import {rooms} from './interiores.js'
import {gifts,plush} from './regalos.js'
import {ui,intro,greeting} from './interfaz.js'
import {routes,stroll,effects} from './paseo.js'
import {bell,cue,opening,mix,prefs,soundPause,audioState,sceneMusic,greetingSound,closeGreeting} from './audio.js'
import {inhabitants,angleTo} from './actores.js'
import {fiesta,shot,mixShot} from './fiesta.js'
const storage='vayholine.invierno.2027.v2'
const names=['Perrito','Arañita','Oso rojo','Conejo','Oso grande','Agapornis','Vaquita']
export async function createGame(stage,onExit){
 const host=document.createElement('section')
 host.hidden=true;host.className='villa';host.setAttribute('aria-label','Aldea de Vayholine')
 const cards=await (await fetch('./assets/villa/cartas.json')).json()
 const save={count:0,pet:-1,finished:false}
 try{
  const s=JSON.parse(localStorage.getItem(storage))
  if(Number.isInteger(s?.count)&&s.count>=0&&s.count<=7)Object.assign(save,s)
 }catch{}
 const keys=new Set()
 const panel=ui(host,cards,save,{exit:onExit,inside:()=>!!w.inside,reset(){walk?.reset()},interact,finish,cancel,skip,repeat,resume})
 const [w]=await Promise.all([world(host.querySelector('canvas')),panel.ready])
 const {scene,renderer,camera,hero,robert,p,village,nav}=w
 const special=guests(w).catch(e=>{console.warn("Visitantes no disponibles",e);return null})
 const tree=decorate(scene.userData.plazaTree,host,panel)
 const walk=stroll(w,keys),fx=effects(scene),route=routes(nav),locals=inhabitants(scene,village,hero),festival=fiesta(w)
 const indoors=rooms(w,walk)
 const folio=future(host,panel,w),deck=lookout(w)
 const letter=skyLetter(deck.root,w)
 let sitting=null,trip=null,settle=0,prior=null
 function seated(actor,weight){
  for(const s of [-1,1]){
   actor.get('Muslo'+s).rotation.x=1.34*weight
   actor.get('Rodilla'+s).rotation.x=-1.37*weight
  }
  actor.get('Cadera').position.y-=.036*weight
 }
 function terrace(){
  deck.begin();festival.clear();settle=0;sceneMusic('mirador')
  deck.root.add(hero.root,robert.root)
  const r=robert.root
  // Restaurar el cuaternión puede dejar X y Z en π. Fijar los tres ejes locales.
  r.position.set(1.13,-.15,-.89);r.visible=true
  for(const actor of [hero,robert])actor.root.rotation.set(0,pi,0)
  sitting=p.clone();p.set(0,0,-.89);hero.root.visible=false
  walk.look(pi,-.17);host.classList.add('mirador')
 }
 function restore(){
  if(!prior)return
  letter.close();host.classList.remove('mirador')
  const r=robert.root
  prior.parent.add(r);r.position.copy(prior.pos);r.quaternion.copy(prior.q);r.visible=prior.visible
  w.inside.scene.add(hero.root);hero.root.visible=true
  deck.root.visible=w.overlook=overlook=false
  prior=sitting=null
 }
 function sit(side){
  previous=still();begin=t
  if(sitting){p.copy(sitting);sitting=null;return}
  sitting=p.clone()
  if(typeof side==='object'){
   const {x,z,side:k}=side
   p.set(x,.046,z);hero.root.rotation.y=k===1?0:pi
   walk.look(Math.atan2(-Math.sign(x)*2.66,-k*.93),.24)
  }else{
   p.set(side*2.405,.09,-2.67);hero.root.rotation.y=pi-side*.426
   walk.look(-side*.39,.17)
  }
 }
 function orbit(){
  const a=walk.yaw,b=clip(walk.pitch,-.08,.87)
  const target=V(p.x,1.28,p.z),offset=V(sin(a)*cos(b),sin(b),cos(a)*cos(b))
  const library=w.inside.door.kind==='library'
  let distance=library?3.35:2.95
  // Limitar la órbita a la cara interior de las estanterías y paredes.
  for(const [axis,lo,hi] of [['x',-3.85,3.96],['z',library?-3.76:-1.22,4.09]]){
   const d=offset[axis]
   if(abs(d)>.0001)distance=min(distance,((d>0?hi:lo)-target[axis])/d)
  }
  if(distance<1.55)target.y+=.24*(1-smooth((distance-1)/.55))
  const pos=target.clone().addScaledVector(offset,distance)
  // Pasar por encima del respaldo al mirar hacia la sala.
  if(library)pos.y=max(pos.y,1.67+1.05*smooth((cos(a-pi+.426)-.22)/.44))
  else pos.y=max(pos.y,1.51+.55*smooth((cos(a-hero.root.rotation.y)-.32)/.56))
  return shot(pos,target)
 }
 function travel(down){
  if(trip)return
  panel.state('lift');panel.message('')
  trip={down,time:down?-.48:0,last:-1,from:p.clone()}
  if(down){sceneMusic(null);letter.close();trip.weight=smooth(settle/.8)}
  else{
   const r=robert.root
   prior={visible:r.visible,parent:r.parent,pos:r.position.clone(),q:r.quaternion.clone()}
   r.visible=false;hero.root.visible=true
  }
  cue('door')
 }
 function ride(dt){
  const {down,from}=trip,u=trip.time+=dt
  if(down&&overlook){
   const a=1-smooth((u+.48)/.48)
   if(u<0){
    p.y=-.15*a;robert.root.position.y=p.y
    hero.animate(t,0,0);robert.animate(t,0,0);seated(hero,a*trip.weight);seated(robert,a)
    deck.update(dt,walk.yaw,walk.pitch);host.style.setProperty('--curtain',String(1-a));return
   }
   restore();w.inside.lift(9,0);p.set(0,9.12,-2.23)
  }
  const board=smooth((u-.54)/.99),open=smooth(u/.54)*(1-smooth((u-1.56)/.58))+smooth((u-6.14)/.6)
  const k=smooth((u-2.14)/4),y=9*(down?1-k:k)
  if(trip.last<2.14&&u>=2.14)cue('lift')
  if(trip.last<6.14&&u>=6.14){cue('door');bell(862)}
  trip.last=u
  w.inside.lift(y,open)
  const s=down?1:board
  p.lerpVectors(from,V(0,y+.12,-2.23),s)
  if(down)p.z+=2.46*smooth((u-6.58)/.95)
  hero.root.rotation.y=down?pi:pi*smooth((u-1.4)/1.1)
  const pace=down?(u>6.58?2:0):(board>0&&board<1?2:0)
  hero.animate(t,dt*pace,pace)
  const view=shot(V(1.65*sin(pi*k),y+1.83,3.91),V(0,y+1.55,-2.03))
  apply(view);w.inside.update(t,camera)
  host.style.setProperty('--curtain',down?'0':String(smooth((u-6.6)/.43)))
  if(u>=(down?7.56:7.05)){
   trip=null;w.overlook=overlook=!down
   if(down){p.set(0,0,.33);walk.look(pi);w.inside.lift(0,0)}
   else terrace()
   host.style.setProperty('--curtain','0');panel.walk()
  }
 }
 const carried=group(hero.get('Torso'),0,.072,-.458)
 const toys=names.map((_,i)=>{
  const a=plush(carried,i)
  a.root.rotation.y=pi;a.root.scale.setScalar(i===1?.434:.517)
  return a
 })
 const mug=group(hero.root)
 cyl(mug,red,0,0,0,.135,.108,.221)
 cyl(mug,0x642e21,0,.112,0,.125,.125,.009)
 mesh(mug,new T.TorusGeometry(.133,.011,6,28),gold,0,.104,0).rotation.x=pi/2
 mesh(mug,new T.TorusGeometry(.072,.017,7,16),red,-.125,.003,0)
 star(mug,gold,0,0,-.129,.053).rotation.y=pi
 function parkCup(){
  w.inside.scene.add(mug);mug.position.set(0,1.103,-1.33);mug.rotation.set(0,pi,0)
 }
 const vapor=Array.from({length:6},()=>halo(mug,0,0,0,.19,0xffebdc))
 let cuddle=0,passage=null,overlook=false,fireTime=0
 const presents=await gifts(scene,nav,cards)
 const cafe=village.shops[0]
 // La taza de una visita libre no sustituye la escena de la tercera carta.
 const pending=()=>save.count===3&&!save.cupAfterThird
 const goal=()=>pending()?cafe:presents[save.count]
 if(save.count>3){delete save.cupAfterFifth;save.cafeExit=false}
 let autoEnter=!save.cafeExit
 const joy=new T.PointLight(0xffad52,0,5.8);scene.add(joy)
 document.body.append(host)
 let active=false,t=0,last=0,frame,dirty=true,lost=false,begin=0,previous=null,which=0,near=null,guide=null,festivalTime=-1,quality=2,qualityTime=0,frames=0
 let petView,petOrigin,approach,returnFrom,elapsed=0,pet=0,drink=0,sequence='',talkIndex=0,hit=false,ding=false
 let startTime=0,night=0,seconds=85800,goalTime=0,previousTime=0,timeChange=-10,lastIdle=0
 const savedTime=()=>{
  if(!save.count)return 85800
  if(save.finished)return 86400
  const [hour,minute]=cards[save.count-1].horaAlCerrar.split(':').map(Number)
  return (hour*60+minute)*60
 }
 seconds=goalTime=previousTime=savedTime()
 function persist(){
  const {x,z}=indoors.outside
  try{localStorage.setItem(storage,JSON.stringify({...save,x,z}))}catch{panel.message('No se pudo guardar en este navegador.',5000,true)}
  panel.sync()
 }
 if(Number.isFinite(save.x)&&Number.isFinite(save.z)&&nav.valid(save.x,save.z))p.set(save.x,ground(save.x,save.z),save.z)
 hero.root.rotation.y=-.283
 w.guests=await special
 let talking=null,greetingView
 const doorstep=village.doors.find(a=>hypot(a.x-p.x,a.z-p.z)<1.76)
 if(doorstep){walk.look(doorstep.r);hero.root.rotation.y=doorstep.r}
 const still=()=>({pos:camera.position.clone(),q:camera.quaternion.clone()})
 const live=()=>active&&panel.mode==='walk'
 walk.bind(live)
 const metrics=[]
 function resume(){
  if(talking){closeGreeting();talking=null;previous=still();begin=t}
  if(festivalTime>=0){fireTime=festivalTime-16;festivalTime=-1;robert.root.position.set(35.88,.1,15.32);previous=still();begin=t}
  if((sequence==='encounter'||sequence==='visitor')){sequence='';previous=still();begin=t}
  if(!save.count&&!save.finished&&t<9)panel.message('WASD para andar  ·  Mueve el ratón para mirar  ·  R para seguir el avión',5470,true)
 }
 function repeat(){
  panel.state('final');festivalTime=0;begin=t;previous=null;sequence='';festival.begin()
 }
 function cancel(){
  previous=still();begin=t;sequence='';panel.walk()
 }
 function finish(i){
  if(i!==save.count)return cancel()
  save.count=i+1;near=null;guide=route(p,goal());previousTime=seconds;timeChange=t;goalTime=savedTime()
  if(pending()){autoEnter=true;panel.message('El avión te espera en la Chocolatería.',4200,true)}
  persist();bell(820);previous=still();begin=t;sequence=''
  if(save.count===7)repeat()
  else{panel.walk();walk.center(route(p,goal()))}
 }
 function skip(){
  if(panel.mode!=='open'||elapsed<1.46)return
  panel.openCard(which);elapsed=5.31
 }
 function open(i){
  which=i;elapsed=0;hit=ding=false;panel.message('');panel.state('open')
  begin=t;returnFrom=still();sequence='open';walk.aim(presents[i].x,presents[i].z)
 }
 function crossDoor(door){
  panel.state('door');passage={door,elapsed:0,switched:false}
  if(!door&&w.inside?.door===cafe){autoEnter=false;save.cafeExit=pending();parkCup()}
  if(door){
   const task=passage;task.loading=true
   indoors.prepare(door).then(()=>task.loading=false).catch(()=>{if(passage===task){passage=null;panel.walk();panel.message('No se pudo cargar el interior. Inténtalo de nuevo.',3800,true)}})
  }
  pet=drink=cuddle=0;previous=null;overlook=false
  cue('door')
 }
 function serve(){
  const kind=w.inside.door.variant
  if(kind===0){
   drink=4.4;approach=p.clone();cue('cup')
   panel.talk('Chocolatería','Un muchacho de suéter rojo dejó pagado un chocolate para ti. También me pidió que te recordara que descansaras un poquito',panel.walk)
  }else if(kind===1){
   panel.talk('La tienda de peluches','¿A quién quieres llevar en brazos?',panel.walk,'choose','Decidir después')
   names.forEach((name,i)=>panel.choice(name,()=>{save.pet=i;cuddle=2.84;hero.root.rotation.y=0;persist();bell();panel.walk();panel.message('Llevas en brazos a tu peluche · '+name,2650,true)}))
   const buttons=host.querySelectorAll('.choices button')
   buttons.forEach((b,i)=>{b.style.setProperty('--portrait','url("../../assets/villa/ampliacion/pet'+i+'.webp")');b.setAttribute('aria-pressed',i===save.pet)})
   if(save.pet>=0)panel.choice('Dejar peluche',()=>{save.pet=-1;persist();panel.walk()})
  }else panel.album()
 }
 const offers=[
  [4,15.9,'Saludar al visitante',()=>{sequence='visitor';returnFrom=still();begin=t;walk.aim(4,15.9);panel.talk('Un viajero perdido','Mmm… creo que me equivoqué de videojuego',panel.walk)}],
  [11.52,16.081,'Descansar en el banco',()=>{walk.aim(12.8,19.6);panel.talk('Junto al río','El reloj del pueblo puede esperar.',panel.walk,'Seguir paseando')}]
 ]
 function greet(guest){
  return ['Hablar con '+(guest.id===3?'el comerciante':guest.name),()=>{
   greetingSound(guest.id);talking=guest;begin=t;returnFrom=still();previous=null
   greetingView=portrait(guest,p,nav,village.people)
   const q=guest.root.position
   walk.aim(q.x,q.z);panel.message('')
   panel.talk(guest.name,guest.lines[guest.line++%guest.lines.length],panel.walk,'talk','Hasta luego')
  }]
 }
 function detect(){
  const d=(x,z)=>hypot(p.x-x,p.z-z)
  if(w.inside){
   if(drink)return
   const {door}=w.inside
   if(overlook)return ['Bajar a la aldea',()=>travel(true)]
   if(sitting)return ['Levantarse',()=>sit(0)]
   if(door===cafe)for(const seat of w.inside.seats)if(d(seat.x,seat.z)<1.16)return ['Sentarse',()=>sit(seat)]
   if(door.kind==='library'){
    if(d(0,-.48)<2.09)return ['Consultar el álbum',folio.open]
    if(d(2.686,-3.227)<1.86)return ['Sentarse',()=>sit(1)]
    if(w.guests?.nearby())return greet(w.guests.merchant)
    if(!w.guests&&d(-2.686,-3.227)<1.86)return ['Saludar',()=>panel.talk('El viajero','Mmm…',panel.walk)]
   }
   if(p.z>(door.kind==='library'?4.48:2.96)&&abs(p.x)<1.86)return ['Salir a la aldea',()=>crossDoor(null)]
   if(door.kind==='shop'&&p.z<(door.variant===1?.85:.36)&&abs(p.x)<2.85)return [['Tomar chocolate','Elegir un peluche','Oficina de correos'][door.variant],serve]
   if(door.kind==='tower'&&p.z<.88&&abs(p.x)<2)return ['Subir al mirador',()=>travel(false)]
   return
  }
  const g=pending()?null:presents[save.count]
  if(g&&d(g.x,g.z)<2.225&&!offers.some(([x,z])=>d(x,z)<1.1&&d(x,z)<d(g.x,g.z)))return [save.count===6?'Hablar con Robert':'Abrir regalo',()=>{
   if(save.count!==6)return open(save.count)
   sequence='encounter';begin=t;returnFrom=still();walk.aim(g.x,g.z)
   panel.talk('Robert',greeting[0],()=>panel.talk('Robert',greeting[1],()=>open(6),'talk','Recibir el regalo'))
  }]
  const entrance=village.doors.find(a=>d(a.x,a.z)<1.76)
  if(entrance)return ['Entrar · '+(entrance===cafe?'Chocolatería':entrance.label),()=>crossDoor(entrance)]
  if(pet>0)return
  const animals=village.animals
  let selected=-1,reach=1.72
  animals.forEach(({position:a},i)=>{
   const range=d(a.x,a.z)
   if(range<reach&&!nav.blocked((p.x+a.x)/2,(p.z+a.z)/2,.025,1.35)){reach=range;selected=i}
  })
  if(selected>=0){
   const i=selected,a=animals[i],name=['la ternera','la vaca','la oveja blanca','la oveja de lana','la gallina crema','la gallina rojiza','la gallina pequeña','la ardilla','el conejo','el gato','el zorro'][i]
   return ['Acariciar '+(name.startsWith('el ')?'al '+name.slice(3):'a '+name),()=>{
    walk.reset();approach=p.clone();pet=2.82;village.pet=a;petOrigin=a.position.clone()
    const {x,z}=a.position
    const target=V((p.x+x)*.5,i<2?1.17:.94,(p.z+z)*.5)
    const axis=angleTo(p.x,p.z,x,z),distance=i<2?3.12:2.922
    const views=[1,-1].flatMap(s=>[.21,-.22,.63].map(bias=>{
     const r=axis+s*(pi/2+bias)
     const pos=V(target.x+distance*sin(r),i<2?1.62:2.084,target.z+distance*cos(r))
     let score=pos.z*.094-abs(bias)
     for(let k=1;k<=9;k++){
      const at=target.clone().lerp(pos,k/9)
      if(nav.blocked(at.x,at.z,k>6?.63:.21,at.y))score-=7
      for(const other of animals)if(other!==a&&at.distanceTo(other.position)<1.68)score-=3
     }
     return {score,pos}
    }))
    petView=shot(views.sort((a,b)=>b.score-a.score)[0].pos,target)
    walk.aim(a.position.x,a.position.z);bell(641+i*41)
    panel.message(i<2?'Suena un pequeño cencerro.':i<4?'¡Qué suave es su lana!':i<7?'Un aleteo de alegría.':'Se acerca un poquito más.',1930)
   }]
  }
  for(const [x,z,label,f] of offers)if(d(x,z)<1.807)return [label,f]
  for(const [i,g] of presents.entries())if(i<save.count&&d(g.x,g.z)<1.82)return ['Releer · '+cards[i].titulo,()=>open(i)]
  if(d(36.08,9.8)<3.89)return ['Decorar el árbol',tree.open]
  const visitor=w.guests?.nearby()
  if(visitor)return greet(visitor)
  if(save.finished&&d(36.1,14)<3.67)return ['Repetir celebración',repeat]
 }
 function interact(){
  if(!live())return
  const action=detect()
  if(action){walk.reset();action[1]()}else if(!w.inside&&guide)walk.center(guide)
 }
 function input(e){
  if(!active||e.ctrlKey||e.altKey||e.metaKey)return
  if(panel.mode==='open'&&elapsed<1.46&&e.key!=='Escape')return
  if(trip||drink&&live()&&e.code!=='KeyP')return
  if(panel.mode==='tree'){if(e.key==='Escape')tree.cancel();return}
  if(['future','album','choose','pause'].includes(panel.mode)&&e.target.matches('button')&&['Enter','Space'].includes(e.code))return
  if(panel.mode==='future'){if(!e.repeat)folio.key(e.code);return}
  if(panel.mode==='pause'&&e.target.matches('input')&&e.key!=='Escape')return
  if(['Space','Enter','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
  if(e.repeat)return
  walk.react()
  if(live()&&e.code==='KeyP'){panel.pause();return}
  if(e.key==='Escape'){
   if(live()&&w.inside){if(overlook)travel(true);else if(sitting)sit(0);else crossDoor(null)}
   else panel.escape()
   return
  }
  if(['KeyE','Enter','Space'].includes(e.code)){e.preventDefault();panel.next();return}
  if(panel.mode==='read'){if(e.key==='ArrowRight')panel.next();if(e.key==='ArrowLeft')panel.prev();return}
  if(!live())return
  if(e.code==='KeyM')panel.album()
  else if(e.code==='KeyR'&&!overlook)w.inside?walk.look(0):walk.center(guide)
  else keys.add(e.code)
 }
 window.addEventListener('keydown',input)
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{walk.reset();if(active)soundPause(true)})
 function apply(view){
  camera.position.copy(view.pos);camera.quaternion.copy(view.q)
 }
 function cinematic(g){
  const [a,b]=[g.x,g.z]
  let dst=shot(V(a+.187,g.y+1.509,b+3.269),V(a-.295,g.y+.937,b))
  if(which===0)dst=shot(V(a-.392,g.y+1.562,b+3.003),V(a-.199,g.y+.979,b))
  if(which===1)dst=shot(V(a-1.83,g.y+1.883,b-2.784),V(a+.221,g.y+1.006,b-.182))
  if(which===5)dst=shot(V(a+.647,g.y+1.587,b+2.882),V(a,g.y+.918,b))
  if(which===6)dst=shot(V(a-1.45,g.y+1.537,b+2.751),V(a-.172,g.y+.986,b))
  return mixShot(returnFrom,dst,smooth(elapsed/(prefs.reduced?.2:1.011)))
 }
 function animate(dt){
  if(panel.mode==='pause')return
  if(panel.mode==='future'){folio.update(dt,camera.aspect);return}
  t+=dt
  if(trip){ride(dt);return}
  if(passage&&!passage.loading){
   const u=(passage.elapsed+=dt)/(prefs.reduced?.18:.93)
   const door=passage.door
   if(door&&!door.model&&!passage.switched)door.hinge.rotation.y=-1.48*smooth(u*2)
   host.style.setProperty('--curtain',String(smooth(u*2.3)*smooth((1-u)*2.3)))
   if(u>=.5&&!passage.switched){
    if(door){if(door===cafe)save.cafeExit=false;village.releaseBird();indoors.enter(door);if(door===cafe)parkCup();door.hinge.rotation.y=0}
    else indoors.exit()
    passage.switched=true;near=guide=null
   }
   if(u>=1){
    passage=null;panel.walk()
    if(!door){persist();walk.center(route(p,goal()))}
    panel.message(door?(door===cafe?'Chocolatería':door.label)+'   ·   '+(door.kind==='shop'?'Acércate al mostrador   ·   ':door.kind==='tower'?'Acércate al ascensor   ·   ':'')+'Esc para salir':pending()?'Puedes volver por tu taza cuando quieras.':'De vuelta en la aldea',4300,true)
   }
  }
  const mode=panel.mode,liveNow=live(),moveDt=min(.1,dt)
  const current=sequence==='open'?presents[which]:pending()?null:presents[save.count],playing=mode==='open',fest=festivalTime>=0
  const dist=liveNow&&!sitting&&!drink?walk.movement(moveDt):0
  if(dist>.01&&walk.stepping)pet=0
  else pet=max(0,pet-dt)
  if(liveNow&&drink){
   drink=max(0,drink-dt)
   if(!drink){
    const story=pending()
    parkCup();save.chocolate=true
    if(story)save.cupAfterThird=true
    persist();panel.message(story?'Sal para seguir al avión hasta el cuarto regalo.':'Un momento para ti.',3600,true)
   }
  }
  if(pet){
   const a=petOrigin,i=village.animals.indexOf(village.pet)
   const destination=approach.clone().sub(a);destination.y=0
   if(destination.lengthSq()<.0001)destination.set(sin(walk.yaw),0,cos(walk.yaw))
   destination.setLength(i===1?1.66:i===0?1.316:i<4?1.049:i>=7?.939:.803).add(a)
   const f=smooth((2.82-pet)/.64)
   destination.lerp(approach,1-f)
   nav.move(p,destination.x-p.x,destination.z-p.z)
   walk.aim(a.x,a.z)
  }
  w.guests?.update(t,dt,talking,prefs.reduced,festivalTime,save.finished)
  if(liveNow){
   guide=w.inside?null:route(p,goal());near=detect()
   if(!w.inside&&pending()){
    const d=hypot(p.x-cafe.x,p.z-cafe.z)
    if(d>2.14){autoEnter=true;save.cafeExit=false}
    if(d<1.34&&autoEnter){crossDoor(cafe);return}
   }
   const label=near?.[0],id=label?.startsWith('Releer')?cards.find(c=>label.endsWith(c.titulo))?.id:['Abrir regalo','Hablar con Robert'].includes(label)?cards[save.count]?.id:null
   panel.prompt(label,id)
   if(walk.idle>10&&lastIdle<=10)cue('bird',.46)
   lastIdle=walk.idle
  }
  if(mode==='landing'&&t-begin>2.163)panel.talk('Para Vayholine',intro,panel.walk,'talk','Seguir el avión')
  if(playing){
   elapsed+=dt*1.84
   if(!hit&&elapsed>.876){opening(which,cards[which].apertura);hit=true;panel.message(cards[which].apertura.split('. ').at(-1),2360)}
   if(!ding&&elapsed>2.383){bell([831,662,587,884,494,746,523][which]);ding=true}
   if(elapsed>=5.302)skip()
  }
  seconds=lerp(previousTime,goalTime,smooth((t-timeChange)/1.9))
  night=clip((seconds-85800)/600)
  if(!fest){
   if(save.finished&&!w.inside)festival.fireworks(fireTime+=dt)
   village.clock(seconds%86400)
   panel.clock([Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60].map(a=>String(a).padStart(2,'0')).join(':'))
  }
  const carrying=save.pet>=0&&!pet&&!drink&&!fest&&!sequence
  carried.visible=carrying
  toys.forEach((a,j)=>{a.root.visible=j===save.pet;if(carrying&&a.root.visible)a.pose(t)})
  mug.visible=w.inside?.door===cafe
  if(save.finished&&!fest&&!w.inside){
   robert.root.position.set(35.88,ground(35.88,15.32),15.32)
   robert.root.rotation.y=pi-.23
   robert.animate(t,0,0)
  }
  if(w.inside){
   cuddle=dist>.003?0:max(0,cuddle-dt)
   const elapsed=4.4-drink
   const lift=smooth((elapsed-1.02)/.94)*smooth((drink-.81)/.89)
   if(drink){
    p.lerpVectors(approach,V(0,0,-.765),smooth(elapsed/.61))
    hero.root.rotation.y=0
    if(elapsed>=.61&&drink>.52){
     if(mug.parent!==hero.root)hero.root.attach(mug)
     mug.position.set(0,1.103+.047*smooth((elapsed-.61)/.3)+.281*lift,-.565+.099*lift)
     mug.rotation.set(.057+lift*.431,pi,0)
    }else if(mug.parent===hero.root)parkCup()
   }
   if(mug.visible)vapor.forEach((a,i)=>{
    const u=(t*.83+i/6)%1
    a.position.set(.061*sin(t+i),.146+.514*u,-u*.172);a.material.opacity=.48*(1-u)
   })
   const reach=drink?smooth(elapsed/.623)*smooth(drink/.51)*(.936+.412*lift):carrying?.741:0
   hero.animate(t,dist,dist/moveDt||0,0,reach,0,drink?'taza':carrying?'peluche':null)
   if(overlook){
    settle+=dt
    const weight=smooth(settle/.8)
    p.y=-.15*weight;seated(hero,weight);robert.animate(t,0,0);seated(robert,1)
    if(weight===1&&letter.index<0)letter.open()
   }else if(sitting)seated(hero,1)
   if(w.inside.door.kind==='library'&&Math.random()<dt*.76)cue('fire')
   const view=walk.follow(dt)
   hero.root.visible=(!view.hide||!!talking)&&!overlook
   if(overlook){
    deck.update(dt,walk.yaw,walk.pitch)
    const old=p.clone();p.copy(deck.root.position);w.update(t,dt,1,quality);p.copy(old)
    if(liveNow)letter.update(dt)
   }else{
    if(talking)apply(mixShot(returnFrom,greetingView,prefs.reduced?1:smooth((t-begin)/.72)))
    else if(previous||sitting){
     const dest=sitting?orbit():view,k=prefs.reduced?1:smooth((t-begin)/.61)
     hero.root.visible=!!sitting||!view.hide
     apply(previous?mixShot(previous,dest,k):dest);if(k===1)previous=null
    }else if(cuddle&&!prefs.reduced){
     hero.root.rotation.y=2.704*smooth((2.84-cuddle)/.72)*smooth(cuddle/.69)
     apply(mixShot(view,shot(V(p.x+.31,1.466,p.z+2.89),V(p.x,1.173,p.z)),smooth((2.84-cuddle)/.64)*smooth(cuddle/.71)))
    }else if(drink&&!prefs.reduced)apply(mixShot(view,shot(V(2.124,1.671,-1.744),V(.019,1.143,-.871)),smooth(elapsed/.736)*smooth(drink/.752)))
    else apply(view)
    w.inside.update(t,camera)
   }
   mix(90,0,mode!=='walk',-1)
   return
  }
  robert.root.visible=save.count>=6
  if(!fest){
   const hold=sequence==="encounter"?.789:carrying?.741:pet>0?smooth(pet/.68)*smooth((2.82-pet)/.647)*(.973+.056*sin(pet*9)):playing?.369:0
   const animal=pet?village.animals.indexOf(village.pet):-1
   const liftBird=animal>=4&&animal<=6?smooth((2.82-pet-.631)/.654)*smooth((pet-.518)/.623):0
   if(hero.animate(t,dist,dist/moveDt||0,walk.idle,hold,0,pet?'caricia':carrying?'peluche':null,pet?([.28,0,.68,.68,1,1,1][animal]??.83)-liftBird*.93:0)&&liveNow&&walk.stepping&&dist>.001)fx.footprint(p,t,hero.root.rotation.y)
   const r=robert.root
   if(!save.finished)r.position.set(37.743,ground(37.743,12.22),12.22)

   if(save.count===6&&(sequence==='encounter'||sequence==='open'&&which===6)){const k=sequence==="open"?smooth(elapsed/1.14):0;r.position.set(38.691+.32*k,.086,12.641-.949*k)}
   if(!save.finished)r.rotation.y=angleTo(r.position.x,r.position.z,p.x,p.z)
   if(!save.finished)robert.animate(t,0,0,0,sequence==='encounter'||(which===6&&playing&&elapsed<1.1)?.981:0)
   const view=walk.follow(dt)
   hero.root.visible=!view.hide||pet>0||!!sequence||!!talking
   if(sequence==='open'){
    apply(cinematic(presents[which]));hero.root.visible=elapsed<.47
   }else if(sequence==='encounter'){
    const k=smooth((t-begin)/.81);p.lerp(V(37.134,.091,13.07),k);hero.root.rotation.y=-1.67
    const meet=shot(V(37.281,1.562,15.976),V(37.836,1.219,12.993))
    apply(mixShot(returnFrom,meet,smooth((t-begin)/.918)))
   }else if(talking){
    apply(mixShot(returnFrom,greetingView,prefs.reduced?1:smooth((t-begin)/.72)))
   }else if(sequence==='visitor'){
    const q=shot(V(6.837,1.752,15.898),V(4.343,1.124,16.311))
    apply(mixShot(returnFrom,q,prefs.reduced?0:smooth((t-begin)/.738)))
   }else if(pet>0){
    const q=petView
    const left=pet,duration=2.82
    apply(mixShot(view,q,prefs.reduced?0:smooth((duration-left)/.64)*smooth(left/.71)))
   }else if(previous){
    const k=smooth((t-begin)/1.17)
    apply(mixShot(previous,view,k));if(k===1)previous=null
   }else apply(view)
  }else{
   festivalTime+=dt;night=1;hero.root.visible=true;seconds=festivalTime>=16?86400:86340+50*smooth(festivalTime/6)+max(0,festivalTime-6)
   apply(festival.update(festivalTime,panel))
   if(festivalTime>22.873&&mode==='final')panel.state('greeting')
   if(festivalTime>28&&mode==='greeting'){
    panel.state('end');save.finished=true;persist();goalTime=previousTime=86400
   }
  }
  for(const [i,g] of presents.entries()){
   g.base.visible=true
   g.update(t,p,save.count,which===i&&sequence==='open'?elapsed:-1,camera)
   if(sequence==='encounter'&&i===6)g.delivery()
   if(!playing)g.card.visible=false
   if(fest)g.base.visible=false
  }
  if(current)joy.position.set(current.x,current.y+1.061,current.z+.342)
  joy.intensity=sequence==="encounter"?.321:current?playing?3.1+2.27*sin(elapsed*.853):2.76+sin(t*3)*.397:0
  scene.userData.holdSnow=playing&&which===3&&elapsed>1.53&&elapsed<3.72
  if(mode==='tree'){
   hero.root.visible=robert.root.visible=false
   apply(shot(V(36.08,3.24,19.54),V(38.74,3.52,9.8)))
  }
  locals(t,p,festivalTime,pet/2.82,save.pet,walk.idle,camera,sequence==='open'||sequence==='encounter'?current:null)
  fx.update(p,t,dt,(!talking&&!pet&&!drink&&(liveNow||mode==='landing'||(mode==='talk'&&!save.count)))?(guide||current):null,mode==='landing'?t-begin:-1,walk.idle,hero.root,drink)
  w.update(t,dt,night,quality)
  mix(abs(p.z-stream(p.x)),clip((p.z-stream(p.x))*.142,-.85,.85),['read','flip','card','talk'].includes(mode),festivalTime)
 }
 function tick(now){
  if(!active||lost||document.hidden)return
  const dt=dirty||t<.09?.016:min(.14,(now-last)/1000);last=now;dirty=false
  animate(dt)
  if(panel.mode==='pause'){frame=requestAnimationFrame(tick);return}
  const reading=panel.mode==='future'
  if(reading!==w.reading){w.reading=reading;w.resize(reading?2:quality)}
  if(reading)folio.render()
  else renderer.render(w.inside&&!overlook?w.inside.scene:scene,camera)
  if(t>.55&&!reading&&!w.inside){
   qualityTime+=dt;frames++;metrics.push(dt*1000);if(metrics.length>240)metrics.shift()
   if(qualityTime>(quality===2?1.4:3)){
    // Ignorar picos aislados antes de reducir la resolución de la partida.
    if(quality>0&&qualityTime/frames>.027&&metrics.slice(-frames).filter(ms=>ms>27).length>frames*.4){
     quality--;w.resize(quality)
    }
    frames=qualityTime=0
   }
  }
  frame=requestAnimationFrame(tick)
 }
 function restart(){
  cancelAnimationFrame(frame);walk.reset();if(!active)return
  dirty=true
  soundPause(document.hidden||lost||panel.mode==='pause')
  if(!document.hidden&&!lost){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 addEventListener('resize',()=>w.resize(w.reading?2:quality))
 document.addEventListener('visibilitychange',restart)
 window.addEventListener('pageshow',restart)
 window.addEventListener('focus',restart)
 document.addEventListener('resume',restart)
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;restart();panel.message('Recuperando la imagen…',5000,true)})
 renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;restart()})
 return {
  show(){
   host.hidden=false;active=true;begin=t
   if(save.count===7&&!save.finished){
    robert.root.position.set(p.x+.942,p.y,p.z-.254)
    apply(shot(V(p.x-.44,p.y+2.03,p.z+4.857),V(p.x,p.y+1.14,p.z)))
    repeat()
   }
   else if(!save.count&&t===0)panel.state('landing')
   else panel.walk()
   guide=route(p,goal());restart()
  },
  hide(){restore();deck.root.visible=false;sitting=trip=null;indoors.exit();w.overlook=overlook=false;drink=pet=0;panel.state('off');host.hidden=true;active=false;cancelAnimationFrame(frame);walk.reset()},
  snapshot(){return {active,t,sky:letter.index,skyPaused:letter.paused,chocolate:!!save.chocolate,cupAfterThird:!!save.cupAfterThird,pending:pending(),following:null,robert:robert.root.visible&&robert.root.parent===(w.inside?.scene||scene)?robert.root.position.toArray():null,animal:pet?village.animals.indexOf(village.pet):-1,seated:!!sitting,room:w.inside?.door.label,overlook,carrying:carried.visible,fireTime,drink,mode:panel.mode,player:p.toArray(),yaw:walk.yaw,pan:walk.pan,idle:walk.idle,camera:camera.position.toArray(),guide:guide&&[guide.x,guide.z],goal:pending()?[cafe.x,0,cafe.z]:presents[save.count]?.base.position.toArray(),interaction:near?.[0],count:save.count,pet:save.pet,seconds,festivalTime,elapsed,quality,metrics:metrics.slice(-90),onBridge:onBridge(p.x,p.z),info:{...renderer.info.render},audio:audioState()}}
 }
}
