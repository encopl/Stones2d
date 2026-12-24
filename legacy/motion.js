// Source bounds, belt pivot and planted foot in a 660-unit sheet.
const poses=[
 [4,3,161,157,94,152],[178,1,322,157,253,152],[339,4,491,157,424,151],[510,1,658,157,581,151],
 [6,168,163,312,91,307],[169,167,329,292,248,303],[334,173,492,312,419,307],[501,170,659,312,578,307],
 [4,340,150,487,80,482],[166,329,300,487,240,482],[331,345,509,485,409,479],[506,345,659,487,575,482],
 [4,503,148,651,85,646],[162,506,329,651,232,645],[327,526,503,648,408,642],[501,496,658,651,578,644]
]
let stride=0,velocity=0,combo=0,strike=null,queued=-1,footfalls=[],sparks=[]
function locomotion(x,y,dt){
 const delta=Math.hypot(p.x-x,p.y-y)
 velocity=delta/Math.max(.001,dt)
 const old=Math.floor(stride*2)
 stride+=delta/(velocity>126?91:65)
 if(old!==Math.floor(stride*2)){
  let side=old%2?1:-1
  footfalls.push({x:p.x+side*6*(p.y-y)/delta,y:p.y-side*4*(p.x-x)/delta,t:sim,theta:Math.atan2(p.y-y,p.x-x)})
 }
}
function beginStrike(type,victims,mult){
 const a=victims[0],period=[.46,.57,.65][type]
 if(sim-swing>.65)combo=0
 if(a)dir=a.x<p.x
 strike={type,victims,mult,period,start:sim,left:dir,angle:Math.atan2(a.y-p.y,a.x-p.x),spin:type===2||(!type&&combo++%2===1),resolved:false}
 swing=sim+period;cd=swing+.035
}
function processHits(){
 if(!strike)return
 let s=strike,t=(sim-s.start)/s.period
 if(!s.resolved&&t>=.43){
  s.resolved=true
  for(const a of s.victims)if(!a.dead&&dist(a)<[96,135,172][s.type]){
   a.pushDir=Math.atan2(a.y-p.y,a.x-p.x)
   for(let j=0;j<10;j++){
    const angle=a.pushDir+(Math.random()-.5)*4.7,v=38+Math.random()*106
    sparks.push({x:a.x,y:a.y-22,vx:v*Math.cos(angle),vy:v*Math.sin(angle)-45,t:sim,col:s.type===2?'#aafcff':j%2?'#fffbd2':'#ffaf45'})
   }
   damage(a,s.mult)
  }
 }
 if(t>=1){
  strike=null
  if(queued!==-1){let i=queued;queued=-1;cast(i)}
 }
}
function drawWarrior(){
 let frame=15,scale=.48,dx=0,dy=Math.sin(sim*3)*.65
 if(strike){
  const t=clamp((sim-strike.start)/strike.period,0,1)
  frame=(strike.spin?12:8)+(t<.18?0:t<.43?1:t<.73?2:3)
  const reach=t<.3?-4*Math.sin(t/.3*Math.PI):16*Math.sin(Math.PI*Math.pow((t-.3)/.7,.74))
  dx=reach*Math.cos(strike.angle);dy=reach*Math.sin(strike.angle)*.65
 }else if(velocity>1){
  const phase=stride%1,run=velocity>126
  frame=(run?4:0)+Math.floor(phase*4)
  dy=-Math.abs(Math.sin(phase*Math.PI*2))*(run?2.3:1.6)
  scale=run?.5:.48
 }
 const [l,u,r,b,cx,cy]=poses[frame],ratio=motionSheet.naturalWidth/660
 c.save();c.translate(p.x+dx,p.y+dy);if(strike?strike.left:dir)c.scale(-1,1)
 c.drawImage(motionSheet,l*ratio,u*ratio,(r-l)*ratio,(b-u)*ratio,(l-cx)*scale,(u-cy)*scale,(r-l)*scale,(b-u)*scale)
 c.restore()
}
function drawTracks(){
 footfalls=footfalls.filter(f=>sim-f.t<1.6)
 for(let f of footfalls){
  c.save();c.translate(f.x,f.y);c.rotate(f.theta);c.globalAlpha=.30*(1-(sim-f.t)/1.6)
  ellipse(0,0,5,2.4,'#42362e');c.restore()
 }
}
function drawBlades(){
 if(strike){
  const s=strike,t=(sim-s.start)/s.period,phase=clamp((t-.25)/.54,0,1)
  if(phase>0&&phase<1){
   c.save();c.translate(p.x,p.y-25)
   const radius=[70,102,142][s.type],arc=s.type===2?Math.PI*2.35:2.55,sign=s.spin?-1:1,head=s.angle+sign*arc*(phase-.38)
   c.globalAlpha=Math.sin(phase*Math.PI)**.55
   const color=['#ffe9b0','#ff772a','#6fe5ff'][s.type]
   c.shadowColor=color;c.shadowBlur=9
   for(let j=0;j<14;j++){
    let a=head-sign*j*.11
    c.beginPath();c.ellipse(0,0,radius,radius*.7,0,a,a+.135);c.lineWidth=(14-j)*.55;c.strokeStyle=j<4?'#fffde0':color;c.stroke()
   }
   c.restore()
  }
 }
 sparks=sparks.filter(f=>sim-f.t<.32)
 for(let f of sparks){
  let t=sim-f.t,x=f.x+f.vx*t,y=f.y+f.vy*t+200*t*t
  c.save();c.globalAlpha=1-t/.32;c.strokeStyle=f.col;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x-f.vx*.052,y-f.vy*.052);c.stroke();c.restore()
 }
}
