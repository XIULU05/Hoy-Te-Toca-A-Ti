import {T,mesh,group,tau,sin,cos,rod,curve,egg,lit,halo,star,bake} from './arte.js'
import {bell} from './audio.js'

const settings='vayholine.abeto.2027'
const palettes=[['Rojo y oro',0xd52436,0xffb63a,0xffee99],['Azul y plata',0x337ef6,0xcbecff,0x92f5ff],['Rosa y oro',0xff579b,0xffbb58,0xffdedb]]
const parts=['Luces','Guirnaldas','Bolas','Copos','Lazos','Estrella']
const fields={'Color':['Cereza','Zafiro','Rosa','Esmeralda','Amatista'],'Luces':['Miel','Hielo','Multicolor','Apagadas'],'Guirnalda':['Oro','Plata','Sin cinta'],'Adornos':['Esferas','Lazos','Copos','Corazones'],'Punta':['Estrella','Luna','Corazón'],'Cantidad':['Pocos','Muchos']}
const colors=[0xd52436,0x337ef6,0xff579b,0x08ba83,0x9a53ed]
const mixed=[0xff4350,0x77dfff,0xffda55,0xff66aa,0x51ffc2]
function jewel(parent,c,luna,x,y,z,r){
 const path=new T.Shape()
 if(luna){
  path.moveTo(.6,1);path.bezierCurveTo(-1.48,1.32,-1.43,-1.51,.73,-.92)
  path.bezierCurveTo(-.41,-.67,-.57,.57,.6,1)
 }else{
  path.moveTo(0,-.95)
  path.bezierCurveTo(-2.14,.63,-.51,1.37,0,.57)
  path.bezierCurveTo(.51,1.37,2.14,.63,0,-.95)
 }
 const m=mesh(parent,new T.ExtrudeGeometry(path,{depth:.19,bevelSegments:2,bevelThickness:.075,bevelSize:.063,curveSegments:12}),c,x,y,z)
 m.scale.setScalar(r);return m
}
function ornaments(tree,config){
 const [color,mode,lace,pendant,tip,many]=asFields(config)
 const legacy=config.length===2
 const [,primary,metal,shine]=legacy?palettes[color]:[0,colors[color],lace===1?0xd1eaff:0xffb63a,mode===1?0x9ff4ff:0xffee99]
 const root=group(tree),layers=parts.map(()=>group(root))
 const [lights,cord,balls,snow,bows,crown]=layers,path=[],bulb=lit(shine),spark=lit(metal)
 const rainbow=mixed.map(lit)
 for(let i=0;i<155;i++){
  const f=i/155,u=f*5.25*tau,r=1.77-f*1.34,x=r*sin(u),z=r*cos(u),y=.62+4.62*f-.085*cos(5*u)
  path.push([x,y,z])
  if(i%5===0&&(many||i%10===0)){
   if(pendant!==3)egg(balls,legacy&&i%10===0?metal:primary,x,y-.075,z,.122,.139,.122,10)
   if(pendant!==3)egg(balls,metal,x,y+.055,z,.047,.043,.047,8)
  }else egg(lights,mode===2?rainbow[(i+Math.floor(i/5))%5]:i%2?bulb:spark,x,y,z,.049,undefined,undefined,8)
  if(i%7===0)halo(lights,x,y,z,.62,mode===2?mixed[i%5]:shine,.58)
  if(!legacy&&pendant===3&&i%(many?6:12)===2)jewel(balls,primary,false,x,y-.122,z,.147).rotation.y=u
  if(i%(legacy?15:many?7:13)===3){
   const a=group(snow,x,y-.176,z);a.rotation.y=u
   for(let j=0;j<3;j++){
    const b=group(a);b.rotation.z=tau*j/6
    rod(b,bulb,[0,-.138,0],[0,.138,0],.014,5)
    for(const s of [-1,1])for(const k of [-1,1])rod(b,bulb,[0,.066*k,0],[s*.04,.104*k,0],.01,4)
   }
  }
  if(i%(legacy?17:many?8:15)===7){
   const b=group(bows,x,y,z);b.rotation.y=u
   for(const s of [-1,1]){
    egg(b,primary,s*.117,.035,0,.14,.102,.063,9).rotation.z=.36*s
    egg(b,primary,s*.058,-.103,0,.054,.136,.04,8).rotation.z=s*.33
   }
   egg(b,metal,0,0,.035,.068)
  }
 }
 curve(cord,metal,path,.027,180)
 if(tip)jewel(crown,tip===1?bulb:lit(primary),tip===1,0,5.73,0,.443)
 else {star(crown,spark,0,5.73,0,.453);star(crown,bulb,0,5.73,.076,.319)}
 halo(crown,0,5.73,0,2.48,shine,.94)
 const visible=[mode!==3,lace!==2,pendant===0||pendant===3,pendant===2,pendant===1,true]
 layers.forEach((g,i)=>{g.visible=legacy?!!(config[1]&(1<<i)):visible[i];bake(g)})
 return {root,layers}
}
function asFields(a){
 if(a.length>2)return a
 const [c,m]=a
 return [c,m&1?+(c===1):3,m&2?+(c===1):2,m&4?0:m&8?2:m&16?1:0,0,1]
}
export function decorate(tree,host,panel){
 const nav=document.createElement('nav');nav.hidden=true;nav.className='special tree'
 nav.setAttribute('aria-label','El árbol de la plaza')
 nav.innerHTML='<h2>El árbol de la plaza</h2>'
 host.append(nav)
 let config=[0,63],saved,undo=[],display,stamp
 try{
  const a=JSON.parse(localStorage.getItem(settings))
  const limits=a?.length===2?[3,64]:Object.values(fields).map(a=>a.length)
  if(Array.isArray(a)&&a.length===limits.length&&a.every((n,i)=>Number.isInteger(n)&&n>=0&&n<limits[i]))config=a
 }catch{}
 const selects=Object.entries(fields).map(([title,opts],i)=>{
  const label=document.createElement('label'),select=document.createElement('select')
  label.append(title,select);nav.append(label)
  opts.forEach(opt=>select.add(new Option(opt)))
  select.onchange=()=>{
   const next=asFields(config).slice();next[i]=select.selectedIndex
   undo.push(config);config=next;preview();bell(733)
  }
  return select
 })
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;nav.append(b);return b
 }
 const back=button('Deshacer',()=>{if(undo.length){config=undo.pop();preview()}})
 button('Cancelar',cancel)
 button('Guardar adornos',()=>{
  nav.hidden=true;panel.walk()
  try{localStorage.setItem(settings,JSON.stringify(config));bell(982);panel.message('Tu árbol ilumina la plaza.',2200,true)}
  catch{panel.message('Los adornos se conservarán durante esta sesión.',2800,true)}
 })
 function preview(){
  if(stamp!==config.join()){
   const next=ornaments(tree,config)
   if(display){
    display.traverse(a=>{if(a.isMesh&&a.material.vertexColors)a.geometry.dispose();if(a.isSprite)a.material.dispose()})
    display.removeFromParent()
   }
   display=next.root;stamp=config.join()
  }
  const values=asFields(config)
  selects.forEach((s,i)=>s.selectedIndex=values[i])
  back.disabled=!undo.length
 }
 function cancel(){config=saved;preview();nav.hidden=true;panel.walk()}
 preview()
 return {open(){panel.state('tree');nav.hidden=false;undo=[];saved=config;preview();selects[0].focus()},cancel}
}
