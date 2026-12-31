import {libraryRoom,visitante} from './biblioteca.js'
import {elevator} from './torre.js'
import {roomPiece,asset} from './locales.js'
import {T,group,box,egg,cyl,mesh,star,halo,bake,rod,wood,dark,gold,red,light,glass,pi,tau,sin,cos,abs,clip} from './arte.js'
import {local} from './actores.js'
import {plush} from './regalos.js'
const ivory=0xffebc0
const palette=[0x8b3134,0x196064,0x684985,0x284377]
function room(door,model){
 if(door.kind==='library')return libraryRoom(door)
 const scene=new T.Scene(),stage=group(scene),decor=group(scene),moving=[]
 const {kind,variant=0}=door,store=kind==='shop',tower=kind==='tower',home=kind==='home'
 const library=kind==='library'
 const accent=library?0x205044:store?[0x912a29,0xae4666,0x1c4d66][variant]:palette[tower?3:variant]
 if(model){
  roomPiece(scene,door.model,model)
  if(tower)box(stage,dark,0,3,-17,16,16,.2)
  if(tower)box(stage,wood,0,-.18,-8,10,.26,10)
  for(const s of [-1,1]){
   box(stage,wood,4.86*s,3,-7,.56,8,9)
   box(stage,dark,4.26*s,2.56,-3.44,1.15,5.15,.46,.06)
   box(stage,wood,4.26*s,2.52,-3.185,.84,4.91,.075)
   for(let y of [.28,1.03,3.87,4.35])box(stage,gold,4.26*s,y,-3.44,1.19,.085,.59)
  }
  box(stage,dark,0,4.64,-3.44,9.8,.85,.64)
  for(const y of [4.24,4.61])box(stage,gold,0,y,-3.1,9.22,.05,.06)
 }
 scene.background=new T.Color(0x2c1831)
 scene.add(new T.HemisphereLight(0xffeace,0xc19195,1.77))
 const key=new T.PointLight(0xffcf86,31,12);key.position.set(.8,3.71,.6);key.castShadow=false
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.025;scene.add(key)
 const fire=new T.PointLight(0xff8637,11,8);fire.position.set(-2.95,1.33,-2.33);scene.add(fire)
 const seats=[]
 let lift
 const blocks=[]
 function obstacle(x,z,w,d){blocks.push([x,z,w,d])}
 for(let j=0;j<25;j++){
  box(stage,[0x814437,0x8c503e,0x92523d][j%3],0,-.066,(j-12)*.4,10,.131,.395,.019)
 }
 for(let j=model?1:0;j<4;j++){
  const wall=group(scene);wall.rotation.y=j*pi/2
  const panel=group(wall,0,0,-5)
  box(panel,tower?0x554257:library?0x765135:store?[0xcd8150,0xe89f91,0x598a98][variant]:0xddaa79,0,2.6,0,10.12,5.4,.12)
  for(let k=-4;k<=4;k+=2)box(panel,dark,k,2.49,.11,.143,5,.144)
  for(let h of [.234,1.01,3.351,4.401])box(panel,wood,0,h,.156,10,.164,.235)
  for(let s of [-1,1]){
   const w=group(panel,2.938*s,2.174,.153)
   box(w,dark,0,0,0,1.742,2.246,.155,.057)
   for(let x of [-1,1])for(let y of [-1,1]){
    box(w,0x606eaf,x*.381,y*.493,.098,.702,.917,.062)
    star(w,light,x*.381,y*.493,.135,.053)
   }
   for(let x of [-1,1])for(let k=0;k<3;k++)cyl(w,accent,x*(.734+k*.119),0,.179,.115,.12,2.185)
   box(w,wood,0,-1.11,.141,2.401,.122,.44)
   for(let i=0;i<3;i++)cyl(w,light,.291*i-.315,-.884,.196,.065,.076,.244+.06*i)
   halo(panel,2.93*s,1.436,.564,2.54,0xffae42,.57)
  }
  if(j===2){
   box(panel,dark,0,1.386,.188,2.062,2.942,.239)
   for(let k=-4;k<=4;k++)box(panel,wood,k*.199,1.343,.338,.19,2.609,.094)
   star(panel,gold,0,1.951,.437,.224);egg(panel,gold,.67,1.05,.465,.081)
  }
  bake(wall,'wood')
  moving.push((t,cam)=>{wall.visible=cam.position.x*sin(j*pi/2)+cam.position.z*cos(j*pi/2)>-4.24})
 }
 if(!tower)box(stage,dark,0,5,1,10,.23,8)
 if(!tower)for(let k=-4;k<=4;k+=2)box(stage,wood,k,4.735,1,.248,.43,8)
 const rug=group(decor,0,.008,0)
 if(!store&&!tower)for(const [r,c,y] of [[3.68,accent,0],[3.427,0xdfa95c,.007],[3.357,accent,.014],[2.976,0xefbf7a,.016],[2.95,accent,.019]])
  cyl(rug,c,0,y,0,r,r,.012,64)
 if(!store&&!tower)for(let i=0;i<32;i++)star(rug,gold,3.18*sin(tau*i/32),.043,3.18*cos(tau*i/32),.106).rotation.x=-pi/2
 const shelf=(x,z,r,books=true)=>{
  const a=group(stage,x,0,z);a.rotation.y=r
  for(let sign of [-1,1])box(a,dark,sign*1.84,1.56,0,.141,3.13,.72)
  for(let j=0;j<5;j++){
   box(a,wood,0,.371+j*.685,0,3.74,.097,.725,.025)
   if(j===4)continue
   for(let k=0;k<(books?17:8);k++){
    const c=[accent,0xb85b34,0xc4883b,0x396453,0x743248][(k+j*3)%5],y=.43+j*.685
    if(books){
     const h=.467+.103*cos(j*77+k*65)
     box(a,c,(k-8)*.207,y+h/2,0,.19,h,.473)
     box(a,gold,(k-8)*.207,y+.085,.242,.164,.027,.011)
    }else{
     cyl(a,c,(k-3.5)*.422,y+.184,.067,.146,.164,.359)
     cyl(a,gold,(k-3.5)*.422,y+.376,.067,.157,.157,.068)
    }
   }
  }
 }
 if(home||library)shelf(4.361,-.32,-pi/2,variant!==0)
 if(library||home){
  box(stage,dark,-4.23,1.869,-.4,1.24,3.74,3.272)
  box(stage,0x281827,-3.566,.876,-.4,.165,1.703,2.31)
  box(stage,wood,-4.024,1.853,-.4,1.761,.207,3.63,.047)
  fire.position.set(-2.99,.736,-.42)
  for(const x of [-3.46,-3.33])rod(stage,0x633020,[x,.17,-1.44],[x,.21,.6],.14)
  for(let i=0;i<13;i++){
   const a=egg(scene,i%3?glass:light,-3.43,.33,-1.26+i*.142,.088,.296,.086)
   moving.push(t=>a.scale.y=.238+.13*sin(t*6+i)+.145*sin(i*23+t))
  }
  halo(scene,-3.186,.732,-.4,4.234,0xff8d25)
 }
 if(home){obstacle(4.34,-.32,.674,2.086);obstacle(-4,0,.868,2.21)}
 if(store&&variant===0)obstacle(-4.43,0,.395,1.94)
 if(store&&variant===2){
  for(const side of [-1,1])obstacle(side*4.49,0,.265,1.787)
  obstacle(-3.34,-.84,.41,.411)
 }
 if(store){
  box(stage,accent,0,.013,1.73,variant===1?4.5:2.34,.025,6.39)
  for(let s of [-1,1])box(stage,gold,s*(variant===1?2.17:1.09),.03,1.73,.028,.016,6.38)
  const seller=local(scene,variant)
  seller.root.position.set(variant===1?2.175:variant===2?-.52:.63,.04,-2.92);seller.root.rotation.y=pi
  moving.push(t=>seller.pose(t,false,sin(t*2)>.4,false))

  const counter=group(stage,variant===2?-.48:0,0,-1.835)
  counter.scale.y=.917
  box(counter,dark,0,.474,0,5.296,.93,1.035)
  for(let i=-11;i<=11;i++)box(counter,wood,i*.226,.51,.523,.216,.94,.055,.013)
  box(counter,0xbc7047,0,1,variant===1?.32:0,5.76,.147,variant===1?1.951:1.279,.052)
  for(const x of [-1.64,0,1.64])star(counter,gold,x,.507,.597,.171)
  obstacle(0,-3.47,4.8,variant===1?2.92:2.273)
  if(variant===0){
   for(let j of [-2,-1,1,2]){
    cyl(counter,ivory,j,1.225,0,.165,.138,.29)
    cyl(counter,0x552825,j,1.365,0,.155,.147,.011)
    mesh(counter,new T.TorusGeometry(.095,.026,6,16),ivory,j+.155,1.233,0)
    for(let n=0;n<3;n++){
     const w=halo(scene,j,1.45,-1.835,.237,0xfff2de,.3)
     moving.push(t=>{const k=(t*.59+n/3)%1;w.position.y=1.45+k*.77;w.position.x=j+.072*sin(t+k*4);w.material.opacity=.52*(1-k)})
    }
   }
   shelf(-4.43,0,pi/2,false)
   box(stage,wood,-2.45,.51,-.53,.85,1,2,.06);obstacle(-2.45,-.53,.46,1.07)
   for(const x of [-2.92,2.92]){
    cyl(stage,dark,x,.48,1.69,.124,.33,.91);cyl(stage,wood,x,.91,1.69,.749,.739,.103,36)
    obstacle(x,1.69,.741,.741)
    for(const side of [-1,1]){
     const z=1.69+side*1.12,seat=group(stage,x,0,z)
     seat.rotation.y=side<0?pi:0
     box(seat,wood,0,.52,0,.823,.138,.76,.06)
     box(seat,accent,0,.637,0,.796,.146,.748,.064)
     for(const s of [-1,1]){
      for(const k of [-1,1])cyl(seat,dark,s*.31,.245,k*.268,.057,.076,.49)
      cyl(seat,wood,s*.33,1.021,.338,.064,.071,1.167)
     }
     for(let j=0;j<3;j++)box(seat,wood,0,1.184+j*.162,.33,.662,.121,.086,.035)
     obstacle(x,z,.414,.389);seats.push({x,z,side})
    }
    for(let i=0;i<3;i++){
     const z=1.6+sin(i*2)*.33,u=x+.32*cos(i*2)
     cyl(stage,ivory,u,.999,z,.19,.164,.051)
     cyl(stage,0x7d3925,u,1.096,z,.131,.119,.143)
     egg(stage,ivory,u,1.173,z,.113,.051,.111);egg(stage,red,u,1.23,z,.05)
    }
    cyl(stage,0xc06737,x*.82,1.21,-1.75,.27,.214,.416)
    cyl(stage,gold,x*.82,1.415,-1.75,.296,.296,.051)
   }
  }else if(variant===1){
   for(let j=0;j<7;j++){
    const doll=plush(scene,j),x=(j-3)*.77,z=-1.697+.058*(j-3)**2
    cyl(stage,accent,x,1.055,z,.354,.361,.141)
    doll.root.position.set(x,1.123,z);doll.root.scale.setScalar(.505)
    moving.push(t=>doll.pose(t+j))
   }
  }else{
   for(let side of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const slot=group(stage,side*4.49,.56+j*.56,(i-2)*.714)
    slot.rotation.y=-side*pi/2;box(slot,wood,0,0,0,.703,.542,.48,.03)
    box(slot,dark,0,0,.247,.55,.339,.02)
    box(slot,ivory,0,-.043,.28,.41,.202,.06).rotation.z=.103*sin(i+j)
    egg(slot,red,0,-.047,.312,.042)
    box(slot,gold,0,.211,.247,.134,.06,.03)
   }
   const post=group(stage,-3.34,0,-.84)
   box(post,red,0,.794,0,.807,1.588,.767,.096)
   cyl(post,red,0,1.588,0,.402,.402,.774,32).rotation.x=pi/2
   box(post,gold,0,1.338,.393,.692,.211,.065)
   box(post,dark,0,1.338,.435,.569,.107,.032)
   box(post,ivory,0,.83,.392,.498,.327,.022)
   for(let s of [-1,1])rod(post,red,[s*.243,.984,.415],[0,.799,.415],.011)
   for(let j=0;j<6;j++){
    const x=j<3?-1.6:1.6,y=1.19+.26*(j%3)
    box(counter,0xd7a16b,x,y,0,.862,.244,.612,.017)
    box(counter,red,x,y,0,.086,.253,.625)
   }
  }
 }else if(tower){
  lift=elevator(scene,moving)
  for(let s of [-1,1]){
   const bell=group(stage,3.153*s,2.541,-2.857)
   cyl(bell,gold,0,0,0,.296,.611,.771,28);egg(bell,wood,0,-.437,0,.189)
   rod(bell,dark,[0,.26,0],[0,2.181,0],.083)
  }
  obstacle(0,-3.25,4.5,2.12)
 }else{
  obstacle(0,-3.548,2.535,1.097)
  if(variant===1)shelf(0,-4.46,0)
  else if(variant===2){
   box(stage,0x352532,0,1.123,-3.748,3.482,2.201,.928,.056)
   for(let i=0;i<23;i++){
    box(stage,ivory,(i-11)*.141,1.172,-3.013,.131,.078,.58)
    if(i%7!==2&&i%7!==6)box(stage,0x251623,(i-10.5)*.141,1.24,-3.158,.078,.092,.295)
   }
   box(stage,ivory,0,1.659,-3.255,.93,.671,.041)
  }else{
   const tree=group(stage,0,0,-3.508)
   for(let i=0;i<5;i++)cyl(tree,0x1e5546,0,1+i*.543,0,.127,1.5-i*.232,1.39,16)
   for(let i=0;i<26;i++)egg(tree,i%2?glass:red,(1.477-.038*i)*sin(i*1.93),.39+.108*i,(1.477-.038*i)*cos(i*1.93),.086)
   star(tree,gold,0,3.912,0,.35)
  }
  for(let s of [-1,1]){
   const chair=group(stage,2.848*s,0,2.556)
   chair.rotation.y=s*.868
   box(chair,accent,0,.366,0,1.46,.683,1.156,.181)
   box(chair,accent,0,1.026,.47,1.46,1.143,.369,.146)
   for(let k of [-1,1])box(chair,accent,k*.607,.756,0,.295,.529,1.169,.11)
   box(chair,ivory,0,.853,.12,.692,.424,.266,.09)
   obstacle(2.848*s,2.556,.887,.846)
  }
  if(variant===3)for(let i=0;i<26;i++)star(stage,light,3.4*sin(i*1.77),3.41+.86*cos(i),3.41*cos(i*1.77),.114)
 }
 bake(stage,'wood');bake(decor)
 const valid=(x,z)=>z>(model?-3.15:-4.37)&&abs(x)<4.369&&abs(z)<4.369&&!blocks.some(([a,b,w,d])=>abs(a-x)<w+.27&&abs(b-z)<d+.27)
 return {scene,door,seats,lift,valid,blocked:(x,z,pad,y)=>y>4.45||model&&z< -3.12,move(p,dx,dz){
  if(valid(p.x+dx,p.z))p.x+=dx
  if(valid(p.x,p.z+dz))p.z+=dz
 },update(t,camera){
  fire.intensity=10+1.13*sin(t*7)
  for(const fn of moving)fn(t,camera)
 }}
}

export function rooms(w,walk){
 const cache=new Map()
 let entry
 async function prepare(door){
  if(cache.has(door))return
  const inside=room(door,door.model&&door.kind!=='library'?await asset(door.model):null)
  if(door.kind==='library'){
   const seat=w.guests?.merchant.root
   if(seat){inside.scene.add(seat);inside.people=[seat]}
   else await visitante(inside).catch(()=>{})
  }
  cache.set(door,inside)
 }
 function enter(door){
  entry={pos:w.p.clone(),yaw:walk.yaw}
  if(!cache.has(door))cache.set(door,room(door))
  w.inside=cache.get(door)
  w.inside.scene.add(w.hero.root)
  w.p.set(0,0,2.33);w.hero.root.rotation.y=0
  walk.look(0)
  if(door.kind==='library'){w.p.set(-2.32,0,4.19);walk.look(-.058,.088)}
 }
 function exit(){
  if(!w.inside)return
  w.scene.add(w.hero.root)
  w.p.copy(entry.pos);walk.look(entry.yaw);w.hero.root.rotation.y=entry.yaw
  w.inside=null
 }
 return {prepare,enter,exit,get outside(){return w.inside?entry.pos:w.p}}
}
