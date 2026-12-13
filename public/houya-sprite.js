(() => {
 const terms=[
  ['立春','柳芽','🌱','找一根向阳枝，看看芽苞有没有张开。'],
  ['雨水','春雨','💧','听一会儿雨声，记下雨落在叶面和窗上的不同声音。'],
  ['惊蛰','桃花','🌸','看看桃花是否开放，把第一次听春雷的日期另记一笔。'],
  ['春分','归燕','🪶','在同一地点记下今天的日出与日落时间。'],
  ['清明','纸鸢','🪁','读一则地方踏青风俗，画出里面出现的器物。'],
  ['谷雨','茶芽','🍃','观察一片茶叶，问问它是在哪个地方采制的。'],
  ['立夏','夏蛋','🥚','问问家人有没有立夏挂蛋或斗蛋的记忆。'],
  ['小满','青麦','🌾','比一比青麦和成熟麦穗，看看哪一处变化最明显。'],
  ['芒种','麦芒','🌾','在农事图里找出一件收割工具，记下它的用法。'],
  ['夏至','日影','☀️','在安全空地记录一根直杆的正午影长，下次用同一根杆比较。'],
  ['小暑','蒲扇','🪭','比较树荫边和阳光下的体感，记下观察时段。'],
  ['大暑','荷花','🪷','看一看荷叶上的水珠怎样移动，也留意观察点是否安全。'],
  ['立秋','秋瓜','🍉','问一位长辈，他们口中的「咬秋」指吃什么。'],
  ['处暑','河灯','🏮','画一盏资料里提到的河灯，写下它出自哪里的习俗。'],
  ['白露','晨露','💧','清晨比较两处草叶上的露珠，记下是不是下过雨。'],
  ['秋分','晒匾','🌾','找一张秋晒照片，辨认竹匾上晾着哪些收获物。'],
  ['寒露','秋菊','🌼','记录一朵秋菊的开花日，和家附近另一株做对照。'],
  ['霜降','红柿','🍂','观察树上有没有变色的叶和成熟果实。'],
  ['立冬','暖衣','🧣','和家人一起整理一件冬衣，问问以前的保存方法。'],
  ['小雪','初雪','❄️','看看本地初雪日期与小雪节气相隔几天。'],
  ['大雪','雪梅','❄️','从窗边看积雪如何留在屋瓦、树枝或地面。'],
  ['冬至','消寒图','🌺','试画一个九格的小图，从今天开始每天填一格。'],
  ['小寒','冬枝','🧣','在同一个时段记录晴天与阴天的室外感受。'],
  ['大寒','梅枝','🌺','请家人讲一件年关前会做的事，记下谁来分工。']
 ]
 const shades=['#ecf6d8','#e2eff0','#f7e5ec','#e9f1d3','#edf2d8','#e0efdf',
  '#e0f1dd','#faf0c9','#f2e4c5','#fff0c5','#e1efe1','#f7dfed',
  '#f8e2b6','#fff0da','#e6efe7','#ffebce','#f3e5bf','#f8ddd0',
  '#efe2d8','#e9f1fa','#e2edfa','#ffe7e1','#e0edf2','#f9e5ec']
 const strides=Array.from({length:8},(_,i)=>'stride-'+(i+1))
 const frames=['idle','wave','walk-a','walk-b','thinking','ready','highfive','gift','read',...strides]
 const gestures={
  wave:[[0,'idle','prepare'],[150,'wave','greet'],[840,'wave','settle'],[1180,'idle','rest']],
  highfive:[[0,'idle','prepare'],[160,'highfive','contact'],[420,'highfive','recoil'],[690,'idle','settle']],
  gift:[[0,'idle','prepare'],[170,'read','reach'],[460,'gift','present'],[1370,'gift','settle']],
  read:[[0,'idle','prepare'],[200,'read','open'],[700,'read','study'],[2600,'read','settle']],
  ready:[[0,'idle','prepare'],[105,'ready','lift'],[570,'idle','land']],
  thinking:[[0,'idle','prepare'],[210,'thinking','study']],
  point:[[0,'idle','prepare'],[180,'gift','present']],
  retry:[[0,'thinking','settle']]
 }
 const sources=Object.fromEntries(frames.map(key=>[key,'/houya-sprites/'+key+'.png']))
 const images=new Map()
 function load(key){
  if(images.has(key))return images.get(key)
  const img=new Image()
  img.src=sources[key]
  const done=img.decode().catch(()=>null).then(()=>img.naturalWidth>0?img:null)
  images.set(key,done)
  return done
 }
 function seasonal(index){
  const id=Number.isInteger(index)&&terms[index]?index:0
  const [name,motif,mark,activity]=terms[id]
  return {id,name,motif,mark,activity,shade:shades[id],link:'/learn/story/'+id+'/overview'}
 }
 function mount(host,portrait){
  const figure=document.createElement('div'),facing=document.createElement('div'),art=document.createElement('img')
  const charm=document.createElement('canvas')
  const feedback=document.createElement('span')
  figure.className='houyaIllustrated '+(portrait?'houyaPortrait':'houyaMini')
  figure.dataset.pose='idle'
  facing.className='houyaFacing'
  art.className='houyaFrame'
  art.alt=portrait?'候芽，戴着双叶兜帽、披浅色短斗篷的动漫精灵':''
  art.src=sources.idle
  art.decoding='async'
  charm.className='houyaCharm'
  charm.width=64;charm.height=64
  charm.setAttribute('aria-hidden','true')
  feedback.className='houyaGestureSpark'
  feedback.setAttribute('aria-hidden','true')
  facing.append(art,charm,feedback)
  figure.append(facing)
  host.append(figure)
  art.addEventListener('error',()=>{if(!art.src.endsWith('/houya.png'))art.src='/houya.png'})
  let version=0,request=0,timeout=0,walker=0,current='idle',season=-1
  let timeline=[],steps=strides
  let facingLeft=false
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function show(next,epoch){
   const order=++request
   if(next===current)return
   load(next).then(asset=>{
    if(!asset||version!==epoch||order!==request)return
    current=next;art.src=asset.src;figure.dataset.frame=next
   })
  }
  function pace(distance){
   if(figure.dataset.pose!=='walk')return
   clearInterval(walker)
   // Start with the supporting foot under the body, then alternate heel strikes.
   const startFrame=steps===strides?2:0
   const index=(startFrame+Math.floor(distance/(figure.clientWidth*.70)*steps.length))%steps.length
   if(figure.dataset.frame!==steps[index])show(steps[index],version)
  }
  function look(value){
   const left=value<-.22
   if(left===facingLeft)return
   facingLeft=left
   figure.style.setProperty('--turn',left?-1:1)
  }
  function change(next,duration=0,onMoment){
   figure.dataset.pose=next
   const epoch=++version
   clearTimeout(timeout);clearInterval(walker)
   timeline.forEach(clearTimeout);timeline=[]
   feedback.textContent=''
   if(next==='walk'){
    figure.dataset.phase='stride'
    let frame=steps===strides?2:0
    show(steps[frame],epoch)
    if(!reduced.matches)walker=setInterval(()=>show(steps[++frame%steps.length],epoch),96)
   }else if(gestures[next]){
    const sequence=gestures[next]
    const lay=([,frame,phase])=>{
     if(epoch!==version)return
     figure.dataset.phase=phase
     show(frame,epoch)
     if(['contact','present','greet','lift'].includes(phase)){
      feedback.textContent=phase==='contact'?'✦':phase==='present'?'❧':'✧'
      onMoment?.()
     }else feedback.textContent=''
    }
    if(reduced.matches){
     // Give the card at once even when the intermediate reach animation is skipped.
     lay(sequence.find(event=>event[2]==='present')||sequence[1]||sequence[0])
    }
    else for(const event of sequence){
     if(!duration||event[0]<duration)timeline.push(setTimeout(()=>lay(event),event[0]))
    }
   }else{figure.dataset.phase='rest';show('idle',epoch)}
   if(duration)timeout=setTimeout(()=>change('idle'),duration)
  }
  const update=()=>{
   const data=seasonal(Number(document.querySelector('#askTerm')?.value||document.documentElement.dataset.solar||window.calendarTerm?.()||0))
   if(data.id===season)return
   season=data.id;window.houyaCharms?.paint(charm,data.id,data.shade)
   charm.title=data.name+' · '+data.motif
   figure.dataset.term=data.name;figure.dataset.ornament=data.motif;figure.style.setProperty('--charm',data.shade)
  }
  update()
  document.querySelector('#askTerm')?.addEventListener('change',update)
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['data-solar']})
  reduced.addEventListener('change',()=>change('idle'))
  const warm=()=>{for(const frame of frames)load(frame)}
  async function prepareWalk(){
   const ready=await Promise.all(strides.map(load))
   if(ready.some(img=>!img))steps=['walk-a','walk-b']
  }
  if(portrait){
   if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:1500})
   else setTimeout(warm,750)
  }else host.addEventListener('pointerenter',warm,{once:true})
  return {pose:change,look,pace,prepareWalk,seasonal,mark:figure}
 }
 window.houyaSprite={mount,seasonal}
})()
