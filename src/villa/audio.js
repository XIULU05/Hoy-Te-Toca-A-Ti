let ctx,master,music,fx,amb,pan,loop,noise,active=false
export const prefs={sensitivity:1,music:.61,fx:.74,mute:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,captions:true}
try{Object.assign(prefs,JSON.parse(localStorage.getItem('vay.options.27')||'{}'))}catch{}
function set(node,v,t=.11){node.setTargetAtTime(v,ctx.currentTime,t)}
export function adjust(){
 try{localStorage.setItem('vay.options.27',JSON.stringify(prefs))}catch{}
 if(!ctx)return
 set(master.gain,active&&!prefs.mute?.76:0);set(fx.gain,prefs.fx);levels()
 if(prefs.mute)stopVoice()
}
export function soundStart(){
 if(!window.AudioContext)return
 active=true
 if(ctx){ctx.resume();adjust();return}
 ctx=new AudioContext()
 master=ctx.createGain();master.gain.value=0
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.ratio.value=6
 master.connect(limiter).connect(ctx.destination);fx=ctx.createGain();fx.connect(master)
 music=ctx.createGain();music.gain.value=prefs.music;music.connect(master)
 pan=ctx.createStereoPanner();pan.connect(fx);amb=ctx.createGain();amb.gain.value=0;amb.connect(pan)
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 adjust()
 for(const file of ['valle','agua'])fetch('./assets/villa/'+file+'.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
  const a=ctx.createBufferSource();a.buffer=buffer;a.loop=true;a.connect(file==='valle'?music:amb);a.start()
  if(file==='valle')loop=a
 }).catch(e=>console.warn('Audio',file,e))
}
export function soundStop(){stopSteps();stopVoice();sceneMusic(null);active=false;adjust()}
export function soundPause(paused){
 if(!ctx)return
 suspended=paused
 if(paused){stopSteps();stopVoice();current?.element.pause();ctx.suspend()}
 else{
  ctx.resume()
  if(current?.element.paused)play(current)
 }
}
export function mix(distance,balance,reading,final){
 if(!ctx)return
 set(amb.gain,distance>=80?0:3+29*Math.exp(-distance*.233));set(pan.pan,balance)
 const target=reading?.36:final>10?1.21:.86
 if(target!==ambientLevel){ambientLevel=target;levels()}
}
export function crescendo(){
 if(!ctx||!loop)return
 const a=ctx.createBufferSource(),g=ctx.createGain(),now=ctx.currentTime
 a.buffer=loop.buffer;a.loop=true;g.gain.value=0;a.connect(g).connect(music);a.start(now,14)
 const fade=ctx.createGain();loop.disconnect();loop.connect(fade).connect(music)
 fade.gain.setValueAtTime(1,now);g.gain.setValueAtTime(0,now)
 fade.gain.linearRampToValueAtTime(0,now+2);g.gain.linearRampToValueAtTime(1,now+2)
 loop.stop(now+2);loop=a
}
function note(hz,duration,volume,delay=0,side=0,end=hz,air=false){
 if(!ctx||!active)return
 const t=ctx.currentTime+delay,a=air?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),pos=ctx.createStereoPanner()
 pos.pan.value=side
 if(air){
  a.buffer=noise
  const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.73;a.connect(filter).connect(g)
 }else{
  a.frequency.setValueAtTime(hz,t);a.frequency.exponentialRampToValueAtTime(end,t+duration);a.connect(g)
 }
 g.connect(pos).connect(fx)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 a.start(t);a.stop(t+duration+.02);return a
}
const rustle=(hz,d,v,delay=0,side=0)=>note(hz,d,v,delay,side,hz,true)
let foot=null,footAt=-1
export function stopSteps(){
 if(foot){foot.stop();foot=null}
}
export function step(wood,side){
 if(voice||!active||!ctx||ctx.state!=='running'||document.hidden||!document.hasFocus()||ctx.currentTime-footAt<.118)return
 stopSteps()
 footAt=ctx.currentTime
 foot=rustle((wood?473:1830)*(.89+.22*Math.random()),wood?.145:.18,wood?.196:.158,0,side)
 const source=foot
 source.onended=()=>{if(source===foot)foot=null}
}
export function bell(hz=585,delay=0,v=.097,side=0){
 for(const [i,f] of [1,2.016,2.61,4.17].entries())note(hz*f,1.5-i*.229,v/(1+i),delay,side)
}
export function cue(name,side=0){
 if(name==='door'){rustle(390,.51,.155);note(173,.33,.052,0,side,89);note(91,.19,.17,.36,side,43)}
 if(name==='lift'){note(92,3.9,.102,0,0,132);rustle(490,3.84,.132);for(let j=0;j<16;j++)rustle(j%2?651:882,.16,.057,.24*j)}
 if(name==='fire')rustle(1720+Math.random()*1400,.093,.023)
 if(name==='page')rustle(1812,.41,.143,0,side)
 if(name==='tick')note(921,.113,.105)
 if(name==='midnight')for(let i=0;i<4;i++)bell(247,i*1.28,.239,i%2?.37:-.37)
 if(name==='cup'){bell(982);rustle(2300,.717,.128,.57)}
 if(name==='bird'){note(1683,.176,.066,0,side,2500);note(2300,.23,.041,.191,side,1460)}
 if(name==='boom'){rustle(142,.996,.677,0,side);rustle(244,.971,.226,.327,-side);note(79,.957,.295,0,side,31)}
 if(name==='crowd')for(let j=0;j<7;j++)note(280+Math.random()*153,.36,.022,.081*j,Math.random()-.5,430+Math.random()*264)
}
export function opening(i,description){
 const sound=description.split('. ').at(-1)
 rustle([2212,674,2750,711,1689,3142,1126][i],.591,.143)
 if(sound.includes('trinos')){cue('bird',-.61);note(2420,.261,.074,.452,.62,1480)}
 else if(i===4)rustle(883,1.49,.171,.1)
 else if(i===1){note(212,.421,.071,0,0,478);for(let j=0;j<5;j++)bell(392*2**(j/5),.1*j,.034)}
 else if(i===3){for(let j=0;j<5;j++)note(630,.074,.066,j*.087);bell(880,.52)}
 else if(i===2){cue('cup');bell(1318,.763,.046)}
 else if(i===6){bell(645);note(330,1.79,.11,.773);note(660,1.27,.041,.773)}
 else {bell(1065,.189);rustle(3118,.438,.116,.653)}
}

// La pista ambiental sigue avanzando. Solo cede cuando el reproductor ya está sonando.
let current=null,ambientLevel=.86,suspended=false,voice=null,lastVoice=-Infinity
const folder='./assets/villa/cierre/',clips=['saludo.mp3','creeper.mp3','enderman.wav','saludo.mp3']
const samples=new Map()
function fade(param,value,seconds=.95){
 const now=ctx.currentTime
 param.cancelScheduledValues(now)
 param.setValueAtTime(param.value,now)
 param.linearRampToValueAtTime(value,now+seconds)
}
function levels(){
 if(!ctx)return
 const playing=current?.ready
 fade(music.gain,playing?0:prefs.music*ambientLevel)
 if(current)fade(current.gain.gain,playing?prefs.music*(current.name==='libro'?.34:.47):0)
}
function play(track){
 if(suspended||track!==current)return
 try{track.element.play()?.catch(()=>{if(track===current&&!suspended)sceneMusic(null)})}
 catch{sceneMusic(null)}
}
let fading=null
function release(track){
 clearTimeout(track.timer)
 track.element.onplaying=track.element.onerror=track.element.onwaiting=null
 track.element.pause();track.element.removeAttribute('src');track.element.load()
 track.source.disconnect();track.gain.disconnect()
 if(fading===track)fading=null
}
export function sceneMusic(name){
 if(!ctx||(current?.name??null)===name)return
 if(fading)release(fading)
 const old=current
 current=null
 if(old){
  if(old.ready&&!old.element.paused){
   fading=old
   fade(old.gain.gain,0)
   old.timer=setTimeout(()=>release(old),1050)
  }else release(old)
 }
 if(!name){levels();return}
 try{
  const element=new Audio(),gain=ctx.createGain()
  gain.gain.value=0;gain.connect(master)
  const source=ctx.createMediaElementSource(element);source.connect(gain)
  const track=current={element,gain,source,name,ready:false}
  element.loop=true;element.preload='none'
  element.onplaying=()=>{if(track===current){track.ready=true;levels()}}
  element.onwaiting=()=>{if(track===current){track.ready=false;levels()}}
  element.onerror=()=>{if(track===current)sceneMusic(null)}
  element.src=folder+name+'.mp3'
  play(track)
 }catch{current=null;levels()}
}
export const december=on=>sceneMusic(on?'libro':null)

function stopVoice(){
 const old=voice;voice=null
 if(old?.source){old.source.stop();old.source.disconnect();old.gain.disconnect()}
}
export function closeGreeting(){stopVoice()}
export async function greetingSound(id){
 if(!ctx||!active||prefs.mute||suspended||!prefs.fx||voice||ctx.currentTime-lastVoice<1.5)return
 const name=clips[id]
 if(!name)return
 stopSteps()
 lastVoice=ctx.currentTime
 const request=voice={}
 try{
  if(!samples.has(name))samples.set(name,fetch(folder+name).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)))
  const buffer=await samples.get(name)
  if(voice!==request)return
  const source=request.source=ctx.createBufferSource(),gain=request.gain=ctx.createGain()
  gain.gain.value=.41;source.buffer=buffer;source.connect(gain).connect(fx)
  source.onended=()=>{if(voice===request)voice=null;source.disconnect();gain.disconnect()}
  source.start()
 }catch{samples.delete(name);if(voice===request)voice=null}
}
export function audioState(){return {context:ctx?.state,music:!!loop,album:current?.name==='libro',muted:prefs.mute,track:current?.ready?current.name:'aldea',position:current?.element.currentTime,voice:!!voice}}
