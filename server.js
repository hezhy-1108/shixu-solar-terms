const http = require('node:http')
const {publicSite}=require('./deployment')
const fs = require('node:fs')
const path = require('node:path')
const accounts=require('./accounts')
const planner=require('./planner')
const fieldClimate=require('./field-climate')
const fieldPlan=require('./field-plan')
const workspaces=require('./workspaces')
const lessonPlan=require('./classroom-plan')
async function readBody(req,limit=4096){
 if(req.headers['content-type']?.split(';')[0]!=='application/json')throw Object.assign(Error('需要 JSON'),{status:415})
 const parts=[]
 let size=0
 for await(const part of req){size+=part.length;if(size>limit)throw Object.assign(Error('请求过长'),{status:413});parts.push(part)}
 try{const value=JSON.parse(Buffer.concat(parts));if(value&&typeof value==='object'&&!Array.isArray(value))return value}catch{}
 throw Object.assign(Error('请求格式无效'),{status:400})
}
const base = __dirname
function readAuthPage(name){
 return fs.readFileSync(path.join(base,'public',name),'utf8')
  .replace('data-sms-required="false"','data-sms-required="'+accounts.smsRequired+'"')
}
const file = path.join(base,'observations.json')
const terms = fs.readFileSync(path.join(base,'terms.txt'),'utf8').trim().split(/\r?\n/).map((line,id)=>{
  const [name,subtitle,farm,folk] = line.split('|')
  return {id,name,subtitle,farm,folk,season:Math.floor(id/6)}
})
let notes = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : []
const {randomUUID}=require('node:crypto')
function persist(next){
  fs.writeFileSync(file+'.tmp',JSON.stringify(next))
  fs.renameSync(file+'.tmp',file)
  notes=next
}
if(notes.some(note=>!note.id)) persist(notes.map(note=>({...note,id:note.id||randomUUID()})))
function serveMedia(req,res,kind,index){
  const video=kind==='media'
  const name=path.join(base,'public',kind,index+(video?'.mp4':'.jpg'))
  const size=fs.statSync(name).size
  const headers={'Content-Type':video?'video/mp4':'image/jpeg','Accept-Ranges':'bytes'}
  let start=0,end=size-1,code=200
  if(req.headers.range){
    const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range)
    if(match){start=Number(match[1]);end=match[2]?Math.min(end,Number(match[2])):end}
    if(!match||start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
    code=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  }
  res.writeHead(code,{...headers,'Content-Length':end-start+1})
  const stream=fs.createReadStream(name,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
}
const lessons = JSON.parse(fs.readFileSync(path.join(base,'lessons.json'),'utf8'))
const stories=require('./stories.json')
const culture=require('./culture')
const cultureSupplement=require('./culture-supplement')
const buildCultureIndex=require('./culture-index')
const assistant=require('./assistant')
const webAnswer=require('./web-answer')
const farmGuide=require('./farm-guide.json')
const practices=require('./practices.json')
const films=require('./films.json')
const catalog=terms.map(t=>({...t,lesson:lessons[t.id],story:stories[t.id],culture:[...culture[t.id],...cultureSupplement.filter(row=>row.term===t.id)],
 practice:practices[t.id],film:films[t.id],guide:farmGuide[t.id]}))
const cultureIndex=buildCultureIndex(catalog)
const plantVision=require('./plant-vision')
const assets = {'/simulate':['workspace.html','text/html'],'/plant-lab.js':['plant-lab.js','text/javascript'],'/simulator.js':['simulator.js','text/javascript'],'/crop-models.js':['crop-models.js','text/javascript'],'/account':['account.html','text/html'],'/account.js':['account.js','text/javascript'],'/garden':['workspace.html','text/html'],'/classroom':['workspace.html','text/html'],'/diagnose':['workspace.html','text/html'],'/workspace.css':['workspace.css','text/css'],'/workspace.js':['workspace.js','text/javascript'],'/':['index.html','text/html'],'/planting':['index.html','text/html'],'/assistant':['index.html','text/html'],'/learn.js':['learn.js','text/javascript'],'/guide.js':['guide.js','text/javascript'],'/app.js':['app.js','text/javascript'],'/style.css':['style.css','text/css']}
Object.assign(assets,{
 '/practice':['studio.html','text/html'],
 '/portfolio':['studio.html','text/html'],
 '/studio.js':['studio.js','text/javascript'],
 '/studio.css':['studio.css','text/css'],
 '/reading.css':['reading.css','text/css'],
 '/course-layout.css':['course-layout.css','text/css'],
 '/garden.css':['garden.css','text/css']
})
const server = http.createServer(async(req,res)=>{
  const json = (code,data)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))}
  try {
    res.setHeader('Cache-Control','private, no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    const host=(req.headers.host||'').toLowerCase()
    const localHost=/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)
    const website=publicSite&&host===publicSite.host
    if(!localHost&&!website)return json(403,{error:'请使用配置的网站域名访问。'})
    const expectedOrigin=website?publicSite.origin:'http://'+host
    if(req.headers.origin&&req.headers.origin!==expectedOrigin)return json(403,{error:'来源无效。'})
    const publicAsset={'/school-garden.png':'image/png','/style.css':'text/css','/season.js':'text/javascript','/sms-form.js':'text/javascript','/home.css':'text/css','/home.js':'text/javascript','/houya.png':'image/png','/session-menu.js':'text/javascript','/session-menu.css':'text/css','/calendar.js':'text/javascript','/illustrations.js':'text/javascript','/houya-model.js':'text/javascript','/houya-sprite.js':'text/javascript','/houya-charms.js':'text/javascript','/houya-path.js':'text/javascript','/houya.js':'text/javascript','/houya.css':'text/css'}[req.url]
    if(req.method==='GET' && typeof publicAsset==='string'){
      res.writeHead(200,{'Content-Type':publicAsset+(publicAsset.startsWith('text/')?'; charset=utf-8':'')})
      return res.end(fs.readFileSync(path.join(base,'public',req.url.slice(1))))
    }
    const publicArt=/^\/art\/([0-9]|1[0-9]|2[0-3])\.jpg$/.exec(req.url)
    if(req.method==='GET'&&publicArt)return serveMedia(req,res,'art',publicArt[1])
    const illustration=/^\/illustrations\/([a-z-]{1,40})\.jpg$/.exec(req.url)
    if(req.method==='GET'&&illustration){
      if(!fs.existsSync(path.join(base,'public','illustrations',illustration[1]+'.jpg')))return json(404,{error:'未找到这幅插图。'})
      return serveMedia(req,res,'illustrations',illustration[1])
    }
    const sprite=/^\/houya-sprites\/(idle|wave|walk-a|walk-b|thinking|ready|highfive|gift|read|avatar|stride-[1-8])\.png$/.exec(req.url)
    if(req.method==='GET'&&sprite){
      res.setHeader('Cache-Control','public, max-age=3600')
      res.writeHead(200,{'Content-Type':'image/png'})
      return res.end(fs.readFileSync(path.join(base,'public','houya-sprites',sprite[1]+'.png')))
    }
    const route=req.url.split('?')[0]
    const search=new URLSearchParams(req.url.split('?').slice(1).join('?'))
    if(req.method==='GET'&&route==='/'&&!search.has('topic')&&!search.has('term')){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
      return res.end(fs.readFileSync(path.join(base,'public/home.html')))
    }
    const reading=/^\/learn\/story\/(\d{1,2})\/read\/([a-z0-9-]+)$/.exec(route)
    const article=reading&&catalog[Number(reading[1])]?.culture.some(item=>item.slug===reading[2])
    const learning=route==='/culture'||article||/^\/learn\/(farm|health|folk|story)\/(?:[0-9]|1[0-9]|2[0-3])\/(overview|observe|steps|judge|terms|task|practice|calendar|film)$/.test(route)
    const auth=/^\/api\/(register|login)$/.exec(req.url)
    if(req.method==='POST'&&auth)return await accounts.authenticate(auth[1],await readBody(req),req,res,json)
    if(req.method==='POST'&&route==='/api/logout'){accounts.logout(req,res);return json(200,{ok:true})}
    const account=accounts.user(req)
    if(req.method==='POST'&&route==='/api/sms/send')return await accounts.sendPhoneCode(account,await readBody(req),req,json)
    if(req.method==='GET'&&route==='/login'&&account){res.writeHead(303,{Location:'/account'});return res.end()}
    if(!account){
      if(req.method==='GET'&&(req.url.split('?')[0]==='/'||req.url.split('?')[0]==='/planting'||(route==='/assistant'||route==='/login')||['/practice','/portfolio','/garden','/classroom','/diagnose','/account','/simulate'].includes(route)||learning)){
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
        return res.end(readAuthPage('login.html'))
      }
      return json(401,{error:'请先注册或登录。'})
    }
    if(req.method==='GET'&&route==='/api/projects'){
      return json(200,{...require('./projects'),terms:terms.map(t=>t.name)})
    }
    if(['GET','POST'].includes(req.method)&&route==='/api/practice'){
      const input=req.method==='POST'?await readBody(req,8192):null
      return json(200,workspaces.practice(account.id,input))
    }
    if(req.method==='POST'&&route==='/api/plant-photo'){
      const [code,result]=await plantVision(await readBody(req,540000))
      return json(code,result)
    }
    if(['GET','POST'].includes(req.method)&&route==='/api/garden'){
      const input=req.method==='POST'?await readBody(req,256000):null
      return json(200,workspaces.garden(account.id,req.method,input))
    }
    if(['GET','POST'].includes(req.method)&&route==='/api/classroom'){
      const input=req.method==='POST'?await readBody(req,2820000):null
      return json(200,workspaces.classroom(account,req.method,input))
    }
    if(req.method==='GET'&&route==='/api/classroom/overview')return json(200,workspaces.classroomOverview(account))
    if(req.method==='POST'&&route==='/api/classroom/lesson-plan'){
      if(account.role!=='teacher')return json(403,{error:'仅教师可以生成教案。'})
      const input=await readBody(req)
      const result=await lessonPlan(input,Number.isInteger(input.term)?catalog[input.term]:null)
      return result?json(200,result):json(400,{error:'请核对节气、学段、人数和课时。'})
    }
    const attachment=/^\/api\/classroom\/attachment\/([a-f0-9-]{36})$/.exec(route)
    if(req.method==='GET'&&attachment){
      const file=workspaces.attachmentFor(account,attachment[1])
      res.writeHead(200,{'Content-Type':file.mime,'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(file.name).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16))})
      return res.end(Buffer.from(file.base64,'base64'))
    }
    if(req.method==='POST'&&route==='/api/account/phone')return await accounts.bindPhone(account,await readBody(req),json)
    if(req.method==='GET'&&req.url==='/api/profile')return json(200,{name:account.name,role:account.role,phone:account.phoneMask||null,phoneVerified:Boolean(account.phoneVerifiedAt),regions:planner.regions,zones:planner.zones,crops:planner.cropNames})
    if(req.method==='POST'&&req.url==='/api/locate'){
      const coords=await readBody(req)
      return json(200,{province:planner.locate(coords.longitude,coords.latitude)})
    }
    if(req.method==='POST'&&req.url==='/api/ask'){
      const data=await readBody(req)
      if(data.mode==='qwen')return json(200,await require('./qwen')(data,terms[data.term]?.name))
      if(data.scope==='culture'){
        const question=typeof data.question==='string'?data.question.trim().slice(0,200):''
        if(!question)return json(400,{error:'请输入要查的故事或问题。'})
        const last=typeof data.lastQuestion==='string'?data.lastQuestion.trim().slice(0,200):''
        const follow=/^(那|那么|接着|它|这个|这件|他|她|还有|后来)/.test(question)
        const known=cultureIndex.answer(follow&&last?last:question)
        if(data.mode!=='web'){
          return json(200,known?{...known,mode:'站内故事库'}:{answer:'故事库暂未找到对应篇目。试试人物、典故名、地点，或切换「联网搜索」。',links:[['回到故事知识库','/culture']],mode:'站内故事库'})
        }
        const topic=follow&&last?last+'。追问：'+question:question
        const reply=await webAnswer(topic,{scope:'culture'})
        if(!reply.links.length&&known)return json(200,{...known,mode:'联网暂不可用 · 正在显示站内故事资料'})
        if(!reply.links.length)return json(200,{...reply,links:[['查阅站内故事知识库','/culture']]})
        const related=known?.links.filter(([,url])=>url.startsWith('/learn/')).slice(0,1)||[]
        return json(200,{...reply,links:[...reply.links,...related],context:known?.context})
      }
      const answer=assistant(data,catalog)
      if(answer && data.mode==='web'){
        const follow=/^(那|那么|接着|预算呢|投入呢)/.test(data.question.trim())
        const context=follow&&typeof data.lastQuestion==='string'?data.lastQuestion.slice(0,200)+'。追问：':''
        const reply=await webAnswer(context+data.question.trim().slice(0,200))
        return json(200,{...reply,context:answer.context})
      }
      return answer?json(200,answer):json(400,{error:'请输入问题。'})
    }
    if(req.method==='GET'&&route==='/api/culture/search'){
      return json(200,cultureIndex.search((search.get('q')||'').slice(0,200),{
       term:search.get('term')||'',category:(search.get('category')||'').slice(0,24),limit:catalog.reduce((sum,t)=>sum+t.culture.length,0)
      }))
    }
    if(req.method==='POST'&&req.url==='/api/plan'){
      const input=await readBody(req)
      if(!planner.cropPlan(input))return json(400,{error:'请选择有效地区与节气。'})
      const coords=input.coords
      const local=coords&&planner.locate(coords.longitude,coords.latitude)===input.province
      const result=fieldPlan(input,local?await fieldClimate(coords):null)
      return result?json(200,result):json(400,{error:'请选择有效地区与节气。'})
    }
    const media=/^\/(art|media)\/(\d+)\.(jpg|mp4)$/.exec(req.url)
    if(req.method==='GET' && media && terms[Number(media[2])] && (media[1]==='art'?media[3]==='jpg':media[3]==='mp4'))return serveMedia(req,res,media[1],media[2])
    if(req.method==='DELETE' && req.url.startsWith('/api/notes/')){
      const id=req.url.slice('/api/notes/'.length)
      const next=notes.filter(n=>n.id!==id||n.owner!==account.id)
      if(next.length===notes.length)return json(404,{error:'手记不存在'})
      persist(next);return json(200,{id})
    }
    if(req.method==='GET' && req.url==='/api/terms') return json(200,catalog)
    if(req.method==='GET' && req.url==='/api/notes') return json(200,notes.filter(n=>n.owner===account.id))
    if(req.method==='POST' && req.url==='/api/notes'){
      if(req.headers['content-type']!=='application/json') return json(415,{error:'需要 JSON'})
      let chunks=[],size=0
      for await(const part of req){size+=part.length;if(size>4096)return json(413,{error:'记录过长'});chunks.push(part)}
      let data
      try{data=JSON.parse(Buffer.concat(chunks))}catch{return json(400,{error:'格式无效'})}
      if(!data || !Number.isInteger(data.term)||!terms[data.term]||typeof data.text!=='string'||!data.text.trim()||data.text.length>180)return json(400,{error:'请填写 1 至 180 字'})
      if(data.topic !== undefined && !['farm','health','folk'].includes(data.topic)) return json(400,{error:'板块无效'})
      const entry={owner:account.id,id:randomUUID(),topic:data.topic || 'farm',term:data.term,text:data.text.trim(),time:new Date().toISOString()}
      const next=[entry,...notes]
      persist(next)
      return json(201,entry)
    }
    if(req.method==='GET' && (learning||Object.hasOwn(assets,route))){
      const [name,type]=assets[learning?'/':route]
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8'})
      return res.end(name==='account.html'?readAuthPage(name):fs.readFileSync(path.join(base,'public',name)))
    }
    json(404,{error:'未找到'})
  }catch(e){
    if(e.status)return json(e.status,{error:e.message})
    const reference=require('node:crypto').randomUUID()
    // Log diagnostic fields only. Request bodies, cookies and error messages may contain private data.
    console.error('[时序服务异常]',JSON.stringify({
      time:new Date().toISOString(),reference,method:req.method,
      route:(req.url||'').split('?')[0],type:e.name,
      code:e.code,syscall:e.syscall,path:e.path,dest:e.dest,
      frames:typeof e.stack==='string'?e.stack.split('\n').filter(line=>/^\s+at /.test(line)):[]
    },null,2))
    json(500,{error:'操作失败，请查看运行服务的终端中的「时序服务异常」日志。错误编号：'+reference})
  }
})
server.listen(Number(process.env.PORT||3001),'127.0.0.1',()=>console.log('时序已启动 http://127.0.0.1:'+server.address().port))












module.exports=server
