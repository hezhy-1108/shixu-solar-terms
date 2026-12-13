const normalize=value=>String(value||'').normalize('NFKC').toLowerCase()
 .replace(/介之推/g,'介子推').replace(/粽粑/g,'粽子').replace(/[^\p{L}\p{N}]/gu,'')
const grams=value=>[...new Set([...value].slice(1).map((char,index)=>value[index]+char))]
const omit=/请问|能不能|我想知道|想知道|想了解|介绍一下|给我讲|讲一讲|讲讲|告诉我|是怎么回事|是什么意思|为什么|为何|怎么|如何|是什么|什么|哪些|有什么|的时候|的故事|的传说|的来历|的由来|相关资料|有关|一下子|一下/g
function category(kind){
 if(/传说|信俗|寓言|典故/.test(kind))return '传说与典故'
 if(/诗|文学|古籍|书画|宋词|散文/.test(kind))return '诗文与书画'
 if(/历法|物候|气象|观象|节历|词义/.test(kind))return '历法与物候'
 if(/食|饮|茶|农|器物|冬藏|生产|蚕/.test(kind))return '食俗与劳动'
 return '非遗与民俗'
}
function buildCultureIndex(terms){
 const rows=terms.flatMap(term=>term.culture.map(story=>{
  const {title,intro,kind,slug,sections,sources,series}=story
  const tags=story.tags||''
  return {title,intro,kind,slug,sections,sources,series,term:term.id,termName:term.name,category:category(kind),
   url:'/learn/story/'+term.id+'/read/'+slug,
   words:normalize(title+' '+tags),summary:normalize([intro,kind,series,sources[0]?.[0]].join(' ')),body:normalize(sections.map(([h,p])=>h+' '+p).join(' '))}
 }))
 const categories=[...new Set(rows.map(row=>row.category))]
 const seriesNames=new Set(rows.filter(row=>row.series).map(row=>normalize(row.series)))
 function find(question,{term='',category='',limit=24}={}){
  const raw=normalize(question)
  const named=terms.find(item=>raw.includes(item.name))
  const subject=raw.replace(omit,'').replace(/[的了呢吗]+$/g,'')
  const key=named&&subject!==named.name?subject.replace(named.name,''):subject
  const exactSeries=seriesNames.has(key)
  const tokens=grams(key).filter(word=>!/^(故事|传说|来历|由来|知道|了解|可以|一个|文化)$/.test(word))
  const matches=[]
  for(const row of rows){
   if((term!==''&&String(row.term)!==String(term))||(category&&row.category!==category))continue
   if(exactSeries&&normalize(row.series)!==key)continue
   let score=0,primary=false
   if(!raw)score=1
   else if(named?.name===key&&row.term===named.id){score=45;primary=true}
   else if(key){
    const fields=key.length>1?[row.words,row.summary,row.body]:[row.words]
    const exact=fields.findIndex(part=>part.includes(key))
    if(exact>=0){score=[50,36,28][exact];primary=true}
    else if(tokens.length){
     const hit=tokens.filter(word=>row.words.includes(word)||row.summary.includes(word)||row.body.includes(word))
     const titleHits=hit.filter(word=>row.words.includes(word)).length
     if(hit.length>=Math.max(1,Math.ceil(tokens.length*.45))){
      score=hit.length+titleHits*4
      primary=titleHits>0&&hit.length>=2
     }
    }
   }
   if(score&&raw&&named&&row.term===named.id)score+=10
   if(score)matches.push({row,score,primary})
  }
  matches.sort((a,b)=>b.score-a.score||a.row.term-b.row.term)
  return {total:matches.length,matches:matches.slice(0,limit)}
 }
 function search(question,filters){
  const {total,matches}=find(question,filters)
  return {total,all:rows.length,categories,results:matches.map(({row:r})=>({
   title:r.title,intro:r.intro,kind:r.kind,series:r.series,term:r.term,termName:r.termName,source:r.sources[0]?.[0],url:r.url
  }))}
 }
 function answer(question){
  const items=find(question,{limit:2}).matches.filter(item=>item.primary)
  if(!items.length)return null
  const {row}=items[0]
  return {
   answer:[row.termName+' · '+row.title,row.intro,...row.sections.slice(0,2).map(([heading,text])=>heading+'\n'+text)].join('\n\n'),
   context:{term:row.term},
   links:[[row.title,row.url],...row.sources,...items.slice(1).map(({row})=>[row.title,row.url])]
  }
 }
 return {search,answer}
}
module.exports=buildCultureIndex
