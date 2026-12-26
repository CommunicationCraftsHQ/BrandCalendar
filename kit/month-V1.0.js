/* name="cc-tool-version" content="V1.0" — the kit's Month widget and Month chip. */
/* ══ CC SUITE KIT · MONTH WIDGET ═════════════════════════════════════
   V1.0 · 26 Dec 2026 · Chirag approved mockups "09 - Month widget live"
   and "03 - Month navigation options" (B2 top row + B1 grid).
   ONE month card for the Calendar page, Posts and the Sales Desk:
     · the month chip   December 2026 ▾   opens one box: year ‹ › and
       This month on top, twelve short months in 4 columns below.
       This month: red outline · the picked month: black.
     · the ⋯ menu      what shows on the calendar (switches), the side
       card (locked where it is compulsory), Hide where the card can hide.
   Loaded live from
     https://communicationcraftshq.github.io/BrandCalendar/kit/month.js
   Its look lives in cc-suite.css ("THE MONTH WIDGET", V71.4 Cusco).

   CCMonth.chip(n)                 → the chip's HTML (n = year*12 + month-1)
   CCMonth.pick(ev, el, n, onPick) → opens the box under el; onPick(n)
   CCMonth.menu(ev, btn, spec)     → the ⋯ menu (for tools without their own)
       spec = { show:[{l, on, lock, flip()}], side:{l, on, lock, flip()},
                extra:[{l, run()}] }
   CCMonth.close()                 → closes either box                  */
(function(root){
  "use strict";
  var M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
      F=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var cur=null;   /* the element whose box is open */
  function now(){ var t=new Date(); return t.getFullYear()*12+t.getMonth(); }
  function close(){
    var p=document.getElementById("ccm-pop"); if(p) p.remove();
    var q=document.getElementById("ccm-menu"); if(q) q.remove();
    if(cur&&cur.classList) cur.classList.remove("op"); cur=null;
  }
  function place(p,el,w){
    var r=el.getBoundingClientRect(), vw=document.documentElement.clientWidth;
    p.style.top=Math.min(r.bottom+6, window.innerHeight-60)+"px";   /* fixed, as the dashboards' ⋯ menu */
    p.style.left=Math.max(8,Math.min(r.left, vw-w-8))+"px";
  }
  function chip(n){
    return '<span class="ccm-chip" title="Change the month">'+F[n%12]+'<span class="ccm-yr">'+Math.floor(n/12)+'</span><i class="ccm-cv">\u25BE</i></span>';
  }
  function pick(ev,el,n,onPick){
    if(ev){ ev.preventDefault&&ev.preventDefault(); ev.stopPropagation&&ev.stopPropagation(); }
    if(cur===el&&document.getElementById("ccm-pop")){ close(); return; }
    close();
    var yr=Math.floor(n/12), p=document.createElement("div"); p.id="ccm-pop";
    function draw(){
      var h='<div class="ccm-yh"><span class="ccm-ar" data-y="-1" title="Previous year">\u2039</span><b>'+yr+'</b>'+
            '<span class="ccm-ar" data-y="1" title="Next year">\u203A</span><span class="ccm-sp"></span>'+
            '<span class="ccm-tm" data-a="'+now()+'">This month</span></div><div class="ccm-yg">';
      for(var i=0;i<12;i++){ var a=yr*12+i;
        h+='<span class="ccm-mo'+(a===n?" on":(a===now()?" now":""))+'" data-a="'+a+'">'+M[i]+'</span>'; }
      p.innerHTML=h+'</div>';
    }
    draw(); document.body.appendChild(p); place(p,el,262);
    p.addEventListener("click",function(e){
      e.stopPropagation();
      var y=e.target.closest("[data-y]"), a=e.target.closest("[data-a]");
      if(y){ yr+=Number(y.getAttribute("data-y")); draw(); return; }
      if(a){ var v=Number(a.getAttribute("data-a")); close(); if(onPick) onPick(v); }
    });
    el.classList.add("op"); cur=el;
  }
  function menu(ev,btn,spec){
    if(ev){ ev.preventDefault&&ev.preventDefault(); ev.stopPropagation&&ev.stopPropagation(); }
    if(cur===btn&&document.getElementById("ccm-menu")){ close(); return; }
    close(); spec=spec||{};
    var q=document.createElement("div"); q.id="ccm-menu"; q.className="dc-pop";
    var rows=[], h="";
    function row(o,i){ rows[i]=o;
      return '<div class="cr'+(o.lock?" lockd":"")+'" data-i="'+i+'"><span class="nm">'+o.l+'</span>'+
        (o.lock?'<span class="lk">always on</span><span class="tg on dis"></span>':'<span class="tg'+(o.on?" on":"")+'"></span>')+'</div>'; }
    var i=0;
    if(spec.show&&spec.show.length){ h+='<div class="ml">Show on the calendar</div>'; spec.show.forEach(function(o){ h+=row(o,i++); }); }
    if(spec.side){ h+='<div class="ml">Side card</div>'+row(spec.side,i++); }
    (spec.extra||[]).forEach(function(o,k){ h+='<div class="mi" data-x="'+k+'">'+o.l+'</div>'; });
    q.innerHTML=h; document.body.appendChild(q); place(q,btn,270);
    var r=btn.getBoundingClientRect(), vw=document.documentElement.clientWidth;
    q.style.left=Math.max(8,Math.min(r.right-270, vw-278))+"px";
    q.addEventListener("click",function(e){
      e.stopPropagation();
      var c=e.target.closest(".cr"), x=e.target.closest("[data-x]");
      if(x){ var o=spec.extra[Number(x.getAttribute("data-x"))]; close(); if(o&&o.run) o.run(); return; }
      if(!c||c.classList.contains("lockd")) return;
      var o2=rows[Number(c.getAttribute("data-i"))]; if(!o2) return;
      o2.on=!o2.on; var tg=c.querySelector(".tg"); if(tg) tg.classList.toggle("on",o2.on);
      if(o2.flip) o2.flip(o2.on);
    });
    btn.classList.add("op"); cur=btn;
  }
  if(typeof document!=="undefined"){
    document.addEventListener("click",function(){ if(cur) close(); });
    window.addEventListener("resize",function(){ if(cur) close(); });
    document.addEventListener("scroll",function(e){ if(!cur) return; var t=e.target;
      if(t&&t.closest&&t.closest("#ccm-pop,#ccm-menu")) return; close(); },true);
  }
  root.CCMonth={ VERSION:"V1.0", NAMES:F, SHORT:M, now:now, chip:chip, pick:pick, menu:menu, close:close };
})(typeof window!=="undefined"?window:this);
