const {createHash,createHmac,randomBytes,randomInt,timingSafeEqual}=require('node:crypto')
const host='sms.tencentcloudapi.com'
const lifeMs=5*60*1000
const retryMs=60*1000
const signingSecret=randomBytes(32)
const challenges=new Map()
const limits=new Map()
const hash=value=>createHash('sha256').update(value).digest('hex')
const hmac=(key,value)=>createHmac('sha256',key).update(value).digest()
function config(){
 const {SMS_TENCENT_SECRET_ID:id,SMS_TENCENT_SECRET_KEY:key,SMS_TENCENT_APP_ID:app,SMS_TENCENT_SIGN:sign,SMS_TENCENT_TEMPLATE_ID:template}=process.env
 return id&&key&&app&&sign&&template?{id,key,app,sign,template,region:process.env.SMS_TENCENT_REGION||'ap-guangzhou'}:null
}
async function sendTencent(settings,phone,code){
 const body=JSON.stringify({PhoneNumberSet:['+86'+phone],SmsSdkAppId:settings.app,SignName:settings.sign,TemplateId:settings.template,TemplateParamSet:[code,'5']})
 const now=Math.floor(Date.now()/1000),date=new Date(now*1000).toISOString().slice(0,10)
 const type='application/json; charset=utf-8'
 const canonical=['POST','/','','content-type:'+type+'\nhost:'+host+'\nx-tc-action:sendsms\n','content-type;host;x-tc-action',hash(body)].join('\n')
 const scope=date+'/sms/tc3_request'
 const toSign=['TC3-HMAC-SHA256',now,scope,hash(canonical)].join('\n')
 const secret=hmac(hmac(hmac('TC3'+settings.key,date),'sms'),'tc3_request')
 const signature=hmac(secret,toSign).toString('hex')
 const response=await fetch('https://'+host+'/',{method:'POST',signal:AbortSignal.timeout(10000),headers:{
  'Content-Type':type,'Host':host,'X-TC-Action':'SendSms','X-TC-Version':'2021-01-11','X-TC-Timestamp':String(now),'X-TC-Region':settings.region,
  'Authorization':'TC3-HMAC-SHA256 Credential='+settings.id+'/'+scope+', SignedHeaders=content-type;host;x-tc-action, Signature='+signature
 },body})
 const result=await response.json()
 const accepted=response.ok&&result.Response?.SendStatusSet?.[0]?.Code==='Ok'
 if(!accepted){
  const reason=result.Response?.Error?.Code||result.Response?.SendStatusSet?.[0]?.Code||'UnexpectedResponse'
  console.warn('SMS provider rejected SendSms:',reason)
  throw Error('短信发送失败，请稍后重试。')
 }
}
function bucket(key,duration,now){
 let record=limits.get(key)
 if(!record||record.until<=now){record={until:now+duration,count:0};limits.set(key,record)}
 return record
}
function sweep(now){
 for(const [key,value] of limits)if(value.until<=now)limits.delete(key)
 for(const [key,value] of challenges)if(value.expires<=now)challenges.delete(key)
}
function digest(id,code){return hmac(signingSecret,id+':'+code)}
async function issue(phone,purpose,owner,peer){
 const settings=config()
 if(!settings)return [503,{error:'服务器尚未配置短信服务。'}]
 const now=Date.now()
 sweep(now)
 const phoneKey=hash(phone)
 const interval='wait:'+phoneKey
 const existing=limits.get(interval)
 if(existing)return [429,{error:'发送过于频繁，请稍后重试。',retryAfter:Math.ceil((existing.until-now)/1000)}]
 const policy=[
  ['phone:'+phoneKey,3600000,5],
  ['peer:'+peer,600000,12],
  ['global',3600000,120]
 ]
 const counts=policy.map(([key,duration,max])=>({record:bucket(key,duration,now),max}))
 const blocked=counts.find(x=>x.record.count>=x.max)
 if(blocked)return [429,{error:'短信发送次数已达上限，请稍后重试。',retryAfter:Math.ceil((blocked.record.until-now)/1000)}]
 for(const {record} of counts)record.count++
 bucket(interval,retryMs,now)
 const id=randomBytes(24).toString('hex'),code=String(randomInt(100000,1000000))
 try{await sendTencent(settings,phone,code)}catch{return [502,{error:'短信发送失败，请稍后重试。',retryAfter:60}]}
 for(const [oldId,item] of challenges)if(item.phoneKey===phoneKey&&item.purpose===purpose&&item.owner===owner)challenges.delete(oldId)
 challenges.set(id,{phoneKey,purpose,owner,proof:digest(id,code),expires:Date.now()+lifeMs,attempts:5})
 return [201,{challenge:id,retryAfter:60,expiresIn:300}]
}
function verify(phone,purpose,owner,id,code){
 const item=typeof id==='string'?challenges.get(id):null
 if(!item||item.expires<=Date.now()||item.purpose!==purpose||item.owner!==owner||item.phoneKey!==hash(phone))return false
 if(typeof code==='string'&&/^\d{6}$/.test(code)&&timingSafeEqual(item.proof,digest(id,code)))return true
 if(--item.attempts===0)challenges.delete(id)
 return false
}
function consume(id){challenges.delete(id)}
module.exports={issue,verify,consume}
