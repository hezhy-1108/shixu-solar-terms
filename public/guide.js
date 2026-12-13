function spriteState(node,state){
 node.dataset.spriteState=state
 document.dispatchEvent(new CustomEvent('shixu:question-state',{detail:state}))
 if(node.id==='askPage'){
  const messages={idle:'候芽在这里',thinking:'候芽正在查资料',ready:'候芽带回了答案',retry:'候芽等待重试'}
  $('#spriteStatus').textContent=messages[state]
 }
}
function appendLinks(node,links){
 node.append(...links.map(([label,target])=>{
  const a=document.createElement('a');a.textContent=label+' →';a.href=target;return a
 }))
}
let conversation={},lastQuestion=''
async function ask(question){
 const mode=$('#askMode').value
 const request={question,mode,term:id,province:$('#province').value,zone:$('#zone').value,budget:$('#budget').value}
 if(new URLSearchParams(location.search).get('scope')==='culture')request.scope='culture'
 request.previous=conversation;request.lastQuestion=lastQuestion
 const reply=await post('/api/ask',request)
 if(reply.context)conversation=reply.context
 const prefix=request.scope==='culture'?/^(那|接着|它|这个|这件|他|她|还有|后来)/:/^(那|接着|预算呢|投入呢)/
 if(!lastQuestion||!prefix.test(question))lastQuestion=question
 return reply
}
const chat=$('#transcript'),askForm=$('#askForm'),field=$('#askInput')
const welcome=chat.querySelector('.chatWelcome')
function updateModeHint(){
 $('#modeHint').textContent=$('#askMode').value==='qwen'
  ?'千问将收到本次问题、上一问和所选节气。回答基于模型知识，不实时搜索网页。'
  :$('#askMode').value==='web'
  ?'联网时，你输入的问题会发给外部搜索服务。'
  :'使用时序的站内资料回答。'
}
$('#askMode').onchange=updateModeHint
updateModeHint()
function chatMessage(who,text){
 const card=document.createElement('article'),label=document.createElement('strong'),body=document.createElement('p')
 card.className=who==='你'?'you':'reply'
 label.textContent=who;body.textContent=text
 welcome.hidden=true
 if(who!=='你'){
  const avatar=document.createElement('img')
  avatar.className='chatAvatar';avatar.src='/houya-sprites/avatar.png';avatar.alt=''
  label.prepend(avatar)
 }
 card.append(label,body);chat.append(card);chat.scrollTop=chat.scrollHeight
 return {card,body}
}
$('#examples').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return
 field.value=e.target.textContent;askForm.requestSubmit()
}
$('#clearChat').onclick=()=>{
 if(askForm.querySelector('button').disabled)return
 conversation={}
 lastQuestion=''
 chat.replaceChildren(welcome)
 welcome.hidden=false
 $('#clearChat').disabled=true
 spriteState($('#askPage'),'idle')
 field.focus()
}
$('#askTerm').addEventListener('change',()=>{conversation={};lastQuestion=''})
askForm.onsubmit=async e=>{
 e.preventDefault()
 const question=field.value.trim(),button=askForm.querySelector('button')
 if(!question||button.disabled)return
 button.disabled=true
 $('#clearChat').disabled=true
 button.textContent='查找中…'
 field.value=''
 spriteState($('#askPage'),'thinking')
 chatMessage('你',question)
 const {card,body}=chatMessage('候芽','正在检索资料…')
 try{const reply=await ask(question);body.textContent=(reply.mode?reply.mode+'\n\n':'')+reply.answer;appendLinks(card,reply.links);spriteState($('#askPage'),'ready')}
 catch{body.textContent='暂时无法检索，请稍后再试。';spriteState($('#askPage'),'retry')}
 finally{
  button.disabled=false
  $('#clearChat').disabled=false
  button.textContent='发送 ↑'
  chat.scrollTop=Math.max(0,card.getBoundingClientRect().top-chat.getBoundingClientRect().top+chat.scrollTop-14)
 }
}


