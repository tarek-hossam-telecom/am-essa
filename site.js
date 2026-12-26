(function(){
"use strict";
var D = JSON.parse(document.getElementById('boot').textContent);
var SHOP = D.shop, CATS = D.categories;
var $ = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function money(n){ return Number(n).toLocaleString('en-US')+' ج'; }
function pad(n){ return n<10?'0'+n:''+n; }

/* ---------- photos we actually have (the restaurant's own shots) ---------- */
var PHOTO = {'kofta.webp':'kofta','kebab.webp':'kebab','mosahab.webp':'mosahab','tarb.webp':'tarb','pigeon.webp':'pigeon','bread.webp':'bread','chicken.webp':'chicken'};
function srcset(k){ return 'd-'+k+'-360.webp 360w, d-'+k+'-720.webp 720w'; }
function imgTag(k,cls,alt,big){
  return '<img class="'+(cls||'')+'" src="d-'+k+'-'+(big?720:360)+'.webp" srcset="'+srcset(k)+'" sizes="'+(big?'(max-width:900px) 92vw, 480px':'96px')+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">';
}

/* ---------- index items ---------- */
var ITEMS = [], BY = {};
CATS.forEach(function(c){
  c.items.forEach(function(it,i){
    var id = c.id+'-'+i, k = (it.img && PHOTO[it.img]) || null;
    var rec = {id:id, cat:c.id, catName:c.name, name:it.name, desc:it.desc||'', sizes:it.sizes||[], img:k, exact:!!k, soldOut:!!it.soldOut};
    rec.min = Math.min.apply(null, rec.sizes.map(function(s){return s.price;}));
    ITEMS.push(rec); BY[id]=rec;
  });
});
var TOTAL_ITEMS = ITEMS.length;

/* ---------- hero copy ---------- */
$('#tag').textContent = SHOP.tagline || '';
$$('.facts b')[0].textContent = TOTAL_ITEMS+' صنف';

/* ---------- featured ---------- */
var FEATURED = [
  {c:'weights', n:'كفتة مشوية', k:'kofta', tag:'الأشهر'},
  {c:'birds', n:'فراخ مسحب', k:'mosahab'},
  {c:'sandwiches', n:'كباب بتلو', k:'kebab'},
  {c:'sandwiches', n:'طرب مشوي', k:'tarb'},
  {c:'birds', n:'فرد حمام', k:'pigeon'},
  {cta:true}
];
function findItem(c,n){ for(var i=0;i<ITEMS.length;i++){ if(ITEMS[i].cat===c && ITEMS[i].name===n) return ITEMS[i]; } return null; }
var featRail = $('#featRail'), featHTML='';
FEATURED.forEach(function(f){
  if(f.cta) return;
  var it = findItem(f.c,f.n); if(!it) return;
  featHTML += '<button class="plate" data-open="'+it.id+'">'
    + '<span class="dish"><img src="d-'+f.k+'-360.webp" srcset="'+srcset(f.k)+'" sizes="164px" alt="'+esc(it.name)+'" loading="lazy" decoding="async">'
    + '<span class="addb"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span></span>'
    + '<b>'+esc(it.name)+'</b><span class="pp">'+money(it.min)+'</span>'
    + '</button>';
});
featRail.innerHTML = featHTML;

/* ---------- category chips ---------- */
var catRail = $('#catRail');
catRail.innerHTML = '<button class="chip hot" data-hot="1">🔥 الأكثر طلباً</button>'
  + CATS.map(function(c){ return '<button class="chip" data-cat="'+c.id+'">'+esc(c.name)+'</button>'; }).join('');

/* ---------- sections ---------- */
var menu = $('#menu'), html='';
CATS.forEach(function(c,ci){
  var items = ITEMS.filter(function(i){return i.cat===c.id;});
  html += '<section class="sec" id="cat-'+c.id+'" data-cat="'+c.id+'">';
  html += '<div class="sh"><span class="ix">'+pad(ci+1)+'</span><div class="tt"><h3>'+esc(c.name)+'</h3>'
       + (c.desc?'<p>'+esc(c.desc)+'</p>':'')+'</div><span class="ct">'+items.length+' صنف</span></div>';
  var ex = items.filter(function(i){return i.exact;});
  var bimg = ex.length>1 ? ex[0] : null;
  if(bimg) bimg.noThumb = true;
  if(bimg) html += '<div class="band"><img src="d-'+bimg.img+'-720.webp" srcset="'+srcset(bimg.img)+'" sizes="(max-width:900px) 92vw, 620px" alt="'+esc(bimg.name)+'" loading="lazy" decoding="async"></div>';
  html += '<div class="list">'+items.map(rowHTML).join('')+'</div></section>';
});
function rowHTML(it){
  var szl = it.sizes.length>1 ? it.sizes.length+' أحجام' : (it.sizes[0] && it.sizes[0].label ? it.sizes[0].label : '');
  var sub = it.soldOut ? 'خلص دلوقتي' : (szl || it.desc || '');
  var thumb = (it.img && !it.noThumb) ? '<span class="th">'+imgTag(it.img,'',it.name,false)+'</span>' : '';
  return '<button class="row'+(it.img?' has-ph':'')+'" data-open="'+it.id+'">'+thumb
    + '<span class="tx"><b>'+esc(it.name)+'</b><span>'+esc(sub)+'</span></span>'
    + '<span class="pc"><b>'+money(it.min)+'</b>'+(it.sizes.length>1?'<small>يبدأ من</small>':'<small>&nbsp;</small>')+'</span>'
    + '</button>';
}
menu.innerHTML = html;

/* ---------- cart state ---------- */
var KEY='ameesa2-cart', BKEY='ameesa2-branch';
var cart = [];
try{ cart = JSON.parse(localStorage.getItem(KEY)||'[]') || []; }catch(e){ cart=[]; }
var branch = localStorage.getItem(BKEY) || (SHOP.branches[0] && SHOP.branches[0].id) || 'seyof';
function saveCart(){ try{ localStorage.setItem(KEY, JSON.stringify(cart)); localStorage.setItem(BKEY, branch); }catch(e){} }
function cartCount(){ return cart.reduce(function(s,l){return s+l.qty;},0); }
function cartSum(){ return cart.reduce(function(s,l){return s+l.qty*l.price;},0); }
function toast(msg){ var t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(t._t); t._t=setTimeout(function(){t.classList.remove('on');},1900); }

var lastCount = null;
function paintCartUI(){
  var n=cartCount(), sum=cartSum();
  if(lastCount!==null && n>lastCount){
    ['#bdg','#cbN'].forEach(function(sel){ var el=$(sel); if(!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
    var cb=$('#cartbar'); if(cb){ cb.classList.remove('pop'); void cb.offsetWidth; cb.classList.add('pop'); }
  }
  lastCount = n;
  $('#bdg').textContent = n; $('#bdg').classList.toggle('on', n>0);
  $('#cartbar').classList.toggle('on', n>0);
  document.body.classList.toggle('has-cart', n>0);
  $('#cbN').textContent = n;
  $('#cbTx').textContent = n ? money(sum)+' · '+n+' صنف' : 'شوف طلبك';
  $('#cTot').textContent = money(sum);
}

/* ---------- dish sheet ---------- */
var sel = null, dishSheet=$('#dishSheet'), dishBody=$('#dishBody');
function openDish(id){
  var it = BY[id]; if(!it) return;
  sel = {it:it, si:0, q:1};
  var szl = it.sizes.length>1 ? it.sizes.length+' أحجام' : (it.sizes[0] && it.sizes[0].label ? it.sizes[0].label : '');
  var head = it.img
    ? '<div class="ph">'+imgTag(it.img,'',it.name,true)+'<span class="fade"></span></div>'
    : '';
  var opts = it.sizes.map(function(s,i){
    return '<button class="opt'+(i===0?' on':'')+'" data-si="'+i+'"><span class="ol">'+esc(s.label||'الحجم')+'</span>'
      + '<span class="op">'+Number(s.price).toLocaleString('en-US')+'<i>ج</i></span></button>';
  }).join('');
  dishBody.innerHTML = head + '<div class="ct'+(it.img?'':' noph')+'"><h2>'+esc(it.name)+'</h2>'
    + (!it.img && szl ? '<p class="sub">'+esc(szl)+'</p>' : '')
    + (it.desc?'<p class="sub">'+esc(it.desc)+'</p>':'')
    + '<div class="lbl">الحجم والسعر</div><div class="opts">'+opts+'</div>'
    + '<div class="lbl">الكمية</div><div class="qty"><button data-q="-1" aria-label="أقل">−</button><span id="dq">1</span><button data-q="1" aria-label="أكتر">+</button></div>'
    + '<p class="sub" style="margin-top:16px;font-size:11.5px">السعر من منيو المطعم المطبوع، والفرع بيأكد الطلب والسعر على واتساب.</p></div>';
  paintDishTotal();
  dishBody.scrollTop = 0;
  openSheet(dishSheet);
}
function paintDishTotal(){
  if(!sel) return;
  var p = sel.it.sizes[sel.si] ? sel.it.sizes[sel.si].price : 0;
  $('#dTot').textContent = money(p*sel.q);
  $('#dq').textContent = sel.q;
}
dishBody.addEventListener('click', function(e){
  var o = e.target.closest('.opt');
  if(o){ sel.si = +o.dataset.si; $$('.opt',dishBody).forEach(function(x){x.classList.toggle('on',x===o);}); paintDishTotal(); return; }
  var q = e.target.closest('[data-q]');
  if(q){ sel.q = Math.max(1, Math.min(30, sel.q + (+q.dataset.q))); paintDishTotal(); }
});
$('#dAdd').addEventListener('click', function(){
  if(!sel) return;
  var it=sel.it, s=it.sizes[sel.si]||{label:'',price:0};
  var line = cart.filter(function(l){return l.id===it.id && l.si===sel.si;})[0];
  if(line){ line.qty += sel.q; }
  else cart.push({id:it.id, si:sel.si, name:it.name, size:s.label||'', price:s.price, qty:sel.q, img:it.img});
  saveCart(); paintCartUI();
  closeSheet(dishSheet);
  toast('اتضاف · '+money(s.price*sel.q));
});

/* ---------- cart sheet ---------- */
var cartSheet=$('#cartSheet'), cartBody=$('#cartBody');
function renderCart(){
  if(!cart.length){
    cartBody.innerHTML = '<div class="empty"><b>السفرة فاضية</b>اختار من المنيو الأول، وبعدين ابعت الطلب على واتساب.</div>';
  } else {
    var lines = cart.map(function(l,i){
      var th = l.img ? '<div class="th"><img src="d-'+l.img+'-360.webp" alt="" loading="lazy"></div>' : '<div class="th"></div>';
      return '<div class="cline" data-i="'+i+'">'+th
        + '<div class="tx"><b>'+esc(l.name)+'</b><span>'+(l.size?esc(l.size)+' · ':'')+money(l.price)+'</span></div>'
        + '<div class="qty"><button data-lq="-1">−</button><span>'+l.qty+'</span><button data-lq="1">+</button></div>'
        + '<div class="lp">'+money(l.price*l.qty)+'</div></div>';
    }).join('');
    var brs = SHOP.branches.map(function(b){
      return '<button class="br'+(b.id===branch?' on':'')+'" data-br="'+b.id+'"><b>'+esc(b.name)+'</b><span>'+esc(b.addr)+'</span></button>';
    }).join('');
    cartBody.innerHTML = '<div class="ct"><h2>طلبك</h2>'
      + '<p class="sub">'+cartCount()+' صنف · '+money(cartSum())+'</p>'
      + '<div class="lbl">الفرع</div><div class="branches">'+brs+'</div>'
      + '<div class="lbl">الأصناف</div>' + lines
      + '<p class="sub" style="margin-top:14px;font-size:11.5px">الطلب بيتبعت على واتساب المطعم برقم طلب، والمطعم يأكد معاك السعر والتوصيل.</p></div>';
  }
  $('#cTot').textContent = money(cartSum());
}
cartBody.addEventListener('click', function(e){
  var b = e.target.closest('[data-br]');
  if(b){ branch = b.dataset.br; saveCart(); renderCart(); return; }
  var q = e.target.closest('[data-lq]');
  if(q){
    var i = +q.closest('.cline').dataset.i;
    cart[i].qty += (+q.dataset.lq);
    if(cart[i].qty <= 0) cart.splice(i,1);
    saveCart(); paintCartUI(); renderCart();
  }
});
$('#cSend').addEventListener('click', function(){
  if(!cart.length){ toast('ضيف حاجة الأول'); return; }
  var b = SHOP.branches.filter(function(x){return x.id===branch;})[0] || SHOP.branches[0];
  var no = 'A-'+String(Date.now()).slice(-5);
  var lines = cart.map(function(l,i){
    return (i+1)+') '+l.name+(l.size?' ('+l.size+')':'')+' × '+l.qty+' = '+(l.price*l.qty)+' ج';
  });
  var msg = ['طلب من منيو عم عيسى','الفرع: '+b.name,'رقم الطلب: '+no,''].concat(lines)
    .concat(['','الإجمالي: '+cartSum()+' ج','','(الأسعار من منيو المطعم المطبوع)']).join('\n');
  window.open('https://wa.me/'+(SHOP.whatsapp||'')+'?text='+encodeURIComponent(msg),'_blank');
});

/* ---------- sheet mechanics ---------- */
var scrim=$('#scrim'), openEl=null;
function openSheet(el){
  openEl = el;
  if(el===cartSheet) renderCart();
  scrim.classList.add('on'); el.classList.add('on');
  document.body.classList.add('lock');
  el.setAttribute('aria-hidden','false');
}
function closeSheet(el){
  el = el || openEl; if(!el) return;
  document.body.classList.remove('sheet-open');
  $$('.row.tap').forEach(function(x){ x.classList.remove('tap'); });
  el.classList.remove('on'); scrim.classList.remove('on');
  document.body.classList.remove('lock');
  el.setAttribute('aria-hidden','true');
  openEl = null;
}
scrim.addEventListener('click', function(){ closeSheet(); });
$$('[data-close]').forEach(function(b){ b.addEventListener('click', function(){ closeSheet(); }); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeSheet(); });
/* swipe down to close */
[dishSheet,cartSheet].forEach(function(sh){
  var y0=null, dy=0;
  sh.addEventListener('touchstart', function(e){
    if(sh.querySelector('.body').scrollTop>2) return;
    y0=e.touches[0].clientY; dy=0; sh.style.transition='none';
  }, {passive:true});
  sh.addEventListener('touchmove', function(e){
    if(y0===null) return; dy=e.touches[0].clientY-y0;
    if(dy>0){ sh.style.transform='translateY('+dy+'px)'; }
  }, {passive:true});
  sh.addEventListener('touchend', function(){
    sh.style.transition=''; sh.style.transform='';
    if(dy>110) closeSheet(sh);
    y0=null;
  });
});

/* ---------- info + footer ---------- */
var info=$('#info');
var bhtml = SHOP.branches.map(function(b){
  return '<div class="b"><b>'+esc(b.name)+'</b><span>'+esc(b.addr)+'</span></div>';
}).join('');
info.innerHTML = '<div class="ih"><i></i><h3>قبل ما تطلب</h3></div>'
  + '<div class="blk">'
  + '<div class="kv"><b>المواعيد</b><span>'+esc(SHOP.hours.text)+(SHOP.hours.trial?'<i class="tr">تجريبي</i>':'')+'</span></div>'
  + '<div class="kv"><b>التوصيل والحد الأدنى</b><span>بيانات تجريبية<i class="tr">تجريبي</i></span></div>'
  + '<div class="kv wide"><b>الطلب</b><span>واتساب أو تليفون</span></div>'
  + '</div>'
  + '<div class="brs">'+bhtml+'</div>'
  + '<div class="acts"><a class="btn pri" href="https://wa.me/'+esc(SHOP.whatsapp)+'" target="_blank" rel="noopener">واتساب</a>'
  + '<a class="btn gho" href="tel:'+esc(SHOP.phone)+'">اتصل '+esc(SHOP.phone)+'</a></div>'
  + '<ul class="notes">'+D.notes.map(function(n){return '<li>'+esc(n)+'</li>';}).join('')+'</ul>';

$('#foot').innerHTML = '<div class="pv"><i></i> Unofficial preview</div>'
  + '<div class="sig">Designed &amp; developed by <a href="https://wa.me/201555380638" target="_blank" rel="noopener">Tarek Hossam</a></div>'
  + '<div class="sig" style="margin-top:6px">'+esc(D.footerNote)+'</div>';

/* ---------- hot filter ---------- */
var hotItems = FEATURED.filter(function(f){return !f.cta;}).map(function(f){return findItem(f.c,f.n);}).filter(Boolean);
var hotSec = document.createElement('section');
hotSec.className='sec'; hotSec.id='hotSec'; hotSec.style.display='none';
hotSec.innerHTML = '<div class="sh"><span class="ix">🔥</span><div class="tt"><h3>الأكثر طلباً</h3><p>اللي بيطلبوه أكتر من غيره</p></div><span class="ct">'+hotItems.length+' أصناف</span></div>'
  + '<div class="list">'+hotItems.map(rowHTML).join('')+'</div>';
menu.parentNode.insertBefore(hotSec, menu);

function setMode(hot, catId){
  $$('#catRail .chip').forEach(function(c){
    var on = hot ? c.hasAttribute('data-hot') : (c.getAttribute('data-cat')===catId);
    c.classList.toggle('on', !!on);
  });
  var secs = $$('#menu .sec');
  if(hot){
    secs.forEach(function(s){ s.style.display='none'; });
    hotSec.style.display=''; revealIn(hotSec);
  } else {
    hotSec.style.display='none';
    secs.forEach(function(s){ s.style.display=''; });
  }
}
function scrollToEl(el){
  if(!el) return;
  var y = el.getBoundingClientRect().top + window.pageYOffset - (document.querySelector('.top').offsetHeight + 58);
  window.scrollTo({top:y, behavior: reduce?'auto':'smooth'});
}
function swapMenu(){ var m=$('#menu'); if(!m) return; m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap'); }
function revealIn(root){ $$('.row',root).forEach(function(r,i){ setTimeout(function(){r.classList.add('in');}, reduce?0:Math.min(i*22,260)); }); }

/* ---------- global clicks ---------- */
document.addEventListener('click', function(e){
  var o = e.target.closest('[data-open]');
  if(o){
    var rowEl = o.closest('.row');
    if(rowEl){
      $$('.row.tap').forEach(function(x){ x.classList.remove('tap'); });
      rowEl.classList.add('tap');
      document.body.classList.add('sheet-open');
    }
    openDish(o.dataset.open); return;
  }
  var sc = e.target.closest('[data-scroll]');
  if(sc){ scrollToEl($('#menu')); return; }
  var hot = e.target.closest('[data-hot]');
  if(hot){ swapMenu(); setMode(true); scrollToEl(hotSec); return; }
  var c = e.target.closest('[data-cat]');
  if(c){ swapMenu(); setMode(false, c.dataset.cat); scrollToEl($('#cat-'+c.dataset.cat)); return; }
});
$('#cartBtn').addEventListener('click', function(){ openSheet(cartSheet); });
$('#cbGo').addEventListener('click', function(){ openSheet(cartSheet); });
$('#cartbar').addEventListener('click', function(e){ if(!e.target.closest('#cbGo')) openSheet(cartSheet); });
$('#goMenu').addEventListener('click', function(){ scrollToEl($('#menu')); });
$('#goHot').addEventListener('click', function(){ scrollToEl($('.table')); });

/* ---------- scroll behaviour ---------- */
var top=$('#top'), heroPh=$('.hero .ph'), ticking=false;
if('IntersectionObserver' in window){
  var footEl=$('#foot');
  if(footEl) new IntersectionObserver(function(en){
    document.body.classList.toggle('at-foot', en[0].isIntersecting);
  },{threshold:.08}).observe(footEl);
}

function onScroll(){
  var y = window.pageYOffset;
  top.classList.toggle('stuck', y > 40);
  if(!reduce && heroPh && y < window.innerHeight*1.1) heroPh.style.transform = 'translate3d(0,'+(y*0.28)+'px,0)';
  ticking=false;
}
window.addEventListener('scroll', function(){ if(!ticking){ ticking=true; requestAnimationFrame(onScroll); } }, {passive:true});
onScroll();

/* reveal rows + active chip */
var io = new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(en.isIntersecting){
      var rows = $$('.row', en.target);
      rows.forEach(function(r,i){ setTimeout(function(){ r.classList.add('in'); }, reduce?0:Math.min(i*26,300)); });
      io.unobserve(en.target);
    }
  });
}, {rootMargin:'0px 0px -8% 0px', threshold:0.05});
$$('#menu .sec').forEach(function(s){ io.observe(s); });

var catIO = new IntersectionObserver(function(entries){
  entries.forEach(function(en){
    if(en.isIntersecting && hotSec.style.display==='none'){
      var id = en.target.dataset.cat;
      $$('#catRail .chip').forEach(function(c){ c.classList.toggle('on', c.getAttribute('data-cat')===id); });
      var chip = $('#catRail .chip[data-cat="'+id+'"]');
      if(chip){ var rail=$('#catRail'); var left = chip.offsetLeft - rail.clientWidth/2 + chip.clientWidth/2; rail.scrollTo({left:left, behavior: reduce?'auto':'smooth'}); }
    }
  });
}, {rootMargin:'-45% 0px -50% 0px'});
$$('#menu .sec').forEach(function(s){ catIO.observe(s); });

/* ---------- embers ---------- */
(function(){
  if(reduce) return;
  var cv=$('#embers'), ctx=cv.getContext('2d'), hero=$('.hero'), W=0,H=0, parts=[], raf=0, running=true;
  function size(){ W=cv.width=hero.clientWidth*Math.min(devicePixelRatio||1,2); H=cv.height=hero.clientHeight*Math.min(devicePixelRatio||1,2); cv.style.width='100%'; cv.style.height='100%'; }
  function seed(){
    parts=[];
    for(var i=0;i<26;i++) parts.push({x:Math.random()*W, y:H*(0.35+Math.random()*0.65), r:(1+Math.random()*2.2)*(devicePixelRatio||1),
      vy:-(0.25+Math.random()*0.75)*(devicePixelRatio||1), vx:(Math.random()-0.5)*0.35, a:0.15+Math.random()*0.55, t:Math.random()*Math.PI*2});
  }
  function draw(){
    if(!running) return;
    ctx.clearRect(0,0,W,H);
    parts.forEach(function(p){
      p.y+=p.vy; p.x+=p.vx+Math.sin(p.t+=0.02)*0.25; p.a-=0.0018;
      if(p.y<-10||p.a<=0.02){ p.y=H+8; p.x=Math.random()*W; p.a=0.2+Math.random()*0.5; }
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.284);
      ctx.fillStyle='rgba(255,'+(120+Math.floor(Math.random()*40))+',60,'+p.a.toFixed(3)+')';
      ctx.fill();
    });
    raf=requestAnimationFrame(draw);
  }
  size(); seed(); draw();
  window.addEventListener('resize', function(){ size(); seed(); });
  var vis = new IntersectionObserver(function(e){ running = e[0].isIntersecting; if(running){ draw(); } else { cancelAnimationFrame(raf); } }, {threshold:0.01});
  vis.observe(hero);
})();

/* ---------- install banner ---------- */
(function(){
  var ib=$('#ib'), deferred=null;
  var dismissed = 0;
  try{ dismissed = +(localStorage.getItem('ameesa2-ib')||0); }catch(e){}
  var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred=e; });
  window.addEventListener('appinstalled', function(){ try{ localStorage.setItem('ameesa2-ib','9999999999999'); }catch(e){} ib.classList.remove('on'); });
  if(!standalone && Date.now()-dismissed > 14*864e5){
    setTimeout(function(){ ib.classList.add('on'); ib.setAttribute('aria-hidden','false'); }, 2600);
  }
  $('#ibX').addEventListener('click', function(){ ib.classList.remove('on'); try{ localStorage.setItem('ameesa2-ib', String(Date.now())); }catch(e){} });
  $('#ibYes').addEventListener('click', function(){
    if(deferred){ deferred.prompt(); deferred=null; return; }
    toast('من قائمة المتصفح اختار «إضافة للشاشة الرئيسية»');
  });
})();

/* ---------- init ---------- */
paintCartUI();
renderCart();
})();
if('serviceWorker' in navigator){ window.addEventListener('load', function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); }); }

/* ---------- modes: طبق فاضي / السفرة كاملة ---------- */
(function(){
  var m=document.getElementById('modes'); if(!m) return;
  m.addEventListener('click',function(e){
    var b=e.target.closest('[data-mode]'); if(!b) return;
    var mode=b.dataset.mode;
    swapMenu();
    document.body.classList.toggle('mode-full',mode==='full');
    m.querySelectorAll('[data-mode]').forEach(function(x){ x.classList.toggle('on',x===b); });
    var red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({top:0,behavior:red?'auto':'smooth'});
  });
})();
