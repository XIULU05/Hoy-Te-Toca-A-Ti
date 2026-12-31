import {emblem} from './motivos.js'
import {T,V,M,pi,tau,sin,cos,hypot,abs,min,max,clip,smooth,rand,lerp,mesh,group,egg,box,rod,curve,cyl,star,pool,halo,light,wood,dark,glass,ivory,gold,snow,red,bake,lit,mist,giftMap} from './arte.js'
import {ground} from './valle.js'

const cream=0xffe5be,brown=0x4d2c29,pink=0xf78889,ink=0x230f23
const furs=[0xffdbaf,0x7946a4,0xca202d,0xffdeb8,0xc87a35,0x95b956,0xfff0d5,0x99512c]
const paper=[0xe52628,0x2e59c0,0x814131,0x7349af,0x175a42,0xe4526e,0xffeed4]
const trims=[gold,0xd2d5ff,0xffcb77,gold,0xf8c652,0xffd2a5,gold]
function bow(p,x,y,z,c){
 const a=group(p,x,y,z)
 for(const s of [-1,1]){
  const loop=mesh(a,new T.TorusGeometry(.138,.035,8,24),c,s*.146,.068,0)
  loop.scale.set(1.16,.67,1.43);loop.rotation.z=s*.52
  box(a,c,s*.086,-.089,.082,.076,.223,.025,.01).rotation.z=s*.49
 }
 egg(a,c,0,0,.044,.074,.074,.067)
 return bake(a)
}
export function plush(parent,i){
 const root=group(parent),body=group(root),c=furs[i],ears=[],feet=[],isCow=i===6,bird=i===5
 const head=group(root,0,.689,.104),tail=group(root,0,.33,-.182)
 const r=.315
 egg(body,c,0,.335,0,r,.338,.284,18)
 egg(body,isCow?0x38212a:bird?cream:i===1?0x9c5dbf:0xf8bb93,0,.343,.175,.211,.259,.127)
 egg(head,c,0,0,0,r*1.12,r,r*.92,24)
 if(i===0){
  for(let j=0;j<25;j++){
   const a=j*2.4
   egg(head,j%2?cream:c,.273*sin(a),.124+.078*sin(j),.223*cos(a),.073,.149,.078).rotation.z=.37*cos(j)
  }
  for(let j=0;j<7;j++)egg(tail,cream,.03*sin(j),.053*j,-.046*j,.104,.119,.078).rotation.x=-.59
 }else if(i===1){
  for(let j=0;j<8;j++){
   const a=j*tau/8
   curve(head,cream,[[0,.324,0],[.19*sin(a),.271,.19*cos(a)],[.29*sin(a),.167,.241*cos(a)]],.008,7)
   curve(body,c,[[0,.331,0],[.413*sin(a),.491,.304*cos(a)],[.582*sin(a),.29,.455*cos(a)],[.593*sin(a),.14,.487*cos(a)]],.067)
  }
 }else if(isCow){
  egg(head,0x322029,-.137,.064,.195,.173,.196,.094)
  egg(head,0x301923,.023,.262,.048,.155,.082,.173)
  egg(body,0x301923,.206,.347,.074,.118,.187,.154)
  for(let s of [-1,1])curve(head,0xf5c27f,[[.17*s,.18,0],[.239*s,.27,0],[.224*s,.388,0]],.057)
  cyl(body,gold,0,.416,.323,.048,.09,.127);egg(body,brown,0,.348,.32,.036)
 }else if(bird){
  egg(head,0xf98267,0,.009,.161,.312,.291,.196,20)
  cyl(head,0xffac42,0,-.065,.379,.001,.091,.161).rotation.x=pi/2
  egg(tail,c,0,-.04,-.167,.126,.074,.288)
 }else if(i===7){
  curve(tail,c,[[0,0,0],[.41,.02,-.22],[.5,.403,-.4],[.44,.732,-.48],[.284,.59,-.486]],.149,22)
 }else egg(tail,cream,0,0,-.115,.129)
 for(let s of [-1,1]){
  const e=group(head,s*r*.84,i===3?.177:i===0?.126:.211,0);ears.push(e)
  if(i!==1&&!bird){
   let long=i===3||i===0,y=long?-.142:0,h=i===3?.352:long?.239:.13
   if(isCow)e.position.set(s*.35,.108,0)
   egg(e,isCow?ink:c,s*.05,y,0,.144,h,.096,16)
   egg(e,i===3?0xb677ae:isCow?pink:0xd4916a,s*.055,y,.042,.096,h*.79,.061)
   bake(e)
  }
  let x=s*.134,z=bird?.317:.262
  egg(head,ink,x,.011,z,.052,.068,.042,14)
  egg(head,ivory,x-.012,.033,z+.035,.015)
  egg(head,pink,s*.209,-.053,z-.041,.052,.023,.023,10)
  if(i!==1){
   const paw=group(root,s*.276,.398,.061);feet.push(paw)
   egg(paw,c,0,0,.105,.108,.116,.202)
   if(bird)for(let j=0;j<3;j++)egg(paw,0x669246,.04*s,.04*j-.1,.023*j,.071,.061,.167)
   else if(isCow)egg(paw,ink,0,0,.245,.105,.11,.084)
   egg(body,isCow?ink:bird?gold:c,s*.171,.119,.19,.139,.123,.169)
   egg(body,i===3?0xc174b8:cream,s*.171,.105,.312,.081,.082,.046)
   bake(paw)
  }
 }
 if(!bird){
  if(isCow){
   egg(head,0xffad98,0,-.101,.259,.204,.13,.121,20)
   for(let s of [-1,1])egg(head,0xb45558,s*.065,-.079,.368,.021,.031,.015)
  }else{
   if(i!==1){
    egg(head,cream,0,-.083,.251,.144,.104,.082)
    egg(head,i===3?pink:brown,0,-.057,.332,.053,.034,.031)
   }
   curve(head,brown,[[-.06,-.108,.331],[0,-.136,.337],[.06,-.108,.331]],.009,8)
  }
  const scarf=[red,cream,0xae162a,0xb264aa,0x285537,red,red,0x92452d][i]
  for(let j=0;j<2;j++)egg(body,scarf,0,.494-j*.052,.02,.32,.073,.316)
  if(i===3||isCow)bow(root,0,.463,.372,scarf).scale.setScalar(.56)
  if(i===1)star(body,gold,0,.404,.328,.078)
 }
 bake(head);bake(body);bake(tail)
 const shadow=pool(root,0,.059,0,1.24,.977)
 function pose(t,u=0,near=0){
  const act=sin(clip(u)*pi),lift=smooth(u*2.4)
  body.scale.y=1+.032*sin(t*3)
  head.position.y=.688+.021*sin(t*3)+near*.052
  head.rotation.set(-near*.104+act*(i===4?-.57:isCow?.74:.373),.171*sin(t*1.998),.077*sin(t*2.704)+near*.126)
  head.scale.y=1+(i===4?.143*act:0)
  ears.forEach((e,j)=>e.rotation.z=(j?1:-1)*(i===3?.392+act*.883:i===0?.28:isCow?.92:.04+.08*sin(t*3)))
  feet.forEach((a,j)=>a.rotation.x=-.429*near-.544*act+.187*sin(t*3.1+j))
  tail.rotation.z=sin(t*(near?14:5))*(i===0?.81:.226)
  shadow.material.opacity=.79-.42*lift
 }
 return {root,pose,head,feet}
}

export function paperPlane(parent){
 const plane=group(parent)
 for(let s of [-1,1]){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.349,.247*s,.071,.19,.023*s,0,.13,0,0,-.349,.023*s,0,.13,0,-.121,.15],3))
  mesh(plane,geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:s<0?0xffbc32:0xffef88}))
 }
 halo(plane,0,0,0,1.134,0xffa132,.66)
 return plane
}
function gift(scene,i,tex){
 const [x,z]=giftMap[i],y=i===4?.55:ground(x,z)
 const base=group(scene,x,y+.024,z),boxRoot=group(base),staticPart=group(boxRoot),panels=[]
 const c=paper[i],trim=trims[i],lid=group(boxRoot,0,.648,-.412),pets=[plush(base,i)]
 if(i===5)pets.push(plush(base,i))
 if(i===1)base.rotation.y=-2.53
 if(i===6)base.rotation.y=-.46
 const top=group(lid,0,.074,.412),flaps=[],motif=emblem(base,i)
 if(i===2){
  const profile=[[0,.011],[.416,.011],[.434,.063],[.434,.617],[.41,.656],[.376,.656],[.376,.062],[0,.062]]
  mesh(staticPart,new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),36),c)
  cyl(top,cream,0,0,0,.459,.461,.16,36)
  cyl(staticPart,trim,0,.31,0,.441,.44,.084,32)
  for(let j=0;j<20;j++){
   const a=tau*j/20
   egg(top,cream,.41*sin(a),-.067,.41*cos(a),.084,.075,.068)
  }
  bow(boxRoot,.07,.312,.453,trim).scale.setScalar(.655)
 }else{
  const n=i===6?6:4,w=i===6?.492:.857
  cyl(staticPart,c,0,.049,0,i===6?.491:.601,i===6?.475:.601,.092,n).rotation.y=pi/n
  for(let j=0;j<n;j++){
   const side=group(boxRoot);side.rotation.y=j*tau/n
   const panel=group(side,0,.061,.413);panels.push(panel)
   if(i===6){
    const g=new T.PlaneGeometry(1,1,12,14),v=g.attributes.position
    for(let k=0;k<v.count;k++){
     const f=v.getY(k)+.5,u=v.getX(k)
     v.setXYZ(k,u*w*(1-.899*smooth((f-.61)/.39)),f*.828,.088*sin(pi*f)-.103*f*f)
    }
    g.computeVertexNormals()
    const petal=mesh(panel,g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.51}))
    for(let s of [-1,1])curve(panel,trim,[[s*w/2,0,0],[s*w/2,.391,.069],[s*.231,.557,.027],[s*.115,.738,-.052],[0,.832,-.103]],.017)
    star(panel,trim,0,.314,.082,.091)
   }else{
    box(panel,c,0,.311,0,w,.617,.057,.019)
    if(i<2)box(panel,trim,0,.308,.036,.133,.608,.02,.006)
    else{
     star(panel,trim,0,.316,.046,.123)
     for(let s of [-1,1]){
      rod(panel,trim,[s*.39,0,.033],[s*.39,.612,.033],.013)
      rod(panel,trim,[-.409,.305+s*.286,.033],[.409,.305+s*.286,.033],.013)
     }
    }
    if(i===1)for(let s of [-1,1])curve(panel,trim,[[0,.044,.047],[s*.163,.38,.047],[s*.413,.494,.047]],.014)
   }
   bake(panel)
  }
  if(i===6){
   cyl(top,c,0,.199,0,.385,.432,.126,6)
   cyl(top,gold,0,.156,0,.437,.437,.038,6)
   star(top,gold,0,.173,.413,.127)
  }else if(i===0){
   for(const s of [-1,1]){
    const flap=group(top,.46*s,0,0);flaps.push(flap)
    box(flap,c,-s*.23,0,0,.464,.161,.931,.031)
    box(flap,trim,-s*.23,0,0,.472,.177,.142)
    box(flap,trim,-s*.422,0,0,.073,.177,.938)
   }
  }else if(i<4){
   box(top,c,0,0,0,.944,.171,.949,.038)
   for(let j=0;j<2;j++)box(top,trim,0,0,0,j?.953:.149,.18,j?.149:.951,.012)
   if(i===3){
    for(let s of [-1,1])cyl(staticPart,gold,.272*s,.675,-.442,.057,.057,.19).rotation.z=pi/2
   }
  }else{
   egg(staticPart,i===4?cream:0xffbbad,0,.213,0,.451,.204,.415)
   for(let s of [-1,1]){
    const wing=group(boxRoot,s*.434,.659,0);panels.push(wing)
    box(wing,c,-s*.213,.054,0,.454,.149,.923,.046)
    box(wing,trim,-s*.213,.132,0,.451,.027,.11,.01)
    if(i===5)egg(wing,c,-s*.223,.106,0,.227,.191,.409)
    bake(wing)
   }
  }
 }
 bake(staticPart);if(flaps.length)flaps.forEach(a=>bake(a));else bake(top)
 const knot=bow(boxRoot,0,i===6?.997:i===5?.995:.837,0,i===2?brown:trim)
 const marker=star(base,light,0,1.471,0,.099)
 halo(marker,0,0,0,.869)
 pool(base,0,.031,0,2.1,1.66,0x592037)
 const glow=halo(base,0,.838,.11,2.048,0xff9d26)
 const card=mesh(base,new T.PlaneGeometry(.62,.915),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 const comet=paperPlane(base)
 const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(140*3),3)),new T.PointsMaterial({size:.089,map:mist,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:[0xffcb45,0xacefff,0xffcd86,0xe8bbff,0xffebba,0xff759e,0xffd748][i]}))
 sparks.frustumCulled=false;base.add(sparks)
 const magic=group(base),threads=[]
 if(i===1){
  for(let j=-2;j<=2;j++)threads.push(rod(magic,ivory,[j*.187,0,.123],[j*.187,1,.123],.006))
  for(let h of [.691,.842])curve(magic,ivory,[[-.542,h,0],[0,h+.371,0],[.542,h,0]],.012)
 }
 if(i===0)curve(magic,gold,Array.from({length:40},(_,j)=>[.279*cos(j*.269),.782+j*.023,.209*sin(j*.269)]),.033,46)
 if(i===3)for(let j=0;j<4;j++){
  const a=pi*.5*j
  star(magic,light,.417*(sin(a)+cos(a)),1.362+.529*(cos(a)-sin(a)),.143,.056)
 }
 const feathers=i===4?Array.from({length:11},()=>egg(magic,ivory,0,0,0,.034,.112,.022)): []
 const steam=i===2?Array.from({length:11},()=>halo(magic,0,0,0,.4,0xffeee0,.25)):[]
 const lead=group(base)
 if(i===0||i===5){
  for(let s of i===5?[-1,1]:[-1])curve(lead,trim,[[0,.874,0],[s*.302,.724,.116],[s*.482,.664,.274],[s*(i===5?.887:.694),.587,.339]],.038)
 }
 const reachStar=i===3?star(base,light,-.487,.587,.459,.072):null
 const yawn=i===4?egg(pets[0].head,brown,0,-.118,.328,.041,.032,.016):null
 const target=V()
 function update(t,p,order,sec,cam){
  const playing=sec>=0,done=order>i,near=clip((3.831-hypot(p.x-x,p.z-z))*.61)
  base.visible=(i!==6||order>=6)&&hypot(p.x-x,p.z-z)<22
  if(!base.visible)return
  const u=playing?clip((sec-.651)/3.24):0,open=smooth((u-(i===6?.266:.19))/.425),wave=sin(pi*u)
  const anticipation=playing?sin(pi*clip((sec-.19)/.96)):0
  const tug=smooth(u/.204)*(1-smooth((u-.227)/.202))
  marker.visible=i===order&&!playing
  marker.position.y=1.471+.109*sin(3.18*t);marker.rotation.y=sin(t*1.91)
  glow.material.opacity=.236+.227*near+wave*.525
  glow.visible=true;boxRoot.scale.setScalar(playing&&!done&&i===6?.628+.372*smooth(sec):1)
  boxRoot.position.y=i===6&&playing&&!done?.971*(1-smooth(sec/1.41)):0
  lid.position.set(0,.648+.039*anticipation,-.412);lid.rotation.set(0,0,0)
  boxRoot.rotation.z=anticipation*[.056,-.041,.029,-.065,.037,.054,-.022][i]*sin(sec*12)
  knot.rotation.y=tug*[1.07,-.63,.37,.95,-.52,.29,1.25][i]
  knot.scale.y=1
  knot.rotation.z=anticipation*.14*sin(sec*13)
  motif(u,t)
  flaps.forEach((a,j)=>a.rotation.z=(j?1:-1)*-open*2.47)
  if(i===1){lid.position.y+=.928*open;lid.rotation.z=.227*open}
  if(i===2||i===6){
   const fall=smooth((u-.504)/.394)
   lid.position.y+=open*.618-fall*(i===6?1.349:1.156)
   lid.position.x+=.51*open+.648*fall
   lid.rotation.z=-.49*(open-fall)
  }
  if(i===3){lid.rotation.x=-1.879*open;lid.position.y+=.27*sin(open*pi)}
  if(i===4||i===5||i===6)panels.forEach((a,j)=>{if(j<4||i===6)a.rotation.x=open*(i===5?.608:i===6?1.172:1.549);else {const sign=j===4?-1:1;a.rotation.z=sign*open*(i===5?2.085:2.91);a.position.x=sign*(.434+.621*sin(panels[1].rotation.x));a.position.y=.043+.623*cos(panels[1].rotation.x)}})
  knot.position.x=i===0?-open*.47:0;knot.scale.setScalar(max(.001,1-open))
  knot.scale.y*=1-.23*anticipation
  if(i===2){knot.position.y=.837+open*.577;knot.scale.x*=1-.63*open;knot.scale.y*=1+open*3}
  lead.visible=open<.91;lead.scale.x=1+wave*.148
  if(reachStar){reachStar.scale.setScalar(1+wave*.633);reachStar.rotation.z=wave*1.4}
  if(yawn)yawn.scale.y=.004+.059*wave
  pets.forEach(({root,pose,feet},j)=>{
   const side=j?1:-1,scale=[.884,.782,1.124,1.029,1.266,.742,.814][i]
   root.scale.setScalar(scale)
   const px=[.994,1.093,.81,1.046,.991+.321*open,1.189+.146*open,1.04][i]-.068*wave
   root.position.set(px*side,i===1?.432*wave:i===5?.204*abs(sin(t*4))+.31*wave:i===6?.51*boxRoot.position.y:0,i===2?.271:.289)
   root.rotation.set(i===0?-.312*wave:0,-side*(.55+.324*near),i===1?.42*sin(6*t)*wave:side*.081*sin(t*2.49))
   if(i===6&&playing&&!done){
    const k=smooth(sec/1.24)
    root.position.lerp(V(0,1.593,0),1-k);root.scale.setScalar(.611+.203*k)
    root.position.x+=.408*tug;root.position.y+=.212*tug;root.position.z+=.112*tug
    root.rotation.x=-.207*tug
   }
   if(i===0){root.position.x+=.067*tug-.183*wave;root.rotation.y+=.443*tug}
   if(i===1)root.position.x+=.218*sin(u*3*pi)*wave
   if(i===2)root.rotation.y+=.468*wave
   if(i===5){root.rotation.y-=side*.511*tug;root.position.x+=side*(.133*wave-.119*tug)}
   root.rotation.x+=anticipation*[.21,.13,.095,.24,.125,.183,.17][i]
   root.position.y+=anticipation*[.05,.22,.046,.13,.024,.12,.041][i]
   pose(t,u,near)
   if(i===2)feet.forEach((a,k)=>{a.rotation.y=(k?-1:1)*.451*wave;a.rotation.x=-.356*wave})
   if(i===3){feet[1].rotation.x=-.156-tug*.859;feet[1].rotation.y=.413*tug}
  })
  card.visible=playing&&sec>2.19;sparks.visible=magic.visible=playing&&u>.1
  const fold=smooth((u-.438)/.218)
  comet.visible=i===0&&playing&&fold>0
  comet.position.set(.119+.94*fold,1.192+.519*fold+.239*sin(pi*fold),.194)
  comet.rotation.set(.092,-1.912,.344);comet.scale.setScalar(fold)
  if(!playing)return
  const f=smooth((sec-2.19)/1.52),fly=smooth((sec-3.629)/1.65)
  magic.scale.setScalar(max(.001,smooth((u-.1)*4)*(1-fly)))
  if(i===0){
   magic.scale.setScalar(max(.001,smooth((u-.1)*4)*(1-fold)))
   magic.position.set(.229*fold,1.362*fold,0);magic.rotation.y=u*tau
  }
  threads.forEach(a=>{a.position.y=.647+.47*open;a.scale.y=open*.94})
  feathers.forEach((a,j)=>{a.position.set(.662*sin(j*6.7)*open,.512+(.664+j*.084)*wave,.471*cos(j));a.rotation.z=t+j*.86})
  steam.forEach((a,j)=>{const k=(sec*.683+j/11)%1;a.position.set(.21*sin(k*7),.753+k,.16);a.material.opacity=.36*(1-k)})
  const attr=sparks.geometry.attributes.position
  for(let j=0;j<attr.count;j++){
   const a=j*tau/140,k=(j*.327+sec*.577)%1,r=.21+.57*k
   if((i===2||i===5)&&j<103){
    const arc=smooth((u-.103)/.596),b=i===5?(j%2?1:-1)*pi*(1-arc*(1-Math.floor(j/2)/52)):j/102*tau
    const r=1-smooth((u-.711)/.283)
    attr.setXYZ(j,.651*sin(b)**3*r,1.273+.042*r*(13*cos(b)-5*cos(2*b)-2*cos(3*b)-cos(4*b)),.305)
   }else{
    const spiral=i===0?tau*k*1.53:i===1?Math.round(a*8)/8:i===3?pi*k:i===6?sec*1.59:j
    if(i===1)attr.setXYZ(j,.85*k*cos(spiral),.77+1.35*k,.85*k*sin(spiral))
    else if(i===3)attr.setXYZ(j,r*cos(spiral),.97+r*sin(spiral)+k,.7*sin(j)*k)
    else if(i===6)attr.setXYZ(j,.86*cos(a+spiral)*wave,1.4+.86*sin(a+spiral)*wave,.43*k)
    else attr.setXYZ(j,r*sin(j*14.51+spiral),.66+1.45*k+.14*cos(a*19),r*cos(j*14.51+spiral))
   }
  }
  attr.needsUpdate=true;sparks.material.opacity=wave+.25
  card.position.set(i===0?.382*sin(pi*f):.16,lerp(.34,1.424,f)+(i===1?.768*sin(pi*f):0),.351+.19*f)
  card.rotation.set(-.189,i===6?(1-f)*tau:.169*sin(6*f),i===0?.42*(1-f):.012)
  const distance=1.81
  target.set(0,0,-distance).applyQuaternion(cam.quaternion).add(cam.position)
  base.worldToLocal(target);card.position.lerp(target,fly)
  card.quaternion.slerp(base.quaternion.clone().invert().multiply(cam.quaternion),fly)
  card.scale.setScalar(lerp(.18+.82*f,2*distance*Math.tan(cam.fov*pi/360)*.723/.915,fly))
 }
 return {base,x,y,z,update,card,delivery(){
  boxRoot.position.y=.971;boxRoot.scale.setScalar(.628);marker.visible=false;glow.visible=false
  pets[0].root.position.set(0,1.593,0);pets[0].root.scale.setScalar(.611);pets[0].root.rotation.y=.31
 }}
}
export async function gifts(scene,nav,cards){
 const loader=new T.TextureLoader()
 return Promise.all(cards.map(async(c,i)=>{
  const tex=await loader.loadAsync('./assets/villa/'+c.id+'.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const obj=gift(scene,i,tex)
  if(i!==4)nav.solid(obj.x,obj.z,.464,.456,0,1)
  if(i===1)nav.solid(obj.x+.89,obj.z-.86,.38,.38,0,1)
  return obj
 }))
}
