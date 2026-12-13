(() => {
 const $=selector=>document.querySelector(selector)
 const content=$('#activity'), filters=$('#choices'), notice=$('#notice')
 const params=new URLSearchParams(location.search)
 const portfolio=location.pathname==='/portfolio'
 const title=portfolio?'劳动成果册':'劳动工坊'
 let term=shiXuTheme.current(), stage=2, catalog, teacher
 const seasonalCues=[
  '找一处刚萌发的芽，记下地点。','给今天的降水情况作个记号。','记录今年第一次看到小虫的地方。',
  '比较窗台上午和下午的光照。','留心家乡踏青时人们带了什么。','看看这几天的雨有没有改变盆土。',
  '哪一盆小苗长出了新叶？','找一粒还在变饱满的果实或种子。','问问家人最近忙着种什么、收什么。',
  '量一量午间的影子。','记下今天最有树荫的位置。','找一处适合在室内完成劳动的地方。',
  '给仍在生长的作物拍一张照片。','比较早晨和午后的体感。','早晨看看叶尖有没有水珠。',
  '找一种家里刚买的秋收作物。','记录傍晚变凉的时间。','看看本地的叶子有没有变色。',
  '请家人讲讲一种食物的储藏方法。','在窗边记下今天是晴、雨还是雪。','找一种冬天还保持绿色的植物。',
  '记录傍晚开灯的时间。','盘点一件需要清洁的过冬用品。','为下个春天列一张可重复使用的工具清单。'
 ]
 function el(tag,text,cls){
  const item=document.createElement(tag)
  if(text)item.textContent=text
  if(cls)item.className=cls
  return item
 }
 function link(text,href,cls){
  const a=el('a',text,cls)
  a.href=href
  return a
 }
 function button(text,click){
  const b=el('button',text)
  b.type='button'
  b.onclick=click
  return b
 }
 function picker(label,values,value,change){
  const field=el('select')
  field.append(...values.map((name,index)=>new Option(name,index)))
  field.value=value
  field.onchange=()=>change(Number(field.value))
  const wrapper=el('label',label)
  wrapper.append(field)
  filters.append(wrapper)
 }
 async function api(url,body){
  const res=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
  if(res.status===401){location.reload();throw Error('请重新登录。')}
  const data=await res.json()
  if(!res.ok)throw Error(data.error)
  return data
 }
 function taskParams(project){
  return new URLSearchParams({project:project.id,stage,term})
 }
 function workshop(){
  const selected=catalog.projects.find(item=>item.id===params.get('project'))
  const sites=['全部场地',...new Set(catalog.projects.map(item=>item.site))]
  let site=Math.max(0,sites.indexOf(params.get('site')))
  if(params.has('stage')&&catalog.stages[Number(params.get('stage'))])stage=Number(params.get('stage'))
  const listing=()=>'/practice?'+new URLSearchParams({term,stage,site:sites[site]})
  function update(){
   const href=selected?'/practice?'+taskParams(selected)+'&site='+encodeURIComponent(sites[site])+location.hash:listing()
   history.replaceState(null,'',href)
   if(selected){
    if(selected.id==='clinic')$('.resourceLink').href=selected.related+'&stage='+stage+'&term='+term
    $('#challenge').textContent=selected.prompts[stage]
    $('#activityGrade').textContent=catalog.stages[stage]+' · '+catalog.terms[term]
    if(teacher)$('#sendProject').href='/classroom?view=assign&'+taskParams(selected)
    $('#returnList').href=listing()
   }else{
    content.replaceChildren()
    for(const project of catalog.projects){
     if(site&&project.site!==sites[site])continue
     const a=link('','/practice?'+taskParams(project)+'&site='+encodeURIComponent(sites[site]),'projectCard')
     const img=el('img')
     img.src='/illustrations/'+project.image+'.jpg'
     img.alt=''
     a.append(img,el('small',project.site+' · '+project.time),el('h2',project.title),el('p',project.prompts[stage]),el('strong','打开任务单 →'))
     content.append(a)
    }
   }
   $('#seasonCue').textContent=catalog.terms[term]+'观察 · '+seasonalCues[term]
  }
  picker('学段',catalog.stages,stage,i=>{stage=i;update()})
  picker('节气',catalog.terms,term,i=>{term=i;shiXuTheme.update(i);update()})
  if(selected){
   const back=link('← 全部活动',listing())
   back.id='returnList'
   filters.prepend(back)
   filters.append(button('打印任务单',()=>window.print()))
   worksheet(selected)
  }else{
   picker('实践地点',sites,site,i=>{site=i;update()})
   content.className='projectGrid'
  }
  const cue=el('p')
  cue.id='seasonCue'
  filters.after(cue)
  update()
 }
 function worksheet(project){
  const cover=$('.studioCover')
  cover.querySelector('img').src='/illustrations/'+project.image+'.jpg'
  $('h1').textContent=project.title
  $('#intro').textContent=project.site+' · '+project.time
  document.title=project.title+' · 时序劳动工坊'
  content.className='workSheet'
  const steps=el('section'),list=el('div','','checklist')
  const counter=el('strong','0 / 3')
  const grade=el('small'), challenge=el('p')
  grade.id='activityGrade';challenge.id='challenge'
  for(const step of project.steps){
   const label=el('label'), input=el('input')
   input.type='checkbox'
   input.onchange=()=>{counter.textContent=list.querySelectorAll(':checked').length+' / '+project.steps.length}
   label.append(input,el('span',step))
   list.append(label)
  }
  steps.append(el('h2','准备材料'),el('p',project.materials),counter,el('h2','动手做'),list,grade,challenge,
   link(project.id==='clinic'?'进入 3D 菜园练习 →':'查看配套资料 →',project.related,'resourceLink'))
  const form=el('form')
  form.append(el('h2',teacher?'课堂观察单':'我的实践记录'))
  if(teacher){
   form.append(el('p','两人一组，轮流操作和观察。展示时，请另一组根据证据提出一个问题。'),el('h3','评价要点'),el('p',project.check))
   const send=link('填入班级任务草稿 →','','action')
   send.id='sendProject'
   form.append(send)
  }else form.append(el('p',project.check))
  for(const [name,label,hint] of [
   ['process','我怎样做','在哪儿？用了什么？哪一步是你做的？'],
   ['evidence','我发现了什么','写一句看到的现象，或填一组测量结果。'],
   ['reflection','我想再试试','下次准备怎样改进？为什么？']
  ]){
   const wrapper=el('label',label,teacher?'printOnly':'')
   const field=el('textarea')
   field.name=name;field.rows=3;field.required=!teacher
   field.maxLength=name==='reflection'?500:600
   field.placeholder=hint
   wrapper.append(field)
   form.append(wrapper)
  }
  if(!teacher){
   if(project.id==='clinic'){
    const reading=new URLSearchParams(location.hash.slice(1)).get('reading')
    if(reading)form.elements.evidence.value=reading.slice(0,600)
   }
   const submit=el('button','存入劳动成果册','action')
   submit.type='submit'
   const result=el('p')
   result.setAttribute('role','status')
   form.append(submit,result)
   let dirty=false
   form.oninput=()=>{dirty=true;result.replaceChildren();submit.disabled=false}
   window.addEventListener('beforeunload',event=>{
    if(dirty){event.preventDefault();event.returnValue=true}
   })
   form.onsubmit=async event=>{
    event.preventDefault()
    if(submit.disabled)return
    submit.disabled=true
    const body={action:'save',project:project.id,term,stage,...Object.fromEntries(new FormData(form))}
    const inputs=document.querySelectorAll('#choices select,.workSheet textarea')
    inputs.forEach(field=>field.disabled=true)
    try{
     await api('/api/practice',body)
     dirty=false
     result.append('已保存到个人成果册。',link('查看作品','/portfolio'),' · ',link('去课堂提交报告','/classroom?view=tasks'))
    }catch(error){result.textContent=error.message;submit.disabled=false}
    finally{inputs.forEach(field=>field.disabled=false)}
   }
  }
  content.append(steps,form)
 }
 async function collection(){
  const [practice,notes,gardens,rooms]=await Promise.all(['/api/practice','/api/notes','/api/garden','/api/classroom'].map(url=>api(url)))
  const records=[]
  for(const item of practice){
   const project=catalog.projects.find(p=>p.id===item.project)
   records.push({kind:'工坊作品',date:item.at,title:project.title,meta:catalog.terms[item.term]+' · '+catalog.stages[item.stage],
    text:['做法　'+item.process,'发现　'+item.evidence,'改进　'+item.reflection].join('\n'),href:'/practice?'+new URLSearchParams({term:item.term,stage:item.stage,project:item.project}),id:item.id})
  }
  for(const note of notes)records.push({kind:'实践手记',date:note.time,title:catalog.terms[note.term]+'手记',text:note.text,href:'/?topic=journal&term='+note.term})
  for(const crop of gardens)for(const entry of crop.entries)records.push({kind:'作物观察',date:entry.date,title:crop.name+' · '+entry.stage,text:entry.content,image:entry.photo,href:'/garden?record='+crop.id})
  for(const room of rooms)for(const task of room.tasks){
   const href='/classroom?'+new URLSearchParams({view:room.teacher?'review':'tasks',room:room.id,task:task.id})
   if(room.teacher){
    records.push({kind:'班级任务',date:task.created,title:task.title,meta:room.name,text:'已提交 '+task.submissions.length+' 份，待点评 '+task.submissions.filter(s=>!s.feedback).length+' 份。',href})
   }else for(const report of task.submissions){
    records.push({kind:'课堂报告',date:report.at,title:task.title,meta:room.name,text:report.content,feedback:report.feedback,href})
   }
  }
  records.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
  const kinds=['全部记录',...new Set(records.map(r=>r.kind))]
  let kind=0
  const count=el('span')
  function display(){
   const visible=records.filter(r=>!kind||r.kind===kinds[kind])
   count.textContent='共 '+visible.length+' 条'
   content.replaceChildren()
   if(!visible.length)content.append(el('p','这里还没有记录。'),link('去劳动工坊选活动 →','/practice','action'))
   for(const item of visible){
    const article=el('article')
    const date=new Date(item.date).toLocaleDateString('zh-CN')
    article.append(el('small',date+'　'+item.kind),el('h2',item.title),el('strong',item.meta),el('p',item.text))
    if(item.image){
     const img=el('img')
     img.alt=item.title;img.src=item.image;img.loading='lazy';article.append(img)
    }
    if(item.feedback)article.append(el('blockquote','老师的点评　'+item.feedback))
    article.append(link(item.id?'再做一次 →':'查看详情 →',item.href))
    if(item.id)article.append(button('删除作品',async event=>{
     if(!confirm('删除这份工坊作品？'))return
     event.currentTarget.disabled=true
     try{
      await api('/api/practice',{action:'remove',id:item.id})
      records.splice(records.indexOf(item),1);display()
     }catch(error){notice.textContent=error.message;display()}
    }))
    content.append(article)
   }
  }
  content.className='recordBook'
  picker('选择类型',kinds,kind,i=>{kind=i;display()})
  filters.append(count,button('打印当前记录',()=>window.print()))
  display()
 }
 async function init(){
  document.title=title+' · 时序'
  $('h1').textContent=title
  const [profile,data]=await Promise.all([api('/api/profile'),api('/api/projects')])
  teacher=profile.role==='teacher'
  catalog=data
  if(portfolio){
   $('#intro').textContent=teacher?'回看班级任务的提交情况和自己的实践记录。':'把动手过程、观察结果和老师的建议放在一起看。'
   $('.studioCover img').src='/illustrations/nature-notebook.jpg'
   await collection()
  }else{
   $('#intro').textContent=teacher?'按学段和场地选活动，直接打印或带到班级布置。':'选好年级和地点，找一件今天能亲手做的事。'
   workshop()
  }
  notice.textContent=''
 }
 init().catch(error=>notice.textContent='资料加载失败，请刷新重试。'+error.message)
})()
