const climatology='https://power.larc.nasa.gov/api/temporal/climatology/point'
const forecast='https://api.open-meteo.com/v1/forecast'
const keys=['temperature_2m_min','temperature_2m_max','precipitation_sum']
const cache=new Map()
let active=0

function dailyRows(daily){
 if(!Array.isArray(daily?.time))return []
 return daily.time.flatMap((date,i)=>{
  const values=keys.map(key=>daily[key]?.[i])
  return /^\d{4}-\d{2}-\d{2}$/.test(date)&&values.every(Number.isFinite)
   ? [{date,min:values[0],max:values[1],rain:Math.max(0,values[2])}] : []
 })
}

function normals(data){
 const parameters=data.properties?.parameter
 const period=data.header?.range?.match(/January (\d{4}) - December (\d{4})/)
 const months=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
 const monthly=months.map(month=>parameters?.T2M?.[month])
 const annual=parameters?.T2M?.ANN,precipitation=parameters?.PRECTOTCORR?.ANN
 if(!period||!Number.isFinite(annual)||!monthly.every(n=>Number.isFinite(n)&&n>-90)||
    !Number.isFinite(precipitation)||precipitation<0)return null
 const temp=Math.round(annual*10)/10,rain=Math.round(precipitation*365.25)
 const cold=Math.min(...monthly),heat=Math.max(...monthly)
 const traits=[]
 if(cold<=-5)traits.push('冬季寒冷')
 else if(cold<=5)traits.push('冬季偏冷')
 else if(cold>=12)traits.push('冬季较温暖')
 if(heat>=27)traits.push('夏季炎热')
 if(heat<20)traits.push('夏季冷凉')
 if(rain<400)traits.push('降水偏少')
 if(rain>=1100)traits.push('降水较多')
 return {label:traits.join(' · ')||'冷热和降水随季节变化',temp,rain,cold,heat,period:period[1]+'–'+period[2]}
}

function load(url,coords,lifetime,convert){
 const params=new URLSearchParams({
  latitude:(Math.round(coords.latitude*50)/50).toFixed(2),
  longitude:(Math.round(coords.longitude*50)/50).toFixed(2)
 })
 if(url===climatology){
  params.set('parameters','T2M,PRECTOTCORR');params.set('community','AG');params.set('format','JSON')
 }else{
  params.set('daily',keys.join(','));params.set('timezone','Asia/Shanghai');params.set('forecast_days','7')
 }
 const endpoint=url+'?'+params
 const saved=cache.get(endpoint)
 if(saved?.until>Date.now())return saved.value
 if(active>=12)return Promise.resolve(null)
 const entry={until:Date.now()+lifetime}
 active++
 entry.value=fetch(endpoint,{signal:AbortSignal.timeout(6500),redirect:'error'}).then(async response=>{
  if(!response.ok)return null
  return convert(await response.json())
 }).catch(()=>null).then(value=>{
  active--
  if(!value)entry.until=Date.now()+60000
  return value
 })
 if(cache.size>=192)cache.delete(cache.keys().next().value)
 cache.set(endpoint,entry)
 return entry.value
}

async function fieldClimate(coords){
 const [history,days]=await Promise.all([
  load(climatology,coords,86400000,normals),
  load(forecast,coords,1800000,data=>{
   const rows=dailyRows(data.daily)
   return rows.length>=3?rows.slice(0,7):null
  })
 ])
 return {history,days:days||[]}
}
module.exports=fieldClimate
