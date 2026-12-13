const {execFileSync}=require('node:child_process')
function getKey(){
 if(process.env.DASHSCOPE_API_KEY)return process.env.DASHSCOPE_API_KEY.trim()
 if(process.platform!=='win32')return ''
 try{
  return execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
   "Import-Module (Join-Path $PSHOME Modules/Microsoft.PowerShell.Security) -ErrorAction Stop; Get-Content -LiteralPath (Join-Path $env:LOCALAPPDATA 'Shixu/qwen.dpapi') | ConvertTo-SecureString | ForEach-Object { [System.Net.NetworkCredential]::new('', $_).Password }"
  ],{encoding:'utf8',windowsHide:true,timeout:5000,stdio:['ignore','pipe','ignore']}).trim()
 }catch{return ''}
}
module.exports=async function qwen(data,term){
 const question=String(data.question||'').trim().slice(0,200)
 if(!question)throw Object.assign(Error('请输入问题。'),{status:400})
 const failure=answer=>({answer,links:[],mode:'千问未返回回答'})
 const key=getKey()
 if(!key)return failure('请在运行服务的电脑上打开「配置千问.cmd」，保存百炼密钥后重试。')
 const messages=[{role:'system',content:'你是时序的劳动教育助手候芽。用简明中文回答中小学生和教师的节气、农事和劳动实践问题。当前选择的节气是'+(term||'未指定')+'。区分教学模拟与实测，不虚构引用或实时信息。'}]
 if(typeof data.lastQuestion==='string'&&data.lastQuestion)messages.push({role:'user',content:'上一问：'+data.lastQuestion.slice(0,200)})
 messages.push({role:'user',content:question})
 try{
  const response=await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({model:'qwen-plus',messages,enable_thinking:false,max_tokens:800})
  })
  if(!response.ok)return failure(({401:'密钥无效或地域不匹配，请核对北京地域的百炼 API Key。',403:'请检查百炼模型权限和服务开通状态。',429:'调用受限，请稍后重试或检查额度。'})[response.status]||'百炼请求失败，请检查服务状态。HTTP '+response.status)
  const answer=(await response.json()).choices?.[0]?.message?.content?.trim()
  return answer?{answer,links:[],mode:'通义千问 · Qwen-Plus'}:failure('未取得回答，请换个问题重试。')
 }catch{return failure('暂时连不上百炼，请检查网络后再试。')}
}

