(() => {
 if(location.pathname==='/culture'){
  const params=new URLSearchParams(location.search)
  params.set('topic','story')
  history.replaceState(null,'','/?'+params+location.hash)
 }
 const sessionEvent='shixu-session-changed'
 function notify(){
  try{localStorage.setItem(sessionEvent,Date.now()+'-'+Math.random())}catch{}
 }
 function loginComplete(){
  notify()
  if(location.pathname!=='/login'){location.reload();return}
  const raw=new URLSearchParams(location.search).get('returnTo')
  let destination='/'
  if(raw){
   try{
    const url=new URL(raw,location.origin)
    if(url.origin===location.origin&&/^\/(?:$|account$|planting$|assistant$|culture$|practice$|portfolio$|garden$|classroom$|diagnose$|simulate$|learn\/)/.test(url.pathname)){
     destination=url.pathname+url.search+url.hash
    }
   }catch{}
  }
  location.replace(destination)
 }
 window.shixuSession={loginComplete}
 window.addEventListener('storage',event=>{if(event.key===sessionEvent)location.reload()})
 window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})

 const host=document.querySelector('[data-session-menu]')
 if(!host)return
 const groups=[
  {id:'grow',label:'动手实践',items:[
   ['/practice','劳动工坊','sow-tools','按年级和场地选一份劳动任务单。','任务 实验 室内 活动'],
   ['/simulate','3D 菜园','pot-garden','种下第一株菜，和候芽一起观察根叶。','三维 模拟 种植 浇水 游戏'],
   ['/planting','地方种植','base-watering','根据当地气候挑作物、做种植计划。','定位 方案 天气 城市 地区 农业'],
   ['/diagnose','种植问题排查','leaf-check','从叶片、根系和盆土找出异常线索。','种植排查 拍照 AI 发黄 照片 虫害 积水']
  ]},
  {id:'discover',label:'节气图志',items:[
   ['/?topic=farm','农业生产','terrace-plough','跟着农时学播种、田间管理和采收。','节气图志 农事 教学 种植'],
   ['/?topic=story','传统故事','bian-river','读典故、看出处，听一段节气故事。','故事馆 文化 传说 非遗 搜索 经典'],
   ['/?topic=folk','日常生活与民俗','family-interview','问问家人，做一张家乡民俗卡。','习俗 家乡 饮食 民间'],
   ['/?topic=health','医学养生','winter-window','留意气温与身体感受，安排户外劳动。','起居 天气 健康']
  ]},
  {id:'record',label:'课堂与记录',items:[
   ['/classroom','劳动课堂','school-planter','老师备课和点评，学生领任务、交报告。','教师 学生 班级 作业 教案'],
   ['/portfolio','劳动成果册','teacher-prep','汇集工坊作品、成长记录和课堂反馈。','档案袋 点评 打印'],
   ['/garden','作物成长档案','radish-roots','保存照片，比较作物每天的变化。','观察 日记 归档'],
   ['/?topic=journal','实践手记','nature-notebook','用观察、计划或访谈模板记录发现。','笔记 手帐 记录']
  ]}
 ]
 groups.unshift(groups.splice(1,1)[0])

 const help=['/assistant','AI 问答','avatar','请候芽帮你查资料、找种植方法。','AI问答 问候芽 人工智能 助手 问答 搜索']
 window.shixuDirectory={groups,help}
 const page=location.pathname
 const topic=new URLSearchParams(location.search).get('topic')
 const subject=page.split('/')[2]
 const isHome=document.body.classList.contains('homePage')
 const active=page.startsWith('/learn/')
  ?'/?topic='+subject
  :page==='/'&&!isHome?'/?topic='+(topic||'farm'):page
 const topLinks=[['/','首页'],['/?topic=farm','节气图志'],['/practice','劳动工坊'],['/classroom','劳动课堂'],['/portfolio','成果册'],['/assistant','AI 问答']]
 function element(tag,cls,text){
  const node=document.createElement(tag)
  if(cls)node.className=cls
  if(text)node.textContent=text
  return node
 }
 function pathLink(url,label,current=active){
  const link=element('a','',label)
  link.href=url
  if(url===current)link.setAttribute('aria-current','page')
  return link
 }
 const header=host.closest('header')
 const brand=pathLink('/','')
 brand.className='siteMark'
 brand.setAttribute('aria-label','时序首页')
 const emblem=element('i','siteEmblem')
 emblem.setAttribute('aria-hidden','true')
 brand.append(emblem,element('span','','时序'))
 const nav=element('nav','siteNav')
 nav.setAttribute('aria-label','主导航')
 const parent=active.startsWith('/?topic=')&&active!=='/?topic=journal'?'/?topic=farm':active
 for(const [url,label] of topLinks)nav.append(pathLink(url,label,parent))
 const tools=element('div','siteTools')
 const browse=element('button','siteBrowse','全部板块')
 browse.type='button'
 browse.setAttribute('aria-haspopup','dialog')
 const icon=element('i','gridIcon')
 icon.setAttribute('aria-hidden','true')
 browse.prepend(icon)
 const full=header.querySelector('#fullscreen')
 const topics=header.querySelector('#topics')
 if(full){
  full.title='切换全屏'
  tools.append(full)
 }
 tools.append(browse,host)
 header.className='siteHeader'
 header.replaceChildren(brand,nav,tools)
 if(topics){
  topics.classList.add('subjectBar')
  header.after(topics)
 }
 document.querySelector('.practiceDock')?.remove()
 const dialog=element('dialog','siteDirectory')
 dialog.setAttribute('aria-labelledby','siteDirectoryTitle')
 const heading=element('div','directoryHeading')
 const headline=element('h2','','全部板块')
 headline.id='siteDirectoryTitle'
 const close=element('button','closeDirectory','×')
 close.type='button'
 close.setAttribute('aria-label','关闭板块导航')
 heading.append(headline,close)
 const directory=element('div','siteSections')
 for(const group of groups){
  const column=element('section')
  column.append(element('h3','',group.label))
  for(const [url,label,image] of group.items){
   const link=pathLink(url,label)
   const thumbnail=element('img')
   thumbnail.src='/illustrations/'+image+'.jpg'
   thumbnail.alt=''
   thumbnail.loading='lazy'
   link.prepend(thumbnail)
   column.append(link)
  }
  directory.append(column)
 }
 const shortcuts=element('div','siteShortcuts')
 shortcuts.append(pathLink('/','首页'),pathLink(help[0],help[1]),pathLink('/account','账号设置'))
 if(full){
  const expand=element('button','expandPage','全屏')
  expand.type='button'
  expand.onclick=()=>{dialog.close();full.click()}
  document.addEventListener('fullscreenchange',()=>{expand.textContent=document.fullscreenElement?'退出全屏':'全屏'})
  shortcuts.append(expand)
 }
 dialog.append(heading,directory,shortcuts)
 document.body.append(dialog)
 browse.onclick=()=>{menu.open=false;dialog.showModal()}
 close.onclick=()=>dialog.close()
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return
  const rect=dialog.getBoundingClientRect()
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close()
 })
 const guest=host.querySelector('.homeLogin')
 const menu=document.createElement('details')
 menu.className='sessionMenu'
 menu.hidden=true
 const summary=document.createElement('summary')
 const options=document.createElement('div')
 options.className='sessionOptions'
 const settings=document.createElement('a')
 settings.href='/account'
 settings.textContent='账号设置'
 const switchAccount=document.createElement('button')
 const logout=document.createElement('button')
 switchAccount.type=logout.type='button'
 switchAccount.textContent='切换账号'
 logout.textContent='退出登录'
 const status=document.createElement('p')
 status.setAttribute('aria-live','polite')
 options.append(settings,switchAccount,logout,status)
 menu.append(summary,options)
 host.append(menu)
 async function endSession(switching){
  switchAccount.disabled=logout.disabled=true
  status.textContent=''
  try{
   const response=await fetch('/api/logout',{method:'POST'})
   if(!response.ok)throw Error()
   notify()
   const here=location.pathname+location.search+location.hash
   location.replace(switching?'/login?'+new URLSearchParams({returnTo:here}):'/')
  }catch{
   status.textContent='操作未完成，请重试。'
   switchAccount.disabled=logout.disabled=false
  }
 }
 switchAccount.onclick=()=>endSession(true)
 logout.onclick=()=>endSession(false)
 menu.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.open){menu.open=false;summary.focus()}
 })
 document.addEventListener('click',event=>{
  if(menu.open&&!menu.contains(event.target))menu.open=false
 })
 fetch('/api/profile').then(async response=>{
  if(!response.ok)return
  const profile=await response.json()
  const role=profile.role==='teacher'?'教师':'学生'
  summary.title=profile.name+' · '+role
  summary.replaceChildren(element('span','sessionName',profile.name),element('span','sessionRole',role))
  if(guest)guest.hidden=true
  menu.hidden=false
 }).catch(()=>{})
})()
