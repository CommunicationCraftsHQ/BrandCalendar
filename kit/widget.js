/* name="cc-tool-version" content="V1.2" — the kit's live widgets: Sales and Production. */
/* ══ CC SUITE KIT · WIDGETS ══════════════════════════════════════════
   V1.0 · 27 Dec 2026 · Chirag approved mockup "01 - Outcome widgets".
   V1.1 · 27 Dec 2026 · option money:false — the Marketing Calendar shows % of goal only, never an amount.
   V1.2 · 27 Dec 2026 · class names ccwg-* ("ccw" is the message box's own class); the look loads on every draw.
   ONE copy of every live widget, reused everywhere (outcomes, dashboards).
   Variations are options of the same widget, never a copy.
     · Sales       billed in the month (Client Centre rule), % of the goal,
                   six months of bars with the goal line. Money only for the
                   outcome's owner and admins; everyone else sees % of goal.
     · Production  productions, quality shoots (4–5 stars), reels, major
                   productions (DVC, Corporate film) against their goals.
   The figures come from the database (SQL 259):
     outcome_widget_data(p_outcome, p_month)  → one outcome's widget
     production_counts(p_month)               → all of CC, no goals
   Loaded live from
     https://communicationcraftshq.github.io/BrandCalendar/kit/widget.js

   CCWidget.css()                    → adds the look once
   CCWidget.load(sb, outcomeId, d)   → Promise of the outcome's figures
   CCWidget.draw(data, opts)         → HTML for whichever widget it is
   CCWidget.sales(data, opts) / CCWidget.production(data, opts)
       opts = { money:false } hides every amount (Marketing Calendar rule); % of goal only                                          */
(function(root){
  "use strict";
  var VERSION="V1.2";
  var M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
      F=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var CSS=[
    ".ccwg{background:#fff;border:1px solid #E8E6E1;border-radius:12px;padding:14px 16px;margin:0 0 12px;font-size:13px;color:#1D1D1B}",
    ".ccwg-h{display:flex;align-items:center;gap:8px;margin:0 0 10px}",
    ".ccwg-h b{font-size:14px}",
    ".ccwg-tag{font-size:11px;color:#6B6862;background:#F1EFEA;border-radius:6px;padding:2px 7px}",
    ".ccwg-sp{flex:1}",
    ".ccwg-mo{font-size:12px;color:#6B6862}",
    ".ccwg-big{font-size:30px;font-weight:800;letter-spacing:-.02em;color:#2D5FA8;line-height:1.1}",
    ".ccwg-big small{font-size:14px;color:#6B6862;font-weight:500;margin-left:6px;letter-spacing:0}",
    ".ccwg-pct{display:inline-block;margin-left:10px;font-size:12.5px;font-weight:700;border-radius:6px;padding:3px 8px;vertical-align:6px}",
    ".ccwg-pct.g{color:#2E6B3A;background:#E6F2E8}.ccwg-pct.a{color:#8A5A0B;background:#FBF1DD}.ccwg-pct.r{color:#B8402F;background:#FBE9E6}",
    ".ccwg-sub{font-size:12.5px;color:#6B6862;margin:4px 0 12px}",
    ".ccwg-bars{position:relative;display:flex;align-items:flex-end;gap:10px;height:86px}",
    ".ccwg-bars>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%;font-size:10.5px;color:#6B6862}",
    ".ccwg-bars .b{width:100%;border-radius:4px 4px 0 0;background:#2D5FA8;min-height:2px}",
    ".ccwg-bars .cur{color:#1D1D1B;font-weight:700}",
    ".ccwg-gl{position:absolute;left:0;right:0;border-top:2px dashed #B8402F;pointer-events:none}",
    ".ccwg-goal{display:flex;justify-content:space-between;font-size:11.5px;color:#6B6862;margin-top:6px}",
    ".ccwg-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}",
    ".ccwg-tile{border:1px solid #EEECE7;border-radius:10px;padding:10px 12px;min-width:0}",
    ".ccwg-tile .k{font-size:10.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#9A968F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".ccwg-tile .v{font-size:22px;font-weight:800;margin-top:4px}",
    ".ccwg-tile .v small{font-size:13px;color:#9A968F;font-weight:600}",
    ".ccwg-bar{height:5px;border-radius:3px;background:#EEECE7;margin-top:8px;overflow:hidden}",
    ".ccwg-bar i{display:block;height:100%;background:#2E6B3A}.ccwg-bar i.w{background:#C08A1E}",
    ".ccwg-none{font-size:12.5px;color:#9A968F}",
    "@media (max-width:640px){.ccwg-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}"
  ].join("\n");
  function css(){
    if(document.getElementById("ccwg-css")) return;
    var st=document.createElement("style"); st.id="ccwg-css"; st.textContent=CSS; document.head.appendChild(st);
  }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]; }); }
  function trim(x,d){ return String(Number(x.toFixed(d))); }
  function inr(v){
    v=Number(v)||0; var a=Math.abs(v);
    if(a>=1e7) return "\u20B9"+trim(v/1e7,2)+" Cr";
    if(a>=1e5) return "\u20B9"+trim(v/1e5,1)+" L";
    return "\u20B9"+Math.round(v).toLocaleString("en-IN");
  }
  function ym(s){ var p=String(s||"").split("-"); return { y:+p[0], m:(+p[1]||1)-1 }; }
  function tone(p){ return p>=100?"g":(p>=60?"a":"r"); }
  function head(title,tag,mon){
    return '<div class="ccwg-h"><b>'+esc(title)+'</b><span class="ccwg-tag">'+esc(tag)+'</span><span class="ccwg-sp"></span>'+
      (mon?'<span class="ccwg-mo">'+esc(mon)+'</span>':'')+'</div>';
  }

  function sales(d,o){
    css(); o=o||{}; var ms=(d&&d.months)||[]; if(!ms.length) return "";
    var last=ms[ms.length-1], t=ym(last.month), mon=F[t.m]+" "+t.y;
    var goal=Number(d.goals&&d.goals.amount)||0, money=!!d.money&&o.money!==false;   /* opts.money:false — the Marketing Calendar never shows amounts */
    var h='<div class="ccwg ccwg-sales" data-ccw="sales" data-v="'+VERSION+'">'+head("Sales","From Client Centre \u00B7 live",mon);
    if(money){
      h+='<div><span class="ccwg-big">'+inr(last.total)+'<small>billed in '+F[t.m]+'</small></span>'+
         (goal?'<span class="ccwg-pct '+tone(last.pct||0)+'">'+(last.pct||0)+'% of '+inr(goal)+'</span>':'')+'</div>'+
         '<div class="ccwg-sub">'+(last.n||0)+' invoice'+(last.n===1?'':'s')+' billed'+
         (d.unbilled!=null?' \u00B7 '+d.unbilled+' still to bill this month':'')+'</div>';
    } else {
      h+=(last.pct==null?'<div class="ccwg-none">No goal set yet.</div>'
         :'<div><span class="ccwg-big">'+last.pct+'%<small>of the goal in '+F[t.m]+'</small></span></div><div class="ccwg-sub">'+(o.money===false?'Amounts are in the Client Centre.':'Amounts are seen by the owner and admins.')+'</div>');
    }
    /* bars: rupees for those who see money, % for everyone else */
    var vals=ms.map(function(x){ return money?(Number(x.total)||0):(Number(x.pct)||0); });
    var gv=money?goal:(goal||last.pct!=null?100:0);
    var top=Math.max.apply(null,vals.concat([gv,1]));
    h+='<div class="ccwg-bars">';
    ms.forEach(function(x,i){ var tm=ym(x.month);
      h+='<div'+(i===ms.length-1?' class="cur"':'')+' title="'+esc(F[tm.m]+": "+(money?inr(vals[i]):vals[i]+"%"))+'"><span class="b" style="height:'+Math.round(vals[i]/top*68)+'px"></span>'+M[tm.m]+'</div>'; });
    if(gv) h+='<span class="ccwg-gl" style="bottom:'+(Math.round(gv/top*68)+16)+'px"></span>';
    h+='</div><div class="ccwg-goal"><span>Bars: '+(money?'billed':'% of goal')+' each month</span>'+
       (gv?'<span>Goal '+(money?inr(goal)+' a month':'100%')+'</span>':'<span></span>')+'</div>';
    return h+'</div>';
  }

  var PK=[["productions","Productions"],["quality","Quality shoots"],["reels","Reels"],["major","Major productions"]];
  function production(d,o){
    css(); o=o||{}; var ms=(d&&d.months)||[]; if(!ms.length) return "";
    var last=ms[ms.length-1], t=ym(last.month), g=(d&&d.goals)||{};
    var h='<div class="ccwg ccwg-prod" data-ccw="production" data-v="'+VERSION+'">'+head("Production","From Production Planner \u00B7 live",F[t.m]+" "+t.y)+'<div class="ccwg-tiles">';
    PK.forEach(function(k){
      var v=Number(last[k[0]])||0, goal=Number(g[k[0]])||0, w=goal?Math.min(100,Math.round(v/goal*100)):0;
      h+='<div class="ccwg-tile"><div class="k" title="'+k[1]+'">'+k[1]+'</div><div class="v">'+v+(goal?' <small>/ '+goal+'</small>':'')+'</div>'+
         (goal?'<div class="ccwg-bar"><i'+(v>=goal?'':' class="w"')+' style="width:'+w+'%"></i></div>':'')+'</div>';
    });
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
  root.CCWidget={ version:VERSION, css:css, load:load, draw:draw, sales:sales, production:production, inr:inr,
    list:[{ key:"sales", name:"Sales", ver:VERSION }, { key:"production", name:"Production", ver:VERSION }] };
})(typeof window!=="undefined"?window:this);
