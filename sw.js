var C='daily-desk-v4';
var F=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
var N='nt-cfg';   // notification settings of this phone, kept when the app updates
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F);}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==C&&n!==N;}).map(function(n){return caches.delete(n);}));}));self.clients.claim();});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;
if(new URL(e.request.url).origin!==self.location.origin)return;
e.respondWith(fetch(e.request,{cache:'no-store'}).then(function(r){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp);});return r;}).catch(function(){return caches.open(C).then(function(c){return c.match(e.request).then(function(m){return m||c.match('index.html');});});}));});
function show(t,b,o){return self.registration.showNotification(t,Object.assign({body:b,icon:'icons/icon-192.png',badge:'icons/badge-96.png'},o));}
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json();}catch(x){}
  var t=d.t||'x';
  e.waitUntil(show(d.h||'Daily Desk',d.b||'Open the app to see what is new.',{tag:d.k||t,renotify:true,requireInteraction:t==='c',vibrate:t==='c'?[300,120,300,120,300]:[180],data:{t:t,g:d.g||{}},actions:t==='x'?[{action:'close',title:'Close'}]:[{action:'close',title:'Close'},{action:'off',title:'Turn off this type'}]}));
});
self.addEventListener('notificationclick',function(e){
  var n=e.notification,d=n.data||{};n.close();
  if(e.action==='close')return;
  if(e.action==='off'){
    e.waitUntil(caches.open(N).then(function(c){return c.match('/__cfg');}).then(function(r){return r.json();}).then(function(j){return fetch(j.url,{method:'POST',body:JSON.stringify({action:'ntoff',tok:j.tok,type:d.t})});}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw 1;return show('Turned off','You will not get this type again. Turn it on in the app settings.',{tag:'off'});}).catch(function(){return show('Could not turn it off','Open the app settings and turn it off there.',{tag:'off'});}));
    return;
  }
  e.waitUntil(caches.open(N).then(function(c){return c.put('/__go',new Response(JSON.stringify({at:Date.now(),g:d.g||{}})));}).then(function(){return self.clients.matchAll({type:'window',includeUncontrolled:true});}).then(function(l){
    l=l.filter(function(w){return !/packing/.test(w.url);});
    if(l.length)return l[0].focus().then(function(w){(w||l[0]).postMessage({nt:1});});
    return self.clients.openWindow('./index.html');
  }));
});
