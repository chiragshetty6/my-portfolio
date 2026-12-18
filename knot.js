// Project a twisted tube around a trefoil curve onto a luminous point cloud.
(() => {
  const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
  const pause = document.querySelector('#pause')
  const {sin,cos,PI} = Math
  const points = []
  let seed = 73
  function random(){ seed = seed * 16807 % 2147483647; return seed / 2147483647 }
  for(let j=0;j<940;j++){
    const t = 2*PI*j/940
    const x=sin(t)+2*sin(2*t), y=cos(t)-2*cos(2*t), z=-sin(3*t)
    const dx=cos(t)+4*cos(2*t), dy=-sin(t)+4*sin(2*t), dz=-3*cos(3*t)
    const d=Math.hypot(dx,dy), l=Math.hypot(d,dz)
    for(let k=0;k<103;k++){
      const a=k*2*PI/103
      const scatter=k>92
      const r=.73+.085*sin(a*5+6*t)+(scatter?random()**3*.85:0)
      const u=r*cos(a+2*t), v=r*sin(a+2*t)
      const intensity=scatter?.23:(.3+.7*random())*(.68+.32*cos(12*a))
      points.push(x-u*dy/d-v*dx*dz/d/l,y+u*dx/d-v*dy*dz/d/l,z+v*d/l,intensity)
    }
  }
  const data=new Float32Array(points)
  let pitch=.25,yaw=-.32,angle=.48,drag,visible=false,frame,last=0
  let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches
  let width,height,pixels,buffer
  function resize(){
    const ratio=Math.min(1.6,1100/canvas.clientWidth)
    width=canvas.width=Math.round(canvas.clientWidth*ratio)
    height=canvas.height=Math.round(canvas.clientHeight*ratio)
    pixels=ctx.createImageData(width,height)
    buffer=new Float32Array(width*height)
    draw()
  }
  function draw(){
    const light=document.documentElement.dataset.theme==='light'
    const sx=sin(pitch),cx=cos(pitch),sy=sin(yaw),cy=cos(yaw),s=sin(angle),c=cos(angle)
    const scale=Math.min(width*.126,height*.112)
    buffer.fill(0)
    for(let i=0;i<data.length;i+=4){
      const x=data[i],y=data[i+1],z=data[i+2]
      const a=x*cy+z*sy,b=z*cy-x*sy,h=y*cx-b*sx,depth=b*cx+y*sx
      const X=width*.5+(a*c-h*s)*scale,Y=height*.46+(a*s+h*c)*scale
      const ix=X|0,iy=Y|0
      if(ix<1||iy<1||ix>=width-2||iy>=height-2) continue
      const n=iy*width+ix,fx=X-ix,fy=Y-iy
      const p=1.3*data[i+3]*Math.max(.1,1+depth*.41)*Math.min(1.35,scale/82)
      buffer[n]+=p*(1-fx)*(1-fy)
      buffer[n+1]+=p*fx*(1-fy)
      buffer[n+width]+=p*(1-fx)*fy
      buffer[n+width+1]+=p*fx*fy
    }
    const rgba=pixels.data
    for(let n=0;n<buffer.length;n++){
      const i=n*4,v=buffer[n]
      if(!v){rgba[i+3]=0;continue}
      rgba[i]=light?107-v*50:133+v*104
      rgba[i+1]=light?56-v*43:69+v*145
      rgba[i+2]=light?229-v*60:255
      rgba[i+3]=v*690
    }
    ctx.putImageData(pixels,0,0)
  }
  function tick(now){
    if(now-last>40){
      angle+=Math.min(60,now-last)*.00009
      last=now
      draw()
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    pause.textContent=stopped?'▷':'Ⅱ'
    pause.setAttribute('aria-label',stopped?'Play animation':'Pause animation')
    if(!stopped && visible && !drag) frame=requestAnimationFrame(tick)
  }
  pause.onclick=()=>{stopped=!stopped;sync()}
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e;sync()}
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw+=(e.clientX-drag.clientX)*.009
    pitch-=(e.clientY-drag.clientY)*.009
    drag=e
    draw()
  }
  canvas.onlostpointercapture=()=>{drag=null;sync()}
  canvas.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    yaw+=e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0
    pitch+=e.key==='ArrowUp'?.18:e.key==='ArrowDown'?-.18:0
    draw()
  }
  new ResizeObserver(resize).observe(canvas)
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
  resize()
})()
