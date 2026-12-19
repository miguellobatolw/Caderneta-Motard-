/* Caderneta Motard: guarda a app para abrir como app instalada e funcionar sem rede (a ver a caderneta). */
var V='caderneta-v1';
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    if(/caderneta-clubes\.html$/.test(u.pathname))return;
    /* primeiro a rede (para receber sempre a versão nova); sem rede, a cópia guardada */
    e.respondWith(fetch(r).then(function(res){
      if(res.ok){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});}
      return res;
    }).catch(function(){
      return caches.match(r,{ignoreSearch:true}).then(function(m){return m||caches.match('index.html');});
    }));
  }else if(/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(function(m){
      return m||fetch(r).then(function(res){
        if(res.ok||res.type==='opaque'){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});}
        return res;
      });
    }));
  }
});
