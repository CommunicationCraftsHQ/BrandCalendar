/* name="cc-tool-version" content="V1.0" — the kit's Jump box. */
/* ══ CC SUITE KIT · JUMP BOX ═════════════════════════════════════════
   V1.0 · 2 Jan 2027 · Chirag approved the mock-up "Marketing Calendar jump box":
   "when I want to jump from one brand's one page to a specific page of a specific brand …
   how can we figure out some shortcuts to make this happen?"
   ⌘K (Ctrl K on Windows) opens one box. Part of a place and a page, in any order, then Enter:
   "euro posts", "tbh tasks", "posts mirwah". Before typing it lists the last pages, newest first,
   with the first one picked, so ⌘K then Enter goes back. Loaded live from
     https://communicationcraftshq.github.io/BrandCalendar/kit/jump.js

   CCJump.init({
     places: () => [{id, name}],            what can be jumped to (brands, in the Calendar)
     pages:  () => [{k, label, icon}],      the pages of a place, in the tool's own order
     here:   () => ({id, k}) or null,       where the person is now
     go:     (id, k) => {},                 the tool's own way there
     can:    () => true,                    false: the shortcut does nothing
     store:  "cc_jump_<person>",            where this browser keeps the recent pages
     placeholder: "Brand and page, like euro posts" })
   CCJump.open() · CCJump.close() · CCJump.seen()   seen(): call after a page is drawn; it keeps the recents
   CCJump.find(text, places, pages, here, recents)  the matching on its own, for the gate
   In a writing box ⌘K stays the link shortcut, as it was.                                        */
(function(root){
  "use strict";
  var VERSION="V1.0", S=null, el=null, res=[], sel=0, back=null, timer=0, KEEP=7;
  var CSS=[
    ".ccj-ov{position:fixed;inset:0;z-index:12000;background:rgba(13,13,13,.42);display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px}",
    ".ccj{width:100%;max-width:580px;max-height:70vh;background:#fff;border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden;display:flex;flex-direction:column;color:#0D0D0D;font-size:15px;line-height:1.45}",
    ".ccj-q{display:flex;align-items:center;gap:12px;padding:0 18px;border-bottom:1px solid #E8E6E1}.ccj-q>i{font-size:19px;color:#6B6B6B}",
    ".ccj-q input{flex:1;min-width:0;height:58px;border:0;outline:0;background:none;font:inherit;font-size:18px;color:inherit;padding:0;box-shadow:none}.ccj-q input::placeholder{color:#8A8880}",
    ".ccj-q button{min-height:36px;padding:0 8px;border:0;background:none;font:inherit;font-size:13px;color:#6B6B6B;cursor:pointer}",
    ".ccj-ls{overflow:auto;padding:8px}.ccj-h{font-size:12.5px;font-weight:600;color:#6B6B6B;padding:8px 12px 4px}.ccj-no{padding:22px 14px;color:#6B6B6B}",
    ".ccj-r{display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:6px 12px;border:0;border-radius:9px;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}",
    ".ccj-r[aria-selected=true]{background:#F4F2ED}.ccj-r i{font-size:18px;width:20px;text-align:center;color:#6B6B6B;flex:none}",
    ".ccj-r b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ccj-r span{color:#6B6B6B;white-space:nowrap}",
    ".ccj-r em{margin-left:auto;font-style:normal;font-size:12.5px;color:#6B6B6B;opacity:0}.ccj-r[aria-selected=true] em{opacity:1}"
  ].join("\n");
  function css(){ if(document.getElementById("ccj-css")) return; var s=document.createElement("style"); s.id="ccj-css"; s.textContent=CSS; document.head.appendChild(s); }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); }
  function words(s){ return String(s||"").toLowerCase().replace(/&/g," ").split(/[^a-z0-9]+/).filter(Boolean); }
  function flat(s){ return String(s||"").toLowerCase().replace(/[^a-z0-9]/g,""); }
  /* how well a typed word fits a name: its start, the start of any word in it, or its initials (tbh, cc) */
  function fit(w,n){ var k=words(n); if(flat(n).indexOf(w)===0) return 3;
    if(k.some(function(x){ return x.indexOf(w)===0; })) return 2;
    return w.length>1&&k.length>1&&k.map(function(x){ return x[0]; }).join("").indexOf(w)===0?2:0; }
  function find(text,places,pages,here,recents){
    var t=words(text), out=[]; if(!t.length) return out;
    places.forEach(function(b){ pages.forEach(function(p,pi){
      var sc=0, hb=false, hp=false;
      for(var i=0;i<t.length;i++){ var x=fit(t[i],b.name), y=fit(t[i],p.label);
        if(!x&&!y) return;
        if(y>x||(y&&hb&&!hp)){ hp=true; sc+=y; } else { hb=true; sc+=x; } }
      if(here&&!hp&&p.k===here.k) sc+=1.5;
      if(here&&!hb&&b.id===here.id) sc+=1.5;
      (recents||[]).some(function(r,ri){ if(r.id===b.id&&r.k===p.k){ sc+=1-ri*.1; return true; } return false; });
      out.push({s:sc,pi:pi,id:b.id,k:p.k,name:b.name,label:p.label,icon:p.icon});
    }); });
    return out.sort(function(a,b){ return b.s-a.s||String(a.name).localeCompare(String(b.name))||a.pi-b.pi; }).slice(0,8);
  }
  function read(){ try{ var x=JSON.parse(localStorage.getItem(S.store)||"[]"); return Array.isArray(x)?x:[]; }catch(e){ return []; } }
  function keep(x){ try{ localStorage.setItem(S.store,JSON.stringify(x.slice(0,KEEP))); }catch(e){} }
  function same(a,b){ return !!(a&&b&&a.id===b.id&&a.k===b.k); }
  function seen(){ if(!S) return; clearTimeout(timer);
    /* a beat later: going to another brand's Posts passes through its Plan, which nobody looked at */
    timer=setTimeout(function(){ var h=S.here(); if(!h) return; var x=read(); if(same(x[0],h)) return;
      keep([{id:h.id,k:h.k}].concat(x.filter(function(r){ return !same(r,h); }))); },350); }
  function recent(){ var h=S.here(), pl={}, pg={}; S.places().forEach(function(b){ pl[b.id]=b; }); S.pages().forEach(function(p){ pg[p.k]=p; });
    return read().filter(function(r){ return !same(r,h)&&pl[r.id]&&pg[r.k]; }).slice(0,6)
      .map(function(r){ return {id:r.id,k:r.k,name:pl[r.id].name,label:pg[r.k].label,icon:pg[r.k].icon}; }); }
  function draw(){
    var v=el.querySelector("input").value.trim(), ls=el.querySelector(".ccj-ls");
    res=v?find(v,S.places(),S.pages(),S.here(),read()):recent(); sel=0;
    ls.innerHTML=res.length?(v?"":'<div class="ccj-h">Recent</div>')+res.map(function(r,i){
        return '<button type="button" class="ccj-r" role="option" id="ccj-o'+i+'" tabindex="-1" aria-selected="'+(i===0)+'" data-i="'+i+'"><i class="ti '+esc(r.icon)+'"></i><b>'+esc(r.name)+'</b><span>'+esc(r.label)+'</span><em>Enter</em></button>'; }).join("")
      :'<div class="ccj-no">'+(v?"Nothing matches “"+esc(v)+"”.":"The pages you open will be listed here.")+"</div>";
    mark();
  }
  function mark(){ var rs=el.querySelectorAll(".ccj-r"); rs.forEach(function(b,i){ b.setAttribute("aria-selected",String(i===sel)); });
    el.querySelector("input").setAttribute("aria-activedescendant",rs.length?"ccj-o"+sel:""); if(rs[sel]&&rs[sel].scrollIntoView) rs[sel].scrollIntoView({block:"nearest"}); }
  function pick(i){ var r=res[i]; if(!r) return; var h=S.here(); close(); if(!same(r,h)) S.go(r.id,r.k); }
  function close(){ if(!el) return; el.remove(); el=null; if(back&&back.isConnected&&back.focus) try{ back.focus({preventScroll:true}); }catch(e){} back=null; }
  function open(){
    if(!S||el||!S.can()) return; css(); back=document.activeElement;
    el=document.createElement("div"); el.className="ccj-ov"; el.setAttribute("data-gate","ccj");
    el.innerHTML='<div class="ccj" role="dialog" aria-modal="true" aria-label="Jump to a page"><div class="ccj-q"><i class="ti ti-search"></i><input type="text" role="combobox" aria-expanded="true" aria-controls="ccj-ls" aria-label="'+esc(S.placeholder||"Where to")+'" placeholder="'+esc(S.placeholder||"Where to")+'" autocomplete="off" spellcheck="false"><button type="button">Close</button></div><div class="ccj-ls" id="ccj-ls" role="listbox" aria-label="Pages"></div></div>';
    document.body.appendChild(el);
    var q=el.querySelector("input");
    q.addEventListener("input",draw);
    el.querySelector(".ccj-q button").addEventListener("click",close);
    el.addEventListener("mousedown",function(e){ if(e.target===el) close(); });
    el.addEventListener("click",function(e){ e.stopPropagation(); var b=e.target.closest(".ccj-r"); if(b) pick(Number(b.dataset.i)); });
    el.addEventListener("mousemove",function(e){ var b=e.target.closest(".ccj-r"); if(b&&Number(b.dataset.i)!==sel){ sel=Number(b.dataset.i); mark(); } });
    draw(); q.focus();
  }
  /* on window, before the page's own shortcuts: while the box is open every key belongs to it */
  function keys(e){
    if(!S) return; var k=String(e.key||"");
    if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&!e.altKey&&k.toLowerCase()==="k"){
      if(!el&&e.target&&e.target.isContentEditable) return;      /* a writing box: ⌘K adds a link */
      if(!el&&!S.can()) return;
      e.preventDefault(); e.stopPropagation(); el?close():open(); return; }
    if(!el) return;
    if(k==="Escape"){ e.preventDefault(); close(); }
    else if(k==="ArrowDown"||k==="ArrowUp"){ e.preventDefault(); if(res.length){ sel=(sel+(k==="ArrowDown"?1:-1)+res.length)%res.length; mark(); } }
    else if(k==="Enter"){ if(e.target&&e.target.tagName==="BUTTON"&&!e.target.classList.contains("ccj-r")) { e.stopPropagation(); return; } if(e.isComposing) return; e.preventDefault(); pick(sel); }
    else if(k==="Tab"){ e.preventDefault(); var q=el.querySelector("input"); (document.activeElement===q?el.querySelector(".ccj-q button"):q).focus(); }
    e.stopPropagation();
  }
  function init(spec){ S=spec; if(!root.__ccjKeys){ root.__ccjKeys=true; root.addEventListener("keydown",keys,true); } seen(); }
  root.CCJump={VERSION:VERSION,init:init,open:open,close:close,seen:seen,find:find};
})(typeof window!=="undefined"?window:globalThis);
