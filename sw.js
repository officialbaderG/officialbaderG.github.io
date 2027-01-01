const V="vault_v104",SM="vault_smart_v1";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:"reload"})).then(r=>{if(!r.ok)throw new Error(f);return c.put(f,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>(/^vault_v/.test(x)&&x!==V)||(/^vault_smart_/.test(x)&&x!==SM)).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;
 const u=new URL(r.url);
 if(u.origin===location.origin&&/vectors[.]bin$/.test(u.pathname)){
  e.respondWith(caches.open(SM).then(c=>fetch(r,{cache:"no-cache"}).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>c.match(r))));return}
 if((u.origin===location.origin&&/[/]smart[/]/.test(u.pathname))||(u.hostname==="cdn.jsdelivr.net"&&u.pathname.indexOf("/@huggingface/transformers@3.8.1/")===0)){
  e.respondWith(caches.open(SM).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}))));return}
 if(u.origin===location.origin&&/[/]px_[a-z0-9]+[.]webp$/.test(u.pathname)){
  e.respondWith(caches.open(SM).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();c.keys().then(k=>Promise.all(k.filter(x=>new URL(x.url).pathname===u.pathname).map(x=>c.delete(x)))).then(()=>c.put(r,cp))}return res}))));return}
 if(u.origin!==location.origin)return;
 if(/[/]photos[.]html$/.test(u.pathname))return;
 if(r.mode==="navigate"){
  e.respondWith(new Promise(done=>{let ok=false;const old=()=>caches.match("index.html").then(h=>{if(h&&!ok){ok=true;done(h)}return h});
   const t=setTimeout(old,4000);
   fetch("index.html",{cache:"no-cache"}).then(res=>{if(!res||!res.ok)throw new Error("bad");clearTimeout(t);const cp=res.clone();caches.open(V).then(c=>c.put("index.html",cp));if(!ok){ok=true;done(res)}}).catch(()=>{clearTimeout(t);old().then(h=>{if(!ok){ok=true;done(h||Response.error())}})})}));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==="navigate"?caches.match("index.html"):undefined)).then(hit=>{
  const net=fetch(r,{cache:"no-cache"}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);
  return hit||net}))});
