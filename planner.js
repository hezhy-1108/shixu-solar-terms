const borders=require('./regions.json')
const rows=[
 ['北京',85415,'north'],['天津',53581,'north'],['河北',34665,'north'],['辽宁',39844,'cold'],['上海',88366,'river'],['江苏',55415,'river'],['浙江',67013,'river'],['福建',47857,'south'],['山东',42077,'north'],['广东',51474,'south'],['海南',34829,'south'],['山西',32441,'north'],['吉林',31318,'cold'],['黑龙江',31269,'cold'],['安徽',36782,'river'],['江西',36007,'river'],['河南',31552,'north'],['湖北',36947,'river'],['湖南',37679,'river'],['重庆',39713,'river'],['四川',34325,'river'],['贵州',28561,'hill'],['云南',29932,'hill'],['西藏',31358,'hill'],['陕西',33905,'north'],['甘肃',26612,'dry'],['青海',30117,'hill'],['宁夏',33355,'dry'],['新疆',30899,'dry'],['内蒙古',40077,'dry'],['广西',31125,'south']
]
const zones={
 north:['北方温带平原','菠菜','番茄','萝卜','菠菜','终霜前可育苗或保护栽培；夏季注意通风，秋播按本地初霜日倒排。'],
 cold:['东北冷凉区','生菜','菜豆','萝卜','生菜','春季先核对终霜日期，选择短生育期品种；冬季只在有光照和保温条件的设施内试种。'],
 river:['长江流域及西南盆地','小白菜','豇豆','萝卜','菠菜','雨季用高畦或带排水孔的容器，疏通畦沟；冬季遇寒潮及时覆盖。'],
 south:['南方温暖低海拔区','豇豆','空心菜','小白菜','生菜','高温多雨时防积水；凉季再安排喜冷凉的叶菜，台风前固定支架。'],
 dry:['西北干旱与半干旱区','萝卜','菜豆','菠菜','生菜','先确认可用灌溉水，再按根层干湿补水。秋季提早安排，寒冬采用有保温条件的设施。'],
 hill:['高原与冷凉山地','生菜','萝卜','菠菜','生菜','以所在海拔、无霜期和实测地温决定播期。短霜期优先短生育期叶菜；严寒时在有供暖采光条件的场所育苗。']
}
const methods={
 菠菜:'选适合本季的品种，按种袋说明浅沟条播、覆细土。出苗整齐后间苗，观察根层干湿再浇水，嫩叶达到食用大小时分次采收。',
 生菜:'在疏松育苗土表面浅播，轻覆细土，喷雾保湿。长出数片真叶后带土移栽，避免埋住叶心，先采外叶。',
 番茄:'在温暖明亮处育苗，霜冻风险过去后移入向阳的大盆或菜畦。栽后设支架、绑蔓，浇水时对准根部，果实转色成熟后采收。',
 菜豆:'准备排水良好的土壤，温度符合种袋要求后点播。蔓生品种提前搭架，开花结荚期保持水分平稳，嫩荚分批采收。',
 豇豆:'选向阳通风处，在土温适宜时穴播。蔓伸长前搭架引蔓，雨后检查排水，豆荚细嫩时分次采摘。',
 萝卜:'清除硬块和石子，松土后直播，幼苗长出真叶后按品种要求间苗。肉质根膨大期保持水分稳定，避免忽干忽湿。',
 小白菜:'整平畦面，分行浅播并轻浇。出苗后逐步间苗，巡查叶背虫情；株间拥挤前分批采收。',
 空心菜:'气温稳定温暖后，在湿润疏松的栽培土中播种或扦插。保持土壤湿润，茎叶长成后留节采摘，观察侧芽再生。'
}
function inside(x,y,ring){
 let hit=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j]
  if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function locate(lon,lat){
 if(!Number.isFinite(lon)||!Number.isFinite(lat))return null
 const f=borders.features.find(f=>{
  const polys=f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[f.geometry.coordinates]
  return polys.some(([outer,...holes])=>inside(lon,lat,outer)&&!holes.some(r=>inside(lon,lat,r)))
 })
 return rows.find(([name])=>f?.properties.name.startsWith(name))?.[0]||null
}
function plan({province,zone,budget,term}){
 const row=rows.find(r=>r[0]===province)
 if(!row||!Number.isInteger(term)||term<0||term>23)return null
 const region=zones[zone||row[2]]
 if(!region||!Array.isArray(region))return null
 const recommended=row[1]<35000?'basic':row[1]<50000?'medium':'plus'
 const tiers={basic:['节约试种','复用有排水孔的容器，一次只试一个品种，优先购买种子和基质。'],medium:['分批对照','用两个容器分批播种，分别记录发芽和采收情况，再决定是否扩大。'],plus:['小型示范','先做一组基础栽培，再增设温度计和简易节水灌溉，与基础组比较用水和长势。']}
 const selected=budget||recommended
 if(!Object.hasOwn(tiers,selected))return null
 const crop=region[1+Math.floor(term/6)]
 return {province,zone:region[0],income:row[1],crop,method:methods[crop],climate:region[5],tier:tiers[selected][0],investment:tiers[selected][1],automatic:!budget}
}
const extra={
 黄瓜:['春夏','温暖后育苗或直播；定植后搭架引蔓，结瓜期保持水分均匀，及时采嫩瓜。'],
 辣椒:['春夏','温暖处育苗，夜温稳定后带土移栽；保持光照和通风，分批采收。'],
 茄子:['春夏','育苗后移到向阳、疏松的菜畦，适度搭支撑，长势稳定后保持根层水分。'],
 南瓜:['春夏','避开霜冻点播，预留爬蔓空间，开花期观察授粉，成熟后采收。'],
 草莓:['秋','选择健壮种苗，高畦定植，避免埋住苗心；用洁净覆盖物减少果实接触湿土。'],
 大蒜:['秋','选择饱满蒜瓣，芽端朝上栽，轻覆土；北方越冬前留意低温，翌年叶片转黄后观察是否成熟。'],
 小麦:['秋','冬小麦按当地农技推荐的品种及适播期条播；出苗后查苗，越冬前按墒情管理。春小麦须另按当地春播制度。'],
 水稻:['春夏','先确认田块有可靠灌溉和排水；按当地早中晚稻品种及季别育秧或直播，依生育阶段管理水层。'],
 玉米:['春夏','地温达到品种要求后播种，成行成块种植有利授粉；抽雄吐丝期关注水分，按鲜食或籽粒用途判断收获。'],
 红薯:['春夏','霜冻风险过去后用壮苗扦插，采用疏松高垄并保持排水；挖收前留意初霜。'],
 土豆:['春秋','选健康种薯，适时播种并培土盖住块茎；避开高温积水，收获后避光保存。'],
 大白菜:['秋','按当地秋播期直播或育苗，长出真叶后间苗；包心阶段保持水分平稳，巡查叶背。'],
 香菜:['春秋','凉爽时在细碎苗床浅播，轻覆并保湿；间苗后分批采收。'],
 冬瓜:['春夏','温暖后定植，选光照充足、排水良好的田块，留足藤蔓空间，对架栽果实做承托。']
}
const aliases={西红柿:'番茄',樱桃番茄:'番茄',圣女果:'番茄',朝天椒:'辣椒',马铃薯:'土豆',甘薯:'红薯',地瓜:'红薯',四季豆:'菜豆',小青菜:'小白菜',小萝卜:'萝卜',芫荽:'香菜',稻谷:'水稻'}
const cropNames=[...Object.keys(methods),...Object.keys(extra)]
function findCrop(query){return Object.hasOwn(aliases,query)?aliases[query]:cropNames.find(n=>n===query)}
function matchesCrop(text){return [...cropNames,...Object.keys(aliases)].sort((a,b)=>b.length-a.length).find(n=>text.includes(n))}
function cropPlan(input){
 const base=plan(input)
 if(!base)return null
 const query=typeof input.crop==='string'?input.crop.trim():''
 const season='春夏秋冬'[Math.floor(input.term/6)]
 const crop=findCrop(query)
 const alternatives=[...new Set([base.crop,...cropNames.filter(n=>extra[n]?.[0].includes(season))])].slice(0,6)
 if(!query)return {...base,fit:'本地优先试种',alternatives}
 if(!crop)return {...base,fit:'资料库暂未收录「'+query.slice(0,30)+'」',method:'可尝试常用别名，或查看本季备选。',alternatives}
 const generic={菠菜:'春秋冬',生菜:'春秋冬',番茄:'春夏',菜豆:'春夏',豇豆:'春夏',萝卜:'春秋',小白菜:'春秋冬',空心菜:'春夏'}
 const fit=crop===base.crop?'本地优先试种':(generic[crop]||extra[crop][0]).includes(season)?'季节初步匹配，需核对当地播期与品种':'与常用播期有差异，优先改期或咨询当地农技人员'
 return {...base,crop,fit,method:methods[crop]||extra[crop][1],alternatives}
}
module.exports={locate,plan,cropPlan,cropNames,matchesCrop,regions:rows.map(r=>r[0]),zones:Object.entries(zones).map(([key,v])=>[key,v[0]])}
