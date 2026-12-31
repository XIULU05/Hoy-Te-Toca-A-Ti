import {T,V,group,box,egg,rod,cyl,curve,mesh,halo,pool,bake,lit,canvasTexture,sin,cos,pi,tau,abs,smooth,light,glass,star} from './arte.js'

const chestnut=0x773e25,walnut=0x412233,honey=0xb36933,brass=0xe7a140,pine=0x124537
const palette=[0x77362c,0x315247,0x813b31,0x995631,0x34383e,0x5e2835,0x69482e]
function books(parent,w,tiers,count){
 const h=tiers*.644
 box(parent,walnut,0,h/2+.26,-.1,w,h+.53,.22)
 for(const s of [-1,1]){
  box(parent,chestnut,s*w/2,h/2+.23,.17,.143,h+.46,.69,.026)
  box(parent,honey,s*w/2,h/2+.23,.533,.075,h+.41,.027)
 }
 for(let j=0;j<=tiers;j++){
  const y=.31+j*.644
  box(parent,j===tiers?honey:chestnut,0,y,.187,w+.17,.102,.726,.028)
  box(parent,j===tiers?brass:honey,0,y-.024,.56,w+.19,.03,.033)
  if(j===tiers)break
  for(let i=0;i<count;i++){
   const dx=(w-.155)/count,x=(i-(count-1)/2)*dx,k=i*5.38+8.47*j+w,d=.46+.059*sin(k)
   const height=.441+.083*cos(k),c=palette[(j*3+i+Math.floor(i/4))%palette.length]
   const book=group(parent,x,y+.053,.227)
   box(book,c,0,height*.5,0,dx*.948,height,d)
   for(const yy of [.063,height-.063])box(book,i%3?brass:honey,0,yy,d*.5+.005,dx*.82,.017,.01)
   if(i%3===1)box(book,honey,0,.237,d*.5+.005,dx*.66,.079,.01)
  }
 }
 box(parent,chestnut,0,.144,.177,w+.22,.29,.745,.032)
}
function greenery(a,x,y,z){
 for(let i=0;i<23;i++){
  const u=i*2.4,r=.096+i*.009
  const leaf=egg(a,i%2?0x286332:0x53712b,x+r*cos(u),y+.202-i*.018,z+r*sin(u),.065,.16,.057,8)
  leaf.rotation.z=.81*cos(u);leaf.rotation.x=.81*sin(u)
  if(!(i%3))egg(a,0xbb3021,x+.24*cos(u),y+.081,z+.24*sin(u),.059,undefined,undefined,7)
 }
}
function globe(a,x,y,z){
 const base=group(a,x,y,z)
 cyl(base,brass,0,.031,0,.189,.215,.062)
 cyl(base,brass,0,.132,0,.043,.07,.208)
 const ball=group(base,0,.562,0);ball.rotation.z=-.42
 egg(ball,0x756136,0,0,0,.265)
 for(let i=-2;i<=2;i++)mesh(ball,new T.TorusGeometry(Math.sqrt(.266**2-(i*.086)**2),.009,5,24),brass,0,i*.086,0).rotation.x=pi/2
 mesh(ball,new T.TorusGeometry(.341,.024,6,36),brass)
 rod(ball,brass,[0,-.35,0],[0,.413,0],.016)
}
function rug(){
 return canvasTexture(1400,1050,(c,w,h)=>{
  c.fillStyle='#134634';c.fillRect(0,0,w,h)
  for(let i=0;i<43000;i++){c.fillStyle=i%2?'#9a835b32':'#001a1b43';c.fillRect(Math.random()*w,Math.random()*h,2,3)}
  for(const k of [10,24,45,112,121]){
   c.strokeStyle='#d59945';c.lineWidth=k===10?10:3;c.strokeRect(k,k,w-2*k,h-2*k)
  }
  for(let j=0;j<4;j++){
   c.save();c.translate(j===1||j===2?w:0,j>1?h:0);c.rotate(j*pi/2)
   const l=j%2?h:w
   c.beginPath();c.moveTo(85,86);c.lineTo(l-85,86);c.stroke()
   for(let x=92;x<l-97;x+=34)for(let s of [-1,1]){
    c.fillStyle='#d7a54c';c.beginPath();c.ellipse(x,86+s*12,16,6,s*.71,0,tau);c.fill()
   }
   c.restore()
  }
 })
}
function archedWindow(a){
 const paint=canvasTexture(720,620,(c,w,h)=>{
  const g=c.createRadialGradient(360,420,26,360,320,415)
  g.addColorStop(0,'#fff9bd');g.addColorStop(.68,'#ffbd3f');g.addColorStop(1,'#d3691c')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<4200;i++){c.fillStyle=i%2?'#fff1c22a':'#d4551416';c.fillRect(Math.random()*w,Math.random()*h,13,12)}
  c.strokeStyle='#92501d';c.lineWidth=5
  for(let s of [-1,1])for(let i=-7;i<=7;i++){c.beginPath();c.moveTo(i*124,0);c.lineTo(i*124+s*490,h);c.stroke()}
 })
 const shape=new T.Shape()
 shape.moveTo(-1.78,0);shape.lineTo(-1.78,1.16);shape.bezierCurveTo(-1.78,2.04,-.63,2.88,0,3.08)
 shape.bezierCurveTo(.63,2.88,1.78,2.04,1.78,1.16);shape.lineTo(1.78,0)
 const g=new T.ShapeGeometry(shape,26),uv=g.attributes.uv,p=g.attributes.position
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/3.56+.5,p.getY(i)/3.08)
 mesh(a,g,new T.MeshBasicMaterial({map:paint,side:T.DoubleSide}))
 for(const s of [-1,1]){
  for(const x of [1.78,.71]){
   const h=x===1.78?3.08:2.72
   curve(a,walnut,[[x*s,0,.046],[x*s,1.18,.046],[x*s*.86,h*.63,.046],[x*s*.36,h*.92,.046],[0,h,.046]],.082,24)
  }
  for(let i=0;i<=2;i++){
   const x=s*i*.68,h=3-i*.46
   box(a,chestnut,x,h/2,.046,.085,h,.133)
  }
 }
 box(a,honey,0,-.079,0,3.96,.19,.55,.042)
 box(a,walnut,0,1.243,.04,3.56,.082,.133)
 halo(a,0,.8,.172,5.1,0xff9d27,.25)
}
export function libraryRoom(door){
 const scene=new T.Scene(),fixed=group(scene),walls=[],blocks=[],flames=[],glow=lit(0xffcd55)
 const block=(x,z,w,d)=>blocks.push([x,z,w,d])
 scene.background=new T.Color(0x352033)
 scene.add(new T.HemisphereLight(0xffeed9,0xbc7a62,1.36))
 const key=new T.PointLight(0xffcf86,67,19);key.position.set(1.29,5,1.47);scene.add(key)
 const fire=new T.PointLight(0xff781b,28,11);fire.position.set(0,1.26,-3.98);scene.add(fire)
 const shine=new T.PointLight(0xffbd57,28,11);shine.position.set(0,4.11,-4.57);scene.add(shine)
 for(let j=0;j<31;j++)box(fixed,j%3===1?0x945536:0x814529,0,-.083,(j-15)*.4,12.3,.16,.398,.012)
 const mat=mesh(fixed,new T.PlaneGeometry(6.74,5.01),new T.MeshStandardMaterial({map:rug(),roughness:1}),0,.009,-.27)
 mat.rotation.x=-pi/2
 for(let j=0;j<4;j++){
  const wall=group(scene);walls.push(wall);wall.rotation.y=j*pi/2
  const a=group(wall,0,0,-6.1)
  box(a,j===0?pine:walnut,0,3.62,-.18,12.25,7.26,.32)
  if(!j){
   archedWindow(group(a,0,2.724,.169))
   for(const s of [-1,1]){
    books(group(a,4.327*s,0,.05),3.14,8,14)
    globe(a,s*3.62,5.51,.32)
    box(a,chestnut,2.477*s,3.32,.13,.193,6.64,.42)
    for(let i=0;i<13;i++)egg(a,brass,s*(2.14+(i%2?.058:-.058)),.98+i*.345,.115,.056,.178,.039,8).rotation.z=i%2?-.49:.49
    greenery(a,s*1.54,2.66,.52)
    box(a,glow,s*2.11,2.81,.525,.264,.421,.242,.046)
    for(const y of [2.59,3.04])box(a,brass,s*2.11,y,.528,.353,.069,.328)
    cyl(a,chestnut,2.11*s,3.18,.525,.028,.26,.245)
    halo(a,2.11*s,2.79,.786,2.17,0xff941e,.79)
   }
   const hearth=group(a,0,0,.58)
   box(hearth,0x532718,0,1.119,-.11,3.66,2.238,.87,.053)
   box(hearth,0x291718,0,.746,.34,2.42,1.496,.12)
   for(const s of [-1,1])for(let j=0;j<3;j++)box(hearth,j%2?0xa77b58:0xb7865a,s*1.48,.206+j*.382,.424,.57,.375,.53,.045)
   for(let i=-6;i<=6;i++){
    const u=i*pi/13
    box(hearth,i%2?0xc19464:0xb88961,1.407*sin(u),1.014+1.04*cos(u),.43,.303,.562,.523,.033).rotation.z=-u
   }
   box(hearth,honey,0,2.389,.169,3.983,.185,1.315,.031)
   box(hearth,brass,0,2.28,.176,3.913,.053,1.21)
   box(hearth,0x875746,0,.109,.41,3.96,.216,1.593,.049)
   for(let i=0;i<4;i++)rod(hearth,walnut,[-.87,.277,.43+i*.119],[.87,.407,.74-i*.059],.124)
   const flameShape=new T.Shape()
   flameShape.moveTo(0,0);flameShape.bezierCurveTo(-.34,.08,-.08,.53,-.17,.91)
   flameShape.bezierCurveTo(.16,.52,.37,.09,0,0)
   const flameMesh=new T.ShapeGeometry(flameShape,13)
   const fireColors=[0xff6013,0xffae09,0xffef97].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide}))
   for(let i=0;i<21;i++){
    const layer=i%3
    const a=mesh(wall,flameMesh,fireColors[layer],.72*sin(i*3.87),.361,-4.796+layer*.057)
    a.scale.x=1-layer*.22;flames.push(a)
   }
   for(let j=0;j<7;j++)rod(hearth,walnut,[-.88+j*.293,.194,1.207],[-.88+j*.293,.574,1.207],.027)
   rod(hearth,walnut,[-.99,.409,1.206],[.99,.409,1.206],.041)
   halo(wall,0,.92,-4.53,3.54,0xff7919,.57)
   block(0,-5.18,2.02,.899)
  }else if(j%2){
   for(let i=-1;i<=1;i++)books(group(a,3.805*i,0,0),3.59,7,16)
   if(j===1){
    for(let s of [-1,1])rod(a,honey,[s*.48,.07,1.61],[s*.48,4.53,.55],.071)
    for(let i=0;i<11;i++)rod(a,brass,[-.47,.344+i*.381,1.57-i*.089],[.47,.344+i*.381,1.57-i*.089],.046)
   }
  }else{
   for(let s of [-1,1])books(group(a,s*3.79,0,0),3.48,7,15)
   box(a,chestnut,0,1.727,.19,2.4,3.454,.44,.083)
   for(let k=-5;k<=5;k++)box(a,honey,k*.19,1.63,.434,.171,3.24,.07,.022)
   egg(a,brass,.656,1.46,.495,.104);star(a,brass,0,2.45,.503,.372)
  }
  for(const h of [.24,5.05,6.4])box(a,honey,0,h,0,12.08,.146,.44)
  bake(wall,'wood')
 }

 block(-4.856,0,.574,.622)
 for(const s of [-1,1]){
  const roof=group(fixed,3.12*s,6.238,0);roof.rotation.z=-s*.419
  for(let k=0;k<16;k++)box(roof,k%2?0x703729:0x603123,0,.09,(k-8)*.81,6.95,.154,.79)
  for(let z of [-5.21,-2.51,1,4.49]){
   box(roof,honey,0,-.078,z,6.96,.243,.206)
   box(fixed,chestnut,5.28*s,2.453,z,.296,4.906,.316,.027)
   curve(fixed,honey,[[5.26*s,3.27,z],[5.028*s,4.234,z],[3.831*s,5.17,z],[2.43*s,5.92,z]],.141,20)
  }
  pool(scene,4.05*s,.027,-2.29,2.1,1.97,0xffaa56,.52)
  const a=group(fixed,2.686*s,0,-3.227);a.rotation.y=-s*.426
  block(2.686*s,-3.227,.874,.812)
  for(const x of [-.61,.61])for(const z of [-.53,.53])cyl(a,chestnut,x,.222,z,.11,.079,.444)
  box(a,pine,0,.477,0,1.62,.33,1.548,.152)
  box(a,0x39633e,0,.667,.124,1.362,.24,1.377,.114)
  box(a,0x215039,0,1.129,-.611,1.69,1.68,.468,.219).rotation.x=-.118
  for(const side of [-1,1]){
   box(a,pine,.766*side,.81,.01,.353,.732,1.579,.15)
   cyl(a,0x376544,.755*side,1.134,.038,.185,.185,1.574).rotation.x=pi/2
   for(let k=0;k<3;k++)egg(a,brass,side*(.118+k*.024),1.299+k*.108,-.352,.035,.108,.041).rotation.z=-side*.734
  }
  for(let j=0;j<11;j++)curve(a,j%3?0xe2b981:0xffe3a8,[[s*.74,1.257,-.098+j*.041],[s*.817,1.326,.084+j*.041],[s*.925,1.188,.19+j*.041],[s*.961,.619,.216+j*.041]],.032)
  const table=group(fixed,s*4.041,0,-2.288);block(4.041*s,-2.288,.489,.489)
  cyl(table,chestnut,0,.486,0,.159,.366,.97)
  cyl(table,honey,0,.941,0,.526,.506,.113,28)
  cyl(table,brass,0,1.291,0,.076,.136,.588)
  cyl(table,glow,0,1.748,0,.234,.413,.488,24)
  halo(scene,s*4.041,1.63,-2.24,2.28,0xffaf33,.76)
  pool(scene,s*3.22,.023,-2.93,4.86,3.68,0x220e18,.94)
 }
 const desk=group(fixed,0,0,-.48);desk.scale.y=.836
 block(0,-.48,1.12,.613)
 for(let j=0;j<3;j++)box(desk,j===1?brass:chestnut,0,.096+j*.096,0,2.28-j*.152,.114,1.19-j*.056,.04)
 box(desk,walnut,0,.619,0,1.729,.741,.944,.051)
 for(let s of [-1,1]){
  for(let k=0;k<5;k++)egg(desk,brass,s*(.176+.113*k),.483+.067*k,.492,.126,.045,.04).rotation.z=s*.54
  curve(desk,honey,[[s*.846,.254,.461],[s*1,.598,.47],[s*.994,.91,.47]],.102)
 }
 const stand=group(desk,0,1.04,0);stand.rotation.x=.244
 box(stand,honey,0,0,0,2.41,.173,1.344,.042)
 box(stand,brass,0,.104,0,2.425,.048,1.34)
 const closed=group(stand,0,.113,0);closed.rotation.x=-pi/2
 box(closed,0x152347,0,0,.054,1.051,1.319,.104,.03)
 box(closed,0xe4b875,0,0,.061,1.068,1.297,.054)
 const cover=mesh(closed,new T.PlaneGeometry(1.052,1.32),new T.MeshBasicMaterial({map:new T.TextureLoader().load('./assets/villa/ampliacion/hoja0.webp')}),0,0,.112)
 cover.material.map.colorSpace=T.SRGBColorSpace
 pool(scene,0,.021,-.48,4.13,2.75,0x140818,.96)
 halo(scene,0,1.58,-.51,2.62,0xffbb65,.36)
 bake(fixed,'wood')
 const valid=(x,z)=>abs(x)<4.87&&abs(z)<5.053&&!blocks.some(([a,b,w,d])=>abs(a-x)<w+.26&&abs(b-z)<d+.26)
 return {scene,door,cover,valid,blocked:(x,z,pad,y)=>y>4.67,move(p,dx,dz){
  if(valid(p.x+dx,p.z))p.x+=dx
  if(valid(p.x,p.z+dz))p.z+=dz
 },update(t,camera){
  fire.intensity=16+sin(t*8)*2.52+sin(t*13)*1.43
  flames.forEach((a,i)=>{a.scale.y=(.744+.615*(1-abs(a.position.x))+.239*sin(i*14+t*8))*(1-i%3*.25);a.rotation.z=sin(t*5+i)*.19})
  walls.forEach((wall,j)=>{wall.visible=camera.position.x*sin(j*pi/2)+camera.position.z*cos(j*pi/2)>-5.43})
 }}
}

export async function visitante(room){
 const base='./assets/villa/ampliacion/viajero'
 const [bin,map]=await Promise.all([fetch(base+'.bin').then(r=>r.arrayBuffer()),new T.TextureLoader().loadAsync(base+'.jpg')])
 const n=new Uint32Array(bin,0,1)[0],p=new Float32Array(bin,4,3*n),g=new T.BufferGeometry()
 for(let i=0;i<p.length;i+=3){
  const h=p[i+1],leg=Math.max(0,.119-h)
  p[i+1]=h+leg*.34;p[i+2]+=Math.min(.159,leg*1.98)
 }
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(bin,4+12*n,n*2),2))
 g.setIndex(new T.BufferAttribute(new Uint32Array(bin,4+20*n),1));g.computeVertexNormals()
 map.flipY=false;map.colorSpace=T.SRGBColorSpace
 const a=mesh(room.scene,g,new T.MeshStandardMaterial({map,roughness:.97,side:T.DoubleSide}),-2.53,.399,-3.012)
 a.scale.setScalar(3.02);a.rotation.y=.46
}
