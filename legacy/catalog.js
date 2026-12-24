const categories=['Przedmioty','Postacie i potwory','Bossowie','Tabele łupów','Wiki • przedmioty','Wiki • broń','Wiki • zbroje','Wiki • potwory','Wiki • mapy','Wiki • NPC','Wiki • umiejętności','Wiki • zadania']
const sections=[Object.values(DB.items),Object.values(DB.creatures),DB.bosses,DB.tables,...Object.values(DB.wiki)]
let cat=0,searchTerm='',page=0
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const normal=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l')

const iconUrl=id=>PNG_FILES[PNG_INDEX[id]]
function sprite(id){
 const src=iconUrl(id)
 return src?'<img class="icon" data-vnum="'+id+'" alt="" src="'+src+'">':'<small class="noIcon">#'+esc(id)+'</small>'
}
function gearIcon(a){
 if(iconUrl(a.id))return sprite(a.id)
 if(a.type==='ITEM_DS'&&stoneId(a.id)!=null)return artImage(stoneId(a.id))
 if(a.name==='Skrzynia Zwierzaka')return artImage(artId('inne',a.name))
 return sprite(a.id)
}
const groundIcons=new Map()
function paintDrop(id,x,y,w){
 if(!iconUrl(id)){label(x,y-8,'#'+id);return}
 let image=groundIcons.get(id)
 if(!image){image=img(iconUrl(id));groundIcons.set(id,image)}
 if(!image.naturalWidth)return
 const ratio=w/Math.max(image.naturalWidth,image.naturalHeight),iw=image.naturalWidth*ratio,ih=image.naturalHeight*ratio
 c.drawImage(image,x-iw/2,y-ih,iw,ih)
}
function catalogue(){
return '<div class=tools><select aria-label="Kategoria" onchange="cat=+this.value;page=0;searchTerm=\'\';$(\'term\').value=\'\';results()">'+categories.map((s,i)=>'<option value="'+i+'" '+(i===cat?'selected':'')+'>'+s+' ('+sections[i].length+')</option>').join('')+'</select><input id=term type=search autocomplete=off placeholder="Nazwa lub ID" oninput="searchTerm=this.value;page=0;results()"></div><div id=results></div>'
}
function results(){
const q=normal(searchTerm.trim()),data=sections[cat],list=q?data.filter(a=>[a.id,a.mobId,a.name,a.mobName,a.subtype].some(n=>normal(n).includes(q))||a.entries?.some(e=>normal(e.itemName).includes(q)||String(e.itemVnum).includes(q))):data
const count=16
let h=row('<b>'+list.length+' wyników</b> • '+(page+1)+' / '+Math.max(1,Math.ceil(list.length/count)),btn('◀','page--;results()',page===0)+btn('▶','page++;results()',list.length<=(page+1)*count))
if(cat>=galleryBase)h+=galleryRows(list.slice(page*count,(page+1)*count))
else for(let a of list.slice(page*count,(page+1)*count)){
const id=a.mobId??a.id,name=esc(a.name||a.mobName||'Bez nazwy')
let summary='<b>'+name+'</b>　<small>#'+esc(id)+'</small>',extra=''
if(cat===0){
summary=gearIcon(a)+' '+summary+'　<small>Poz. '+a.level+'</small>'
extra='<div class="inspection">'+gearIcon(a)+'</div>'+esc(a.subtype==='0'?a.type:a.subtype)+(a.play?' • '+bonuses[a.slot]+' +'+a.value:'')+'<br>Ulepszenie '+(a.refine?'#'+a.refine:'—')+' • Gniazda '+(a.sockets||0)
let source=DB.tables.filter(t=>t.entries.some(e=>e.itemVnum===id)).map(t=>t.mobName||'#'+t.mobId)
if(source.length)extra+='<p>Łup z • '+esc([...new Set(source)].join(', '))+'</p>'
}else if(cat===1||cat===2){
summary+='　<small>Poz. '+(a.level??'—')+'</small>'
extra='PŻ '+(a.hp??'—')+'　 Atak '+(a.damageMin??'—')+'–'+(a.damageMax??'—')+'　 Obrona '+(a.defense??'—')+'　 EXP '+(a.exp??'—')
let groups=DB.tables.filter(t=>t.mobId===Number(id));if(groups.length)extra+='<p>'+groups.map(dropText).join('<br>')+'</p>'
}else if(cat===3){summary+=' • '+a.entries.length+' poz.';extra=dropText(a)}
const pic=recordPicture(a)
if(pic!=null){summary=artImage(pic)+summary;extra=artImage(pic,'bigPic')+extra}
h+=extra?'<details><summary>'+summary+'</summary><div>'+extra+'</div></details>':row(summary)
}
$('results').innerHTML=h;mountArt();$('content').scrollTop=0
}
function dropText(t){return '<b>'+esc(t.type)+'</b><span class="dropList">'+t.entries.map(e=>'<span>'+(DB.items[e.itemVnum]?gearIcon(DB.items[e.itemVnum]):'')+' '+esc(e.itemName||'#'+e.itemVnum)+' × '+e.quantity+'</span>').join('')+'</span>'}
