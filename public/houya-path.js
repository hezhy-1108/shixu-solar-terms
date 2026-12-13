(() => {
 const protect='a,button,input,textarea,select,label,summary,canvas,video,audio,iframe,[contenteditable="true"],[role="button"],[role="dialog"],.houyaPanel'
 const reading=protect+',h1,h2,h3,h4,p,li,table,pre,blockquote,figcaption,[aria-live]'
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
 const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
 function attach(mover,model,widget){
  let location,animation=0,revision=0,busy=false,returnTimer
  function bounds(){
   return {minX:8,maxX:Math.max(8,innerWidth-mover.offsetWidth-14),
    minY:Math.min(88,Math.max(8,innerHeight-mover.offsetHeight-20)),
    maxY:Math.max(8,innerHeight-mover.offsetHeight-13)}
  }
  function place(point,roaming=true){
   const box=bounds()
   location={x:clamp(point.x,box.minX,box.maxX),y:clamp(point.y,box.minY,box.maxY)}
   mover.style.transform='translate3d('+location.x+'px,'+location.y+'px,0)'
   mover.classList.toggle('is-roaming',roaming)
  }
  function home(){
   stop()
   model?.look(0)
   const box=bounds()
   place({x:box.maxX,y:box.maxY},false)
  }
  function stop(){
   revision++
   cancelAnimationFrame(animation)
   clearTimeout(returnTimer)
   busy=false;mover.classList.remove('is-walking')
   delete mover.dataset.step
   model?.pose('idle')
  }
  function canLand(point,manual=false){
   const w=mover.offsetWidth,h=mover.offsetHeight
   const probes=[[.5,.16],[.5,.45],[.23,.6],[.77,.6],[.5,.84]]
   return probes.every(([x,y])=>{
    const target=document.elementsFromPoint(point.x+x*w,point.y+y*h).find(el=>!widget.contains(el))
    return !target?.closest(manual?protect:reading)
   })
  }
  function pick(manual=false){
   const box=bounds()
   const locations=[]
   for(const y of [.10,.31,.53,.74,.95])for(const x of [0,.20,.48,.77,1]){
    const point={x:box.minX+x*(box.maxX-box.minX),y:box.minY+y*(box.maxY-box.minY)}
    const length=distance(location,point)
    if(length>115&&length<Math.max(470,innerWidth*.54)&&canLand(point,manual))locations.push(point)
   }
   const upper=locations.filter(point=>point.y<box.maxY-90)
   const choices=upper.length?upper:locations
   return choices[Math.floor(Math.random()*choices.length)]
  }
  function progress(t,ramp){
   // A short acceleration, steady middle and matching braking distance.
   if(t<ramp)return t*t/(2*ramp*(1-ramp))
   if(t>1-ramp)return 1-(1-t)**2/(2*ramp*(1-ramp))
   return (t-ramp/2)/(1-ramp)
  }
  async function walk(point,manual=false){
   if(!model||busy||!point||!location)return false
   const box=bounds()
   const target={x:clamp(point.x,box.minX,box.maxX),y:clamp(point.y,box.minY,box.maxY)}
   if(!canLand(target,manual))return false
   const start=location,length=distance(start,target)
   if(length<22)return false
   const epoch=++revision
   busy=true
   await model.prepareWalk()
   if(epoch!==revision)return false
   clearTimeout(returnTimer)
   mover.classList.add('is-walking','is-roaming')
   mover.dataset.step='start'
   const dx=target.x-start.x,dy=target.y-start.y
   if(Math.abs(dx)>6)model.look(dx<0?-1:1)
   model.pose('idle')
   const started=performance.now()
   const duration=clamp(length*10,630,7200)
   const ramp=Math.min(.26,340/duration)
   const stride=model.mark.clientWidth*.70
   // End on a planted foot. A small stride adjustment avoids sliding on short trips.
   const travel=Math.max(1,Math.round(2*length/stride))*stride/2
   let lastFrame=-1
   function frame(time){
    if(epoch!==revision)return
    if(time<started+140){
     animation=requestAnimationFrame(frame)
     return
    }
    if(mover.dataset.step==='start'){
     mover.dataset.step='stride'
     model.pose('walk')
    }
    const t=Math.min(1,(time-started-140)/duration)
    const eased=progress(t,ramp)
    const side=Math.min(19,length*.055)*Math.sin(Math.PI*eased)
    place({x:start.x+dx*eased-dy/length*side,y:start.y+dy*eased+dx/length*side})
    const distanceWalked=travel*eased
    const frameNumber=Math.floor(distanceWalked/stride*8)
    if(frameNumber!==lastFrame){
     lastFrame=frameNumber
     model.pace(distanceWalked)
    }
    if(t<1)animation=requestAnimationFrame(frame)
    else{
     if(!canLand(target,manual)){home();return}
     busy=false;mover.classList.remove('is-walking')
     mover.dataset.step='land'
     if(manual)model.pose('wave',1450)
     else model.pose('idle')
     returnTimer=setTimeout(()=>{delete mover.dataset.step},350)
    }
   }
   animation=requestAnimationFrame(frame)
   return true
  }
  function centerOn(x,y){return {x:x-mover.offsetWidth*.5,y:y-mover.offsetHeight*.83}}
  window.addEventListener('resize',home)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy)home()})
  let checkScroll
  window.addEventListener('scroll',()=>{
   if(!mover.classList.contains('is-roaming'))return
   clearTimeout(checkScroll)
   checkScroll=setTimeout(()=>{
    if(!busy&&mover.classList.contains('is-roaming')&&!canLand(location))home()
   },160)
  },{passive:true})
  home()
  return {walk,stop,home,pick,centerOn,moving:()=>busy}
 }
 window.houyaPath={attach,protect}
})()
