const C='dex-v3',SHELL=['./','index.html','manifest.json','features.js','icon-192.png','icon-512.png','maskable-192.png','maskable-512.png',
'maps/galar.jpg','maps/Isleofarmor.jpeg','maps/Crowntandra.jpeg','maps/Paldea.jpeg','maps/Kitakami.jpeg','maps/terarium.jpg'];
const ICONS=['Bug','Dark','Dragon','Electric','Fairy','Fighting','Fire','Flying','Ghost','Grass','Ground','Ice','Normal','Poison','Psychic','Rock','Steel','Water'].map(t=>'types/Pokemon_Type_Icon_'+t+'.png');
const FONT='https://fonts.googleapis.com/css2?family=Exo+2:wght@400;600;800&display=swap';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))).then(()=>Promise.allSettled([...ICONS,FONT].map(u=>c.add(u))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all(['dex-v1','dex-v2'].map(k=>caches.delete(k))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
const own=new URL(r.url).origin===location.origin,data=/pokeapi\.co|raw\.githubusercontent\.com|fonts\.(googleapis|gstatic)\.com|bulbapedia\.bulbagarden\.net/.test(r.url);
if(!own&&!data)return;
const net=()=>fetch(r,own?{cache:'no-cache'}:{}).then(res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,copy)))}return res});
e.respondWith(own?net().catch(()=>caches.match(r,{ignoreSearch:true})):caches.match(r).then(h=>{if(!h)return net();if(/pokeapi\.co|bulbapedia/.test(r.url))e.waitUntil(net().catch(()=>{}));return h}))});
