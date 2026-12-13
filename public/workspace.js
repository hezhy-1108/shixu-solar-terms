const $=s=>document.querySelector(s)
const route=location.pathname.slice(1)
const endpoint='/api/'+route
const titles={
 garden:['种植记录','作物成长档案','为每一盆或每块地保存播种、出苗、移栽、收获和复查记录。'],
 classroom:['节气劳动课','劳动课堂','用班级加入码组织实践。布置任务、提交过程记录，再根据观察证据给出点评。'],
 diagnose:['种植入门','种植问题排查','拍照获取观察线索，或按症状逐项检查。'],
 simulate:['种植实践','3D 菜园','从播种到采收，观察操作怎样改变土壤和长势。']
}
let rows=[],selected='',terms=[]
let projectDraft=null, personalWork=[]
const classQuery=new URLSearchParams(location.search)
let classroomView='classes',classroomTeacher=false
const values=form=>Object.fromEntries(new FormData(form))
function node(tag,text,cls){
 const element=document.createElement(tag)
 if(text!==undefined)element.textContent=text
 if(cls)element.className=cls
 return element
}
function link(label,url){
 const element=node('a',label);element.href=url
 if(url.startsWith('https:')){element.target='_blank';element.rel='noopener'}
 return element
}
function button(label,handler,cls){
 const element=node('button',label,cls);element.type='button';element.onclick=handler
 return element
}
let statusTimer
function status(text){
 const output=$('#workStatus')
 clearTimeout(statusTimer)
 output.textContent=text
 if(text)statusTimer=setTimeout(()=>{output.textContent=''},7000)
}
function toggleView(menu,target){
 for(const tab of menu.children){
  const id=tab.getAttribute('aria-controls')
  const active=id===target
  tab.setAttribute('aria-pressed',String(active))
  document.getElementById(id).hidden=!active
 }
}
function viewSwitcher(menu){
 for(const tab of menu.children)tab.onclick=()=>toggleView(menu,tab.getAttribute('aria-controls'))
}
async function api(url,input){
 const response=await fetch(url,input?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)}:undefined)
 if(response.status===401){location.reload();throw Error('请重新登录。')}
 const body=await response.json()
 if(!response.ok)throw Error(body.error)
 return body
}
async function mutate(input,success){
 const previousRooms=input.action==='join'?new Set(rows.map(row=>row.id)):null
 rows=await api(endpoint,input)
 if(input.action==='create')selected=rows[0]?.id||''
 if(input.action==='join'){
  selected=rows.find(row=>!previousRooms.has(row.id))?.id||selected
  if(rows.some(room=>room.tasks.some(task=>task.project)))personalWork=await api('/api/practice')
 }
 render();status(success)
}
function bind(form,handler){
 form.onsubmit=async event=>{
  event.preventDefault()
  const submit=form.querySelector('button[type=submit],button:not([type])')
  if(submit?.disabled)return
  if(submit)submit.disabled=true
  try{await handler(form)}
  catch(error){status(error.message)}
  finally{if(submit)submit.disabled=false}
 }
}
function renderMenu(host,label,detail){
 host.replaceChildren(...rows.map(row=>{
  const pick=button(label(row),()=>{
   if(row.id===selected)return
   selected=row.id
   const url=new URL(location.href)
   url.searchParams.set(route==='garden'?'record':'room',row.id)
   url.searchParams.delete('task')
   history.replaceState(null,'',url)
   render()
   status('')
   if(matchMedia('(max-width:760px)').matches){
    $(route==='garden'?'#cropDetail':'#classDetail').scrollIntoView({block:'start'})
   }
  })
  pick.append(node('span',detail(row)))
  pick.setAttribute('aria-pressed',String(row.id===selected));return pick
 }))
}
function localDate(){
 const now=new Date()
 return new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
async function photo(file){
 if(!file?.size)return ''
 if(file.size>16*1024*1024)throw Error('照片文件太大，请选择小于 16 MB 的图片。')
 const bitmap=await createImageBitmap(file)
 try{
  const scale=Math.min(1,760/Math.max(bitmap.width,bitmap.height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  for(const quality of [.82,.65,.45,.28]){
   const encoded=canvas.toDataURL('image/jpeg',quality)
   if(encoded.length<=240000)return encoded
  }
  throw Error('压缩后仍过大，请换一张照片。')
 }finally{bitmap.close()}
}
async function remove(input,prompt,success){
 if(!confirm(prompt))return
 try{await mutate(input,success)}catch(error){status(error.message)}
}
function renderGarden(crop){
 renderMenu($('#cropList'),g=>g.name,g=>g.entries.length+' 条记录')
 $('#cropCount').textContent=rows.length+' 份'
 $('#gardenEmpty').hidden=Boolean(crop)
 $('#cropDetail').hidden=!crop
 if(!crop){
  $('#createCropPanel').open=true
  return
 }
 $('#cropName').textContent=crop.name
 $('#cropPlace').textContent=crop.place||'尚未填写种植地点'
 $('#cropViews button[aria-controls="timeline"]').textContent='成长时间线 · '+crop.entries.length
 $('#dropCrop').onclick=()=>remove({action:'remove',crop:crop.id},'删除档案及其中全部记录？','档案已删除。')
 const timeline=$('#timeline')
 timeline.replaceChildren(...[...crop.entries].sort((a,b)=>b.date.localeCompare(a.date)).map(entry=>{
  const article=node('article',undefined,'record')
  article.append(node('strong',entry.date+' · '+entry.stage),node('p',entry.content))
  if(entry.photo){
   const image=node('img');image.src=entry.photo;image.alt=entry.stage+'观察照片';image.loading='lazy';article.append(image)
  }
  article.append(button('删除这条记录',()=>remove({action:'remove-record',crop:crop.id,entry:entry.id},'删除这条成长记录？','记录已删除。'),'delete'))
  return article
 }))
 if(!crop.entries.length)timeline.append(node('p','先记下一次播种或观察。'))
}
function exportReports(room,task){
 const csvCell=value=>{
  let text=String(value??'')
  if(/^[\s\uFEFF]*[=+\-@]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text
  return '"'+text.replace(/"/g,'""')+'"'
 }
 const table=[['班级','任务','学生','提交时间','实践报告','附件','评阅状态','操作过程','证据质量','反思改进','点评'],
  ...task.submissions.map(s=>[room.name,task.title,s.name,s.at,s.content,s.attachment?.name,reportStatus(s),
   s.review?.scores?.process,s.review?.scores?.evidence,s.review?.scores?.reflection,s.feedback])]
 const url=URL.createObjectURL(new Blob(['\ufeff'+table.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=link('下载',url);a.download='劳动课堂报告.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
const reportFields=[
 ['process','条件与操作','写清日期、地点、材料、本人完成的步骤',600],
 ['evidence','结果与证据','写下数据、现象或附件中证据的位置',600],
 ['reflection','反思与下一步','写出困难、原因和下一次如何复查',500]
]
const rubric={process:'操作过程',evidence:'证据质量',reflection:'反思与改进'}
const formats={text:'在线填写',optional:'在线填写，可附文件',required:'在线填写，并上传文件'}
const reportStatus=report=>report.review?.result==='revise'?'待修改':report.feedback?'已点评':'待点评'
function labeled(label,field){const wrapper=node('label',label);wrapper.append(field);return wrapper}
function select(name,choices,value){
 const field=node('select');field.name=name
 field.append(...choices.map(([key,label])=>new Option(label,key)))
 if(value!==undefined)field.value=value
 return field
}
function reportField(label,name,limit,value,placeholder){
 const field=node('textarea')
 field.name=name;field.maxLength=limit;field.rows=3;field.required=true;field.value=value||'';field.placeholder=placeholder
 return labeled(label,field)
}
function saveText(name,body){
 const url=URL.createObjectURL(new Blob(['\ufeff',body],{type:'text/plain;charset=utf-8'}))
 const a=link('下载',url);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function attachmentLink(submission){
 return link('下载附件 · '+submission.attachment.name,'/api/classroom/attachment/'+submission.id)
}
function reviewForm(room,task,report){
 const form=node('form',undefined,'reviewForm')
 const choices=[['1','1 · 需要指导'],['2','2 · 基本完成'],['3','3 · 达到要求'],['4','4 · 示范水平']]
 const ratings=node('div',undefined,'classFields')
 for(const [key,label] of Object.entries(rubric)){
  const field=select(key,[['','请选择'],...choices],report.review?.scores?.[key]??'')
  field.required=true
  ratings.append(labeled(label,field))
 }
 form.append(ratings,labeled('评阅结果',select('result',[['complete','已完成'],['revise','退回修改']],report.review?.result)),
  reportField('具体点评','feedback',500,report.feedback,'写一个具体亮点、一条应补充的证据和下一步怎么做'),
  node('button','保存点评','action'))
 bind(form,async form=>{
  const {feedback,result,process,evidence,reflection}=values(form)
  await mutate({action:'review',room:room.id,task:task.id,submission:report.id,feedback,result,
   scores:{process:Number(process),evidence:Number(evidence),reflection:Number(reflection)}},'点评已保存。')
 })
 return form
}
function renderReport(review, label){
 const section=node('div',undefined,'submission')
 section.append(node('strong',label),node('p',review.feedback,'reportText'))
 if(review.scores)section.append(node('p',Object.entries(rubric).map(([key,name])=>name+' '+review.scores[key]+' / 4').join('　'),'fine'))
 return section
}
async function uploadReport(file){
 if(!file?.size)return null
 if(file.size>2097152||!(/\.(pdf|png|jpe?g)$/i.test(file.name)))throw Error('仅支持 2 MB 内的 PDF、JPG 或 PNG。')
 const value=await new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(Error('文件读取失败，请重新选择。'))
  reader.readAsDataURL(file)
 })
 return {name:file.name,base64:value.split(',')[1]}
}
function submissionForm(room,task,own,format){
 const form=node('form',undefined,'reportForm')
 if(task.structured){
  const matches=personalWork.filter(entry=>entry.project===task.project&&entry.term===task.term&&entry.stage===task.stage)
  if(matches.length){
   const pick=select('savedWork',matches.map(item=>[item.id,new Date(item.at).toLocaleString('zh-CN')+' · '+item.evidence.slice(0,16)]))
   form.append(labeled('我的工坊作品',pick),button('从成果册填入报告',()=>{
    const entry=matches.find(item=>item.id===pick.value)
    if(reportFields.some(([key])=>form.elements[key].value.trim())&&!confirm('用选择的作品替换目前填写的三段内容？'))return
    for(const [key] of reportFields)form.elements[key].value=entry[key]
    form.elements.process.focus()
   }))
  }
  for(const [key,label,hint,max] of reportFields)form.append(reportField(label,key,max,own?.report?.[key],hint))
 }else form.append(reportField('实践报告','content',800,own?.content,'写下实际操作和观察结果'))
 if(format!=='text'){
  const input=node('input')
  input.type='file';input.name='file';input.accept='.pdf,.jpg,.jpeg,.png'
  input.required=format==='required'&&!own?.attachment
  form.append(labeled('附件（PDF、JPG、PNG，最多 2 MB）',input))
 }
 form.append(node('button',own?'提交新版本':'提交报告','action'))
 bind(form,async form=>{
  const {file,...fields}=values(form)
  await mutate({action:'submit',room:room.id,task:task.id,...fields,attachment:await uploadReport(file)},'报告已提交。')
 })
 return form
}
function taskCard(room,task){
 const card=node('article',undefined,'classTask')
 card.id='task-'+task.id
 const format=task.format||'text'
 const due=task.due?'截止 '+new Date(task.due).toLocaleString('zh-CN'):'未设截止时间'
 const heading=node('div',undefined,'workHeading')
 const pending=task.submissions.filter(s=>!s.feedback).length
 const own=task.submissions[0]
 const closed=task.due&&Date.now()>Date.parse(task.due)
 const label=room.teacher?'待点评 '+pending+' 份':own?reportStatus(own):closed?'已截止':'待提交'
 heading.append(node('h3',task.title),node('strong',label,'taskState'))
 const taskSheet=task.project?link('打开配套工坊任务单 →','/practice?'+new URLSearchParams({term:task.term,project:task.project,stage:task.stage})):link(terms[task.term].name+' · 打开劳动实践任务 →','/learn/farm/'+task.term+'/task')
 card.append(heading,node('p',formats[format]+' · '+due,'fine'))
 if(room.teacher&&classroomView!=='review'){
  const details=node('details',undefined,'taskBrief')
  details.append(node('summary','查看任务要求'),node('p',task.instructions,'reportText'),taskSheet)
  card.append(details,node('p','已提交 '+task.submissions.length+' / '+room.memberCount+' 人'),
   button('查看与评阅报告',()=>{
    chooseClassView('review',task.id)
    document.getElementById('task-'+task.id)?.scrollIntoView({block:'start'})
   }))
  return card
 }
 card.append(node('p',task.instructions,'reportText'),taskSheet)
 if(room.teacher){
  const filter=select('filter',[['all','全部报告'],['待点评','待点评'],['待修改','待修改'],['已点评','已点评']])
  const reports=node('div')
  const tools=node('div',undefined,'reportTools')
  tools.append(labeled('筛选报告',filter),button('导出报告 CSV',()=>exportReports(room,task)))
  card.append(node('p','已提交 '+task.submissions.length+' / '+room.memberCount+' 人'),tools,reports)
  for(const submission of task.submissions){
   const report=node('details',undefined,'submission')
   const state=reportStatus(submission)
   report.dataset.review=state
   if(state==='待点评'&&new URLSearchParams(location.search).get('task')===task.id)report.open=true
   report.append(node('summary',submission.name+' · '+state+' · 第 '+(submission.revision||1)+' 版'),
    node('p',new Date(submission.at).toLocaleString('zh-CN'),'fine'))
   if(submission.report)for(const [key,label] of reportFields)report.append(node('strong',label),node('p',submission.report[key],'reportText'))
   else report.append(node('p',submission.content,'reportText'))
   if(submission.attachment)report.append(attachmentLink(submission))
   if(submission.previousReview)report.append(renderReport(submission.previousReview,'上次点评'))
   report.append(reviewForm(room,task,submission))
   reports.append(report)
  }
  const empty=node('p','当前筛选条件下没有报告。','fine')
  empty.hidden=Boolean(task.submissions.length)
  card.append(empty)
  filter.onchange=()=>{
   for(const report of reports.children)report.hidden=filter.value!=='all'&&report.dataset.review!==filter.value
   empty.hidden=Boolean(reports.querySelector('details:not([hidden])'))
  }
 }else{
  if(own)card.append(node('p','已提交第 '+(own.revision||1)+' 版','fine'))
  if(own?.feedback)card.append(renderReport(own.review||own,'教师点评'))
  if(own?.previousReview)card.append(renderReport(own.previousReview,'上次点评'))
  if(own?.attachment)card.append(attachmentLink(own))
  if(own&&!room.canSubmit)card.append(node('p',own.content,'submission'))
  if(room.canSubmit){
   if(task.structured)card.append(button('下载报告模板',()=>saveText('劳动实践报告模板.txt',task.title+'\n\n'+reportFields.map(([,label,hint])=>label+'\n'+hint+'\n').join('\n'))))
   if(!task.due||Date.now()<=Date.parse(task.due)||own?.review?.result==='revise')card.append(submissionForm(room,task,own,format))
   else card.append(node('p','已截止。教师退回修改后，可以重新提交。','fine'))
  }
 }
 return card
}
function chooseClassView(view,task){
 classroomView=view
 const url=new URL(location.href)
 url.searchParams.set('view',view)
 if(selected)url.searchParams.set('room',selected)
 if(task)url.searchParams.set('task',task)
 else url.searchParams.delete('task')
 history.replaceState(null,'',url)
 render()
}
function classViews(){
 const views=classroomTeacher?[['classes','班级总览'],['plan','设计教案'],['assign','布置任务'],['review','评阅报告']]
  :[['tasks','我的任务'],['classes','加入班级']]
 const strip=$('#classroomViews')
 strip.replaceChildren(...views.map(([view,label])=>{
  const item=button(label,()=>chooseClassView(view))
  item.setAttribute('aria-pressed',String(classroomView===view))
  return item
 }))
 $('#lessonStudio').hidden=!classroomTeacher||classroomView!=='plan'
 $('#classSidebar').hidden=classroomView==='plan'
}
function renderClassroom(room){
 classViews()
 $('#classCount').textContent=rows.length+' 个'
 renderMenu($('#classList'),r=>r.name,r=>r.teacher?r.memberCount+' 位学生':r.tasks.length+' 项任务')
 $('#classDetail').hidden=!room||classroomView==='plan'
 $('#classEmpty').hidden=Boolean(room)||classroomView==='plan'
 $('#classEmpty h2').textContent=classroomTeacher?'准备第一堂劳动课':'等你加入班级'
 $('#classEmpty p').textContent=classroomTeacher?'创建班级后，把加入码发给学生。也可以先设计教案，再把教学活动带入班级。':'填入老师给的加入码，就能在这里查看班级任务和老师的点评。'
 $('#joinPicture').hidden=classroomTeacher||!room||classroomView!=='classes'
 if(!room)return
 $('#roomName').textContent=room.name
 $('#roomInfo').textContent=room.teacher?'班级加入码 '+room.code+' · '+room.memberCount+' 位学员':(room.canSubmit?'已加入班级，可提交自己的实践报告。':'历史加入的班级，可查看原有任务与个人报告。')
 const roomTools=$('#roomTools')
 roomTools.replaceChildren()
 if(room.teacher){
  roomTools.append(button('复制加入码',async event=>{
   const source=event.currentTarget
   try{
    await navigator.clipboard.writeText(room.code)
    source.textContent='已复制'
    setTimeout(()=>source.textContent='复制加入码',1700)
   }catch{status('可手动选中班级加入码复制。')}
  }))
  if(classroomView==='classes')roomTools.append(button('布置任务',()=>chooseClassView('assign'),'action'))
 }else{
  roomTools.append(link('查阅劳动成果册 →','/portfolio'))
 }
 $('#assign').hidden=!room.teacher||classroomView!=='assign'
 $('#taskListHeading').textContent=classroomView==='review'?'报告评阅':room.teacher?'班级任务':'我的课堂任务'
 let visible=[...room.tasks]
 if(!room.teacher){
  const taskOrder=task=>{
   const report=task.submissions[0]
   return report?.review?.result==='revise'?0:!report&&(!task.due||Date.now()<=Date.parse(task.due))?1:report?.feedback?2:report?3:4
  }
  visible.sort((a,b)=>taskOrder(a)-taskOrder(b)||(a.due||'~').localeCompare(b.due||'~'))
 }else if(classroomView==='review'){
  const pending=task=>task.submissions.filter(report=>!report.feedback).length
  visible.sort((a,b)=>pending(b)-pending(a))
 }
 $('#tasks').replaceChildren(...visible.map(t=>taskCard(room,t)))
 if(!visible.length)$('#tasks').append(node('p','还没有发布任务。'))
}
function render(){
 if(!rows.some(r=>r.id===selected))selected=rows[0]?.id||''
 const current=rows.find(r=>r.id===selected)
 if(route==='garden')renderGarden(current)
 if(route==='classroom')renderClassroom(current)
}
bind($('#newCrop'),async form=>{
 await mutate({action:'create',...values(form)},'档案已创建。')
 form.reset()
 $('#createCropPanel').open=false
 toggleView($('#cropViews'),'newRecord')
})
bind($('#newRecord'),async form=>{
 const fields=values(form)
 const crop=selected
 fields.photo=await photo(fields.photo)
 await mutate({action:'record',crop,...fields},'成长记录已保存。')
 form.reset();form.elements.date.value=localDate()
 toggleView($('#cropViews'),'timeline')
})
bind($('#newClass'),async form=>{await mutate({action:'create',...values(form)},'班级已创建。');form.reset()})
bind($('#joinClass'),async form=>{await mutate({action:'join',...values(form)},'已加入班级。');form.reset()})
function clearProject(){
 projectDraft=null
 $('#projectSource').replaceChildren(link('从劳动工坊选一份分学段任务单 →','/practice'))
 const url=new URL(location.href)
 url.searchParams.delete('stage')
 url.searchParams.delete('project')
 history.replaceState(null,'',url)
}
bind($('#assign'),async form=>{
 const fields=values(form)
 await mutate({action:'assign',room:selected,...fields,...projectDraft,term:Number(fields.term),structured:true,
  due:fields.due?new Date(fields.due).toISOString():''},'任务已发布。')
 clearProject()
 form.reset()
})
bind($('#lessonPlanForm'),async form=>{
 const fields=values(form)
 const output=$('#lessonPlanResult')
 output.replaceChildren(node('p',fields.online?'正在整理教案和联网参考…':'正在生成教案…'))
 try{
  const plan=await api('/api/classroom/lesson-plan',{...fields,term:Number(fields.term),count:Number(fields.count),minutes:Number(fields.minutes),online:Boolean(fields.online)})
  const sources=node('ul')
  for(const [title,url] of plan.links){const entry=node('li');entry.append(link(title,url));sources.append(entry)}
  const use=button('填入任务草稿',()=>{
   if(!rows.some(room=>room.id===selected&&room.teacher)){chooseClassView('classes');status('请先创建或选择要布置任务的班级。再次打开「备课」即可继续使用这份教案。');return}
   chooseClassView('assign')
   const fields=$('#assign').elements
   clearProject()
   fields.term.value=plan.term;fields.title.value=plan.task.title;fields.instructions.value=plan.task.instructions;fields.format.value=plan.task.format
   $('#assign').scrollIntoView({block:'start'});fields.title.focus({preventScroll:true})
   status('已填入任务草稿，可调整截止时间与提交格式后发布。')
  },'action')
  const download=button('下载教案 TXT',()=>saveText('时序劳动课教案.txt',[plan.title,...plan.sections.map(([title,body])=>title+'\n'+body),
   '参考资料\n'+plan.links.map(([label,url])=>label+' '+url).join('\n')].join('\n\n')))
  const preview=node('div',undefined,'lessonDraft')
  for(const [title,body] of plan.sections)preview.append(node('h4',title),node('p',body))
  output.replaceChildren(node('h3',plan.title),preview,node('h4',plan.mode),sources,use,download)
 }catch(error){output.replaceChildren(node('p',error.message))}
})
async function init(){
 const [label,title,intro]=titles[route]
 $('#sectionLabel').textContent=label
 $('#workTitle').textContent=title
 $('#workIntro').textContent=intro
 document.title=title+' · 时序'
 document.body.dataset.workspace=route
 try{
  const profile=await api('/api/profile')
  const roleName=profile.role==='teacher'?'教师端':'学生端'
  if(route!=='classroom'){
   const teacher=profile.role==='teacher'
   const prompt={
    garden:teacher?['用两次记录看进步','让学生在同一角度拍两张照片，写清间隔几天、盆的位置和做过的操作。']:['给小苗留一份成长照','先记录今天的样子，隔几天在同一位置再拍一次，看看长了几片叶。'],
    diagnose:teacher?['带学生先观察，再排查','让两组分别看叶背和盆土。汇报时先说观察到的事实，再提出最可能的原因。']:['当一回植物观察员','先看整株，再翻看一片叶子的背面，最后摸一摸盆土。把三个发现一起记下来。'],
    simulate:teacher?['用两盆虚拟菜做对照','同一作物先跑一次正常情景，再选一种异常。只改一个操作，比较两次的水分和叶片变化。']:['试试救一盆缺水的小苗','选「叶片萎蔫 · 根区偏干」，先看土壤水分，再浇水并推进一天。观察叶片和长势有没有变化。']
   }[route]
   const start=$('#workspaceStart')
   const intro=node('div')
   intro.append(node('strong',prompt[0]),node('p',prompt[1]))
   const pictures={garden:['nature-notebook','base-watering'],diagnose:['leaf-check','radish-roots'],simulate:['pot-garden','radish-roots']}[route]
   start.replaceChildren(intro,lessonArt.pair(...pictures))
   start.hidden=false
  }
  if(route==='classroom'){
   const teacher=profile.role==='teacher'
   classroomTeacher=teacher
   const requested=classQuery.get('view')
   classroomView=teacher?(['classes','plan','assign','review'].includes(requested)?requested:'classes'):(requested==='classes'?'classes':'tasks')
   selected=classQuery.get('room')||''
   $('#sectionLabel').textContent=roleName
   $('#workIntro').textContent=teacher?'创建班级后，将加入码交给学生。你可以发布节气任务、查看和点评报告。':'输入教师给的加入码，加入班级后查看任务、提交报告和阅读点评。'
   $('#newClass').hidden=!teacher
   $('#joinClass').hidden=teacher
   if(teacher)$('#lessonPictures').replaceChildren(lessonArt.pair('teacher-prep','school-planter'))
   if(!teacher){
    const joinArt=$('#joinPicture')
    joinArt.replaceChildren(lessonArt.figure({...lessonArt.asset('school-planter'),
     caption:'记录过程可以用照片、速写或简短文字。提交报告时补写你亲手做过的步骤。'}))
    joinArt.hidden=false
   }
  }
  $('#'+route).hidden=false
  if(route==='diagnose'){
   renderDiagnosis()
   viewSwitcher($('#diagnoseViews'))
   if(location.hash==='#manualLab')toggleView($('#diagnoseViews'),'manualLab')
   return
  }
  if(route==='simulate')return
  if(route==='garden'){
   viewSwitcher($('#cropViews'))
   selected=classQuery.get('record')||''
   $('#newRecord').elements.date.value=localDate()
   $('#newCrop').elements.name.value=(new URLSearchParams(location.search).get('crop')||'').slice(0,36)
  }else{
   terms=await api('/api/terms')
   $('#taskTerm').replaceChildren(...terms.map(t=>new Option(t.name,t.id)))
   $('#lessonTerm').replaceChildren(...terms.map(t=>new Option(t.name,t.id)))
   const choice=new URLSearchParams(location.search).get('term')
   const chosen=choice===null?null:terms[Number(choice)]
   $('#taskTerm').value=chosen?.id??shiXuTheme.current()
   $('#lessonTerm').value=$('#taskTerm').value
   if(chosen){
    $('#assign').elements.title.value=chosen.name+' · '+chosen.lesson.farm[0]
    $('#assign').elements.instructions.value='按 '+chosen.name+' 的劳动任务完成一次实践，提交准备条件、动手步骤、实际结果和下一步复查。'
   }
  }
  if(route==='classroom'&&classroomTeacher&&classQuery.has('project')){
   const {projects,stages}=await api('/api/projects')
   const project=projects.find(p=>p.id===classQuery.get('project'))
   const stage=Number(classQuery.get('stage'))
   if(project&&stages[stage]&&classroomView==='assign'){
    projectDraft={project:project.id,stage}
    const fields=$('#assign').elements
    fields.title.value=project.title
    fields.instructions.value=[stages[stage]+' · '+project.time,'材料　'+project.materials,
     ...project.steps.map((step,i)=>(i+1)+'. '+step),project.prompts[stage],'评价要点　'+project.check].join('\n')
    fields.format.value='optional'
    $('#projectSource').replaceChildren(node('strong','已关联工坊 · '+project.title+' · '+stages[stage]),button('取消关联',clearProject))
   }
  }
  rows=await api(endpoint)
  if(route==='garden'){
   $('#createCropPanel').open=!rows.length||classQuery.has('crop')
   if(selected)toggleView($('#cropViews'),'timeline')
  }
  if(route==='classroom'&&!classroomTeacher&&rows.some(room=>room.tasks.some(task=>task.project)))personalWork=await api('/api/practice')
  render()
  if(route==='classroom'){
   const target=document.getElementById('task-'+classQuery.get('task'))
   target?.scrollIntoView({block:'start'})
  }
 }catch(error){status(error.message)}
}
const diagnostic={
 seed:{title:'播种后没出苗',source:['明尼苏达大学推广服务 · 育苗故障','https://blog-fruit-vegetable-ipm.extension.umn.edu/2020/04/troubleshooting-seedling-issues.html'],questions:[
  ['是否还在种袋标示的发芽时间范围内？','先记录播种日并继续观察。按品种要求保持种层湿润，避免为催芽反复加水。'],
  ['种层是否积水、发闷，或容器底孔堵住了？','先检查底孔并倒掉托盘积水。另选少量未包衣种子按种袋要求做湿纸发芽对照。'],
  ['播种深度或温度超出了种袋建议？','用一小组新样本按建议深度与温度重试，旧盆继续单独观察并标记。']
 ],fallback:'记录种子批次、土温与湿度。可同时用少量种子做发芽对照，再判断是种子自身还是盆土条件的问题。'},
 yellow:{title:'叶片发黄',source:['明尼苏达大学推广服务 · 容器管理','https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/fertilizing-and-watering-container-plants'],questions:[
  ['是否主要是刚发芽时的两片子叶变黄，而后长的新叶仍健康？','标记是哪片叶。子叶是最早伸出的叶，先观察后长的真叶是否继续展开。'],
  ['盆土是否持续很湿，或盆底长期泡在积水中？','先倒掉托盘水、确认底孔出水，记录根层湿度。等到作物需要水时再浇，并对照叶片变化。'],
  ['是否出现扩大的斑点、叶背虫体，或相邻植株陆续受影响？','拍下整株、叶面和叶背，记录扩展时间。请当地农技人员辨认，再决定怎样处理。']
 ],fallback:'连续复核新叶、老叶、根层干湿和光照时长。仅凭变黄很难确定原因。带照片和管理记录请农技人员判断。'},
 water:{title:'盆里或菜畦积水',source:['中国农业农村信息网 · 蔬菜防灾减灾','https://www.agri.cn/zx/nyyw/202507/t20250728_8753461.htm'],questions:[
  ['积水是在有托盘的花盆里吗？','先倒掉托盘水，检查底孔有无堵塞。用垫脚让底孔露出，隔一段时间复查有没有再次积水。'],
  ['是否是菜畦低处的浅积水，且人可以安全靠近？','先在安全处标出积水边界，清理可安全到达的浅沟出口。复查边线是否缩小。'],
  ['是否存在急流、深水或棚架变形？','保持距离并通知场地管理者或农技人员处理。待安全后在同一拍摄点记录退水范围。']
 ],fallback:'标记检查时间、积水位置、近期降雨和浇水操作。下一次从同处复拍，若积水反复出现，请核查容器或场地排水设计。'}
}
function renderDiagnosis(){
 const links=$('#symptoms'),flow=$('#diagnoseFlow')
 links.replaceChildren(...Object.entries(diagnostic).map(([key,item])=>button(item.title,()=>{
  for(const b of links.children)b.setAttribute('aria-pressed',String(b.textContent===item.title))
  askDiagnosis(key,0)
 })))
 flow.replaceChildren(node('h2','从最明显的症状开始'),node('p','选一种情况，按顺序查看盆土、叶片和环境，判断下一步可以做什么。'))
}
function askDiagnosis(key,index,result){
 const symptom=diagnostic[key],flow=$('#diagnoseFlow')
 if(result||index===symptom.questions.length){
  const panel=node('div',undefined,'diResult')
  panel.append(node('h3','下一步检查'),node('p',result||symptom.fallback),node('p','记录可重复比较的证据：哪一盆、何时出现、做了什么、复查时有什么变化。'),link(symptom.source[0]+' ↗',symptom.source[1]),link('打开成长档案记录复查 →','/garden'))
  flow.replaceChildren(panel,button('重新排查',()=>askDiagnosis(key,0)))
  return
 }
 const [question,advice]=symptom.questions[index]
 const choices=node('div',undefined,'answerChoices')
 choices.append(button('是',()=>askDiagnosis(key,index,advice)),button('否',()=>askDiagnosis(key,index+1)),button('暂不确定，继续检查',()=>askDiagnosis(key,index+1)))
 flow.replaceChildren(node('strong',symptom.title+' · 第 '+(index+1)+' 个问题','checkStep'),node('h3',question),choices)
}
init()



