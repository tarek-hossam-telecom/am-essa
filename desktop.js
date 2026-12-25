/* ===== desktop helpers: hero action buttons + drag-to-scroll rails ===== */
/* Everything here is desktop-only; below 1024px it does nothing. */
(function(){
  'use strict';
  var mq = window.matchMedia('(min-width:1024px)');

  function shopData(){
    try{
      var el = document.getElementById('boot');
      if(!el) return {};
      var d = JSON.parse(el.textContent);
      return (d && d.shop) || {};
    }catch(e){ return {}; }
  }

  function addHeroCta(){
    var hero = document.getElementById('hero');
    if(!hero || hero.querySelector('.hero-cta')) return;
    var shop = shopData();
    var wa = String(shop.whatsapp || '').replace(/[^0-9]/g,'');
    var row = document.createElement('div');
    row.className = 'hero-cta';
    if(wa){
      var a = document.createElement('a');
      a.className = 'hcta primary';
      a.href = 'https://wa.me/' + wa;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'اطلب على واتساب';
      row.appendChild(a);
    }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'hcta ghost';
    b.textContent = 'شوف المنيو';
    b.addEventListener('click', function(){
      var first = document.querySelector('#menu .sec') || document.getElementById('menu');
      if(first) first.scrollIntoView({behavior:'smooth', block:'start'});
    });
    row.appendChild(b);
    var chips = hero.querySelector('.chips');
    if(chips && chips.parentNode){ chips.parentNode.insertBefore(row, chips.nextSibling); }
    else { hero.appendChild(row); }
  }

  var drag = null;
  function railOf(t){
    if(!t || t.nodeType !== 1) return null;
    if(t.closest('a,button,input')) return null;
    return t.closest('.rail');
  }
  document.addEventListener('pointerdown', function(e){
    if(!mq.matches || e.button !== 0) return;
    var r = railOf(e.target);
    if(!r) return;
    drag = {el:r, x:e.clientX, left:r.scrollLeft, moved:false,
            rtl:getComputedStyle(r).direction === 'rtl'};
  }, true);
  document.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.clientX - drag.x;
    if(Math.abs(dx) > 4) drag.moved = true;
    drag.el.scrollLeft = drag.rtl ? drag.left + dx : drag.left - dx;
  }, true);
  document.addEventListener('pointerup', function(){
    if(drag && drag.moved){
      var block = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', block, {capture:true, once:true});
      setTimeout(function(){ document.removeEventListener('click', block, true); }, 0);
    }
    drag = null;
  }, true);
  document.addEventListener('pointercancel', function(){ drag = null; }, true);

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', addHeroCta);
  } else {
    addHeroCta();
  }
})();
