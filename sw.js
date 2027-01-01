const key='gooddays-1798831577250'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(
  ['./','./icon.png','./app.webmanifest'].map(path=>new Request(path,{cache:'reload'}))
)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
  await self.clients.claim()
  for(const old of await caches.keys())if(old.startsWith('gooddays-')&&old!==key)await caches.delete(old)
})())
self.onfetch=e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  const url=new URL(e.request.url)
  url.search=''
  if(e.request.mode==='navigate' && [self.registration.scope,self.registration.scope+'index.html'].includes(url.href)){
    e.respondWith((async()=>{
      const cache=await caches.open(key)
      const controller=new AbortController()
      const timer=setTimeout(()=>controller.abort(),3500)
      try{
        const fresh=await fetch(e.request,{cache:'no-store',signal:controller.signal})
        if(fresh.status===200 && !fresh.redirected && fresh.headers.get('content-type')?.includes('text/html')){
          await cache.put('./',fresh.clone()).catch(()=>{})
          return fresh
        }
      }catch{}finally{clearTimeout(timer)}
      return await cache.match('./')||Response.error()
    })())
  }else e.respondWith(caches.open(key).then(async c=>await c.match(e.request)||fetch(e.request)))
}