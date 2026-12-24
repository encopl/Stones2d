const key='stones-world-10'
const files=['index.html','world.js','motion.js','motion.webp','data.js','vnum.js','png0.js','png1.js','png2.js','png3.js','art-index.js','art.js','art0.bin','catalog.js','view.js','app.webmanifest','snow.webp','atlas.webp','icon.png','small.png']
const url=path=>new URL(path,self.registration.scope).href
async function download(cache,path){
 const response=await fetch(url(path==="index.html"?"./":path),{cache:'reload'})
 if(!response.ok||response.redirected||(!path.endsWith('.html')&&response.headers.get('content-type')?.includes('text/html')))throw Error(path)
 await cache.put(url(path),response)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 await Promise.all(files.map(f=>download(cache,f)))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(n=>(n.startsWith('stones-world-')||n==='zorza-1')&&n!==key)
 await self.clients.claim()
 if(previous.length){
  await Promise.all(previous.map(n=>caches.delete(n)))
 }
})()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const path=new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length)
 const file=req.mode==='navigate'&&(!path||path==='index.html')?'index.html':path
 if(!files.includes(file)&&file!=='art1.bin')return
 e.respondWith((async()=>{
  const cache=await caches.open(key)
  const hit=await cache.match(url(file))
  if(hit)return hit
  await download(cache,file)
  return cache.match(url(file))
 })())
})
