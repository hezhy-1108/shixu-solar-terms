const $=s=>document.querySelector(s)
const seasons=['春','夏','秋','冬']
const rhythm=['春生','夏长','秋收','冬藏']
let terms=[],notes=[],id=0
const status=$('[role=status]')
function selector(parent,items,active,choose){
 const keyboardFocus=parent.contains(document.activeElement)
 parent.replaceChildren(...items.map(([value,label])=>{
  const button=document.createElement('button')
  button.textContent=label
  button.classList.toggle('active',value===active)
  button.setAttribute('aria-pressed',value===active)
  button.onclick=()=>choose(value)
  return button
 }))
 if(keyboardFocus)parent.querySelector('.active')?.focus({preventScroll:true})
}
const topics={farm:'农业生产',health:'医学养生',folk:'日常生活与民俗',story:'传统故事'}
const sources={
 farm:['中国农业博物馆 · 节气与农业文明','https://www.ciae.com.cn/Uploads/nybwg/nybl/essjq/kpwz10.html'],
 health:['国家卫生健康委 · 中国公民健康素养','https://www.nhc.gov.cn/xcs/c100123/202404/c30d31cb877749ce94ce23d2c55ad973/files/1733220375762_77083.pdf'],
 folk:['中国非物质文化遗产网 · 二十四节气专题','https://www.ihchina.cn/solar_terms.html']
}
let topic='farm'
let learnerRole=''
function guideRoute(t){
 const panel=$('#topicPath')
 const entry={
  farm:['查看操作步骤','steps'],
  health:['记一次户外活动','practice'],
  folk:['做一张民俗卡','practice'],
  story:['读本节气的经典故事','read/'+(t.culture.find(item=>item.series)||t.culture[0]).slug]
 }[topic]
 const approaches={
  farm:['从看懂一个农事动作开始','先读新手术语，再选一个自己能完成的操作。记录一条变化，过几天回来比较。'],
  health:['做一次四时观察','选一个晴天或阴天，记下气温、穿着和活动感受。再比较另一种天气。'],
  folk:['问问家里怎么过这个节气','找一位长辈，问清习俗叫什么、在哪做、什么时候开始。把对方的讲法和你的观察分别记下来。'],
  story:['顺着一个问题读故事','读完想一想：这是史书记载、地方习俗，还是民间讲述？看看篇末的出处。']
 }
 const teacher=learnerRole==='teacher'
 const heading=document.createElement('h3'),copy=document.createElement('p')
 heading.textContent=teacher?'课堂使用':'试试看 · '+approaches[topic][0]
 copy.textContent=teacher?'先选一段材料导入，再安排一个可操作或可观察的任务。课后请学生提交一条带日期和地点的证据。':approaches[topic][1]
 const links=[[entry[0],learningUrl(topic,t.id,entry[1])]]
 if(teacher)links.unshift(['用本节气备课','/classroom?view=plan&term='+t.id])
 const workshop={farm:'sprout',health:'kit',folk:'table',story:'exhibit'}[topic]
 links.push([teacher?'选分学段任务单':'打开劳动任务单','/practice?project='+workshop+'&term='+t.id])
 const primer=document.createElement('div')
 primer.append(heading,copy,actionLinks(links))
 const pictures={
  farm:['sow-tools',t.season===2?'harvest-trays':t.season===3?'teacher-prep':'base-watering'],
  health:[['spring-walk','nature-notebook'],['summer-table','spring-walk'],['nature-notebook','persimmon-tray'],['winter-window','winter-reunion']][t.season],
  folk:[lessonArt.story(t),['family-interview','dragon-boat','harvest-trays','winter-reunion'][t.season]],
  story:t.culture.slice(0,2).map(story=>lessonArt.story(t,story.slug))
 }
 panel.replaceChildren(primer)
 if(topic!=='story')panel.append(lessonArt.pair(...pictures[topic]))
}
function show(next){
 id=next
 shiXuTheme.update(id)
 const t=terms[id],s=t.season,lesson=topic==='story'?t.story:t.lesson[topic]
 renderNav(topic)
 selector($('#seasons'),rhythm.map((v,i)=>[i,v]),s,i=>chooseTerm(i*6))
 selector($('#terms'),terms.filter(v=>v.season===s).map(v=>[v.id,v.name]),id,chooseTerm)
 $('#course .intro h1').textContent=t.name
 $('#prev').textContent='← '+terms[(id+23)%24].name
 $('#next').textContent=terms[(id+1)%24].name+' →'
 $('#prev').setAttribute('aria-label','上一个节气，'+terms[(id+23)%24].name)
 $('#next').setAttribute('aria-label','下一个节气，'+terms[(id+1)%24].name)
 $('#sub').textContent=t.subtitle
 $('#plate').textContent=topics[topic]+'　/　'+seasons[s]+'季　第 '+(id+1)+' 节气'
 $('#category').textContent={farm:'田间实践',health:'四时起居',folk:'乡土生活',story:'节令掌故'}[topic]
 $('#title').textContent=lesson[0]
 $('#lead').textContent=['health','story'].includes(topic)?lesson[1]:t[topic]
 guideRoute(t)
 const steps=topic==='story'?[lesson[2]]:topic==='farm'?lesson.slice(1):lesson.at(-1).match(/[^。；]+[。；]?/g)
 $('#steps').replaceChildren(...steps.map((step,i)=>{
   const li=document.createElement('li'),label=document.createElement('b')
   label.textContent=topic==='farm'?['先观察','动手做','再判断'][i]:topic==='story'?'故事':'实践 '+(i+1)
   li.append(label,document.createTextNode(step))
   return li
 }))
 $('#context').textContent={farm:'农时随地区、品种与天气变化。田间操作请结合当地农技指导。',health:'本栏介绍节气文化与日常健康习惯。疾病诊疗和用药请咨询医师。',folk:'习俗有地域差异。记录访谈时，可以一并写下地点与讲述人。',story:''}[topic]
 $('#source').textContent='延伸阅读　'+sources[topic==='story'?'folk':topic][0]+' ↗'
 $('#source').href=sources[topic==='story'?'folk':topic][1]

 $('#course').hidden=false
 $('#journal').hidden=true
 $('#scene').src='/art/'+id+'.jpg'
 const heading=$('#course .intro h1')
 heading.replaceWith(heading.cloneNode(true))
 setPlayer()
 renderStory(t)
 renderPractice(t)
 animateCourse()
 $('#plantLink').hidden=topic!=='farm'
 $('#plantJump').href='/planting#term='+id
 $('#taskJump').href=learningUrl('farm',id,'task')
 $('#write').hidden=topic==='story'
 status.textContent=''
}
function chooseTerm(value){
 const url=new URL(location.href)
 url.searchParams.set('topic',topic)
 url.searchParams.set('term',String(value))
 history.replaceState(null,'',url)
 show(value)
}
function setPlayer(){
 $('#player video')?.pause()
 const t=terms[id],player=document.createElement('video')
 player.controls=true;player.playsInline=true;player.preload='metadata'
 player.poster='/art/'+id+'.jpg';player.src='/media/'+id+'.mp4'
 player.setAttribute('aria-label',t.name+'物候短片')
 $('#player').replaceChildren(player)
 const play=$('#local')
 const syncPlay=()=>{play.textContent=player.paused?'播放短片':'暂停'}
 syncPlay()
 player.addEventListener('play',syncPlay)
 player.addEventListener('pause',syncPlay)
 $('#mediaHint').textContent=t.name+' · 60 秒 · AI 中文旁白 · 中文字幕'
 const menu=$('#filmShelf select'),download=$('#filmShelf a')
 menu.replaceChildren(...terms.map(item=>new Option(item.name,item.id)))
 menu.value=t.id
 menu.onchange=()=>location.assign('/learn/'+topic+'/'+menu.value+'/film')
 download.href=player.src
 download.download='时序-'+t.name+'-AI配音.mp4'
 $('#tv').href=t.lesson.video
 const chapters=['开篇','物候','田间','细看','民俗','回望']
 $('#filmChapters').replaceChildren(...chapters.map((label,index)=>{
   const button=document.createElement('button')
   button.textContent=label
   button.onclick=()=>{
     const seek=()=>{player.currentTime=t.film[index]}
     if(player.readyState)seek()
     else player.addEventListener('loadedmetadata',seek,{once:true})
     player.play().catch(()=>message('短片暂时无法播放，请检查连接并重试。'))
   }
   return button
 }))
 player.addEventListener('timeupdate',()=>{
  const active=t.film.findLastIndex(start=>start<=player.currentTime)
  Array.from($('#filmChapters').children).forEach((item,index)=>{
   if(index===active&&player.currentTime>0)item.setAttribute('aria-current','true')
   else item.removeAttribute('aria-current')
  })
 })
}
function renderNav(active){
 if(!Object.hasOwn(topics,active)){$('#topics').replaceChildren();return}
 selector($('#topics'),Object.entries(topics),active,key=>{
   if(key===active&&!location.pathname.startsWith('/learn/'))return
   location.href='/?topic='+key+'&term='+id
 })
}
function openJournal(){
 $('#player video')?.pause()
 id=shiXuTheme.current()
 $('#noteTerm').value=id
 setNoteTemplate('field')
 $('#course').hidden=true;$('#journal').hidden=false
 if(!$('#journalPicture').childElementCount)$('#journalPicture').replaceChildren(lessonArt.pair('nature-notebook','family-interview'))
 $('#player').replaceChildren()
 renderNav('journal');status.textContent=''
 refreshNotes().catch(()=>message('读取手记失败，请重新打开手记簿。'))
}
async function api(url,options){
 const res=await fetch(url,options)
 if(res.status===401){location.replace('/');throw Error('请登录')}
 if(!res.ok)throw Error('请求失败')
 return res.json()
}
async function refreshNotes(){
 notes=await api('/api/notes')
 renderNotes()
}
function renderNotes(){
 const topicFilter=$('#filterTopic').value,termFilter=$('#filterTerm').value
 const filtered=notes.filter(n=>(!topicFilter||(n.topic||'farm')===topicFilter)&&(!termFilter||n.term===Number(termFilter)))
 $('#count').textContent='共 '+notes.length+' 则 · 当前显示 '+filtered.length+' 则'
 $('#allNotes').disabled=!topicFilter&&!termFilter
 if(!filtered.length){
  const empty=document.createElement('li')
  empty.className='emptyNotes'
  empty.textContent=notes.length?'没有符合筛选条件的手记，试试其他节气。':'还没有手记。写下今天的发现，下一次就可以对照着看了。'
  $('#entries').replaceChildren(empty)
  return
 }
 $('#entries').replaceChildren(...filtered.map(note=>{
   const li=document.createElement('li'),meta=document.createElement('small'),p=document.createElement('p'),del=document.createElement('button')
   meta.textContent=topics[note.topic||'farm']+'　/　'+terms[note.term].name+'　·　'+new Date(note.time).toLocaleDateString('zh-CN')
   p.textContent=note.text;del.textContent='删除';del.className='delete'
   del.onclick=async()=>{
     if(!confirm('删除这则「'+terms[note.term].name+'」手记？'))return
     del.disabled=true
     try{

   await api('/api/notes/'+encodeURIComponent(note.id),{method:'DELETE'})
       await refreshNotes();message('手记已删除')
     }catch{del.disabled=false;message('删除失败，请刷新手记簿后重试。')}
   }
   const picture=document.createElement('img')
   picture.alt='';picture.loading='lazy';picture.src='/art/'+note.term+'.jpg'
   li.append(picture,meta,p,del);return li
 }))
}
let toastTimer
function message(text){status.textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>status.textContent='',3500)}
const noteTemplates={
 field:'日期与地点：\n作物和天气：\n今天怎么做：\n观察到什么：\n复查时间和下一步：',
 plan:'地区与场地：\n准备种什么：\n材料与预算：\n第一次要做什么：\n准备何时复查：',
 health:'时间与天气：\n活动和休息安排：\n实际感受：\n下次准备调整什么：',
 folk:'实践日期与地点：\n习俗或物候：\n我的观察：\n采访对象或资料来源：'
}
let activeTemplate=''
const noteLength=()=>{$('#noteLength').textContent=$('#noteText').value.length+' / 180'}
$('#noteText').oninput=noteLength
$('#noteTopic').onchange=()=>setNoteTemplate($('#noteTopic').value==='farm'?'field':$('#noteTopic').value)
$('#allNotes').onclick=()=>{
 $('#filterTopic').value=''
 $('#filterTerm').value=''
 renderNotes()
}
function setNoteTemplate(key){
 activeTemplate=Object.hasOwn(noteTemplates,key)?noteTemplates[key]:''
 $('#fillNote').hidden=!activeTemplate
 $('#journal textarea').placeholder=activeTemplate||'写下观察地点、做法和发现…'
}
$('#fillNote').onclick=()=>{
 const field=$('#journal textarea')
 if(field.value.trim())return message('已有手记内容，请先保存或清空再填入模板。')
 field.value=activeTemplate;noteLength();field.focus()
 const start=activeTemplate.indexOf('：')+1
 field.setSelectionRange(start,start)
}
$('#journal form').onsubmit=async e=>{
 e.preventDefault()
 const field=$('#journal textarea'),button=$('#journal form button[type=submit]')
 const note={term:Number($('#noteTerm').value),topic:$('#noteTopic').value,text:field.value.trim()}
 if(!note.text||Object.values(noteTemplates).some(template=>template===note.text)){message('请在模板中填入至少一项实际内容。');return}
 button.disabled=true
 try{

   await api('/api/notes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(note)})
   field.value='';noteLength();$('#filterTopic').value='';$('#filterTerm').value=''
   await refreshNotes();message('手记已保存')
 }catch{message('保存失败，请检查服务或浏览器存储后重试。')}
 finally{button.disabled=false}
}
function options(selector,entries){
 $(selector).replaceChildren(...entries.map(([value,label])=>new Option(label,value)))
}
$('#prev').onclick=()=>chooseTerm((id+23)%24)
$('#next').onclick=()=>chooseTerm((id+1)%24)
$('#local').onclick=()=>{
 const video=$('#player video')
 if(!video)return
 if(video.paused)video.play().catch(()=>message('短片暂时无法播放，请检查连接并重试。'))
 else video.pause()
}
$('#write').onclick=()=>{location.href=noteUrl(id,topic,{farm:'field',health:'health',folk:'folk'}[topic])}
$('#filterTopic').onchange=renderNotes
$('#filterTerm').onchange=renderNotes
$('#fullscreen').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{message('可使用浏览器菜单进入全屏。')}
}
document.onfullscreenchange=()=>$('#fullscreen').textContent=document.fullscreenElement?'⛶ 退出全屏':'⛶ 全屏'
let planVersion=0
let fieldCoords=null
function fieldElement(tag,value,className){
 const element=document.createElement(tag)
 if(value)element.textContent=value
 if(className)element.className=className
 return element
}
function renderFieldPlan(p,term){
 const box=$('#planResult')
 const title=fieldElement('h3',p.crop?p.crop+' · '+p.fit:p.fit)
 const summary=fieldElement('p',p.province+' · '+term+'试种参考'+(p.question?' · '+p.question:''),'fine')
 const climate=fieldElement('section','','field-climate')
 climate.append(fieldElement('h4','田块附近气候'))
 if(p.history){
  const h=p.history
  climate.append(fieldElement('p',h.label),
   fieldElement('p','NASA POWER '+h.period+' 年 · 年均温约 '+h.temp+' ℃ · 年降水约 '+h.rain+' 毫米 · 最冷月均温 '+h.cold+' ℃ · 最热月均温 '+h.heat+' ℃','fine'))
 }else climate.append(fieldElement('p',p.climateBasis==='unavailable'?'附近气候数据暂不可用，以下采用区域参考。':'当前按所选区域估算。可用定位获取附近格点的多年数据。','fine'))
 climate.append(fieldElement('p',p.zone+'。'+p.climate))
 if(p.days.length){
  climate.append(fieldElement('h4','近期天气 · Open-Meteo'))
  const week=fieldElement('ul','','field-week')
  for(const day of p.days){
   const item=fieldElement('li')
   item.append(fieldElement('strong',day.date.slice(5)),fieldElement('span',day.min+' 至 '+day.max+' ℃'),fieldElement('span','降水 '+day.rain+' mm'))
   week.append(item)
  }
  climate.append(week)
  const alerts=fieldElement('ul','','field-alerts')
  for(const action of p.weatherActions)alerts.append(fieldElement('li',action))
  climate.append(alerts)
 }else if(fieldCoords)climate.append(fieldElement('p','近期预报暂不可用，播栽前请查看当地天气和实测条件。','fine'))
 const steps=fieldElement('ol','','field-steps')
 for(const {title,detail} of p.steps){
  const entry=fieldElement('li')
  entry.append(fieldElement('strong',title),fieldElement('p',detail))
  steps.append(entry)
 }
 const alternatives=fieldElement('div','','field-alternatives')
 for(const crop of p.alternatives){
  const button=fieldElement('button',crop)
  button.type='button'
  button.onclick=()=>{$('#cropQuery').value=crop;updatePlan()}
  alternatives.append(button)
 }
 const params=new URLSearchParams({term:id,region:p.province,crop:p.crop})
 const actions=[
  ['查看农事练习',learningUrl('farm',id,'task')],
  ['带上作物和地区问候芽','/assistant?'+params],
  ['记下种植计划',noteUrl(id,'farm','plan')]
 ]
 const simulations={'番茄':'tomato','西红柿':'tomato','樱桃番茄':'tomato','黄瓜':'cucumber','青椒':'bell','辣椒':'pepper','茄子':'eggplant','四季豆':'bean','玉米':'corn','萝卜':'radish','土豆':'potato','甘蓝':'cabbage','大葱':'scallion','洋葱':'onion'}
 const simulation=Object.hasOwn(simulations,p.crop)?simulations[p.crop]:['生菜','草莓','薄荷','小白菜','小葱','菠菜','罗勒','紫苏','胡萝卜','豌豆','大蒜','马铃薯','甜玉米'].includes(p.crop)?p.crop:''
 if(simulation)actions.push(['在 3D 菜园练习同类作物','/simulate?'+new URLSearchParams({crop:simulation,term:id})])
 if(p.crop)actions.push(['为这种作物建档','/garden?crop='+encodeURIComponent(p.crop)])
 box.replaceChildren(title,summary,climate,fieldElement('h4','操作步骤'),steps,
  fieldElement('p',p.tier+'。'+p.investment),
  fieldElement('h4','试种备选'),alternatives,actionLinks(actions))
}
async function updatePlan({scroll=false}={}){
 const version=++planVersion
 if(location.pathname!=='/planting')return
 const province=$('#province').value,box=$('#planResult')
 if(!province){box.textContent='选择所在地区，查看当前节气的作物与栽培方法。';return}
 box.textContent='正在生成方案…'
 try{
  const p=await post('/api/plan',{
   province,zone:$('#zone').value,budget:$('#budget').value,term:id,current:id===calendarTerm(),
   crop:$('#cropQuery').value,question:$('#fieldQuestion').value,site:$('#fieldSite').value,
   drainage:$('#fieldDrainage').value,light:$('#fieldLight').value,stage:$('#fieldStage').value,
   area:$('#fieldArea').valueAsNumber,coords:fieldCoords
  })
  if(version!==planVersion)return
  renderFieldPlan(p,terms[id].name)
  if(scroll)box.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  if(fieldCoords)$('#geoMsg').textContent='已定位到'+p.province+'。'+
   (p.history?'已匹配附近多年气候。':'多年气候暂不可用，已采用区域参考。')+
   (p.days.length?'已加载近期预报。':'近期预报暂不可用。')
 }catch{if(version===planVersion)box.textContent='方案加载失败，请检查地区选择并重新生成。'}
}
const post=(url,data)=>api(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
let locationRequest=0
$('#province').onchange=()=>{locationRequest++;fieldCoords=null;$('#zone').value='';$('#locate').disabled=false;$('#geoMsg').textContent='已改为手动选择地区，方案采用区域气候参考。';updatePlan()}
$('#zone').onchange=updatePlan;$('#budget').onchange=updatePlan
$('#locate').onclick=()=>{
 const msg=$('#geoMsg'),button=$('#locate'),request=++locationRequest
 if(!window.isSecureContext){msg.textContent='浏览器定位需要 HTTPS，当前可手动选择地区。';return}
 if(!navigator.geolocation){msg.textContent='当前浏览器无法定位，请手动选择地区。';return}
 button.disabled=true;msg.textContent='等待浏览器授权并获取位置…'
 navigator.geolocation.getCurrentPosition(async({coords})=>{
  try{
   const point={latitude:coords.latitude,longitude:coords.longitude}
   const result=await post('/api/locate',point)
   if(request!==locationRequest)return
   if(!result.province){msg.textContent='当前位置未匹配到支持的地区，请手动选择。';return}
   fieldCoords=point
   $('#province').value=result.province
   $('#zone').value=''
   msg.textContent='定位匹配到'+result.province+'，定位精度约 '+Math.round(coords.accuracy)+' 米。正在查询附近气候和天气。'
   updatePlan()
  }catch{if(request===locationRequest)msg.textContent='位置匹配失败，请手动选择。'}
  finally{if(request===locationRequest)button.disabled=false}
 },error=>{if(request===locationRequest){button.disabled=false;msg.textContent=error.code===1?'未获得位置授权，可手动选择所在地区。':'定位不可用，可手动选择所在地区。'}},{timeout:12000,maximumAge:60000,enableHighAccuracy:false})
}
function renderPlantPage(profile){
 const hash=new URLSearchParams(location.hash.slice(1))
 id=shiXuTheme.current()
 shiXuTheme.update(id)
 options('#cropTerm',terms.map(t=>[t.id,t.name]))
 options('#cropNames',profile.crops.map(c=>[c,c]))
 $('#cropTerm').value=id
 if(profile.regions.includes(hash.get('province')))$('#province').value=hash.get('province')
 $('#cropQuery').value=hash.get('crop')||''
 $('#fieldPicture').replaceChildren(lessonArt.figure(lessonArt.asset('pot-garden')))
 const examples=[
  ['阳台种生菜','生菜','我在北向阳台种生菜，日照较少，怎么准备花盆？','pot'],
  ['雨后救黄瓜','黄瓜','黄瓜刚开花，雨后菜畦积水，今天先做什么？','field'],
  ['试做节水对照','番茄','准备在 6 平方米菜畦做节水对照，预算 100 元。','field']
 ]
 $('#plantStarters').replaceChildren(...examples.map(([label,crop,question,site])=>{
  const item=document.createElement('button');item.type='button';item.textContent=label
  item.onclick=()=>{
   $('#cropQuery').value=crop;$('#fieldQuestion').value=question;$('#fieldSite').value=site
   const photos={生菜:'pot-garden',黄瓜:'leaf-check',番茄:'base-watering'}
   $('#fieldPicture').replaceChildren(lessonArt.figure(lessonArt.asset(photos[crop])))
   $('#fieldQuestion').focus()
  }
  return item
 }))
 $('#course').hidden=true
 $('#planting').hidden=false
 $('#topics').replaceChildren()
 $('#cropTerm').onchange=()=>{id=Number($('#cropTerm').value);updatePlan()}
 $('#fieldForm').onsubmit=e=>{e.preventDefault();updatePlan({scroll:true})}
 updatePlan()
 if(!hash.has('province')&&navigator.permissions){
  navigator.permissions.query({name:'geolocation'}).then(permission=>{
   if(permission.state==='granted'&&!locationRequest)$('#locate').click()
  }).catch(()=>{})
 }
}
function renderPractice(t){
 const container=$('#practice'),nav=$('#chapterNav')
 container.replaceChildren()
 const labels={farm:'田间操作卡',health:'把建议放进今天',folk:'做一张地方民俗卡',story:'连接地方与节令'}
 const index={farm:0,health:1,folk:2,story:2}
 const h=document.createElement('h3'),p=document.createElement('p')
 h.textContent=labels[topic];p.textContent=t.practice[index[topic]]
 container.append(h,p,actionLinks(practicePaths(t,topic)))
 if(topic==='farm'){
  const check=document.createElement('label'),input=document.createElement('input')
  input.type='checkbox';check.append(input,' 已完成这次观察');container.append(check)
 }
 chapterLinks(nav,topic,t.id)
}
function animateCourse(){
 const course=$('#course')
 course.dataset.topic=topic
 course.classList.remove('arrive')
 void course.offsetWidth
 course.classList.add('arrive')
}
function renderStory(t){
 const container=$('#storyExtras')
 container.hidden=topic!=='story'
 if(container.hidden)return
 const dates=['2月4日','2月19日','3月5日','3月20日','4月4日','4月20日','5月5日','5月21日','6月6日','6月21日','7月7日','7月23日','8月7日','8月23日','9月8日','9月23日','10月8日','10月23日','11月7日','11月22日','12月7日','12月22日','1月6日','1月20日']
 const sections=[['历法位置',dates[t.id]+'前后，太阳黄经 '+((315+t.id*15)%360)+'°。具体交节时间逐年变化。'],['农事与物候',t.farm+' '+t.lesson.farm[1]],['饮食与风俗',t.folk+' '+t.lesson.folk[1]],['四时起居',t.lesson.health[1]],['身边的文化观察',t.story[3]]]
 container.replaceChildren(...sections.map(([label,text])=>{const el=document.createElement('section'),h=document.createElement('h3'),p=document.createElement('p');h.textContent=label;p.textContent=text;el.append(h,p);return el}))
 container.prepend(cultureCards(t))
 container.prepend(cultureLibraryLink())
 const calendarSource=document.createElement('a')
 calendarSource.href='https://www.ciae.com.cn/list/zh/solar.html'
 calendarSource.target='_blank';calendarSource.rel='noopener'
 calendarSource.textContent='历法与物候参考 · 中国农业博物馆 ↗'
 container.append(calendarSource)
}
async function init(){
 try{
   const profile=await api('/api/profile')
   learnerRole=profile.role
   document.body.dataset.audience=learnerRole
   options('#province',[['','请选择省级地区'],...profile.regions.map(v=>[v,v])])
   options('#zone',[['','按所在地区自动选择'],...profile.zones])
   terms=await api('/api/terms')
   const entries=terms.map(t=>[t.id,t.name])
   options('#filterTopic',[['','全部板块'],...Object.entries(topics).filter(([k])=>k!=='story')])
   options('#filterTerm',[['','全部节气'],...entries])
   options('#noteTopic',Object.entries(topics).filter(([k])=>k!=='story'));options('#noteTerm',entries)
   if(location.pathname==='/culture'||(location.pathname==='/'&&new URLSearchParams(location.search).get('topic')==='story')){renderCultureLibrary();return}
   if(location.pathname.startsWith('/learn/')){
     const [, ,section,term,chapter,slug]=location.pathname.split('/')
     renderLearning(section,terms[Number(term)],chapter,slug)
     return
   }
   if(location.pathname==='/planting'){renderPlantPage(profile);return}
   if(location.pathname==='/assistant'){
     id=shiXuTheme.current()
     shiXuTheme.update(id)
     $('#course').hidden=true
     $('#askPage').hidden=false
     options('#askTerm',entries)
     $('#askTerm').value=id
     $('#askTerm').onchange=()=>{id=Number($('#askTerm').value)}
     const starters=learnerRole==='teacher'
      ?['这节气有哪些劳动实践可用于课堂？','怎样让学生区分史书记载和民间传说？','我想做盆栽对照，需要记录什么？']
      :['为什么雨水到了也不一定下雨？','黄瓜为什么会开花却不结瓜？','介子推和寒食有什么故事？']
     $('#askStarters').replaceChildren(...starters.map(question=>{
      const item=document.createElement('button');item.type='button';item.textContent=question
      item.onclick=()=>{$('#askInput').value=question;$('#askInput').focus()}
      return item
     }))
     $('#askPicture').replaceChildren(lessonArt.figure(lessonArt.asset('family-interview')))
     renderNav('assistant')
     const params=new URLSearchParams(location.search)
     if(params.get('scope')==='culture'){
       $('#askScope').hidden=false
       $('#askMode').value='web'
       $('#askInput').placeholder='例如：牛郎织女有哪些不同版本？'
       let pending=''
       try{pending=sessionStorage.getItem('shixu-culture-question')||'';sessionStorage.removeItem('shixu-culture-question')}catch{}
       const fragmentQuestion=new URLSearchParams(location.hash.slice(1)).get('ask')
       if(fragmentQuestion){pending=fragmentQuestion;history.replaceState(null,'',location.pathname+location.search)}
       if(pending){$('#askInput').value=pending.slice(0,200);$('#askForm').requestSubmit()}
     }
     if(!$('#askInput').value){
       try{
         const pending=sessionStorage.getItem('shixu-houya-question')
         sessionStorage.removeItem('shixu-houya-question')
         if(pending)$('#askInput').value=pending.slice(0,200)
       }catch{}
     }
     const region=params.get('region'),crop=params.get('crop')
     if(profile.regions.includes(region)&&profile.crops.includes(crop)){
       $('#askMode').value='site'
       $('#askInput').value=region+terms[id].name+'怎么种'+crop+'？'
     }
     $('#askMode').dispatchEvent(new Event('change'))
     return
   }
   const params=new URLSearchParams(location.search)
   if(Object.hasOwn(topics,params.get('topic')))topic=params.get('topic')
   show(shiXuTheme.current())
   if(params.get('topic')==='journal'){
    openJournal()
    const compose=params.get('compose')
    if(['farm','health','folk'].includes(compose)){
      $('#noteTopic').value=compose;$('#noteTerm').value=id
      setNoteTemplate(params.get('template'))
      $('#journal textarea')?.focus()
    }
   }
 }catch{message('课程未能加载，请确认本机服务已启动。')}
}
init()













