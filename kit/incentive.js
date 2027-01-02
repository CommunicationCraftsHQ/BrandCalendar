/* name="cc-tool-version" content="V1.0" — the kit's Incentive block on an outcome. */
/* ══ CC SUITE KIT · INCENTIVE ════════════════════════════════════════
   V1.0 · 2 Jan 2027 · Chirag approved the plan "01 - Collaterals and Incentives Move":
   "whatever outcome is allocated to that person, on that only the incentive is provided."
   ONE copy of how an incentive reads on an outcome. Loaded live from
     https://communicationcraftshq.github.io/BrandCalendar/kit/incentive.js

   A plan is a row of incentive_plans: slabs, rules, monthly_target, basis, valid_to, doc_url, doc_signed.
   Three kinds of plan, read from its slabs:
     rate    {from, rate, label}      % of the month's sign-ups, by slab
     amount  {from, amount}           rupees a month, by slab, plus {kind:"fee", fee, label}
     part    {kind:"part", pct, label} one % per kind of business

   CCIncentive.summary(plan, part)    → "₹4,000 to ₹20,000 a month" (plain text)
   CCIncentive.chip(plan, part)       → the small green chip for a row
   CCIncentive.block(plan, opts)      → the block under an outcome's brief
        opts = { part, open, toggle:"js", change:"js" }   part = the label of the one line this outcome pays for
   CCIncentive.css()                  → adds its look once
   Money is never fetched here: a place that may not show it never has a plan to pass.            */
(function(root){
  "use strict";
  var VERSION="V1.0";
  var M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var CSS=[
    ".cci{border:1px solid #E8E6E1;border-radius:12px;background:#fff;margin:0 0 12px;overflow:hidden;font-size:13px;color:var(--text,#111)}",
    ".cci-h{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 14px;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer;flex-wrap:wrap}",
    ".cci-h:focus-visible{outline:2px solid #D62828;outline-offset:-2px}",
    ".cci-h b{font-weight:700}.cci-sp{flex:1}.cci-dim{color:#6B6B6B;font-size:12px}",
    ".cci-chip{display:inline-block;background:#E8F3EC;color:#1F6B3F;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:600;white-space:nowrap}",
    ".cci-b{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;padding:4px 14px 14px;border-top:1px solid #F0EEE9}",
    ".cci-b h4{margin:12px 0 6px;font-size:12px;font-weight:700;color:#6B6B6B}",
    ".cci-t{width:100%;border-collapse:collapse}.cci-t td{padding:6px 0;border-bottom:1px solid #F0EEE9}.cci-t tr:last-child td{border-bottom:0}",
    ".cci-t td.r{text-align:right;font-weight:600;white-space:nowrap}.cci-t tr.hit td{font-weight:700}",
    ".cci-b ul{margin:0;padding:0 0 0 16px}.cci-b li{margin:0 0 6px;line-height:1.45}",
    ".cci-f{grid-column:1/-1;display:flex;gap:16px}.cci-f a{color:inherit;font-weight:600;text-decoration:underline;cursor:pointer}",
    "@media(max-width:700px){.cci-b{grid-template-columns:minmax(0,1fr);gap:0}}"
  ].join("\n");
  function css(){ if(document.getElementById("cci-css")) return; var s=document.createElement("style"); s.id="cci-css"; s.textContent=CSS; document.head.appendChild(s); }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); }
  function rs(n){ return "\u20B9"+Math.round(Number(n)||0).toLocaleString("en-IN"); }
  function lakh(n){ n=Number(n)||0; return n>=1e7?"\u20B9"+(n/1e7).toFixed(2).replace(/\.?0+$/,"")+" Cr":n>=1e5?"\u20B9"+(n/1e5).toFixed(1).replace(/\.0$/,"")+" L":rs(n); }
  function pc(n){ return Number(n).toFixed(2).replace(/\.?0+$/,"")+"%"; }
  function day(iso){ if(!iso) return ""; var p=String(iso).slice(0,10).split("-"); return Number(p[2])+" "+M[Number(p[1])-1]+" "+p[0]; }
  function lines(plan,part){
    var all=(plan&&plan.slabs)||[], out=[], target=Number(plan&&plan.monthly_target)||0;
    all.forEach(function(s){
      if(s.kind==="part") out.push({k:"part",key:s.label,l:s.label,v:pc(s.pct),n:Number(s.pct)});
      else if(s.kind==="fee") out.push({k:"fee",key:s.label,l:s.label.charAt(0).toUpperCase()+s.label.slice(1),v:rs(s.fee),n:Number(s.fee)});
      else if(Number(s.amount)>0) out.push({k:"amount",l:lakh(s.from)+" and above",v:rs(s.amount),n:Number(s.amount),hit:target&&Number(s.from)===target});
      else if(Number(s.rate)>0) out.push({k:"rate",l:lakh(s.from)+" and above",v:pc(s.rate),n:Number(s.rate),hit:target&&Number(s.from)===target});
    });
    if(part){ var one=out.filter(function(x){ return x.key===part; }); if(one.length) return one; }
    return out;
  }
  function parts(plan){ return lines(plan).filter(function(x){ return x.key; }).map(function(x){ return x.key; }); }
  function summary(plan,part){
    var L=lines(plan,part); if(!L.length) return "";
    var k=L[0].k, same=L.filter(function(x){ return x.k===k; }).slice().sort(function(a,b){ return a.n-b.n; });
    var lo=same[0].v, hi=same[same.length-1].v, span=lo===hi?lo:lo+" to "+hi;
    return k==="amount"?span+" a month":k==="fee"?lo+" "+L[0].l.toLowerCase():span;
  }
  function chip(plan,part){ var s=summary(plan,part); return s?'<span class="cci-chip" title="Incentive">'+esc(s)+'</span>':""; }
  function block(plan,o){
    css(); o=o||{}; if(!plan) return "";
    var L=lines(plan,o.part), open=!!o.open, rules=plan.rules||[];
    var h='<div class="cci"><button type="button" class="cci-h" aria-expanded="'+open+'" onclick="'+(o.toggle||"")+'"><b>Incentive</b>'+chip(plan,o.part)+
      '<span class="cci-sp"></span><span class="cci-dim">'+(plan.doc_url&&plan.doc_signed?"Signed":"Not signed yet")+(plan.valid_to?", until "+esc(day(plan.valid_to)):"")+'</span><i class="ti ti-chevron-'+(open?"up":"down")+'"></i></button>';
    if(!open) return h+"</div>";
    h+='<div class="cci-b"><div><h4>'+esc(o.part?"What it pays":plan.basis||"What it pays")+'</h4><table class="cci-t"><tbody>'+
      L.map(function(x){ return '<tr'+(x.hit?' class="hit"':"")+'><td>'+esc(x.l)+(x.hit?' <span class="cci-chip">Target</span>':"")+'</td><td class="r">'+esc(x.v)+'</td></tr>'; }).join("")+'</tbody></table></div>';
    h+='<div><h4>Rules</h4><ul>'+rules.map(function(x){ return "<li>"+esc(x)+"</li>"; }).join("")+(plan.release_note?"<li>"+esc(plan.release_note)+"</li>":"")+'</ul></div>';
    var f=(plan.doc_url?'<a href="'+esc(plan.doc_url)+'" target="_blank" rel="noreferrer">Open the signed plan</a>':"")+(o.change?'<a onclick="'+o.change+'">Change</a>':"");
    return h+(f?'<div class="cci-f">'+f+'</div>':"")+'</div></div>';
  }
  root.CCIncentive={VERSION:VERSION,css:css,lines:lines,parts:parts,summary:summary,chip:chip,block:block};
})(typeof window!=="undefined"?window:globalThis);
