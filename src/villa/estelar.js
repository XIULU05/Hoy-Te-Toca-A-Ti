import {T,V,group,smooth,sin,pi,tau,canvasTexture} from './arte.js'
import {cielo} from './contenido.js'
import alas from './alas.js'
import {prefs} from './audio.js'

function constellation(model,index,map,dotted=false){
 const points=[],links=[],coords=[],scale=[],order=[]
 function point(x,y,r,join=false){points.push({x,y,r,join})}
 if(index===2){
  for(let i=0;i<=118;i++){
   const u=tau*i/118
   point(120*sin(u),56*sin(2*u),i%5?1:2.1,i>0)
  }
 }else if(model==='USAF')alas.forEach(([x,y],i)=>point(x,y,.23+.26*(i%11)/10))
 else for(const data of model.split('M').slice(1)){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d','M'+data)
  const n=Math.ceil(path.getTotalLength()/(dotted?21:5.5)),step=path.getTotalLength()/n
  for(let i=0;i<=n;i++){
   const v=path.getPointAtLength(step*i)
   point(v.x,v.y,dotted?1:i%5?.97:2.2,i>0&&!dotted)
  }
 }
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y)
 const left=Math.min(...xs),bottom=Math.max(...ys),width=Math.max(...xs)-left,height=bottom-Math.min(...ys)
 points.forEach(({x,y,r,join},i)=>{
  const u=x-left-width/2,v=bottom-y-height/2
  if(join)links.push(...coords.slice(-3),u,v,0)
  coords.push(u,v,0);scale.push(r);order.push(i/points.length)
 })
 const g=new T.BufferGeometry()
 for(const [k,a,n] of [['position',coords,3],['magnitude',scale,1],['delay',order,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
 const m=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{gain:{value:0},t:{value:0},h:{value:0},spark:{value:map},tone:{value:new T.Color(index===4?0xa9dfff:0xffbe72)}},
  vertexShader:`attribute float magnitude,delay;
  uniform float gain,t,h;varying float alpha;
  void main(){
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   float a=smoothstep(0.,.12,gain-.88*delay);
   alpha=a*(.87+.13*sin(delay*137.+t*2.8));
   gl_PointSize=max(2.,magnitude*h*(.004+.014*a));
  }`,
  fragmentShader:`uniform sampler2D spark;uniform vec3 tone;varying float alpha;
   void main(){vec4 s=texture2D(spark,gl_PointCoord);gl_FragColor=vec4(mix(tone,vec3(1.),s.r),alpha*s.a);}`
 })
 const stars=new T.Points(g,m)
 const line=new T.BufferGeometry()
 line.setAttribute('position',new T.Float32BufferAttribute(links,3))
 const net=new T.LineSegments(line,new T.LineBasicMaterial({color:0xffcf90,transparent:true,opacity:.46,depthWrite:false,fog:false}))
 if(links.length)stars.add(net)
 stars.position.y=.201
 return {stars,width,height,update(t,gain,h){
  m.uniforms.gain.value=gain;m.uniforms.t.value=t;m.uniforms.h.value=h
  line.setDrawRange(0,2*Math.max(0,Math.floor((links.length/6)*(gain-.06)/.94)))
 }}
}

// Coordenadas relativas a la altura del encuadre inicial, fijas en el mundo.
export function skyLetter(root,{renderer,camera}){
 const pivot=group(root,0,1.56,-.89),stage=group(pivot,0,0,-34)
 pivot.rotation.set(.17,pi,0,'YXZ')
 stage.scale.setScalar(68*Math.tan(camera.fov*pi/360))
 const finale=group(stage),hearts=[],flares=[]
 finale.visible=false
 function ornaments(){
  if(hearts.length)return
  for(const side of [-1,1]){
   const heart=constellation(cielo[9][2],9,spark,true)
   heart.stars.scale.setScalar(.078/heart.width)
   finale.add(heart.stars);hearts.push(heart)
   const g=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(32*4*3),3)
   g.setAttribute('position',positions)
   const burst=new T.Points(g,new T.PointsMaterial({map:spark,color:side<0?0xffbc7a:0xffc2df,
    transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}))
   burst.frustumCulled=false;finale.add(burst);flares.push(burst)
  }
 }
 function finish(age){
  finale.visible=index===10
  if(!finale.visible)return
  const still=prefs.reduced
  hearts.forEach((heart,i)=>{
   heart.update(still?0:age,still?1:smooth((age-1.55-i*.25)/1.2),renderer.domElement.height*.46)
   const burst=flares[i],u=(age-3.32-i*1.28)/1.83
   burst.visible=!still&&u>0&&u<1
   if(!burst.visible)return
   const pos=burst.geometry.attributes.position
   for(let j=0;j<pos.count;j++){
    const ray=j%32,a=ray*tau/32,k=Math.max(0,u-Math.floor(j/32)*.032)
    const radius=(1-Math.exp(-4*k))*(.074+.027*sin(ray*12.1))
    pos.setXYZ(j,Math.cos(a)*radius,sin(a)*radius-.048*k*k,0)
   }
   pos.needsUpdate=true;burst.material.size=.84*(1-u*.69)
   burst.material.opacity=.89*(1-smooth((u-.21)/.79))
  })
 }
 const forms=[],parts=[],bounds=[],v=V(),unit=new T.PlaneGeometry()
 let index=-1,age=0,paused=false,limit=0,aspect=0,mark=0,done=false,spark
 function clear(){
  for(const part of parts){stage.remove(part);part.material.map.dispose();part.material.dispose()}
  parts.length=0;finale.visible=false
  if(forms[index])stage.remove(forms[index].stars)
 }
 function layout(){
  clear()
  aspect=camera.aspect
  const [original,token,model]=cielo[index]
  const sentence=index===10?'Feliz 2027, mi amada emperatriz':original
  const form=forms[index]??=constellation(model,index,spark)
  const scale=Math.min(.257/form.height,.534*aspect/form.width)
  form.stars.scale.setScalar(scale);stage.add(form.stars)
  bounds.length=0
  for(const x of [-1,1])for(const y of [-1,1])bounds.push(V(x*form.width*scale/2,.201+y*form.height*scale/2,0))
  const ctx=document.createElement('canvas').getContext('2d')
  const size=index===10?.047:Math.min(.038,Math.max(.029,15/innerHeight)),density=56/size
  ctx.font='italic 56px Carta, Georgia, serif'
  const measure=text=>ctx.measureText(text).width
  const max=Math.min(1.35,aspect*.78)*density,words=sentence.split(' '),rows=[]
  let start=0
  if(index===10){
   ornaments()
   if(measure(sentence)>max){
    rows.push(words.slice(0,2),words.slice(2));start=words.length
   }
   for(let j=0;j<2;j++){
    const k=j?1:-1
    hearts[j].stars.position.set(k*(.5*measure(sentence)/density+.07),-.053,0)
    if(rows.length)hearts[j].stars.position.x=k*Math.min(.42*aspect,.32)
    flares[j].position.set(k*Math.min(aspect*.29,.478),j?.18:.248,0)
   }
  }
  while(start<words.length){
   let end=start+1
   while(end<words.length&&measure(words.slice(start,end+1).join(' '))<max){
    end++
   }
   if(end<words.length){
    // Equilibrar las líneas y favorecer las pausas de la frase.
    const target=measure(words.slice(start).join(' ')),lines=Math.ceil(target/max)
    let best=Infinity
    for(let k=end;k>start;k--){
     if(measure(words.slice(k).join(' '))>(lines-1)*max)break
     const score=Math.abs(measure(words.slice(start,k).join(' '))-target/lines)-(/[,.…]$/.test(words[k-1])?max*.18:0)
     if(score<best){best=score;end=k}
    }
   }
   rows.push(words.slice(start,end));start=end
  }
  let count=0
  mark=.24+Math.floor((sentence.split(token)[0].trim().split(/\s+/).length)/3)*.36
  rows.forEach((row,i)=>{
   const width=measure(row.join(' '))
   let x=-width/2
   const y=-.053+(rows.length/2-.5-i)*size*1.28
   for(const side of [-1,1])bounds.push(V(side*width/(2*density),y,0))
   for(let j=0;j<row.length;j+=3){
    const phrase=row.slice(j,j+3).join(' '),dx=measure(phrase)
    const map=canvasTexture(Math.ceil(dx)+64,128,c=>{
     c.font=ctx.font;c.textBaseline='middle';c.fillStyle='#fff6cf'
     c.shadowColor='#180d3e';c.shadowBlur=8;c.fillText(phrase,32,64)
     c.shadowColor='#ffae47'
     for(const blur of [24,5,0]){c.shadowBlur=blur;c.fillText(phrase,32,64)}
    })
    const part=new T.Mesh(unit,new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false,opacity:0}))
    part.position.set((x+dx/2)/density,y,0);part.scale.set(map.image.width/density,128/density,1)
    part.userData.start=.24+Math.floor(count/3)*.36
    part.renderOrder=6;stage.add(part);parts.push(part)
    x+=dx+measure(' ');count+=Math.min(3,row.length-j)
   }
  })
  // El saludo ampliado cabe en el tiempo que ya tenía el remate original.
  limit=Math.max(parts.at(-1).userData.start+.53,mark+2.1)+Math.max(6,2+.42*original.split(" ").length)
 }
 function next(){
  clear();index++;age=0;layout()
 }
 function open(){
  if(!spark)spark=canvasTexture(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'#fff');g.addColorStop(.16,'#ffecdf');g.addColorStop(.31,'#eb8f5277');g.addColorStop(1,'#40100000')
   c.fillStyle=g;c.fillRect(0,0,64,64);c.fillStyle='#fff9de'
   c.fillRect(31,5,2,54);c.fillRect(10,31,44,2)
  })

  paused=done=false;index=-1;next()
 }
 function update(dt){
  if(index<0)return
  if(done&&aspect===camera.aspect)return
  if(aspect!==camera.aspect)layout()
  camera.updateMatrixWorld();stage.updateWorldMatrix(true,false)
  paused=bounds.some(b=>{
   v.copy(b).applyMatrix4(stage.matrixWorld).project(camera)
   return v.z>1||v.z< -1||Math.abs(v.x)>.993||Math.abs(v.y)>.99
  })
  if(!paused&&!done)age+=dt
  if(age>=limit&&index<cielo.length-1)next()
  for(const part of parts)part.material.opacity=smooth((age-part.userData.start)/.51)
  finish(age)
  forms[index].update(prefs.reduced?0:age,Math.min(1,Math.max(0,(age-mark)/2.1)),renderer.domElement.height)
  if(!done&&age>=limit&&index===cielo.length-1){done=true}
 }
 function close(){clear();index=-1;paused=done=false}
 return {open,update,close,get index(){return index},get paused(){return paused},get age(){return age},get done(){return done},get limit(){return limit}}
}
