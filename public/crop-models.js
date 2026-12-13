(() => {
 const crops={
  lettuce:{name:'生菜',mature:13,need:1.06,form:'rosette',note:'低矮莲座状叶丛，叶缘有波浪。可从侧面观察中心嫩叶。'},
  radish:{name:'小萝卜',mature:15,need:.9,form:'root',note:'基部抽出深裂叶，膨大的红色贮藏根大部分埋在土里。'},
  pakchoi:{name:'小白菜',mature:12,need:1,form:'rosette',note:'叶匙形偏直立，叶柄和主脉浅色，中心叶紧密。'},
  tomato:{name:'樱桃番茄',mature:23,need:1.19,form:'branch',flower:.62,fruit:.75,note:'茎有明显分枝和复叶，黄花后结成小串，果实由青转红。'},
  pepper:{name:'朝天椒',mature:24,need:.95,form:'branch',flower:.59,fruit:.72,note:'叶窄而尖，白花后结出细长的果实，成熟时变红。'},
  cucumber:{name:'黄瓜',mature:22,need:1.3,form:'vine',flower:.57,fruit:.69,note:'蔓沿支架攀爬，掌状大叶下有黄花和长形果实。'},
  strawberry:{name:'草莓',mature:21,need:.99,form:'crown',flower:.53,fruit:.67,note:'三片小叶组成一片复叶，白花凋谢后，果实渐渐转红。'},
  basil:{name:'罗勒',mature:15,need:.96,form:'branch',note:'同一茎节常长一对叶，叶面隆起，顶端生长点清楚。'},
  scallion:{name:'小葱',mature:14,need:.86,form:'tubes',note:'几根中空管状叶从同一基部伸出，外叶比内叶更弯。'},
  spinach:{name:'菠菜',mature:14,need:.96,form:'rosette',note:'看细长的叶柄和箭头形的深绿叶片，叶丛从根颈向四周展开。'},
  chard:{name:'红梗叶用甜菜',mature:16,need:1.05,form:'rosette',note:'沿着鲜红的叶柄向上找红色主脉。和根用甜菜对照，哪部分更发达？'},
  cabbage:{name:'结球甘蓝',mature:21,need:1.12,form:'rosette',note:'外层灰绿叶向外铺开，靠近中心的嫩叶层层向内包，形成叶球。'},
  shiso:{name:'紫苏',mature:15,need:1,form:'branch',note:'紫红色的阔叶成对生长，边缘有锯齿，转动花盆看看上下两对叶的方向。'},
  mint:{name:'薄荷',mature:14,need:1.12,form:'branch',note:'沿直立茎找一对对锯齿叶，再找一找从基部伸出的侧枝。'},
  eggplant:{name:'长茄',mature:24,need:1.21,form:'branch',flower:.55,fruit:.7,note:'宽大的叶片下藏着浅紫花，花谢后，绿色的萼片像小帽子一样包住紫色果实。'},
  bell:{name:'彩椒',mature:23,need:1.13,form:'branch',flower:.55,fruit:.69,note:'白色小花发育成下垂的灯笼状果实。这一株成熟后会由绿转黄。'},
  carrot:{name:'胡萝卜',mature:18,need:.9,form:'root',note:'细碎的羽状叶像一把小伞。切到根部，看看上粗下细的橙色肉质根。'},
  beet:{name:'根用甜菜',mature:17,need:1,form:'root',note:'暗红色的叶柄下连着紫红的贮藏根。侧面看，根的肩部露在土外。'},
  corn:{name:'甜玉米',mature:25,need:1.28,form:'grass',flower:.59,fruit:.73,note:'叶子像缎带交错展开。顶端是雄穗，叶腋里长雌穗，露出的玉米须是细长的花丝。'},
  garlic:{name:'大蒜',mature:18,need:.82,form:'grass',note:'扁平带状的叶子交替长出，底部的鳞茎分成许多蒜瓣。这里从一瓣蒜开始。'},
  pea:{name:'豌豆',mature:19,need:.96,form:'vine',flower:.54,fruit:.71,note:'一对对小叶旁边伸出卷须，可以勾住支架。观察豆荚上鼓起来的位置。'},
  bean:{name:'菜豆',mature:21,need:1.1,form:'vine',flower:.56,fruit:.68,note:'每片复叶有三片小叶，茎会缠着支架向上生长，豆荚细长而下垂。'},
  potato:{name:'马铃薯',mature:22,need:1.06,form:'branch',flower:.6,note:'拨开虚拟土层，找一找连着地下细茎的薯块。我们吃的是块茎，表面有芽眼。'},
  onion:{name:'紫皮洋葱',mature:19,need:.85,form:'tubes',note:'蓝绿色管状叶的下方是紫皮鳞茎。切到地下看一看，它的底部还长着很多须根。'}
 }
 const tau=Math.PI*2
 const soil=.53
 const v=(r,a,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
 const add=(a,b)=>a.map((n,i)=>n+b[i])
 const sub=(a,b)=>a.map((n,i)=>n-b[i])
 const mul=(a,n)=>a.map(x=>x*n)
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
 const dot=(a,b)=>a.reduce((sum,value,i)=>sum+value*b[i],0)
 const unit=a=>mul(a,1/(Math.hypot(...a)||1))
 const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)
 const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
 const rand=i=>{const n=Math.sin(i*78.233+12.14)*43758.54;return n-Math.floor(n)}
 const earth=[77,53,36],stemGreen=[98,126,58],leafGreen=[56,115,49],pale=[205,217,168],wood=[148,115,70]
 const lightDirection=[-.38,.85,-.36],highlightDirection=unit([-.48,.60,-.64])
 const addFace=(faces,points,rgb)=>faces.push({points,rgb})
 function shade(face){
  const [a,b,c]=face.points
  const n=unit(cross(sub(b,a),sub(c,a)))
  const light=face.normal
   ? .62+Math.max(0,dot(face.normal,lightDirection))*.45
   : .57+Math.abs(dot(n,lightDirection))*.49
  const highlight=face.normal?Math.pow(Math.max(0,dot(face.normal,highlightDirection)),14)*19:0
  return face.rgb.map(c=>Math.round(clamp(c*light+highlight,0,255)))
 }
 function tube(faces,a,b,r1,r2,color,n=8){
  const axis=unit(sub(b,a)),e=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),f=cross(axis,e)
  const ring=(origin,r,i)=>add(origin,add(mul(e,Math.cos(i*tau/n)*r),mul(f,Math.sin(i*tau/n)*r)))
  for(let i=0;i<n;i++)addFace(faces,[ring(a,r1,i),ring(a,r1,i+1),ring(b,r2,i+1),ring(b,r2,i)],color)
 }
 function fruit(faces,center,rx,ry,rz,color,{point=0,rough=0,seeds=false,wounded=false,ribs=0}={}){
  const rows=ry<.04?5:14,columns=ry<.04?8:24
  const vertex=(row,col)=>{
   const a=Math.PI*row/rows,b=tau*col/columns,y=Math.cos(a)
   const ring=Math.sin(a)*(1+point*(.3*y-.1))
   const dent=wounded&&row>=5&&row<=9&&(col===3||col===4||col===15)?.18:0
   const ripple=1+rough*Math.cos(col*2.11+row*.5)-dent+(ribs?.11*Math.cos(ribs*b):0)
   return add(center,[Math.cos(b)*rx*ring*ripple,ry*y,Math.sin(b)*rz*ring*ripple])
  }
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
   const scar=wounded&&j>=5&&j<=8&&(i===3||i===4||i===14||i===15)
   const tone=scar?[115,71,47]:mix(color,[255,221,119],.09*(1-j/rows)**2+rough*rand(i+j*columns))
   const a=Math.PI*(j+.5)/rows,b=tau*(i+.5)/columns
   const normal=unit([Math.sin(a)*Math.cos(b)/rx,Math.cos(a)/Math.abs(ry)*Math.sign(ry),Math.sin(a)*Math.sin(b)/rz])
   faces.push({points:[vertex(j,i),vertex(j,i+1),vertex(j+1,i+1),vertex(j+1,i)],rgb:tone,normal})
   if(seeds&&j>1&&j<rows-2&&(i+j)%3===0){
    const seedPoint=(row,col)=>add(vertex(row,col),mul(normal,.002))
    faces.push({points:[seedPoint(j+.28,i+.50),seedPoint(j+.48,i+.68),seedPoint(j+.73,i+.50),seedPoint(j+.48,i+.32)],rgb:[219,188,106],normal})
   }
  }
 }
 function leaf(faces,origin,angle,length,width,rise,droop,color,{lobes=0,ruffle=0,vein=false,damage=false,scorch=false,twist=.04,midrib,mark='',cup=0}={}){
  const segments=length<.2?8:18,lateral=length<.2?4:6
  const vertex=(j,k)=>{
   const t=j/segments,s=(k-lateral/2)/(lateral/2)
   const envelope=Math.pow(Math.sin(Math.PI*t),.72)*(1+.28*(.5-t))
   const notch=1+lobes*Math.sin(t*30+.8)*Math.pow(Math.abs(s),3)
   const side=width*envelope*s*notch
   const arched=rise*Math.sin(t*1.45)-droop*t*t
   const y=arched+envelope*(.18*width*(1-s*s)+twist*s*t+ruffle*Math.sin(t*31+s*4)*s*s)
   return add(origin,add(v(length*(t-cup*t*t*t),angle,y),v(side,angle+Math.PI/2,0)))
  }
  for(let j=0;j<segments;j++)for(let k=0;k<lateral;k++){
   if(damage&&((j>=9&&j<=11&&k===lateral-2)||(j===6&&k<2)||(j===13&&k===2)))continue
   const alongVein=vein&&j<segments-1&&(k===lateral/2-1||k===lateral/2)
   const burned=scorch&&(k===0||k===lateral-1)&&j>segments*.55&&rand(j*10+k)>.32
   const base=burned?mix([153,99,48],color,.22):alongVein?mix(color,pale,(1-j/segments)*.31):mix(color,[209,220,125],rand(j*14+k)*.07)
   const powder=mark==='mildew'&&((j-6)**2+(k-2)**2<4||(j-12)**2+(k-4)**2<3)
   addFace(faces,[vertex(j,k),vertex(j+1,k),vertex(j+1,k+1),vertex(j,k+1)],powder?mix(base,[252,249,221],.64+rand(j+k)*.35):base)
  }
  if(length>.21){
   const centers=Array.from({length:7},(_,i)=>add(vertex(i*segments/6,lateral/2),[0,.004,0]))
   const veinColor=midrib||mix(color,pale,vein?.68:.38)
   for(let i=0;i<6;i++)tube(faces,centers[i],centers[i+1],length*.011,length*.006,veinColor,3)
   if(width>.1&&vein)for(const side of [-1,1])for(const j of [3,6,9,12]){
    const start=add(vertex(j,3),[0,.004,0])
    const turn=add(vertex(j+1,3+side),[0,.004,0])
    const tip=add(vertex(j+3,3+side*2.55),[0,.003,0])
    tube(faces,start,turn,.004,.003,veinColor,3)
    tube(faces,turn,tip,.003,.0008,veinColor,3)
   }
   if(mark==='miner'){
    let last=vertex(3,2)
    for(let n=1;n<=18;n++){
     const next=add(vertex(3+n*.62,2+Math.sin(n*.69)),[0,.006,0])
     tube(faces,last,next,.006+n*.0004,.006+n*.0004,[237,218,160],4)
     last=next
    }
   }
   if(mark==='aphid')for(let i=0;i<6;i++){
    const p=add(vertex(4+i*.72,3+rand(i)*.92),[0,.015,0])
    fruit(faces,p,.018,.013,.015,[83,101,32])
   }
  }
 }
 function flower(faces,center,color,size,angle){
  for(let i=0;i<5;i++)leaf(faces,center,angle+i*tau/5,size,size*.24,.022,.013,color)
  fruit(faces,add(center,[0,.011,0]),size*.23,size*.12,size*.23,[230,180,54])
 }
 function rootSystem(faces,state,key,growth){
  const strength=state.roots/100
  const injury=state.incident?.key==='root'&&state.roots<92
  const live=[211,190,145],brown=[126,79,45]
  const bulb=key==='onion'||key==='garlic'
  const center=[0,soil-.02-(bulb?.29*growth:0),0],fibrous=bulb||['corn','scallion','pakchoi','lettuce','strawberry'].includes(key)
  const depth=.25+growth*.51
  const count=fibrous?16:12
  if(!fibrous&&crops[key].form!=='root')tube(faces,center,[.05,soil-depth,0],.042,.008,mix(brown,live,strength),9)
  if(state.incident?.key==='potbound'&&!state.incident.treated){
   for(let i=0;i<10;i++){
    let last=center
    for(let j=1;j<=29;j++){
     const p=v(Math.min(.62,j*.086)+.018*Math.sin(j*1.75+i),i*2.39+j*.23,soil-.013*j-.028*i)
     tube(faces,last,p,.013,.01,live,4)
     last=p
    }
   }
  }
  if(key==='potato'&&growth>.44)for(let i=0;i<6;i++){
   const a=i*2.4,c=v(.28+rand(i)*.23,a,soil-.23-rand(i+7)*.31)
   const size=(growth-.37)*(.15+rand(i+42)*.095)
   tube(faces,center,c,.024,.012,pale,6)
   fruit(faces,c,size*1.3,size*.82,size,[213,172,106],{rough:.04})
   for(let j=0;j<4;j++)fruit(faces,add(c,v(size*.78,a+j,.51*size)),.014,.006,.009,[150,100,48])
  }
  if(key==='radish'&&state.age<4)tube(faces,center,[0,soil-depth*.62,0],.035,.012,[167,72,91],8)
  for(let i=0;i<count;i++){
   const direction=i*2.399
   const cut=injury&&rand(i+25)>strength
   const length=depth*(.55+rand(i+90)*.50)*(cut?.42:1)
   let last=add(center,[0,-(fibrous?.01:rand(i)*.15),0])
   for(let j=1;j<=5;j++){
    const t=j/5
    const tip=add([0,last[1]-length*.16,0],v(t*length*.60,direction+Math.sin(t*5+i)*.35,0))
    const tone=cut&&j>=4?brown:mix(brown,live,strength)
    tube(faces,last,tip,.019*(1-t*.85),.011*(1-t*.80),tone,6)
    if(!cut&&(j===2||j===4))tube(faces,tip,add(tip,v(length*.23,direction+1.3,-length*.20)),.006,.002,live,4)
    last=tip
   }
  }
  if(injury&&state.incident.noticed&&!state.incident.treated){
   for(let i=0;i<3;i++){
    const base=v(.19+i*.055,i*2.0,soil-.19-i*.08)
    let last=base
    fruit(faces,base,.035,.032,.034,[135,72,26])
    for(let j=1;j<8;j++){
     const p=add(base,[.022*j,Math.sin(j*.50)*.048,.025*Math.sin(j*.40)])
     tube(faces,last,p,.033*(1-j*.062),.033*(1-j*.068),j%2?[249,232,184]:[211,170,125],8);last=p
    }
   }
  }
 }
 function scene(key,state,rootView){
  const faces=[],crop=crops[key],growth=clamp(state.age/crop.mature),health=state.health/100
  const heightFactor=state.light<4?1.19:1
  const droop=clamp(1-health+(state.water<31?.38:0))
  const palette={shiso:[125,47,83],chard:[41,117,60],beet:[71,114,46],cabbage:[102,154,108],lettuce:[119,172,48],spinach:[41,103,53],scallion:[45,130,97],onion:[63,131,107],corn:[87,146,51],mint:[53,146,59]}
  const leafTone=mix([164,127,56],palette[key]||leafGreen,(.13+health*.87)*(state.nutrients<20?.52:1))
  const plantBase=[0,soil,0]
  const active=state.incident&&!state.incident.treated?state.incident.key:''
  const potRing=(r,y,i)=>v(r,i*tau/48,y)
  if(!rootView){
   const clay=[185,102,68],rim=[210,128,86]
   for(let i=0;i<48;i++){
    addFace(faces,[potRing(.72,-.35,i),potRing(1.08,soil-.09,i),potRing(1.08,soil-.09,i+1),potRing(.72,-.35,i+1)],clay)
    addFace(faces,[potRing(1.08,soil-.09,i),potRing(1.12,soil+.05,i),potRing(1.12,soil+.05,i+1),potRing(1.08,soil-.09,i+1)],rim)
    addFace(faces,[potRing(1.12,soil+.05,i),potRing(1.015,soil+.05,i),potRing(1.015,soil+.05,i+1),potRing(1.12,soil+.05,i+1)],rim)
    addFace(faces,[potRing(1.015,soil+.05,i),potRing(1,soil,i),potRing(1,soil,i+1),potRing(1.015,soil+.05,i+1)],clay)
    const surface=state.water>79?[72,106,99]:mix([134,99,69],earth,state.water/100)
    for(let ring=0;ring<6;ring++){
     const shade=state.planted&&!state.harvested?growth*.38*(1-ring/6):0
     const tone=mix(surface,[41,26,20],shade+(ring===5?.18:0))
     const inner=ring/6,outer=(ring+1)/6
     addFace(faces,[potRing(inner,soil,i),potRing(outer,soil,i),potRing(outer,soil,i+1),potRing(inner,soil,i+1)],tone)
    }
    for(const [r,y,tone] of [[1.03,.31,[216,143,98]],[1.014,.273,[145,77,50]],[.749,-.32,[161,82,54]]]){
     addFace(faces,[potRing(r,y,i),potRing(r+.01,y+.02,i),potRing(r+.01,y+.02,i+1),potRing(r,y,i+1)],tone)
    }
   }
   for(let i=0;i<208;i++){
    const r=Math.sqrt(rand(i+86))*.98,a=rand(i+1017)*tau,center=v(r,a,soil+.005)
    const size=.009+rand(i+32)*.026
    const color=state.water>79?mix([78,119,110],[168,182,128],rand(i)*.55):mix(earth,[166,134,91],rand(i)*.74)
    addFace(faces,[add(center,[-size,0,0]),add(center,[0,0,size]),add(center,[size,0,-size*.5])],color)
   }
   if(active==='salts')for(let i=0;i<95;i++){
    const p=v(.78+rand(i)*.19,i*2.4,soil+.01)
    const size=.016+rand(i+322)*.045
    addFace(faces,[p,add(p,[size,0,size]),add(p,[size*1.6,0,-size*.8])],[232,227,203])
   }
   if(active==='weeds')for(let j=0;j<8;j++){
    const origin=v(.62+rand(j)*.22,j*2.39,soil+.009)
    for(let k=0;k<4;k++)leaf(faces,origin,k*1.57,.17,.029,.22+rand(j)*.18,.12,[156,174,77])
   }
   if(state.water>79)for(let i=0;i<20;i++){
    const center=v(rand(i+440)*.90,i*2.399,soil+.009)
    const span=.015+rand(i+35)*.065
    addFace(faces,[add(center,[-span,0,0]),add(center,[0,0,.009]),add(center,[span,0,0]),add(center,[0,0,-.009])],[124,159,151])
   }
  }
  if(!state.planted||state.harvested)return faces
  if(rootView&&state.age>=1.6)rootSystem(faces,state,key,growth)
  if(state.age<1.6){
   if(key==='potato')fruit(faces,[0,soil+.018,0],.13,.088,.108,[202,157,92],{rough:.055})
   else if(key==='garlic')fruit(faces,[0,soil+.027,0],.056,.076,.059,[245,228,202],{point:-1.09})
   else fruit(faces,[0,soil+.027,0],.051,.023,.032,[168,116,61])
   return faces
  }
  if(active==='collapse'){
   const joint=[.07,soil+.025,0],tip=[.41,soil+.10,.09]
   tube(faces,plantBase,joint,.021,.012,[110,67,49])
   tube(faces,joint,tip,.012,.014,mix(stemGreen,[146,114,58],.55))
   for(const a of [0,Math.PI])leaf(faces,tip,a,.19,.083,.029,.04,leafTone)
   return faces
  }
  const plantStart=faces.length
  if(state.age<3.2&&(crop.form==='grass'||crop.form==='tubes')){
   tube(faces,plantBase,[0,.81,0],.021,.014,leafTone)
   tube(faces,[0,.81,0],[.10,.89,.025],.014,.007,leafTone)
   tube(faces,[.10,.89,.025],[.19,.72,.04],.007,.003,leafTone)
   return faces
  }
  if(state.age<3.2){
   tube(faces,plantBase,[0,.78,0],.018,.014,stemGreen)
   const wide=key==='cucumber'||key==='radish'||key==='pakchoi'
   for(const a of [0,Math.PI])leaf(faces,[0,.77,0],a,wide?.26:.21,wide?.108:.061,.055,.024,leafTone,{vein:true})
   return faces
  }
  const grown=.26+.74*growth
  const makeLeaf=(origin,a,len,w,rise,opts={})=>{
   const damaged=opts.damage&&state.pest>1
   const mark=opts.damage?active:''
   const bend=(droop+(active==='heat'?.28:0))*(.17+len*.44)
   const tipDrop=crop.form==='branch'||crop.form==='vine'?len*(.17+rand(a)*.24):0
   leaf(faces,origin,a,len,w,rise,bend+tipDrop,opts.color||leafTone,{
    ...opts,damage:damaged,scorch:['heat','salts'].includes(state.incident?.key)&&growth<.8,mark
   })
  }
  if(crop.form==='rosette'||crop.form==='root'||crop.form==='crown'){
   const count=Math.round(6+(key==='carrot'?3:11)*growth)
   const redStalk=key==='beet'||key==='chard'
   const stalk=redStalk?[186,47,70]:key==='pakchoi'?pale:stemGreen
   for(let i=0;i<count;i++){
    const a=i*2.399,outer=1-i/(count+2)
    const reach=grown*(.41+outer*.71),lift=grown*(.52+(1-outer)*.56)*heightFactor
    const pivot=add(plantBase,v(reach*.27,a,lift*.34))
    tube(faces,plantBase,pivot,key==='pakchoi'?.05:.027,.015,stalk)
    if(key==='strawberry'){
     for(const j of [-1,0,1])makeLeaf(pivot,a+j*.57,reach*.58,reach*.18,lift*.46,{lobes:.19,vein:true,damage:i%4===0})
    }else if(key==='carrot'){
     const end=add(pivot,v(reach*.67,a,lift*.78))
     tube(faces,pivot,end,.012,.004,stemGreen,5)
     for(let k=0;k<6;k++)for(const side of [-1,1]){
      const span=reach*(.26-.027*k)
      makeLeaf(mix(pivot,end,k/6),a+side*.85,span,span*.24,.11,{lobes:.71,damage:k===2})
     }
    }else{
     const cabbage=key==='cabbage'
     const wide=key==='radish'||key==='spinach'?.23:cabbage?.51:.4
     const lobes={radish:.38,lettuce:.17,spinach:.027}[key]||.05
     const cup=cabbage&&outer<.68?1.32:0
     makeLeaf(pivot,a,reach*.8,reach*wide,lift*(key==='lettuce'?.42:.67),{
      lobes,ruffle:key==='lettuce'?.07:.027,vein:true,midrib:redStalk?stalk:null,cup,damage:i%4===0,
      color:mix(leafTone,pale,(1-outer)*(cabbage?.65:.24))})
    }
   }
   if(crop.form==='root'&&growth>.36){
    const carrot=key==='carrot',size=.045+growth*(carrot?.13:.24)
    const half=carrot?size*2.18:size*1.12
    const center=[0,soil-half*.68,0]
    const skin={carrot:[244,132,41],beet:[145,42,78],radish:[214,56,84]}[key]
    fruit(faces,center,size,half,size,skin,{point:carrot?1.84:.38,wounded:state.incident?.key==='root'&&state.roots<92})
    if(rootView)tube(faces,add(center,[0,-half,0]),add(center,[.032,-half-.12,.02]),.015,.002,[220,179,161])
   }
   if(key==='strawberry'&&growth>=crop.flower){
    for(let i=0;i<3;i++){
     const a=i*2.13,center=v(.42+i*.075,a,.98-i*.055)
     tube(faces,plantBase,center,.014,.008,stemGreen)
     if(growth<crop.fruit){flower(faces,center,[241,233,207],.17,a);continue}
     const ripe=clamp((growth-crop.fruit)/(1-crop.fruit))
     const berry=add(center,[0,-.11,0])
     fruit(faces,berry,.093,.141,.087,mix([187,193,101],[193,48,38],ripe),{point:.85,rough:.025,seeds:true})
     for(let j=0;j<5;j++)makeLeaf(center,j*tau/5,.069,.022,.01)
    }
   }
  }else if(crop.form==='grass'){
   const corn=key==='corn',height=grown*(corn?2.08:1.18)*heightFactor
   const joint=t=>add(plantBase,[0,t*height,0])
   tube(faces,plantBase,joint(1),corn?.065:.036,.021,stemGreen)
   for(let i=0;i<8;i++){
    const t=i/9
    const a=(i%2)*Math.PI+(corn?-.51:.15)+rand(i)*.32
    leaf(faces,joint(t*.87),a,grown*(1-t*.52),grown*(corn?.121:.058),grown*(.82+t*.25),grown*(1.09-t*.86+droop*.4),leafTone,{vein:true,twist:.12,mark:active,damage:state.pest>1})
   }
   if(corn&&growth>=crop.flower){
    for(let i=0;i<10;i++)tube(faces,joint(.96),add(joint(1),v(.16,i*2.4,.14+rand(i)*.22)),.012,.004,[204,168,77],6)
    for(const side of [-1,1]){
     const base=joint(side>0?.39:.52)
     const center=add(base,[.13*side,.20,0])
     const top=add(center,[0,.24,0])
     tube(faces,base,center,.048,.036,stemGreen)
     fruit(faces,center,.109,.275,.112,[143,169,67],{point:-.61,ribs:6})
     for(let j=0;j<11;j++)tube(faces,top,add(top,v(.08,j*2.4,rand(j)*.14)),.007,.004,[198,139,68],4)
     if(growth>=crop.fruit)for(let j=0;j<8;j++)for(let n=0;n<4;n++){
      const row=add(center,v(.109-n*.002,4.07+.39*n,.041*j-.132))
      fruit(faces,row,.021,.022,.021,[245,189,59])
     }
    }
   }
   if(!corn&&growth>.42)for(let i=0;i<8;i++){
    const center=v(.108*growth,i*tau/8,soil-.095*growth)
    fruit(faces,center,.088*growth,.183*growth,.089*growth,[240,221,189],{point:-.84})
   }
  }else if(crop.form==='tubes'){
   if(key==='onion'&&growth>.37)fruit(faces,[0,soil-.075,0],growth*.29,growth*.26,growth*.29,[166,60,110],{ribs:8,point:-.58})
   for(let i=0;i<7;i++){
    const a=i*2.39,reach=grown*(.22+.07*i),height=grown*(.98+(i%3)*.21)*heightFactor
    let last=add(plantBase,v(i*.016,a,0))
    for(let j=1;j<=7;j++){
     const t=j/7,next=add(plantBase,v(reach*t*t,a,height*t-droop*.36*t*t))
     const spot=active==='mildew'&&j===4||active==='miner'&&i%3===0&&j>4
     const hole=state.pest>1&&i%3===0&&j===6
     if(!hole)tube(faces,last,next,(.045-j*.004)*grown,(.042-j*.004)*grown,spot?[219,224,182]:mix(leafTone,pale,.65*(1-t)))
     if(active==='aphid'&&j===4)fruit(faces,next,.028,.031,.028,[83,101,32])
     last=next
    }
   }
  }else{
   const vine=crop.form==='vine',opposite=['basil','mint','shiso'].includes(key)
   const size=grown*(vine?1.9:opposite||key==='potato'?1.35:1.72)*heightFactor
   const levels=Math.floor(3+(opposite?4:6)*growth)
   const stemAt=t=>[Math.sin(t*6)*t*(vine?.24:.12),soil+t*size,Math.cos(t*5)*t*.089]
   if(key==='mint'||key==='potato')for(let j=0;j<3;j++){
    const a=j*2.1,end=v(.5*grown,a,soil+size*.64)
    tube(faces,plantBase,end,.021,.01,stemGreen)
    for(let k=0;k<4;k++)for(const dir of [-1,1]){
     makeLeaf(mix(plantBase,end,.38+k*.21),a+dir*.94,.36*grown,.116*grown,.12,{vein:true,lobes:.12})
    }
   }
   if(!rootView&&(vine||key==='tomato')){
    const stake=vine?.42:.23
    tube(faces,[stake,soil,0],[stake,soil+size+.23,0],.025,.023,wood)
    if(vine)tube(faces,[-.43,soil+size+.15,0],[stake,soil+size+.15,0],.023,.023,wood)
   }
   for(let j=1;j<=levels;j++){
    const t=j/levels,start=stemAt(t*.98),end=stemAt(t)
    tube(faces,stemAt((j-1)/levels),end,.038*(1-t*.43),.030*(1-t*.46),stemGreen)
    const a=j*(opposite?Math.PI/2:2.15),length=grown*(.61+.4*(1-t))
    for(const direction of opposite?[a,a+Math.PI]:[a]){
     const pivot=add(start,v(length*.40,direction,.105+rand(j)*.088))
     tube(faces,start,pivot,.017,.008,stemGreen)
     if(key==='tomato'||key==='potato'){
      tube(faces,pivot,add(pivot,v(length*.28,direction,.09)),.011,.004,stemGreen,5)
      for(const [k,s] of [[0,-1],[0,1],[1,-1],[1,1],[2,0]]){
       const base=add(pivot,v(length*.14*k,direction,.045*k))
       makeLeaf(base,direction+s*.89,length*(k<2?.55:.43),length*.158,.12+rand(k+j)*.055,{lobes:key==='tomato'?.19:.04,vein:true,damage:j%3===0})
      }
     }else if(key==='pea'||key==='bean'){
      const pea=key==='pea'
      for(const side of pea?[-1,1]:[-1,0,1]){
       makeLeaf(pivot,direction+side*.79,length*(pea?.45:.63),length*(pea?.15:.2),.11,{vein:true,damage:j%3===0})
      }
     }else{
      const width={cucumber:.43,basil:.26,shiso:.37,mint:.25,eggplant:.41,bell:.26}[key]||.21
      const lobes={cucumber:.27,shiso:.21,mint:.13,eggplant:.1}[key]||.035
      makeLeaf(pivot,direction,length*(vine?1.04:.76),length*width,.2,{lobes,vein:true,damage:j%3===0})
     }
     if(vine&&key!=='bean'&&j%2===0){
      let last=pivot
      for(let k=1;k<=11;k++){
       const turn=k*.64,point=add(pivot,[.1*Math.sin(turn)*k/11,.017*k,.11*(1-Math.cos(turn))*k/11])
       tube(faces,last,point,.009,.008,stemGreen,4);last=point
      }
     }
    }
    if(crop.flower&&growth>=crop.flower&&j>=3&&j%2===1&&j<9){
     const joint=add(start,v(length*.70,a+.67,-.08))
     tube(faces,start,joint,.014,.007,stemGreen)
     if(!crop.fruit||growth<crop.fruit){
      const petals=['tomato','cucumber'].includes(key)?[248,197,56]:['eggplant','potato','bean'].includes(key)?[175,128,222]:[246,240,221]
      flower(faces,joint,petals,.145,a)
      continue
     }
     const ripe=clamp((growth-crop.fruit)/(1-crop.fruit))
     const count=key==='tomato'?4:1
     for(let k=0;k<count;k++){
      const center=add(joint,v(.08+.091*k,a+.55*k,key==='pepper'?.16:-.15-.073*k))
      const top=add(center,[0,key==='pepper'?-(.14+.08*ripe):.12,0])
      tube(faces,joint,top,.009,.006,stemGreen,5)
      if(key==='pea'||key==='bean'){
       const pea=key==='pea'
       let last=joint
       for(let n=1;n<=12;n++){
        const next=add(joint,v(Math.sin(n*.21)*.135,a,-n*(pea?.036:.05)))
        const r=(pea?.044:.028)*Math.sin(n*.24)**.55
        tube(faces,last,next,r,r,[119,159,48],7)
        if(pea&&n%2===1)fruit(faces,next,.048,.045,.048,[156,179,66])
        last=next
       }
      }else if(key==='eggplant'){
       fruit(faces,add(center,[0,-.127,0]),.126,.265,.125,mix([112,118,70],[86,34,110],ripe),{point:-.86})
      }else if(key==='bell'){
       fruit(faces,add(center,[0,-.035,0]),.168,.186,.165,mix([81,136,47],[248,166,33],ripe),{ribs:4,point:.46})
      }else if(vine)fruit(faces,add(center,[0,-.13,0]),.081,.22+.10*ripe,.087,[88,126,48],{rough:.08})
      else if(key==='pepper')fruit(faces,center,.054,.14+.08*ripe,.058,mix([94,132,53],[193,53,35],ripe),{point:-.94})
      else fruit(faces,center,.11+.032*ripe,.105+.021*ripe,.11+.032*ripe,mix([125,156,59],[231,50,27],clamp(ripe*1.15-.1*k)),{rough:.02})
      for(let q=0;q<5;q++)leaf(faces,top,q*tau/5,.09,.025,.01,.024,stemGreen,{twist:.005})
     }
    }
   }
  }
  if(active==='storm')for(const face of faces.slice(plantStart))face.points=face.points.map(([x,y,z])=>{
   const dy=y-soil
   return [x*Math.cos(.42)+dy*Math.sin(.42),soil+dy*Math.cos(.42)-x*Math.sin(.42),z]
  })
  return faces
 }
 // Keep true per-pixel depth on school computers even when WebGL is unavailable.
 function createPreview(canvas){
  const context=canvas.getContext('2d')
  const w=canvas.width,h=canvas.height
  const pixels=context.createImageData(w,h)
  const depth=new Float32Array(w*h)
  const mask=document.createElement('canvas')
  mask.width=w;mask.height=h
  const layer=mask.getContext('2d')
  let model=[],center=.7,scale=130
  function build(faces,rootView){
   let top=1.2
   for(const face of faces)for(const point of face.points)top=Math.max(top,point[1])
   center=rootView?.37:(top-.51)*.5
   scale=rootView?Math.min(315,470/(top*.34+.81)):Math.min(184,406/(top+.49))
   model=faces.map(face=>({points:face.points,color:shade(face)}))
  }
  function triangle(a,b,c,color){
   const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])))
   const x1=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])))
   const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])))
   const y1=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])))
   if(x0>x1||y0>y1)return
   const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1]
   const determinant=bx*cy-by*cx
   if(Math.abs(determinant)<1e-6)return
   const db=b[2]-a[2],dc=c[2]-a[2]
   const data=pixels.data
   for(let y=y0;y<=y1;y++){
    for(let x=x0;x<=x1;x++){
     const u=((x-a[0])*cy-(y-a[1])*cx)/determinant
     const v=((y-a[1])*bx-(x-a[0])*by)/determinant
     if(u<0||v<0||u+v>1)continue
     const z=a[2]+u*db+v*dc
     const index=y*w+x
     if(z>=depth[index])continue
     depth[index]=z
     const grain=(((index*214013)^(y*997))&127)/21-3
     const i=index*4
     data[i]=color[0]+grain
     data[i+1]=color[1]+grain
     data[i+2]=color[2]+grain
     data[i+3]=255
    }
   }
  }
  function draw(angle,tilt,zoom,rootView,state){
   const cos=Math.cos(angle),sin=Math.sin(angle),up=Math.cos(tilt),down=Math.sin(tilt)
   const factor=scale*zoom
   function camera([x,y,z]){
    const dx=x*cos-z*sin,dz=x*sin+z*cos
    const dy=y-center,d=dz*up-dy*down,s=factor/(1+d*.094)
    return [w*.5+dx*s,h*.51-(dy*up+dz*down)*s,d]
   }
   pixels.data.fill(0)
   depth.fill(Infinity)
   for(const face of model){
    const pts=face.points.map(camera)
    for(let i=2;i<pts.length;i++)triangle(pts[0],pts[i-1],pts[i],face.color)
   }
   const frozen=state.incident?.key==='frost'&&!state.incident.treated
   const dark=state.light<4
   const backdrop=context.createLinearGradient(0,0,0,h)
   backdrop.addColorStop(0,frozen?'#b7d4e8':dark?'#94a5a4':'#c5dcca')
   backdrop.addColorStop(.52,frozen?'#e1eff3':dark?'#c7d0cd':'#f2eccd')
   backdrop.addColorStop(1,rootView?'#d5c7ac':'#b1c39a')
   context.fillStyle=backdrop;context.fillRect(0,0,w,h)
   if(!rootView){
    for(let i=0;i<72;i++){
     const x=rand(i+12)*w,y=rand(i+304)*h*.86
     const halo=context.createRadialGradient(x,y,0,x,y,15+rand(i)*73)
     halo.addColorStop(0,y<h*.43?'#fffde788':'#7b9f6138')
     halo.addColorStop(1,'#ffffff00')
     context.fillStyle=halo;context.fillRect(x-90,y-90,180,180)
    }
    const base=camera([0,-.35,0])[1]
    const horizon=Math.min(base-8,h*.68)
    const bench=context.createLinearGradient(0,horizon,0,h)
    bench.addColorStop(0,'#dac5a3');bench.addColorStop(.07,'#f1d8b4');bench.addColorStop(1,'#d7b891')
    context.fillStyle=bench;context.fillRect(0,horizon,w,h)
    for(let i=0;i<100;i++){
     const y=horizon+rand(i+46)*(h-horizon)
     context.fillStyle=i%25?'#9e734316':'#885a3344'
     context.fillRect(w*rand(i)*.8,y,w*rand(i+49),.6)
    }
    for(let i=0;i<6;i++){
     context.beginPath()
     context.ellipse(w*.5+5*i,base,(.72+i*.063)*factor,(.72+i*.058)*factor*down+6,0,0,tau)
     context.fillStyle='#59361f13';context.fill()
    }
   }
   layer.putImageData(pixels,0,0)
   context.drawImage(mask,0,0)
  }
  return {build,draw}
 }
 window.cropModels={crops,scene,shade,createPreview}
})()
