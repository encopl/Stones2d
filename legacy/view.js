// Keep a full-size logical playfield even when Safari magnifies the visual viewport.
let cameraZoom=1
const viewport=window.visualViewport
function fitScreen(){
 const w=innerWidth,h=innerHeight
 if(!w||!h)return
 const ratio=viewport&&viewport.scale>1.01?Math.min(viewport.width/w,viewport.height/h):1
 const dx=ratio<1?viewport.offsetLeft+(viewport.width-w*ratio)/2:0
 const dy=ratio<1?viewport.offsetTop+(viewport.height-h*ratio)/2:0
 document.body.style.transform=ratio<1?'translate('+dx+'px,'+dy+'px) scale('+ratio+')':'none'
 // Modal dialogs live in the browser's top layer, outside the body transform.
 document.getElementById('win').style.transform=ratio<1?'translate('+(dx-w*(1-ratio)/2)+'px,'+(dy-h*(1-ratio)/2)+'px) scale('+ratio+')':'none'
}
function zoomTo(value){
 cameraZoom=Math.max(.7,Math.min(1.3,Math.round(value*10)/10))
 document.getElementById('reset').textContent=Math.round(cameraZoom*100)+'%'
 fitScreen();resize()
}
for(const t of ['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault(),{passive:false})
document.addEventListener('touchmove',e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false})
document.addEventListener('dblclick',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()})
document.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false})
for(const t of ['resize','scroll'])viewport?.addEventListener(t,fitScreen)
window.addEventListener('pageshow',fitScreen)
window.addEventListener('orientationchange',()=>{setTimeout(()=>zoomTo(1),300)})
fitScreen()
