(() => {
 const canvas=document.querySelector('#vegCanvas')
 if(!canvas||location.pathname!=='/simulate')return
 const $=s=>document.querySelector(s)
 const {crops,scene,createPreview}=window.cropModels
 const preview=createPreview(canvas)
 const cropMenu=$('#simCrop'),scenarioMenu=$('#simScenario')
 const query=new URLSearchParams(location.search)
 const groups=[
  ['瓜果与豆类',['tomato','cucumber','pepper','bell','eggplant','strawberry','pea','bean']],
  ['叶菜与香草',['lettuce','pakchoi','spinach','chard','cabbage','shiso','mint','basil']],
  ['根茎、葱蒜与谷物',['radish','carrot','beet','potato','garlic','scallion','onion','corn']]
 ]
 cropMenu.replaceChildren()
 for(const [label,keys] of groups){
  const group=document.createElement('optgroup')
  group.label=label
  for(const key of keys)group.append(new Option(crops[key].name,key))
  cropMenu.append(group)
 }
 const requested=query.get('crop')
 cropMenu.value=Object.keys(crops).find(key=>key===requested||crops[key].name===requested)||'tomato'
 const gardenSource='https://extension.umn.edu/garden-and-home/yard-and-garden/'
 const containerSource=['明尼苏达大学推广服务 · 容器种植的水肥管理',gardenSource+'gardening-in-minnesota/fertilizing-and-watering-container-plants']
 const scenarios={
  sample:{water:55,light:6,drain:true,pest:0},
  normal:{water:55,light:6,drain:true,pest:0},
  dry:{water:16,light:8,drain:true,pest:0},
  flood:{water:94,light:5,drain:false,pest:0},
  shade:{water:53,light:2,drain:true,pest:0},
  pest:{water:56,light:6,drain:true,pest:3},
  outdoor:{water:55,light:6,drain:true,pest:0},
  root:{water:56,light:6,drain:true,pest:0},
  collapse:{water:83,light:5,drain:false,pest:0},
  heat:{water:46,light:8,drain:true,pest:0},
  storm:{water:89,light:5,drain:false,pest:0}
 }
 const incidents={
  dry:{name:'缺水引起的萎蔫',signal:'枝叶没精神，提起花盆比平时轻。',action:'沿盆边慢慢补水',operation:'water',
   clue:'根区偏干，托盘没有积水。萎蔫就是叶子失去挺立的样子，缺水和积水都可能引起它。',
   plan:'先用小木签检查根区。确认偏干后，沿土面分次慢浇，底孔开始出水就停，倒掉托盘余水。',
   check:'次日清晨比较叶片是否抬起，并复查根区干湿。',source:containerSource},
  flood:{name:'排水不畅',signal:'土面有水光，叶片却有点软。',action:'清空托盘并疏通底孔',operation:'drain',
   clue:'底孔被堵住，积水挤走了土壤里的空气，根也需要呼吸。',
   plan:'倒掉积水，请老师帮助检查底孔。把盆放到能顺利排水的地方，等根区恢复通气。',
   check:'次日检查盆底和托盘，水分仍高就先缓一缓。',source:containerSource},
  shade:{name:'持续弱光',signal:'幼苗细长，向亮处伸展。',action:'逐步移到明亮处',operation:'light',
   clue:'光照读数只有 2 小时，茎节间距变大。长得高、茎却很细弱的样子叫徒长。',
   plan:'先换到明亮、通风的位置，再逐步增加日照。刚搬出来的幼苗应避开强烈的午后直晒。',
   check:'看接下来新长的茎节是否更紧凑。已经拉长的茎不会缩短。',source:['明尼苏达大学推广服务 · 幼苗光照',gardenSource+'gardening-in-minnesota/lighting-for-indoor-plants']},
  pest:{name:'叶片被啃食',signal:'叶面有缺口，边缘形状不规则。',action:'翻叶检查并清理害虫',operation:'inspect',
   clue:'叶背有啃食痕迹，和缺水时整个叶片发软的样子不同。',
   plan:'比对受损叶片的正反面，请老师协助识别可疑虫体。拍下原有孔洞，再比较第二天的照片。',
   check:'留意新孔洞。旧的孔洞不会自己补齐。',source:['明尼苏达大学推广服务 · 菜叶上的毛虫',gardenSource+'yard-and-garden-insects/caterpillars-on-cole-crops']},
  weeds:{name:'杂草争水',signal:'盆边突然冒出几簇细长的草芽。',action:'辨认后浅除杂草',
   clue:'小草长在播种点以外，叶形和我们的作物不同。挤在同一盆里，水和空间都更紧张。',
   plan:'先认清主苗，再请老师确认杂草。趁草还小，扶住主苗周围的土，轻轻连根拔出。',
   check:'观察盆边是否又长了新草，看看水分下降的速度有无变化。',source:['明尼苏达大学推广服务 · 家庭菜园除草','https://extension.umn.edu/gardening-minnesota/controlling-weeds-home-gardens']},
  potbound:{name:'根系盘结',signal:'水分下降得快，底孔挤出了长长的根。',action:'松开外圈根并换大一号盆',
   clue:'根沿着盆壁绕圈，原来的空间不够了。这种根挤根的情况叫盘根。',
   plan:'请老师托住土团移出，轻轻松开外圈根，换有底孔、稍大的容器，添入干净的培养土。',
   check:'过几天再看水分能否保持得久一点，观察有没有新叶。',source:['马里兰大学推广服务 · 换盆与盘根','https://extension.umd.edu/resource/potting-and-repotting-indoor-plants']},
  salts:{name:'盆土盐分累积',signal:'盆边有一圈白色结晶，叶尖发褐。',action:'暂停施肥并更换基质',
   clue:'回看记录，近期反复施肥，白色颗粒集中在土表和盆沿。硬水中的矿物质也可能留下白色痕迹。',
   plan:'暂停施肥并检查排水。请老师判断是否需要冲洗或换土。这里模拟盐分积累较重时更换干净基质。',
   check:'跟踪新叶尖端，旧叶的焦边可能保留。',source:['马里兰大学推广服务 · 矿物质与肥料盐沉积','https://extension.umd.edu/resource/mineral-and-fertilizer-salt-deposits-indoor-plants']},
  aphid:{name:'嫩梢上的蚜虫',signal:'嫩叶卷起来，叶背挤着一群小绿点。',action:'隔开花盆并用水冲除虫群',
   clue:'放大后能看见梨形小虫，叶面黏黏的。蚜虫会吸食植物汁液。',
   plan:'把受害盆移开，在老师帮助下用适合幼苗的水流冲掉虫群。留意附近有没有瓢虫在觅食。',
   check:'再查嫩叶和叶背，数一数虫群有没有减少。',source:['明尼苏达大学推广服务 · 蚜虫',gardenSource+'yard-and-garden-insects/aphids']},
  miner:{name:'叶内的潜道',signal:'叶片上有弯弯曲曲的浅色线。',action:'标记潜道并清理重害叶',
   clue:'沿着线条看，一头细一头宽，叶面没有被咬穿。潜叶虫的幼虫能在叶片内部取食。',
   plan:'拍下潜道，检查其他叶片。请老师帮忙摘除受害严重、仍有幼虫的叶片，保留健康叶。',
   check:'观察新叶上有没有出现新线条。',source:['明尼苏达大学推广服务 · 潜叶虫',gardenSource+'yard-and-garden-insects/leafminers']},
  frost:{name:'夜间霜冻预警',signal:'傍晚降温，预报夜里可能结霜。',action:'把花盆移到避霜处',
   clue:'摸一摸土，水分并不低。眼下的风险在温度，尤其需要保护幼苗。',
   plan:'请老师帮忙把盆移到避风、避霜处。露地苗可用支架撑起合适的覆盖物，天气回暖后注意通风。',
   check:'清晨检查嫩叶颜色和挺立程度，关注下一晚的低温。',source:['明尼苏达大学推广服务 · 保护作物',gardenSource+'gardening-in-minnesota/extending-the-growing-season']},
  mildew:{name:'疑似白粉病',signal:'叶片上出现几团像面粉一样的白斑。',action:'拉开盆距并改善通风',
   clue:'叶面和叶背都出现粉状斑，原来的盆离得很近。真实植物还要排除灰尘、水渍等原因。',
   plan:'拉开盆距，让空气流过叶片，隔开受影响的盆。请老师对照植物种类和斑点变化确认原因。',
   check:'标出旧斑的位置，复查附近新叶是否也出现白斑。',source:['明尼苏达大学推广服务 · 瓜类白粉病','https://extension.umn.edu/agriculture/specialty-crops/vegetable-farming/disease-management/powdery-mildew-of-cucurbits']},
  root:{name:'地下幼虫咬根',signal:'盆土不干，叶片却发蔫，生长明显变慢。',action:'隔离受害盆并清理虫土',
   clue:'根上可见褐色伤痕、断须根及浅色幼虫。萝卜、小白菜、小葱等可留意根蛆类害虫，具体种类要结合寄主和虫体辨认。',
   plan:'先隔离受害容器，检查相邻盆土和根部。重害植株和受污染基质应清理，健康苗用清洁基质另种。防虫网应在害虫产卵前铺设。',
   check:'推进两天，看根系活力能否企稳，并观察新叶。已经受损的根不会立即恢复。',source:['明尼苏达大学推广服务 · 根蛆','https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/root-maggots']},
  collapse:{name:'幼苗倒伏（疑似猝倒）',signal:'幼苗突然倒下，盆土很湿。',action:'清除病苗并换干净基质补播',
   clue:'靠近土面的茎基变细、褐色，部分根发暗。仅凭倒伏现象也可能与咬茎或外力混淆。',
   plan:'清除已倒伏苗和附近基质，清洁育苗盒，改用洁净育苗基质。其余苗先检查排水和通风，土面保持适度湿润。',
   check:'受损苗不会重新站起来。补播后看根团与新苗，检查是否有新的倒伏。',source:['加州大学 IPM · 幼苗猝倒','https://ipm.ucanr.edu/home-and-landscape/damping-off-diseases-in-the-garden/']},
  heat:{name:'热浪与叶缘灼伤',signal:'午后叶片卷曲，叶缘出现浅褐色。',action:'设置午间临时遮阴',
   clue:'摸根区：土仍湿也会暂时萎蔫。叶尖、叶缘发干比单独软垂更值得留意。',
   plan:'先看根区干湿再决定是否浇水。容器可移到上午有阳光、午后遮阴处，必要时临时遮阴并保持通风。',
   check:'观察清晨叶片挺立程度与新叶，原有焦边可能保留。',source:['明尼苏达大学推广服务 · 热浪养护','https://extension.umn.edu/about/our-stories/news/yard-and-garden-news/keep-gardens-thriving-through-the-heat']},
  storm:{name:'暴雨后积水与倒伏',signal:'雨后盆土发亮，植株向一侧倾斜。',action:'疏排积水并扶苗固定',
   clue:'检查托盘、底孔、茎基和支架。植株可因软土和风侧倒，若茎已经折断应另行处理。',
   plan:'倒掉盘水、通底孔，排水恢复后给倒伏苗做支撑。用软系带松绑固定。根区恢复通气前暂停补水与施肥。',
   check:'下一天先查是否仍有积水，然后看新叶、茎的固定点和长势。',source:['明尼苏达大学推广服务 · 支架与定植','https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/trellises-and-cages']}
 }
 const challenges={
  dry:['先摸摸根区的土','再给叶片晒太阳','先看水分读数。土干时继续暴晒，叶片会失去更多水。'],
  flood:['看底孔和托盘','给软叶再浇水','水分读数已经很高，先找找多余的水能从哪里出去。'],
  shade:['比较每天见光时间','用更多肥料催长','先看光照读数。肥料代替不了阳光。'],
  pest:['翻到叶背找虫迹','把花盆搬进阴处','光线不会直接咬出小洞，看看叶背有谁来过。'],
  root:['看看土下的根','直接补一大壶水','水分并不低，检查一下吸水的部位吧。'],
  collapse:['看贴着土的细茎','用绳子拴住叶片','茎基如果已经受损，用绳子扶起来也无法恢复。'],
  storm:['检查积水和茎基','马上给根补肥','风雨后先查水往哪里流，根缺氧时应暂缓施肥。'],
  heat:['检查根区与午后日照','一直搬到暗处','观察最热时段的光照就够了，植物还需要日光。'],
  weeds:['比一比叶形和播种位置','拔掉所有小苗','留意播种时做的标记，先把主苗认出来。'],
  potbound:['看看盆底和外圈根','多施一些肥','盆底伸出很多根，先看看还有没有生长空间。'],
  salts:['看白粒位置和施肥记录','加肥让新叶长快点','先回想最近施过几次肥。土表白粒可能和肥料有关。'],
  aphid:['放大嫩梢和叶背','先把黄叶都摘掉','先找到让嫩叶卷起的小家伙。'],
  frost:['看夜间最低温预报','继续放在风口','嫩叶很怕冷，先确认夜里会有多冷。'],
  miner:['沿浅色线找两端','把叶面多洗几遍','如果痕迹在叶片里面，水很难把它冲掉。'],
  mildew:['比较叶面和叶背的斑点','把花盆紧挨着摆','叶子挤在一起会影响通风。先查看白斑的位置。']
 }
 for(const [key,info] of Object.entries(incidents)){
  if(!scenarios[key]){
   scenarios[key]={...scenarios.normal}
   scenarioMenu.add(new Option(info.name,key))
  }
 }
 scenarioMenu.prepend(new Option('成熟样本 · 旋转观察','sample'))
 scenarioMenu.value=Object.hasOwn(scenarios,query.get('scenario'))?query.get('scenario'):'sample'
 const clamp=(n,lo=0,hi=100)=>Math.max(lo,Math.min(hi,n))
 let state,angle=.66,tilt=.36,zoom=1,rootView=false,coach
 const history=[]
 let readings=[]
 const simulator=$('#simulate')
 const view=canvas.closest('.workCard')
 const controls=$('#simOps').closest('.workCard')
 document.body.classList.add('inGardenLab')
 view.classList.add('gardenView')
 controls.classList.add('gardenControls')
 const choose=$('.simChoices')
 simulator.prepend(choose)
 const resetView=document.createElement('button')
 resetView.type='button'
 resetView.textContent='视角复位'
 resetView.onclick=()=>{angle=.66;tilt=.36;zoom=1;$('#simZoom').value='100';paint()}
 $('.zoomLabel').after(resetView)
 resetView.className='gardenResetView'
 const advisor=document.createElement('section')
 advisor.className='gardenCoach'
 advisor.setAttribute('aria-label','候芽菜园助手')
 advisor.innerHTML='<button type="button" class="gardenPortrait" aria-label="和候芽击掌"></button><div><h3>候芽的观察室</h3><p id="gardenSpeech" aria-live="polite"></p><div id="gardenActions"></div></div>'
 controls.prepend(advisor)
 const speech=$('#gardenSpeech'),buttons=$('#gardenActions')
 function mountCoach(){
  updateTrend(crops[cropMenu.value])
  coach=window.houyaSprite?.mount($('.gardenPortrait'),true)
  coach?.pose(state.incident?'thinking':'wave',1600)
  $('.gardenPortrait').onclick=()=>{
   coach?.pose('highfive',975)
   speech.textContent='击掌！'+(state.incident&&!state.incident.treated?'再看一次线索。'+incidents[state.incident.key].signal:crops[cropMenu.value].note)
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountCoach,{once:true})
 else queueMicrotask(mountCoach)
 const prompt=$('#workspaceStart')
 simulator.after(prompt)
 function button(text,perform){
  const item=document.createElement('button')
  item.type='button'
  item.textContent=text
  item.onclick=perform
  buttons.append(item)
 }
 function coachAction(title,action){button(title,()=>interact(action))}
 function showCoach(crop){
  const incident=state.incident
  buttons.replaceChildren()
  advisor.classList.toggle('hasProblem',Boolean(incident&&!incident.treated))
  if(!state.health||state.harvested){
   speech.textContent=state.harvested?'收获成功！看看生长曲线，哪一天变化最大？':'小苗枯萎了。回看曲线，从第一次下降的那天寻找原因。'
   button('查看趋势',()=>$('#simTrend').scrollIntoView({block:'start'}))
   coachAction('再试一次','reset')
  }else if(incident&&!incident.treated){
   const info=incidents[incident.key]
   if(!incident.noticed){
    speech.textContent=info.signal+' 你想先查哪里？'
    const [right,wrong,why]=challenges[incident.key]
    const choices=[right,wrong]
    if(incident.swap)choices.reverse()
    for(const text of choices)button(text,()=>{
     if(text===right)interact('investigate')
     else{speech.textContent=why;coach?.pose('thinking',2100)}
    })
   }else{
    speech.textContent='我怀疑是'+info.name.replace(/^疑似/,'')+'。'+info.clue
    coachAction(info.action,'respond')
    button('看具体做法',()=>$('#simSolution').scrollIntoView({block:'center'}))
   }
  }else if(!state.planted){
   speech.textContent='今天种'+crop.name+'。先播种，再推进一天，看看种子有没有变化。'
   coachAction('和我一起种','plant')
  }else if(incident&&state.day===incident.handledDay){
   speech.textContent='处理好了！'+incidents[incident.key].check
   coachAction('推进一天复查','next')
  }else if(state.water<31||state.water>79||!state.drain){
   const dry=state.water<31
   speech.textContent=dry?'根区水分偏低，先补一点水，再看读数。':'根区太湿了。先倒掉积水，检查底孔是否畅通。'
   coachAction(dry?'慢慢补水':'清理排水',dry?'water':'drain')
  }else if(state.light<4){
   speech.textContent='每天只有 '+state.light+' 小时光照，幼苗容易徒长。我们把它移到明亮处吧。'
   coachAction('改善光照','light')
  }else if(state.nutrients<20&&state.age>=3){
   speech.textContent='水分够了，再看养分读数。新叶正长大，需要适量养分。'
   coachAction('适量补充养分','feed')
  }else if(incident&&state.day===incident.handledDay+1){
   speech.textContent='我们处理前的健康值是 '+incident.before+'，现在是 '+state.health+'。'+(state.health>=incident.before?'再看看新叶，记录哪儿变了。':'一起对照曲线，找找还有什么影响了它。')
   button('对照前后读数',()=>$('#simTrend').scrollIntoView({block:'start'}))
  }else if(state.scenario==='sample'){
   speech.textContent='我是候芽。'+crop.note
   button('挑战救苗',()=>{scenarioMenu.value='root';reset();render();coach?.pose('thinking',1800)})
   coachAction('从头种一盆','plant')
  }else if(state.age>=crop.mature){
   speech.textContent='你的'+crop.name+'可以收获啦！采收前，旋转花盆看一看，我们吃的是哪个部位？'
   coachAction('一起采收','harvest')
  }else{
   speech.textContent=state.age<1.6?'种子还在土里。土壤已经湿润，给它一点时间吧。':'水分和光照合适。'+crop.note
   coachAction('再观察一天','next')
  }
 }
 function trigger(key){
  state.incident={key,noticed:false,treated:false,started:state.day,swap:Math.random()<.5}
  if(['dry','shade','pest','flood'].includes(key))Object.assign(state,scenarios[key])
  if(key==='salts')state.nutrients=96
  if(key==='root')state.roots=Math.min(state.roots,75)
  if(key==='collapse'||key==='storm'){state.water=Math.max(state.water,84);state.drain=false}
  log('第 '+state.day+' 天 · '+incidents[key].signal)
 }
 function log(message){history.unshift(message);history.splice(5)}
 function reset(){
  rootView=false
  const profile=scenarios[$('#simScenario').value]
  const scenario=$('#simScenario').value
  state={...profile,scenario,day:0,age:0,health:100,roots:100,nutrients:58,planted:!['normal','outdoor'].includes(scenario),harvested:false,cause:'',incident:null,nextEvent:5}
  if(state.planted){
   const mature=crops[cropMenu.value].mature
   state.age=scenario==='collapse'?2.4:Math.max(4.4,mature*(scenario==='potbound'?.76:.45))
   state.day=Math.ceil(state.age)
   state.health=72
   if(scenario==='sample'){state.age=mature;state.day=mature;state.health=100}
  }
  readings=[]
  history.length=0;log(state.planted?'已有幼苗。先检查水分、光照和叶片，再决定怎么处理。':'准备好容器后播种，再推进一天观察变化。')
  if(scenario==='sample')history[0]='这里是一株成熟样本。转动花盆找特征，或选择「从播种开始」自己种一盆。'
  if(incidents[scenario])trigger(scenario)
 }
 function advance(){
  state.day++
  const crop=crops[$('#simCrop').value]
  const stress=[]
  if(state.scenario==='outdoor'&&state.age>=2&&state.day>=state.nextEvent&&(!state.incident||state.incident.treated)){
   const choices=Object.keys(incidents).filter(key=>{
    if(key===state.incident?.key)return false
    if(key==='collapse')return state.age<4
    if(key==='potbound')return state.age>=crop.mature*.55
    if(key==='mildew')return ['cucumber','pea','bean','mint','strawberry'].includes(cropMenu.value)
    return true
   })
   trigger(choices[Math.floor(Math.random()*choices.length)])
   state.nextEvent=state.day+6
  }
  const incident=state.incident
  const active=incident&&!incident.treated?incident.key:''
  if(active==='root'){
   state.roots=clamp(state.roots-14)
   stress.push(['根部啃食，吸水受阻',Math.ceil((100-state.roots)/6)])
  }
  if(active==='collapse'){state.roots=clamp(state.roots-17);stress.push(['茎基受损',16])}
  if(active==='heat'){stress.push(['午间热胁迫',12])}
  if(active==='storm'){stress.push(['倒伏与根区缺氧',8])}
  const penalties={weeds:5,potbound:7,salts:9,aphid:7,miner:4,frost:11,mildew:8}
  if(penalties[active])stress.push([incidents[active].name,penalties[active]])
  if(state.water<31)stress.push(['根区偏干',14])
  if(state.water>79)stress.push(['根区积水',state.drain?8:17])
  if(state.light<4)stress.push(['光照不足',10])
  if(state.pest>1)stress.push(['叶片有虫害痕迹',Math.min(16,state.pest*2)])
  if(state.nutrients<20)stress.push(['养分不足',7])
  if(state.planted&&!state.harvested&&state.health>0){
   const damage=stress.reduce((sum,[,n])=>sum+n,0)
   if(!damage)state.roots=clamp(state.roots+5)
   state.health=clamp(state.health+(damage?-damage:10))
   if(state.health===0){state.cause='植株枯萎';log('植株已枯萎，可重开并对比管护方案。')}
   else{
    state.age+=damage?(state.age<2?.13:.32):1
    state.cause=stress.map(([label])=>label).join('、')
    log('第 '+state.day+' 天 · '+(state.cause||'长势正常'))
   }
   state.nutrients=clamp(state.nutrients-(stress.length?3:5))
  }
  const extraLoss={heat:9,weeds:5,potbound:7}
  state.water=clamp(state.water-(state.drain?8:3)-Math.floor(state.light*crop.need*.75)-(state.water>80&&state.drain?8:0)-(extraLoss[active]||0))
  if(state.pest)state.pest=clamp(state.pest+1,0,8)
 }
 function interact(action){
  const ready=state.age>=crops[$('#simCrop').value].mature
  if(action==='plant'){
   if(state.scenario==='sample'){scenarioMenu.value='normal';reset()}
   if(!state.planted){
    state.planted=true
    const seed={potato:'种薯',garlic:'蒜瓣'}[cropMenu.value]||'种子'
    log(seed+'入土。水分与光照会影响后续长势。')
   }
  }else if(action==='investigate'&&state.incident){
   state.incident.noticed=true
   if(['root','collapse','potbound'].includes(state.incident.key))rootView=true
   log('已检查异常部位。可按发现的线索制定处理方案。')
  }else if(action==='respond'&&state.incident?.noticed&&!state.incident.treated){
   const incident=state.incident
   const info=incidents[incident.key]
   if(info.operation){
    interact(info.operation)
    return
   }
   markTreated()
   if(incident.key==='storm'||incident.key==='collapse'){state.drain=true;state.water=56}
   if(incident.key==='collapse'){state.age=0;state.health=92;state.roots=100;rootView=false}
   if(incident.key==='heat')state.light=6
   if(incident.key==='salts'){state.nutrients=48;state.drain=true;state.water=55}
   if(incident.key==='potbound'){state.drain=true;state.water=55}
  }else if(action==='water'){state.water=clamp(state.water+24);log('浇水后土壤更湿。连续浇水可能造成积水。')}
  else if(action==='drain'){state.drain=true;state.water=clamp(state.water-29);log('清理底孔并倒掉积水。')}
  else if(action==='light'){state.light=state.light===6?2:6;log(state.light===6?'移到较明亮处。':'移到弱光处。')}
  else if(action==='inspect'){state.pest=0;log('检查叶背，移除模拟中的可见害虫。')}
  else if(action==='feed'){if(state.age>=3){state.nutrients=clamp(state.nutrients+28);log('已补充养分。')}else log('等幼苗长出真叶后再补充养分。')}
  else if(action==='next'&&!state.harvested&&state.health>0)advance()
  else if(action==='harvest'&&ready&&state.health>0){state.harvested=true;rootView=false;log('已采收 '+crops[$('#simCrop').value].name+'。')}
  else if(action==='reset')reset()
  if(state.incident&&!state.incident.treated&&incidents[state.incident.key].operation===action){
   const resolved={dry:state.water>=31,flood:state.water<=79&&state.drain,pest:state.pest===0,shade:state.light>=4}
   if(resolved[state.incident.key])markTreated()
  }
  render()
  const pose={investigate:'read',respond:'ready',harvest:'highfive',plant:'wave',water:'gift',reset:'wave',next:'thinking'}
  const recovered=action==='next'&&state.incident?.handledDay===state.day-1&&state.health>=state.incident.before
  coach?.pose(recovered?'ready':pose[action]||'point',action==='investigate'?2500:1200)
 }
 function markTreated(){
  const incident=state.incident
  incident.noticed=true
  incident.treated=true
  incident.handledDay=state.day
  incident.before=state.health
  state.cause=''
  log('已'+incidents[incident.key].action+'。推进一天观察趋势。')
 }
 function paint(){preview.draw(angle,tilt,zoom,rootView,state)}
 const reportLink=document.createElement('a')
 reportLink.textContent='带着读数写报告 →'
 reportLink.className='action'
 $('#simTrend').append(reportLink)
 const series=[
  ['health','植株健康','#2d693e'],['roots','根系活力','#81583c'],['growth','生长进度','#8052a5'],['water','土壤水分','#257390']
 ]
 function updateTrend(crop){
  const point={day:state.day,health:Math.round(state.health),roots:Math.round(state.roots),
   growth:Math.round(clamp(state.age/crop.mature*100)),water:Math.round(state.water)}
  if(readings.at(-1)?.day===point.day)readings[readings.length-1]=point
  else readings.push(point)
  const visible=readings.slice(-14),prior=visible.at(-2)
  const describe=p=>'第 '+p.day+' 天，健康 '+p.health+'，根系活力 '+p.roots+'，水分 '+p.water+'，生长进度 '+p.growth+'%。'
  const fields=new URLSearchParams({project:'clinic',term:window.shiXuTheme?.current()??query.get('term')??0,stage:query.get('stage')||2})
  const summary='3D 菜园模拟 · '+crop.name+'。'+(prior?describe(prior):'')+describe(point)
  reportLink.href='/practice?'+fields+'#'+new URLSearchParams({reading:summary})
  const current=$('#simReadings')
  current.replaceChildren(...series.map(([key,label,color])=>{
   const item=document.createElement('li')
   item.style.setProperty('--series',color)
   const change=prior?point[key]-prior[key]:0
   item.textContent=label+' '+point[key]+(key==='growth'?'%':' / 100')+(prior?' · 较上日 '+(change>0?'+':'')+change:'')
   return item
  }))
  const graph=$('#simChart'),pen=graph.getContext('2d')
  const width=graph.width,height=graph.height,left=44,right=width-27,top=21,bottom=height-34
  const x=n=>left+n*(right-left)/Math.max(visible.length-1,1)
  const y=n=>bottom-(bottom-top)*n/100
  pen.clearRect(0,0,width,height);pen.font='15px sans-serif';pen.textAlign='right'
  for(const value of [0,25,50,75,100]){
   pen.strokeStyle='#d5ddd3';pen.lineWidth=1;pen.beginPath();pen.moveTo(left,y(value));pen.lineTo(right,y(value));pen.stroke()
   pen.fillStyle='#415746';pen.fillText(value,left-6,y(value)+5)
  }
  pen.textAlign='center'
  visible.forEach((entry,i)=>{if(i%Math.ceil(visible.length/6)===0||i===visible.length-1)pen.fillText('第'+entry.day+'天',x(i),height-10)})
  for(const [key,,color] of series){
   pen.strokeStyle=color;pen.fillStyle=color;pen.lineWidth=3;pen.beginPath()
   visible.forEach((p,i)=>{if(i===0)pen.moveTo(x(i),y(p[key]));else pen.lineTo(x(i),y(p[key]))})
   pen.stroke()
   pen.beginPath();pen.arc(x(visible.length-1),y(point[key]),4,0,Math.PI*2);pen.fill()
  }
  $('#simTrendHint').textContent=!prior?'推进一天后可比较变化。':point.health<prior.health||point.roots<prior.roots
   ?'健康或根系正在下降。先找原因，再比较处理后的走势。':point.growth===prior.growth&&point.growth<100&&state.planted
    ?'进度暂未增加，留意温度、日照和盆土条件。':'当前指标企稳或回升。再推进一天，看效果能否维持。'
 }
 function updateIncident(){
  const incident=state.incident,area=$('#simIncident')
  area.hidden=!incident
  if(!incident)return
  const info=incidents[incident.key]
  $('#simIncidentTitle').textContent=incident.noticed?info.name:'出现异常 · 第 '+incident.started+' 天'
  $('#simSignal').textContent=info.signal
  $('#simIncidentDetails').hidden=!incident.noticed
  $('#simClue').textContent=info.clue
  $('#simSolution').textContent=info.plan
  const follow=$('#simFollow')
  follow.textContent=(incident.treated?'已处理 · 第 '+incident.handledDay+' 天。':'')+info.check
  const source=$('#simSource')
  source.textContent=info.source[0];source.href=info.source[1]
  $('#simInvestigate').hidden=incident.noticed
  const respond=$('#simRespond')
  respond.textContent=info.action
  respond.hidden=incident.treated||state.harvested||(!state.health&&incident.key!=='collapse')
 }
 function render(){
  const key=$('#simCrop').value,crop=crops[key]
  const age=state.age/crop.mature
  preview.build(scene(key,state,rootView),rootView)
  paint()
  $('#simPlantNote').textContent=crop.note
  $('#simRoot').hidden=!state.planted||state.harvested||state.age<1.6
  $('#simRoot').setAttribute('aria-pressed',String(rootView))
  $('#simRoot').textContent=rootView?'返回地上视角':'观察土下根部'
  const stage=state.harvested?'已采收':!state.planted?'未播种':!state.health?'已枯萎':state.age<1.6?'等待出苗':state.age<4?'出苗':state.age>=crop.mature?'可采收':crop.fruit&&age>=crop.fruit?'果实发育期':crop.flower&&age>=crop.flower?'开花期':crop.form==='root'&&age>.36?'根部膨大期':'真叶生长期'
  $('#simStage').textContent='第 '+state.day+' 天 · '+crop.name+' · '+stage
  $('#simHint').textContent=history[0]
  for(const [name,n] of Object.entries({water:state.water,health:state.health,nutrients:state.nutrients,light:state.light})){
   const el=$('#simStats [data-meter='+name+']');el.querySelector('meter').value=n
   el.querySelector('output').value=n+(name==='light'?' 小时':' / 100')
  }
  $('#simLog').replaceChildren(...history.map(text=>{const el=document.createElement('li');el.textContent=text;return el}))
  const sow=$('#simOps [data-act=plant]')
  sow.disabled=state.planted&&state.scenario!=='sample'
  sow.textContent=state.scenario==='sample'?'从头种植':'播种'
  $('#simOps [data-act=harvest]').disabled=state.harvested||!state.health||state.age<crop.mature||Boolean(state.incident&&!state.incident.treated)
  for(const key of ['next','water','drain','light','inspect','feed'])$('#simOps [data-act='+key+']').disabled=state.harvested||!state.health
  $('#simOps [data-act=next]').disabled||=!state.planted
  $('#simOps [data-act=inspect]').disabled||=!state.planted
  $('#simOps [data-act=feed]').disabled||=state.age<3
  updateIncident()
  updateTrend(crop)
  showCoach(crop)
 }
 let pointer
 canvas.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 let paintRequest=0
 canvas.onpointermove=e=>{
  if(!pointer)return
  angle+=(e.clientX-pointer.x)*.012
  tilt=clamp(tilt+(e.clientY-pointer.y)*.009,.12,1.12)
  pointer={x:e.clientX,y:e.clientY}
  if(!paintRequest)paintRequest=requestAnimationFrame(()=>{paintRequest=0;paint()})
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{pointer=null}
 canvas.onkeydown=e=>{
  const steps={ArrowLeft:[-.19,0],ArrowRight:[.19,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}
  if(!steps[e.key])return
  e.preventDefault();angle+=steps[e.key][0];tilt=clamp(tilt+steps[e.key][1],.12,1.12);paint()
 }
 $('#simRoot').onclick=()=>{rootView=!rootView;render()}
 $('#simInvestigate').onclick=()=>interact('investigate')
 $('#simRespond').onclick=()=>interact('respond')
 $('#simZoom').oninput=e=>{zoom=Number(e.target.value)/100;paint()}
 $('#simOps').onclick=e=>{const action=e.target.closest('button')?.dataset.act;if(action)interact(action)}
 cropMenu.onchange=scenarioMenu.onchange=()=>{
  reset();render()
  coach?.pose(state.incident?'thinking':'wave',1600)
 }
 reset();render()
})()
