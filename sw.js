// Cambiar la versión con cada publicación. El navegador activa la actualización
// después de cerrar las ventanas anteriores, sin interrumpir un sorteo.
const prefijo='rango3-edifican-'+self.registration.scope+'-';
const cacheActual=prefijo+'1.0.1';
const archivos=['./','index.html','styles.css','cadena.js','arte.js','sonido.js','app.js',
  'manifest.webmanifest','sw.js','icons/icon-192.png','icons/icon-512.png',
  'icons/maskable.png','icons/apple-touch-icon.png','fonts/inter.woff2','fonts/cinzel.woff2',
  'fonts/cormorant.woff2','fonts/cinzel.txt','fonts/cormorantgaramond.txt','fonts/inter.txt','pruebas.cjs'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheActual);
  await cache.addAll(archivos.map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefijo)&&key!==cacheActual)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheActual);
    return await cache.match(req,{ignoreSearch:true})||fetch(req);
  })());
});
