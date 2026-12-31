export class WinterAtmosphere {
 constructor(stage,reduced){
  const canvas=stage.querySelector('#snow'),ctx=canvas.getContext('2d')
  let id
  const flakes=Array.from({length:171},()=>[Math.random(),Math.random(),Math.random()])
  const frame=ms=>{
   const w=innerWidth,h=innerHeight,t=ms/1000
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.clearRect(0,0,w,h)
   if(!reduced.matches){
    for(const [x,y,k] of flakes){
     ctx.fillStyle='rgba(255,248,223,'+(.17+.43*k)+')'
     ctx.beginPath();ctx.arc(x*w+19*Math.sin(k*38+t*.61),h*((y+t*(.018+.029*k))%1),.45+k*k*1.68,0,Math.PI*2);ctx.fill()
    }
   }
   id=requestAnimationFrame(frame)
  }
  this.start=this.reset=()=>{cancelAnimationFrame(id);frame(performance.now())}
  this.depart=()=>{}
  this.pause=()=>cancelAnimationFrame(id)
 }
}
