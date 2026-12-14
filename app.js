(function(){
  "use strict";
  var PHONE = "20120496111";
  var $ = function(s,c){return (c||document).querySelector(s)};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* ---------- reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} });
  },{rootMargin:"0px 0px -8% 0px",threshold:.08}) : null;
  $$(".reveal").forEach(function(el,i){ el.style.transitionDelay = (Math.min(i%6,5)*45)+"ms"; if(io) io.observe(el); else el.classList.add("in"); });

  /* ---------- topbar state ---------- */
  var topbar = $("#topbar");
  var onScroll = function(){
    topbar.classList.toggle("is-stuck", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

  /* ---------- open / closed ---------- */
  (function(){
    var st = $("#status"), txt = $("#statusTxt");
    try{
      var parts = new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()).split(":");
      var mins = (+parts[0])*60 + (+parts[1]);
      var open = mins >= 600 && mins < 1439;   /* 10:00 – 23:59 */
      st.classList.toggle("closed", !open);
      txt.textContent = open ? "مفتوح الآن" : "مقفول حالياً";
      var s = document.createElement("small");
      s.textContent = "يومياً ١٠ ص — ١٢ م";
      st.appendChild(s);
    }catch(e){ txt.textContent = "يومياً ١٠ ص — ١٢ م"; }
  })();

  /* ---------- branch ---------- */
  var BR = [
    {id:"seyof", name:"السيوف", addr:"دوار السيوف — أمام المطافي"},
    {id:"plaza", name:"جرين بلازا", addr:"سموحة — مول جرين بلازا، الدور الأول"}
  ];
  var branch = localStorage.getItem("amessa.branch") || "seyof";
  var pick = $("#branchPick");
  BR.forEach(function(b){
    var btn = document.createElement("button");
    btn.type = "button"; btn.textContent = b.name; btn.dataset.b = b.id;
    btn.setAttribute("aria-pressed", String(b.id===branch));
    btn.addEventListener("click", function(){
      branch = b.id; localStorage.setItem("amessa.branch", b.id);
      $$("#branchPick button").forEach(function(x){ x.setAttribute("aria-pressed", String(x.dataset.b===b.id)); });
      renderCart(); pulse();
    });
    pick.appendChild(btn);
  });
  function branchName(){ for(var i=0;i<BR.length;i++){ if(BR[i].id===branch) return BR[i].name; } return BR[0].name; }

  /* ---------- cart ---------- */
  var CART = {};
  try{ CART = JSON.parse(localStorage.getItem("amessa.cart")||"{}") || {}; }catch(e){ CART = {}; }
  function save(){ try{ localStorage.setItem("amessa.cart", JSON.stringify(CART)); }catch(e){} }
  function cartList(){ return Object.keys(CART).map(function(k){ return CART[k]; }); }
  function cartCount(){ return cartList().reduce(function(a,i){ return a+i.q; },0); }
  function cartSum(){ return cartList().reduce(function(a,i){ return a+i.q*i.p; },0); }
  function money(n){ return n.toLocaleString("en-US")+" ج"; }

  function paintCart(){
    var n = cartCount(), sum = cartSum();
    var cn = $("#cartN"), cb = $("#cartbar");
    cn.textContent = n; cn.hidden = n===0;
    $("#cartbarN").textContent = n;
    $("#cartbarT").textContent = money(sum);
    cb.hidden = n===0;
    requestAnimationFrame(function(){ cb.classList.toggle("show", n>0); });
    $("#cartTotal").textContent = money(sum);
    $("#cartBranch").textContent = "الطلب من فرع " + branchName();
    var wrap = $("#cartItems");
    if(!n){
      wrap.innerHTML = '<p class="empty-cart">السلة فاضية. اختار من المنيو وابدأ.</p>';
      $("#cartSend").setAttribute("aria-disabled","true");
      $("#cartSend").href = "#";
      return;
    }
    $("#cartSend").removeAttribute("aria-disabled");
    var html = "";
    cartList().forEach(function(it){
      html += '<div class="citem"><div><div class="citem__n">'+it.n+(it.s?' — '+it.s:'')+'</div>'+
        '<div class="citem__s">'+money(it.p)+' للواحد</div></div>'+
        '<div class="citem__r"><div class="stepper">'+
        '<button type="button" data-dec="'+it.k+'" aria-label="أقل">−</button>'+
        '<span>'+it.q+'</span>'+
        '<button type="button" data-inc="'+it.k+'" aria-label="أكتر">+</button></div>'+
        '<span class="citem__p">'+money(it.q*it.p)+'</span></div>'+
        '<button type="button" class="citem__x" data-del="'+it.k+'">شيل</button></div>';
    });
    wrap.innerHTML = html;
    var msg = orderMessage();
    $("#cartSend").href = "https://wa.me/"+PHONE+"?text="+encodeURIComponent(msg);
  }
  function renderCart(){ paintCart(); }

  function orderMessage(){
    var lines = ["طلب من منيو عم عيسى — فرع "+branchName(), ""];
    cartList().forEach(function(it,i){
      lines.push((i+1)+") "+it.n+(it.s?" ("+it.s+")":"")+" × "+it.q+" = "+(it.q*it.p)+" ج");
    });
    lines.push("", "الإجمالي: "+cartSum()+" ج", "رقم الطلب: "+orderNo);
    return lines.join("\n");
  }
  var orderNo = "A-" + String(Math.floor(1000+Math.random()*9000));

  document.addEventListener("click", function(e){
    var t = e.target.closest ? e.target.closest("[data-inc],[data-dec],[data-del]") : null;
    if(!t) return;
    var k = t.dataset.inc || t.dataset.dec || t.dataset.del;
    if(!CART[k]) return;
    if(t.dataset.inc) CART[k].q++;
    if(t.dataset.dec){ CART[k].q--; if(CART[k].q<=0) delete CART[k]; }
    if(t.dataset.del) delete CART[k];
    save(); paintCart();
  });

  /* ---------- item sheet ---------- */
  var panel = $("#itemPanel"), scrim = $("#scrim");
  var cur = null, size = null, qty = 1;
  function openPanel(){
    panel.hidden = false; $("#cartPanel").hidden = true;
    requestAnimationFrame(function(){ panel.classList.add("show"); scrim.classList.add("show"); });
  }
  function closePanels(){
    panel.classList.remove("show"); $("#cartPanel").classList.remove("show"); scrim.classList.remove("show");
    setTimeout(function(){ panel.hidden = true; $("#cartPanel").hidden = true; }, 420);
  }
  function openItem(el){
    var sizes = [];
    try{ sizes = JSON.parse(el.dataset.sizes); }catch(e){}
    if(!Array.isArray(sizes)) sizes = [[null, sizes]];
    cur = {n: el.dataset.name, c: el.dataset.c, sizes: sizes};
    size = sizes.length ? sizes[0][0] : null; qty = 1;
    $("#itemTitle").textContent = cur.n;
    $("#itemDesc").textContent = (el.querySelector(".row__desc, .feat__desc")||{}).textContent || "من مطبخ عم عيسى";
    var opts = $("#itemOpts"); opts.innerHTML = "";
    if(sizes.length > 1){
      sizes.forEach(function(s,i){
        var b = document.createElement("button");
        b.type = "button"; b.className = "opt";
        b.innerHTML = (s[0] ? s[0]+" " : "") + "<b>" + s[1] + " ج</b>";
        b.setAttribute("aria-pressed", String(i===0));
        b.addEventListener("click", function(){
          size = s[0]; priceOf();
          $$(".opt",opts).forEach(function(x){ x.setAttribute("aria-pressed", String(x===b)); });
        });
        opts.appendChild(b);
      });
    } else { opts.innerHTML = '<span class="opt" aria-pressed="true">'+(sizes[0][0]||"السعر")+" <b>"+sizes[0][1]+" ج</b></span>"; }
    priceOf(); openPanel();
  }
  function priceOf(){
    if(!cur) return;
    var p = 0;
    cur.sizes.forEach(function(s){ if(s[0]===size) p = s[1]; });
    if(!p && cur.sizes.length) p = cur.sizes[0][1];
    $("#qVal").textContent = qty;
    $("#itemTotal").textContent = money(p*qty);
  }
  $("#qPlus").addEventListener("click", function(){ qty = Math.min(qty+1, 30); priceOf(); });
  $("#qMinus").addEventListener("click", function(){ qty = Math.max(qty-1, 1); priceOf(); });
  $("#itemAdd").addEventListener("click", function(){
    if(!cur) return;
    var p = 0; cur.sizes.forEach(function(s){ if(s[0]===size) p = s[1]; });
    if(!p && cur.sizes.length) p = cur.sizes[0][1];
    var k = cur.c+"|"+cur.n+"|"+(size||"");
    if(CART[k]) CART[k].q += qty; else CART[k] = {k:k, n:cur.n, s:size, p:p, q:qty};
    save(); paintCart(); closePanels(); pulse();
  });
  function pulse(){
    var cb = $("#cartbar"); cb.style.transform = "none";
    cb.animate ? cb.animate([{transform:"scale(1)"},{transform:"scale(1.03)"},{transform:"scale(1)"}],{duration:320,easing:"ease-out"}) : 0;
  }

  document.addEventListener("click", function(e){
    var card = e.target.closest ? e.target.closest(".row, .feat__card") : null;
    if(card && !e.target.closest("[data-inc],[data-dec],[data-del]")){ openItem(card); return; }
    if(e.target.closest("#cartBtn") || e.target.closest("#cartbar")){
      $("#cartPanel").hidden = false; panel.hidden = true;
      requestAnimationFrame(function(){ $("#cartPanel").classList.add("show"); scrim.classList.add("show"); });
      return;
    }
    if(e.target === scrim || e.target.closest("[data-close]")) closePanels();
  });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape") closePanels(); });

  /* ---------- search ---------- */
  var q = $("#q"), empty = $("#empty");
  q.addEventListener("input", function(){
    var v = q.value.trim().toLowerCase();
    var shown = 0;
    $$("#menuBody .sec").forEach(function(sec){
      var vis = 0;
      $$(".row, .feat__card", sec).forEach(function(it){
        var hit = !v || it.dataset.name.toLowerCase().indexOf(v) > -1;
        it.style.display = hit ? "" : "none";
        if(hit) vis++;
      });
      $$(".feat", sec).forEach(function(g){ if(!g.querySelector(".feat__card:not([style*='display: none'])")) g.style.display = "none"; else g.style.display = ""; });
      $$(".listhead", sec).forEach(function(g){ g.style.display = v ? "none" : ""; });
      sec.style.display = vis ? "" : "none";
      shown += vis;
    });
    empty.hidden = shown > 0;
  });

  /* ---------- rail + scrollspy ---------- */
  var rail = $("#rail");
  rail.addEventListener("click", function(e){
    var a = e.target.closest(".chip"); if(!a) return;
    e.preventDefault();
    var t = document.getElementById(a.dataset.target);
    if(t){ window.scrollTo({top: t.getBoundingClientRect().top + window.scrollY - 96, behavior:"smooth"}); }
  });
  if("IntersectionObserver" in window){
    var spy = new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(!en.isIntersecting) return;
        var id = en.target.id;
        $$(".chip", rail).forEach(function(c){
          var on = c.dataset.target === id;
          c.classList.toggle("active", on);
          if(on && c.scrollIntoView) c.scrollIntoView({inline:"center", block:"nearest", behavior:"smooth"});
        });
      });
    },{rootMargin:"-110px 0px -70% 0px"});
    $$(".sec").forEach(function(s){ spy.observe(s); });
  }

  /* ---------- install ---------- */
  var bar = $("#installBar"), deferred = null;
  var standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if(standalone || localStorage.getItem("amessa.installed")) { bar.hidden = true; }
  else {
    setTimeout(function(){ bar.hidden = false; requestAnimationFrame(function(){ bar.classList.add("show"); }); }, 2600);
    setTimeout(function(){ if(!deferred) hideBar(); }, 11000);
    window.addEventListener("scroll", function(){ if(bar.classList.contains("show")) hideBar(); }, {passive:true, once:true});
  }
  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault(); deferred = e; bar.hidden = false; bar.classList.add("show");
  });
  $("#installBtn").addEventListener("click", function(){
    if(deferred){ deferred.prompt(); deferred.userChoice.then(function(){ deferred = null; hideBar(); }); }
    else { alert("من قايمة المتصفح: Add to Home Screen / إضافة للشاشة الرئيسية"); }
  });
  $("#installX").addEventListener("click", function(){ localStorage.setItem("amessa.installed","1"); hideBar(); });
  function hideBar(){ bar.classList.remove("show"); setTimeout(function(){ bar.hidden = true; }, 500); }
  window.addEventListener("appinstalled", function(){ localStorage.setItem("amessa.installed","1"); hideBar(); });

  /* ---------- sw ---------- */
  if("serviceWorker" in navigator){
    window.addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });
  }


  /* ---------- the sharp window over the blurred grill ---------- */
  (function(){
    var root = document.documentElement;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var target = (window.innerWidth > 900 ? 380 : 268), lr = 0, mx = 50, my = 44, tx = 50, ty = 44, dragging = false, t0 = performance.now(), start = null;
    function frame(ts){
      if(start === null) start = ts;
      var p = Math.min((ts - start) / 1500, 1), e = 1 - Math.pow(1 - p, 3);
      lr = target * e;
      root.style.setProperty("--lr", lr.toFixed(1) + "px");
      if(p < 1) requestAnimationFrame(frame); else loop(ts);
    }
    function loop(ts){
      if(!dragging && !reduce){
        var idle = (ts - t0) / 1000;
        tx = 50 + Math.sin(idle * 0.35) * 15;
        ty = 44 + Math.cos(idle * 0.27) * 8;
      }
      mx += (tx - mx) * 0.09; my += (ty - my) * 0.09;
      root.style.setProperty("--mx", mx.toFixed(2) + "%");
      root.style.setProperty("--my", my.toFixed(2) + "%");
      requestAnimationFrame(loop);
    }
    function move(x, y){
      var r = document.documentElement.getBoundingClientRect();
      tx = ((x - r.left) / r.width) * 100;
      ty = ((y - r.top) / r.height) * 100;
    }
    if(reduce){
      root.style.setProperty("--lr", target + "px");
      root.style.setProperty("--mx", "50%");
      root.style.setProperty("--my", "44%");
      return;
    }
    requestAnimationFrame(frame);
    document.addEventListener("pointermove", function(e){ dragging = true; move(e.clientX, e.clientY); }, {passive:true});
    document.addEventListener("pointerdown", function(e){ dragging = true; move(e.clientX, e.clientY); }, {passive:true});
    document.addEventListener("pointerup", function(){ setTimeout(function(){ dragging = false; }, 2200); }, {passive:true});
    document.addEventListener("touchmove", function(e){
      if(e.touches && e.touches[0]){ dragging = true; move(e.touches[0].clientX, e.touches[0].clientY); }
    }, {passive:true});
    document.addEventListener("touchend", function(){ setTimeout(function(){ dragging = false; }, 2200); }, {passive:true});
  })();

  paintCart();
})();
