const $=selector=>document.querySelector(selector)
const form=$('#bindPhone')
const status=$('#accountStatus')
const smsRequired=document.body.dataset.smsRequired==='true'
const smsControls=$('[data-sms-controls]')
smsControls.hidden=smsControls.disabled=!smsRequired
const sms=smsRequired?attachSmsForm(form.elements.phone,form.elements.code,$('#smsSend'),$('#smsStatus'),'bind'):null
function showPhone(phone,verified){
 $('#boundPhone').textContent=verified?'已验证 '+phone:phone?'已登记 '+phone+(smsRequired?' · 待短信验证':''):'尚未绑定手机号'
 form.hidden=Boolean(verified)
}
async function init(){
 try{
  const response=await fetch('/api/profile')
  if(response.status===401){location.reload();return}
  if(!response.ok)throw Error('读取账号失败，请刷新后重试。')
  const profile=await response.json()
  $('#accountName').textContent=profile.name+' · '+(profile.role==='teacher'?'教师端':'学生端')
  showPhone(profile.phone,profile.phoneVerified)
 }catch(error){status.textContent=error.message}
}
form.onsubmit=async event=>{
 event.preventDefault()
 const submit=form.querySelector('button:not([type=button])')
 submit.disabled=true;status.textContent=''
 try{
  const response=await fetch('/api/account/phone',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),...sms?.fields()})})
  const result=await response.json().catch(()=>({error:'连接暂不可用，请刷新后重试。'}))
  if(!response.ok)throw Error(result.error)
  form.reset();sms?.reset();showPhone(result.phone,result.phoneVerified);status.textContent=smsRequired?'手机号已验证。':'手机号已登记。'
 }catch(error){status.textContent=error.message}
 finally{submit.disabled=false}
}
init()
