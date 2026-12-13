const chapterNames={
 farm:{overview:'农事导读',observe:'田间观察',steps:'动手实操',judge:'结果判断',terms:'新手术语',task:'劳动实践任务',film:'节气影像'},
 health:{overview:'时令与起居',practice:'日常行动与记录',film:'节气影像'},
 folk:{overview:'地方习俗',practice:'民俗采集与展示',film:'节气影像'},
 story:{overview:'节令故事',calendar:'历法与物候',practice:'乡土文化观察',film:'节气影像'}
}
const farmReferences=[
 ['北方春季蔬菜生产管理技术指导','https://www.agri.cn/sc/nszd/202603/t20260302_8815925.htm'],
 ['水稻生产技术意见','https://www.agri.cn/zx/nyyw/202604/t20260427_8831734.htm'],
 ['小麦中后期防灾技术意见','https://www.agri.cn/sc/nszd/202604/t20260403_8825492.htm'],
 ['夏季蔬菜生产技术指导','https://www.agri.cn/zx/zxfb/202506/t20250623_8743492.htm'],
 ['小麦秋冬种技术意见','https://www.agri.cn/sc/nszd/202509/t20250918_8768573.htm'],
 ['冬季日光温室蔬菜生产技术指导','https://www.amic.agri.cn/secondLevelPage/info/3/214764']
]
const farmRefIndex=[0,0,0,0,0,0,1,2,2,3,3,3,3,1,1,1,4,4,4,5,5,5,5,0]
function learningUrl(section,term,chapter){return '/learn/'+section+'/'+term+'/'+chapter}
function storyUrl(term,slug){return learningUrl('story',term,'read/'+slug)}
function storyElement(tag,text,classes){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(classes)el.className=classes
 return el
}
function cultureCards(t,omit){
 const section=storyElement('section','','cultureCards')
 const list=storyElement('div','','cultureCardGrid')
 for(const story of t.culture){
  if(story.slug===omit)continue
  const card=storyElement('a','','cultureCard')
  card.href=storyUrl(t.id,story.slug)
  card.append(lessonArt.image(lessonArt.story(t,story.slug),true),storyElement('span',story.kind,'cultureGenre'),storyElement('h3',story.title),
   storyElement('p',story.intro),storyElement('span','阅读全文 →','cultureRead'))
  list.append(card)
 }
 section.append(storyElement('h2',omit?'同节气继续读':t.id===4?'清明与寒食专题':t.name+'故事与专题'),list)
 return section
}
function cultureLibraryLink(){
 const link=storyElement('a','全部传统故事 →','cultureLibraryLink')
 link.href='/?topic=story'
 return link
}
function renderCultureLibrary(){
 const shell=$('#learningPage'),course=$('#course')
 topic='story'
 const requestedTerm=new URLSearchParams(location.search).get('term')
 id=terms.find(t=>String(t.id)===requestedTerm)?.id??shiXuTheme.current()
 renderNav(topic)
 course.dataset.topic=topic
 for(const node of course.children)node.hidden=node!==shell
 shell.hidden=false
 shell.classList.add('culturePage','cultureLibrary')
 shiXuTheme.update(id)
 document.title='传统故事 · 节气图志 · 时序'
 const hero=storyElement('div','','learningHero cultureHero')
 const art=storyElement('img');art.src='/art/'+id+'.jpg';art.alt=''
 hero.append(art,storyElement('p','节气图志 · 二十四节气'),storyElement('h1','传统故事'),
  storyElement('p','按人物、节气或地方习俗找故事，也可以请候芽联网查资料。'))
 const featured=storyElement('a','','storyFeature')
 hero.append(featured)
 function feature(index){
  const t=terms[index]
  const item=t.culture.find(story=>story.series)||t.culture[0]
  featured.href=storyUrl(index,item.slug)
  featured.replaceChildren(storyElement('small',t.name+' · 推荐阅读'),storyElement('strong',item.title),storyElement('span','读这篇故事 →'))
  art.src=lessonArt.story(t,item.slug).url
  shiXuTheme.update(index)
 }
 feature(id)
 const area=storyElement('div','','learningBody cultureBody libraryBody')
 const form=storyElement('form','','libraryForm')
 const field=storyElement('input');field.type='search';field.maxLength=200
 field.placeholder='例如：介子推、嫦娥奔月、小雪打糍粑'
 const season=storyElement('select');season.append(new Option('全部节气',''),...terms.map(term=>new Option(term.name,term.id)))
 const genre=storyElement('select');genre.append(new Option('全部类别',''))
 const label=(text,input)=>{const wrapper=storyElement('label',text);wrapper.append(input);return wrapper}
 const go=storyElement('button','搜索故事','action');go.type='submit'
 const ask=storyElement('button','让候芽联网找','libraryAsk');ask.type='button'
 const filters=storyElement('div','','libraryFilters')
 filters.append(label('节气',season),label('类别',genre),go,ask)
 form.append(label('故事、人物或地名',field),filters)
 const examples=storyElement('div','','libraryExamples')
 for(const query of ['介子推','寒食','龙抬头','牛郎织女','冬至饺子']){
  const button=storyElement('button',query);button.type='button'
  button.onclick=()=>{shelf='all';field.value=query;season.value='';genre.value='';form.requestSubmit()}
  examples.append(button)
 }
 const resultsBar=storyElement('div','','resultsBar')
 const status=storyElement('p','','libraryCount');status.setAttribute('aria-live','polite')
 const clear=storyElement('button','清除筛选','resetLibrary')
 clear.type='button'
 clear.hidden=true
 clear.onclick=()=>{
  field.value=''
  season.value=''
  genre.value=''
  initialCategory=''
  shelf='all'
  field.focus({preventScroll:true})
  refresh()
 }
 resultsBar.append(status,clear)
 const cards=storyElement('div','','cultureCardGrid libraryGrid')
 const more=storyElement('button','显示更多故事','libraryAsk');more.type='button';more.hidden=true
 const shelves=storyElement('div','','shelves')
 const shelfOptions=[['all','全部故事'],['classic','节气读经典'],['spring','春生'],['summer','夏长'],['autumn','秋收'],['winter','冬藏']]
 const seasonIndex=['spring','summer','autumn','winter']
 let shelf=new URLSearchParams(location.search).get('shelf')
 if(!shelfOptions.some(([value])=>value===shelf))shelf='all'
 for(const [value,label] of shelfOptions){
  const button=storyElement('button',label)
  button.type='button'
  button.dataset.shelf=value
  button.onclick=()=>{
   shelf=value
   if(shelf!=='classic')season.value=''
   refresh()
  }
  shelves.append(button)
 }
 const controls=storyElement('div','','storySearch')
 controls.append(form,examples)
 const guide=storyElement('a','','cultureLibraryLink')
 area.append(guide,controls,shelves,resultsBar,cards,more)
 shell.replaceChildren(hero,area)
 const params=new URLSearchParams(location.search)
 field.value=(params.get('q')||'').slice(0,200)
 if(terms.some(term=>String(term.id)===params.get('term')))season.value=params.get('term')
 let initialCategory=(params.get('category')||'').slice(0,24)
 let generation=0,list=[],shown=0
 function extend(){
  for(const result of list.slice(shown,shown+12)){
   const card=storyElement('a','','cultureCard')
   card.href=result.url
   const slug=result.url.split('/').pop()
   card.append(lessonArt.image(lessonArt.story(terms[result.term],slug),true),storyElement('span',result.termName+' · '+(result.series||result.kind),'cultureGenre'),storyElement('h3',result.title),
    storyElement('p',result.intro),storyElement('span',result.source||'','librarySource'),storyElement('span','阅读全文 →','cultureRead'))
   cards.append(card)
  }
  shown+=12;more.hidden=shown>=list.length
 }
 more.onclick=()=>{
  const previous=cards.children.length
  extend()
  cards.children[previous]?.focus({preventScroll:true})
  cards.children[previous]?.scrollIntoView({block:'nearest'})
 }
 async function refresh(){
  const version=++generation
  status.textContent='正在查找故事…'
  const query=new URLSearchParams()
  for(const [key,value] of [['q',field.value.trim()],['term',season.value],['category',initialCategory||genre.value]])if(value)query.set(key,value)
  try{
   if(shelf!=='all')query.set('shelf',shelf)
   clear.hidden=!query.size
   for(const tab of shelves.children)tab.setAttribute('aria-pressed',String(tab.dataset.shelf===shelf))
   const data=await api('/api/culture/search?'+query)
   if(version!==generation)return
   if(genre.options.length===1)genre.append(...data.categories.map(category=>new Option(category,category)))
   if(initialCategory){
    if(data.categories.includes(initialCategory))genre.value=initialCategory
    initialCategory=''
   }
   history.replaceState(null,'','/?topic=story'+(query.size?'&'+query:''))
   list=data.results.filter(item=>{
    if(shelf==='classic')return Boolean(item.series)
    return shelf==='all'||seasonIndex[Math.floor(item.term/6)]===shelf
   })
   if(!field.value.trim()&&!season.value){
    // 同一节气的不同篇目分轮摆放，便于先浏览各个节气。
    const distributed=[]
    const order=terms.map(t=>list.filter(item=>item.term===t.id))
    const longest=Math.max(...order.map(group=>group.length))
    for(let i=0;i<longest;i++)for(const group of order)if(group[i])distributed.push(group[i])
    list=distributed
   }
   const spotlight=season.value!==''?Number(season.value):seasonIndex.includes(shelf)?seasonIndex.indexOf(shelf)*6:id
   id=spotlight
   feature(spotlight)
   guide.href=learningUrl('story',id,'overview')
   guide.textContent='走进'+terms[id].name+'专题 · 历法、物候与影像 →'
   shown=0;cards.replaceChildren()
   status.textContent=list.length?'找到 '+list.length+' 篇 · 全库 '+data.all+' 篇':'没有找到对应故事。可以换人物名、地名或节气，也可请候芽联网查找。'
   extend()
  }catch{if(version===generation){more.hidden=true;status.textContent='搜索暂不可用，请稍后重试。'}}
 }
 form.onsubmit=event=>{event.preventDefault();refresh()}
 season.onchange=()=>{if(shelf!=='classic')shelf='all';refresh()}
 genre.onchange=refresh
 ask.onclick=()=>{
  const query=field.value.trim()
  if(!query){field.focus();status.textContent='先输入你想了解的故事或问题。';return}
  const selectedTerm=season.value||String(id)
  let fragment=''
  try{sessionStorage.setItem('shixu-culture-question',query)}catch{fragment='#'+new URLSearchParams({ask:query})}
  location.href='/assistant?'+new URLSearchParams({scope:'culture',term:selectedTerm})+fragment
 }
 refresh()
}
function cultureControls(t){
 const row=storyElement('div','','cultureControls'),label=storyElement('label','切换节气')
 const picker=storyElement('select')
 for(let season=0;season<4;season++){
  const group=storyElement('optgroup');group.label=seasons[season]+'季'
  group.append(...terms.filter(term=>term.season===season).map(term=>new Option(term.name,term.id)))
  picker.append(group)
 }
 picker.value=t.id
 picker.onchange=()=>location.assign(learningUrl('story',picker.value,'overview'))
 label.append(picker)
 const pause=storyElement('button','','cultureMotion')
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
 pause.type='button'
 const apply=()=>{
  const paused=shiXuTheme.motionPaused()
  pause.disabled=reduceMotion.matches
  pause.textContent=reduceMotion.matches?'跟随系统减少动态效果':paused?'播放背景动效':'暂停背景动效'
  pause.setAttribute('aria-pressed',String(paused))
 }
 pause.onclick=()=>{shiXuTheme.setMotionPaused(!shiXuTheme.motionPaused());apply()}
 reduceMotion.addEventListener('change',apply)
 apply()
 row.append(label,cultureLibraryLink(),pause)
 return row
}
function appendCultureArticle(body,t,story){
 body.classList.add('cultureReading')
 const tools=storyElement('div','','readerTools')
 const length=story.sections.reduce((n,[heading,text])=>n+heading.length+text.length,story.intro.length)
 tools.append(storyElement('span',(story.series||story.kind)+' · 约 '+Math.ceil(length/250)+' 分钟'))
 function control(label,handler){
  const b=storyElement('button',label)
  b.type='button';b.onclick=handler
  tools.append(b)
  return b
 }
 const large=control('大字阅读',()=>{
  const on=body.classList.toggle('largeText')
  large.textContent=on?'标准字号':'大字阅读'
  large.setAttribute('aria-pressed',String(on))
 })
 const focus=control('专注阅读',()=>{
  const on=document.body.classList.toggle('readingFocus')
  focus.textContent=on?'退出专注':'专注阅读'
  focus.setAttribute('aria-pressed',String(on))
 })
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&document.body.classList.contains('readingFocus'))focus.click()
 })
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  const speech=window.speechSynthesis
  let sequence=0
  const listen=control('听故事',()=>{
   const token=++sequence
   speech.cancel()
   if(listen.dataset.playing==='true'){
    listen.dataset.playing='false';listen.textContent='听故事';return
   }
   const lines=[story.title,story.intro,...story.sections.flat()].flatMap(line=>line.match(/[^。！？]+[。！？]?/g)||[line])
   listen.dataset.playing='true'
   listen.textContent='停止朗读'
   function next(){
    if(sequence!==token)return
    if(!lines.length){listen.dataset.playing='false';listen.textContent='听故事';return}
    const sentence=new SpeechSynthesisUtterance(lines.shift())
    sentence.lang='zh-CN';sentence.rate=.93
    sentence.onend=next
    sentence.onerror=()=>{
     if(sequence===token){listen.dataset.playing='false';listen.textContent='朗读不可用 · 重试'}
    }
    speech.speak(sentence)
   }
   next()
  })
  addEventListener('pagehide',()=>{sequence++;speech.cancel()})
 }
 control('打印',()=>window.print())
 const progress=storyElement('progress')
 progress.max=1;progress.value=0;progress.setAttribute('aria-label','阅读进度')
 tools.append(progress)
 const measure=()=>{
  const last=body.querySelector('.cultureReferences')
  const top=body.getBoundingClientRect().top
  if(last)progress.value=(innerHeight-top)/Math.max(1,last.getBoundingClientRect().top-top)
 }
 window.addEventListener('scroll',measure,{passive:true})
 window.addEventListener('resize',measure)
 requestAnimationFrame(measure)
 body.append(tools)
 const opening=storyElement('div','','cultureOpening')
 const overview=storyElement('div')
 overview.append(storyElement('p',story.intro,'cultureLead'))
 if(story.sections.length>=3){
  const toc=storyElement('nav','','cultureToc')
  toc.setAttribute('aria-label','文章目录')
  story.sections.forEach(([heading],i)=>{
   const link=storyElement('a',heading);link.href='#reading-'+(i+1);toc.append(link)
  })
  overview.append(toc)
 }
 opening.append(overview,lessonArt.figure(lessonArt.story(t,story.slug)))
 body.append(opening)
 story.sections.forEach(([heading,text],i)=>{
  const section=storyElement('section')
  section.id='reading-'+(i+1)
  section.append(storyElement('h2',heading),storyElement('p',text))
  if(story.slug==='jie-zitui'&&i===3){
   section.append(lessonArt.figure({...lessonArt.asset('willow-kite'),
    caption:'清明插柳和踏青的风俗示意。摆在这一节旁边，便于比较山中传说与后来在村落里流传的节俗。'}))
  }
  body.append(section)
 })
 const references=storyElement('section','','cultureReferences')
 const list=storyElement('ul')
 for(const [name,url] of story.sources){
  const item=storyElement('li'),link=storyElement('a',name+' ↗')
  link.href=url;link.target='_blank';link.rel='noopener';item.append(link);list.append(item)
 }
 references.append(storyElement('h2','出处与延伸阅读'),list)
 const exercise=storyElement('section','','readerActivity')
 const teacher=learnerRole==='teacher'
 exercise.append(storyElement('h2',teacher?'带进课堂':'讲给同桌听'),
  storyElement('p',teacher?'请学生选一个情节画成展签，标明是传说、诗文还是史料。交换展签，请同伴找出支持画面的原文。':'选出最想画的一个场景。你会在图旁写哪一句话，告诉别人它出自哪里？'),
  actionLinks([[teacher?'用故事小展任务单布置活动':'制作故事小展','/practice?project=exhibit&term='+t.id],['再读一篇'+t.name+'故事','/?topic=story&term='+t.id]]))
 body.append(references,exercise,cultureCards(t,story.slug))
}
function chapterLinks(node,section,term,current){
 node.replaceChildren(...Object.entries(chapterNames[section]).map(([key,label])=>{
  const link=document.createElement('a')
  link.href=learningUrl(section,term,key);link.textContent=label
  if(key===current)link.setAttribute('aria-current','page')
  return link
 }))
}
function noteUrl(term,section,template){
 return '/?'+new URLSearchParams({term,topic:'journal',compose:section,template})+'#journal'
}
function practicePaths(t,section){
 const choices={
  farm:[['开始一次节气实践','farm','task'],['先安排户外活动','health','practice'],['认识相关农谚与故事','story','overview']],
  health:[['回到本节气的农事任务','farm','task'],['看具体起居练习','health','practice']],
  folk:[['把家乡做法做成民俗卡','folk','practice'],['追溯这个节气的故事','story','overview']],
  story:[['做一次本地物候观察','story','practice'],['看这个节气的农事任务','farm','task'],['比较家乡习俗','folk','practice']]
 }
 const result=choices[section].map(([label,topic,chapter])=>[label,learningUrl(topic,t.id,chapter)])
 const project={farm:'water',health:'kit',folk:'table',story:'exhibit'}[section]
 result.push(['打开配套劳动任务单','/practice?project='+project+'&term='+t.id])
 return result
}
function actionLinks(links){
 const row=document.createElement('div');row.className='practiceLinks'
 for(const [label,url] of links){
  const a=document.createElement('a');a.textContent=label+' →';a.href=url;row.append(a)
 }
 return row
}
function appendTask(body,t,add){
 const [,observe,steps,judge]=t.guide
 add('任务目标',t.lesson.farm[0]+'。完成一次可复查的实操或观察，写下一个结果和下一步。')
 add('1　先选地点和条件',observe)
 add('2　做一次并记录',steps)
 add('3　复查结果',judge)
 add('动手前的天气和活动安排',t.practice[1])
 body.append(actionLinks([['查看本节气的活动安排',learningUrl('health',t.id,'practice')],['查适合当地的种植方案','/planting#term='+t.id],['用农事模板写手记',noteUrl(t.id,'farm','field')]]))
 const details=document.createElement('details'),summary=document.createElement('summary')
 summary.textContent='劳动课教师 · 组织与评价'
 const p=document.createElement('p')
 p.textContent='课前请学生读任务和两个术语，确认材料、天气和场地。课上两人一组，一人操作或观察，一人记录。课后提交初测与复查记录。检查四项：条件写清楚、步骤能复述、结果有证据、下一步有理由。田间条件不足时，可用校内盆栽做同类观察，或比较同地点两次照片。'
 details.append(summary,p);body.append(details)
 body.append(actionLinks([['在劳动课堂布置本任务','/classroom?term='+t.id],['用成长档案持续记录','/garden'],['遇到种植问题时排查','/diagnose']]))
}
function renderLearning(section,t,chapter,slug){
 const reading=section==='story'&&chapter==='read'?t.culture.find(story=>story.slug===slug):null
 if(!reading&&!Object.hasOwn(chapterNames[section]||{},chapter))chapter='overview'
 const shell=$('#learningPage'),course=$('#course')
 course.dataset.topic=section;shell.hidden=false
 for(const node of course.children)if(node!==shell)node.hidden=true
 topic=section;id=t.id
 renderNav(section)
 const headline=reading?.title||chapterNames[section][chapter]
 document.title=t.name+' · '+headline+' | 时序'
 const create=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el}
 const back=create('a',reading?'← '+t.name+'故事目录':'← '+topics[section]+' · '+t.name)
 back.href=reading?learningUrl('story',t.id,'overview'):'/?term='+t.id+'&topic='+section
 const hero=create('div'),art=create('img')
 hero.className='learningHero'
 const categoryCover=section==='farm'&&chapter!=='film'?'terrace-plough':
  section==='health'&&chapter!=='film'?['spring-walk','summer-table','nature-notebook','winter-window'][t.season]:
  section==='folk'&&chapter==='practice'?'family-interview':null
 art.src=reading?lessonArt.story(t,reading.slug).url:categoryCover?lessonArt.asset(categoryCover).url:'/art/'+t.id+'.jpg';art.alt=''
 const title=create('h1',headline)
 hero.append(art,create('p',t.name+'　/　'+topics[section]),title)
 const motif=create('span');motif.className='solar-label';motif.setAttribute('data-solar-label','');hero.append(motif)
 const nav=create('nav');nav.className='learningNav';nav.setAttribute('aria-label','同一节气的专题')
 chapterLinks(nav,section,t.id,chapter)
 const body=create('article');body.className='learningBody'
 if(section==='story'){
  shell.classList.add('culturePage')
  hero.classList.add('cultureHero')
  body.classList.add('cultureBody')
  if(reading)hero.append(storyElement('span',reading.kind,'cultureHeroGenre'))
 }
 const add=(title,text)=>{const part=create('section');part.append(create('h2',title),create('p',text));body.append(part)}
 const reference=(label,url)=>{
  const link=create('a',label+' ↗');link.href=url;link.target='_blank';link.rel='noopener';body.append(link)
 }
 const lesson=section==='story'?t.story:t.lesson[section]
 if(reading)appendCultureArticle(body,t,reading)
 else if(chapter==='film'){
  setPlayer()
  body.append($('#player'),$('#filmChapters'),$('#mediaHint'),$('#filmShelf'),$('#tv'))
 }else if(section==='farm'){
  const [glossary,observe,steps,judge]=t.guide
  if(chapter==='task')appendTask(body,t,add)
  if(chapter==='overview'){
   add(lesson[0],t.farm)
   add('适合谁来做',lesson[1])
   add('先确认能否开始',observe)
   reference('查询当地品种、季节与投入方案','/planting#term='+t.id)
  }
  if(chapter==='observe'){
   add('选一个可重复观察的位置',observe)
   add('观察对象与背景',lesson[1])
   add('记在观察表里','日期、地块或容器编号、作物品种、天气、样本数、照片。复查时使用同一点位与相近的时段。')
  }
  if(chapter==='steps'){
   add('准备材料及条件',observe)
   add('操作顺序',steps)
   add('课堂或阳台怎么做',t.practice[0])
   add('做完后怎样复查',judge)
  }
  if(chapter==='judge'){
   add('验收与下一步',judge)
   add('田间复核',lesson[3])
   add('复核记录','首次记录与复测记录并列，写下仍不确定的因素。对施肥、用药、采收或设施等决策，应结合当地农技意见。')
  }
  if(chapter==='terms'){
   for(const pair of glossary.split('｜'))add(...pair.split('='))
   add('认得术语以后',steps)
  }
  reference(...farmReferences[farmRefIndex[t.id]])
 }else if(section==='health'){
  add(lesson[0],lesson[1])
  if(chapter==='practice'){
   add('结合本节气的农事活动',t.lesson.farm[0]+'。'+t.practice[1])
   add('先安排一次可完成的行动',lesson[2])
   add('怎样观察和比较',t.practice[1])
   add('实践记录','保存实际做过的行动、当天环境与身体感受。复查时尽量保持记录条件一致。')
  }
  reference(...sources.health)
 }else if(section==='folk'){
  add(lesson[0],t.folk)
  if(chapter==='practice'){
   add('具体做法',lesson[1])
   add('如何整理素材',t.practice[2])
   body.append(actionLinks([['用民俗采集模板写手记',noteUrl(t.id,'folk','folk')]]))
   add('交付一页民俗卡','写下活动名称、地点、采访或资料来源、当地做法及其变化。分别注明亲眼见到和转述的材料。')
  }else add('从地方走进习俗',t.story[2])
  reference(...sources.folk)
 }else{
  add(lesson[0],chapter==='overview'?lesson[2]:lesson[1])
  if(chapter==='practice'){
   add('走出页面完成一次观察',lesson[3])
   add('留下可分享的地方记录',t.practice[2])
   add('怎么写清证据','分开记书上怎么说、当地人怎么讲、自己实际看到了什么。为访谈、照片和阅读材料分别标日期与出处。')
   body.append(actionLinks([['用民俗记录模板保存观察',noteUrl(t.id,'folk','folk')]]))
  }else if(chapter==='calendar'){
   add('怎样找到这个节气','太阳视黄经到达 '+((315+t.id*15)%360)+'°时交节。可翻查当年历书，比较交节日期，并用自己的物候记录对照。')
   add('物候与地方农事',t.farm+' '+t.lesson.farm[1])
  }else{
   add('为何在此时出现',lesson[1])
   add('与今日生活的连接',t.folk)
  }
  if(chapter==='overview')body.prepend(cultureCards(t))
  reference('中国农业博物馆 · 二十四节气','https://www.ciae.com.cn/list/zh/solar.html')
  reference(...sources.folk)
 }
 if(chapter==='practice'&&section==='health')body.append(actionLinks([['用起居观察模板写手记',noteUrl(t.id,'health','health')]]))
 if(!reading&&chapter!=='film'&&section!=='story'){
  const farm={observe:['leaf-check','radish-roots'],judge:['leaf-check','nature-notebook'],steps:['sow-tools','base-watering'],
   terms:['sow-tools','rice-waterwheel'],task:['school-planter','nature-notebook'],overview:['school-planter','sow-tools']}
  const health=['spring-walk','summer-table','nature-notebook','winter-window'][t.season]
  const visual=section==='farm'?lessonArt.pair(...farm[chapter]):section==='health'?lessonArt.pair(health,health==='nature-notebook'?'persimmon-tray':'nature-notebook'):
   lessonArt.pair({...lessonArt.story(t),caption:'把'+t.name+'节气画和本地风俗对照，找出可以去采访或观察的一个细节。'},chapter==='practice'?'nature-notebook':'family-interview')
  visual.classList.add('chapterFigure')
  body.prepend(visual)
 }
 body.append(actionLinks(practicePaths(t,section).filter(([,url])=>url!==learningUrl(section,t.id,chapter))))
 const footer=create('div');footer.className='learningPager'
 for(const shift of [-1,1]){
  const next=terms[(t.id+24+shift)%24],link=create('a',(shift<0?'← ':'')+next.name+(shift>0?' →':''))
  link.href=learningUrl(section,next.id,reading?'overview':chapter);footer.append(link)
 }
 const sectionControls=section==='story'?cultureControls(t):null
 if(sectionControls)sectionControls.prepend(back)
 else nav.prepend(back)
 if(reading)nav.classList.add('readingTopics')
 shell.replaceChildren(hero,...(sectionControls?[sectionControls]:[]),nav,body,footer)
 shiXuTheme.update(t.id)
}


