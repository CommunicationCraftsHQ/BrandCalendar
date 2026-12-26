/* name="cc-tool-version" content="V1.1" — the kit's Chat, the Chat variation of Conversation V1.1. */
/* ══ CC SUITE KIT · CHAT ═════════════════════════════════════════════
   V1.1 · 27 Dec 2026 · the 1:1 team chat, ONE copy for every tool.
   Until V1.1 the chat lived twice, word for word: inside the Marketing
   Calendar (blocks cht-css / cht-js) and in cc-suite/ui/team-chat.js for
   the other tools. Both are now this file, loaded live from
     https://communicationcraftshq.github.io/BrandCalendar/kit/chat.js
   The messages are drawn by kit/conversation.js, variation "chat"
   (everything in Conversation, without attachments or file upload).

   Each tool starts it once with a HOST:
     CCChat.start({
       sb:()=>client, me:()=>({id,email,role}), people:()=>[...],
       personById(id), pfUrl(path), pageOpen(key), escHtml(s),
       toast(msg,kind), closeAllPops(), showDiag(), version:()=>"V124.9 Lisbon",
       render(html)  → html   the tool's reader for a stored message body
       compose:{ mount(el,{onSend,initial,onInput}) → {value,set,clear,focus} }
       layer:"top"            the tools whose side panel sits on layer 500
     })
   Same tables, same live updates, same pop-ups as before. Old messages
   (plain text) read exactly as they did; new ones keep their formatting. */
(function(root){
  "use strict";
  var CHAT_CSS = "\n/* V122.9 CAPPADOCIA \u00b7 TEAM CHAT (Chirag, 12 Dec 2026, mockup \"07 - Team chat\", pick V2; earlier 06: C3 Sage + icon 4).\n   One-to-one, text and links only (SQL 202). A Chats row sits above the account block where the version line was;\n   the version is the last row of the account menu. Clicking Chats opens a light-green card that grows upward from the\n   button, only as tall as the chats need (6 rows, then it scrolls); clicking Chats again closes it. The panel itself\n   keeps its colour. A chat opens as a clean window beside the panel.\n   V122.10 (mockups 08/09, picks N1 + U1): rows show only the name and the time, on one line; a long name ends with \u2026\n   and shows in full on hover; while a chat is unread the red count takes the time's place. Names are the display\n   name from Your profile (else the sign-in name tidied), photos where uploaded \u2014 the same as @tags.\n   V122.11 (mockup 10, pick M1): messages that come in while you are on another tab or app wait for you \u2014 on your\n   return they show as pop-ups at the top right, one per person, up to 3 (then \"and N more \u00b7 Open chats\"), and stay\n   until you close them or reply. A link ?chat=<id> (used by Mac/Windows/phone alerts) opens that chat.\n   V122.12: the same pop-ups also appear when the Calendar opens (or reloads) and chats are still unread.\n   V122.13: a click anywhere outside the chat window closes it (and the chat list); live pop-ups last 5 s;\n   pop-ups slide in from the right and slide out. */\nbody.cht-has #cc-ver{display:none!important}\n#cht-row{display:flex;align-items:center;gap:8px;margin:8px 0 8px;padding:8px 10px;border:1px solid var(--div,#E7E5E0);background:#fff;border-radius:9px;\n  font:inherit;font-size:13px;font-weight:600;color:var(--text,#0D0D0D);cursor:pointer;width:100%;box-sizing:border-box;text-align:left;flex:none}\n#cht-row:hover{border-color:#CFCBC2}\n#cht-row i{font-size:16px}\n#cht-row .t{flex:1}\n#cht-row b{background:var(--acc,#D62828);color:#fff;border-radius:999px;padding:0 6px;font-size:11px;line-height:17px;min-width:17px;text-align:center;box-sizing:border-box}\n#cht-row b.zero{display:none}\n#cht-row.on{background:#0D0D0D;border-color:#0D0D0D;color:#fff}\n/* the card that grows upward from the Chats button (lives in <body>, positioned against the button) */\n#cht-side{position:fixed;z-index:415;display:none;flex-direction:column;background:#EEF5F0;border:1px solid #D8EADF;border-radius:12px;\n  box-shadow:0 -10px 30px rgba(0,0,0,.10),0 2px 6px rgba(0,0,0,.05);font-size:13px;color:var(--text,#0D0D0D);overflow:hidden}\n#cht-side.on{display:flex}\n.cht-find{border:1px solid #D8EADF;background:#fff;border-radius:8px;padding:6px 9px;font:inherit;font-size:12.5px;margin:8px 8px 2px;box-sizing:border-box;width:calc(100% - 16px)}\n.cht-find:focus{outline:none;border-color:#2E7D4F}\n.cht-list{overflow-y:auto;padding:6px;max-height:288px}\n.cht-list::-webkit-scrollbar{width:6px}.cht-list::-webkit-scrollbar-thumb{background:#C5DCCD;border-radius:999px}\n.cht-new{display:flex;gap:6px;align-items:center;padding:8px 12px;font:inherit;font-size:12px;font-weight:600;color:#2E7D4F;border:0;border-top:1px solid #D8EADF;background:none;cursor:pointer;text-align:left}\n.cht-new:hover{background:rgba(46,125,79,.06)}\n.cht-it{display:flex;gap:8px;align-items:center;padding:6px 6px;border-radius:9px;cursor:pointer;margin-bottom:2px}\n.cht-it:hover{background:rgba(46,125,79,.07)}\n.cht-it.on{background:#D8EADF}\n.cht-it .n{flex:1;min-width:0;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.cht-it.un .n{font-weight:800}\n.cht-it .r{display:flex;align-items:center;gap:4px;font-size:10.5px;color:var(--subtle,#A8A49B);flex:none}\n.cht-it .r b{background:var(--acc,#D62828);color:#fff;border-radius:999px;padding:0 5px;font-size:10.5px;line-height:16px;min-width:16px;text-align:center;box-sizing:border-box}\n.cht-it .r i{font-size:12px}\n.cht-sub{font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#2E7D4F;margin:8px 6px 4px}\n.cht-none{font-size:12px;color:var(--muted,#6B675F);padding:10px 6px}\n.cht-av{width:26px;height:26px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:14px;background:#fff;position:relative}\n.cht-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}\n.cht-av.on::after{content:\"\";position:absolute;right:-1px;bottom:-1px;width:8px;height:8px;border-radius:50%;background:#2E9E5B;border:2px solid #fff}\n/* rail: only the icon and the count */\n@media(min-width:769px){\n  .layout.sd-rail>.sidebar #cht-row{width:40px;height:40px;padding:0;justify-content:center;position:relative;margin:6px auto}\n  .layout.sd-rail>.sidebar #cht-row .t{display:none}\n  .layout.sd-rail>.sidebar #cht-row b{position:absolute;top:-5px;right:-5px}\n}\n@media(max-width:768px){#cht-row,#cht-side,#cht-win{display:none!important}}\n/* the chat window */\n#cht-win{position:fixed;bottom:14px;width:400px;z-index:420;background:#fff;border:1px solid var(--div,#E7E5E0);border-radius:14px;\n  box-shadow:0 16px 44px rgba(0,0,0,.16);display:none;flex-direction:column;overflow:hidden;font-size:13.5px;color:var(--text,#0D0D0D)}\n#cht-win.on{display:flex}\n.cht-wh{display:flex;align-items:center;gap:10px;padding:11px 12px 11px 14px;border-bottom:1px solid #F1F0EC}\n.cht-wh .who{flex:1;min-width:0}\n.cht-wh .who b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.cht-wh .who span{font-size:11.5px;color:#2E9E5B;font-weight:600}\n.cht-ib{width:30px;height:30px;border:0;background:none;border-radius:8px;color:var(--muted,#6B675F);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:17px;flex:none}\n.cht-ib:hover{background:#F3F2EF;color:var(--text,#0D0D0D)}\n.cht-ib.on{color:var(--acc,#D62828)}\n.cht-msgs{flex:1;overflow-y:auto;min-height:0;padding:12px 16px 8px}\n.cht-msgs::-webkit-scrollbar{width:10px}.cht-msgs::-webkit-scrollbar-track{background:#F6F5F2}.cht-msgs::-webkit-scrollbar-thumb{background:#CFCBC2;border-radius:999px;border:2px solid #F6F5F2}\n.cht-day{text-align:center;font-size:10.5px;color:var(--subtle,#A8A49B);margin:4px 0 12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}\n.cht-m{display:flex;flex-direction:column;align-items:flex-start;margin-bottom:10px;position:relative}\n.cht-m.me{align-items:flex-end}\n.cht-bub{background:#fff;border:1px solid #E9E7E2;border-radius:12px;padding:8px 12px;max-width:290px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.4}\n.cht-m.me .cht-bub{background:#FFF1EF;border-color:#FFF1EF}\n.cht-bub.del{color:var(--subtle,#A8A49B);font-style:italic}\n.cht-bub a{color:#2B5FB0;text-decoration:none;font-weight:600}.cht-bub a:hover{text-decoration:underline}\n.cht-tm{font-size:10.5px;color:var(--subtle,#A8A49B);margin-top:3px}\n.cht-bw{display:flex;align-items:center;gap:2px;max-width:100%}\n.cht-dots{border:0;background:none;color:var(--subtle,#A8A49B);cursor:pointer;font-size:16px;opacity:0;padding:2px 4px;flex:none}\n.cht-m.me:hover .cht-dots{opacity:1}\n.cht-menu{position:absolute;z-index:5;top:100%;right:0;margin-top:-12px;background:#fff;border:1px solid var(--div,#E7E5E0);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.14);width:150px;font-size:13px}\n.cht-menu div{padding:7px 12px;cursor:pointer}.cht-menu div:hover{background:#F6F5F2}.cht-menu .x{color:var(--acc,#D62828);border-top:1px solid #F1F0EC}\n.cht-empty{padding:30px 18px;color:var(--subtle,#A8A49B);text-align:center;font-size:13px}\n.cht-editing{font-size:12px;color:var(--muted,#6B675F);padding:6px 16px 0;display:flex;gap:8px}\n.cht-editing a{color:var(--acc,#D62828);cursor:pointer;font-weight:700}\n.cht-comp{display:flex;gap:8px;padding:10px 12px 12px;align-items:flex-end}\n.cht-comp textarea{flex:1;border:1px solid var(--div,#E7E5E0);border-radius:20px;padding:9px 14px;font:inherit;font-size:13.5px;resize:none;max-height:120px;min-height:38px;box-sizing:border-box;line-height:1.4;overflow-y:hidden}\n.cht-comp textarea::-webkit-scrollbar{width:6px}.cht-comp textarea::-webkit-scrollbar-thumb{background:#CFCBC2;border-radius:999px}\n.cht-comp textarea:focus{outline:none;border-color:#CFCBC2}\n.cht-go{width:36px;height:36px;border-radius:50%;background:#0D0D0D;color:#fff;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none;font-size:16px;margin-bottom:1px}\n#cht-toast{position:fixed;right:18px;top:64px;width:340px;z-index:460;display:flex;flex-direction:column;gap:8px;pointer-events:none}\n.cht-pop{pointer-events:auto;background:#fff;border:1px solid var(--div,#E7E5E0);border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.16);padding:10px 12px;display:flex;gap:10px;font-size:13.5px}\n.cht-pop .t{font-size:11.5px;color:var(--subtle,#A8A49B)}.cht-pop .t b{color:var(--text,#0D0D0D)}\n.cht-pop .m{overflow-wrap:anywhere;margin-top:1px}\n.cht-pop .x{border:0;background:none;color:var(--subtle,#A8A49B);cursor:pointer;font-size:15px;align-self:flex-start;padding:0 2px}\n@keyframes cht-in{from{transform:translateX(calc(100% + 24px));opacity:0}to{transform:none;opacity:1}}\n.cht-pop,.cht-more{animation:cht-in .28s cubic-bezier(.2,.8,.2,1)}\n.cht-pop.out,.cht-more.out{transition:transform .26s ease-in,opacity .26s ease-in;transform:translateX(calc(100% + 24px));opacity:0;pointer-events:none}\n.cht-more{pointer-events:auto;background:#0D0D0D;color:#fff;border-radius:10px;padding:8px 12px;font-size:12.5px;font-weight:600;display:flex;justify-content:space-between;gap:10px;cursor:pointer}\n.cht-b{border:1px solid var(--div,#E7E5E0);background:#fff;border-radius:8px;padding:5px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;color:var(--text,#0D0D0D);display:inline-flex;align-items:center;gap:5px}\n#cht-ver-row .bnm{color:var(--subtle,#A8A49B);font-size:12px}\n";
  var EXTRA = "\n.cht-comp.cv-comp{display:block;padding:8px 12px 12px}\n.cht-msgs .ccv{padding:0}\n.ccv .th-m.tm.ccv-hl{background:#FFF6D6}\n";
  var going=false;
  root.CCChat={ VERSION:"V1.1", start:function(H){
    if(going||!H||typeof document==="undefined") return; going=true;
    if(window.CCConv&&CCConv.css) CCConv.css();
    if(!document.getElementById("cht-css")){ var st=document.createElement("style"); st.id="cht-css";
      st.textContent=CHAT_CSS+EXTRA+(H.layer==="top"?"\n#cht-side{z-index:515}#cht-win{z-index:520}#cht-toast{z-index:560}":""); document.head.appendChild(st); }
    var sb=H.sb(), ME=H.me()||{};
    var escHtml=H.escHtml, escAttr=H.escHtml, personById=H.personById, pfUrl=H.pfUrl, pageOpen=H.pageOpen;
    var toast=H.toast||function(){}, closeAllPops=H.closeAllPops||function(){}, showDiag=H.showDiag||function(){};
    var TOOL_VERSION=H.version?H.version():"";
    run();
    function run(){
  const CH={mode:false,list:[],ok:false,err:"",open:null,msgs:{},rx:{},reply:null,box:null,q:"",pick:false,edit:null,menu:null,chan:null,pres:null,online:new Set(),draft:{},stack:[],snap:null};
  /* a link from a Mac/Windows/phone alert: ?chat=<thread> — kept until the chat button is ready */
  try{ const q=new URLSearchParams(location.search), c=q.get("chat"); if(c) sessionStorage.setItem("cc_chat_open",c); }catch(e){}
  window.CHT=CH;
  const E=s=>escHtml(String(s==null?"":s)), A=s=>escAttr(String(s==null?"":s));
  const may=()=>{ try{ return !!(ME&&ME.id&&ME.role!=="client"&&typeof pageOpen==="function"&&pageOpen("page_chat")); }catch(e){ return false; } };
  const pp=id=>{ try{ return personById(id); }catch(e){ return null; } };
  /* the name a person chose in Your profile, else the sign-in handle tidied ("ekanshi.p" → "Ekanshi P") — as @tags do */
  const nm=id=>{ const p=pp(id); if(!p) return "Someone"; const d=String(p.dname||"").trim(); if(d) return d;
    const h=String(p.name||String(p.email||"").split("@")[0]||"Someone"); return h.replace(/[._-]+/g," ").replace(/\b\w/g,c=>c.toUpperCase()).trim(); };
  const face=id=>{ const p=pp(id); try{ if(p&&p.photo&&typeof pfUrl==="function"){ const u=pfUrl(p.photo); if(u) return `<img src="${A(u)}" alt="">`; } }catch(e){} return p&&p.emoji?E(p.emoji):"·"; };
  const av=(id,cls)=>`<div class="cht-av${CH.online.has(id)?" on":""}${cls?" "+cls:""}">${face(id)}</div>`;
  const day=d=>{ const x=new Date(d), t=new Date(); const y=new Date(t); y.setDate(t.getDate()-1);
    if(x.toDateString()===t.toDateString()) return "Today"; if(x.toDateString()===y.toDateString()) return "Yesterday";
    return x.toLocaleDateString("en-GB",{day:"numeric",month:"short"}); };
  const hm=d=>new Date(d).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
  const when=d=>{ const k=day(d); return k==="Today"?hm(d):k; };
  const link=t=>E(t).replace(/(https?:\/\/[^\s<]+)/g,u=>{ const h=u.replace(/&amp;/g,"&"); let host=h; try{ host=new URL(h).hostname.replace(/^www\./,""); }catch(e){}
    return `<a href="${A(h)}" target="_blank" rel="noopener" title="${A(h)}"><i class="ti ti-link"></i> ${E(host)}</a>`; });
  const unreadChats=()=>CH.list.filter(c=>c.unread>0).length;
  const side=()=>document.querySelector("aside.sidebar");
  const winOn=()=>{ const w=document.getElementById("cht-win"); return !!(w&&w.classList.contains("on")); };

  function badge(){ const b=document.getElementById("cht-n"); if(!b) return; const n=unreadChats(); b.textContent=n>99?"99+":n; b.classList.toggle("zero",!n); }
  async function loadList(){
    try{ const r=await sb.rpc("chat_list"); if(r.error) throw r.error; CH.list=r.data||[]; CH.ok=true; CH.err=""; }
    catch(e){ CH.err=/chat_list|function|schema cache/i.test(String(e.message||e))?"Needs the database update (file 202).":"Could not load chats — "+String(e.message||e); }
    badge(); if(CH.mode) drawSide(); if(winOn()) drawHead();
  }
  async function loadMsgs(tid){
    const r=await sb.from("chat_messages").select("*").eq("thread_id",tid).order("created_at",{ascending:false}).limit(200);
    if(r.error){ toast("Could not load the chat — "+r.error.message,"err"); return; }
    CH.msgs[tid]=(r.data||[]).reverse();
    await loadRx(CH.msgs[tid].map(m=>m.id));
  }
  /* V1.1 — reactions come with the messages (chat_reactions, SQL 254); a database without the table draws none */
  async function loadRx(ids){
    if(!ids.length) return;
    try{ const r=await sb.from("chat_reactions").select("message_id,user_id,emoji").in("message_id",ids);
      if(r.error) return; ids.forEach(id=>{ CH.rx[id]=[]; }); (r.data||[]).forEach(x=>{ (CH.rx[x.message_id]=CH.rx[x.message_id]||[]).push(x); }); }catch(e){}
  }

  /* ── the Chats row, the list inside the panel, the window ── */
  function mount(){
    const s=side(), acct=document.getElementById("acct-block")||(s&&(s.querySelector(":scope > .cc-ver")||s.querySelector(":scope > .acct"))); if(!s||!acct) return;
    document.body.classList.add("cht-has");
    if(!document.getElementById("cht-row")){
      acct.insertAdjacentHTML("beforebegin",`<button id="cht-row" onclick="chtToggle(event)" title="Chats"><i class="ti ti-message-2"></i><span class="t">Chats</span><b id="cht-n" class="zero">0</b></button>`);
      badge();
    }
    if(!document.getElementById("cht-win")) document.body.insertAdjacentHTML("beforeend",`<div id="cht-side" onclick="event.stopPropagation()"></div><div id="cht-win" onclick="event.stopPropagation()"></div><div id="cht-toast" onclick="event.stopPropagation()"></div>`);
    verRow();
    if(!CH.chan){ listen(); presence(); loadList().then(()=>{ deepOpen(); openPops(); }); }
  }
  /* on opening the Calendar: a pop-up that stays for every chat still unread (not muted, not the one just opened) */
  function openPops(){
    try{ CH.list.filter(c=>c.unread>0&&!c.muted&&c.last_sender!==ME.id&&!(winOn()&&CH.open===c.thread_id))
      .sort((a,b)=>String(a.last_at).localeCompare(String(b.last_at)))
      .forEach(c=>pop({tid:c.thread_id,sender:c.other,body:c.last_deleted?"Message deleted":c.last_body,at:c.last_at,n:c.unread},true)); }catch(e){}
  }
  function deepOpen(){
    let tid=""; try{ tid=sessionStorage.getItem("cc_chat_open")||""; sessionStorage.removeItem("cc_chat_open"); }catch(e){}
    try{ const u=new URL(location.href); if(u.searchParams.has("chat")){ u.searchParams.delete("chat"); u.searchParams.delete("reply"); history.replaceState(history.state,"",u.pathname+(u.search||"")+u.hash); } }catch(e){}
    if(tid&&CH.list.find(c=>c.thread_id===tid)) chtOpen(tid);
  }
  /* the alert helper, when the Calendar is already open, sends the link instead of reloading */
  try{ if(navigator.serviceWorker) navigator.serviceWorker.addEventListener("message",e=>{ const d=e.data||{}; if(d.type!=="cc-open"||!d.url) return;
    try{ const t=new URL(d.url).searchParams.get("chat"); if(t){ try{ sessionStorage.setItem("cc_chat_open",t); }catch(x){} loadList().then(deepOpen); } }catch(x){} }); }catch(e){}
  /* the version line leaves the panel and becomes the last row of the account menu (still opens data status) */
  function verRow(){
    const m=document.getElementById("acct-menu"); if(!m) return;
    let r=document.getElementById("cht-ver-row");
    if(!r){ m.insertAdjacentHTML("beforeend",`<div class="bpsep" id="cht-ver-sep"></div><div class="brow" id="cht-ver-row" onclick="closeAllPops();showDiag()" title="Click for data status"><i class="ti ti-info-circle"></i><span class="bnm"></span></div>`); r=document.getElementById("cht-ver-row"); }
    const t=String((H.version?H.version():TOOL_VERSION)).split(":")[0].trim(); const b=r.querySelector(".bnm"); if(b&&b.textContent!==t) b.textContent=t;
  }
  function setMode(on){
    CH.mode=on; const c=document.getElementById("cht-side"), r=document.getElementById("cht-row"); if(!c) return;
    c.classList.toggle("on",on); if(r) r.classList.toggle("on",on);
    if(on){ CH.q=""; CH.pick=false; loadList(); drawSide(); } else chtClose();
    place();
  }
  window.chtToggle=function(e){ if(e) e.stopPropagation(); setMode(!CH.mode); };
  /* a click elsewhere closes the card, but not while a chat window is open */
  /* a press anywhere outside the chat parts closes the window and the list (pressed, not released, so selecting
     text in the window and letting go outside does not close it) */
  document.addEventListener("mousedown",e=>{ if(!CH.mode&&!winOn()) return; const t=e.target; if(t.closest&&t.closest("#cht-side,#cht-row,#cht-win,#cht-toast")) return; setMode(false); },true);
  function drawSide(){
    const el=document.getElementById("cht-side"); if(!el) return;
    const keepFocus=document.activeElement&&document.activeElement.classList.contains("cht-find");
    const showFind=CH.pick||CH.q||CH.list.length>5;
    el.innerHTML=`${showFind?`<input class="cht-find" placeholder="Find a person" value="${A(CH.q)}" oninput="chtQ(this.value)">`:""}
      <div class="cht-list">${listHtml()}</div>
      <button class="cht-new" onclick="chtNew()"><i class="ti ti-${CH.pick?"arrow-left":"plus"}"></i>${CH.pick?"Back to chats":"New chat"}</button>`;
    if(keepFocus||CH.focusFind){ const f=el.querySelector(".cht-find"); if(f){ f.focus(); f.setSelectionRange(f.value.length,f.value.length); } CH.focusFind=false; }
    place();
  }
  function listHtml(){
    if(CH.err) return `<div class="cht-none">${E(CH.err)}</div>`;
    if(!CH.ok) return `<div class="cht-none">Loading…</div>`;
    const q=CH.q.trim().toLowerCase();
    const hay=id=>{ const p=pp(id)||{}; return (nm(id)+" "+(p.name||"")+" "+(p.email||"")).toLowerCase(); };
    const rows=CH.pick?[]:CH.list.filter(c=>!q||hay(c.other).includes(q));
    let h=rows.map(c=>{ const n=nm(c.other);
      return `<div class="cht-it${c.unread?" un":""}${CH.open===c.thread_id&&winOn()?" on":""}" onclick="chtOpen('${A(c.thread_id)}')" title="${A(n)}">${av(c.other)}<div class="n">${E(n)}</div>
        <div class="r">${c.unread?`<b>${c.unread>99?"99+":c.unread}</b>`:`${c.muted?`<i class="ti ti-bell-off" title="Muted"></i>`:""}<span>${E(when(c.last_at))}</span>`}</div></div>`; }).join("");
    if(CH.pick||q){
      const has=new Set(CH.list.map(c=>c.other));
      const ppl=H.people().filter(p=>p.id&&p.id!==ME.id&&p.role!=="client"&&(p.role==="admin"||p.role==="team"||!p.role)&&!has.has(p.id))
        .filter(p=>!q||hay(p.id).includes(q))
        .sort((a,b)=>nm(a.id).localeCompare(nm(b.id))).slice(0,80);
      if(ppl.length) h+=`<div class="cht-sub">${CH.pick&&!q?"START A CHAT":"OTHER PEOPLE"}</div>`+ppl.map(p=>`<div class="cht-it" onclick="chtStart('${A(p.id)}')" title="${A(nm(p.id))}">${av(p.id)}<div class="n">${E(nm(p.id))}</div></div>`).join("");
    }
    if(!h) h=`<div class="cht-none">${q?"Nobody matches.":"No chats yet. Start one with New chat."}</div>`;
    return h;
  }
  window.chtQ=v=>{ CH.q=v; const l=document.querySelector("#cht-side .cht-list"); if(l) l.innerHTML=listHtml(); };
  window.chtNew=()=>{ CH.pick=!CH.pick; CH.q=""; CH.focusFind=true; drawSide(); };
  window.chtStart=async function(uid){
    const r=await sb.rpc("chat_open",{p_other:uid});
    if(r.error){ toast("Could not open the chat — "+r.error.message,"err"); return; }
    if(!CH.list.find(c=>c.thread_id===r.data)) CH.list.unshift({thread_id:r.data,other:uid,unread:0,muted:false,last_at:new Date().toISOString(),last_body:""});
    CH.pick=false; CH.q=""; chtOpen(r.data);
  };
  /* the card sits on top of the Chats button (or beside it when the panel is a thin rail);
     the window sits beside the panel, or beside the card on the rail */
  function place(){
    const s=side(), row=document.getElementById("cht-row"), c=document.getElementById("cht-side"), w=document.getElementById("cht-win"); if(!s||!row) return;
    const sr=s.getBoundingClientRect(), rr=row.getBoundingClientRect(), rail=rr.width<80;
    let right=sr.right;
    if(c&&CH.mode){
      if(rail){ c.style.left=Math.round(sr.right+8)+"px"; c.style.width="240px"; c.style.bottom=Math.round(window.innerHeight-rr.bottom)+"px"; right=sr.right+8+240; }
      else { c.style.left=Math.round(rr.left)+"px"; c.style.width=Math.round(rr.width)+"px"; c.style.bottom=Math.round(window.innerHeight-rr.top+8)+"px"; }
      const l=c.querySelector(".cht-list"); if(l) l.style.maxHeight=Math.max(140,Math.min(288,rr.top-90-(c.offsetHeight-l.offsetHeight)))+"px";
    }
    if(w){ w.style.left=Math.round(right+14)+"px"; w.style.height=Math.max(360,Math.min(620,window.innerHeight-90))+"px"; }
  }
  window.addEventListener("resize",()=>{ if(CH.mode||winOn()) place(); });
  window.chtOpen=function(tid){
    try{ unpop(tid); }catch(e){}
    if(!CH.mode) setMode(true);
    CH.open=tid; CH.edit=null; CH.menu=null;
    const w=document.getElementById("cht-win"); if(!w) return; w.classList.add("on"); place();
    drawWin(true); drawSide();
    loadMsgs(tid).then(()=>{ if(CH.open===tid){ drawWin(true); markRead(tid); } });
  };
  function chtClose(){ const w=document.getElementById("cht-win"); if(w) w.classList.remove("on"); CH.open=null; CH.edit=null; CH.menu=null; if(CH.mode) drawSide(); }
  window.chtClose=chtClose;
  document.addEventListener("keydown",e=>{ if(e.key!=="Escape") return; if(winOn()){ if(CH.menu){ CH.menu=null; keepScroll(drawBody); } else chtClose(); } else if(CH.mode) setMode(false); });
  const cur=()=>CH.list.find(x=>x.thread_id===CH.open)||{};
  function headHtml(){
    const c=cur(), o=c.other;
    return `${av(o)}<div class="who"><b>${E(nm(o))}</b>${CH.online.has(o)?`<span>active now</span>`:""}</div>
      <button class="cht-ib${c.muted?" on":""}" onclick="chtMute()" title="${c.muted?"Muted — no pop-ups. Click to unmute":"Mute this chat"}"><i class="ti ti-bell${c.muted?"-off":""}"></i></button>
      <button class="cht-ib" onclick="chtClose()" title="Close"><i class="ti ti-x"></i></button>`;
  }
  function drawHead(){ const h=document.querySelector("#cht-win .cht-wh"); if(h) h.innerHTML=headHtml(); }
  /* V1.1 — THE MESSAGES ARE THE KIT'S CONVERSATION, Chat variation (no attachments). A message saved
     before V1.1 is plain text and is drawn exactly as it was (links as chips); a message written in the
     writing box is stored as its cleaned HTML and drawn by the tool's own reader. */
  const isHtml=s=>/<\/?(b|strong|i|em|u|ul|ol|li|a|br|p|div|span)\b/i.test(String(s||""));
  const plainOf=s=>{ const x=String(s||""); if(!isHtml(x)) return x; const d=document.createElement("div"); d.innerHTML=x.replace(/<br\s*\/?>/gi," ").replace(/<\/(p|div|li)>/gi," "); return (d.textContent||"").replace(/\s+/g," ").trim(); };
  const RX3=["👍","❤️","🙏"];
  function bodyHtml(){
    const c=cur(), ms=CH.msgs[CH.open]||null;
    if(!ms) return `<div class="cht-empty">Loading…</div>`;
    if(!ms.length) return `<div class="cht-empty">Say hello to ${E(nm(c.other))}.</div>`;
    if(!window.CCConv) return `<div class="cht-empty">The conversation could not load. Reload the page.</div>`;
    const mine=ms.filter(m=>m.sender===ME.id&&!m.deleted_at), lastMine=mine[mine.length-1];
    const marks=[]; let last="";
    ms.forEach(m=>{ const d=day(m.created_at); if(d!==last){ last=d; marks.push({at:m.created_at,label:d}); } });
    const rows=ms.map(m=>Object.assign({},m,{author_id:m.sender,author_kind:"team"}));
    const host={esc:E,attr:A,marks:()=>marks,
      who:m=>nm(m.sender), face:m=>`<span class="th-av">${face(m.sender)}</span>`, when:d=>hm(d),
      body:s=>isHtml(s)?H.render(s):link(s),
      special:m=>m.deleted_at?`<div class="th-m tm${m.sender===ME.id?" me":""}" data-mid="${A(m.id)}"><div class="tm-who"><span class="th-av">${face(m.sender)}</span><b>${E(nm(m.sender))}</b><span class="th-when">${hm(m.created_at)}</span></div><div class="tm-b"><div class="th-t del">Message deleted</div></div></div>`:"",
      reply:m=>{ if(!m.reply_to) return {quote:"",rest:m.body};
        const q=ms.find(x=>x.id===m.reply_to);
        return {quote:q?`<div class="tm-q tm-qm" onclick="chtJump('${A(q.id)}')" title="Go to the message"><span><b>${E(nm(q.sender))}</b> ${E(q.deleted_at?"Message deleted":plainOf(q.body).slice(0,140))}</span></div>`:"",rest:m.body}; },
      rx:m=>({list:(CH.rx[m.id]||[]).map(r=>({emoji:r.emoji,actor_name:nm(r.user_id)})), mine:e=>(CH.rx[m.id]||[]).some(r=>r.user_id===ME.id&&r.emoji===e)}),
      canReact:m=>!m.deleted_at, react:RX3, shown:RX3,
      mine:m=>m.sender===ME.id&&!m.deleted_at, meSide:m=>m.sender===ME.id,
      tail:m=>(m.sender===ME.id&&lastMine&&m.id===lastMine.id&&c.other_read_at&&new Date(c.other_read_at)>=new Date(m.created_at))?" · Seen":"",
      act:{react:"chtReact",reply:"chtReply",edit:"chtEditStart",del:"chtDel"}, capsule:true};
    return `<div class="ccv">${CCConv.list(rows,host,CCConv.opts("chat"))}</div>`;
  }
  function drawBody(){ const b=document.querySelector("#cht-win .cht-msgs"); if(b) b.innerHTML=bodyHtml(); }
  function drawWin(toEnd){
    const w=document.getElementById("cht-win"); if(!w||!CH.open) return;
    const val=CH.edit?CH.edit.text:(CH.draft[CH.open]||"");
    const rq=CH.reply?(CH.msgs[CH.open]||[]).find(x=>x.id===CH.reply):null;
    w.innerHTML=`<div class="cht-wh">${headHtml()}</div><div class="cht-msgs">${bodyHtml()}</div>
      ${CH.edit?`<div class="cht-editing">Editing your message <a onclick="chtEditStop()">Cancel</a></div>`
        :rq?`<div class="cht-editing">Replying to ${E(nm(rq.sender))} <a onclick="chtReplyStop()">Cancel</a></div>`:""}
      <div class="cht-comp cv-comp"></div>`;
    const m=w.querySelector(".cht-msgs"); if(m&&toEnd) m.scrollTop=m.scrollHeight;
    const slot=w.querySelector(".cv-comp");
    try{ CH.box=H.compose.mount(slot,{onSend:()=>chtSend(),initial:isHtml(val)?val:E(val).replace(/\n/g,"<br>"),onInput:v=>{ if(!CH.edit) CH.draft[CH.open]=v; }}); CH.box.focus(); }catch(e){ CH.box=null; }
  }
  function keepScroll(fn){ const m=document.querySelector("#cht-win .cht-msgs"), top=m?m.scrollTop:0; fn(); const n=document.querySelector("#cht-win .cht-msgs"); if(n) n.scrollTop=top; }
  function atEnd(){ const b=document.querySelector("#cht-win .cht-msgs"); return !b||b.scrollHeight-b.scrollTop-b.clientHeight<80; }
  function refreshBody(){ if(atEnd()){ drawBody(); const b=document.querySelector("#cht-win .cht-msgs"); if(b) b.scrollTop=b.scrollHeight; } else keepScroll(drawBody); }
  async function markRead(tid){
    const c=CH.list.find(x=>x.thread_id===tid); if(c&&c.unread){ c.unread=0; badge(); if(CH.mode) drawSide(); }
    try{ await sb.rpc("chat_read",{p_thread:tid}); }catch(e){}
  }
  /* the box grows with the text; the +2 is its border, without it a stray scroll bar shows (the "vertical line", V122.9) */
  window.chtSend=async function(){
    const bx=CH.box; if(!bx) return; const v=String(bx.value()||"").trim(); if(!plainOf(v)&&!/<img/i.test(v)) return;
    if(v.length>4000){ toast("A message is up to 4000 characters","err"); return; }
    const tid=CH.open;
    if(CH.edit){ const id=CH.edit.id; const r=await sb.rpc("chat_edit",{p_msg:id,p_body:v});
      if(r.error||!r.data){ toast("Could not edit — "+(r.error?r.error.message:"not your message"),"err"); return; }
      const m=(CH.msgs[tid]||[]).find(x=>x.id===id); if(m){ m.body=v; m.edited_at=new Date().toISOString(); }
      CH.edit=null; keepScroll(()=>drawWin(false)); return; }
    const reply=CH.reply; bx.clear(); CH.draft[tid]="";
    const args={p_thread:tid,p_body:v}; if(reply) args.p_reply=reply;
    const r=await sb.rpc("chat_send",args);
    if(r.error){ bx.set(v); toast("Not sent — "+r.error.message,"err"); return; }
    if(reply){ CH.reply=null; drawWin(true); }
    const m=r.data; const arr=CH.msgs[tid]=CH.msgs[tid]||[]; if(m&&!arr.find(x=>x.id===m.id)) arr.push(m);
    drawBody(); const b=document.querySelector("#cht-win .cht-msgs"); if(b) b.scrollTop=b.scrollHeight; loadList();
  };
  /* V1.1 — the capsule's buttons */
  window.chtReact=async function(id,e){
    const list=CH.rx[id]=CH.rx[id]||[]; const i=list.findIndex(r=>r.user_id===ME.id&&r.emoji===e);
    if(i>-1) list.splice(i,1); else list.push({message_id:id,user_id:ME.id,emoji:e});
    keepScroll(drawBody);
    const r=await sb.rpc("chat_react",{p_msg:id,p_emoji:e});
    if(r.error){ toast("Could not react — "+r.error.message,"err"); await loadRx([id]); keepScroll(drawBody); }
  };
  window.chtReply=(ev,id)=>{ if(ev&&ev.stopPropagation) ev.stopPropagation(); CH.reply=id; CH.edit=null; keepScroll(()=>drawWin(false)); };
  window.chtReplyStop=()=>{ CH.reply=null; keepScroll(()=>drawWin(false)); };
  window.chtJump=id=>{ const el=document.querySelector(`#cht-win .th-m[data-mid="${CSS.escape(id)}"]`); if(el){ el.scrollIntoView({block:"center",behavior:"smooth"}); el.classList.add("ccv-hl"); setTimeout(()=>el.classList.remove("ccv-hl"),1200); } };
  window.chtMenu=(e,id)=>{ e.stopPropagation(); CH.menu=CH.menu===id?null:id; keepScroll(drawBody); };
  window.chtMenuClose=e=>{ if(CH.menu&&!(e.target.closest&&e.target.closest(".cht-menu,.cht-dots"))){ CH.menu=null; keepScroll(drawBody); } };
  window.chtEditStart=id=>{ const m=(CH.msgs[CH.open]||[]).find(x=>x.id===id); if(!m) return; CH.edit={id,text:m.body}; CH.reply=null; CH.menu=null; keepScroll(()=>drawWin(false)); };
  window.chtEditStop=()=>{ CH.edit=null; keepScroll(()=>drawWin(false)); };
  window.chtCopy=id=>{ const m=(CH.msgs[CH.open]||[]).find(x=>x.id===id); CH.menu=null; keepScroll(drawBody); try{ navigator.clipboard.writeText(m?m.body:""); toast("Copied"); }catch(e){} };
  window.chtDel=async function(id){
    CH.menu=null; if(!confirm("Delete this message? It shows as \"Message deleted\" for both of you.")){ keepScroll(drawBody); return; }
    const r=await sb.rpc("chat_delete",{p_msg:id}); if(r.error||!r.data){ toast("Could not delete — "+(r.error?r.error.message:"not your message"),"err"); return; }
    const m=(CH.msgs[CH.open]||[]).find(x=>x.id===id); if(m){ m.deleted_at=new Date().toISOString(); m.body=""; } keepScroll(drawBody); loadList();
  };
  window.chtMute=async function(){
    const c=CH.list.find(x=>x.thread_id===CH.open); const on=!(c&&c.muted);
    const r=await sb.rpc("chat_mute",{p_thread:CH.open,p_on:on}); if(r.error){ toast("Could not change — "+r.error.message,"err"); return; }
    if(c) c.muted=on; toast(on?"Muted — no pop-ups from this chat":"Unmuted"); drawHead(); if(CH.mode) drawSide();
  };
  /* ── live ── */
  function listen(){
    if(CH.chan) return;
    CH.chan=sb.channel("cc-chat-"+Date.now().toString(36))
      .on("postgres_changes",{event:"*",schema:"public",table:"chat_messages"},p=>{ try{ onMsg(p); }catch(e){} })
      .on("postgres_changes",{event:"*",schema:"public",table:"chat_reads"},p=>{ try{ onRead(p); }catch(e){} })
      .on("postgres_changes",{event:"*",schema:"public",table:"chat_reactions"},p=>{ try{ onRx(p); }catch(e){} })
      .subscribe();
  }
  /* who is online: each open Calendar tab says "I'm here" on one shared presence channel (no table, nothing stored) */
  function presence(){
    try{
      if(CH.pres) return;
      CH.pres=sb.channel("cc-chat-online",{config:{presence:{key:ME.id}}});
      CH.pres.on("presence",{event:"sync"},()=>{ try{ CH.online=new Set(Object.keys(CH.pres.presenceState()||{})); if(CH.mode) drawSide(); if(winOn()) drawHead(); }catch(e){} })
        .subscribe(s=>{ if(s==="SUBSCRIBED") CH.pres.track({at:Date.now()}).catch(()=>{}); });
    }catch(e){}
  }
  let lt=0;
  function soonList(){ clearTimeout(lt); lt=setTimeout(loadList,250); }
  function onMsg(p){
    const m=p.new||{}; if(!m.thread_id) return;
    const arr=CH.msgs[m.thread_id];
    if(arr){ const i=arr.findIndex(x=>x.id===m.id); if(i>-1) arr[i]=m; else if(p.eventType==="INSERT") arr.push(m); }
    const here=winOn()&&CH.open===m.thread_id;
    if(here) refreshBody();
    if(p.eventType==="INSERT"&&m.sender!==ME.id){
      if(here&&!away()) markRead(m.thread_id);
      else if(!away()){ const c=CH.list.find(x=>x.thread_id===m.thread_id); if(!(c&&c.muted)) pop({tid:m.thread_id,sender:m.sender,body:m.body,at:m.created_at,n:1},false); }
      /* away: nothing pops now — the return check below picks it up */
    }
    soonList();
  }
  function onRx(p){
    const x=p.eventType==="DELETE"?(p.old||{}):(p.new||{}); if(!x.message_id) return;
    const list=CH.rx[x.message_id]; if(!list) return;            /* a chat that is not loaded here */
    const i=list.findIndex(r=>r.user_id===x.user_id&&r.emoji===x.emoji);
    if(p.eventType==="DELETE"){ if(i>-1) list.splice(i,1); } else if(i<0) list.push(x);
    if(winOn()) keepScroll(drawBody);
  }
  function onRead(p){ const r=p.new||{}; if(r.user_id&&r.user_id!==ME.id){ const c=CH.list.find(x=>x.thread_id===r.thread_id); if(c){ c.other_read_at=r.read_at; if(winOn()&&CH.open===r.thread_id) keepScroll(drawBody); } } }
  /* ── pop-ups: one per person, newest at the bottom. A live one closes itself after 7 s; one you missed while
     away stays until you close it or reply ── */
  const away=()=>document.visibilityState!=="visible"||!document.hasFocus();
  function pop(it,sticky){
    const old=CH.stack.find(x=>x.tid===it.tid);
    if(old){ clearTimeout(old.timer); CH.stack=CH.stack.filter(x=>x!==old); it.sticky=sticky||old.sticky; if(!sticky&&old.sticky) it.n=(old.n||1)+1; } else it.sticky=!!sticky;
    CH.stack.push(it);
    if(!it.sticky) it.timer=setTimeout(()=>unpop(it.tid),5000);
    drawPops();
  }
  function unpop(tid){ const o=CH.stack.find(x=>x.tid===tid); if(o) clearTimeout(o.timer); CH.stack=CH.stack.filter(x=>x.tid!==tid); drawPops(); }
  /* each pop-up keeps its own box, so only a new one slides in and only a closing one slides out */
  function drawPops(){
    const t=document.getElementById("cht-toast"); if(!t) return;
    const show=CH.stack.slice(-3), more=CH.stack.length-show.length, keep=new Set(show.map(x=>x.tid));
    t.querySelectorAll(".cht-pop:not(.out)").forEach(el=>{ if(!keep.has(el.dataset.tid)) gone(el); });
    show.forEach((it,i)=>{
      const html=`${av(it.sender)}<div style="flex:1;min-width:0"><div class="t"><b>${E(nm(it.sender))}</b> · ${it.sticky?E(when(it.at)):"now"}${it.n>1?` · ${it.n} new`:""}</div>
        <div class="m">${E(plainOf(it.body).slice(0,160))}</div>
        <div style="margin-top:6px"><button class="cht-b" onclick="chtToastGo('${A(it.tid)}')">↵ Reply</button></div></div>
        <button class="x" onclick="chtPopX('${A(it.tid)}')" title="Close">×</button>`;
      let el=[...t.querySelectorAll(".cht-pop:not(.out)")].find(x=>x.dataset.tid===it.tid);
      if(!el){ el=document.createElement("div"); el.className="cht-pop"; el.dataset.tid=it.tid; t.appendChild(el); }
      if(el.dataset.h!==html){ el.innerHTML=html; el.dataset.h=html; }
      el.style.order=i;
    });
    let m=t.querySelector(".cht-more:not(.out)");
    if(more>0){ if(!m){ m=document.createElement("div"); m.className="cht-more"; m.onclick=()=>chtMoreGo(); t.appendChild(m); }
      m.style.order=9; m.innerHTML=`<span>and ${more} more while you were away</span><span>Open chats →</span>`; }
    else if(m) gone(m);
  }
  function gone(el){ el.classList.add("out"); setTimeout(()=>el.remove(),280); }
  window.chtPopX=tid=>unpop(tid);
  window.chtToastX=()=>{ CH.stack.filter(x=>!x.sticky).forEach(x=>unpop(x.tid)); };
  window.chtToastGo=tid=>{ unpop(tid); chtOpen(tid); };
  window.chtMoreGo=()=>{ CH.stack.forEach(x=>clearTimeout(x.timer)); CH.stack=[]; drawPops(); if(!CH.mode) setMode(true); };
  /* leaving: note how many unread each chat had. Coming back: every chat with more now gets a pop-up that stays.
     Works even if the browser held back the live messages while the tab was in the background. */
  function leave(){ if(CH.snap||!CH.ok) return; CH.snap={}; CH.list.forEach(c=>{ CH.snap[c.thread_id]=c.unread||0; }); }
  async function back(){
    if(!CH.snap||away()) return; const snap=CH.snap; CH.snap=null;
    await loadList();
    CH.list.filter(c=>c.unread>(snap[c.thread_id]||0)&&!c.muted&&c.last_sender!==ME.id&&!(winOn()&&CH.open===c.thread_id))
      .sort((a,b)=>String(a.last_at).localeCompare(String(b.last_at)))
      .forEach(c=>pop({tid:c.thread_id,sender:c.other,body:c.last_deleted?"Message deleted":c.last_body,at:c.last_at,n:c.unread},true));
    if(winOn()&&CH.open) markRead(CH.open);
  }
  document.addEventListener("visibilitychange",()=>{ if(!document.getElementById("cht-row")) return; if(away()) leave(); else back(); });
  window.addEventListener("blur",()=>{ if(document.getElementById("cht-row")) leave(); });
  window.addEventListener("focus",()=>{ if(document.getElementById("cht-row")) setTimeout(back,50); });
  /* start once the person and the page rights are known; re-check now and then in case the panel was redrawn */
  let started=false;
  setInterval(()=>{ try{ sb=H.sb(); ME=H.me()||{}; if(!sb||!ME||!ME.id||!may()) return; mount();
    if(!started&&document.getElementById("cht-row")){ started=true; setInterval(()=>{ if(document.visibilityState==="visible") loadList(); },120000); } }catch(e){} },1500);
    }
  }};
})(typeof window!=="undefined"?window:this);
