const webAnswer=require('./web-answer')

const sources=[
 ['教育部 · 义务教育劳动课程标准（2022年版）','https://www.moe.gov.cn/srcsite/A26/s8001/202204/W020220420582367012450.pdf'],
 ['泰安市教育局 · 劳动实践活动设计要求','https://jyj.taian.gov.cn/art/2023/4/24/art_167614_10299668.html'],
 ['烟台市教育局 · 校园种植课例与过程评价','https://www.yantai.gov.cn/col/col72297/art/2026/art_b8c1f9e64135413eb8c1b0a889df07a2.html']
]
const {stages}=require('./projects')
const sites={
 garden:['校园菜畦','按小组划出带标识的区域，准备适龄小工具、标牌、记录表和洗手条件。','活动前检查路面和工具，教师先演示，再由学生分区操作。遇雨或场地泥滑，转室内用容器做同类小样。'],
 indoor:['教室盆栽','每组备浅盘或带底孔容器、托盘、材料袋和记录表。先铺吸水垫，桌面留出通道。','控制桌面用水；土样和工具集中发放。结束后回收散土、倒掉托盘积水并清洁双手。'],
 home:['家庭实践','学生事先确认可用的容器、观察材料和家里能操作的位置。教师准备无材料时可替代的观察任务。','活动安排在地面或稳固桌面上。使用尖锐工具的环节由成人负责，报告可交手绘图和观察记录。'],
 virtual:['3D 菜园辅助','准备同一作物的常规情境与一个异常情境，给每组记录表和访问入口。另准备能在桌面上操作的标记、播种对照或观察样本。','先用模拟比较一次只改一个操作的后果，再由教师组织安全的实物操作。证据分别标注模拟和亲手实践。']
}
const projects={
 sow:['播种与出苗观察','给容器编号。在相同条件下用同批种子做两份小样，按种袋说明播种，记录播种数、深度和日期。复查时数出苗数。','至少保留播种当天和下一次观察的两笔记录，记录种子总数、出苗数和观察间隔。'],
 water:['根区干湿和浇水判断','先在两个标记容器中比较根区干湿。由学生记录判断依据，再对需要补水的一盆慢浇，另盆保留作对照。','记录操作前后根区干湿、实际浇水量或所用量具，以及第二次复查结果。'],
 observe:['节气物候观察','同组选择两个便于重复返回的点，用同一张表记叶芽、叶片或花的状态。每人负责一个观察指标，再把描述合并。','标明地点、日期与观测条件。交两次记录或两个点位的对照，说明观察到的差异。']
}
function clean(value,limit){return typeof value==='string'?value.trim().slice(0,limit):''}
async function lessonPlan(input,term){
 const stage=stages[Number(input.stage)],site=Object.hasOwn(sites,input.site)?sites[input.site]:null
 const minutes=input.minutes,count=input.count
 if(!term||!stage||!site||!Number.isInteger(minutes)||minutes<20||minutes>180||!Number.isInteger(count)||count<1||count>120)return null
 const need=clean(input.need,400)
 const activity=Object.hasOwn(projects,input.activity)?projects[input.activity]:null
 const [name,method,evidence]=activity||[term.lesson.farm[0],term.guide[2],'交日期、地点、本人做过的操作、至少一条过程证据和下一次复查计划。']
 const groupSize=Number(input.stage)===0?3:4,groups=Math.ceil(count/groupSize)
 const prep=Math.round(minutes*.15),demo=Math.round(minutes*.20),reflect=Math.round(minutes*.15)
 const practice=minutes-prep-demo-reflect
 const younger=Number(input.stage)<=1
 const title=(term.name+' · '+name).slice(0,70)
 const sections=[
  ['学情与目标',stage+'，'+count+' 人，'+minutes+' 分钟。学生在示范后能独立完成一项操作，说明它与'+term.name+'时令的关系，并用一条观察证据提出下次改进。'+(younger?'允许用图、数字和口述记录。':'要求写明条件、对照和结论的边界。')],
  ['重点与难点','重点是操作顺序与记录证据。难点是分清“做了什么”和“看到什么”。教师用一组样本示范如何从记录得出结论。'],
  ['准备、分组与安全',site[0]+'。'+site[1]+' 约 '+groups+' 组，每组最多 '+groupSize+' 人，轮换操作、记录和复查。'+site[2]],
  ['导入与分工 · '+prep+' 分钟',term.guide[1]+' 先请学生说出自己在这个节气见过的场景，再公布今天要完成的操作和分工。'],
  ['教师示范 · '+demo+' 分钟','教师先完整做一遍，再故意展示一份缺少日期或操作数据的记录，让学生补全。分组前抽查两名学生复述器材使用和收尾步骤。'],
  ['分组实践 · '+practice+' 分钟',method+' 学生轮换岗位，教师各组选一份记录，核对操作与证据是否能对应。'],
  ['交流、收尾与复查 · '+reflect+' 分钟','每组用“我们做了……看到……下一步要……”汇报。教师检查操作区清洁和工具归还，布置下一次在相近条件下复查。'],
  ['提交要求与评价',evidence+' 按操作过程、证据质量、反思与改进三个维度评阅。给出一个具体亮点、一个证据缺口及一项可完成的改进。']
 ]
 if(need){
  const adjustments=[]
  if(/无户外|没有菜地|下雨|室内|教室/.test(need))adjustments.push('为没有户外条件的课堂预备桌面小样，出示同地点的照片作为补充。')
  if(/预算|材料少|低成本/.test(need))adjustments.push('重复使用清洁容器和托盘，工具每组共享，先列明必须购买的种子或耗材。')
  if(/对照|实验|探究/.test(need))adjustments.push('每组只改变一个变量，保留对照组并使用同一记录尺度。')
  if(/拍照|照片|图片/.test(need))adjustments.push('同一角度记录前后变化，样本编号入镜，避开人脸和个人信息。')
  sections.splice(3,0,['教学调整', (adjustments.join(' ')||'请把以下要求落实到分组、材料或评价标准中。')+' 教师需求：'+need])
 }
 let links=sources,mode='已收录公开模板'
 if(input.online===true){
  const result=await webAnswer('义务教育 劳动课 教学设计 教案 模板 课程目标 准备 实践评价 '+term.name+' '+(activity?name:'节气种植')).catch(()=>null)
  if(result?.links.length){links=[...sources,...result.links.filter(([,url])=>!sources.some(([,site])=>site===url)).slice(0,3)];mode='已附本次联网找到的参考'}
  else mode='联网暂不可用，已采用收录的公开模板'
 }
 return {title,sections,links,mode,term:term.id,
  task:{title,instructions:[method,evidence,'报告填写操作过程、结果与证据、反思与下一步。'].join('\n'),format:'optional'}}
}
module.exports=lessonPlan
