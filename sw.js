/* Caderneta Motard: app instalável e a funcionar sem rede (a ver a caderneta). */
var V='caderneta-v7';
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
/* bibliotecas externas guardadas logo na instalação, para a app abrir mesmo sem rede no primeiro arranque */
var LIBS=[
  'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.js'
];
/* páginas que nunca ficam guardadas: área dos clubes e administração */
var SEM_CACHE=/\/(caderneta-clubes|admin)(\.html)?\/?$/;

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){
    /* um ficheiro em falta não deve impedir a instalação */
    var a=SHELL.map(function(u){return c.add(u).catch(function(){});});
    var b=LIBS.map(function(u){return fetch(new Request(u,{mode:'cors'})).then(function(r){if(r.ok)return c.put(u,r);}).catch(function(){});});
    return Promise.all(a.concat(b));
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    if(SEM_CACHE.test(u.pathname))return;
    /* primeiro a rede (para receber sempre a versão nova); sem rede, a cópia guardada */
    e.respondWith(fetch(r).then(function(res){
      if(res.status===200){var cp=res.clone(),k=u.search?(u.origin+u.pathname):r;caches.open(V).then(function(c){c.put(k,cp);}).catch(function(){});}
      return res;
    }).catch(function(){
      return caches.match(r,{ignoreSearch:true}).then(function(m){
        if(m)return m;
        /* só as páginas caem para o index.html; ícones e ficheiros em falta falham normalmente */
        return r.mode==='navigate'?caches.match('index.html'):Response.error();
      });
    }));
  }else if(/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com)$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(function(m){
      return m||fetch(r).then(function(res){
        if(res.ok||res.type==='opaque'){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);}).catch(function(){});}
        return res;
      });
    }));
  }
});

/* avisos de eventos novos */
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json();}catch(x){}
  e.waitUntil(self.registration.showNotification(d.t||'Caderneta Motard',{body:d.c||'Há eventos novos.',icon:'icon-192.png',badge:'icon-192.png',tag:'eventos'}));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    var app=new URL('index.html',self.registration.scope).href,root=self.registration.scope;
    var w=l.filter(function(c){var u=c.url.split(/[?#]/)[0];return u===app||u===root;})[0];
    return w?w.focus():self.clients.openWindow('./');
  }));
});
