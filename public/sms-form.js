window.attachSmsForm=function(phone,code,send,status,purpose){
 let challenge='',submittedPhone='',deadline=0,timer,pending=false,revision=0
 function countDown(){
  const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000))
  send.disabled=pending||seconds>0
  send.textContent=pending?'正在发送…':seconds>0?seconds+' 秒后重发':'发送验证码'
  if(seconds===0&&!pending){clearInterval(timer);timer=null}
 }
 function reset(){
  revision++;challenge='';submittedPhone='';code.value='';status.textContent=''
 }
 phone.addEventListener('input',reset)
 send.onclick=async()=>{
  if(pending||deadline>Date.now())return
  const value=phone.value.trim()
  if(!value){status.textContent='请先填写手机号。';phone.focus();return}
  const version=revision
  pending=true;countDown()
  try{
   const response=await fetch('/api/sms/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({phone:value,purpose})})
   const result=await response.json().catch(()=>({error:'短信连接暂不可用，请稍后重试。'}))
   if(result.retryAfter){
    deadline=Date.now()+result.retryAfter*1000
    clearInterval(timer);timer=setInterval(countDown,1000)
   }
   if(revision!==version)return
   if(!response.ok)throw Error(result.error||'短信发送失败。')
   challenge=result.challenge;submittedPhone=value
   status.textContent='验证码已请求发送，5 分钟内有效。';code.focus()
  }catch(error){if(revision===version)status.textContent=error.message}
  finally{pending=false;countDown()}
 }
 return {reset,fields(){
  if(!challenge||submittedPhone!==phone.value.trim())throw Error('请先为当前号码获取短信验证码。')
  return {challenge,code:code.value.trim()}
 }}
}
