/* avisos da administração (registo separado, não mexe nos avisos dos motards) */
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json();}catch(x){}
  e.waitUntil(self.registration.showNotification(d.t||'Novo pedido de QR',{body:d.c||'',icon:'icon-192.png',badge:'icon-192.png'}));
});
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.openWindow('admin.html'));});
