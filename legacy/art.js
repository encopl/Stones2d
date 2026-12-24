const artGroups=Object.keys(ART.refs),artNames=['Potwory','NPC','Mapy','Zwierzaki','Klasy','Umiejętności','Smocza Dusza','Inne']
const artKey=n=>normal(n).replace(/[^a-z0-9]/g,'')
const artLookup=Object.fromEntries(artGroups.map(g=>[g,new Map(ART.refs[g].map(([n,id])=>[artKey(n),id]))]))
const artId=(g,n)=>artLookup[g]?.get(artKey(n))
const parts=[],urls=[],pictures={},skillIds=['Ogniste Uderzenie','Wir Miecza'].map(n=>artId('umiejetnosci',n))
const stoneNames=['diamond','ruby','jade','sapphire','garnet','onyx'],stonesPL=['Diament','Rubin','Jadeit','Szafir','Granat','Onyks'],gradeNames=['Surowy','Szlifowany','Rzadki','Antyczny','Legendarny']
function stoneId(vnum){
 const n=parseInt(vnum),kind=Math.floor(n/10000)-11,grade=Math.floor(n/1000)%10
 if(kind>=0&&kind<6&&grade<5)return artId('smocza_dusza',stoneNames[kind]+'-'+grade)
}
const galleryBase=categories.length
artGroups.forEach((g,j)=>{
 categories.push('Galeria • '+artNames[j])
 sections.push(ART.refs[g].map(([n,image])=>{
  if(g==='smocza_dusza'){
   let [kind,k]=n.split('-'),i=stoneNames.indexOf(kind)
   return {name:gradeNames[k]+' Smoczy '+stonesPL[i],subtype:n,id:(11+i)*10000+1000*k,image}
  }
  return {name:n,image}
 }))
})
function requestPart(part){
 if(parts[part])return parts[part]
 const src='art'+part+'.bin'
 parts[part]=fetch(src).then(r=>{if(!r.ok)throw Error(src);return r.blob()}).then(b=>{if(b.size!==ART.sizes[part])throw Error(src);return b}).catch(e=>{parts[part]=null;throw e})
 return parts[part]
}
async function artURL(i){
 if(urls[i])return urls[i]
 const [part,start,length,format]=ART.idx[i],blob=await requestPart(part)
 return urls[i]??=URL.createObjectURL(blob.slice(start,start+length,'image/'+format))
}
function artImage(i,cls='thumb'){
 return i==null?'':'<img alt="" class="'+cls+'" data-art="'+i+'" '+(urls[i]?'src="'+urls[i]+'"':'')+'>'
}
function mountArt(){
 document.querySelectorAll('img[data-art]:not([src])').forEach(async el=>{
  try{el.src=await artURL(+el.dataset.art)}catch{el.alt='Brak grafiki'}
 })
}
function gallery(g){
 cat=galleryBase+artGroups.indexOf(g);page=0;searchTerm='';panel(9)
}
function galleryRows(list){
 return '<div class="artGrid '+(artGroups[cat-galleryBase]==='mapy'?'maps':'')+'">'+list.map(a=>btn(artImage(a.image,'tilePic')+'<span>'+esc(a.name)+(a.id?' • '+a.id:'')+'</span>','enlarge('+a.image+')')).join('')+'</div>'
}
function enlarge(i){
 let g=artGroups[cat-galleryBase],a=sections[cat].find(r=>r.image===i)
 if(!a)return
 $('results').innerHTML=btn('‹ Wróć do galerii','results()')+'<h3>'+esc(a.name)+'</h3>'+artImage(i,'bigPic')
 $('content').scrollTop=0;mountArt()
}
function recordPicture(a){
 const g={1:'potwory',2:'potwory',3:'potwory',7:'potwory',8:'mapy',9:'npc',10:'umiejetnosci'}[cat]
 if(!g)return
 let n=a.name||a.mobName
 return artId(g,n)??(g==='potwory'?artId('npc',n):undefined)
}
function mobImage(id){return artId('potwory',DB.creatures[id].name)}
function skillImage(i){return urls[skillIds[i]]?artImage(skillIds[i],'skillPic'):sprite(i?20:10)}
async function loadActors(){
 const actors=Object.fromEntries(Array.from({length:12},(_,i)=>[102+i,mobImage(102+i)]))
 actors.smith=artId('npc','Kowal');actors.guard=artId('npc','Strażnik Wioski')
 await Promise.all(Object.entries(actors).map(async ([k,i])=>{
  let el=new Image;el.src=await artURL(i);await el.decode();pictures[k]=el
 }))
 await Promise.all(skillIds.map(artURL))
 $('portrait').style.backgroundImage='url("'+await artURL(artId('klasy','Wojownik'))+'")'
}
