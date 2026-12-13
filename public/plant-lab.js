(() => {
 const find=s=>document.querySelector(s)
 const form=find('#photoCheck')
 if(!form||location.pathname!=='/diagnose')return
 const field=form.elements.image, preview=find('#plantPreview'),output=find('#photoResult')
 const ref='https://blog-fruit-vegetable-ipm.extension.umn.edu/2020/04/troubleshooting-seedling-issues.html'
 function addPracticeLinks(cropName,moisture,symptom){
  const drills=[]
  if(moisture==='dry')drills.push(['dry','根区缺水'])
  if(moisture==='wet')drills.push(['flood','雨后积水'])
  if(symptom==='holes')drills.push(['pest','叶片虫孔'])
  if(symptom==='spots')drills.push(['mildew','叶面白斑'])
  if(symptom==='wilt'&&!drills.length)drills.push(['dry','缺水萎蔫'],['root','根部受损'])
  if(symptom==='yellow')drills.push(['shade','持续弱光'])
  if(!drills.length)return
  const aliases={'番茄':'tomato','西红柿':'tomato','圣女果':'tomato','玉米':'corn','辣椒':'pepper','土豆':'potato','萝卜':'radish','洋葱':'onion'}
  const match=Object.entries(window.cropModels?.crops||{}).find(([,crop])=>crop.name===cropName)
  const crop=match?.[0]||(Object.hasOwn(aliases,cropName)?aliases[cropName]:'')
  const title=document.createElement('h4')
  title.textContent='试试相似情景，比较不同原因'
  output.append(title)
  for(const [scenario,label] of drills){
   const link=document.createElement('a')
   const params=new URLSearchParams({scenario})
   if(crop)params.set('crop',crop)
   link.href='/simulate?'+params
   link.textContent='在 3D 菜园练习 · '+label+' →'
   output.append(link)
  }
 }
 let previewUrl=''
 field.onchange=()=>{
  if(previewUrl)URL.revokeObjectURL(previewUrl)
  previewUrl=field.files[0]?URL.createObjectURL(field.files[0]):''
  preview.hidden=!previewUrl
  if(previewUrl)preview.src=previewUrl
  else preview.removeAttribute('src')
  output.replaceChildren()
 }
 function analyzePixels(ctx){
  const pixels=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height).data
  let green=0,yellow=0,brown=0,light=0,count=0
  for(let i=0;i<pixels.length;i+=4){
   const pixel=i/4,x=pixel%ctx.canvas.width,y=Math.floor(pixel/ctx.canvas.width)
   if(x<ctx.canvas.width*.15||x>ctx.canvas.width*.85||y<ctx.canvas.height*.15||y>ctx.canvas.height*.85)continue
   const [r,g,b]=pixels.subarray(i,i+3)
   if(pixels[i+3]<220)continue
   count++;light+=(r+g+b)/3
   if(g>r*1.12&&g>b*1.18&&g>42)green++
   else if(r>115&&g>100&&g>=r*.73&&Math.min(r,g)>b*1.25)yellow++
   else if(r>58&&r>g*1.17&&g>b*1.05)brown++
  }
  return {green:green/(count||1),yellow:yellow/(count||1),brown:brown/(count||1),light:light/(count||1)}
 }
 function advice(p,wet,reported){
  if(p.light<46)return ['光线偏暗，颜色判断不可靠。','在散射自然光下补拍一张全株，再拍清叶面、叶背和茎基部。']
  const result=[]
  const total=p.green+p.yellow
  if(total>=.12&&p.yellow>=.1&&p.yellow/total>.38)result.push('照片中央可见较多黄绿色像素。若这些颜色来自叶片，比较新叶和老叶是否同时发黄，排除背景、光线和自然老化。')
  if(p.brown>.16&&p.green>.08)result.push('照片中央有绿、褐色区域。褐色也可能来自盆土或背景，请补拍叶片近照，确认是否有边缘焦枯或扩大的斑点。')
  if(wet==='wet')result.push('你记录的盆土长期偏湿。先清空托盘积水，确认底孔畅通，暂缓继续浇水，并复查茎基部是否发软。')
  if(wet==='dry')result.push('你记录的土层偏干。用木签检查根区，确实干燥再缓慢补水。观察次日清晨叶片是否恢复。')
  if(reported==='holes')result.push('你观察到孔洞。翻看叶背并记录是否发现虫体、虫卵或新增缺口，拍照请当地农技人员辨认。')
  if(reported==='spots')result.push('你观察到斑点。同角度拍下有斑叶与健康叶，标出斑点边界，隔天核对是否扩大。')
  if(reported==='wilt')result.push('你观察到萎蔫。先查根区干湿，并比较正午与次日清晨叶姿。不要只凭蔫叶添水。')
  if(!result.length)result.push('目前无法根据这张图判断原因。把叶片置于画面中央并补充土壤干湿、受影响叶片位置和出现时间，再复查。')
  return result
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const button=form.querySelector('button')
  if(button.disabled)return
  button.disabled=true;output.textContent='正在读取照片…'
  try{
   const file=field.files[0]
   if(!file||file.size>16*1024*1024)throw Error('请选择一张小于 16 MB 的植物照片。')
   const bitmap=await createImageBitmap(file)
   const canvas=document.createElement('canvas'),s=Math.min(1,640/Math.max(bitmap.width,bitmap.height))
   canvas.width=Math.max(1,Math.round(bitmap.width*s));canvas.height=Math.max(1,Math.round(bitmap.height*s))
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
   const p=analyzePixels(ctx)
   const cropName=form.elements.crop.value.trim()
   const moisture=form.elements.moisture.value,symptom=form.elements.symptom.value
   const notes=advice(p,moisture,symptom)
   let mode='本机图像与观察线索',ai=''
   if(form.elements.online.checked){
    try{
     const response=await fetch('/api/plant-photo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo:canvas.toDataURL('image/jpeg',.65),crop:form.elements.crop.value,moisture:form.elements.moisture.value,symptom:form.elements.symptom.value})})
     const reply=await response.json()
     if(response.ok&&reply.answer){ai=reply.answer;mode='视觉 AI 分析与人工复查建议'}
     else notes.unshift('视觉 AI 暂不可用。下方为本机分析：'+(reply.error||'请稍后再试。'))
    }catch{notes.unshift('视觉 AI 连接失败。下方为本机分析。')}
   }
   const title=document.createElement('h3');title.textContent=mode
   const list=document.createElement('ol')
   for(const tip of notes){const li=document.createElement('li');li.textContent=tip;list.append(li)}
   const link=document.createElement('a');link.href=ref;link.target='_blank';link.rel='noopener';link.textContent='育苗症状与检查参考 · 明尼苏达大学推广服务'
   output.replaceChildren(title)
   if(ai){const p=document.createElement('p');p.className='visionAnswer';p.textContent=ai;output.append(p)}
   output.append(list,link)
   addPracticeLinks(cropName,moisture,symptom)
  }catch{output.textContent='这张照片无法读取。请换一张清晰、文件小于 16 MB 的 JPG 或 PNG 后重试。'}
  finally{button.disabled=false}
 }
})()
