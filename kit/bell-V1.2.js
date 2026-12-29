/* name="cc-tool-version" content="V1.2" — THE KIT · NOTIFICATIONS */
/* ══ THE KIT · NOTIFICATIONS — V1.2, 29 Dec 2026 ══════════════════════════════════════════
   Chirag, 28 Dec: "The notification tool across CC suite needs to work the same just like
   conversations. The current Marketing Calendar Notification is the base." Mock-up "01 -
   Notifications in every tool", approved the same day.
   ONE bell for every tool, loaded live from kit/bell.js. This file holds how it looks (the
   Calendar's own bell, unchanged), what goes in it, and how a click clears it.
     · fold / panel / row   the drawing. Items in, markup out. Knows no tool.
     · shoots               the one rule for shoot news (it was written twice, Calendar and Planner).
     · extras               reviews, review answers and Sales Desk tags, the same in every tool.
     · mount                the whole bell for a tool that has no message list of its own.
   The Calendar keeps its own live message list and hands it to panel(); every other tool mounts.
   ONE LINE PER CONVERSATION (his choice A): ten messages in a task are one line, "10 messages",
   one on the count, and one click clears them.
   V1.1 (mock-up 03, his choice B): the Marketing Calendar on top, then a block for every other tool
   with its own icon; a line starts with the brand, what it is about comes under it.
   V1.2 (Chirag, 29 Dec): "the tool that's open at the time should show their own messages on top".
   The open tool's block comes first, then the Calendar, then the rest. The first block does not fold.
   This file never reads a tool's globals. Read marks go to the tables the tools already used, so
   read in one tool is read in all. */
(function(root){
"use strict";
const VERSION="V1.2";
const OPTIONS=["reviews","mentions","messages","shoots","seen","readall","mute","settings"];
const LABELS={reviews:"Waiting for your review",mentions:"Mentions",messages:"Messages by brand",shoots:"Shoots",seen:"Seen, kept two days",readall:"Mark all read",mute:"Mute a brand",settings:"Alert settings"};
const VARIATIONS={
  full:{label:"Bell",off:[]},
  phone:{label:"Phone page",off:[]}
};
const CHANGES=[
  {v:"V1.2",on:"29 Dec 2026",what:"The tool that is open shows its own notifications on top, then the Marketing Calendar, then the others."},
  {v:"V1.1",on:"29 Dec 2026",what:"Marketing Calendar first, then a block for each other tool, which can be folded. Every line starts with the brand. Names read as names."},
  {v:"V1.0",on:"28 Dec 2026",what:"First version. The Marketing Calendar's bell for every tool: one line per conversation, reviews waiting for you on top, Sales Desk tags in the same list."}
];
const USED_IN=[
  {tool:"Marketing Calendar",colour:"#D62828",place:"Black bar",variation:"full",state:"live",note:""},
  {tool:"Marketing Calendar",colour:"#D62828",place:"Alerts page on a phone",variation:"phone",state:"live",note:"Same blocks and order"},
  {tool:"Sales Desk",colour:"#D23B2B",place:"Black bar",variation:"full",state:"live",note:""},
  {tool:"Production Planner",colour:"#0EA5A5",place:"Black bar",variation:"full",state:"live",note:"Also lists shoot notes, trashed shoots and missing reports"},
  {tool:"Client Centre",colour:"#2B6CB0",place:"Black bar",variation:"full",state:"own",note:"No bell yet, next step"},
  {tool:"People & Access",colour:"#4B5563",place:"Black bar",variation:"full",state:"own",note:"No bell yet, next step"},
  {tool:"Roster",colour:"#7C3AED",place:"Black bar",variation:"full",state:"own",note:"No bell yet, next step"},
  {tool:"Marketing Tech",colour:"#1F6F8B",place:"Black bar",variation:"full",state:"own",note:"No bell yet, next step"}
];

const BASE="https://communicationcraftshq.github.io/";
const CAL=BASE+"BrandCalendar/index.html", PLAN=BASE+"BrandCalendar/production/", SALES=BASE+"ProposalBank/index.html";
const GREY="#6B6B6B";
const low=s=>String(s||"").toLowerCase();
/* "ekanshi.p" reads as "Ekanshi P"; a name somebody chose is left alone */
const pretty=n=>{ n=String(n==null?"":n).trim(); return /^[a-z][a-z0-9]*([._-][a-z0-9]+)*$/.test(n)?n.split(/[._-]/).map(w=>w[0].toUpperCase()+w.slice(1)).join(" "):n; };
/* the tools a line can belong to, in the order the bell shows them; the third word is its icon's folder */
const TOOLS=[["cal","Marketing Calendar","marketing-calendar"],["sales","Sales Desk","proposal-bank"],["prod","Production Planner","production-planner"],["people","People & Access","cc-platform"]];
/* which tool this page is, from its address; a tool with no block of its own starts with the Calendar */
const HERE=(p=>/\/ProposalBank\//i.test(p)?"sales":/\/production\//i.test(p)?"prod":/\/app\.html/i.test(p)?"people":"cal")(String((root.location||{}).pathname||""));
const SHUT_KEY="cc-bell-shut";
const client=n=>({id:"client:"+low(n||"a prospect"),name:n||"A prospect",mute:false});
const M3=["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const STEP=50, MAX=200, KEEP_MS=2*864e5, EVERY_MS=120000;
const KEEP_KEY="cc-read-keep-men";
const EVERY=[["15","Every 15 min"],["60","Hourly"],["1440","Once a day"],["0","Never"]];
const PUSHES=[["all","All messages"],["mentions","Only my @mentions"],["off","Off"]];

/* ── words ── */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function timeLabel(iso){
  const d=new Date(iso); if(!iso||isNaN(d)) return "";
  const now=new Date(), yd=new Date(now); yd.setDate(now.getDate()-1);
  const t=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
  if(d.toDateString()===now.toDateString()) return "Today, "+t;
  if(d.toDateString()===yd.toDateString()) return "Yesterday, "+t;
  return M3[d.getMonth()+1]+" "+d.getDate()+", "+t;
}
function dayLabel(y,m,d){ if(!m||!d) return "a post";
  const wd=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(y||new Date().getFullYear(),m-1,d).getDay()];
  return wd+" "+d+" "+M3[m]; }
function plain(s){
  s=String(s==null?"":s);
  if(/<[a-z!/][^>]*>/i.test(s)) s=s.replace(/<(br|\/p|\/li|\/div)[^>]*>/gi," ").replace(/<[^>]+>/g,"");
  return s.replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
}
const REPLY=/^\s*\[\[(file|msg|chg|creative):[^\]]*\]\]/;
/* the message under the heading: its words, without the reply mark and without your own @name */
function quote(body,o){
  o=o||{}; const raw=String(body||""), rep=REPLY.exec(raw);
  let s=plain(raw.replace(REPLY,"")).replace(/\*\*|__/g,"");
  const hd=String(o.me||"").split("@")[0];
  if(hd) s=s.replace(new RegExp("(?:[\\p{Extended_Pictographic}\\uFE0F\\u200D]+\\s*)?@"+hd.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![\\w.-])","giu"),"");
  s=s.replace(/\s+/g," ").trim().replace(/^[,:;\-–—]\s*/,"");
  if(o.people) s=s.replace(/(^|[\s(\["'])@([A-Za-z0-9._-]+)/g,(m,p,h)=>{ const t=(/[._-]+$/.exec(h)||[""])[0], k=low(t?h.slice(0,-t.length):h), n=o.people[k]; return n?p+"@"+n+t:m; });
  if(s) return {text:s.slice(0,200),dim:false};
  if(rep) return {text:rep[1]==="file"?"Replied to a file":"Replied to a message",dim:true};
  return {text:o.mention?"Mentioned you":"Sent a file",dim:true};
}
function rich(t){
  const raw=String(t||""), re=/(https?:\/\/[^\s<]+[^\s<.,:;"')\]])/g; let out="", last=0, m;
  while((m=re.exec(raw))!==null){ const u=m[1], l=u.replace(/^https?:\/\//i,"").replace(/\/+$/,"");
    out+=esc(raw.slice(last,m.index))+'<a href="'+esc(u)+'" target="_blank" rel="noopener" class="fbl">'+esc(l.length>58?l.slice(0,55)+"…":l)+"</a>"; last=m.index+u.length; }
  return out+esc(raw.slice(last));
}

/* ── one line per conversation ──
   An item: {conv, group:{id,name,color,mute}, kind:"msg"|"review"|"news", tab, text, dim, html, who,
   client, mention, at, seenAt, stay, tag:{k,word,cam}, head, line, face, go|open, ids}.
   `stay` is a line only its own answer clears (a review, a ledger request, a missing report). */
function newer(a,b){ return new Date(a.at||0)>new Date(b.at||0); }
function fold(items){
  const m=new Map();
  (items||[]).forEach(it=>{
    const g=m.get(it.conv);
    if(!g){ m.set(it.conv,Object.assign({},it,{n:it.n||1,ids:(it.ids||[]).slice()})); return; }
    /* the line shows the newest message, or the newest that tags you */
    const take=(it.mention&&!g.mention)||(!!it.mention===!!g.mention&&newer(it,g));
    const n=g.n+(it.n||1), ids=g.ids.concat(it.ids||[]);
    m.set(it.conv,Object.assign({},take?it:g,{n,ids,mention:!!(g.mention||it.mention)}));
  });
  return [...m.values()].sort((a,b)=>((b.kind==="review")-(a.kind==="review"))||((b.mention?1:0)-(a.mention?1:0))||(new Date(b.at||0)-new Date(a.at||0)));
}
/* what "Mark all read" will clear: everything but the lines that wait for an answer */
const clears=(lines,keep)=>lines.filter(i=>!i.stay&&!(keep&&i.mention));
const word=(n,more)=>n+(more?"+":"");

/* ── the drawing ── */
function row(it,o){
  o=o||{}; const act=it.go?` onclick="${it.go}"`:` data-bell="open" data-k="${esc(it.conv)}"`;
  const tip=it.tip?` title="${esc(it.tip)}"`:"", news=it.kind==="news", rev=it.kind==="review", n=!o.seen&&it.n>1?it.n:0;
  const say=news?`<div class="nc-n"><span class="ntag k-${esc(it.tag.k)}">${esc(it.tag.word)}</span>${esc(it.line)}</div>`
    :rev&&!it.text?"":`<div class="nc-q${it.dim?" dim":""}">${it.html||(it.dim?esc(it.text):rich(it.text))}</div>`;
  return `<div class="nrow nc${o.seen?" seen":" unread"}${it.mention||rev?" men":""}${news?" nshoot":""}"${act}${tip}>
      ${o.grouped?"":`<div class="nc-b">${esc(it.group.name)}</div>`}<div class="nc-w${o.grouped?" top":""}">${esc(it.tab)}</div>
      ${say}
      <div class="nc-ft"><span class="who">${esc(pretty(it.who))}</span>${rev?'<span class="cnt">asked for your review</span>':""}${it.client?'<span class="nkind">· client</span>':""}${n?`<span class="cnt">· ${n} messages</span>`:""}${it.mention?'<span class="at">@ you</span>':""}${o.seen&&it.seenAt?`<span class="seenmark">· seen ${esc(timeLabel(it.seenAt))}</span>`:""}<span class="when">${esc(timeLabel(it.at))}</span></div>
    </div>`;
}
/* ── the blocks: the open tool first, the Calendar next, then every other tool that has something ── */
function byTool(lines){ const at=k=>k===HERE?0:k==="cal"?1:2;
  return TOOLS.slice().sort((a,b)=>at(a[0])-at(b[0])).map(t=>({k:t[0],name:t[1],lines:lines.filter(i=>(i.tool||"cal")===t[0])})).filter(b=>b.lines.length).map((b,i)=>{ if(!i) TOP=b.k; return Object.assign(b,{top:!i}); }); }
const shutNow=()=>{ try{ return JSON.parse(localStorage.getItem(SHUT_KEY)||"{}")||{}; }catch(e){ return {}; } };
/* only a block below the first one folds */
let TOP="";
const isShut=b=>{ const k=b.k||b; return k!==TOP&&!!shutNow()[k]; };
function flip(k){ const s=shutNow(); if(s[k]) delete s[k]; else s[k]=1; try{ localStorage.setItem(SHUT_KEY,JSON.stringify(s)); }catch(e){} }
function toolHead(b,act){
  const t=TOOLS.find(x=>x[0]===b.k), fold=!b.top, shut=isShut(b);
  return `<div class="nth${fold?" f":""}"${fold?`${act?` onclick="${act}"`:` data-bell="fold" data-k="${b.k}"`} role="button" aria-expanded="${!shut}"`:""}><img src="${BASE}BrandCalendar/icons/${t[2]}/favicon-48x48.png" alt="">${esc(b.name)}<span class="ngn">${b.lines.length}</span>${fold?`<i class="ti ti-chevron-${shut?"right":"down"}"></i>`:""}</div>`;
}
const opts=(list,v)=>list.map(([k,l])=>`<option value="${k}"${String(v)===k?" selected":""}>${l}</option>`).join("");
function settings(o){
  const list=(h,rows,w,to)=>rows&&rows.length?`<div class="npmuted"><div class="npmh">${h}</div>${rows.map(b=>`<div class="npmr"><span class="nm">${esc(b.name)}</span><button class="nword" data-bell="${to}" data-k="${esc(b.id)}">${w}</button></div>`).join("")}</div>`:"";
  return `<div class="npset">Settings</div>${list("Brands you follow",o.follow,"Unfollow","mute")}${list("Muted brands",o.muted,"Unmute","unmute")}`
    +(o.push==null?"":`<div class="npmail nppush"><i class="ti ti-device-mobile"></i><span class="nm">Pop-up alerts</span><select data-bell="push"${o.pushBusy?" disabled":""}>${opts(PUSHES,o.push)}</select></div>`)
    +(o.mail==null?"":`<div class="npmail"><i class="ti ti-mail"></i><span class="nm">Email me when tagged</span><select data-bell="mail">${opts(EVERY,o.mail)}</select></div>`);
}
/* the whole panel. o = {lines (folded), seen (folded), tab, more, full, muteWord, ...settings} */
function panel(o){
  const all=o.lines||[], tab=o.tab==="all"?"all":"mention", yours=i=>i.kind==="review"||!!i.mention, men=all.filter(yours),
        /* a kept @mention is still unread: it is not listed again as seen */
        still=new Set(men.map(i=>i.conv)), seen=(o.seen||[]).filter(i=>!still.has(i.conv));
  let h=`<div class="nphead"><b>Notifications</b>${all.length||o.more?'<span class="mark" data-bell="ask">Mark all read</span>':""}</div>`;
  const end=(o.more?(o.full?`<div class="npend">The latest ${MAX}. Older ones have left the bell.</div>`:`<div class="npmore" data-bell="more">Load ${STEP} more</div>`):"")+settings(o);
  if(!all.length&&!seen.length) return h+'<div class="npempty">Nothing waiting for you.</div>'+end;
  const t=(k,l,n,w)=>`<span class="ntab${tab===k?" on":""}${n?"":" zero"}" data-bell="tab" data-k="${k}">${l} <span class="c">${w||n}</span></span>`;
  h+=`<div class="ntabs">${t("mention","Mentions",men.length)}${t("all","All",all.length,word(all.length,o.more))}</div>`;
  const sec=(w,xs)=>xs.length?`<div class="nsec men">${w} · ${xs.length}</div>`+xs.map(i=>row(i)).join(""):"";
  byTool(tab==="all"?all:men).forEach(b=>{
    h+=toolHead(b); if(isShut(b)) return;
    h+=sec("Waiting for your review",b.lines.filter(i=>i.kind==="review"))+sec("Mentioned you",b.lines.filter(i=>i.kind!=="review"&&i.mention));
    const by=new Map(); b.lines.filter(i=>!yours(i)).forEach(i=>{ const g=by.get(i.group.id); if(g) g.push(i); else by.set(i.group.id,[i]); });
    by.forEach((xs,id)=>{ const g=xs[0].group, w=(o.muteWord&&o.muteWord(id))||"Mute";
      h+=`<div class="ngh">${esc(g.name)}${g.mute===false?"":`
      <button class="nmute" title="${esc(w)} ${esc(g.name)}" data-bell="mute" data-k="${esc(id)}"><i class="ti ti-bell-off"></i></button>`}
      <span class="ngn">${xs.length}</span></div>`+xs.map(i=>row(i,{grouped:true})).join(""); });
  });
  if(tab==="mention"){
    if(!men.length) h+='<div class="npempty">Nobody is waiting on you.</div>';
    if(seen.length) h+='<div class="nsec grey">Seen · kept two days</div>'+seen.map(i=>row(i,{seen:true})).join("");
  }else if(!all.length) h+='<div class="npempty">Nothing waiting for you.</div>';
  return h+end;
}
const keepOn=()=>{ try{ return localStorage.getItem(KEEP_KEY)!=="0"; }catch(e){ return true; } };
const keepSet=v=>{ try{ localStorage.setItem(KEEP_KEY,v?"1":"0"); }catch(e){} };
function readAsk(lines,more){
  const k=keepOn(), n=clears(lines,k).length;
  return `<div class="nrd nra"><div class="nra-hd">Mark all as read</div><div class="nra-sw${k?" on":""}" role="switch" aria-checked="${k}" data-bell="keep"><i class="ti ti-at"></i><span>Keep @mentions unread</span><span class="sw"></span></div>
    <button class="nra-go"${n||more?"":" disabled"} data-bell="readall"><i class="ti ti-checks"></i>${n?`Mark ${word(n,more)} as read`:more?"Mark older ones as read":"Nothing to mark"}</button></div>`;
}
/* one listener for the panel; on = {open(line,ev), tab, more, mute(id,on), push, mail, readall(keep), lines(), more()} */
function wire(el,on){
  if(el.__ccbell) { el.__ccbell=on; return; }
  el.__ccbell=on;
  const ask=()=>{ const o=el.__ccbell, hd=el.querySelector(".nphead"); if(hd) hd.insertAdjacentHTML("beforeend",readAsk(o.lines(),o.hasMore())); };
  const close=()=>{ const w=el.querySelector(".nrd"); if(w) w.remove(); return !!w; };
  el.addEventListener("click",ev=>{
    const o=el.__ccbell, t=ev.target.closest&&ev.target.closest("[data-bell]");
    if(ev.target.closest&&ev.target.closest("a.fbl")){ ev.stopPropagation(); return; }
    if(!t||!el.contains(t)){ if(!(ev.target.closest&&ev.target.closest(".nrd"))) close(); if(!(ev.target.closest&&ev.target.closest("[onclick]"))) ev.stopPropagation(); return; }
    const k=t.dataset.k, a=t.dataset.bell; if(t.tagName==="SELECT"){ ev.stopPropagation(); return; }
    ev.stopPropagation();
    if(a==="fold"){ flip(k); o.redraw(); }
    else if(a==="ask"){ if(!close()) ask(); }
    else if(a==="keep"){ keepSet(!keepOn()); close(); ask(); }
    else if(a==="readall"){ if(!t.disabled){ t.disabled=true; o.readall(keepOn()); } }
    else if(a==="tab") o.tab(k); else if(a==="more") o.more();
    else if(a==="mute") o.mute(k,true); else if(a==="unmute") o.mute(k,false);
    else if(a==="open") o.open(k,ev);
  });
  el.addEventListener("change",ev=>{ const s=ev.target.closest&&ev.target.closest("select[data-bell]"); if(s) el.__ccbell[s.dataset.bell](s.value); });
}

/* ── shoots: the one rule ──
   The person who ASKED hears it was scheduled or cancelled; whoever schedules hears a request came or
   was taken back. Unseen means the shoot moved after you last opened it (production_seen). */
const dated=p=>!!(p.date_year&&p.date_month&&p.date_day);
const SHOOT_WORDS={accepted:"Scheduled",cancelled:"Cancelled",asked:"Requested",withdrawn:"Withdrawn",trashed:"Trashed",status:"No status",report:"No report"};
function shootNews(p,o){
  if(!p) return []; o=o||{};
  const moved=p.deleted_at||p.updated_at||p.requested_at||null, mine=!!(o.uid&&p.requested_by&&p.requested_by===o.uid);
  if(o.seenAt&&moved&&new Date(moved)<=new Date(o.seenAt)) return [];
  if(p.deleted_at) return o.trashed&&(o.canSchedule||mine)?["trashed"]:[];
  if(mine) return p.withdrawn_at?[]:p.status==="cancelled"?["cancelled"]:dated(p)?["accepted"]:[];
  if(!o.canSchedule) return [];
  return p.withdrawn_at?["withdrawn"]:(!dated(p)&&p.requested_by&&p.status!=="cancelled")?["asked"]:[];
}
const shootWhat=p=>((p.shoot_types||[]).join(", ")||"Shoot")+((p.locations||[]).length?" · "+p.locations.join(", "):"");
function askedFor(p){
  if(p.pref_date&&(p.pref_kind==="day"||p.pref_kind==="week")){ const d=String(p.pref_date).split("-"); return (p.pref_kind==="week"?"the week of ":"")+Number(d[2])+" "+M3[Number(d[1])]; }
  return p.rough_year?((M3[p.rough_month]||"")+" "+p.rough_year).trim():"";
}
function shootLine(k,p){
  const who=pretty(String(p.requested_email||"").split("@")[0])||"Somebody", w=dated(p)?p.date_day+" "+M3[p.date_month]:"", a=askedFor(p);
  return k==="accepted"?(w?"Now on "+w:"It has a date"):k==="cancelled"||k==="trashed"?(w?"It was on "+w:"It had no date yet")
    :k==="asked"?(a?who+" asked for "+a:who+" asked, no date named"):k==="withdrawn"?who+" took the request back"
    :k==="status"?(w?"It was on "+w+". Did it happen?":"Did it happen?"):k==="report"?"Completed, but nothing written up":"";
}
function shootItem(p,k,group,o){
  o=o||{};
  return Object.assign({conv:"s"+p.id+(o.key||""),kind:"news",group,tab:"Shoot · "+shootWhat(p),tool:"prod",tag:{k,word:SHOOT_WORDS[k]||"Changed"},line:shootLine(k,p),
    who:o.who||String(p.requested_email||"").split("@")[0]||"Production",at:p.deleted_at||p.updated_at||p.requested_at||null,shoot:p.id,tip:"Opens the Production Planner"},o.extra||{});
}

/* ── the database: what every tool reads the same way ── */
async function get(q){ try{ const r=await q; return r&&!r.error&&r.data!=null?r.data:null; }catch(e){ return null; } }
async function people(sb){
  const by={}, rows=await get(sb.from("people_directory").select("id,email,display_name"))||[];
  rows.forEach(p=>{ const e=low(p.email), n=p.display_name||pretty(e.split("@")[0]); if(e){ by[e]=n; by[e.split("@")[0]]=n; } if(p.id) by[p.id]=n; });
  return by;
}
const nameIn=(P,email,name)=>(P&&P[low(email)])||pretty(name||String(email||"").split("@")[0])||"Someone";
/* reviews waiting for me, answers to mine, and Sales Desk tags. ctx = {sb, uid, email, people} */
async function extras(ctx){
  const sb=ctx.sb, P=ctx.people||{};
  let [sd,rv]=await Promise.all([ get(sb.rpc("bell_sales_desk")),
    get(sb.from("pb_reviews").select("id,subject_type,subject_id,status,reviewer_id,reviewer_email,requested_by,requested_by_email,sender_note,decision_note,requested_at,decided_at,seen_at")
      .or(`and(status.eq.pending,reviewer_id.eq.${ctx.uid}),and(status.in.(approved,changes),requested_by.eq.${ctx.uid},seen_at.is.null)`).order("requested_at",{ascending:false}).limit(100)) ]);
  /* a read that failed keeps what it said last */
  const was=ctx.uid===extras.uid?extras.last:{}; sd=sd||was.sd; rv=rv||was.rv; extras.uid=ctx.uid; extras.last={sd,rv};
  const out=[];
  (sd||[]).forEach(x=>{ const mt=x.meeting_id, q=quote(x.body,{me:ctx.email,people:P,mention:true});
    out.push({conv:mt?"sm"+mt:"sl"+x.lead_id,kind:"msg",group:client(x.client_name),tab:x.meeting_title?"Meeting · "+x.meeting_title:"Prospect",text:q.text,dim:q.dim,
      who:nameIn(P,x.author_email,x.author_name),mention:true,at:x.created_at,lead:x.lead_id,meeting:mt||null,tool:"sales",tip:"Opens the Sales Desk"}); });
  const R=rv||[], ids=t=>[...new Set(R.filter(r=>r.subject_type===t).map(r=>r.subject_id))], names={};
  const p=ids("proposal"), f=ids("questionnaire");
  const [a,b]=await Promise.all([p.length?get(sb.from("pb_proposals").select("id,client_name").in("id",p)):null, f.length?get(sb.from("q_forms").select("id,client_name").in("id",f)):null]);
  (a||[]).concat(b||[]).forEach(x=>{ names[x.id]=x.client_name; });
  R.forEach(r=>{ const mine=r.status==="pending", what=r.subject_type==="proposal"?"Proposal":"Questionnaire", group=client(names[r.subject_id]||"Untitled");
    out.push(mine
      ?{conv:"r"+r.id,kind:"review",stay:true,group,tab:what,text:plain(r.sender_note).slice(0,200),who:nameIn(P,r.requested_by_email),at:r.requested_at,review:r.id,subject:{type:r.subject_type,id:r.subject_id},tool:"sales",tip:"Opens the Sales Desk"}
      :{conv:"a"+r.id,kind:"msg",group,tab:what,text:r.status==="approved"?"Approved":"Asked for changes"+(plain(r.decision_note)?": "+plain(r.decision_note).slice(0,160):""),
        who:nameIn(P,r.reviewer_email),at:r.decided_at,answer:r.id,subject:{type:r.subject_type,id:r.subject_id},tool:"sales",tip:"Opens the Sales Desk"}); });
  return out;
}
/* a message row from unread_notifications, recent_seen_mentions or held_mentions, as an item */
function message(r,ctx){
  const k=r.meeting_id?["m",r.meeting_id,"Meeting",r.meeting_title||"a meeting"]:r.creative_id?["c",r.creative_id,"Creative",r.creative_title||"an ad creative"]
    :r.task_id?["t",r.task_id,"Task",r.task_title||"a task"]:["p",r.post_id,"Post",dayLabel(r.post_year,r.post_month,r.post_date)];
  const q=quote(r.body,{me:ctx.email,people:ctx.people,mention:r.mentions_me});
  return {conv:k[0]+k[1],kind:"msg",group:{id:r.brand_id,name:r.brand_name||"",color:GREY},tab:k[2]+" · "+k[3],text:q.text,dim:q.dim,
    who:r.author_kind==="client"?(r.author_name||"Client"):nameIn(ctx.people,r.author_email,r.author_name),client:r.author_kind==="client",
    mention:!!r.mentions_me,at:r.created_at,seenAt:r.seen_at||null,ids:[r.comment_id],row:r,tool:"cal",tip:"Opens the Marketing Calendar"};
}
/* the address an item opens at, from any tool */
function link(it){
  const q=o=>"?"+new URLSearchParams(o).toString(), r=it.row;
  if(it.ledger) return "";
  if(it.shoot) return PLAN+"#shoot?id="+encodeURIComponent(it.shoot);
  if(it.review) return SALES+q({review:it.review});
  if(it.answer) return SALES+q({answer:it.answer});
  if(it.meeting) return SALES+q({meeting:it.meeting});
  if(it.lead) return SALES+q({lead:it.lead});
  if(!r) return "";
  if(r.task_id) return CAL+q({task:r.task_id,c:r.comment_id});
  if(r.meeting_id) return CAL+q({b:r.brand_id,p:"meets",meeting:r.meeting_id});
  if(r.creative_id) return CAL+q(Object.assign({b:r.brand_id,p:"promotions",cr:r.creative_id},r.promotion_id?{pr:r.promotion_id}:{}));
  return CAL+q({post:r.post_id,c:r.comment_id});
}
/* one click saves the whole conversation as read, where its own tool keeps it */
async function markRead(ctx,it){
  const sb=ctx.sb, me=low(ctx.email), at=new Date().toISOString(), r=it.row;
  if(it.stay&&!it.ledger) return;
  if(it.ledger) return get(sb.rpc("ledger_request_done",{p_id:it.ledger}));
  if(it.answer) return get(sb.rpc("pb_mark_review_seen",{p_review_id:it.answer}));
  if(it.lead) return get(sb.rpc("bell_sales_desk_seen",{p_lead:it.lead}));
  if(it.shoot) return get(sb.from("production_seen").upsert([{user_email:ctx.email,production_id:it.shoot,seen_at:at}],{onConflict:"user_email,production_id"}));
  if(!r) return;
  const [t,c]=r.meeting_id?["meeting_seen","meeting_id"]:r.creative_id?["creative_seen","creative_id"]:r.task_id?["task_seen","task_id"]:["post_seen","post_id"];
  await Promise.all([get(sb.from(t).upsert({user_email:me,[c]:r[c],brand_id:r.brand_id,seen_at:at})),
    r._held||it.held?get(sb.from("mention_holds").delete().in("user_email",[...new Set([ctx.email,me])]).in("comment_id",it.ids)):null]);
}
/* own: the tool marks its messages itself, this does the rest */
async function readAll(ctx,keep,lines,own){
  const sb=ctx.sb, at=new Date().toISOString();
  const shoots=[...new Set(lines.filter(i=>i.shoot&&!i.stay&&!(keep&&i.mention)).map(i=>i.shoot))];
  const jobs=own?[]:[get(sb.rpc("mark_all_seen",{keep_mentions:!!keep,dry_run:false}))];
  if(shoots.length) jobs.push(get(sb.from("production_seen").upsert(shoots.map(id=>({user_email:ctx.email,production_id:id,seen_at:at})),{onConflict:"user_email,production_id"})));
  lines.filter(i=>i.answer).forEach(i=>jobs.push(markRead(ctx,i)));
  if(!keep){ if(lines.some(i=>i.lead)) jobs.push(get(sb.rpc("bell_sales_desk_seen",{p_lead:null})));
    const held=own?[]:lines.filter(i=>i.held).reduce((a,i)=>a.concat(i.ids),[]);
    if(held.length) jobs.push(get(sb.from("mention_holds").delete().in("user_email",[...new Set([ctx.email,low(ctx.email)])]).in("comment_id",held))); }
  await Promise.all(jobs);
}

/* ── pop-up alerts on this device: one switch, the same one in every tool ──
   The helper belongs to the Calendar's folder, and every tool lives on the same address, so any of
   them can switch it. ready is never awaited: it only answers inside the Calendar's own folder. */
const SCOPE="/BrandCalendar/";
const pushCan=()=>{ try{ return location.origin===new URL(BASE).origin&&"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window; }catch(e){ return false; } };
async function pushSub(){ const reg=await navigator.serviceWorker.getRegistration(SCOPE); return reg&&reg.pushManager?reg.pushManager.getSubscription():null; }
async function pushRead(ctx){
  if(!pushCan()) return null;
  try{ const s=await pushSub(); if(!s||Notification.permission!=="granted") return "off";
    const d=await get(ctx.sb.from("push_subscriptions").select("mode").eq("endpoint",s.endpoint).maybeSingle()); return d?(d.mode==="mentions"?"mentions":"all"):"off"; }catch(e){ return "off"; }
}
async function pushPut(ctx,v){
  let s=await pushSub();
  if(v==="off"){ if(s){ await ctx.sb.rpc("push_unsubscribe",{p_endpoint:s.endpoint}); await s.unsubscribe(); } return "off"; }
  if(await Notification.requestPermission()!=="granted") throw new Error("Notifications are blocked in this browser's settings");
  if(!s){
    const reg=await navigator.serviceWorker.register(SCOPE+"sw.js",{scope:SCOPE});
    for(let i=0;i<50&&!reg.active;i++) await new Promise(r=>setTimeout(r,100));
    const url=ctx.sb.supabaseUrl, key=ctx.sb.supabaseKey;
    const j=await (await fetch(url+"/functions/v1/push-send",{method:"POST",headers:{authorization:"Bearer "+key,apikey:key,"content-type":"application/json"},body:JSON.stringify({action:"key"})})).json();
    if(!j.key) throw new Error("Could not change alerts here, try again");
    const b=(j.key+"=".repeat((4-j.key.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"), raw=atob(b), a=new Uint8Array(raw.length); for(let i=0;i<raw.length;i++) a[i]=raw.charCodeAt(i);
    s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:a});
  }
  const j=s.toJSON(), u=navigator.userAgent||"", dev=/Android/.test(u)?"Android":/iPhone|iPad/.test(u)?"iPhone":/Mac/.test(u)?"Mac":/Windows/.test(u)?"Windows":"Browser";
  const r=await ctx.sb.rpc("push_subscribe",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_device:dev}); if(r.error||r.data!==true) throw new Error("Could not change alerts here, try again");
  const m=await ctx.sb.rpc("push_set_mode",{p_endpoint:s.endpoint,p_mode:v}); if(m.error||m.data!==true) throw new Error("Could not change alerts here, try again");
  return v;
}

/* ── the whole bell for a tool without its own message list ──
   host = {sb, me:{id,email}, open(item) → true when this tool opened it itself, extra() → this tool's
   own items, onRows(rows), toast(text, isError)} */
function mount(el,host){
  css();
  const ctx={sb:host.sb,uid:host.me.id,email:host.me.email||"",people:{}};
  const S={rows:[],seen:[],x:[],shoots:[],led:[],prefs:{},team:new Set(),names:{},want:STEP,more:false,tab:"mention",mail:null,push:null,open:false,fin:null,last:0,asked:new Set(),busy:false,again:false,dead:false};
  el.classList.add("ccb");
  el.innerHTML='<button class="bell" data-gate="bell" type="button" title="Notifications" aria-label="Notifications"><i class="ti ti-bell"></i><span class="badge zero">0</span></button><div class="npanel" data-gate="bell-menu"></div>';
  const btn=el.querySelector(".bell"), badge=el.querySelector(".badge"), box=el.querySelector(".npanel");
  const say=(t,err)=>{ if(host.toast) host.toast(t,err); };
  const muted=b=>!!(S.prefs[b]&&S.prefs[b].muted);
  const lines=()=>fold(S.rows.map(r=>Object.assign(message(r,ctx),r._held?{held:true}:{})).concat(S.x,S.shoots,S.led,named(own())).filter(i=>i.kind==="review"||!muted(i.group.id)));
  const seenLines=()=>fold(S.seen.filter(r=>!muted(r.brand_id)&&Date.now()-new Date(r.seen_at)<KEEP_MS).map(r=>message(r,ctx))).sort((a,b)=>new Date(b.seenAt)-new Date(a.seenAt));
  /* a tool may list only its active brands: the name of a past or trashed one is read here, once */
  const own=()=>(host.extra?host.extra(ctx):[])||[];
  const named=xs=>xs.map(i=>i.group.name?i:Object.assign({},i,{group:Object.assign({},i.group,{name:S.names[i.group.id]||"A brand"})}));
  async function nameMissing(){ const need=[...new Set(own().filter(i=>!i.group.name).map(i=>i.group.id))].filter(b=>b&&!S.names[b]&&!S.asked.has(b));
    if(!need.length) return; need.forEach(b=>S.asked.add(b)); (await get(ctx.sb.from("brands").select("id,name").in("id",need))||[]).forEach(b=>{ S.names[b.id]=b.name; }); draw(); }
  const brandRow=id=>({id,name:S.names[id]||"A brand",color:GREY});
  const pick=f=>Object.keys(S.prefs).filter(b=>f(S.prefs[b],b)&&S.names[b]).map(brandRow).sort((a,b)=>a.name.localeCompare(b.name));
  function draw(){
    if(S.dead) return; const L=lines(), n=L.length;
    badge.textContent=word(n,S.more); badge.classList.toggle("zero",!n&&!S.more);
    btn.title=n?word(n,S.more)+" waiting for you":"Nothing waiting for you";
    if(!S.open) return; const y=box.scrollTop;
    box.innerHTML=panel({lines:L,seen:seenLines(),tab:S.tab,more:S.more,full:S.want>=MAX,mail:S.mail,push:S.push,follow:pick((p,b)=>p.bell_on&&!p.muted&&!S.team.has(b)),muted:pick(p=>p.muted)});
    box.scrollTop=y;
  }
  async function load(){
    if(S.dead) return; if(S.busy){ S.again=true; return; } S.busy=true;
    const sb=ctx.sb, me=low(ctx.email);
    const [rows,seen,held,x,sh,sn,pr]=await Promise.all([
      get(sb.from("unread_notifications").select("*").order("mentions_me",{ascending:false}).order("created_at",{ascending:false}).limit(S.want+1)),
      get(sb.from("recent_seen_mentions").select("*").order("seen_at",{ascending:false}).limit(100)),
      get(sb.from("held_mentions").select("*").order("created_at",{ascending:false}).limit(500)),
      extras(ctx),
      get(sb.from("productions").select("*").is("deleted_at",null).not("requested_by","is",null)),
      get(sb.from("production_seen").select("production_id,seen_at").eq("user_email",ctx.email)),
      get(sb.from("brand_prefs").select("brand_id,muted,bell_on").eq("user_email",me)) ]);
    /* a read that failed keeps what the bell already showed: a dropped line is not "nothing waiting" */
    if(rows||held){ const base=rows?rows.slice(0,S.want):S.rows.filter(r=>!r._held), h=(held||[]).map(r=>Object.assign({},r,{_held:true,mentions_me:true})), have=new Set(base.map(r=>r.comment_id));
      if(rows) S.more=rows.length>S.want; S.rows=base.concat(h.filter(r=>!have.has(r.comment_id))); }
    if(seen) S.seen=seen; S.x=x;
    if(pr){ S.prefs={}; pr.forEach(p=>{ S.prefs[p.brand_id]=p; }); }
    const at={}; (sn||[]).forEach(r=>{ at[r.production_id]=r.seen_at; });
    const hits=sn&&sh?sh.map(p=>[p,shootNews(p,{uid:ctx.uid,canSchedule:true,seenAt:at[p.id]})[0]]).filter(a=>a[1]):[];
    const need=[...new Set(hits.map(a=>a[0].brand_id).concat(Object.keys(S.prefs).filter(b=>S.prefs[b].muted||S.prefs[b].bell_on)))].filter(b=>b&&!S.names[b]);
    if(need.length) (await get(sb.from("brands").select("id,name").in("id",need))||[]).forEach(b=>{ S.names[b.id]=b.name; });
    if(sh&&sn) S.shoots=hits.map(([p,k])=>shootItem(p,k,{id:p.brand_id,name:S.names[p.brand_id]||"A brand",color:GREY},{who:nameIn(ctx.people,p.requested_email)}));
    if(S.fin===null) S.fin=(await get(sb.rpc("ledger_is_finance")))===true;
    if(S.fin){ const led=await get(sb.rpc("ledger_requests_open")); if(led) S.led=led.map(ledgerItem); }
    S.last=Date.now(); S.busy=false; if(S.dead) return;
    if(host.onRows) host.onRows(S.rows.filter(r=>!muted(r.brand_id)));
    draw(); nameMissing(); if(S.again){ S.again=false; load(); }
  }
  async function first(){
    const sb=ctx.sb, me=low(ctx.email);
    const [P,team,np]=await Promise.all([people(sb),get(sb.rpc("my_team_brand_ids")),get(sb.from("notify_prefs").select("email_every_min").eq("user_email",me).maybeSingle().then(r=>r.error?r:{data:r.data||{}}))]);
    ctx.people=P; (team||[]).forEach(x=>S.team.add(x&&typeof x==="object"?(x.my_team_brand_ids||x.brand_id):x));
    if(np) S.mail=String(np.email_every_min==null?15:np.email_every_min);
    await load(); S.push=await pushRead(ctx); draw();
  }
  function hide(){ S.open=false; box.classList.remove("open"); }
  const on={
    lines, hasMore:()=>S.more,
    tab:k=>{ S.tab=k; draw(); }, redraw:()=>draw(),
    more:()=>{ S.want=Math.min(MAX,S.want+STEP); load(); },
    open:k=>{
      const it=lines().find(i=>i.conv===k)||seenLines().find(i=>i.conv===k); if(!it) return;
      hide(); const at=new Date().toISOString();
      if(!it.stay||it.ledger){
        S.rows.filter(r=>message(r,ctx).conv===k&&r.mentions_me).forEach(r=>S.seen.unshift(Object.assign({},r,{seen_at:at,_held:false})));
        S.rows=S.rows.filter(r=>message(r,ctx).conv!==k); ["x","shoots","led"].forEach(n=>{ S[n]=S[n].filter(i=>i.conv!==k); });
        const seen=new Set(); S.seen=S.seen.filter(r=>!seen.has(r.comment_id)&&seen.add(r.comment_id));
        Promise.resolve(markRead(ctx,it)).then(()=>{ if(it.ledger) say("Marked sent · "+it.client_name); if(host.onRead) host.onRead(it); });
      }
      if(!(host.open&&host.open(it)===true)){ const u=link(it); if(u) root.open(u,"_blank","noopener"); }
      if(host.onRows) host.onRows(S.rows.filter(r=>!muted(r.brand_id)));
      draw();
    },
    mute:async(b,off)=>{
      const was=S.prefs[b]||{}, team=S.team.has(b), name=S.names[b]||((lines().find(i=>i.group.id===b)||{}).group||{}).name||"this brand"; S.names[b]=name;
      const next=off?{muted:team||!was.bell_on,bell_on:false}:{muted:false,bell_on:!team};
      const said=off?((!team&&was.bell_on)?"Unfollowed":"Muted"):(was.muted?"Unmuted":(team?"Unmuted":"Following"));
      const r=await ctx.sb.from("brand_prefs").upsert(Object.assign({user_email:low(ctx.email),brand_id:b,updated_at:new Date().toISOString()},next),{onConflict:"user_email,brand_id"});
      if(r.error){ say("Could not save that, nothing changed",true); return; }
      S.prefs[b]=Object.assign({},was,next); draw(); say(said+": "+name); load();
    },
    mail:async v=>{ const was=S.mail; S.mail=v; const r=await ctx.sb.from("notify_prefs").upsert({user_email:low(ctx.email),email_every_min:parseInt(v,10),updated_at:new Date().toISOString()},{onConflict:"user_email"});
      if(r.error){ S.mail=was; draw(); say("Could not save that, nothing changed",true); } else say(v==="0"?"You will not be emailed about mentions":"Saved · "+(EVERY.find(x=>x[0]===v)||["",""])[1].toLowerCase()); },
    push:async v=>{ const was=S.push; try{ S.push=await pushPut(ctx,v); say(v==="off"?"Alerts off for this device":v==="mentions"?"Only your @mentions on this device":"All messages on this device"); }catch(e){ S.push=was; say(String(e.message||e),true); } draw(); },
    readall:async keep=>{ const L=lines(); await readAll(ctx,keep,L); if(host.onRead) host.onRead(null); await load(); const w=box.querySelector(".nrd"); if(w) w.remove(); }
  };
  wire(box,on);
  const click=ev=>{ ev.stopPropagation(); if(S.open){ hide(); return; } S.open=true; S.tab="mention"; box.classList.add("open"); draw(); box.scrollTop=0; soon(); };
  btn.addEventListener("click",click);
  const away=ev=>{ if(S.open&&!el.contains(ev.target)) hide(); }, key=ev=>{ if(ev.key==="Escape"&&S.open) hide(); };
  const soon=()=>{ if(document.visibilityState==="visible"&&Date.now()-S.last>20000) load(); };
  document.addEventListener("mousedown",away); document.addEventListener("keydown",key);
  document.addEventListener("visibilitychange",soon); root.addEventListener("focus",soon);
  /* a tool that changed something the bell counts says so: dispatchEvent(new Event("cc-bell")) */
  root.addEventListener("cc-bell",load);
  const iv=setInterval(()=>{ if(document.visibilityState==="visible") load(); },EVERY_MS);
  first();
  return { reload:load, redraw(){ draw(); nameMissing(); }, lines, context:ctx, destroy(){ S.dead=true; clearInterval(iv); document.removeEventListener("mousedown",away); document.removeEventListener("keydown",key); document.removeEventListener("visibilitychange",soon); root.removeEventListener("focus",soon); root.removeEventListener("cc-bell",load); el.innerHTML=""; } };
}
/* finance only: an account manager asked for a ledger; a click says it was sent */
function ledgerItem(x){ return {conv:"l"+x.id,kind:"news",stay:true,group:{id:x.client_id,name:x.client_name||"",color:GREY},tab:"Ledger request",tool:"cal",tag:{k:"ledger",word:"Ledger"},line:"Click when sent",who:x.asked_by_name||"Account manager",at:x.asked_at,ledger:x.id,client_name:x.client_name}; }

/* ── the look: the Calendar's own rules, moved here unchanged ── */
const CSS=`.nrow.nshoot .msg{display:flex;align-items:center;gap:7px;font-weight:600;}
.nrow.nshoot .ntag{flex:none;font-size:9.5px;font-weight:800;letter-spacing:.04em;
  text-transform:uppercase;border-radius:999px;padding:2px 8px;}
.nrow.nshoot .ntag.k-asked{background:#FCEBEB;color:#8E2323;}
.nrow.nshoot .ntag.k-accepted{background:#E8F0FE;color:#1D4ED8;}
.nrow.nshoot .ntag.k-cancelled,.nrow.nshoot .ntag.k-withdrawn,
.nrow.nshoot .ntag.k-trashed{background:#F0F0EE;color:#6B6B6B;}
.nrow.nshoot .ntag{display:inline-flex;align-items:center;gap:4px;}
.nrow.nshoot .ncam{width:11px;height:11px;display:block;flex:none;}
.nrow.nshoot .ncam svg{width:100%;height:100%;display:block;}
.nrow.nshoot .attr .nwhat{font-weight:700;color:var(--muted);}
.nrow.nshoot .attr .nwhat::after{content:" · ";font-weight:400;}
.bell{position:relative;width:36px;height:36px;border-radius:var(--r);border:1px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.08);color:rgba(255,255,255,.85);cursor:pointer;display:flex;
  align-items:center;justify-content:center;font-size:16px;font-family:inherit;}
.bell:hover{background:rgba(255,255,255,.16);color:#fff;}
.bell .badge{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;
  background:var(--acc);color:#fff;font-size:11px;font-weight:800;display:flex;align-items:center;justify-content:center;
  border:2px solid #0D0D0D;box-shadow:0 0 0 3px rgba(214,40,40,.28);}
.bell .badge.zero{display:none;}
.npanel{position:absolute;top:46px;right:0;width:372px;max-height:70vh;overflow-y:auto;
  background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);
  border:1px solid rgba(255,255,255,.95);border-radius:16px;box-shadow:0 18px 46px rgba(13,13,13,.18);
  z-index:650;display:none;}
.npanel.open{display:block;}
.npanel::-webkit-scrollbar{width:6px;}
.npanel::-webkit-scrollbar-track{background:transparent;margin:14px 0;}
.npanel::-webkit-scrollbar-thumb{background:rgba(13,13,13,.18);border-radius:999px;}
.nphead{padding:12px 14px;border-bottom:1px solid rgba(13,13,13,.06);display:flex;align-items:center;gap:8px;}
.nphead b{font-size:13px;} .nphead .mark{margin-left:auto;font-size:11px;font-weight:700;color:var(--acc);cursor:pointer;}
.ngh{display:flex;align-items:center;gap:8px;padding:9px 14px 5px;font-size:11.5px;font-weight:700;color:var(--text);
  background:rgba(13,13,13,.03);border-bottom:1px solid rgba(13,13,13,.05);}
.ngh .ngn{margin-left:auto;font-size:11px;font-weight:800;background:var(--acc);color:#fff;border-radius:999px;padding:1px 7px;}
.nrow{display:flex;gap:10px;padding:11px 14px;border-bottom:1px solid rgba(13,13,13,.05);cursor:pointer;}
.nrow:hover{background:rgba(13,13,13,.04);} .nrow.unread{background:rgba(214,40,40,.045);}
.nav-av{width:24px;height:24px;border-radius:50%;background:#0D0D0D;color:#fff;font-size:11px;font-weight:700;
  display:flex;align-items:center;justify-content:center;flex:none;}
.nav-av.client{background:#378ADD;}
.nrow .attr .nkind{color:#2B6CB0;font-weight:700;}
.nbody{min-width:0;flex:1;}
.nbody .msg{font-size:14px;font-weight:500;line-height:1.45;color:var(--text);margin:0 0 5px;}
.nbody .attr{font-size:11px;color:var(--muted);display:flex;align-items:center;gap:5px;flex-wrap:wrap;}
.nbody .attr .ntask{color:var(--text);font-weight:600;}
.nbody .attr .who{font-weight:700;color:var(--text);}
.nbody .attr .when{margin-left:auto;color:var(--subtle);}
.npempty{padding:26px 16px;text-align:center;font-size:12.5px;color:var(--muted);}
.ngh .nmute{width:22px;height:22px;border-radius:6px;border:1px solid transparent;background:transparent;
  color:var(--subtle);font-size:12px;display:inline-flex;align-items:center;justify-content:center;
  cursor:pointer;font-family:inherit;flex:none;}
.ngh .nmute:hover{color:var(--acc);border-color:rgba(13,13,13,.12);background:rgba(255,255,255,.75);}
.nrow.men{background:linear-gradient(90deg,rgba(214,40,40,.055),transparent 60%);
  box-shadow:inset 3px 0 0 var(--acc);}
.nsec{padding:9px 15px 4px;font-size:11px;font-weight:700;letter-spacing:.09em;
  text-transform:uppercase;color:var(--subtle);}
.nsec.men{color:var(--acc);}
.nbody .attr .dest{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;color:var(--muted);
  background:rgba(13,13,13,.05);border-radius:999px;padding:1px 8px;max-width:100%;min-width:0;}
.nbody .attr .dest .bd{width:7px;height:7px;border-radius:50%;display:inline-block;flex:none;}
.nbody .attr .dest .tab{color:var(--subtle);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.nbody .attr .dest .tab:before{content:"·";margin:0 4px 0 1px;}
.nbody .attr .dest.nobrand .tab:before{content:none;margin:0;}
.nbody .attr .seenmark{font-size:10.5px;color:var(--subtle);font-style:italic;}
.nrow.seen{opacity:.55;}
.nrow.seen:hover{opacity:.85;}
.nrow.seen .msg{font-weight:400;}
.nsec.grey{color:var(--subtle);border-top:1px solid var(--div);margin-top:6px;padding-top:11px;}
.ntabs{display:flex;gap:3px;padding:9px 12px;border-bottom:1px solid var(--div);background:rgba(13,13,13,.02);}
.ntab.zero{opacity:.5;}
.ntab.zero.on{opacity:1;}
.ntab{height:26px;padding:0 11px;border-radius:7px;font-size:11.5px;font-weight:600;color:var(--muted);
  cursor:pointer;display:inline-flex;align-items:center;gap:5px;}
.ntab.on{background:var(--text);color:#fff;}
.ntab .c{font-size:11px;font-weight:800;background:rgba(13,13,13,.09);border-radius:999px;padding:0 5px;}
.ntab.on .c{background:rgba(255,255,255,.22);}
.nptrunc{display:flex;gap:8px;align-items:flex-start;padding:10px 15px;background:#FBEFD6;
  color:#8A6A2F;font-size:11.5px;line-height:1.5;border-top:1px solid rgba(13,13,13,.07);}
.nptrunc i{font-size:14px;margin-top:1px;flex:none;}
.nptrunc b{color:#6B4F1F;}
.npmore{padding:10px 15px;text-align:center;font-size:12px;font-weight:600;color:var(--acc);
  cursor:pointer;border-top:1px solid var(--div);}
.npmore:hover{background:rgba(214,40,40,.04);}
.npset{padding:11px 14px 7px;font-size:13px;font-weight:800;color:var(--ink,#0d0d0d);border-top:1px solid rgba(13,13,13,.07);}
.npmr .nword{flex:none;font:inherit;font-size:12px;font-weight:700;padding:4px 10px;border-radius:6px;
  border:1px solid var(--div,#e3dfd8);background:var(--surface,#fff);color:inherit;cursor:pointer;}
.npmr .nword:hover{color:var(--acc);}
.npend{padding:10px 15px;text-align:center;font-size:11.5px;color:var(--subtle);border-top:1px solid var(--div);}
.npmuted{border-top:1px solid rgba(13,13,13,.07);background:rgba(13,13,13,.02);}
.npmh{padding:9px 14px 4px;font-size:11px;font-weight:700;letter-spacing:.07em;
  text-transform:uppercase;color:var(--subtle);}
.npmr{display:flex;align-items:center;gap:8px;padding:6px 14px 8px;font-size:12.5px;color:var(--muted);}
.npmr .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.npmail{display:flex;align-items:center;gap:8px;padding:9px 14px;font-size:12.5px;
  border-top:1px solid rgba(13,13,13,.07);background:rgba(13,13,13,.02);}
.npmail .nm{flex:1;min-width:0;}
.npmail select{font:inherit;font-size:12px;padding:3px 6px;border-radius:6px;
  border:1px solid var(--div);background:var(--surface);color:inherit;max-width:130px;}
.npmr .nmute{width:24px;height:24px;border-radius:6px;border:1px solid var(--div);background:var(--surface);
  color:var(--muted);font-size:12px;display:inline-flex;align-items:center;justify-content:center;
  cursor:pointer;font-family:inherit;flex:none;}
.npmr .nmute:hover{color:var(--acc);}
.npfoot{padding:9px 14px;text-align:center;font-size:12px;font-weight:600;color:var(--acc);cursor:pointer;}
.nrow.nc{display:block;}
.nc-ctx{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;min-width:0;}
.nc-ctx .bd{width:8px;height:8px;border-radius:50%;flex:none;}
.nbody .nc-ctx .dest,.nc-ctx .dest{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:var(--text);
  background:none;border-radius:0;padding:0;max-width:100%;min-width:0;}
.nc-ctx .dest .tab{color:var(--text);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}
.nc-ctx .dest .tab:before{content:"·";margin:0 5px 0 0;color:var(--muted);font-weight:500;}
.nc-ctx .dest.nobrand .tab:before{content:none;margin:0;}
.nc-ctx .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}
.nc-ctx .bn{color:var(--muted);font-weight:500;white-space:nowrap;flex:none;}
.nc-q{margin:6px 0 6px 15px;padding:7px 10px;background:rgba(13,13,13,.045);border-radius:8px;font-size:13px;line-height:1.45;color:var(--text);
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;}
.nc-q.dim{color:var(--muted);}
.nc-ft{display:flex;gap:6px;align-items:center;margin-left:15px;font-size:11.5px;color:var(--muted);min-width:0;}
.nc-ft .who{font-weight:700;color:var(--text);}
.nc-ft .nkind{color:#2B6CB0;font-weight:700;}
.nc-ft .at{font-size:10.5px;font-weight:700;color:var(--acc);background:#FDECEA;border-radius:5px;padding:1px 6px;}
.nc-ft .seenmark{font-size:11px;color:var(--subtle);}
.nc-ft .when{margin-left:auto;color:var(--subtle);font-size:11px;white-space:nowrap;}
.nrow.nc.seen{opacity:1;background:#FAFAF8;}
.nrow.nc.seen:hover{opacity:1;background:#F4F3EF;}
.nrow.nc.seen .nc-q{color:#55544F;}
.npmail.nppush{border-top:1px solid rgba(13,13,13,.07);}
.npmail.nppush + .npmail{border-top:0;}
.nrd{position:absolute;right:12px;top:44px;z-index:30;background:#fff;border:1px solid var(--div);border-radius:12px;box-shadow:0 12px 30px rgba(13,13,13,.16);padding:6px;min-width:240px;}
.nrd button{display:flex;width:100%;align-items:center;gap:8px;padding:9px 10px;border:0;background:none;border-radius:8px;font:inherit;font-size:13px;font-weight:600;color:var(--text);cursor:pointer;text-align:left;}
.nrd button:hover{background:#F2F1EE;}
.nphead{position:relative;}
.nra-sw{display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid #EFEDE8;font-size:15px;font-weight:600;cursor:pointer;user-select:none;}
.nra-sw > i{font-size:20px;}
.nra-sw .sw{margin-left:auto;width:44px;height:26px;border-radius:99px;background:#D9D7D1;position:relative;flex:none;transition:background .15s;}
.nra-sw .sw:after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 2px rgba(0,0,0,.15);}
.nra-sw.on .sw{background:#0D0D0D;} .nra-sw.on .sw:after{left:21px;}
.nra-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:48px;margin-top:16px;border:0;border-radius:12px;background:#0D0D0D;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer;}
.nra-go:disabled{background:#D9D7D1;cursor:default;}
.nrd.nra{min-width:270px;padding:8px 12px 12px;}
.nrd.nra .nra-hd{font-size:14px;font-weight:800;padding:4px 4px 2px;}
.nrd.nra .nra-sw{font-size:13.5px;padding:10px 4px;}
.nrd.nra .nra-sw > i{font-size:17px;}
.nrd.nra .nra-sw .sw{width:38px;height:22px;} .nrd.nra .nra-sw .sw:after{width:16px;height:16px;} .nrd.nra .nra-sw.on .sw:after{left:19px;}
.nrd.nra .nra-go{height:38px;margin-top:10px;font-size:13.5px;border-radius:10px;}
.nrd.nra .nra-go:hover{background:#2A2A2A;}
/* new with the kit */
.nth{display:flex;align-items:center;gap:8px;padding:10px 14px;font-size:13px;font-weight:700;color:var(--text,#0D0D0D);background:#F1EFEA;border-bottom:1px solid rgba(13,13,13,.06);}
.nth.f{cursor:pointer;} .nth.f:hover{background:#EBE8E1;}
.nth img{width:18px;height:18px;border-radius:4px;flex:none;display:block;}
.nth .ngn{margin-left:auto;font-size:11px;font-weight:800;background:var(--acc);color:#fff;border-radius:999px;padding:1px 7px;}
.nth .ti{font-size:14px;color:var(--subtle);}
.nc-b{font-size:14px;font-weight:700;color:var(--text,#0D0D0D);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.nc-w{margin-top:1px;font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.nc-w.top{margin-top:0;font-weight:600;color:var(--text,#0D0D0D);}
.nc-n{display:flex;align-items:center;gap:7px;margin-top:7px;font-size:13px;color:var(--text,#0D0D0D);}
.nrow.nc .nc-q{margin:7px 0 0;} .nrow.nc .nc-ft{margin:6px 0 0;}
.nrow.nshoot .ntag.k-ledger{background:#F0F0EE;color:#6B6B6B;}
.nc-ft .cnt{white-space:nowrap;}
.nrow.nshoot .ntag.k-status,.nrow.nshoot .ntag.k-report{background:#FEF3E2;color:#92400E;}
.nrd.nra .nra-go{background:#0D0D0D;color:#fff;justify-content:center;}
.nrd.nra .nra-go:disabled{background:#D9D7D1;}
.ccb{position:relative;display:inline-flex;flex:none;}
.ccb .npanel{text-align:left;color:var(--text,#0D0D0D);font-weight:400;white-space:normal;letter-spacing:normal;}
.ccb .npanel,.ccb .npanel *{box-sizing:border-box;}
/* a tool's own "note card" uses the same short names: its card look stays out of the bell */
.ccb .nrow{border:0;border-bottom:1px solid rgba(13,13,13,.05);border-radius:0;margin:0;}
.ccb .nrow.nc .nc-ft{border:0;padding:0;margin:6px 0 0;}
.ccb a.fbl{color:#185FA5;text-decoration:underline;overflow-wrap:anywhere;}
@media(max-width:480px){.ccb .npanel{position:fixed;top:64px;left:16px;right:16px;width:auto;}}
`;
function css(){
  const document=root.document; if(!document||document.getElementById("cc-bell-css")) return;   /* the Kit page reads this file in a window of its own */
  const s=document.createElement("style"); s.id="cc-bell-css"; s.textContent=CSS; (document.head||document.documentElement).appendChild(s);
}
root.CCBell={VERSION,TOOLS,byTool,toolHead,isShut,flip,pretty,OPTIONS,LABELS,VARIATIONS,CHANGES,USED_IN,fold,clears,word,row,panel,readAsk,keepOn,wire,quote,plain,timeLabel,dayLabel,shootNews,shootItem,shootLine,shootWhat,extras,people,message,ledgerItem,link,markRead,readAll,mount,css};
css();
})(typeof window!=="undefined"?window:globalThis);
