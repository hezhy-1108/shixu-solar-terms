const homeEl=id=>document.getElementById(id)
const termNames='立春 雨水 惊蛰 春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ')
const term=calendarTerm()
try{
 sessionStorage.setItem('shixu-board','home')
 sessionStorage.setItem('shixu-term',String(term))
}catch{}
const projectsByTerm=[
 ['sprout','种下一粒豆'],['water','雨后检查盆土'],['leaves','寻找叶背的小虫'],['shadow','量一量日影'],['table','做一张食俗卡'],['sprout','观察新芽破壳'],
 ['service','整理种植工具'],['leaves','给菜叶做体检'],['exhibit','办一场麦收小展'],['shadow','做一张日影尺'],['kit','收拾夏日劳动包'],['water','观察盆土干湿'],
 ['table','记录家乡食俗'],['water','试试节水浇灌'],['leaves','观察清晨的叶片'],['exhibit','办一场丰收小展'],['kit','整理秋日劳动包'],['clinic','跟候芽检查根系'],
 ['service','给工具安个家'],['table','找一味冬日美食'],['shadow','做一张窗边日影尺'],['exhibit','布置冬至故事展'],['kit','装好冬日劳动包'],['sprout','在窗边观察发芽']
]
const storyTitles=['月下归来的陶渊明','苏轼的喜雨亭','种树能手郭橐驼','曾皙的春游','苏轼与寒食帖','揠苗助长','守株待兔','蚕妇进城','麦田里拾穗的人','夸父逐日','黄香扇枕','夜行黄沙道中','莼鲈之思','孟浩然访故人','一封又拆开的信','五十步笑百步','陶渊明写秋收','陆绩怀橘','杜甫与风中的茅屋','咏絮之才','程门立雪','邯郸冬至夜','雪夜访戴','新桃换旧符']
const drills=[
 ['pakchoi','root','看看谁咬了菜根'],['cucumber','flood','帮黄瓜排积水'],['tomato','aphid','寻找藏在叶背的蚜虫'],
 ['lettuce','dry','救一盆蔫了的生菜'],['pepper','shade','给小苗找阳光'],['strawberry','frost','帮草莓抵御霜冻']
]
let featured=term
function displayTerm(index){
 featured=(index+24)%24
 const [project,label]=projectsByTerm[featured]
 const [crop,scenario,challenge]=drills[featured%drills.length]
 homeEl('seasonCue').textContent=featured===term?'当下节气':['春生','夏长','秋收','冬藏'][Math.floor(featured/6)]
 homeEl('todayName').textContent=termNames[featured]
 homeEl('todayLink').href='/?topic=farm&term='+featured
 homeEl('todayTask').href='/practice?project='+project+'&term='+featured
 homeEl('todayTask').querySelector('strong').textContent=label
 homeEl('todayStory').href='/?topic=story&shelf=classic&term='+featured
 homeEl('todayStory').querySelector('strong').textContent=storyTitles[featured]
 homeEl('todayGame').href='/simulate?'+new URLSearchParams({crop,scenario,term:featured})
 homeEl('todayGame').querySelector('strong').textContent=challenge
}
homeEl('beforeTerm').onclick=()=>displayTerm(featured-1)
homeEl('afterTerm').onclick=()=>displayTerm(featured+1)
displayTerm(term)
function setupDirectory(){
 const {groups,help}=window.shixuDirectory
 const search=homeEl('moduleSearch'),status=homeEl('directoryStatus')
 const grid=homeEl('sectionTiles'),tabs=document.querySelector('.directoryTabs')
 const reset=homeEl('resetSearch')
 const catalogue=[...groups,{id:'help',label:'问答',items:[help]}]
 const items=catalogue.flatMap(group=>group.items.map(item=>({group:group.id,item})))
 const main=[
  ['/?topic=farm','节气图志','terrace-plough','读农事、起居、民俗与传统故事。','图志'],
  groups.find(g=>g.id==='grow').items[0],
  ...groups.find(g=>g.id==='record').items.slice(0,2)
 ]
 const overview=main.map(item=>({group:'main',item}))
 let active='main'
 for(const {group,item:[url,label,image,caption,keywords]} of [...overview,...items]){
  const card=homeLink('',url,'tile')
  card.dataset.group=group
  card.dataset.keywords=keywords
  const img=homeNode('img')
  img.src=image==='avatar'?'/houya-sprites/avatar.png':'/illustrations/'+image+'.jpg'
  img.alt='';img.loading='lazy'
  const body=homeNode('div','','tileBody')
  const arrow=homeNode('span','↗','tileArrow')
  arrow.setAttribute('aria-hidden','true')
  body.append(homeNode('h3',label),homeNode('p',caption),arrow)
  card.append(img,body)
  grid.append(card)
 }
 function filter(){
  const words=search.value.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean)
  let count=0
  for(const card of grid.children){
   const text=(card.textContent+card.dataset.keywords).normalize('NFKC').toLowerCase()
   card.hidden=words.length
    ? card.dataset.group==='main'||!words.every(word=>text.includes(word))
    : card.dataset.group!==active&&!(active==='main'&&card.dataset.group==='help')
   if(!card.hidden)count++
  }
  for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.group===active))
  grid.classList.toggle('overview',active==='main')
  status.textContent=!count?'没找到匹配的板块，试试「种植」「故事」或「作业」。':words.length?'找到 '+count+' 个板块':''
  reset.hidden=count>0
 }
 for(const group of [{id:'main',label:'常用'},...groups]){
  const button=homeNode('button',group.label)
  button.type='button'
  button.dataset.group=group.id
  button.onclick=()=>{active=group.id;search.value='';filter()}
  tabs.append(button)
 }
 search.oninput=()=>{active=search.value.trim()?'all':'main';filter()}
 reset.onclick=()=>{active='main';search.value='';filter();search.focus()}
 filter()
}
setupDirectory()
function homeNode(tag,value,classes){
 const el=document.createElement(tag)
 if(value)el.textContent=value
 if(classes)el.className=classes
 return el
}
function homeLink(value,url,classes){
 const link=homeNode('a',value,classes);link.href=url
 return link
}
const quiz=[
 ['雨水一到，你家附近就一定下雨吗？',['一定下','要看当地天气'],1,'节气告诉我们一年走到了哪里。今天下不下雨，还得看本地的天气。',1],
 ['春雷一响，为什么有些小虫还没出来？',['地面温度可能还低','昆虫听不见任何声音'],0,'许多昆虫在气温回暖后才逐渐活动。可以分开记下第一声雷和第一次见虫的日子。',2],
 ['夏至想比一比正午的影子，哪种办法更公平？',['换一根更长的杆','同一地点用同一根杆'],1,'把杆、地点和记录方法保持一致，影长的变化才更好比较。',9],
 ['看见花盆托盘里一直泡着水，第一步做什么？',['把托盘水倒掉，检查底孔','再浇一杯水'],0,'盆底长时间积水会影响根部通气。先排水，再检查根区是不是仍很湿。',11],
 ['秋晒遇到阵雨，农家为什么要先收晒匾？',['怕果实颜色变多','防止晒了一半的收成重新变湿'],1,'秋晒是为了让收获物干燥、便于储存。突然返潮就得重新处理。',15],
 ['白露早晨草叶上的露珠主要从哪里来？',['空气中的水汽在凉叶上凝结','草把昨晚喝的水都吐出来了'],0,'晴朗夜间叶面会降温，空气中的水汽可能在叶面凝成露珠。',14],
 ['到了小雪节气，南北各地会在同一天初雪吗？',['会，同一个节气同一种天气','不会，初雪要看位置和实际天气'],1,'纬度、海拔和冷空气都会影响初雪日期。小雪给时令命名，各地的天气有自己的节奏。',19],
 ['古人画消寒图，一天通常填几画或几瓣？',['一画或一瓣','一次填完一整枝'],0,'从冬至数九，把寒冬分成九段。一天填一画或一瓣，八十一天的等待就看得见了。',21]
]
let quizIndex=Math.floor(term/6)*2
function showQuiz(){
 const [question,choices,correct,answer,reading]=quiz[quizIndex]
 const options=homeEl('quizOptions'),feedback=homeEl('quizFeedback'),next=homeEl('quizNext')
 homeEl('quizQuestion').textContent=question
 feedback.replaceChildren();next.hidden=true
 options.replaceChildren(...choices.map((choice,index)=>{
  const button=homeNode('button',choice);button.type='button'
  button.onclick=()=>{
   for(const item of options.children)item.disabled=true
   button.dataset.answer=index===correct?'right':'retry'
   feedback.append(document.createTextNode((index===correct?'答对了！':'再想一想。')+answer+' '),
    homeLink('去看'+termNames[reading]+' →','/learn/story/'+reading+'/overview'))
   next.hidden=false
  }
  return button
 }))
}
homeEl('quizNext').onclick=()=>{quizIndex=(quizIndex+1)%quiz.length;showQuiz();homeEl('quizOptions').firstElementChild.focus()}
function showDiscoveries(){
 const paths=[
  ['读一个节气故事','古人的做法里藏着什么有趣的来历？','/learn/story/'+term+'/overview',term],
  ['种一盆试试看','任选一株，从播种照料到采收。','/simulate',7],
  ['找家乡的节气习惯','问问家人这时会做什么，记下一件有意思的事。','/learn/folk/'+term+'/practice',15]
 ]
 homeEl('discoveryCards').replaceChildren(...paths.map(([title,caption,url,image])=>{
  const card=homeLink('',url,'discoveryCard')
  const art=homeNode('img');art.src='/art/'+image+'.jpg';art.alt='';art.loading='lazy'
  card.append(art,homeNode('strong',title+' →'),homeNode('span',caption))
  return card
 }))
 homeEl('studentDiscovery').hidden=false
 showQuiz()
}
function showQueue(teacher,{classes,tasks}){
 const panel=homeEl('classSummary')
 const visible=(teacher?tasks.filter(t=>t.waiting>0):tasks.filter(t=>t.state!=='closed')).sort((a,b)=>{
  if(teacher)return b.waiting-a.waiting
  const order={revise:0,todo:1,reviewed:2,submitted:3}
  return order[a.state]-order[b.state]||(a.due||'~').localeCompare(b.due||'~')
 })
 const title=teacher?'待评阅报告':'我的任务与反馈'
 const queue=homeNode('ul','', 'hubQueue')
 for(const task of visible.slice(0,5)){
  const li=homeNode('li')
  const label=teacher?task.waiting+' 份待评阅':{revise:'老师请你补充',todo:'等你提交',reviewed:'有老师点评',submitted:'已交，等老师看'}[task.state]
  const params=new URLSearchParams({view:teacher?'review':'tasks',room:task.room,task:task.id})
  li.append(homeLink(task.title,'/classroom?'+params),homeNode('span',task.className+' · '+label+(task.due?' · '+new Date(task.due).toLocaleDateString('zh-CN'):'')))
  queue.append(li)
 }
 const sub=teacher?classes+' 个班级 · '+visible.reduce((sum,t)=>sum+t.waiting,0)+' 份待评阅'
  :classes?classes+' 个已加入班级 · '+tasks.filter(t=>t.state==='todo'||t.state==='revise').length+' 项待完成':'拿到老师给的加入码，就能看到班级任务。'
 panel.replaceChildren(homeNode('h3',title),homeNode('p',sub),visible.length?queue:homeLink(classes?'查看班级任务 →':teacher?'创建班级 →':'输入加入码 →','/classroom'))
}
async function roleHome(){
 try{
  const response=await fetch('/api/profile')
  if(!response.ok)return
  const teacher=(await response.json()).role==='teacher'
  document.body.dataset.audience=teacher?'teacher':'student'
  homeEl('roleTitle').textContent=teacher?'教师工作台':'我的学习角'

  const actions=teacher?[
   ['备课与生成教案','/classroom?view=plan'],['布置任务','/classroom?view=assign'],['查看待评阅','/classroom?view=review'],
   ['分学段任务单','/practice?term='+term],['班级与成果','/portfolio']
  ]:[['我的劳动任务','/classroom?view=tasks'],['我的成果册','/portfolio'],['玩 3D 菜园','/simulate'],['读传统故事','/?topic=story'],['把发现记下来','/?topic=journal']]
  homeEl('roleActions').replaceChildren(...actions.map(([label,url])=>homeLink(label,url)))
  const primary=document.querySelector('.heroPrimary')
  primary.textContent=teacher?'进入教师工作台 ↓':'查看我的任务 ↓';primary.href='#roleHub'
  homeEl('roleHub').hidden=false
  if(!teacher)showDiscoveries()
  homeEl('classSummary').replaceChildren(homeNode('p','正在读取班级任务…'))
  const overview=await fetch('/api/classroom/overview')
  if(!overview.ok)throw Error()
  showQueue(teacher,await overview.json())
 }catch{homeEl('classSummary').replaceChildren(homeLink('打开劳动课堂 →','/classroom'))}
}
roleHome()
