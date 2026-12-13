const {execFile}=require('node:child_process')
const url='http://127.0.0.1:3001/'
function openPage(){
 console.log('时序首页 '+url)
 execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true},error=>{
  if(error)console.log('请将上面的链接复制到浏览器。')
 })
}
async function launch(){
 let response
 try{
  response=await fetch(url,{signal:AbortSignal.timeout(2500)})
 }catch(error){
  if(error.cause?.code!=='ECONNREFUSED')throw error
 }
 if(response){
  if(!response.ok||!(await response.text()).includes('/school-garden.png')){
   throw Error('3001 端口已被其他服务或旧版占用。请关闭占用此端口的服务后再次启动。')
  }
  openPage()
  return
 }
 process.env.PORT='3001'
 const server=require('./server')
 server.once('error',error=>{
  console.error('启动失败。'+error.message)
  process.exitCode=1
 })
 server.once('listening',()=>{
  console.log('请保持此窗口开启。按 Ctrl+C 可结束服务。')
  openPage()
 })
}
launch().catch(error=>{
 console.error('无法打开时序。'+error.message)
 process.exitCode=1
})
