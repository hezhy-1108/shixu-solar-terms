const planner=require('./planner')
const titles={farm:'农业生产',health:'医学养生',folk:'日常生活与民俗',story:'传统文化故事'}
function assistant(data,entries){
 const question=typeof data.question==='string'?data.question.trim().slice(0,200):''
 if(!question)return null
 const mentioned=entries.find(t=>question.includes(t.name))
 const follow=/^(那|那么|接着|预算呢|投入呢)/.test(question)
 const previous=follow&&data.previous&&typeof data.previous==='object'?data.previous:{}
 const current=mentioned||entries[previous.term??data.term]||entries[0]
 const crop=planner.matchesCrop(question)||planner.matchesCrop(String(previous.crop||''))
 const province=planner.regions.find(p=>question.includes(p))||previous.province||data.province
 const namedRegion=planner.regions.some(p=>question.includes(p))
 const farming=/种植|种菜|怎么种|适合种|栽培|播种|投入|预算|种什么|能种/.test(question)
 if((farming||(crop&&!/故事|传说|民俗|由来/.test(question)))&&province){
   const p=planner.cropPlan({term:current.id,province,crop,zone:namedRegion?'':data.zone,budget:data.budget})
   if(p)return {context:{term:current.id,province,crop:p.crop},answer:[p.province+' · '+current.name+' · '+p.crop+'｜'+p.fit,p.method,p.climate,p.tier+'。'+p.investment].join('\n\n'),links:[['打开地方种植','/planting#'+new URLSearchParams({term:current.id,province,crop:crop||''})]]}
 }
 if((farming||(crop&&!/故事|传说|民俗|由来/.test(question)))&&!province)return {answer:'请告诉我所在省份和要查看的节气，例如「河南清明怎么种番茄」。我也可以使用地方种植页上已经选择的地区。',links:[['选择地区','/planting#term='+current.id]]}
 const topicHints={story:/故事|传说|由来|来历|物候|介绍|传统文化|含义|三候|黄经|古人/,folk:/习俗|节庆|民俗|吃什么|仪式|民间/,farm:/农事|田间|农谚/,health:/养生|起居|饮食|健康/}
 const topics=Object.keys(titles).filter(k=>topicHints[k].test(question))
 if(!topics.length||topics.includes('story')||topics.includes('folk')){
  const subject=question.replace(/介之推/g,'介子推').replace(/故事|传说|来历|由来|为什么|是什么|请问|讲讲|介绍|习俗|[\s？?。，、]/g,'')
  const grams=[...new Set(Array.from(subject).slice(1).map((char,i)=>subject[i]+char))]
  const reading=(mentioned?[mentioned]:entries).flatMap(t=>(t.culture||[]).map(story=>({
   t,story,score:grams.reduce((sum,gram)=>sum+(story.title.includes(gram)?3:story.intro.includes(gram)?1:0),0)
  }))).sort((a,b)=>b.score-a.score)[0]
  if(reading&&reading.score>=6&&subject!==reading.t.name){
   const {story,t}=reading
   return {context:{term:t.id},answer:[story.title,story.intro,...story.sections.map(([heading,text])=>heading+'\n'+text)].join('\n\n'),
    links:[[story.title,'/learn/story/'+t.id+'/read/'+story.slug],[t.name+'故事目录','/learn/story/'+t.id+'/overview']]}
  }
 }
 const docs=entries.flatMap(t=>Object.keys(titles).map(topic=>({
  t,topic,body:topic==='story'?[t.story[0],t.story[1],t.story[2],t.story[3]]:[...t.lesson[topic],t.practice?.[{farm:0,health:1,folk:2}[topic]]].filter(Boolean),
  lead:topic==='farm'?t.farm:topic==='folk'?t.folk:''
 })))
 const query=question.replace(/请问|怎么|什么|如何|介绍一下|为什么|告诉我|帮我|[\s？?。，、]/g,'')
 const grams=Array.from(new Set(Array.from(query).slice(1).map((c,i)=>query[i]+c)))
 const ranked=docs.map(d=>{
   const body=d.body.join(' ')+d.lead+(d.t.practice?.[{farm:0,health:1,folk:2,story:2}[d.topic]]||'')
   return {...d,score:(mentioned&&d.t===mentioned?12:0)+(topics.includes(d.topic)?4:0)+grams.filter(g=>body.includes(g)).length}
 }).sort((a,b)=>b.score-a.score)
 if(!mentioned&&!ranked.some(d=>d.score>(topics.includes(d.topic)?4:0))&&!topics.length)return {answer:'我没有找到对应条目。可以问具体节气、故事中的人物或仪式，也可以输入「地区＋节气＋作物」。',links:[]}
 const matches=ranked.filter(d=>mentioned?d.t===mentioned:topics.length&&ranked[0].score<=4?d.t===current:d.score>0).slice(0,2)
 return {context:{term:current.id},answer:matches.map(d=>d.t.name+' · '+titles[d.topic]+'\n'+[d.lead,...d.body].filter(Boolean).join('\n')).join('\n\n'),links:matches.map(d=>[d.t.name+' · '+titles[d.topic],'/?term='+d.t.id+'&topic='+d.topic])}
}
module.exports=assistant



