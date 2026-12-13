(() => {
 const themes=[
  ['立春','#386346','#a5c087','柳芽初绽','50%'],
  ['雨水','#386265','#98c7c7','春雨润田','54%'],
  ['惊蛰','#694859','#d6a5bd','雷动桃开','64%'],
  ['春分','#526238','#c6cb8d','燕归昼夜平','55%'],
  ['清明','#365e52','#a6c8aa','柳色与纸鸢','59%'],
  ['谷雨','#41643c','#c3cb78','茶山新雨','55%'],
  ['立夏','#315e51','#96cda1','秧田返青','54%'],
  ['小满','#65602e','#e0cb79','麦粒渐饱','64%'],
  ['芒种','#76512a','#ecc078','麦熟待收','62%'],
  ['夏至','#2c6265','#91d2cc','长日照荷塘','57%'],
  ['小暑','#486447','#b5c377','蝉鸣树荫','63%'],
  ['大暑','#854b4c','#f0b5ac','荷花映日','65%'],
  ['立秋','#755034','#e4ba78','玉米吐丝','65%'],
  ['处暑','#3f5b69','#a6c8d1','渔港等潮','54%'],
  ['白露','#4b655d','#b6d6c6','草叶凝露','65%'],
  ['秋分','#79522c','#e9c678','谷物上晒场','57%'],
  ['寒露','#6c542f','#dfc079','凉露与秋菊','61%'],
  ['霜降','#87452e','#edaa86','霜落红柿','67%'],
  ['立冬','#735039','#d5b48b','秋粮收进仓','59%'],
  ['小雪','#4f6277','#bdd0e0','初雪落村舍','65%'],
  ['大雪','#385968','#bbd1da','积雪压松枝','59%'],
  ['冬至','#67506e','#d1bdd7','冬至日影','62%'],
  ['小寒','#435e75','#b4cce1','寒水与霜气','54%'],
  ['大寒','#653f50','#e4abbb','雪中见红梅','65%']
 ]
 const root=document.documentElement
 const effects=['petal','rain','thunder','pollen','willow','rain','leaves','pollen','grain','water','water','firefly',
  'leaves','water','dew','grain','leaves','leaves','mist','snow-light','snow-deep','snow-light','mist','snow-deep']
 const counts={rain:26,thunder:21,petal:12,willow:11,pollen:13,leaves:13,grain:12,water:8,firefly:13,dew:10,mist:7,'snow-light':19,'snow-deep':35}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let motionOverride
 try{motionOverride=sessionStorage.getItem('shixu-motion')}catch{}
 function motionPaused(){return reduced.matches||motionOverride==='paused'}
 function syncMotion(){root.dataset.motion=motionPaused()?'paused':'playing'}
 function setMotionPaused(paused){
  motionOverride=paused?'paused':'playing'
  try{sessionStorage.setItem('shixu-motion',motionOverride)}catch{}
  syncMotion()
 }
 reduced.addEventListener('change',syncMotion)
 syncMotion()
 function paintAmbient(i){
  if(!document.body)return
  let layer=document.querySelector('.solarAmbient')
  if(!layer){
   layer=document.createElement('div')
   layer.className='solarAmbient';layer.setAttribute('aria-hidden','true')
   document.body.prepend(layer)
  }
  if(layer.dataset.term===String(i))return
  layer.dataset.term=String(i)
  const effect=effects[i];layer.dataset.effect=effect
  const particles=Array.from({length:counts[effect]},(_,n)=>{
   const el=document.createElement('i')
   el.style.setProperty('--x',((n*37+i*17)%101)+'%')
   el.style.setProperty('--y',((n*59+13)%101)+'%')
   el.style.setProperty('--size',(2+(n*11)%8)+'px')
   el.style.setProperty('--delay',(-n*.97)+'s')
   el.style.setProperty('--speed',(effect==='rain'?3+n%4:10+n%9)+'s')
   el.style.setProperty('--opacity',(.22+(n%6)*.075).toFixed(2))
   if(effect==='thunder'&&n%3===0)el.className='rainThread'
   return el
  })
  if(effect==='thunder'){
   const flash=document.createElement('span');flash.className='inkLightning';particles.push(flash)
  }
  layer.replaceChildren(...particles)
 }
 function valid(value){
  if(value===null||value===undefined||value==='')return null
  const i=Number(value)
  return Number.isInteger(i)&&i>=0&&i<themes.length?i:null
 }
 const params=new URLSearchParams(location.search)
 const chapter=location.pathname.match(/^\/learn\/([^/]+)\/(\d+)\//)
 const topic=params.get('topic')
 const board=chapter?.[1]||(location.pathname==='/culture'?'story':location.pathname==='/'
  ? (['farm','health','folk','story','journal'].includes(topic)?topic:'farm')
  : location.pathname.slice(1))
 let previousBoard=null,previousTerm=null
 try{
  previousBoard=sessionStorage.getItem('shixu-board')
  previousTerm=valid(sessionStorage.getItem('shixu-term'))
 }catch{}
 function randomTerm(exclude){
  const i=Math.floor(Math.random()*(themes.length-Number(exclude!==null)))
  return exclude!==null&&i>=exclude?i+1:i
 }
 const query=location.pathname==='/culture'?null:params.get('term')
 const hash=new URLSearchParams(location.hash.slice(1)).get('term')
 function update(value){
  const i=valid(value)
  if(i===null)return
  const [name,ink,accent,motif,focal]=themes[i]
  root.dataset.solar=String(i)
  root.dataset.season=['spring','summer','autumn','winter'][Math.floor(i/6)]
  root.style.setProperty('--solar-ink',ink)
  root.style.setProperty('--solar-bright',accent)
  root.style.setProperty('--solar-image','url("/art/'+i+'.jpg")')
  root.style.setProperty('--solar-focal',focal)
  for(const label of document.querySelectorAll('[data-solar-label]'))label.textContent=name+' · '+motif
  paintAmbient(i)
  try{
   sessionStorage.setItem('shixu-board',board)
   sessionStorage.setItem('shixu-term',String(i))
  }catch{}
 }
 const selected=valid(chapter?.[2])??valid(query)??valid(hash)??(previousBoard===board?previousTerm:null)??randomTerm(previousTerm)
 window.shiXuTheme={update,current:()=>valid(root.dataset.solar)??selected,motionPaused,setMotionPaused}
 update(selected)
 document.addEventListener('DOMContentLoaded',()=>update(window.shiXuTheme.current()),{once:true})
 document.addEventListener('change',event=>{
  const control=event.target.id
  if(!['cropTerm','noteTerm','askTerm','taskTerm'].includes(control))return
  const value=valid(event.target.value)
  if(value===null)return
  update(value)
  const url=new URL(location.href)
  if(control==='cropTerm'){
   const selected=new URLSearchParams(url.hash.slice(1))
   selected.set('term',String(value));url.hash=selected
  }else url.searchParams.set('term',String(value))
  history.replaceState(null,'',url)
 })
})()
