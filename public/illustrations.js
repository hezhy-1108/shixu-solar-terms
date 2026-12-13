(() => {
 const files={
  'beans-by-moonlight':['农人月下扛锄走过豆田。','抬头看月亮，低头看豆苗。诗里还写了哪一件画中没有表现的辛苦事？'],
  'pavilion-of-rain':['苏轼坐在亭内向外望雨。','亭子里能躲雨，田里却在盼雨。谁会为这场雨高兴？'],
  'tree-planter':['老人俯身把土拢在树苗周围。','看看手的位置，想想什么时候需要放手让树自己长。'],
  'zeng-dian-spring':['师生结伴走过春日河岸。','从衣着、风景和人物神态中，找出三个春天的线索。'],
  'hanshi-at-huangzhou':['雨水穿过茅屋的屋顶，屋里的人在灯下写字。','看看漏雨的屋子，想象诗人为什么会想到船。'],
  'seedling-pull':['农人弯腰拉起一把青苗。','画中做法会伤根。看得见的高度，能代表真正的生长吗？'],
  'wait-by-a-stump':['农人坐在树桩旁等野兔。','画面把等待和野兔放在一起。仔细读，兔子后来真的又来了吗？'],
  'silk-market':['女子在集市上展开一块花绸。','从绸缎往回想，做出它需要哪些人的劳动？'],
  'gleaning-wheat':['一位妇人在收割后的田里捡麦穗。','留心筐里零散的麦穗和远处成捆的麦子。'],
  'kuafu-and-the-sun':['夸父持杖奔向火红的太阳。','看手杖和太阳的位置，试着讲出神话里的下一幕。'],
  'huang-xiang-fan':['孩子用扇子给席枕扇风。','从手边一件小事，看看他怎样照顾家人。'],
  'night-at-huangsha':['旅人穿过夜色中的稻田，远处有灯火。','画中能看见哪些光？词中又有哪些只能听见的声音？'],
  'water-shield-and-perch':['秋风里，张翰想起故乡的菜和鱼。','想一想，有哪一种味道会让你想起家乡？'],
  'old-friends-farm':['老友在农家院里围桌交谈。','正文写了哪些食物和景色？把它们与画家的想象分开。'],
  'letter-unsealed':['诗人重新展开信纸，送信人在等候。','想象一下，寄信人还想补上哪一句话？'],
  'fifty-paces':['孟子在堂上向梁惠王讲道理。','试着用两个角色的口吻复述这一问一答。'],
  'west-field-harvest':['农人担着谷物在日落时回家。','夕阳和肩头的担子，分别告诉你什么？'],
  'three-oranges':['孩子弯腰行礼时，橘子从衣袖里掉了出来。','用两个角色的表情，猜一猜接下来谁会开口。'],
  'roof-in-the-wind':['屋顶的茅草被风卷走。','诗人的愿望怎样从一间屋子变成千万间屋子？'],
  'snow-comparison':['雪中的女子伸手接住雪花。','看看落雪的姿态，你会用什么来比喻？'],
  'snow-at-chengs-door':['两位来访者在积雪中静候。','门口的积雪是故事里表现等候时间的线索。'],
  'handan-winter-night':['客舍中的人守着烛火与墙上的影子。','屋里有几个人？诗人心里又想到了谁？'],
  'visiting-dai':['小舟穿过雪夜里的河道。','试着想象船到岸后，来访者会如何决定。'],
  'new-peach-charms':['人们在门上换上新木板。','找出大门两旁成对的木板，再看看家里的迎新装饰。'],
  'jie-retreat':['介子推扶母亲沿山路而行，远处是云雾中的山岭。','介子推与母亲退隐的想象场景。读到母子对话时，留意是谁先提出隐居。'],
  'willow-kite':['门旁插着柳条，小孩在开花的院中放燕形风筝。','找找画中的柳枝和风筝。它们分别被放在什么地方？'],
  'cangjie-tracks':['仓颉俯身观察湿土上的鸟足印。','从鸟的足迹想象记号怎样记录事物。这是仓颉造字传说的情景插图。'],
  'spring-night':['细雨落在花枝和水面上，江上亮着一盏船灯。','《春夜喜雨》的诗意画面。近处是雨湿的花，远处是夜船的灯。'],
  'magpie-bridge':['两个人物站在由飞鸟连起的银河两岸。','鹊桥相会的传说场景。对照正文，找一找“相隔”与“相会”如何画出来。'],
  'moon-palace':['弯曲的桂树下有玉兔，嫦娥立在月宫前。','月宫插图把嫦娥、玉兔和桂树放进同一画面，呼应几种后来并置的月宫故事。'],
  'winter-dumplings':['一家人围坐在窗边，把面皮捏成月牙形的饺子。','以冬日包饺子表现节令饮食。图中是一种家庭做法，阅读正文时可以比较各地的冬至餐桌。'],
  'winter-chart':['笔、纸上的小格与红梅枝放在一起。','消寒图的想象示意。可用小格记录晴阴，再读正文看看古人怎样一笔一画地数九。'],
  'sow-tools':['手边放着育苗盘、种子、浇水壶和小铲。','先在图里找出容器、种子和浇水工具。到实作时按作物和现场条件选用。'],
  'nature-notebook':['院中有人拿着叶片，孩子在纸上记录所见。','图示同一件小事怎样被记下来。写手记时也可以加上日期、天气和一幅速写。'],
  'leaf-check':['一只手翻起叶片，旁边能看见盆土和小铲。','观察顺序可从整株到叶背，再看根区干湿。拍照时把症状最清楚的一处对准镜头。'],
  'pot-garden':['三种容器里长着小葱、带支架的番茄和生菜。','比较三种植物的叶形、支撑和容器。实际种植还要考虑品种、采光和排水。'],
  'spring-ox-ritual':['村民围着彩绘春牛迎春。','春牛是迎春的象征。看看人们怎样围着农事道具组织一场仪式。'],
  'spring-dragon':['田野上方的云雨中浮现一条青龙。','春龙是传说形象。田野、云雨与青龙合在一起，表现了盼雨备耕的愿望。'],
  'bian-river':['古城河岸有拱桥、市集和来往舟船。','北宋城市生活的想象插图。可对照正文中的故宫藏卷来源，比较桥、船和街市。'],
  'rice-waterwheel':['水车立在稻田旁，水由低处引向田间。','辨认水车、沟渠和田的相对位置，再想想水位变化会怎样影响作业。'],
  'heat-ceremony':['沿海村民在岸边布置一艘有彩旗的节俗船。','送大暑船的节俗意象。留意岸上的分工，比较它与日常出海渔船的用途。'],
  'terrace-plough':['水牛和木犁在山间水田里开出犁沟。','先看牛和犁的位置，再看梯田的地形。哪部分需要人、畜和水共同配合？'],
  'winter-reunion':['冬日村屋里三代人围桌吃饭。','冬至团聚的情景示意。对照家乡做法，看看同桌的一餐里有哪些地方习惯。'],
  'harvest-trays':['山村晒架上摆着盛玉米和辣椒的竹匾。','观察晒匾放在哪、怎样取用。遇雨时，谁需要先收起哪些收成？'],
  'tea-harvest':['茶园中一只手把嫩芽采入竹篮。','先看采摘的部位，再读鲜叶怎样从竹篮走到茶桌。'],
  'summer-table':['桌上有面食、时令绿叶菜和干净的餐具。','从夏季餐桌辨认时令食材，比较不同地区的一餐会有哪些变化。'],
  'spring-walk':['一位大人和孩子在水边观察树荫和春景。','同一天也可以有冷暖差别。比较阳光下和树荫里的感受，在手记写下地点。'],
  'winter-window':['家人在结霜的窗旁整理外套和天气记录。','同一扇窗可以做连续观察。把室外天气与穿着、活动变化放在一起记录。'],
  'base-watering':['戴手套的人用细嘴壶向盆栽根周浇水。','把水慢慢浇在根周土面。下一次浇水前，先比较表土与根区干湿。'],
  'radish-roots':['带泥的萝卜根表面能看见细小须根。','先辨认膨大的根和细须根，再观察是否有断口、伤痕或颜色异常。'],
  'school-planter':['几个学生在校园种植箱边分工观察和记录。','小组轮流操作、记录和检查。拍照或速写时，可以连同样本编号一起记。'],
  'teacher-prep':['教案纸、种子袋与植物切面示意摆在备课桌上。','课前先把目标、材料和评价证据对齐。为当天的场地或天气变化留一个替代方案。'],
  'dragon-boat':['河上划手整齐划桨，鼓手在龙舟上打鼓。','鼓点如何帮助划手协作？读完故事可比较不同地方的端午纪念对象。'],
  'river-lanterns':['小灯盏浮在深色河面上照出倒影。','河灯的节俗意象。阅读时留意不同地方给这一习俗赋予的含义。'],
  'persimmon-tray':['秋日瓦檐下的竹匾放着一排红柿子。','从果形、竹匾和晾晒位置读秋末收储。不要把果面析出的柿霜和天气里的霜混在一起。'],
  'family-interview':['孩子和长辈在桌边查看竹篮、纸包和花枝，旁边有记录本。','采访时让长辈先讲一件旧物的用法。把当地称呼、用途和讲述人分别写下。']
 }
 const stories={
  'jie-zitui':'jie-retreat','willow-kites':'willow-kite','grain-from-sky':'cangjie-tracks',
  'night-rain':'spring-night','magpie-bridge':'magpie-bridge','change-moon':'moon-palace',
  'zhang-dumplings':'winter-dumplings','count-nine':'winter-chart',
  'spring-ox':'spring-ox-ritual','neixiang-spring-ox':'spring-ox-ritual','dragon-raises-head':'spring-dragon',
  'painting-qingming':'bian-river','turn-the-waterwheel':'rice-waterwheel','heat-boat':'heat-ceremony',
  'first-furrow':'terrace-plough','sanmen-winter':'winter-reunion','harvest-courtyard':'harvest-trays',
  'grain-rain-tea':'tea-harvest','tea-for-guests':'tea-harvest','summer-noodles':'summer-table',
  'qu-yuan-boats':'dragon-boat','river-lantern':'river-lanterns','persimmon-sun':'persimmon-tray',
  'winter-clothes':'winter-window','market-list':'family-interview'
 }
 function asset(name){
  const [alt,caption]=files[name]
  return {url:'/illustrations/'+name+'.jpg',alt,caption,credit:'AI 教学插图'}
 }
 function story(term,slug){
  if(Object.hasOwn(files,slug))return asset(slug)
  return Object.hasOwn(stories,slug)?asset(stories[slug]):{
   url:'/art/'+term.id+'.jpg',alt:term.name+'的节令画面',
   caption:'从这幅'+term.name+'节令画里找一处与今天阅读有关的景物。',credit:'AI 节令意象图'
  }
 }
 function image(data,decorative=false){
  const img=document.createElement('img')
  img.src=data.url;img.alt=decorative?'':data.alt
  img.loading='lazy';img.decoding='async'
  return img
 }
 function figure(data){
  const fig=document.createElement('figure')
  fig.className='editorialFigure'
  const img=image(data),caption=document.createElement('figcaption'),credit=document.createElement('small')
  const zoom=document.createElement('a')
  zoom.href=data.url;zoom.target='_blank';zoom.rel='noopener';zoom.textContent='查看大图 ↗'
  credit.textContent=data.credit
  credit.append(zoom)
  caption.append(document.createTextNode(data.caption),credit)
  fig.append(img,caption)
  return fig
 }
 function pair(...items){
  const row=document.createElement('div')
  row.className='artPair'
  row.append(...items.map(item=>figure(typeof item==='string'?asset(item):item)))
  return row
 }
 window.lessonArt={asset,story,image,figure,pair}
})()
