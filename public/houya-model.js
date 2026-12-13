(() => {
 const palette={
  cream:[1,.84,.67],blush:[.97,.48,.48],hair:[.19,.26,.17],fringe:[.29,.37,.21],
  moss:[.23,.46,.24],jade:[.35,.62,.32],leaf:[.56,.76,.35],vein:[.71,.78,.40],
  bark:[.33,.22,.12],boot:[.23,.33,.21],gold:[.95,.70,.35],eye:[.10,.17,.13],
  shine:[1,.98,.90],mouth:[.50,.24,.20],blue:[.34,.64,.77],
  lake:[.26,.57,.49],ochre:[.73,.43,.22],frost:[.43,.59,.68]
 }
 const vertex=`
 attribute vec3 point;
 uniform vec3 size, position;
 uniform vec2 aspect;
 uniform float roll, yaw;
 varying vec3 normal, surface;
 vec3 turn(vec3 p){
  float c=cos(roll),s=sin(roll);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z);
  c=cos(yaw);s=sin(yaw);
  return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);
 }
 void main(){
  vec3 p=turn(point*size)+position;
  normal=normalize(turn(point/max(size,vec3(.015))));
  surface=p;
  gl_Position=vec4(p.x*aspect.x,(p.y-1.45+p.z*.065)*aspect.y,-p.z*.22,1.);
 }
 `
 const fragment=`
 precision mediump float;
 uniform vec3 color;
 varying vec3 normal, surface;
 void main(){
  vec3 n=normalize(normal);
  vec3 lamp=normalize(vec3(-.32,.70,.60));
  float diffuse=max(dot(n,lamp),0.);
  float spec=pow(max(dot(n,normalize(lamp+vec3(0.,.12,1.))),0.),21.);
  float bounce=max(n.y,0.)*.075;
  gl_FragColor=vec4(color*(.64+.36*diffuse+bounce)+vec3(.14,.12,.096)*spec,1.);
 }
 `
 const tau=Math.PI*2
 const turn=([x,y,z],a)=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]
 const add=(a,b)=>a.map((v,i)=>v+b[i])
 function sphere(){
  const points=[]
  const at=(row,col)=>{
   const a=Math.PI*row/18,b=tau*col/24
   return [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]
  }
  for(let i=0;i<18;i++)for(let j=0;j<24;j++){
   const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1)
   points.push(...a,...b,...c,...a,...c,...d)
  }
  return new Float32Array(points)
 }
 const mesh=sphere()
 function createRenderer(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
  if(!gl)return null
  function compile(kind,source){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,source);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
   return shader
  }
  const program=gl.createProgram()
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment))
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
  gl.useProgram(program);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST)
  const position=gl.getAttribLocation(program,'point'),buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW)
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0)
  const uniforms=Object.fromEntries(['size','position','aspect','roll','yaw','color'].map(name=>[name,gl.getUniformLocation(program,name)]))
  return {
   clear(){
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.uniform2f(uniforms.aspect,.64*canvas.height/canvas.width,.64)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   },
   solid(point,size,color,roll,yaw){
    gl.uniform3fv(uniforms.position,point);gl.uniform3fv(uniforms.size,size)
    gl.uniform3fv(uniforms.color,palette[color]);gl.uniform1f(uniforms.roll,roll);gl.uniform1f(uniforms.yaw,yaw)
    gl.drawArrays(gl.TRIANGLES,0,mesh.length/3)
   }
  }
 }
 function drawCharacter(view,seconds,pose,progress,look,still){
  const walk=pose==='walk',wave=pose==='wave',thinking=pose==='thinking',happy=pose==='ready',point=pose==='point'
  const stride=walk?Math.sin(seconds*11):0
  const bounce=still?0:walk?.055*Math.abs(stride):happy?.16*Math.sin(Math.PI*Math.min(1,progress)):.024*Math.sin(seconds*3)
  const yaw=look+(walk?.52:thinking?-.22:point?-.27:still?0:.10*Math.sin(seconds*1.7))
  const blink=!still&&seconds%4.8>4.55?Math.max(.14,Math.abs(seconds%4.8-4.675)*7):1
  const tint=thinking?'leaf':({summer:'lake',autumn:'ochre',winter:'frost'}[document.documentElement.dataset.season]||'jade')
  const solid=(x,y,z,sx,sy,sz,color,roll=0)=>view.solid(turn([x,y+bounce,z],yaw),[sx,sy,sz],color,roll,yaw)
  const limb=(a,b,r,color)=>{
   const center=add(a,b).map(value=>value/2)
   solid(...center,r,Math.hypot(b[0]-a[0],b[1]-a[1])*.56,r,color,-Math.atan2(b[0]-a[0],b[1]-a[1]))
  }
  view.clear()
  // Cape back, tunic and embroidered leaf-shaped panels.
  solid(0,.74,-.18,.50,.47,.23,'moss')
  solid(0,.82,.00,.32,.43,.24,tint)
  solid(-.20,.82,.19,.22,.34,.10,tint,-.37)
  solid(.21,.83,.18,.23,.33,.10,'moss',.42)
  solid(-.19,.81,.286,.017,.26,.012,'vein',-.37)
  solid(.18,.81,.285,.011,.22,.012,'vein',.38)
  solid(0,1.12,.20,.23,.058,.14,'leaf')
  solid(0,1.00,.293,.080,.086,.035,'gold')
  solid(0,.99,.326,.039,.053,.015,'bark',-.33)
  // Boots alternate in depth, with opposite arm swing.
  for(const side of [-1,1]){
   const x=.17*side,z=walk?stride*side*.25:.10
   const lift=walk?Math.max(0,stride*side)*.16:0
   solid(x,.37+lift,z*.48,.105,.224,.116,'bark',side*.11+stride*side*.2)
   solid(x,.14+lift,z+.08,.123,.106,.19,'boot',side*.08)
   solid(x,.09+lift,z+.15,.115,.028,.13,'gold')
   const raised=side===1&&(wave||point||thinking)
   const elbow=[side*(raised?.51:.41),raised?1.13:.74,.03]
   const hand=[side*(raised?.66:.44),raised?(point?1.20:thinking?1.36:1.58+Math.sin(seconds*13)*.12):.61,
    raised?.31:-stride*side*.12+.04]
   limb([side*.29,1.01,0],elbow,.104,'moss');limb(elbow,hand,.071,'jade')
   solid(...hand,.084,.092,.074,'cream',raised?-.30:0)
  }
  // Head, layered seed-cap fringe and ears.
  solid(0,1.69,-.046,.62,.62,.49,'hair')
  solid(0,1.65,.245,.52,.478,.365,'cream')
  solid(-.52,1.64,.246,.121,.136,.10,'cream',-.33)
  solid(.52,1.64,.246,.121,.136,.10,'cream',.33)
  solid(-.45,1.86,.22,.138,.27,.21,'fringe',-.30)
  solid(.45,1.83,.24,.128,.26,.20,'fringe',.35)
  solid(-.17,2.025,.32,.356,.19,.20,'hair',-.31)
  solid(.24,2.075,.30,.284,.155,.205,'fringe',.26)
  solid(-.34,2.06,.39,.17,.065,.09,'moss',-.32)
  // Leaf crown with inset veins.
  const sway=still?0:Math.sin(seconds*4)*.07
  solid(0,2.30,-.03,.070,.24,.065,'moss',-.18)
  solid(-.23,2.45,.02,.137,.29,.083,'jade',.82+sway)
  solid(.18,2.51,.025,.12,.31,.075,'leaf',-.53+sway)
  solid(-.23,2.45,.096,.017,.217,.012,'vein',.82+sway)
  solid(.18,2.51,.094,.014,.243,.012,'vein',-.53+sway)
  solid(.32,2.61,.065,.036,.063,.032,'blue',-.35)
  // Expressions built from depth-aware surfaces instead of a face texture.
  for(const side of [-1,1]){
   const x=side*.211
   solid(x,1.68,.555,.076,.106*blink,.047,'eye')
   if(blink>.4){
    solid(x-.023,1.718,.597,.024,.029,.015,'shine')
    solid(x+.021,1.644,.588,.012,.013,.009,'leaf')
   }
   solid(side*.327,1.534,.546,.095,.043,.025,'blush',side*.14)
  }
  solid(0,1.579,.602,.034,.023,.026,'blush')
  if(happy||wave){
   solid(0,1.472,.585,.081,.058,.023,'mouth')
   solid(0,1.457,.606,.043,.016,.009,'blush')
  }else if(thinking)solid(.014,1.471,.581,.036,.028,.02,'mouth')
  else for(const side of [-1,1])solid(side*.027,1.475,.584,.040,.013,.016,'mouth',side*.32)
 }
 function mount(canvas){
  let view
  try{view=createRenderer(canvas)}catch{return null}
  if(!view)return null
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let pose='idle',until=0,setAt=0,look=0,frame=0,last=-100
  function paint(now){
   frame=0
   if(document.hidden)return
   if(until&&now>=until){pose='idle';until=0}
   if(now-last>=34||reduce.matches){
    last=now;canvas.dataset.pose=pose
    drawCharacter(view,reduce.matches?0:now/1000,pose,Math.min(1,(now-setAt)/850),look,reduce.matches)
   }
   if(!reduce.matches&&canvas.getClientRects().length)frame=requestAnimationFrame(paint)
  }
  function render(){if(!frame)frame=requestAnimationFrame(paint)}
  reduce.addEventListener('change',render)
  document.addEventListener('visibilitychange',render)
  new IntersectionObserver(entries=>{if(entries[0].isIntersecting)render()}).observe(canvas)
  render()
  return {
   pose(next,duration=0){pose=next;setAt=performance.now();until=duration?setAt+duration:0;render()},
   look(value){look=value;render()}
  }
 }
 window.houyaModel={mount}
})()
