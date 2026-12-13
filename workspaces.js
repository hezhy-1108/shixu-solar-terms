const fs = require('node:fs')
const path = require('node:path')
const {randomUUID, randomBytes} = require('node:crypto')
const file = path.join(__dirname, 'workspaces.json')
let data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {gardens:[], rooms:[]}
const {projects,stages:schoolStages}=require('./projects')
function validateProject(input){
 if(!projects.some(project=>project.id===input.project)||!Number.isInteger(input.stage)||!schoolStages[input.stage]){
  fail(400,'请选择活动和学段。')
 }
 return {project:input.project,stage:input.stage}
}
function practice(owner,input){
 const entries=data.practice||[]
 if(!input)return entries.filter(item=>item.owner===owner)
 if(input.action==='remove'){
  const next=entries.filter(item=>item.owner!==owner||item.id!==input.id)
  if(next.length===entries.length)fail(404,'作品已不存在。')
  commit({...data,practice:next})
  return {id:input.id}
 }
 const selection=validateProject(input)
 if(input.action!=='save'||!Number.isInteger(input.term)||input.term<0||input.term>23)fail(400,'活动或节气无效。')
 const entry={
  id:randomUUID(),owner,...selection,term:input.term,at:new Date().toISOString(),
  process:text(input.process,'我的做法',600),
  evidence:text(input.evidence,'我的发现',600),
  reflection:text(input.reflection,'下次改进',500)
 }
 commit({...data,practice:[entry,...entries]})
 return entry
}
const stages = ['播种','出苗','移栽','日常观察','开花结果','收获','复查']
function commit(next){
 fs.writeFileSync(file+'.tmp',JSON.stringify(next))
 fs.renameSync(file+'.tmp',file)
 data=next
}
function fail(status,message){throw Object.assign(Error(message),{status})}
function text(value,label,length,optional=false){
 const content=typeof value==='string'?value.trim():''
 if(content.length>length||(!optional&&!content))fail(400,label+'需填写，最多 '+length+' 字。')
 return content
}
function cropFor(gardens,owner,id){
 const crop=gardens.find(g=>g.id===id&&g.owner===owner)
 if(!crop)fail(404,'找不到这份档案。')
 return crop
}
function garden(owner,method,input){
 if(method==='GET')return data.gardens.filter(g=>g.owner===owner)
 const gardens=structuredClone(data.gardens)
 if(input.action==='create'){
  gardens.unshift({id:randomUUID(),owner,name:text(input.name,'作物名称',36),place:text(input.place,'种植地点',60,true),created:new Date().toISOString(),entries:[]})
 }else{
  const crop=cropFor(gardens,owner,input.crop)
  if(input.action==='record'){
   if(!stages.includes(input.stage))fail(400,'请选择记录阶段。')
   const date=input.date
   if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)fail(400,'请选择有效日期。')
   const photo=input.photo||''
   if(typeof photo!=='string'||photo.length>240000||(photo&&!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/.test(photo)))fail(400,'照片须为压缩后的 JPEG。')
   crop.entries.unshift({id:randomUUID(),date,stage:input.stage,content:text(input.content,'观察记录',400),photo})
  }else if(input.action==='remove-record'){
   if(!crop.entries.some(e=>e.id===input.entry))fail(404,'记录已不存在。')
   crop.entries=crop.entries.filter(e=>e.id!==input.entry)
  }else if(input.action==='remove'){
   gardens.splice(gardens.indexOf(crop),1)
  }else fail(400,'档案操作无效。')
 }
 commit({...data,gardens})
 return data.gardens.filter(g=>g.owner===owner)
}
function roomView(rooms,account){
 return rooms.filter(r=>r.owner===account.id||r.members.some(m=>m.id===account.id)).map(r=>{
  const teacher=r.owner===account.id&&account.role==='teacher'
  return {
   id:r.id,name:r.name,teacher,canSubmit:!teacher&&account.role==='student',code:teacher?r.code:undefined,
   memberCount:teacher?r.members.length:undefined,
   tasks:r.tasks.map(t=>({...t,submissions:t.submissions.filter(s=>teacher||s.owner===account.id).map(({attachment,...report})=>({
    ...report,attachment:attachment?{name:attachment.name}:null
   }))}))
  }
 })
}
function ownsClass(accountId){return data.rooms.some(room=>room.owner===accountId)}
function classroomOverview(account){
 const teacher=account.role==='teacher'
 const rooms=data.rooms.filter(room=>teacher?room.owner===account.id:room.members.some(member=>member.id===account.id))
 const tasks=rooms.flatMap(room=>room.tasks.map(task=>{
  const reports=teacher?task.submissions:task.submissions.filter(report=>report.owner===account.id)
  const own=reports[0]
  return {
   id:task.id,room:room.id,className:room.name,title:task.title,due:task.due||'',
   state:teacher?'':own?.review?.result==='revise'?'revise':own?.feedback?'reviewed':own?'submitted':task.due&&Date.parse(task.due)<Date.now()?'closed':'todo',
   waiting:teacher?reports.filter(report=>!report.feedback).length:undefined
  }
 }))
 return {classes:rooms.length,tasks}
}
function reportFile(value){
 if(!value)return null
 const name=Buffer.from(text(value.name,'文件名',130).split(/[\\/]/).pop(),'utf8').toString('utf8')
 const type=name.split('.').pop().toLowerCase()
 const formats={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg'}
 const base64=value.base64
 if(!Object.hasOwn(formats,type)||typeof base64!=='string'||base64.length>2796204||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(base64))fail(400,'仅支持 2 MB 内的 PDF、JPG 或 PNG。')
 const buffer=Buffer.from(base64,'base64')
 const signature=buffer.subarray(0,8).toString('hex')
 if(buffer.length>2097152||!(type==='pdf'?signature.startsWith('255044462d'):type==='png'?signature==='89504e470d0a1a0a':signature.startsWith('ffd8ff')))
  fail(400,'文件内容与所选格式不匹配，或超过 2 MB。')
 return {name,mime:formats[type],base64}
}
function attachmentFor(account,id){
 for(const room of data.rooms){
  const teacher=account.role==='teacher'&&room.owner===account.id
  if(!teacher&&!room.members.some(member=>member.id===account.id))continue
  for(const task of room.tasks){
   const report=task.submissions.find(item=>item.id===id&&(teacher||item.owner===account.id))
   if(report?.attachment)return report.attachment
  }
 }
 fail(404,'找不到这份附件。')
}
function classroom(account,method,input){
 if(method==='GET')return roomView(data.rooms,account)
 const rooms=structuredClone(data.rooms)
 if(input.action==='create'){
  if(account.role!=='teacher')fail(403,'仅教师账号可以创建班级。')
  let code
  do{code=randomBytes(5).toString('hex').toUpperCase()}while(rooms.some(r=>r.code===code))
  rooms.unshift({id:randomUUID(),owner:account.id,code,name:text(input.name,'班级名称',50),members:[],tasks:[]})
 }else if(input.action==='join'){
  if(account.role!=='student')fail(403,'仅学生账号可以使用加入码。')
  const code=typeof input.code==='string'?input.code.trim().toUpperCase():''
  const room=rooms.find(r=>r.code===code)
  if(!room)fail(404,'班级加入码无效。')
  if(room.owner!==account.id&&!room.members.some(m=>m.id===account.id))room.members.push({id:account.id})
 }else{
  const room=rooms.find(r=>r.id===input.room)
  const teacher=room?.owner===account.id&&account.role==='teacher'
  if(!room||(!teacher&&!room.members.some(m=>m.id===account.id)))fail(404,'找不到这个班级。')
  if(input.action==='assign'){
   if(!teacher)fail(403,'只有班级创建者可以布置任务。')
   if(!Number.isInteger(input.term)||input.term<0||input.term>23)fail(400,'请选择节气。')
   const due=text(input.due,'截止时间',35,true)
   if(due&&!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(due))fail(400,'请输入有效截止时间。')
   if(due&&(!Number.isFinite(Date.parse(due))||new Date(due).toISOString()!==due))fail(400,'请输入有效截止时间。')
   const format=input.format||'text'
   if(!['text','optional','required'].includes(format))fail(400,'请选择报告提交格式。')
   const selection=input.project?validateProject(input):{}
   room.tasks.unshift({...selection,id:randomUUID(),term:input.term,title:text(input.title,'任务标题',70),instructions:text(input.instructions,'任务要求',1400),
    due,format,structured:input.structured===true,created:new Date().toISOString(),submissions:[]})
  }else{
   const task=room.tasks.find(t=>t.id===input.task)
   if(!task)fail(404,'找不到这项任务。')
   if(input.action==='submit'){
    if(account.role!=='student'||teacher)fail(403,'仅本班学生可以提交报告。')
    const previous=task.submissions.findIndex(s=>s.owner===account.id)
    const old=task.submissions[previous]
    const at=new Date().toISOString()
    if(task.due&&at>task.due&&old?.review?.result!=='revise')fail(409,'提交已截止。教师要求修改时可重新提交。')
    const format=task.format||'text'
    if(format==='text'&&input.attachment)fail(400,'这项任务只接收在线报告。')
    const attachment=reportFile(input.attachment)||old?.attachment||null
    if(format==='required'&&!attachment)fail(400,'请随在线报告上传附件。')
    const report=task.structured?{
     process:text(input.process,'条件与操作',600),
     evidence:text(input.evidence,'结果与证据',600),
     reflection:text(input.reflection,'反思与下一步',500)
    }:null
    const content=report?Object.values(report).join('\n\n'):text(input.content,'实践报告',800)
    const previousReview=old?.review||old?.previousReview||(old?.feedback?{feedback:old.feedback,result:'complete'}:null)
    const submission={id:randomUUID(),owner:account.id,name:account.name,content,report,attachment,at,feedback:'',
     revision:(old?.revision||Number(Boolean(old)))+1,previousReview}
    if(previous<0)task.submissions.push(submission)
    else task.submissions[previous]=submission
   }else if(input.action==='review'){
    if(!teacher)fail(403,'只有班级创建者可以点评。')
    const submission=task.submissions.find(s=>s.id===input.submission)
    if(!submission)fail(404,'找不到这份报告。')
    submission.feedback=text(input.feedback,'点评',500)
    const result=input.result||'complete'
    if(!['complete','revise'].includes(result))fail(400,'请选择评阅结果。')
    const scores=input.scores
    if(scores!==undefined&&(!scores||!['process','evidence','reflection'].every(key=>Number.isInteger(scores[key])&&scores[key]>=1&&scores[key]<=4)))
     fail(400,'三个评价维度均需给出 1 至 4 级。')
    submission.review={feedback:submission.feedback,result,scores:scores?{
     process:scores.process,evidence:scores.evidence,reflection:scores.reflection
    }:null,at:new Date().toISOString()}
   }else fail(400,'课堂操作无效。')
  }
 }
 commit({...data,rooms})
 return roomView(data.rooms,account)
}
module.exports={practice,garden,classroom,ownsClass,attachmentFor,classroomOverview}


