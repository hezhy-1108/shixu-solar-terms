window.calendarTerm=()=>{
 const parts=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric'}).formatToParts()
 const month=Number(parts.find(part=>part.type==='month').value)
 const day=Number(parts.find(part=>part.type==='day').value)
 const boundaries=[[5,20],[4,19],[6,21],[5,20],[6,21],[6,21],[7,23],[8,23],[8,23],[8,23],[7,22],[7,22]]
 const [early,late]=boundaries[month-1]
 return ((month-2)*2+(day<early?-1:day<late?0:1)+24)%24
}
