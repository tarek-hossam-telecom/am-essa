var C = "amessa-v3";
var CORE = ["./", "index.html", "app.css", "app.js", "manifest.json", "icon.svg", "icon-192.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(C).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
function netFirst(req, key){
  return fetch(req).then(function(r){
    if(r && r.status === 200){ var cp = r.clone(); caches.open(C).then(function(c){ c.put(key || req, cp); }); }
    return r;
  }).catch(function(){ return caches.match(key || req); });
}
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var u = new URL(req.url);
  var isCode = /\.(css|js)$/.test(u.pathname) || req.mode === "navigate";
  if(req.mode === "navigate"){
    e.respondWith(netFirst(req, "index.html"));
    return;
  }
  if(isCode){
    e.respondWith(netFirst(req));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){
    if(hit) return hit;
    return fetch(req).then(function(r){
      if(r && r.status === 200 && r.type === "basic"){
        var cp = r.clone(); caches.open(C).then(function(c){ c.put(req, cp); });
      }
      return r;
    });
  }));
});
