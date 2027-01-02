/* name="cc-tool-version" content="V1.7" — the kit's live widgets: Sales, Sign-ups and Production. */
/* ══ CC SUITE KIT · WIDGETS ══════════════════════════════════════════
   V1.0 · 27 Dec 2026 · Chirag approved mockup "01 - Outcome widgets".
   V1.1 · 27 Dec 2026 · option money:false — the Marketing Calendar shows % only, never an amount.
   V1.2 · 27 Dec 2026 · class names ccwg-* ("ccw" is the message box's own class); the look loads on every draw.
   V1.3 · 27 Dec 2026 · Chirag: "the sales widget doesn't look anything like the sales widget in Client Centre".
          SALES IS NOW THE CLIENT CENTRE DASHBOARD'S OWN SALES CARD, moved into the kit: the big billed
          figure, "% of projection", invoices billed · still to bill, Projection and Sales bars for the
          fiscal year, and "Not billed yet". The Client Centre Dashboard draws its card from here too.
          On an outcome the same card adds the outcome's goal (a pill and a dashed line). Options, not copies:
            money:false  no rupees anywhere (Marketing Calendar; anyone who is not the owner or an admin)
            head:false   no title row (the Client Centre's dashboard frame draws its own)
            list:false   no "Not billed yet" list · chart:false  no bars
            listTitle, listEmpty  the list's words (the Client Centre says "in Q3" for a longer period)
   V1.4 · 27 Dec 2026 · Chirag approved mockup "04 - Sales widget by revenue stream":
          the month's billing per revenue stream under the big figure (rupees and % of each stream's
          target; % only without money), a stream on each "Not billed yet" entry, no subtitle, the count
          line short and under the list, no due dates, and one colour rule: projection red, goal grey.
          The title row's look now comes with the widget, so it reads the same in every tool.
   V1.5 · 27 Dec 2026 · Chirag approved mockup "06 - Sales widget by revenue stream" (with International and
          Advantage swapped): the big figure and the stream figures share one row; every stream figure, and
          Not sorted, can be clicked and lists the invoices billed in it (its share of each); "Show not billed"
          goes back. The picked figure turns blue. Fixed order and short names: Creative, Production house,
          Performance mkt, Influencer & PR, Experience & print, International, Advantage, Not sorted.
          Streams travel as keys (cr, ph, pm, pr, ex, int, adv); names are given here.
   V1.6 · 29 Dec 2026 · Chirag: credit notes inside the same Sales card, the layout unchanged. With
          model.gross and model.credit the big figure is the actual sales (bills less the credit notes
          issued in the period) and one small line under it reads "₹X billed · − ₹Y credit notes".
          Under "Not billed yet" the card lists the period's credit notes (model.cn: client, against,
          bill, d, amount) with their total. Bars are the
          actual sales; the tip names the credit notes. A credit note counts in the month it was issued.
   V1.7 · 2 Jan 2027 · Chirag approved mock-up "01 - Client Centre sign-ups widget and double contracts":
          SIGN-UPS joins the kit, built from the Sales card's own parts. The big figure, then one figure per
          split in the same grid as the Sales streams: New clients, Renewals, Upsells, Internal renewals,
          Without contract, Domestic, International, Not sorted, Labdhi. A figure with a target carries
          its % (green at 100) and "of ₹X" after its name. Every figure can be clicked and lists the
          contracts behind it, with a total that matches the figure; "Show all" goes back. A contract with
          no signed date says so in orange.
          CCWidget.signups(model, opts): model = { month, sel, months:[{month,v}], total, n, newClients,
            tiles:[{k,label,v,target,mu}], rows:[{client,what,kind,by,amount,d,nosig,dup,ks:[tile keys]}],
            notes:{k:text} }   opts as Sales (head, id, onPick, chart, list, listTitle, listEmpty).
   ONE copy of every live widget, reused everywhere. Loaded live from
     https://communicationcraftshq.github.io/BrandCalendar/kit/widget.js

   CCWidget.load(sb, outcomeId, day)  → Promise of the outcome's figures (outcome_widget_data, SQL 261)
   CCWidget.draw(data, opts)          → HTML for whichever widget it is
   CCWidget.sales(model, opts)        → the Sales card. model = { month:"2026-12", months:[{month,proj,sales}],
        total, n, pct, still, waiting:[{client,what,no,amount,streams:[names]}], goal, goal_pct, money, sel:[months],
        streams:[{name,billed,target} or {name,pct}], none }   (V1.4; opts.streams:false hides the stream figures)
   CCWidget.production(data, opts)    → the Production card
   opts.id + opts.onPick(month)       → a click on a bar or the period chip picks a month           */
(function(root){
  "use strict";
  var VERSION="V1.7";
  var M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
      F=["January","February","March","April","May","June","July","August","September","October","November","December"];
  /* the Client Centre Dashboard's own look (clients.css, V12 Havana), under .ccwg so it never touches anything else */
  var CSS=[
    ".ccwg{background:#fff;border:1px solid #E8E6E1;border-radius:12px;margin:0 0 12px;overflow:hidden;color:var(--text,#111);font-size:13px}",
    ".ccwg.bare{border:0;border-radius:0;margin:0;background:transparent;overflow:visible}",
    ".ccwg .dc-h{min-height:46px}",
    ".ccwg .dc-h{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 14px 0 20px;border-bottom:1px solid #F1EFEB;white-space:nowrap}",
    ".ccwg .dc-h .dc-t{font-weight:800;font-size:14.5px}.ccwg .dc-h .sp{flex:1}",
    ".ccwg .dc-h .dc-n{background:#F1EFEB;border-radius:6px;padding:0 7px;font-weight:700;font-size:12px;height:20px;display:inline-flex;align-items:center}",
    ".ccwg .dc-h .dc-sub{color:var(--muted,#6B675F);font-weight:600;font-size:12px}",
    ".ccwg .dc-h .dcf-tm{display:inline-flex;align-items:center;gap:7px;height:28px;padding:0 10px;border:1px solid #E7E3DC;border-radius:8px;background:#fff;font-size:12.5px;font-weight:700;cursor:pointer}",
    ".ccwg .dc-h .dcf-tm i{font-size:14px;color:#55524C}.ccwg .dc-h .dcf-tm .cv{color:#8A867E;font-size:13px}",
    ".ccwg .ccwg-b{padding:6px 20px 14px;display:flex;flex-direction:column;min-width:0}",
    ".ccwg.bare .ccwg-b{padding:0}",
    ".ccwg .dsh-big{display:flex;align-items:baseline;gap:12px;margin:4px 0 2px;flex-wrap:wrap}",
    ".ccwg .dsh-big .n{font-size:30px;font-weight:800;letter-spacing:-.01em}",
    ".ccwg .n.bl{color:#2B6CB0}.ccwg .n.ok{color:#1E6B2E}.ccwg .n.dk{color:#111}",
    ".ccwg .cap{color:var(--muted,#6B675F);font-size:12.5px}",
    ".ccwg .delta{font-size:12px;font-weight:700;padding:2px 7px;border-radius:6px}",
    ".ccwg .delta.up{background:#E8F3EA;color:#1E6B2E}.ccwg .delta.dn{background:#FBECEA;color:var(--acc,#D23B2B)}.ccwg .delta.gl{background:#F1EFEA;color:#55524C}",
    ".ccwg .dsh-legend{display:flex;gap:14px;font-size:11.5px;color:var(--muted,#6B675F);margin-top:12px}",
    ".ccwg .dsh-legend i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:-1px}",
    ".ccwg .dsh-legend i.ghost{background:#F2C6C0}.ccwg .dsh-legend i.bl{background:#2B6CB0}.ccwg .dsh-legend i.gline{width:12px;height:0;border-top:2px dashed #8A867E;border-radius:0;vertical-align:3px}",
    ".ccwg .dsh-chart{position:relative;display:flex;align-items:flex-end;gap:6px;height:86px;margin:14px 0 4px}",
    ".ccwg .dsh-col{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;min-width:0}",
    ".ccwg .dsh-col>i{width:100%;border-radius:4px 4px 0 0;display:block;background:#DCD8CF}",
    ".ccwg .dsh-col>i.dark{background:#DCD8CF}.ccwg .dsh-col.on>i.dark{background:#111}",
    ".ccwg .dsh-pair{display:flex;gap:2px;width:100%;flex:1;align-items:flex-end}",
    ".ccwg .dsh-pair i{flex:1;display:block;border-radius:3px 3px 0 0}",
    ".ccwg .dsh-pair i.ghost{background:#F2C6C0}.ccwg .dsh-pair i.bl{background:#2B6CB0}",
    ".ccwg .dsh-col.on .dsh-pair{outline:2px solid #111;outline-offset:1px;border-radius:3px}",
    ".ccwg .dsh-col em{font-style:normal;font-size:10px;color:var(--muted,#6B675F);font-weight:600}",
    ".ccwg .dsh-col.on em{color:#111;font-weight:800}",
    ".ccwg .dsh-chart.pick .dsh-col{cursor:pointer}.ccwg .dsh-chart.pick .dsh-col:hover em{color:#111}",
    ".ccwg .dsh-chart.pick .dsh-col:hover>i,.ccwg .dsh-chart.pick .dsh-col:hover .dsh-pair{filter:brightness(.92)}",
    ".ccwg .ccwg-gl{position:absolute;left:0;right:0;border-top:2px dashed #8A867E;pointer-events:none}",
    ".ccwg .dsh-lh{font-size:10px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--subtle,#9A968F);margin:14px 0 4px}",
    ".ccwg .dsh-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:7px 0;border-top:1px solid #F1EFEA;font-size:13px}",
    ".ccwg .dsh-lh+.dsh-row{border-top:0}",
    ".ccwg .dsh-row .c{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".ccwg .dsh-row .c small{display:block;font-weight:500;color:var(--muted,#6B675F);font-size:11.5px;overflow:hidden;text-overflow:ellipsis}",
    ".ccwg .dsh-row .v{font-weight:700;white-space:nowrap}",
    ".ccwg .pill{font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:6px;white-space:nowrap}",
    ".ccwg .pill.ok{background:#E8F3EA;color:#1E6B2E}.ccwg .pill.am{background:#FBF3E4;color:#A5660F}.ccwg .pill.rd{background:#FBECEA;color:var(--acc,#D23B2B)}.ccwg .pill.gr{background:#F1EFEA;color:#666}",
    ".ccwg .dsh-none{font-size:12.5px;color:var(--muted,#6B675F);padding:6px 0}",
    ".ccwg .dsh-row.x{display:none}.ccwg.all .dsh-row.x{display:grid}",
    ".ccwg .dsh-more{display:inline-block;margin-top:8px;font-size:12.5px;font-weight:700;color:var(--acc,#D23B2B);cursor:pointer}",
    ".ccwg .dsh-trio{display:grid;grid-template-columns:repeat(3,1fr);margin:12px 0 4px;border-top:1px solid var(--div,#E8E6E1);border-bottom:1px solid var(--div,#E8E6E1)}",
    ".ccwg .dsh-trio div{padding:9px 0;min-width:0}.ccwg .dsh-trio div+div{border-left:1px solid var(--div,#E8E6E1);padding-left:12px}",
    ".ccwg .dsh-trio b{display:block;font-size:16px}.ccwg .dsh-trio b small{font-size:12px;color:var(--muted,#6B675F);font-weight:600}",
    ".ccwg .dsh-trio span{font-size:11.5px;color:var(--muted,#6B675F);font-weight:600}",
    ".ccwg .dsh-trio .ok{color:#1E6B2E}.ccwg .dsh-trio .dn{color:var(--acc,#D23B2B)}",
    ".ccwg .ccwg-st{grid-template-columns:repeat(4,1fr);row-gap:2px;padding:4px 0}.ccwg .ccwg-st div,.ccwg .ccwg-st div+div{border:0;padding:6px 12px 6px 0;min-width:0}",
    ".ccwg .ccwg-st span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.ccwg .ccwg-st b small.ok{color:#1E6B2E}.ccwg .ccwg-st b small.gl{color:#8A867E}",
    ".ccwg .ccwg-st .mu b,.ccwg .ccwg-st .mu span{color:var(--muted,#6B675F)}",
    ".ccwg .ccwg-sc{color:var(--muted,#6B675F);font-size:12px;font-weight:600;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}",
    ".ccwg .ccwg-cnt{margin-top:8px}",
    ".ccwg .ccwg-top{display:flex;gap:18px;align-items:flex-start}",
    ".ccwg .ccwg-top .dsh-big{flex-direction:column;align-items:flex-start;gap:6px;margin:4px 0 0;min-width:160px}",
    ".ccwg .ccwg-top{border-bottom:1px solid var(--div,#E8E6E1);padding-bottom:8px}.ccwg .ccwg-top .ccwg-st{flex:1;margin:0;border:0}",
    ".ccwg .ccwg-bn+.dsh-row{border-top:0}",
    ".ccwg .ccwg-st div[data-k]{cursor:pointer;border-radius:8px;padding:6px 8px!important;margin-left:-8px}.ccwg .ccwg-st div[data-k]:hover b{color:#2B6CB0}",
    ".ccwg .ccwg-st div.on b,.ccwg .ccwg-st div.on span{color:#2B6CB0!important}.ccwg .ccwg-st span{font-size:11px}",
    ".ccwg .ccwg-x{float:right;text-transform:none;letter-spacing:0;font-size:12px;font-weight:700;color:var(--acc,#D23B2B);cursor:pointer}",
    /* V1.6 — the credit-notes line under the big figure */
    ".ccwg .ccwg-cn{font-size:12px;color:var(--muted,#6B675F);font-weight:600;white-space:nowrap}",
    ".ccwg .ccwg-cn .rd{color:var(--acc,#D23B2B)}",
        ".ccwg .dsh-row .v.rd{color:var(--acc,#D23B2B)}",
    /* V1.7 — Sign-ups */
    ".ccwg .ccwg-st.su3{grid-template-columns:repeat(3,1fr)}",
    ".ccwg .dsh-row.ccwg-sr{grid-template-columns:minmax(0,1fr) auto auto auto}",
    ".ccwg .ccwg-by{font-size:12px;color:var(--muted,#6B675F);font-weight:600;white-space:nowrap}",
    ".ccwg .ccwg-ns{color:#A5660F}.ccwg .pill.bl{background:#E9F0F8;color:#2B6CB0}",
    ".ccwg .ccwg-tot{display:none;justify-content:space-between;font-weight:800;border-top:2px solid #111;padding:8px 0 0;margin-top:2px}",
    ".ccwg[data-pick]:not([data-pick='']) .ccwg-tot{display:flex}",
    ".ccwg[data-pick]:not([data-pick='']) .dsh-row.ccwg-sr.x{display:grid}",
    ".ccwg[data-pick]:not([data-pick='']) .ccwg-sm{display:none}",
    "@media (max-width:560px){.ccwg .ccwg-top{flex-direction:column}}",
    "@media (max-width:480px){.ccwg .ccwg-st{grid-template-columns:repeat(2,1fr)}}",
    "@media (max-width:480px){.ccwg .dsh-trio b{font-size:14px}}"
  ].join("\n");
  function css(){
    if(typeof document==="undefined"||document.getElementById("ccwg-css")) return;
    var st=document.createElement("style"); st.id="ccwg-css"; st.textContent=CSS; document.head.appendChild(st);
  }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }
  function trim(x,d){ return String(Number(x.toFixed(d))); }
  /* the Client Centre's short(): ₹1.49 Cr · ₹68.1 L */
  function inr(v){
    v=Number(v)||0; var a=Math.abs(v);
    if(a>=1e7) return "\u20B9"+trim(v/1e7,2)+" Cr";
    if(a>=1e5) return "\u20B9"+trim(v/1e5,1)+" L";
    return "\u20B9"+Math.round(v).toLocaleString("en-IN");
  }
  function full(v){ return "\u20B9"+Math.round(Number(v)||0).toLocaleString("en-IN"); }
  function ymOf(s){ var p=String(s||"").split("-"); return { y:+p[0], m:(+p[1]||1)-1 }; }
  function dText(d){ if(!d) return ""; var p=String(d).slice(0,10).split("-"); return (+p[2])+" "+M[(+p[1])-1]; }
  function plural(n,a,b){ return n+" "+(n===1?a:b); }

  /* who gets told about a picked month */
  var PICK={};
  function _pick(id,m){ var f=PICK[id]; if(f) f(m); }
  function _period(ev,id,el,m){
    if(ev){ ev.stopPropagation&&ev.stopPropagation(); }
    var f=PICK[id]; if(!f) return;
    if(root.CCMonth&&root.CCMonth.pick){ var p=ymOf(m); root.CCMonth.pick(ev,el,p.y*12+p.m,function(n){ f(Math.floor(n/12)+"-"+String(n%12+1).padStart(2,"0")); }); }
  }
  function head(o,title,n,sub,mon){
    if(o.head===false) return "";
    var per=mon?(PICK[o.id]
      ?'<span class="dcf-tm" title="Period" onclick="CCWidget._period(event,\''+esc(o.id)+'\',this,\''+mon+'\')"><i class="ti ti-calendar"></i><b>'+esc(F[ymOf(mon).m]+" "+ymOf(mon).y)+'</b><i class="ti ti-chevron-down cv"></i></span>'
      :'<span class="dcf-tm" title="Period"><i class="ti ti-calendar"></i><b>'+esc(F[ymOf(mon).m]+" "+ymOf(mon).y)+'</b></span>'):"";
    return '<div class="dc-h"><b class="dc-t">'+esc(title)+'</b>'+(n!=null?'<span class="dc-n">'+n+'</span>':"")+
      (sub?'<span class="dc-sub">'+esc(sub)+'</span>':"")+'<span class="sp"></span>'+per+'</div>';
  }
  function bars(ms,sel,pickId,a,b,o){
    /* a and b are figures per month; with b the bars stand in pairs (Projection, Sales) as on the Client Centre */
    var max=Math.max.apply(null,[1].concat(ms.map(function(x){ return Math.max(Number(x[a])||0,b?Number(x[b])||0:0); })).concat(o.goal?[Number(o.goal)]:[]));
    var on=function(m){ return sel.indexOf(m)>=0; };
    var h='<div class="dsh-chart'+(pickId?' pick':'')+'">';
    ms.forEach(function(x){
      var t=ymOf(x.month), tip=F[t.m]+" "+t.y+(o.money!==false?" \u00B7 "+inr(x[a]||0)+(b&&Number(x.cn)>0?" projection \u00B7 "+inr(x[b]||0)+" sales after "+inr(x.cn)+" credit notes":""):"");
      h+='<div class="dsh-col'+(on(x.month)?' on':'')+'" title="'+esc(tip)+'"'+(pickId?' onclick="CCWidget._pick(\''+esc(pickId)+'\',\''+x.month+'\')"':'')+'>'+
        (b?'<div class="dsh-pair"><i class="ghost" style="height:'+Math.round((Number(x[a])||0)/max*100)+'%"></i><i class="bl" style="height:'+Math.round((Number(x[b])||0)/max*100)+'%"></i></div>'
          :'<i class="dark" style="height:'+Math.max(2,Math.round((Number(x[a])||0)/max*100))+'%"></i>')+
        '<em>'+M[t.m]+'</em></div>';
    });
    /* the goal, a dashed line at its height (the 86px chart less the 18px month row) */
    if(o.goal) h+='<span class="ccwg-gl" style="bottom:'+(18+Math.round(Number(o.goal)/max*68))+'px"></span>';
    return h+'</div>';
  }

  /* V1.5 — the streams' order and short names (Chirag, mockup 06) */
  var SK=["cr","ph","pm","pr","ex","int","adv"];
  var SN={cr:"Creative",ph:"Production house",pm:"Performance mkt",pr:"Influencer & PR",ex:"Experience & print",int:"International",adv:"Advantage"};
  var SOLD={"Remaining creative":"cr","Production house":"ph","Performance marketing":"pm","Influencer & PR":"pr","Experience design & printing":"ex","Experience & print":"ex","International clients":"int","International":"int","Advantage":"adv","Creative":"cr"};
  function sk(x){ return SN[x]?x:(SOLD[x]||x); }
  function sname(x){ return SN[sk(x)]||String(x); }
  /* a click on a stream figure: the list shows that stream's billed invoices, or goes back */
  function _stream(el,k){
    var c=el.closest(".ccwg"); if(!c) return;
    var now=c.getAttribute("data-pick")===k?"":k;
    c.setAttribute("data-pick",now);
    c.querySelectorAll(".ccwg-st [data-k],.ccwg-cn [data-k]").forEach(function(x){ x.classList.toggle("on",x.getAttribute("data-k")===now); });
    var any=0;
    c.querySelectorAll(".ccwg-br").forEach(function(r){ var on=now&&r.getAttribute("data-k")===now; r.style.display=on?"":"none"; if(on) any++; });
    var t=c.querySelector(".ccwg-bh"); if(t){ t.style.display=now&&now!=="cn"?"":"none"; var n=t.querySelector(".nm"); if(n) n.textContent=now==="none"?"Not sorted":(SN[now]||now); }
    c.querySelectorAll(".ccwg-cr").forEach(function(r){ r.style.display=now==="cn"?"":"none"; if(now==="cn") any++; });
    var e=c.querySelector(".ccwg-bn"); if(e) e.style.display=now&&!any?"":"none";
    c.querySelectorAll(".ccwg-wl").forEach(function(x){ x.style.display=now?"none":""; });
  }

  /* ── SALES — the Client Centre Dashboard's Sales card ── */
  function sales(d,o){
    css(); o=o||{}; d=d||{}; var ms=d.months||[]; if(!ms.length) return "";
    if(o.onPick&&o.id) PICK[o.id]=o.onPick;
    var money=d.money!==false&&o.money!==false, mon=d.month||ms[ms.length-1].month, sel=d.sel||[mon];
    var goal=money?d.goal:(d.goal||null), still=d.still!=null?d.still:(d.waiting||[]).length;
    var h='<div class="ccwg dsh'+(o.head===false?' bare':'')+'" data-ccw="sales" data-v="'+VERSION+'">'+
      head(o,"Sales",d.n,"",mon)+'<div class="ccwg-b">';
    h+='<div class="ccwg-top">';
    if(money){
      h+='<div class="dsh-big"><span class="n bl">'+inr(d.total)+'</span>'+
        (d.pct!=null?'<span class="delta '+(d.pct>=100?'up':'dn')+'">'+d.pct+'% of projection</span>':'')+
        (d.goal_pct!=null&&d.goal?'<span class="delta '+(d.goal_pct>=100?'up':'gl')+'">'+d.goal_pct+'% of goal '+inr(d.goal)+'</span>':'')+
        (d.credit!=null&&d.gross!=null&&Number(d.credit)>0?'<span class="ccwg-cn">'+inr(d.gross)+' billed \u00B7 <span class="rd">\u2212 '+inr(d.credit)+' credit notes</span></span>':'')+'</div>';
    } else {
      var p=d.goal_pct!=null?d.goal_pct:d.pct;
      h+='<div class="dsh-big"><span class="n bl">'+(p!=null?p+'%':'\u2014')+'</span><span class="cap">'+(d.goal_pct!=null?'of the goal':'of projection')+'</span>'+
        (d.goal_pct!=null&&d.pct!=null?'<span class="delta '+(d.pct>=100?'up':'dn')+'">'+d.pct+'% of projection</span>':'')+'</div>';
    }
    /* V1.4/V1.5 — the month's billing by revenue stream, beside the big figure; % of each stream's goal in grey */
    if(d.streams&&d.streams.length&&o.streams!==false){
      var byk={}; d.streams.forEach(function(s){ byk[sk(s.k||s.name)]=s; });
      h+='<div class="dsh-trio ccwg-st">';
      SK.forEach(function(k){
        var s=byk[k]; if(!s) return;
        var pc=s.pct!=null?s.pct:(s.target?Math.round((Number(s.billed)||0)/s.target*100):null);
        if(money) h+='<div data-k="'+k+'" onclick="CCWidget._stream(this,\''+k+'\')"><b>'+inr(s.billed||0)+(pc!=null?' <small class="'+(pc>=100?'ok':'gl')+'">'+pc+'%</small>':'')+'</b><span>'+esc(SN[k])+'</span></div>';
        else h+='<div class="np"><b>'+(pc!=null?pc+'%':'\u2014')+'</b><span>'+esc(SN[k])+'</span></div>';
      });
      if(money&&Number(d.none)>0) h+='<div class="mu" data-k="none" onclick="CCWidget._stream(this,\'none\')"><b>'+inr(d.none)+'</b><span>Not sorted</span></div>';
      h+='</div>';
    }
    h+='</div>';
    if(o.chart!==false){
      h+='<div class="dsh-legend"><span><i class="ghost"></i>Projection</span><span><i class="bl"></i>Sales</span>'+(goal?'<span><i class="gline"></i>Goal</span>':'')+'</div>';
      h+=bars(ms,sel,o.onPick?o.id:null,"proj","sales",{money:money,goal:goal});
    }
    if(money&&o.list!==false&&d.billed){
      var tb=ymOf(mon);
      h+='<div class="dsh-lh ccwg-bh" style="display:none">Billed in '+F[tb.m]+' \u00B7 <span class="nm"></span><span class="ccwg-x" onclick="CCWidget._stream(this,this.closest(\'.ccwg\').getAttribute(\'data-pick\'))">Show not billed</span></div>';
      h+='<div class="dsh-none ccwg-bn" style="display:none">Nothing billed in this stream.</div>';
      d.billed.forEach(function(r){
        var ks=(r.streams||[]).map(sk);
        h+='<div class="dsh-row ccwg-br" data-k="'+esc(r.k?sk(r.k):'none')+'" style="display:none"><span class="c">'+esc(r.client)+'<small>'+esc(r.what)+(r.no?' \u00B7 '+esc(r.no):'')+'</small></span>'+
          '<span class="ccwg-sc">'+esc(ks.length?ks.map(function(x){ return SN[x]||x; }).join(' \u00B7 '):'No stream')+'</span>'+
          '<span class="v">'+full(r.amount)+'</span></div>';
      });
    }
    if(money&&o.list!==false&&d.waiting){
      var t=ymOf(mon), w=d.waiting;
      h+='<div class="dsh-lh ccwg-wl">'+esc(o.listTitle||('Not billed yet in '+F[t.m]))+'</div>';
      if(!w.length) h+='<div class="dsh-none ccwg-wl">'+esc(o.listEmpty||('Everything due in '+F[t.m]+' is billed.'))+'</div>';
      w.forEach(function(r,i){
        h+='<div class="dsh-row ccwg-wl'+(i>=10?' x':'')+'"><span class="c">'+esc(r.client)+'<small>'+esc(r.what)+(r.no?' \u00B7 '+esc(r.no):'')+'</small></span>'+
          '<span class="ccwg-sc">'+esc((r.streams||[]).map(sname).join(' \u00B7 '))+'</span>'+
          '<span class="v">'+full(r.amount)+'</span></div>';
      });
      if(w.length>10) h+='<span class="dsh-more ccwg-wl" onclick="var c=this.closest(\'.ccwg\');c.classList.toggle(\'all\');this.textContent=c.classList.contains(\'all\')?\'Show less\':\'Show all '+w.length+'\'">Show all '+w.length+'</span>';
    }
    if(money&&o.list!==false&&d.cn&&d.cn.length){
      var tc=ymOf(mon), ct=0;
      h+='<div class="dsh-lh ccwg-wl">'+esc(o.cnTitle||('Credit notes in '+F[tc.m]))+' \u00B7 '+d.cn.length+'</div>';
      d.cn.forEach(function(r){ ct+=Number(r.amount)||0;
        h+='<div class="dsh-row ccwg-wl"><span class="c">'+esc(r.client)+'<small>Against bill '+esc(r.against||'\u2014')+(r.bill?' \u00B7 bill raised '+esc(r.bill):'')+' \u00B7 '+esc(dText(r.d))+'</small></span>'+
          '<span class="ccwg-sc"></span><span class="v rd">\u2212 '+full(r.amount)+'</span></div>'; });
      h+='<div class="dsh-row ccwg-wl"><span class="c">Total credit notes</span><span></span><span class="v rd">\u2212 '+full(ct)+'</span></div>';
    }
    h+='<div class="cap ccwg-cnt">'+(d.n||0)+' billed \u00B7 '+still+' to bill</div>';
    return h+'</div></div>';
  }


  /* ── SIGN-UPS (V1.7) — the Sales card's parts, one figure per split ── */
  function _su(el,k){
    var c=el.closest(".ccwg"); if(!c) return;
    var now=c.getAttribute("data-pick")===k?"":k; c.setAttribute("data-pick",now);
    c.querySelectorAll(".ccwg-st [data-k]").forEach(function(x){ x.classList.toggle("on",x.getAttribute("data-k")===now); });
    var n=0,t=0;
    c.querySelectorAll(".ccwg-sr").forEach(function(r){
      var on=!now||(" "+r.getAttribute("data-ks")+" ").indexOf(" "+now+" ")>=0;
      r.style.display=on?"":"none"; if(on&&now){ n++; t+=Number(r.getAttribute("data-v"))||0; }
    });
    var h=c.querySelector(".ccwg-sh"); if(h){ var nm=h.querySelector(".nm"), bk=h.querySelector(".ccwg-x");
      nm.textContent=now?(h.getAttribute("data-t-"+now.replace(/[^a-z0-9]/gi,"_"))||""):h.getAttribute("data-all"); bk.style.display=now?"":"none"; }
    var e=c.querySelector(".ccwg-sn"); if(e){ var note=now?e.getAttribute("data-n-"+now.replace(/[^a-z0-9]/gi,"_")):""; e.textContent=note||(now?"Nothing here.":""); e.style.display=now&&!n?"":"none"; }
    var tt=c.querySelector(".ccwg-tot"); if(tt) tt.innerHTML="<span>"+plural(n,"contract","contracts")+"</span><span>"+full(t)+"</span>";
  }
  function signups(d,o){
    css(); o=o||{}; d=d||{}; var ms=d.months||[]; if(!ms.length) return "";
    if(o.onPick&&o.id) PICK[o.id]=o.onPick;
    var mon=d.month||ms[ms.length-1].month, sel=d.sel||[mon], rows=d.rows||[], tiles=d.tiles||[];
    var key=function(k){ return String(k).replace(/[^a-z0-9]/gi,"_"); };
    var h='<div class="ccwg dsh'+(o.head===false?' bare':'')+'" data-ccw="signups" data-v="'+VERSION+'" data-pick="">'+
      head(o,"Sign-ups",d.n,"",mon)+'<div class="ccwg-b"><div class="ccwg-top">'+
      '<div class="dsh-big"><span class="n ok">'+inr(d.total)+'</span><span class="cap">'+plural(d.n||0,"contract","contracts")+' \u00B7 '+plural(d.newClients||0,"new client","new clients")+'</span></div>'+
      '<div class="dsh-trio ccwg-st su3">';
    tiles.forEach(function(x){
      var pc=x.target?Math.round((Number(x.v)||0)/x.target*100):null;
      h+='<div data-k="'+esc(x.k)+'"'+(x.mu?' class="mu"':'')+(x.target?' title="'+esc(inr(x.v)+' of '+inr(x.target)+' target')+'"':'')+' onclick="CCWidget._su(this,\''+esc(x.k)+'\')"><b>'+inr(x.v||0)+
        (pc!=null?' <small class="'+(pc>=100?'ok':'gl')+'">'+pc+'%</small>':'')+'</b><span>'+esc(x.label)+(x.target?' \u00B7 of '+esc(inr(x.target)):'')+'</span></div>';
    });
    h+='</div></div>';
    if(o.chart!==false) h+=bars(ms,sel,o.onPick?o.id:null,"v",null,{money:true});
    if(o.list!==false){
      var att=''; tiles.forEach(function(x){ att+=' data-t-'+key(x.k)+'="'+esc((x.title||x.label)+' \u00B7 '+(o.when||''))+'"'; });
      var nts=''; Object.keys(d.notes||{}).forEach(function(k){ nts+=' data-n-'+key(k)+'="'+esc(d.notes[k])+'"'; });
      h+='<div class="dsh-lh ccwg-sh" data-all="'+esc(o.listTitle||'Signed')+'"'+att+'><span class="nm">'+esc(o.listTitle||'Signed')+'</span><span class="ccwg-x" style="display:none" onclick="CCWidget._su(this,this.closest(\'.ccwg\').getAttribute(\'data-pick\'))">Show all</span></div>';
      h+='<div class="dsh-none ccwg-sn" style="display:none"'+nts+'></div>';
      if(!rows.length) h+='<div class="dsh-none">'+esc(o.listEmpty||'No contracts signed.')+'</div>';
      rows.forEach(function(r,i){
        var pc=r.kind==='New'||r.kind==='New clients'?'ok':r.kind==='Internal renewal'?'bl':r.kind==='Without contract'?'am':'gr';
        h+='<div class="dsh-row ccwg-sr'+(i>=10?' x':'')+'" data-ks="'+esc((r.ks||[]).join(' '))+'" data-v="'+(Number(r.amount)||0)+'"><span class="c">'+esc(r.client)+
          '<small>'+esc(r.what)+(r.d?' \u00B7 '+(r.nosig?'<span class="ccwg-ns">no signed date \u00B7 counted from start '+esc(dText(r.d))+'</span>':esc((r.from?'from ':'signed ')+dText(r.d))):'')+
          (r.part?' \u00B7 '+esc(r.part):'')+(r.dup?' \u00B7 <span class="ccwg-ns">possible double</span>':'')+'</small></span>'+
          '<span class="ccwg-by">'+esc(r.by===false?'Sales order':'Closed by '+(r.by||'\u2014'))+'</span>'+
          '<span class="pill '+pc+'">'+esc(r.kindLabel||r.kind)+'</span><span class="v">'+full(r.amount)+'</span></div>';
      });
      if(rows.length>10) h+='<span class="dsh-more ccwg-sm" onclick="var c=this.closest(\'.ccwg\');c.classList.toggle(\'all\');this.textContent=c.classList.contains(\'all\')?\'Show less\':\'Show all '+rows.length+'\'">Show all '+rows.length+'</span>';
      h+='<div class="ccwg-tot"></div>';
    }
    return h+'</div></div>';
  }

  /* ── PRODUCTION — same card, the Production Planner's counts ── */
  var PK=[["quality","Quality shoots"],["reels","Reels"],["major","Major productions"]];   /* productions is the big figure, so it is not repeated here */
  function production(d,o){
    css(); o=o||{}; d=d||{}; var ms=d.months||[]; if(!ms.length) return "";
    if(o.onPick&&o.id) PICK[o.id]=o.onPick;
    var mon=d.month||ms[ms.length-1].month, cur=ms.filter(function(x){ return x.month===mon; })[0]||ms[ms.length-1], g=d.goals||{};
    var gp=Number(g.productions)||0, v=Number(cur.productions)||0;
    var h='<div class="ccwg dsh'+(o.head===false?' bare':'')+'" data-ccw="production" data-v="'+VERSION+'">'+
      head(o,"Production",v,"from the Production Planner",mon)+'<div class="ccwg-b">'+
      '<div class="dsh-big"><span class="n dk">'+v+'</span><span class="cap">productions</span>'+
      (gp?'<span class="delta '+(v>=gp?'up':'dn')+'">'+Math.round(v/gp*100)+'% of goal '+gp+'</span>':'')+'</div>'+
      '<div class="dsh-trio">';
    PK.forEach(function(k){
      var n=Number(cur[k[0]])||0, goal=Number(g[k[0]])||0;
      h+='<div><b class="'+(goal?(n>=goal?'ok':'dn'):'')+'">'+n+(goal?' <small>/ '+goal+'</small>':'')+'</b><span>'+k[1]+'</span></div>';
    });
    h+='</div>'+bars(ms,[mon],o.onPick?o.id:null,"productions",null,{money:true,goal:gp||null});
    return h+'</div></div>';
  }
  function draw(d,o){
    if(!d||!d.widget) return "";
    return d.widget==="sales"?sales(d,o):d.widget==="production"?production(d,o):"";
  }
  function load(sb,id,day){
    var a={ p_outcome:id }; if(day) a.p_month=day;
    return Promise.resolve(sb.rpc("outcome_widget_data",a)).then(function(r){ if(r.error) throw r.error; return r.data; });
  }
  root.CCWidget={ version:VERSION, _stream:_stream, _su:_su, css:css, load:load, draw:draw, sales:sales, signups:signups, production:production, inr:inr,
    _pick:_pick, _period:_period,
    list:[{ key:"sales", name:"Sales", ver:VERSION }, { key:"signups", name:"Sign-ups", ver:VERSION }, { key:"production", name:"Production", ver:VERSION }] };
})(typeof window!=="undefined"?window:this);
