const fs=require('node:fs')
const path=require('node:path')
const {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash}=require('node:crypto')
const derive=require('node:util').promisify(scrypt)
const sms=require('./sms')
const smsRequired=process.env.SMS_VERIFICATION_ENABLED==='true'
const {publicSite}=require('./deployment')
const cookieFlags='; Path=/; HttpOnly; SameSite=Strict'+(publicSite?'; Secure':'')
const file=path.join(__dirname,'accounts.json')
const users=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]
const {ownsClass}=require('./workspaces')
function saveUsers(next){
 fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600})
 fs.renameSync(file+'.tmp',file)
}
if(users.some(u=>!u.role)){
 for(const account of users)if(!account.role)account.role=ownsClass(account.id)?'teacher':'student'
 saveUsers(users)
}
const sessions=new Map()
const failures=new Map()
const ttl=8*60*60*1000
function token(req){return /(?:^|;\s*)sid=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1]}
function user(req){
 const key=token(req),session=sessions.get(key)
 if(!session)return null
 if(session.expires<Date.now()){sessions.delete(key);return null}
 return users.find(u=>u.id===session.id)
}
function logout(req,res){
 sessions.delete(token(req))
 res.setHeader('Set-Cookie','sid='+cookieFlags+'; Max-Age=0')
}
function normalizePhone(value){
 const normalized=typeof value==='string'?value.trim().normalize('NFKC').replace(/[\s-]/g,'').replace(/^\+86/,''):''
 return /^1[3-9]\d{9}$/.test(normalized)?normalized:null
}
function phoneFields(value){
 const normalized=normalizePhone(value)
 if(!normalized)return null
 return {phoneKey:createHash('sha256').update(normalized).digest('hex'),phoneMask:normalized.slice(0,3)+'****'+normalized.slice(-4)}
}
function phoneInUse(phoneKey,except){return users.some(user=>user.phoneKey===phoneKey&&user.id!==except)}
async function sendPhoneCode(account,data,req,json){
 if(!smsRequired)return json(404,{error:'短信验证已暂停。'})
 const purpose=data?.purpose
 if(purpose!=='register'&&purpose!=='bind')return json(400,{error:'请选择手机号验证用途。'})
 if(purpose==='bind'&&!account)return json(401,{error:'请先登录。'})
 const target=purpose==='bind'?account:null
 if(target?.phoneVerifiedAt)return json(409,{error:'当前账号已完成手机验证。'})
 const normalized=normalizePhone(data?.phone)
 if(!normalized)return json(400,{error:'请输入有效的中国大陆手机号。'})
 if(phoneInUse(phoneFields(normalized).phoneKey,target?.id))return json(409,{error:'该手机号已绑定其他账号。'})
 const [status,result]=await sms.issue(normalized,purpose,target?.id||null,req.socket.remoteAddress||'unknown')
 return json(status,result)
}
function verifiedFields(data,purpose,owner){
 const normalized=normalizePhone(data?.phone)
 return normalized&&sms.verify(normalized,purpose,owner,data.challenge,data.code)?{...phoneFields(normalized),phoneVerifiedAt:new Date().toISOString()}:null
}
async function bindPhone(account,data,json){
 if(account.phoneVerifiedAt)return json(409,{error:'当前账号已完成手机验证。'})
 const phone=phoneFields(data?.phone)
 if(!phone)return json(400,{error:'请输入有效的中国大陆手机号。'})
 const password=data?.password
 if(typeof password!=='string'||password.length<8||password.length>128)return json(400,{error:'请输入当前账号密码。'})
 const failureKey='bind:'+account.id
 const attempt=failures.get(failureKey)
 if(attempt?.until>Date.now()&&attempt.count>=10)return json(429,{error:'尝试过于频繁，请稍后再试。'})
 const hash=await derive(password,account.salt,64)
 if(!timingSafeEqual(hash,Buffer.from(account.hash,'hex'))){
   const current=failures.get(failureKey)
   failures.set(failureKey,{count:(current?.until>Date.now()?current.count:0)+1,until:Date.now()+60000})
   return json(401,{error:'当前账号密码错误。'})
 }
 failures.delete(failureKey)
 if(account.phoneVerifiedAt)return json(409,{error:'当前账号已完成手机验证。'})
 if(phoneInUse(phone.phoneKey,account.id))return json(409,{error:'该手机号已绑定其他账号。'})
 const fields=smsRequired?verifiedFields(data,'bind',account.id):phone
 if(!fields)return json(400,{error:'验证码错误、已过期或已用完，请重新获取。'})
 saveUsers(users.map(user=>user===account?{...user,...fields}:user))
 Object.assign(account,fields)
 if(smsRequired)sms.consume(data.challenge)
 return json(200,{phone:account.phoneMask,phoneVerified:Boolean(account.phoneVerifiedAt)})
}
async function authenticate(action,data,req,res,json){
 const name=typeof data?.name==='string'?data.name.trim().normalize('NFKC'):''
 const password=data?.password
 if(!/^[\p{L}\p{N}_-]{2,24}$/u.test(name)||typeof password!=='string'||password.length<8||password.length>128)return json(400,{error:'用户名需 2–24 个字母、汉字、数字、下划线或短横线，密码需 8–128 位。'})
 const key=name.toLowerCase()
 let account=users.find(u=>u.key===key)
 const register=action==='register'
 const role=data?.role
 const phone=register?phoneFields(data?.phone):null
 if(register&&!phone)return json(400,{error:'请输入有效的中国大陆手机号。'})
 if(register&&!['teacher','student'].includes(role))return json(400,{error:'请选择教师或学生身份。'})
 if(register&&account)return json(409,{error:'用户名已被注册。'})
 const attempt=failures.get(key)
 if(!register&&attempt?.until>Date.now()&&attempt.count>=10)return json(429,{error:'尝试过于频繁，请稍后再试。'})
 const salt=register?randomBytes(16).toString('hex'):account?.salt||'missing-account'
 const hash=await derive(password,salt,64)
 if(register){
   if(users.some(u=>u.key===key))return json(409,{error:'用户名已被注册。'})
   if(phoneInUse(phone.phoneKey))return json(409,{error:'该手机号已绑定其他账号。'})
   const fields=smsRequired?verifiedFields(data,'register',null):phone
   if(!fields)return json(400,{error:'验证码错误、已过期或已用完，请重新获取。'})
   account={id:randomUUID(),name,key,salt,hash:hash.toString('hex'),role,...fields}
   saveUsers([...users,account]);users.push(account)
   if(smsRequired)sms.consume(data.challenge)
 }else if(!account||!timingSafeEqual(hash,Buffer.from(account.hash,'hex'))){
   failures.set(key,{count:(attempt?.until>Date.now()?attempt.count:0)+1,until:Date.now()+60000})
   return json(401,{error:'用户名或密码错误。'})
 }
 failures.delete(key);sessions.delete(token(req))
 const sid=randomBytes(32).toString('hex')
 sessions.set(sid,{id:account.id,expires:Date.now()+ttl})
 res.setHeader('Set-Cookie','sid='+sid+cookieFlags+'; Max-Age='+ttl/1000)
 return json(register?201:200,{name:account.name,role:account.role})
}
module.exports={user,logout,authenticate,bindPhone,sendPhoneCode,smsRequired}


