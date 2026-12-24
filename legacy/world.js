'use strict'
const $=id=>document.getElementById(id),win=$('win'),field=$('field'),c=field.getContext('2d'),img=f=>{let i=new Image;i.src=f;return i},snow=img('snow.webp'),atlas=img('atlas.webp'),motionSheet=img('motion.webp'),S=2200,key='stones-world-1'
const initial={x:1100,y:1100,lv:1,xp:0,h:400,m:130,base:[4,3,5,3],points:3,sp:1,skills:[1,1],p:[20,12],g:300,ore:0,eq:[10,11200,0,0,0,0,0,0],bag:[12200,13000,15000,16000,14000,17000,20],q:0,counts:[0,0,0,0,0,0,0,0],kills:0}
let p=structuredClone(initial)
try{p=JSON.parse(localStorage.getItem(key))||p}catch{}
const rnd=n=>Math.floor(Math.random()*n),dist=(a,b=p)=>Math.hypot(a.x-b.x,a.y-b.y),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),pick=a=>a[rnd(a.length)],save=()=>{try{localStorage.setItem(key,JSON.stringify(p))}catch{msg('Brak miejsca na zapis')}},msg=t=>$('log').textContent=t
let seed=87;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const value=i=>DB.items[p.eq[i]]?.value||0,life=()=>300+25*p.base[0]+30*(p.lv-1),mana=()=>100+10*p.base[1],power=()=>16+p.base[2]*4+value(0)+value(5)+p.lv*2,armor=()=>value(1)+value(2)+value(3)+value(4)+p.base[0],need=()=>Math.round(DB.curve[p.lv-1]/100)||Infinity,score=()=>power()*3+armor()*2+life()/10+value(6)+value(7)
const tasks=[['Ślady na śniegu','Pokonaj trzy wilki w pobliżu skrzyżowania.',3],['Żyła miedzi','Wydobądź dwie rudy z pomarańczowych złóż.',2],['W kuźni','Ulepsz sprzęt u kowala na zachód od skrzyżowania.',1],['Rozryta droga','Upoluj pięć dzików na wschodzie.',5],['Warta','Odwiedź strażnika przy zachodniej kuźni.',1],['Górski szlak','Pokonaj cztery niedźwiedzie na północy.',4],['Pan przełęczy','Pokonaj niedźwiedzia poziomu 21 na północnym wschodzie.',1],['Patrol doliny','Pokonaj dziesięciu dowolnych wrogów.',10]]
const track=i=>{if(p.q===i)p.counts[i]++},done=()=>p.counts[p.q]>=tasks[p.q][2]
const mobs=[],objects=[],loot=[],fx=[],smith={x:845,y:1075,t:5,w:53,name:'Kowal'},guard={x:720,y:1150,t:5,w:56,name:'Strażnik'},house={x:738,y:1042,t:3,w:191}
objects.push(house,smith,guard)
for(let i=0;i<270;i++){let x=rand()*S,y=rand()*S;if(Math.abs(x-1100)<85||Math.abs(y-1100)<77||dist({x,y},house)<200||dist({x,y},p)<145)continue
let t=rand()<.52?0:rand()<.54?1:2;objects.push({x,y,t,w:t==2?38+rand()*53:79+rand()*94,flip:rand()<.5})}
objects.push({x:929,y:1016,t:0,w:141},{x:1350,y:1244,t:1,w:136},{x:1230,y:967,t:0,w:107})
for(let [x,y] of [[985,1160],[1270,1136],[690,910],[900,1300],[1590,1240],[450,405],[1270,630],[1630,805],[1125,1670]])objects.push({x,y,ore:true,w:48,name:'Ruda miedzi'})
const names=['Wilk','Wilk alfa','Wilk polarny','Wilk śnieżny','Wilk mglisty','Przywódca stada','Dzik','Rudy dzik','Niedźwiedź','Grizzly','Czarny niedźwiedź','Władca przełęczy']
function spawn(id,x,y){let a=DB.creatures[id],t=id<108?6:id<110?7:8;mobs.push({id,x,y,sx:x,sy:y,t,w:(t==6?56:t==7?66:81)+(id==113?34:0),name:names[id-102],a,h:a.hp,cd:0,angle:rand()*7})}
spawn(102,1215,1080);spawn(103,1260,1192);spawn(102,1040,996);spawn(108,1408,1098);spawn(113,1880,263)
for(let i=0;i<89;i++){let x=80+rand()*2040,y=80+rand()*2040;if(dist({x,y},initial)<245||dist({x,y},house)<244)continue;spawn(y<700?110+Math.floor(rand()*3):x>1400?108+Math.floor(rand()*2):y>1520?104+Math.floor(rand()*4):102+Math.floor(rand()*3),x,y)}
let W,H,z,cam={},target=null,goal=null,axis=[0,0],held=false,auto=false,cd=0,spells=[0,0],sim=0,keys={},swing=0,style=0,move=false,dir=false,lastHit=-20,selected=null,selPage=0,offline='Trwa przygotowanie plików…'
function resize(){fitScreen();z=cameraZoom*Math.max(innerWidth/950,innerHeight/455);W=innerWidth/z;H=innerHeight/z;let d=Math.min(2,devicePixelRatio);field.width=innerWidth*d;field.height=innerHeight*d;c.setTransform(d*z,0,0,d*z,0,0)}
resize();window.onresize=resize
function stick(e){let r=$('joy').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,f=Math.max(r.width*.32,Math.hypot(dx,dy));axis=[dx/f,dy/f];$('knob').style.transform='translate('+axis[0]*$('joy').offsetWidth*.29+'px,'+axis[1]*$('joy').offsetWidth*.29+'px)';goal=null;auto=false}
$('joy').onpointerdown=e=>{$('joy').setPointerCapture(e.pointerId);stick(e)}
$('joy').onpointermove=e=>{if($('joy').hasPointerCapture(e.pointerId))stick(e)}
$('joy').onlostpointercapture=()=>{axis=[0,0];$('knob').style.transform=''}
$('fight').onpointerdown=e=>{$('fight').setPointerCapture(e.pointerId);held=true;attack()}
$('fight').onlostpointercapture=()=>held=false
onkeydown=e=>{if(!win.open){keys[e.code]=1;if(e.code==='Space'){held=true;attack()}if(e.code==='KeyE')interact()}}
onkeyup=e=>{keys[e.code]=0;if(e.code==='Space')held=false}
function stop(){keys={};held=false;axis=[0,0]}
onblur=stop
const alive=o=>!o.dead,near=(arr,ref=p)=>arr.filter(alive).sort((a,b)=>dist(a,ref)-dist(b,ref))[0],usable=()=>[...loot,...objects.filter(o=>o.name)]
field.onpointerdown=e=>{
if(!e.isPrimary)return;auto=false;let r=field.getBoundingClientRect(),a={x:(e.clientX-r.left)*W/r.width+cam.x,y:(e.clientY-r.top)*H/r.height+cam.y}
let o=near([...usable(),...mobs].map(v=>({x:v.x,y:v.y-v.w*.33,v,dead:v.dead})),a)
target=null;goal=a
if(o&&dist(a,o)<Math.max(31,o.v.w*.52)){goal=o.v;if(goal.id)target=goal}
else if(dist(a,house)<100)goal=smith
}
function go(o,speed,dt,a){let d=dist(o,a);if(!d)return;let f=Math.min(1,speed*dt/d);o.x=clamp(o.x+(a.x-o.x)*f,18,S-18);o.y=clamp(o.y+(a.y-o.y)*f,18,S-18)}
// Decyzja Enco z 23.12.2026: bez automatycznego polowania, także w poprzedniej grze.
function toggle(){auto=false}
function float(o,t,color='#fff0b0'){fx.push({x:o.x,y:o.y-50,t,color,end:sim+.85})}
function gain(n){if(p.lv>=120)return;p.xp+=n;while(p.xp>=need()){p.xp-=need();p.lv++;p.points+=3;p.sp++;p.h=life();p.m=mana();float(p,'Poziom '+p.lv,'#fff479')}}
function damage(o,mul){
let crit=Math.random()<Math.min(.6,(p.base[3]+value(6))/100),v=Math.max(2,Math.round((power()+rnd(9)-o.a.defense)*mul*(crit?2:1)))
o.h-=v;o.angry=true;o.flash=sim+.14;float(o,(crit?'✦ ':'')+v)
if(o.h>0)return
o.dead=sim+(o.id===113?60:14);o.angry=false;p.kills++;track(o.t===6?0:o.t===7?3:5);if(o.id===113)track(6);track(7)
let gold=o.a.goldMin+rnd(o.a.goldMax-o.a.goldMin+1);p.g+=gold;gain(o.a.exp)
let pool=DB.drops[o.id]||[],id=pool.length&&Math.random()<.54?pick(pool):pick([10,11200,12200,13000,15000,16000,14000,17000])+rnd(3)
if(p.kills===1||Math.random()<.46||o.id===113)loot.push({x:o.x,y:o.y,item:id,w:35,name:itemName(id),end:sim+150})
msg('+'+o.a.exp+' EXP   ·   +'+gold+' złota   ·   '+o.name)
if(target===o)target=null;if(goal===o)goal=null;save()
}
function attack(){
if(cd>sim||win.open||strike)return
if(!target||target.dead||dist(target)>85&&goal!==target)target=near(mobs)
if(!target)return
if(dist(target)>78){goal=target;return}
beginStrike(0,[target],1)
}
function cast(i){
if(spells[i]>sim)return;if(strike){queued=i;return}
let cost=i?34:20;if(p.m<cost)return msg('Brakuje many • użyj niebieskiej mikstury')
let list=mobs.filter(o=>alive(o)&&dist(o)<(i?146:115))
if(!list.length)return msg('Podejdź bliżej przeciwnika')
p.m-=cost;spells[i]=sim+(i?9:5);
if(!i){target=list.includes(target)?target:near(list);dir=target.x<p.x;beginStrike(1,[target],2.4+.45*p.skills[i])}
else beginStrike(2,list,1.55+.33*p.skills[i])
save()
}
function drink(i){let k=i?'m':'h',max=i?mana():life();if(p[k]>=max)return msg('Pasek jest pełny');if(!p.p[i])return msg('Kup mikstury u kowala');p.p[i]--;p[k]=Math.min(max,p[k]+Math.ceil(max*.55));save()}
function interact(o=near(usable())){
if(!o||dist(o)>78)return msg('Podejdź do łupu, rudy lub mieszkańca')
goal=null
if(o.item){if(p.bag.length>=48)return msg('Pełny plecak • sprzedaj przedmioty');p.bag.push(o.item);loot.splice(loot.indexOf(o),1);msg('Podniesiono • '+o.name)}
else if(o.ore){p.ore++;track(1);o.dead=sim+24;msg('Wydobyto rudę miedzi • '+p.ore);float(o,'+1 rudy')}
else if(o===smith)panel(6)
else{track(4);panel(3)}save()
}
function step(dt){
sim+=dt;processHits();let prevX=p.x,prevY=p.y;let x=axis[0]+(keys.KeyD||0)-(keys.KeyA||0),y=axis[1]+(keys.KeyS||0)-(keys.KeyW||0)
move=false
if(Math.hypot(x,y)>.09){goal=null;auto=false;let f=Math.hypot(x,y);go(p,187*Math.min(1,f),dt,{x:p.x+x/f*100,y:p.y+y/f*100});move=true;if(Math.abs(x)>.05)dir=x<0}
else{
if(auto){let drop=near(loot);if(drop&&dist(drop)<95&&p.bag.length<48)goal=drop;else{if(!target||target.dead)target=near(mobs);goal=target}if(p.h<life()*.35&&p.p[0])drink(0)}
if(goal?.dead)goal=null
if(goal){let d=dist(goal);if(d>(goal.id?62:goal.name?44:4)){dir=goal.x<p.x;go(p,187,dt,goal);move=true}else{let a=goal;goal=null;if(a.id){target=a;attack()}else if(a.name)interact(a)}}
}
locomotion(prevX,prevY,dt);if(held||auto&&!goal)attack()
for(let o of mobs){
if(o.dead){if(sim>o.dead){o.dead=0;o.h=o.a.hp;o.x=o.sx;o.y=o.sy}continue}
let d=dist(o)
if(d<43||o.id==113&&d<160)o.angry=true
if(d>345)o.angry=false
o.moving=false
if(o.angry){
o.flip=p.x>o.x
if(d>46){go(o,74,dt,p);o.moving=true}
else if(sim>o.cd){o.cd=sim+1.35;o.lunge=sim+.31;lastHit=sim;let v=Math.max(3,o.a.damageMin+rnd(o.a.damageMax-o.a.damageMin+1)-armor());p.h-=v;float(p,'−'+v,'#ff746c')
if(p.h<=0){strike=null;queued=-1;p.x=800;p.y=1120;p.h=life();p.m=mana();auto=held=false;goal=target=null;mobs.forEach(a=>a.angry=false);msg('Powrót do kuźni po porażce');save();break}}
}else{let a={x:o.sx+36*Math.sin(sim*.37+o.angle),y:o.sy+26*Math.cos(sim*.4+o.angle)};if(dist(o,a)>7){o.flip=a.x>o.x;go(o,17,dt,a);o.moving=true}}
}
for(let o of objects)if(o.dead<sim)o.dead=0
for(let o of loot.slice())if(sim>o.end){if(goal===o)goal=null;loot.splice(loot.indexOf(o),1)}
if(sim-lastHit>6)p.h=Math.min(life(),p.h+dt*6)
p.m=Math.min(mana(),p.m+dt*(3+value(7)))
}
const rects=[[10,0,130,140],[145,0,139,142],[291,19,136,116],[0,145,145,141],[149,149,152,137],[310,143,110,142],[7,306,133,111],[144,307,133,111],[284,289,145,139]].map(r=>r.map(n=>Math.round(n*1200/430)))
function label(x,y,t,col='#ffe9ad',size=13){
c.font='bold '+size+'px Arial';c.textAlign='center';c.lineJoin='round';c.lineWidth=3.3;c.strokeStyle='#15120e';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)
}
function ellipse(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=color;c.fill()}
function draw(o){
let {x,y,w,t}=o,r=rects[t],h=r?w*r[3]/r[2]:w
const pic=pictures[o.id]||(o===smith?pictures.smith:o===guard?pictures.guard:null)
if(pic){if(o===smith)w=81;if(o===guard)w=39;h=w*pic.naturalHeight/pic.naturalWidth}
ellipse(x,y-3,w*.42,w*.126,'#25314e44')
if(o===target){c.strokeStyle='#ffd151';c.lineWidth=2;ellipse(x,y-4,w*.56,13,'#ffb03a33');c.stroke()}
if(t===4){drawWarrior()}else if(o.item||o.ore){
paintDrop(o.ore?50604:o.item,x,y,w)
}else{
c.save();c.translate(x,y)
if(pic&&o.id?!o.flip:o.flip)c.scale(-1,1)
if(o.moving){let phase=(sim*(o.angry?18:8)+o.angle);c.translate(0,-2.5*Math.abs(Math.sin(phase)));c.rotate(.027*Math.sin(phase))}
if(o.lunge>sim){const f=Math.sin(Math.PI*(o.lunge-sim)/.31);c.translate(13*f,-4*f);c.rotate(f*.1)}
if(o.flash>sim)c.translate(-7*Math.sin((o.flash-sim)*Math.PI/.14),-2)
if(o.flash>sim)c.globalAlpha=.55

if(t<3&&dist(o)<w*.6&&o.y>p.y)c.globalAlpha=.37
if(pic)c.drawImage(pic,-w/2,-h,w,h);else c.drawImage(atlas,...r,-w/2,-h,w,h);c.restore()
}
if(o.id){
if(o.h<o.a.hp||o===target||dist(o)<170){label(x,y-h-8,o.name+' · '+o.a.level,o.angry?'#ffabab':'#fff4d7',11);c.fillStyle='#280e08';c.fillRect(x-21,y-h-4,42,4);c.fillStyle='#e44732';c.fillRect(x-20,y-h-3,40*o.h/o.a.hp,2)}
}else if(o.name)label(x,y-h-4,o.name,o.item?'#ffe272':o.ore?'#ffc18a':t===4?'#ffe98e':'#afffe0',t===4?13:12)
}
function map(el,full=false){
let b=el.getContext('2d'),n=el.width,m=full?S:880,d=n/m,ox=full?0:p.x-m/2,oy=full?0:p.y-m/2
b.fillStyle='#3d4143';b.fillRect(0,0,n,n);b.drawImage(snow,-ox*d,-oy*d,S*d,S*d)
function dot(o,col,r){b.fillStyle=col;b.strokeStyle='#181512';b.lineWidth=1.5;b.beginPath();b.arc((o.x-ox)*d,(o.y-oy)*d,r,0,7);b.fill();b.stroke()}
for(let o of objects)if(alive(o))dot(o,o.name?o.ore?'#f7b347':'#2cec9c':'#54645688',o.name?5:1.6)
for(let o of mobs)if(alive(o))dot(o,o.id===113?'#9e19ee':'#d33929',o.id===113?8:3)
dot(p,'#fffa70',8)
if(goal)dot(goal,'white',5)
}
function render(){
cam.x=clamp(p.x-W/2,0,S-W);cam.y=clamp(p.y-H/2,0,S-H)
c.save();c.translate(-cam.x,-cam.y);c.drawImage(snow,0,0,S,S)
if(goal&&!goal.name){ellipse(goal.x,goal.y,16,8,'#e7b33477');c.strokeStyle='#fff3c8';c.lineWidth=2;c.stroke()}
let hero={x:p.x,y:p.y,t:4,w:74,flip:dir,moving:move,name:'Lv. '+p.lv+'  KongStrong'}
let list=[...objects,...loot,...mobs,hero].filter(o=>alive(o)&&o.x>cam.x-170&&o.x<cam.x+W+170&&o.y>cam.y-30&&o.y<cam.y+H+200).sort((a,b)=>a.y-b.y)
drawTracks();list.forEach(draw)
drawBlades()
while(fx.length&&fx[0].end<sim)fx.shift()
fx.forEach(o=>label(o.x,o.y-(o.end-sim)*-58-53,o.t,o.color,19))
c.restore()
for(let i=1;i<75;i++)ellipse((i*137+sim*7)%W,(i*61+sim*(10+i%22))%H,i%3*.55+.45,i%3*.55+.45,'#ffffffe0')
}
const bar=(v,m)=>'<i style="width:'+100*v/m+'%"></i><span>'+Math.ceil(v)+' / '+m+'</span>'
function put(id,v){let a=$(id);if(a._val!==v){a._val=v;a.innerHTML=v}}
function hud(){
put('lvl',p.lv);put('gs','GS '+Math.round(score()));put('hp',bar(Math.ceil(p.h),life()));put('mp',bar(Math.ceil(p.m),mana()))
$('xp').firstChild.style.width=100*p.xp/need()+'%'
put('quest','<b>Misja　'+(done()?'Odbierz':p.counts[p.q]+' / '+tasks[p.q][2])+'</b><br>'+tasks[p.q][0]+'　›')
$('target').hidden=!target;if(target)put('target',artImage(mobImage(target.id))+'Poz. '+target.a.level+'　'+target.name+'<div class=bar>'+bar(target.h,target.a.hp)+'</div>')
put('place',p.y<700?'Biały Szczyt':p.x>1400?'Dębowy Jar':p.x<940?'Osada':'Dolina Szronu')
if(!$('fight').firstChild){put('fight','<div class=blades>'+sprite(10)+sprite(10)+'</div>');put('bag',sprite(30093))}
;['fire','wind','red','blue'].forEach((id,i)=>{let n=i<2?Math.ceil(spells[i]-sim):p.p[i-2];put(id,(i<2?skillImage(i):sprite(i===2?27003:27006))+'<span>'+(i<2?n>0?n+'s':'':n)+'</span>')})

let o=near(usable());put('action',!o||dist(o)>78?'Zbierz':o.ore?'Kop':o.item?'Podnieś':'Rozmowa')
map($('radar'))
}
let last=0,hudAt=-1
function frame(t){let dt=Math.min(.06,(t-last)/1000);last=t
if(!win.open&&!document.hidden&&innerWidth>innerHeight){step(dt);render();if(sim>hudAt){hudAt=sim+.1;hud()}}
requestAnimationFrame(frame)}
const slots=['Miecz','Zbroja','Hełm','Tarcza','Buty','Naszyjnik','Bransoleta','Kolczyki'],bonuses=['Atak','Obrona','Obrona','Obrona','Obrona','Atak','Krytyk %','Regeneracja PE'],titles=['Stones Chronicles','Postać','Umiejętności','Misje','Ekwipunek','Mapa','Kowal','Zapis i pomoc','Bestiariusz','Baza danych','Handlarz']
const itemName=n=>esc(DB.items[n].name||slots[DB.items[n].slot])
const btn=(t,f,d=false,cl='')=>'<button class="'+cl+'" '+(d?'disabled':'')+' onclick="'+f+'">'+t+'</button>',row=(a,b='')=>'<div class=row><div class=g>'+a+'</div>'+b+'</div>',tab=i=>'<div class=tabs>'+[1,2,3,4].map(a=>btn(titles[a],'panel('+a+')',false,i===a?'on':'')).join('')+'</div>'
function panel(i){
stop();save();let h=i>0&&i<5?tab(i):''
$('title').textContent=titles[i]+(i===0?' • v0.5':'');$('cash').innerHTML=sprite(1)+p.g.toLocaleString('pl')
if(i===0)h='<div class=tiles>'+[1,2,3,4,5,6,7,8].map((a,j)=>btn(sprite([12200,50300,50307,30093,27988,50604,22000,10][j])+titles[a],'panel('+a+')')).join('')+'</div>'+row('Dolina Szronu • Poz. '+p.lv+' • Pokonano '+p.kills,btn('Galeria',"gallery('potwory')")+btn('Baza danych','panel(9)')+btn('Powrót do osady','home()'))+'<small id=status>'+offline+'</small>'
if(i===1)h+='<div class=cols><div>'+artImage(artId('klasy','Wojownik'),'face')+'<h2>KongStrong</h2>Wojownik • Poz. '+p.lv+'<p>EXP　'+p.xp+' / '+need()+'</p><div class=bar>'+bar(Math.ceil(p.h),life())+'</div><div class="bar blue">'+bar(Math.ceil(p.m),mana())+'</div><p>Siła sprzętu i postaci <em>'+Math.round(score())+'</em></p>'+row('Atak　'+power()+'　 Obrona　'+armor())+'</div><div><b>Punkty statusu　'+p.points+'</b>'+['VIT　Życie','INT　Mana','STR　Siła','DEX　Krytyk'].map((a,j)=>row(a+'　<b>'+p.base[j]+'</b>',btn(' ＋ ','train('+j+')',!p.points))).join('')+'</div></div>'
if(i===2)h+='<h3>Punkty umiejętności　'+p.sp+'</h3>'+['Żar ostrza • 20 PE • 5 s','Wir lodu • 34 PE • 9 s'].map((t,j)=>row(skillImage(j)+' '+t+'　<b>Poz. '+p.skills[j]+'</b><br><small>'+(j?'Obrażenia obszarowe':'Cios w jeden cel')+' • '+Math.round(100*(j?1.55+p.skills[j]*.33:2.4+p.skills[j]*.45))+'% ataku</small>',btn('Rozwiń','learn('+j+')',!p.sp))).join('')+'<p>Umiejętności aktywujesz przyciskami nad mieczami. Każdy awans daje punkt umiejętności i trzy punkty statusu.</p>'
if(i===3)h+='<h3>'+tasks[p.q][0]+'　'+p.counts[p.q]+' / '+tasks[p.q][2]+'</h3><p>'+tasks[p.q][1]+'</p>'+row('Nagroda　<b>'+(150*(p.q+1))+' EXP • 200 złota • 3 mikstury życia</b>',btn('Odbierz','claim()',!done()))+'<p>Ukończone misje • '+p.q+'</p>'+tasks.slice(0,p.q).map(t=>'<small>✓ '+t[0]+'</small>　').join('')
if(i===4){
let cell=(n,j,e)=>btn(n?gearIcon(DB.items[n])+'<strong class=sr>'+itemName(n)+'</strong><span>'+esc(DB.items[n].name.match(/\+\d+$/)?.[0]||'')+'</span>':e?slots[j]:'','selectItem('+j+','+e+')',!n,'slot '+(selected?.j===j&&selected.e===e?'on':''))
h+='<div class=cols><div><h3>Założone • GS '+Math.round(score())+'</h3><div class=grid>'+p.eq.map((n,j)=>cell(n,j,true)).join('')+'</div><p>Ruda × '+p.ore+'　 Mikstury '+p.p.join(' / ')+'</p>'+btn('Kowal','panel(6)')+'</div><div><div style="display:flex;align-items:center;gap:6rem;margin-bottom:4rem"><b class=g>Plecak '+p.bag.length+'/48</b>'+[0,1].map(j=>btn(j?' II ':' I ','selPage='+j+';panel(4)',false,j===selPage?'on':'')).join('')+'</div><div class="grid bag">'+Array.from({length:24},(_,j)=>cell(p.bag[j+selPage*24],j+selPage*24,false)).join('')+'</div></div></div>'
let n=chosen()
if(n){let a=DB.items[n];h+=row('<div class=inspection>'+gearIcon(a)+'</div><b>'+itemName(n)+'</b> • VNUM '+n+' • Poz. '+a.level+'<br>'+bonuses[a.slot]+' +'+a.value+' (teraz '+value(a.slot)+')',btn(selected.e?'Zdejmij':'Załóż','equip()',selected.e?p.bag.length>=48:p.lv<a.level)+(selected.e?'':btn('Sprzedaj '+price(n),'sell()')))}
else h+='<small>Dotknij sprzętu, by porównać statystyki.</small>'
}
if(i===5)h+='<div class=cols><canvas width=560 height=560 id=world style="width:100%;height:auto"></canvas><div><h3>Dolina Szronu</h3>'+btn('Atlas map',"gallery('mapy')")+'<p>🟡 Ty　🔴 Wrogowie　🟢 Osada<br>🟠 Ruda　🟣 Władca przełęczy</p><p>Wybierz punkt na mapie, aby do niego podejść.</p>'+row('Zachód',btn('Do kowala','walk(smith)'))+row('Północ',btn('Na szczyt','walk({x:1180,y:500})'))+'</div></div>'
if(i===6){
if(dist(smith)>80)h+='<h3>Kuźnia na zachód od skrzyżowania</h3><p>Podejdź do kowala, by ulepszać przedmioty i kupować mikstury.</p>'+btn('Idź do kowala','walk(smith)')
else h+=row(artImage(artId('npc','Kowal'))+sprite(50604)+' Ruda miedzi × '+p.ore,btn('Handlarz','panel(10)')+btn(sprite(27003)+' Życie • 35','buy(0)',p.g<35)+btn(sprite(27006)+' Mana • 35','buy(1)',p.g<35))+p.eq.map((n,j)=>n?row(gearIcon(DB.items[n])+itemName(n),btn(!nextGear(n)?'Maks.':'Ulepsz • '+cost(n)+' zł + 1 rudy','forge('+j+')',!p.ore||p.g<cost(n)||!nextGear(n))):'').join('')
}
if(i===7)h+=btn('Sprawdź aktualizację','refreshGame()')+'　<b id=status>'+offline+'</b><p>Poruszaj się lewym kciukiem lub dotknij celu. Przytrzymaj miecze, aby powtarzać atak. Dotknij łupu, rudy lub mieszkańca, by podejść i wejść w interakcję. Na komputerze działają też WASD, spacja i E.</p><p>Auto działa w otwartej grze. Menu zatrzymuje czas. Zapis 2D jest lokalny i niezależny od wersji idle.</p>'+btn('Eksportuj zapis','backup()')+' '+btn('Wczytaj zapis',"$('file').click()")+'<input id=file type=file hidden onchange="restore(this)"><p><small>Stones Chronicles 2D • Dolina Szronu • wersja 0.5</small></p>'
if(i===9)h=catalogue()
if(i===10)h=shop()
if(i===8)h+=btn('Pełna baza','panel(9)')+names.map((n,j)=>{let a=DB.creatures[102+j];return row(artImage(mobImage(102+j))+'<b>'+n+' • Poz. '+a.level+'</b>','PŻ '+a.hp+'　 Atak '+a.damageMin+'–'+a.damageMax+'　 EXP '+a.exp)}).join('')
let box=$('content'),y=box.scrollTop;box.innerHTML=h;mountArt();box.scrollTop=i===6||i===10?y:0;if(!win.open)win.showModal();if(i===9){$('term').value=searchTerm;results()}
if(i===5){let el=$('world');map(el,true);el.onclick=e=>{let r=el.getBoundingClientRect();walk({x:S*(e.clientX-r.left)/r.width,y:S*(e.clientY-r.top)/r.height})}}
}
function walk(a){auto=false;goal=a;target=null;win.close()}
function home(){strike=null;queued=-1;walk(null);p.x=810;p.y=1120;save()}
function train(i){if(p.points){p.base[i]++;p.points--;panel(1)}}
function learn(i){if(p.sp){p.skills[i]++;p.sp--;panel(2)}}
function claim(){if(!done())return;gain(150*(p.q+1));p.g+=200;p.p[0]+=3;if(p.q<7)p.q++;else p.counts[7]=0;panel(3)}
function selectItem(j,e){selected={j,e};panel(4);$('content').scrollTop=999}
function chosen(){return selected&&(selected.e?p.eq:p.bag)[selected.j]}
function equip(){let n=chosen(),slot=DB.items[n].slot,old=p.eq[slot]
if(selected.e){p.eq[slot]=0;p.bag.push(n)}else{p.eq[slot]=n;p.bag.splice(selected.j,1,...(old?[old]:[]))}
selected=null;panel(4)}
const price=n=>25+10*(n%10),cost=n=>50*(n%10+1)
function sell(){p.g+=price(chosen());p.bag.splice(selected.j,1);selected=null;panel(4)}
function buy(i){if(p.g>=35){p.g-=35;p.p[i]++;panel(6)}}
function nextGear(n){let a=DB.items[n],b=DB.items[a?.refine];return n%10<9&&b?.play&&b.slot===a.slot&&b.level<=p.lv?b.id:0}
function forge(j){let n=p.eq[j];if(nextGear(n)&&p.ore&&p.g>=cost(n)){p.g-=cost(n);p.ore--;p.eq[j]=nextGear(n);track(2);panel(6)}}
function backup(){let a=document.createElement('a');a.download='KongStrong-2D.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function restore(el){try{
let a=JSON.parse(await el.files[0].text()),num=n=>Number.isFinite(n)&&n>=0&&n<1e10
for(let [k,v] of Object.entries(initial)){let n=a[k];if(Array.isArray(v)){if(!Array.isArray(n)||!n.every(x=>num(x)&&Number.isInteger(x))||(k==='bag'?n.length>48:n.length!==v.length))throw Error()}else if(!num(n))throw Error()}
if(!a.bag.every(n=>DB.items[n]?.play)||!a.eq.every((n,i)=>n===0||DB.items[n]?.play&&DB.items[n].slot===i)||!Number.isInteger(a.q)||a.q>7||!Number.isInteger(a.lv)||a.lv<1||a.lv>120||a.x>S||a.y>S)throw Error()
if(confirm('Zastąpić bieżący zapis 2D?')){p=a;save();location.reload()}
}catch{alert('Nieprawidłowy zapis 2D')}}
setInterval(save,3000);onpagehide=save;document.onvisibilitychange=()=>{stop();save()}
function statusOffline(t){offline=t;if($('status'))$('status').textContent=t}
async function install(){
 try{
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  await navigator.serviceWorker.ready
  const cache=await caches.open('stones-world-10')
  if(!(await cache.match('./world.js')))throw Error()
  statusOffline('Gra gotowa offline • pobieranie galerii…')
  if(!(await cache.match('./art1.bin'))){
   const res=await fetch('./art1.bin')
   if(!res.ok)throw Error()
   const data=await res.blob()
   if(data.size!==ART.sizes[1])throw Error()
   await cache.put('./art1.bin',new Response(data))
  }
  if((await cache.keys()).length<21)throw Error()
  statusOffline('✓ Pliki gry zapisane offline • v0.5')
 }catch{statusOffline('Nie potwierdzono pełnego zapisu offline. Sprawdź połączenie.')}
}
async function refreshGame(){
 save()
 try{
  const reg=await navigator.serviceWorker.getRegistration()
  if(reg){await reg.update();if(reg.installing){statusOffline('Trwa aktualizacja…');return}}
  location.reload()
 }catch{alert('Nie udało się sprawdzić aktualizacji. Zapis pozostał na urządzeniu.')}
}
install()
loadActors().catch(()=>msg('Nie wczytano dodatkowych portretów.'))
Promise.all([atlas,snow,motionSheet].map(a=>a.decode())).then(()=>{hud();requestAnimationFrame(frame)}).catch(()=>msg('Nie udało się wczytać grafiki. Odśwież grę.'))
const stock=Object.values(DB.items).filter(a=>a.play&&a.id%10===0).sort((a,b)=>a.level-b.level||a.id-b.id)
function shopPrice(a){return 180+30*a.level+4*a.value}
function shop(){return row('Sprzęt wojownika • '+p.bag.length+'/48',btn('Wróć do kowala','panel(6)'))+stock.map(a=>row(gearIcon(a)+' '+itemName(a.id)+'　 <small>Poz. '+a.level+' • '+bonuses[a.slot]+' +'+a.value+'</small>',btn('Kup • '+shopPrice(a),'purchase('+a.id+')',p.lv<a.level||p.g<shopPrice(a)||p.bag.length>=48))).join('')}
function purchase(n){
 const a=stock.find(x=>x.id===n)
 if(!a||dist(smith)>80||p.g<shopPrice(a)||p.lv<a.level||p.bag.length>=48)return
 p.g-=shopPrice(a);p.bag.push(n);selPage=Math.floor((p.bag.length-1)/24);panel(10)
}
if(typeof navigator!=='undefined'&&navigator.serviceWorker){
 const currentController=navigator.serviceWorker.controller
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(currentController){
   save()
   statusOffline('Aktualizacja pobrana • otwórz grę ponownie')
   msg('Aktualizacja pobrana • otwórz grę ponownie')
  }
 })
}
