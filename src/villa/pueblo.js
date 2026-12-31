import {facade,asset} from './locales.js'
import {T,V,M,pi,tau,sin,cos,hypot,abs,min,max,clip,smooth,rand,lerp,mesh,group,egg,box,rod,curve,cyl,star,pool,halo,light,wood,dark,glass,ivory,gold,snow,red,bake,canvasTexture,lit,mist} from './arte.js'
import {ground} from './valle.js'

function windowFrame(a,x,y,z,k=1){
 const p=group(a,x,y,z);p.scale.setScalar(k)
 box(p,dark,0,0,0,1.17,1.29,.14,.033)
 box(p,wood,0,0,.07,1.034,1.18,.08)
 box(p,glass,0,0,.13,.874,1.02,.046)
 for(let s of [-1,1]){
  for(let u of [-1,1])box(p,light,.208*s,.244*u,.155,.344,.406,.012)
  box(p,wood,0,.61*s,.119,1.23,.11,.28,.024)
  rod(p,0xcf7027,[-.426,.47*s,.167],[.426,-.47*s,.167],.016)
 }
 box(p,wood,0,0,.17,.054,1.04,.049);box(p,wood,0,0,.17,.94,.055,.049)
 egg(p,snow,0,-.585,.23,.647,.091,.142)
 halo(p,0,0,.27,2.9,0xff8822,.65)
}
function gable(a,x,y,z,w,h,d,c){
 const tri=new T.Shape();tri.moveTo(-w,0);tri.lineTo(w,0);tri.lineTo(0,h);tri.closePath()
 mesh(a,new T.ExtrudeGeometry(tri,{depth:d,bevelEnabled:false}),c,x,y,z-d/2)
 for(let s of [-1,1]){
  const section=group(a,x+s*w*.53,y+h*.47,z);section.rotation.z=-s*Math.atan2(h,w)
  const length=hypot(w,h)*1.23
  box(section,dark,0,0,0,length,.228,d+.81,.055)
  box(section,wood,0,-.04,d*.5+.417,length,.18,.12,.035)
  const roof=box(section,snow,0,.18,0,length+.13,.343,d+.96,.168)
  const g=roof.geometry=roof.geometry.clone(),v=g.attributes.position
  for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)+.036*sin(5.6*v.getZ(i)+v.getX(i)))
  g.computeVertexNormals()
  rod(a,wood,[x+s*w*.85,y,z+d*.5+.04],[x,y+h*.85,z+d*.5+.04],.077)
 }
 box(a,dark,x,y,z+d*.5+.068,w*2,.16,.14)
 box(a,wood,x,y+h*.45,z+d*.5+.037,.133,h*.88,.15)
}
function wreath(p,x,y,z,r){
 for(let i=0;i<27;i++){
  const u=i*tau/27
  egg(p,i%2?0x214a35:0x386535,x+r*sin(u),y+r*cos(u),z,.105,.142,.087,8).rotation.z=-u
  if(i%3===0)egg(p,i%9?red:gold,x+r*sin(u),y+r*cos(u),z+.086,.056,undefined,undefined,7)
 }
 for(let s of [-1,1])egg(p,red,x+s*.092,y+r,z+.108,.114,.073,.065).rotation.z=s*.34
}
function lantern(a,x,y,z,k=1){
 const p=group(a,x,y,z);p.scale.setScalar(k)
 cyl(p,ivory,0,0,0,.244,.164,.51,6)
 for(let i=0;i<6;i++){let u=i*tau/6;rod(p,dark,[.17*sin(u),-.26,.17*cos(u)],[.25*sin(u),.26,.25*cos(u)],.026)}
 for(let s of [-1,1])cyl(p,wood,0,s*.27,0,.252+s*.047,.246+s*.047,.086,6)
 cyl(p,dark,0,.37,0,.093,.37,.155,6);egg(p,snow,0,.44,0,.326,.129,.317)
 cyl(p,wood,0,.585,0,.078,.091,.124);egg(p,snow,0,.65,0,.104,.057,.099)
 halo(p,0,0,0,2.06,0xff8626,.95)
}
function cabin(scene,x,z,k,main,color,rotation=0){
 const a=group(scene,x,0,z);a.scale.setScalar(k)
 a.rotation.y=rotation
 const w=main?4.35:2.16,entry=main?2.08:0
 box(a,color,0,1.372,0,2*w,2.91,4.66,.045)
 for(let y of [.13,.385])for(let i=-w;i<w-.1;i+=.783)
  box(a,i%2>0?0x827083:0x765f69,i+.378,y,2.33,.756,.236,.23,.046)
 for(let s of [-1,1]){
  for(let h of [.53,2.77])box(a,dark,0,h,s*2.32,w*2+.16,.18,.272)
  for(let t of [-1,1]){
   box(a,wood,w*s,1.62,2.31*t,.257,2.63,.254,.02)
   rod(a,wood,[w*s,1.98,2.386*t],[(w-.78)*s,2.72,2.386*t],.083)
  }
  const side=group(a,w*s,0,0);side.rotation.y=s*pi/2
  for(let t of [-1,1])windowFrame(side,t*1.07,1.63,0,.84)
  box(side,dark,0,.51,0,4.66,.2,.21)
 }
 if(main){
  const wing=group(a,-2.12,2.83,0);wing.rotation.y=pi/2
  gable(wing,0,0,0,2.33,1.96,4.48,color)
  for(let u of [-3.244,-1.137])windowFrame(a,u,1.618,2.32,1.02)
  box(a,wood,-2.13,1.61,2.37,.156,2.54,.22)
  box(a,color,-1.32,3.71,1.467,1.15,1.04,1.17)
  gable(a,-1.32,4.16,1.482,.64,.76,1.22,color)
  windowFrame(a,-1.32,4.051,2.119,.638)
 }
 const back=group(a,0,0,-2.343);back.rotation.y=pi
 for(const k of (main?[-2.85,0,2.85]:[-.972,.972]))windowFrame(back,k,1.62,0,.918)
 const p=group(a,entry,0,main?.24:0)
 box(p,color,0,1.46,0,4.23,2.714,4.74)
 gable(p,0,2.828,0,2.159,2.795,4.754,color);windowFrame(p,0,3.805,2.41,1.037)
 for(let s of [-1,1]){
  box(p,wood,s*2.04,1.615,2.383,.232,2.65,.18)
  rod(p,wood,[s*2.032,1.861,2.427],[s*1.237,2.743,2.427],.102)
  const tub=group(p,s*1.53,.467,2.78)
  cyl(tub,wood,0,0,0,.413,.329,.682,12)
  for(let h of [-.233,.232])cyl(tub,dark,0,h,0,h>0?.424:.364,h>0?.424:.364,.063)
  egg(tub,0x336340,0,.401,0,.419,.239,.416)
  egg(tub,snow,0,.52,0,.442,.171,.417)
 }
 const hinge=group(p,-.91,0,2.43),door=group(hinge,.91,0,-2.43)
 box(p,0x341924,0,1.08,2.393,1.512,1.99,.032)
 for(let i=0;i<2;i++){
  const r=.909-i*.129,shape=new T.Shape();shape.moveTo(-r,.23);shape.lineTo(r,.23);shape.lineTo(r,1.57);shape.absarc(0,1.57,r,0,pi,false)
  mesh(door,new T.ExtrudeGeometry(shape,{depth:.095,bevelThickness:.031,bevelSize:.033,bevelSegments:2}),i?0x854224:dark,0,0,2.41+i*.123)
 }
 for(let i=-3;i<=3;i++){
  let x=i*.21,h=1.29+Math.sqrt(.59-x*x)
  box(door,0x5f3028,x,.281+h*.5,2.667,.013,h,.014)
 }
 egg(door,gold,.584,1.101,2.69,.074);wreath(door,0,1.743,2.681,.355);lantern(p,1.592,2.013,2.87,.81)
 for(let i=0;i<3;i++)box(p,0x8a7374,0,.074+i*.117,3.13-.217*i,2.36-.127*i,.154,.612,.045)
 bake(door,'wood');a.userData.hinge=hinge
 const chimney=group(a,main?-2.99:-1.34,3.75,-.65)
 for(let j=0;j<7;j++){
  for(let s of [-1,1])box(chimney,0x705661,s*.231,(j-2)*.314,0,.452,.309,.846,.036)
 }
 box(chimney,dark,0,1.49,0,1.12,.219,1.01,.06);box(chimney,snow,0,1.673,0,1.166,.266,1.08,.123)
 return bake(a,'wood')
}
function shop(scene,x,z,r,label,col){
 const a=cabin(scene,x,z,.914,false,0xc7875a,r)
 const front=group(a)
 for(let i=-6;i<=6;i++){
  const c=i%2?col:0xffedc5
  box(front,c,i*.304,2.763,2.898,.312,.123,1.137,.032).rotation.x=.31
  egg(front,c,i*.304,2.565,3.381,.164,.166,.079)
  egg(front,light,i*.304,2.431,3.412,.038)
 }
 for(let j of [-1,1])windowFrame(front,j*1.52,1.516,2.464,.733)
 const sign=canvasTexture(768,160,(c,w,h)=>{
  c.fillStyle='#502139';c.fillRect(0,0,w,h);c.strokeStyle='#ffcf7b';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16)
  c.fillStyle='#ffdf95';c.font='bold 91px Georgia';c.textAlign='center';c.fillText(label,w/2,111)
 })
 mesh(front,new T.PlaneGeometry(3.074,.64),new T.MeshBasicMaterial({map:sign}),0,3.27,2.934)
 bake(front,'wood')
 return a
}

function clockTower(door){
 const face=group(door.a,-.07,door.h*.524,door.d*.328)
 face.scale.setScalar(door.h*.041)
 for(const [z,r,c] of [[0,1.454,dark],[.103,1.336,gold],[.194,1.247,light]])cyl(face,c,0,0,z,r,r,.134,56).rotation.x=pi/2
 for(let i=0;i<60;i++){
  const u=i*tau/60
  box(face,dark,1.102*sin(u),1.102*cos(u),.279,i%5?.011:.051,i%5?.083:.206,.018).rotation.z=-u
 }
 for(let r of [1.238,1.416])mesh(face,new T.TorusGeometry(r,.032,6,64),gold,0,0,.255)
 const dial=canvasTexture(768,768,c=>{
  c.fillStyle='#633333';c.font='bold 57px Georgia';c.textAlign='center';c.textBaseline='middle'
  for(let [j,n] of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].entries())
   c.fillText(n,384+255*sin(j*pi/6),384-255*cos(j*pi/6))
 })
 mesh(face,new T.PlaneGeometry(2.56,2.56),new T.MeshBasicMaterial({map:dial,transparent:true,depthWrite:false}),0,0,.299)
 halo(face,0,0,.41,5.27,0xffac39,.42)
 bake(face,'wood')
 const hands=[.686,.977,1.084].map((len,i)=>{
  const h=group(face,0,0,.32+.057*i)
  box(h,i===2?red:dark,0,len/2-.069,0,[.09,.056,.021][i],len+.133,.036,.012)
  if(i===0)box(h,dark,0,len,0,.126,.126,.048).rotation.z=.785
  return h
 })
 egg(face,wood,0,0,.498,.114);egg(face,gold,0,0,.582,.061)
 return {clock:seconds=>hands.forEach((h,i)=>h.rotation.z=-tau*seconds/[43200,3600,60][i])}
}
export async function town(scene,nav,shades,lamps){
 const models=await Promise.all([0,1,2,3,4].map(asset))
 const {solid}=nav,smoke=[],lanterns=[]
 const place=(id,...args)=>facade(scene,nav,shades,lamps,models[id],...args)
 const tower=place(4,38.96,2.06,0,5.02,'Torre del reloj','tower',0,-.014)
 const doors=[tower],{clock}=clockTower(tower)
 for(const [a,b,k,c] of [[279,201,1.14,0xf5bb88],[890,636,.855,0xc48872],[1148,9,.87,0xd89862],[106,60,.827,0xb7878e]]){
  const x=M(a),z=M(b),main=a===279
  const home=cabin(scene,x,z,k,main,c);solid(x,z,(main?4.42:2.19)*k,2.645*k,0,5.6*k)
  doors.push({x:x+(main?2.08*k:0),z:z+3.12*k,label:['Casa del abeto','Casa de los libros','Casa de la música','Casa de las estrellas'][doors.length-1],kind:'home',variant:doors.length-1,hinge:home.userData.hinge,r:0})
  shades.push([x,z,4.28*k]);lamps.push([x+(main?2.08*k:0),z+2.9*k,2.05])
  for(let i=0;i<9;i++){
   const puff=halo(scene,0,0,0,1.31,0xffdfdf,.18)
   smoke.push([puff,x-(main?2.99:1.34)*k,5.51*k,z-.65*k,i])
  }
 }
 const shops=[place(1,27.37,5.53,0,6.34,'Chocolate','shop',0,.118),place(2,45.92,12.82,-pi/2,5.8,'Peluches','shop',1,-.159),place(0,45.88,6.19,-pi/2,5.84,'Correo','shop',2,-.081)]
 doors.push(...shops,place(3,33.56,2.97,0,5.95,'Biblioteca','library',1,.112))
 for(const [sx,sz,name] of [[31.89,6.36,'Biblioteca'],[25.61,9.19,'Chocolatería']]){
 const sign=group(scene,sx,ground(sx,sz),sz)
 const script=canvasTexture(768,176,(c,w,h)=>{
  c.fillStyle=sx<30?'#682536':'#174031';c.fillRect(0,0,w,h);c.strokeStyle='#f6c779';c.lineWidth=8;c.strokeRect(9,9,w-18,h-18)
  c.fillStyle='#ffdea2';c.font='italic bold 93px Georgia';c.textAlign='center';c.fillText(name+'  ↗',384,119,706)
 })
 cyl(sign,wood,0,.81,0,.057,.085,1.62)
 box(sign,wood,0,1.53,0,2.04,.557,.141,.045)
 mesh(sign,new T.PlaneGeometry(1.96,.45),new T.MeshBasicMaterial({map:script}),0,1.53,.074)
 box(sign,snow,0,1.819,0,2.099,.103,.213,.047)
 solid(sx,sz,.206,.194,0,1.86)
 }
 const lamp=group()
 cyl(lamp,wood,0,1.104,0,.089,.139,2.25,8);cyl(lamp,dark,0,.32,0,.177,.218,.789,8)
 for(let h of [.69,2.08]){cyl(lamp,wood,0,h,0,.19,.191,.11,8);egg(lamp,snow,0,h+.052,0,.199,.096,.191)}
 lantern(lamp,0,2.442,0);bake(lamp,'wood')
 for(const [a,b] of [[462,710],[744,627],[738,576],[522,419],[642,390],[254,391],[417,254],[595,277],[749,263],[761,349],[884,122],[1026,132],[990,365],[602,211],[130,321],[750,722],[302,291]]){
  const x=M(a),z=M(b),l=lamp.clone();scene.add(l);l.scale.setScalar(.83);l.position.set(x,ground(x,z)-.117,z);solid(x,z,.169,.169,0,2.89);lamps.push([x,z,2.28]);lanterns.push(l)
 }
 const decor=group(scene),bench=group(decor,13.25,.083,14.96);bench.scale.set(1.9,1,1.84)
 for(let i=0;i<4;i++){
  box(bench,wood,0,.462,-.29+i*.19,2.24,.097,.178,.028)
  box(bench,wood,0,.695+i*.181,-.393-i*.034,2.24,.149,.094,.025)
 }
 for(let s of [-1,1])box(bench,dark,s*.945,.212,0,.139,.699,.66,.035)
 box(bench,snow,0,1.338,-.5,2.32,.149,.22,.071);solid(13.25,14.96,2.09,.832,0,1.4)
 for(const s of [-1,1]){
  const seat=bench.clone(),x=36.08+s*4.53,z=14.96
  seat.position.set(x,.082,z);seat.scale.set(1.19,1,1.11);seat.rotation.y=-s*2.415
  decor.add(seat);solid(x,z,1.34,.48,seat.rotation.y,1.44)
 }
 const plaza=group(decor,36.08,0,9.8)
 for(let i=0;i<14;i++){
  const r=2.42+i*.376,n=Math.floor(tau*r/.637)
  for(let j=0;j<n;j++){
   let u=(j+.5*(i%2))*tau/n
   box(plaza,i===13||i===2?0xd0a578:[0xa98e96,0xc2a9a2,0x827b98,0x93849e][(j+i)%4],sin(u)*r,.027+rand()*.009,cos(u)*r,.614,.089,.354,.034).rotation.y=u
  }
 }
 for(let i=0;i<24;i++){
  const u=i*tau/24,x=2.484*sin(u),z=2.484*cos(u)
  if(i%2===0){box(plaza,wood,x,.367,z,.168,.77,.166,.022);egg(plaza,snow,x,.769,z,.137,.076,.134)}
  rod(plaza,wood,[x,.458,z],[2.484*sin(u+tau/24),.458,2.484*cos(u+tau/24)],.062)
  egg(plaza,glass,x,.521,z,.062)
  if(i%3===0)lamps.push([x+36.08,z+9.8,1.77])
 }
 solid(36.08,9.8,1.864,1.864,0,8)
 for(let i=0;i<32;i++){
  const a=i*tau/32;solid(36.08+2.42*sin(a),9.8+2.42*cos(a),.229,.229,0,.73)
 }
 bake(decor,'wood')
 corral(scene,solid,lamps,shades)
 return {clock,shops,doors,update(t){
  for(const [a,x,y,z,i] of smoke){
   let f=(t*.195+i/9)%1
   a.position.set(x-f*f*1.77+.12*sin(11*f+t),y+f*3.22,z+.173*sin(t+f*6));a.material.opacity=.27*(1-f);a.scale.setScalar(.85+1.43*f)
  }
  lanterns.forEach((l,i)=>l.traverse(a=>{if(a.isSprite)a.material.opacity=.9+.065*sin(4*t+i)}))
 }}
}

// El portón da al sendero del conejo. La cerca y sus colisiones comparten puntos.
function corral(scene,solid,lamps,shades){
 const yard=group(scene,0,.057,0)
 const pine=0x244f3d,paint=0xab3731,cream=0xffdb9f
 const fence=(x,z,u,v,n,festive=false)=>{
  const a=group(yard,x,0,z),r=Math.atan2(z-v,u-x),l=hypot(u-x,v-z)
  a.rotation.y=r
  solid((x+u)/2,(z+v)/2,l/2,.095,r,1.17)
  for(const h of [.34,.777])box(a,wood,l/2,h,0,l,.149,.094,.018)
  box(a,snow,l/2,.87,0,l,.063,.132,.031)
  for(let i=0;i<=n;i++){
   const x=i*l/n
   box(a,wood,x,.48,0,.195,1.093,.195,.032)
   egg(a,snow,x,1.055,0,.164,.087,.151,9)
   if(!i||!festive)continue
   for(let j=0;j<15;j++){
    const k=j/15,h=.76-.205*sin(pi*k),u=x-l*k/n
    egg(a,j%2?pine:0x32644c,u,h,.126,.13,.077,.09,7).rotation.z=.57*sin(j*2.42)
    if(j%2)egg(a,j%4===1?glass:light,u,h-.047,.192,.041,undefined,undefined,7)
   }
  }
 }
 fence(10,-6,23,-6,8)
 fence(10,2.68,10,-6,6)
 fence(10,2.68,12.2,4.34,2,true)
 fence(12.2,4.34,17.93,4.34,4,true)
 fence(21.48,4.34,23,3.24,1,true)
 fence(23,-6,23,3.24,6)
 for(const s of [-1,1]){
  const x=s===1?21.48:17.93,z=4.34,post=group(yard,x,0,z)
  box(post,wood,0,.711,0,.429,1.44,.413,.036)
  box(post,dark,0,1.434,0,.566,.131,.542,.032)
  box(post,snow,0,1.503,0,.554,.081,.55,.04)
  lantern(post,0,1.77,0,.813);lamps.push([x,z,2.21])
  solid(x,z,.285,.285,0,2.71)
  const gate=group(post,-.18*s,.09,-.14);gate.rotation.y=-s*1.38
  for(const h of [.105,.796])box(gate,wood,-.654*s,h,0,1.363,.141,.109,.018)
  for(const u of [.075,1.27])box(gate,wood,-u*s,.46,0,.105,.771,.138,.017)
  for(const j of [-1,1]){
   rod(gate,wood,[-.106*s,.45+j*.34,0],[-1.24*s,.45-j*.34,0],.052)
   egg(post,red,j*.106,1.066,.272,.155,.096,.074).rotation.z=j*.37
   cyl(post,gold,j*.096,.871,.277,.051,.131,.193).rotation.z=j*.398
   egg(post,dark,j*.119,.763,.287,.036)
  }
  solid(x-s*.31,z-.79,.685,.097,gate.rotation.y,1.03)
  egg(post,gold,0,1.04,.354,.071)
  for(let j=0;j<6;j++){
   const x=s*(.34+.186*(j%3)),z=.21+.29*(j%2)
   egg(post,pine,x,.165,z,.236,.22,.247)
   egg(post,snow,x,.294,z,.235,.146,.253)
   egg(post,red,x,.227,z+.213,.058)
  }
 }
 const barn=group(yard,19.62,0,-3.796)
 solid(19.62,-5.51,2.56,.12,0,4.41)
 box(barn,dark,0,1.36,-1.713,5.086,2.78,.15)
 for(let i=-10;i<=10;i++)box(barn,i%2?wood:0x934828,i*.238,1.32,-1.62,.226,2.72,.083)
 gable(barn,0,2.642,0,2.562,1.884,3.51,paint)
 wreath(barn,0,3.405,1.963,.46)
 windowFrame(barn,0,1.741,-1.514,1.14)
 for(const s of [-1,1]){
  box(barn,dark,s*2.456,1.333,0,.165,2.711,3.512)
  box(barn,wood,s*1.886,1.333,1.656,1.276,2.657,.162)
  solid(19.62+s*2.456,-3.796,.115,1.76,0,3.76)
  solid(19.62+s*1.893,-2.107,.66,.168,0,3.77)
  for(let i=0;i<11;i++)box(barn,i%2?0xb23b2c:paint,s*2.541,1.29,i*.311-1.56,.127,2.63,.297)
  for(const u of [1.235,2.512])box(barn,cream,s*u,1.27,1.765,.129,2.62,.145)
  const door=group(barn,s*1.25,0,1.85)
  door.rotation.y=-s*.229
  for(let i=0;i<6;i++)box(door,i%2?paint:0xbc4335,s*(.096+i*.184),1.21,0,.18,2.291,.087)
  for(const h of [.111,2.325])box(door,cream,.548*s,h,.04,1.129,.11,.104)
  for(const i of [0,1]){
   box(door,cream,s*(.029+1.06*i),1.24,.05,.103,2.31,.106)
   box(door,cream,.557*s,1.21,.059,.119,2.36,.083).rotation.z=(i?1:-1)*.436
  }
  solid(19.62+s*1.78,-1.823,.566,.109,door.rotation.y,2.46)
  lantern(barn,s*2.57,2.126,2.021,.85)
  lamps.push([19.62+s*2.3,-1.61,2.32])
  for(let j=0;j<=23;j++){
   const x=j*.113,y=2.659-.211*sin(j*pi/23)
   egg(barn,j%2?pine:0x2d6642,x*s,y,1.973,.141,.122,.142,7)
   if(j%2)egg(barn,j%4===1?glass:light,x*s,y-.09,2.08,.051)
  }
 }
 halo(barn,0,1.254,.449,4.33,0xff7c15,.574)
 lamps.push([19.62,-3.87,2.46])
 function hay(x,z,rows=1){
  for(let j=0;j<rows;j++){
   const b=group(yard,x,.264+.494*j,z);b.rotation.y=.17*sin(z*7+j)
   box(b,0xde903a,0,0,0,1.116,.493,.682,.098)
   for(let k=0;k<39;k++){
    const u=k*.675%1-.5
    rod(b,k%2?0xffc75f:0xeb9827,[u,-.18,.342],[u+.057*sin(k*17),.201,.347],.014,4)
   }
   for(const s of [-1,1])box(b,0x93531c,s*.318,0,0,.04,.512,.71,.015)
  }
  solid(x,z,.541,.34,0,.5*rows)
 }
 hay(18.07,-4.612,3);hay(18.559,-3.676,2);hay(21.21,-4.815,2)
 hay(15.7,-5.22,2);hay(14.55,-5.1);hay(11.02,1.027)
 for(const [x,z] of [[16.44,-2.06],[22.228,1.601],[22.112,-1.27]]){
  cyl(yard,wood,x,.369,z,.394,.329,.742,12)
  for(const h of [.156,.628])cyl(yard,dark,x,h,z,.397,.398,.072,12)
  egg(yard,snow,x,.746,z,.431,.112,.421)
  solid(x,z,.357,.355,0,.83)
 }
 const trough=group(yard,22.24,0,.126)
 for(const s of [-1,1]){
  box(trough,wood,s*.429,.235,0,.115,.522,1.939,.025)
  box(trough,wood,0,.235,s*.919,.859,.522,.121,.024)
  box(trough,snow,s*.429,.514,0,.143,.056,1.961,.023)
 }
 box(trough,0x427488,0,.229,0,.81,.372,1.83)
 curve(trough,dark,[[.48,0,-.73],[.48,.959,-.73],[.11,1.053,-.73],[.042,.871,-.73]],.066)
 solid(22.24,.126,.47,.94,0,1.12)
 for(const [x,z,r] of [[13.345,.588,1.58],[14.55,-2.614,1.19],[19.57,-3.77,1.36]]){
  egg(yard,0xb27a47,x,.002,z,r,.049,r*.87,24)
  shades.push([x,z,r*1.39])
  for(let i=0;i<174;i++){
   const k=i*2.3999,u=r*Math.sqrt(i/174),a=x+u*sin(k),b=z+u*.868*cos(k)
   rod(yard,[0xde9a40,0xffcd68,0xffb044][i%3],[a,.042,b],[a+.33*sin(i*3),.057,b+.25*cos(i*3)],.018,4)
  }
  if(x<16)solid(x,z,.437,.461,0,1.24)
 }
 bake(yard,'wood')
 return yard
}
