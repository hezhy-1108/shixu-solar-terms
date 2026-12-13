const planner=require('./planner')

const warm=new Set(['番茄','黄瓜','辣椒','茄子','菜豆','豇豆','空心菜','南瓜','冬瓜','玉米','水稻','红薯'])
const cool=new Set(['菠菜','生菜','萝卜','小白菜','大白菜','香菜'])
const spacings={
 番茄:[45,75],黄瓜:[35,75],辣椒:[40,60],小白菜:[15,25],
 生菜:[25,30],萝卜:[8,25],菠菜:[10,25],草莓:[30,45],大蒜:[12,25]
}
const cropSteps={
 番茄:'选健壮苗，定植后浇透一次并立支架。主茎长高后用软绳松绑固定，每周检查绑点和底部病叶。果实膨大时保持根区干湿平稳。',
 黄瓜:'备好能固定牢的爬架。幼苗缓过来后把蔓引上架，浇水贴近土面。结瓜后隔天查看一次，达到品种要求的长度就采。',
 辣椒:'从健康苗开始，移栽前逐天增加户外光照；活棵后保持通风，开花时留意夜温和根区干湿，果实到目标颜色再采。',
 生菜:'在湿润的细土表面浅播并薄覆土，喷水保湿。真叶长稳后逐步间苗或带土移栽，从外围掰取食用大小的叶片。',
 小白菜:'整平土面、分行浅播，出苗后把过密的苗分两次拔稀。用防虫网罩住菜畦，压紧边缘，每隔两三天翻看叶背。',
 萝卜:'挑出石块，松开根系下方的土，直接播种。出真叶后间苗，留最健壮的一株。根部膨大后保持水分平稳，先拔一株检查大小。',
 草莓:'用健康种苗，铺排水良好的高畦或选带孔盆。栽苗时让叶片汇合处与土面齐平，果实下垫干净覆盖材料，及时摘掉坏果。'
}
const stages={
 seed:'播种后每天看表土和出苗，表土发干时用细水补湿。真叶是子叶之后长出的、具有该作物典型形状的叶，长出后再逐步间苗。',
 seedling:'移栽前逐天增加户外日照和通风。移栽当天先浇定根水（让根周围的土与根贴合），第二天看清晨叶片是否挺立。',
 growing:'在田里固定几株做对照，每隔两三天检查新叶、叶背和根区干湿。调整一次管理后先看新叶的变化，再决定下一步。',
 fruit:'每两三天检查花和幼果，并记录落花、落果与根区干湿。浇水尽量保持稳定，快成熟时按品种现有大小和颜色采收。'
}
const needs=[
 [/积水|排水|水涝|水泡|烂根|低洼|水淹|板结|黏土|粘土|暴雨|连阴雨/, '先处理积水与通气',
 '先停掉额外灌水。盆栽倒掉托盘水、查底孔；露地先疏通现有排水口，把水引到允许排水的位置。土攥起来黏成团时暂停翻耕，待松散后再整理高畦。24 小时后复查积水和萎蔫是否缓解。'],
 [/浇水|补水|干旱|太干|缺水|用水|灌溉|沙土|砂土|节水/, '按根区干湿浇水',
 '先扒开表层，检查约 5–10 厘米深的土；幼苗和浅盆检查浅一些。根区干散时，清晨沿根周慢浇，盆栽浇到盆底刚出水后倒掉积水。根区仍湿则暂缓，次日复查；露地优先分区滴灌和覆盖保墒。'],
 [/黄叶|发黄|枯叶|萎蔫|叶子蔫|卷叶|长不大|死苗|软倒/, '排查黄叶或萎蔫',
 '选一株正常苗做对照。先摸根区并检查底孔或畦沟，再看黄叶从老叶还是新叶开始、是否有斑点或根颈发黑。土湿先排水，土干先分次补水；土并不异常时拍全株、叶背和根颈，记录近三天的浇水和天气。'],
 [/虫|病害|黑斑|白粉|叶斑|斑点|小洞|叶片.*洞/, '区分虫咬和叶斑',
 '清晨翻看至少 5 株的叶背和芽心，拍清虫体、卵或斑点边缘。盆栽先单独摆放；露地做好标记并清理明显受害的残叶。两天后复查新增受害株数量，确认原因后再选对应的防治方法。'],
 [/不开花|不结果|不结瓜|只开花|落花|落果|授粉|坐果/, '检查开花和坐果',
 '连续三天记下日照、夜间低温、浇水和花量。先稳定根区干湿。黄瓜等瓜类要观察是否同时开放雌雄花；设施内也查昆虫访问情况，按品种是否需要授粉决定是否人工辅助。'],
 [/施肥|肥料|追肥|缺肥|底肥|黄叶/, '检查是否需要追肥',
 '先排除积水、干旱与低温，确认有新叶生长后再考虑追肥。有土壤检测结果时按其选择肥料；盆栽按标注用量从低档开始，肥液避开茎叶和很干的根区。一周后比较新叶和长势。'],
 [/多久|采收|收获|几天|快速|尽快/, '安排分批采收',
 '查种袋的生育天数从播种还是定植起算，结合当地霜期倒排。叶菜可以分两批播种，间隔约一周做对照；先采达到食用大小的一批，并记下实际采收日期。']
]

function weatherActions(days,crop,site){
 if(!days.length)return []
 const cold=days.find(day=>day.min<=2)
 const coolNight=days.find(day=>day.min<10)
 const rain=days.find(day=>day.rain>=25)
 const heat=days.find(day=>day.max>=32)
 const actions=[]
 if(cold)actions.push(cold.date+' 最低 '+cold.min+' ℃。'+(site==='shelter'
  ? '傍晚测棚内近地温度；按作物耐寒性决定加内覆盖。'
  : '有霜冻风险。喜温幼苗暂缓露地定植；已栽幼苗入夜前按耐寒性覆盖，次日上午通风。'))
 else if(warm.has(crop)&&coolNight&&site!=='shelter')actions.push(coolNight.date+' 最低 '+coolNight.min+' ℃，喜温苗先留在有光的保护环境，等夜温和实测地温符合品种要求再定植。')
 if(rain)actions.push(rain.date+' 预报降水 '+rain.rain+' 毫米。雨前清理排水口、固定支架；露地暂停额外灌水，暴雨后查低洼处。')
 if(heat)actions.push(heat.date+' 最高 '+heat.max+' ℃。午间高温时避开移栽；早晨查根区干湿，嫩苗可短时遮阴并保持通风。')
 if(!actions.length)actions.push('近期预报未触发本站低温、高温或集中降水提示。播种和补水前仍要检查实测地温和根区干湿。')
 return actions
}

function fieldPlan(input,weather){
 const question=typeof input.question==='string'?input.question.trim().slice(0,400):''
 const query=typeof input.crop==='string'?input.crop.trim().slice(0,30):''
 const named=query||planner.matchesCrop(question)||''
 let base=planner.cropPlan({...input,crop:named})
 if(!base)return null
 const {history=null,days=[]}=weather||{}
 const balcony=input.site==='pot'||/阳台|花盆|盆栽|种植箱/.test(question)
 const shelter=input.site==='shelter'||/大棚|温室|棚内/.test(question)
 const site=shelter?'shelter':balcony?'pot':'field'
 const wet=input.drainage==='wet'||/低洼|积水|黏土|粘土/.test(question)
 const dry=input.drainage==='dry'||/沙土|砂土|缺水|水源不稳/.test(question)
 const lowLight=input.light==='low'||/日照不足|光照不足|背阴|北向|散射光/.test(question)
 const recentCold=days.some(day=>day.min<10)
 const recentHeat=days.some(day=>day.max>=32)
 const current=input.current===true
 if(!named){
  let choice=base.crop
  if((site==='pot'||lowLight)&&!cool.has(choice))choice='小白菜'
  if(current&&recentCold&&warm.has(choice))choice='菠菜'
  if(!input.zone&&history?.cold<=0&&Math.floor(input.term/6)===3)choice='生菜'
  if(current&&recentHeat&&cool.has(choice)&&!lowLight)choice=site==='pot'?'空心菜':'豇豆'
  if(choice!==base.crop)base={...planner.cropPlan({...input,crop:choice}),fit:'按场地和时段筛选的备选'}
 }
 const topics=needs.filter(([pattern])=>pattern.test(question))
 const missing=base.fit.startsWith('资料库暂未收录')||
  (!named&&(topics.length>0||/想种|打算种|计划种/.test(question)))
 const crop=missing?'':base.crop
 const steps=topics.map(([,title,detail])=>({title,detail}))
 const add=(title,detail)=>steps.push({title,detail})
 if(wet&&!topics.some(([,title])=>title==='先处理积水与通气'))add('先整备排水','低洼地先找排水出口，再做略高于通道的种植畦。盆栽先通底孔并倒掉托盘水。下雨后记录积水消退时间。')
 if(dry&&!topics.some(([,title])=>title==='按根区干湿浇水'))add('先确定供水','先试浇一小畦，次日查看水是否渗到根区。适当覆盖土面；高温天按干湿少量分次补水，用水不稳定时先缩小试种面积。')
 const limitingLight=lowLight&&warm.has(crop)
 if(limitingLight)add('先改善光照','把盆移到日照最长的位置，记录晴天的直射光时数。光照暂时改善困难时，优先小面积试叶菜，并比较两处长势。')
 const limitedSpace=(site==='pot'&&['水稻','小麦','玉米','南瓜','冬瓜'].includes(crop))
 if(limitedSpace)add('核对空间与试种目标','家庭盆栽适合做少量观察。想稳定收获时，优先改种紧凑型生菜或小白菜，或更换为有足够空间的田块。')
 const winterCold=history?.cold<=0&&Math.floor(input.term/6)===3&&site==='field'
 if(winterCold)add('核对越冬条件','定位附近最冷月平均气温在冰点或以下。先核对越冬品种和实测地温，普通叶菜可先转有光照和保温条件的设施育苗。')
 if(history?.rain<400&&!dry&&site==='field')add('规划干季水源','附近多年降水偏少。春播前先确认供水，划出可稳定灌溉的试种面积；墒情合适再扩大。')
 if(history?.rain>=1100&&!wet&&site==='field')add('雨季准备','附近多年降水较多。选排水有出口的地段，雨季前整理畦沟，连续降水后检查根区和叶背。')
 const rice=crop==='水稻'
 if(rice)add('先核对水稻的田块条件','确认是准备按水稻方式管理的田块，并核实灌溉水源、独立排水和当地早中晚稻播期。育秧、移栽和水层控制按当地品种与栽培方式操作。')
 if(crop){
  add('作物操作',cropSteps[crop]||base.method)
  const stage=input.stage||(/开花|结果|结瓜|坐果/.test(question)?'fruit':/移栽|定植|幼苗/.test(question)?'seedling':'')
  if(Object.hasOwn(stages,stage))add('当前生长阶段',stages[stage])
  const spacing=spacings[crop]
  const mentionedArea=question.match(/(\d{1,6}(?:\.\d{1,2})?)\s*(平方米|平米|㎡|亩)/)
  const statedArea=input.area||(mentionedArea?Number(mentionedArea[1])*(mentionedArea[2]==='亩'?666.67:1):0)
  const area=typeof statedArea==='number'&&statedArea>0&&statedArea<=100000?statedArea:null
  if(spacing&&site!=='pot')add('布置试种畦','可先参考株距 '+spacing[0]+' 厘米、行距 '+spacing[1]+' 厘米，按品种和支架方式调整。'+
   (area?'按填写的净种植面积粗估约 '+Math.round(area/((spacing[0]/100)*(spacing[1]/100)))+' 个定植点；按实际畦形和边距扣减。':'先量出扣除走道后的净畦面积，再算种苗数。'))
  if(site==='pot')add('容器准备','先确认排水孔通畅、容器能放稳。叶菜可用长槽分批播，结果类选适合盆栽的品种并留足根系和支架空间。')
 }
 if(missing)add('补充作物信息','在「想种什么」中填入作物名称或选一个备选品种。以上排查建议可先执行；补齐作物后可获得对应的播栽步骤。')
 const budget=question.match(/(?:预算|成本|投入)[^\d。；，]{0,9}(\d{1,6}(?:\.\d{1,2})?)\s*(?:元|块)/)
 if(budget)add('按预算排采购顺序','把 '+budget[1]+' 元作为上限，先按当地单价列种苗、基质或整地、水与排水三项。超过上限先缩小试种面积，再决定是否添置新工具。')
 if(question&&!topics.length&&!named&&!missing)add('把需求补充到可执行','补充想种的作物、目前生长阶段或要解决的现象。例如「黄瓜开花后不结瓜」「生菜想在北向阳台种」。')
 const delay=current&&recentCold&&warm.has(crop)&&site!=='shelter'
 const localFit=delay?'近期夜温偏低，建议暂缓露地播栽'
  :winterCold&&crop?'所选节气遇当地冷季，优先核对设施保温或改期'
  :limitingLight?'光照受限，先改善环境再试结果类'
  :limitedSpace?'目前空间适合少量观察'
  :crop?base.fit:'待确认作物'
 const candidates=recentHeat&&current&&!lowLight?['空心菜','豇豆','黄瓜']:['菠菜','小白菜','生菜','萝卜']
 return {...base,crop,fit:localFit,question,steps,history,days,weatherActions:weatherActions(days,crop,site),
  climateBasis:history?'grid':weather?'unavailable':'province',
  alternatives:[...new Set([...base.alternatives,...candidates])]
   .filter(name=>name!==crop&&(!(delay||lowLight)||!warm.has(name))).slice(0,6)}
}
module.exports=fieldPlan
