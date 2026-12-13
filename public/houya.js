(() => {
 const qs=selector=>document.querySelector(selector)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const path=location.pathname
 // The simulator has its own full-size, crop-aware companion.
 if(path==='/simulate')return
 const assistantPage=path==='/assistant'
 const small=matchMedia('(max-width: 680px)')
 const markup=(tag,text,cls)=>{
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(cls)el.className=cls
  return el
 }
 const action=(label,handler,cls)=>{
  const button=markup('button',label,cls);button.type='button';button.onclick=handler;return button
 }
 function addModel(parent,portrait){
  if(window.houyaSprite)return window.houyaSprite.mount(parent,portrait)
  const canvas=markup('canvas','','houyaCanvas '+(portrait?'houyaPortrait':'houyaMini'))
  const size=portrait?320:144
  canvas.width=size;canvas.height=size
  canvas.setAttribute('aria-hidden','true')
  const model=window.houyaModel?.mount(canvas)
  if(model){parent.append(canvas);return model}
  const image=markup('img','','houyaFallback '+(portrait?'houyaPortrait':'houyaMini'))
  image.src='/houya.png';image.alt=portrait?'候芽，头顶双叶的节气精灵':''
  parent.append(image)
  return null
 }
 function context(){
  const topic=qs('#course')?.dataset.topic||new URLSearchParams(location.search).get('topic')
  const modules={
   '/culture':['想找哪一个典故？我可以带你查人物和出处。','介子推和寒食有什么关系？', '/?topic=story'],
   '/planting':['想知道这儿适合种什么？告诉我作物和所在地区。','阳台种生菜要准备什么？','/planting'],
   '/practice':['今天能用哪些材料做一次小实验？','只有纸笔和一把尺子，怎样记录小苗的变化？','/garden'],
   '/portfolio':['想把哪一次劳动讲给大家听？','怎样用前后两次观察记录，说明我做了什么、发现了什么？','/practice'],
   '/diagnose':['要一起找找叶片发黄的原因吗？','叶片发黄时先看哪里？','/diagnose#photoLab'],
   '/classroom':['在准备教案，还是找老师布置的任务？','一份劳动实践报告应该记录哪些内容？','/classroom'],
   '/garden':['要把今天的生长变化记下来吗？','种植观察记录应该记哪些事？','/garden'],
   '/account':['想回到节气课程或找一个实践任务吗？','怎样开始一次节气观察？','/'],
   story:['想知道故事还有哪种讲法吗？','怎样区分古籍记载和民间传说？', '/?topic=story'],
   folk:['想问家乡的节气习惯怎么记录吗？','怎样采访家人做一张民俗卡？', '/?topic=story'],
   health:['想把今天的天气和自己的感受一起记下来吗？','怎样写一份起居观察记录？','/?topic=journal'],
   farm:['要我帮你看懂一个农事步骤吗？','第一次播种要观察和记录什么？','/planting'],
   journal:['手记不知道从哪写起？我可以帮你列提纲。','实践手记可以写哪些细节？','/?topic=journal']
  }
  const route=path.startsWith('/learn/')?path.split('/')[2]:path
  return modules[route]||modules[topic]||['今天想探索哪个节气？','现在可以做哪些节气观察？', '/?topic=story']
 }
 const setTerm=()=>Number(qs('#askTerm')?.value||document.documentElement.dataset.solar||window.calendarTerm?.()||0)
 function leafCard(){
  const card=markup('div','','houyaLeafCard')
  card.hidden=true
  const header=markup('strong')
  const suggestion=markup('p')
  const link=markup('a','打开这个节气的故事 →')
  card.append(header,suggestion,link)
  return {card,show(){
   const current=window.houyaSprite.seasonal(setTerm())
   card.style.setProperty('--leaf-paper',current.shade)
   header.textContent=current.mark+' '+current.name+' · '+current.motif+'叶签'
   suggestion.textContent=current.activity;link.href=current.link;card.hidden=false
  }}
 }
 function practiceGame(model){
  // Discuss one decision at a time. A retry gives a clue, without a score or a timer.
  const situations=[
   ['小苗今天有多高？明天还要比较，尺子放在哪儿？','从土面量到苗顶','从花盆底量到苗顶','从手指量到最高处','找一个每次都能对齐的起点，量出土面以上的高度。'],
   ['两盆豆苗要比一比光照的影响，怎样浇水？','两盆约定相同的水量和时间','向阳的一盆加倍浇水','每天轮流只浇一盆','想知道光照的影响，就尽量让其他条件一样。'],
   ['记录一周的叶片变化，怎样拍照方便比较？','同一角度拍，旁边放一把尺','每天用不同滤镜','只拍长得最快的一天','照片里保留相同的参照物，前后的大小才容易比较。'],
   ['突然下雨，今天没法去花坛。观察表怎样写？','写明下雨，今天未测量','照抄昨天的数字','猜一个可能的高度','没有观察也能诚实记录，写清原因，下次再接着量。'],
   ['组里只有一把尺子，怎样让大家都练到测量？','轮流测量、读数和记录','都让组长测量','大家各自猜一个数','轮换分工，每个人都有动手和核对的机会。'],
   ['同一棵菜苗，两位同学量出了不同的高度，怎么办？','对齐起点和终点再测一次','只选较大的数字','只听先量完的同学','先看看尺子的零刻度是否对齐，再检查量到哪里。'],
   ['访谈时听到奶奶讲清明习俗，怎样写得准确？','写明谁讲的、在哪里过节','写全国各地都一样','把想象的情节当作亲历','一户人家的记忆很珍贵，记录时要说明来自哪里。'],
   ['收拾劳动工具时，发现一把小铲子的手柄松动了。','先放稳，告诉老师','用力摇一摇试试','直接交给下一组','发现损坏先停用，让老师检查后再决定。']
  ]
  const card=markup('section','','houyaPractice')
  card.hidden=true
  card.setAttribute('aria-label','劳动小测')
  const question=markup('strong')
  const answers=markup('div','','houyaChoices')
  const feedback=markup('p')
  feedback.setAttribute('role','status')
  const next=action('再试一题',start)
  const exit=action('收起',()=>{
   card.hidden=true
   toggle.setAttribute('aria-expanded','false')
   model.pose('idle')
   toggle.focus({preventScroll:true})
  })
  const toggle=action('劳动小测',()=>card.hidden?start():exit.click())
  toggle.setAttribute('aria-expanded','false')
  const bar=markup('div','','houyaQuizBar')
  bar.append(next,exit)
  card.append(question,answers,feedback,bar)
  let index=Math.floor(Math.random()*situations.length)
  function start(){
   const [scene,correct,second,third,hint]=situations[index]
   index=(index+1)%situations.length
   const choices=[second,third]
   choices.splice(Math.floor(Math.random()*3),0,correct)
   card.hidden=false;next.hidden=true
   toggle.setAttribute('aria-expanded','true')
   question.textContent=scene
   feedback.textContent=''
   model.pose('thinking',1600)
   answers.replaceChildren(...choices.map(choice=>{
    const button=action(choice,()=>{
     if(choice===correct){
      model.pose('ready',1150)
      feedback.textContent='选对啦！'+hint
      button.classList.add('is-correct')
      next.hidden=false
      for(const option of answers.children)option.disabled=true
      next.focus({preventScroll:true})
     }else{
      model.pose('read',2100)
      feedback.textContent='再想想。'+hint
      button.disabled=true
      answers.querySelector('button:enabled')?.focus({preventScroll:true})
     }
    })
    return button
   }))
   answers.firstElementChild.focus({preventScroll:true})
   card.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  return {toggle,card}
 }
 if(assistantPage){
  const stage=qs('.spriteStage')
  if(!stage)return
  const picture=markup('div','','houyaStageArt')
  stage.querySelector('img.sprite')?.replaceWith(picture)
  const model=addModel(picture,true)
  if(!model)return
  const leaf=leafCard()
  const game=practiceGame(model)
  const gestures=markup('div','','houyaGestures')
  const tap=()=>model.pose('highfive',1250)
  const walkSample=action('走两步',()=>model.pose('walk',1800))
  function updateMotion(){walkSample.hidden=reduced.matches}
  updateMotion()
  reduced.addEventListener('change',updateMotion)
  gestures.append(action('挥挥手',()=>model.pose('wave',1450)),action('击个掌',tap),
   walkSample,action('读故事',()=>{leaf.show();model.pose('read',3100)}),
   action('收叶签',()=>model.pose('gift',1900,leaf.show)),game.toggle)
  const examples=qs('.askExamples')
  if(examples)examples.before(gestures,game.card,leaf.card)
  else stage.after(gestures,game.card,leaf.card)
  picture.setAttribute('role','button')
  picture.setAttribute('aria-label','和候芽击掌')
  picture.tabIndex=0
  let drag=null
  let moved=false
  picture.addEventListener('pointerdown',event=>{
   if(!event.isPrimary||event.button!==0)return
   drag=event.clientX;moved=false;picture.setPointerCapture(event.pointerId)
  })
  picture.addEventListener('pointermove',event=>{
   if(drag===null)return
   if(Math.abs(event.clientX-drag)>12)moved=true
   model.look(Math.max(-1.1,Math.min(1.1,(event.clientX-drag)*.013)))
  })
  picture.addEventListener('lostpointercapture',()=>{
   drag=null
   if(moved)model.pose('wave',1450)
  })
  picture.addEventListener('click',()=>{if(!moved)tap();moved=false})
  picture.addEventListener('keydown',event=>{
   if([' ','Enter'].includes(event.key)){event.preventDefault();tap()}
   if(['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();model.look(event.key==='ArrowLeft'?-1:1);model.pose('wave',1450)
   }
  })
  qs('#askTerm')?.addEventListener('change',()=>{if(!leaf.card.hidden)leaf.show()})
  document.addEventListener('shixu:question-state',event=>model.pose(event.detail,event.detail==='ready'?900:0))
  return
 }
 const widget=markup('aside','','houyaWidget')
 widget.setAttribute('aria-label','候芽节气助手')
 const mover=markup('div','','houyaMover')
 const offer=action('',()=>open(true),'houyaOffer')
 offer.hidden=true
 const launcher=action('',()=>open(panel.hidden),'houyaLauncher')
 launcher.setAttribute('aria-label','与候芽互动')
 launcher.setAttribute('aria-expanded','false')
 launcher.setAttribute('aria-controls','houyaHelp')
 const model=addModel(launcher,false)
 launcher.append(markup('span','候芽'))
 mover.append(launcher)
 const panel=markup('section','','houyaPanel')
 panel.hidden=true;panel.id='houyaHelp'
 const header=markup('div','','houyaPanelHeader')
 const title=markup('strong','候芽')
 const close=action('关闭',()=>open(false))
 header.append(title,close)
 const prompt=markup('p','','houyaPrompt')
 const defaultQuestion=action('',()=>{field.value=context()[1];field.focus()})
 const destination=markup('a','打开相关板块 →')
 destination.addEventListener('click',()=>open(false))
 const shortcuts=markup('div','','houyaShortcuts')
 shortcuts.append(defaultQuestion,destination)
 const form=markup('form','','houyaForm')
 const field=markup('input')
 field.type='text';field.maxLength=200;field.required=true;field.placeholder='输入你的问题'
 field.setAttribute('aria-label','问候芽')
 const submit=markup('button','发送');submit.type='submit'
 form.append(field,submit)
 const answer=markup('div','','houyaReply')
 answer.setAttribute('aria-live','polite')
 const full=markup('a','到问答页继续 →')
 const privacy=markup('div','','houyaSettings')
 const leaf=leafCard()
 const game=model&&practiceGame(model)
 const summonHint=markup('p','','houyaSummonHint')
 summonHint.setAttribute('role','status')
 summonHint.hidden=true
 let paused=false
 try{paused=localStorage.getItem('shixu-houya-paused')==='yes'}catch{}
 const walkButton=action('让候芽走走',()=>{open(false);walk(true)})
 const summonButton=action('去我点的位置',()=>{open(false);chooseDestination()})
 const homeButton=action('回到角落',()=>{open(false);walker.home()})
 const pause=action('',()=>{
  paused=!paused
  try{localStorage.setItem('shixu-houya-paused',paused?'yes':'no')}catch{}
  syncPause()
  if(paused)walker.stop()
 })
 function syncPause(){
  pause.textContent=paused?'允许自动走动':'暂停自动走动'
  pause.setAttribute('aria-pressed',String(paused))
  walkButton.hidden=!model||reduced.matches
  summonButton.hidden=walkButton.hidden
  pause.hidden=walkButton.hidden
  homeButton.hidden=walkButton.hidden
  if(reduced.matches){clearPicker();walker.home()}
 }
 privacy.append(walkButton,summonButton,homeButton,action('击掌',()=>model?.pose('highfive',1250)),
  action('节气叶签',()=>model?.pose('gift',1900,()=>{leaf.show();leaf.card.scrollIntoView({block:'nearest'})})),pause)
 panel.append(header,prompt,shortcuts,form,answer,full,privacy)
 if(game){privacy.append(game.toggle);panel.append(game.card)}
 panel.append(leaf.card)
 widget.append(offer,mover,panel,summonHint)
 document.body.append(widget)
 const walker=window.houyaPath.attach(mover,model,widget)
 let pickerTimeout=0,picking=false
 const marker=markup('div','','houyaPoint')
 marker.hidden=true
 marker.setAttribute('aria-hidden','true')
 widget.append(marker)
 let aimX,aimY
 syncPause()
 reduced.addEventListener('change',syncPause)
 let lastAsk=''
 function open(visible,restoreFocus=true){
  panel.hidden=!visible;offer.hidden=true
  launcher.setAttribute('aria-expanded',String(visible))
  if(visible){
   clearPicker()
   walker.stop()
   const [message,question,url]=context()
   prompt.textContent=message;defaultQuestion.textContent=question;destination.href=url
   full.href='/assistant?term='+setTerm()
   model?.pose('wave',1700)
   if(small.matches)close.focus({preventScroll:true})
   else field.focus({preventScroll:true})
  }else{
   model?.pose('idle')
   if(restoreFocus)launcher.focus({preventScroll:true})
  }
 }
 widget.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden)open(false)})
 full.addEventListener('click',()=>{
  const value=field.value.trim()||lastAsk
  if(value)try{sessionStorage.setItem('shixu-houya-question',value)}catch{}
 })
 function putReply(text,links=[]){
  answer.replaceChildren(markup('p',text))
  for(const [label,href] of links){
   try{
    const url=new URL(href,location.origin)
    if(url.protocol!=='http:'&&url.protocol!=='https:')continue
    const link=markup('a',label+' →');link.href=url.href;answer.append(link)
   }catch{}
  }
 }
 form.onsubmit=async event=>{
  event.preventDefault()
  const question=field.value.trim()
  if(!question||submit.disabled)return
  lastAsk=question;submit.disabled=true
  model?.pose('thinking')
  putReply('候芽正在查资料…')
  try{
   const response=await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question,term:setTerm(),mode:'site',province:qs('#province')?.value,
     scope:path==='/culture'||new URLSearchParams(location.search).get('topic')==='story'||path.startsWith('/learn/story/')||qs('#course')?.dataset.topic==='story'?'culture':undefined})})
   if(response.status===401){
    putReply('登录后就可以继续问我。',[['登录时序','/login']]);model?.pose('idle');return
   }
   if(!response.ok)throw Error()
   const reply=await response.json()
   putReply(reply.answer,reply.links)
   model?.pose('ready',850)
  }catch{putReply('暂时没有取到答案，稍后再试。');model?.pose('retry',900)}
  finally{submit.disabled=false}
 }
 const editing=()=>document.activeElement?.matches('input,textarea,select,[contenteditable="true"]')
 const reading=()=>document.body.classList.contains('readingFocus')||Boolean(document.getSelection()?.toString())||
  Boolean(qs('dialog[open], [aria-modal="true"]:not([hidden])'))||document.fullscreenElement||
  Array.from(document.querySelectorAll('video,audio')).some(media=>!media.paused)
 function walk(manual=false){
  if(!model||walker.moving()||picking||reduced.matches||document.hidden||!panel.hidden)return
  if(!manual&&(paused||editing()||small.matches||reading()||launcher.matches(':hover,:focus-visible')))return
  walker.walk(walker.pick(manual),manual).then(moved=>{
   if(!moved&&manual)showHint('这里太挤了，换个位置试一试。')
  })
 }
 function clearPicker(){
  picking=false;summonHint.hidden=true;marker.hidden=true
  clearTimeout(pickerTimeout)
  document.removeEventListener('click',goToClick,true)
  document.removeEventListener('pointermove',aimAtPointer)
  document.removeEventListener('keydown',aimWithKeys,true)
 }
 function showHint(message){
  summonHint.textContent=message
  summonHint.hidden=false
  clearTimeout(pickerTimeout)
  pickerTimeout=setTimeout(clearPicker,3200)
 }
 function setAim(x,y){
  aimX=Math.max(16,Math.min(innerWidth-16,x))
  aimY=Math.max(16,Math.min(innerHeight-16,y))
  marker.hidden=false
  marker.style.left=aimX+'px'
  marker.style.top=aimY+'px'
 }
 function aimAtPointer(event){
  if(widget.contains(event.target)||event.target.closest(window.houyaPath.protect))marker.hidden=true
  else setAim(event.clientX,event.clientY)
 }
 function aimWithKeys(event){
  const offsets={ArrowUp:[0,-24],ArrowDown:[0,24],ArrowLeft:[-24,0],ArrowRight:[24,0]}
  if(event.key==='Escape'||event.key==='Tab'){clearPicker();return}
  if(event.key==='Enter'||event.key===' '){
   event.preventDefault()
   sendTo(aimX,aimY)
  }else if(offsets[event.key]){
   event.preventDefault()
   const [dx,dy]=offsets[event.key]
   setAim(aimX+dx,aimY+dy)
  }
 }
 function chooseDestination(){
  walker.stop();picking=true
  summonHint.textContent=small.matches?'轻触空白处，让候芽走过去。':'点空白处，或用方向键移动圆环并按回车。按 Esc 取消。'
  summonHint.hidden=false
  setAim(innerWidth/2,innerHeight/2)
  clearTimeout(pickerTimeout)
  pickerTimeout=setTimeout(clearPicker,30000)
  document.addEventListener('click',goToClick,true)
  document.addEventListener('pointermove',aimAtPointer)
  document.addEventListener('keydown',aimWithKeys,true)
 }
 function goToClick(event){
  if(widget.contains(event.target)||event.target.closest(window.houyaPath.protect)){clearPicker();return}
  event.preventDefault()
  sendTo(event.clientX,event.clientY)
 }
 function sendTo(x,y){
  const target=walker.centerOn(x,y)
  clearPicker()
  walker.walk(target,true).then(moved=>{
   if(!moved&&panel.hidden)showHint('离按钮太近，或候芽已在附近。请另选空白位置。')
  })
 }
 document.addEventListener('focusin',event=>{
  if(widget.contains(event.target))return
  if(!panel.hidden)open(false,false)
  if(walker.moving()||editing())walker.home()
  offer.hidden=true
 })
 setInterval(()=>walk(),36000)
 setTimeout(()=>{
  if(paused||small.matches||reduced.matches||document.hidden||editing()||reading()||!panel.hidden||picking||walker.moving())return
  const key='shixu-houya-offer:'+path+'|'+(qs('#course')?.dataset.topic||'')
  try{if(sessionStorage.getItem(key))return;sessionStorage.setItem(key,'yes')}catch{}
  offer.textContent=context()[0];offer.hidden=false
  model?.pose('point',2300)
  setTimeout(()=>{offer.hidden=true},8000)
 },14500)
})()
