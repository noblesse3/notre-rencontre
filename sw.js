// Garde la page sur le téléphone pour qu'elle s'ouvre même avec un réseau faible ou coupé.
const V=new URL(location.href).searchParams.get('v'),C='page-'+V,F='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const FILES=['./','app.js?v='+V,'config.js','titre.woff2','texte.woff2',F+'app.js',F+'auth.js',F+'firestore.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:f[0]==='h'?'default':'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.pathname.endsWith('version.json'))return;
  if(r.mode==='navigate'){
    if(u.origin!==location.origin)return;
    // Réseau d'abord ; après 4 secondes sans réponse, la copie gardée
    e.respondWith((async()=>{
      const copy=()=>caches.match('./',{ignoreSearch:true}),net=fetch(r).then(x=>{if(!x.ok)throw 0;return x});
      const slow=new Promise(ok=>setTimeout(()=>copy().then(x=>x&&ok(x)),4000));
      try{return await Promise.race([net,slow])}catch{return await copy()||Response.error()}
    })());
    return;
  }
  if(u.origin===location.origin||r.url.startsWith(F))e.respondWith(caches.match(r).then(x=>x||fetch(r)));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.title||'Un nouveau mot pour toi',{body:d.body||'',icon:'icone-192.png',badge:'icone-192.png',tag:d.tag||'mot'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(w=>w.length?w[0].focus():clients.openWindow('./')));
});
