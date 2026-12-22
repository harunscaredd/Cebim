const C='cebim-v3';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='cebim-state').map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('./index.html'))))});
/* Günlük hatırlatma */
const pad=n=>String(n).padStart(2,'0');
async function remindCheck(){const c=await caches.open('cebim-state');const r=await c.match('./__state');if(!r)return;const st=await r.json();if(!st.on||!st.setup)return;
  const d=new Date(),today=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());if(d.getHours()<20||st.last===today)return;
  const n=await c.match('./__notified');if(n&&(await n.text())===today)return;
  await self.registration.showNotification('Cebim',{body:'Bugün hiç kayıt girmedin. Harcama ya da gelir olduysa eklemeyi unutma.',icon:'icon-192.png',badge:'icon-192.png',tag:'cebim-remind'});
  await c.put('./__notified',new Response(today))}
self.addEventListener('periodicsync',e=>{if(e.tag==='cebim-remind')e.waitUntil(remindCheck())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
