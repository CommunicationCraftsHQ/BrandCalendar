/* name="cc-tool-version" content="V1.3" — the kit's Task. Read by deploy.js from the first 8,000 bytes. */
/* ══ CC SUITE KIT · TASK ═════════════════════════════════════════════
   V1.0 · 26 Dec 2026 · Chirag, 26 Dec: outcomes are worked exactly like
   tasks, so the task table and the opened task become a kit item first
   (option B). Every tool draws a task-like thing from here.

   TWO FILES, LOADED LIVE from https://communicationcraftshq.github.io/BrandCalendar/kit/
     task.css  the look: the table, the row, the group band, the opened
               row, its tabs and icon buttons, the brief, the thread sheet
     task.js   this file: the markup shells
   Each version is also published as task-V<n>.js / task-V<n>.css and
   never changed again.

   WHAT LIVES HERE: the frame of a row (colour bar, caret, name, the
   cells in their order, the ··· slot), the group band, the opened row
   (tabs, icon buttons, the brief strip, the sheet, the body, the message
   box slot) and the brief card.
   WHAT DOES NOT: the cells' contents and every menu. The place passes
   them in (a host), so the Calendar's steps, deliveries and owner menus
   stay the Calendar's, and People & Access passes its own.

   The conversation inside is the kit's Conversation (kit/conversation.js).
   A variation is Task with options switched off. Never a copy.
   ════════════════════════════════════════════════════════════════════ */
(function (root) {
  "use strict";
  var VERSION = "V1.3";
  var OPTIONS = ["project", "status", "steps", "deliveries", "owner", "due", "link", "team", "client", "files", "brief", "history", "rail"];
  var LABELS = { project: "Project", status: "Status", steps: "Milestones", deliveries: "Deliveries", owner: "Owner",
    due: "Due", link: "Link", team: "Team", client: "Client tab", files: "Files tab", brief: "Brief tab",
    history: "History tab", rail: "Deliveries panel" };
  var VARIATIONS = {
    task:    { label: "Task",    off: ["team"] },
    outcome: { label: "Outcome", off: ["project", "steps", "deliveries", "link", "client", "rail"] }
  };
  var CHANGES = [
    { v: "V1.3", on: "27 Dec 2026", what: "The look (task.css) is asked for with the minute in its address, so a change reaches every tool within a minute." },
    { v: "V1.2", on: "27 Dec 2026", what: "The brief works as in Tasks everywhere: a long brief shows 3 lines with Read the full brief, and a one-line strip stays pinned while a long conversation scrolls. No Conversation title under the brief, a plain full-width line." },
    { v: "V1.1", on: "27 Dec 2026", what: "Outcomes moved onto the kit: People & Access Outcomes and the Outcomes card on the Calendar Dashboard." },
    { v: "V1.0", on: "26 Dec 2026", what: "First version, made from the Calendar's task table and opened task. Outcome added as a variation." }
  ];
  var USED_IN = [
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Tasks", variation: "task", state: "live", note: "Steps, deliveries and the owner menu are the Calendar's add-ons" },
    { tool: "People & Access", colour: "#374151", place: "People › All outcomes", variation: "outcome", state: "live", note: "Table, group bands and the opened outcome" },
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Dashboard › Outcomes card", variation: "outcome", state: "live", note: "The card keeps the Dashboard's row; an outcome opens as the kit's" }
  ];
  function opts(name) {
    var v = VARIATIONS[name] || VARIATIONS.task, o = {};
    OPTIONS.forEach(function (k) { o[k] = v.off.indexOf(k) < 0; });
    o.variation = VARIATIONS[name] ? name : "task";
    return o;
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ── one row ──────────────────────────────────────────────────────
     Every value arrives ready to print (escaped by the place):
     r = { titleAttr, titleHtml, colour, openColour, dim, open, grip:{start,over,drop,end}|null,
           onclick, badges:[html…], cells:[html…] in column order, menu }          */
  function row(r) {
    var g = r.grip;
    return `<div class="brl-tr${r.dim ? ' dim' : ''}${g ? ' drg' : ''}${r.open ? ' opened' : ''}"
    ${r.open ? `style="--brpj:${r.openColour}"` : ''}
    onclick="${r.onclick}"
    ${g ? `draggable="true" ondragstart="${g.start}" ondragover="${g.over}"
      ondrop="${g.drop}" ondragend="${g.end}"` : ''}>
    <div class="brl-sp" style="${r.colour ? `background:${r.colour}` : ''}"></div>
    ${g ? '<span class="brl-grip" title="Drag to reorder"><i class="ti ti-grip-vertical"></i></span>' : ''}
    <span class="brl-car">${r.open ? '⌄' : '›'}</span>
    <div class="brl-nm"><span class="nmt" title="${r.titleAttr}">${r.titleHtml}</span>
      ${(r.badges || []).join('\n      ')}</div>
    ${r.cells.join('\n    ')}
    ${r.menu}</div>`;
  }

  /* ── a group band (a project for a task, a group for an outcome) ── */
  function band(b) {
    return `<div class="brl-ph" data-pj="${b.id}"${b.attrs || ''}><div class="brl-sp" style="background:${b.colour};min-height:34px"></div>
          <div class="pl"><span class="brl-pj" style="color:${b.colour}">◧ ${b.name}</span>
          <small>${b.sub}</small></div></div>`;
  }

  /* ── the brief card ───────────────────────────────────────────────
     p = { open, extraCls, edit (onclick or ""), more (onclick or ""), body (ready html) } */
  /* V1.2 — p.clip: the brief is clipped to its first lines with "Read the full brief · N more lines" at the
     bottom, and "Show less" once open (Chirag, 27 Dec: "the brief doesn't work the same way it works in the tasks").
     The Calendar's Tasks page still adds its own bar, so the old shape stays for a call without clip. */
  function briefPin(p) {
    if (!p.body) return "";
    if (p.clip) {
      var bar = p.more ? (p.open
        ? `<div class="bfm2" onclick="${p.more}">Show less <i class="ti ti-chevron-up"></i></div>`
        : `<div class="bfm2" onclick="${p.more}"><span class="bfm2-t">Read the full brief</span> <i class="ti ti-chevron-down"></i></div>`) : "";
      return `<div class="br-pin bb${p.open ? " open" : ""}${p.extraCls || ""}">
    <div class="lbl">Brief<span class="act">${p.edit ? `<span onclick="event.stopPropagation();${p.edit}">Edit</span>` : ""}</span></div>
    <div class="bx${p.open ? "" : " bf-cl"}">${p.body}</div>${bar}</div><div class="br-start"></div>`;
    }
    return `<div class="br-pin bb${p.open ? " open" : ""}${p.extraCls || ""}">
    <div class="lbl">Brief<span class="act">${p.edit ? `<span onclick="event.stopPropagation();${p.edit}">Edit</span>` : ""}${p.more ? `<span onclick="${p.more}">${p.open ? "less" : "more"}</span>` : ""}</span></div>
    <div class="bx">${p.body}</div></div><div class="br-start">Conversation</div>`;
  }

  /* ── the opened row ───────────────────────────────────────────────
     p = { colour, tabs:[{k,label,on,onclick,tail}], icons: html, sheet: bool,
           strip: words for the brief strip, body: html, composer: html }   */
  function open(p) {
    var tabs = p.tabs.map(function (t) {
      return `<span class="${t.on ? "on" : ""}" onclick="${t.onclick}">${t.label}${t.tail || ""}</span>`;
    });
    return `<div class="br-open" style="--brpj:${p.colour}"><div class="br-in">
    <div class="br-tabs">
      ${tabs.join("\n      ")}
      <span class="br-gap"></span>
      ${p.icons}
    </div>
    ${p.sheet
      ? `<div class="th-sheet"><div class="th-strip" onclick="thStripTop(event)"><span class="k">Brief</span><span class="tx">${p.strip}</span><span class="go"><i class="ti ti-arrow-up"></i> Back to brief</span></div>${p.body}${p.composer}</div>`
      : p.body + p.composer}</div></div>`;
  }

  /* ── V1.2 · the pinned one-liner ──────────────────────────────────
     strip(words) goes first inside a .th-sheet; it shows once the brief has scrolled out of a long
     conversation, and a click goes back up to the brief. */
  function plain(html) {
    var w = String(html || "").replace(/></g, "> <").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    return w.length > 140 ? w.slice(0, 138) + "…" : w;
  }
  function strip(briefHtml) {
    var w = plain(briefHtml); if (!w) return "";
    return `<div class="th-strip" onclick="CCTask.stripTop(event)"><span class="k">Brief</span><span class="tx">${w.replace(/</g, "&lt;")}</span><span class="go"><i class="ti ti-arrow-up"></i> Back to brief</span></div>`;
  }
  function stripSync(th) {
    var sheet = th && th.closest && th.closest(".th-sheet"), st = sheet && sheet.querySelector(".th-strip"), pin = th && th.querySelector(".br-pin");
    if (st) st.classList.toggle("on", !!pin && th.scrollTop > pin.offsetHeight - 16);
  }
  function stripTop(e) {
    if (e) { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation(); }
    var sheet = e && e.target && e.target.closest && e.target.closest(".th-sheet"), th = sheet && sheet.querySelector(".br-thread");
    if (th) { th.scrollTop = 0; stripSync(th); }
  }
  /* "Read the full brief · N more lines", and the fade when a brief is longer than its clip */
  function markBriefs() {
    if (typeof document === "undefined") return;
    var els = document.querySelectorAll(".br-pin .bx.bf-cl");
    for (var i = 0; i < els.length; i++) {
      var x = els[i]; x.classList.toggle("ov", x.scrollHeight > x.clientHeight + 2);
      var lh = parseFloat(getComputedStyle(x).lineHeight) || 21, more = Math.round((x.scrollHeight - x.clientHeight) / lh);
      var t = x.parentElement && x.parentElement.querySelector(".bfm2-t");
      if (t) t.textContent = more > 0 ? "Read the full brief · " + more + " more line" + (more === 1 ? "" : "s") : "Read the full brief";
    }
  }
  if (typeof document !== "undefined" && !root.__cctaskWatch) {
    root.__cctaskWatch = true;
    document.addEventListener("scroll", function (e) { var t = e.target; if (t && t.classList && t.classList.contains("br-thread")) stripSync(t); }, true);
    var q = 0;
    try { new MutationObserver(function () { if (!q) q = requestAnimationFrame(function () { q = 0; markBriefs(); }); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
  }

  /* the look, for a place that is not the Calendar (the Calendar links task.css itself) */
  var CSS_URL = "https://communicationcraftshq.github.io/BrandCalendar/kit/task.css";
  function css() {
    if (typeof document === "undefined" || document.getElementById("cctask-css")) return;
    var l = document.createElement("link"); l.id = "cctask-css"; l.rel = "stylesheet"; l.href = CSS_URL + "?t=" + Math.floor(Date.now() / 6e4); document.head.appendChild(l);
  }

  root.CCTask = { VERSION: VERSION, OPTIONS: OPTIONS, LABELS: LABELS, VARIATIONS: VARIATIONS, CHANGES: CHANGES, USED_IN: USED_IN,
    opts: opts, row: row, band: band, briefPin: briefPin, open: open, css: css,
    strip: strip, stripTop: stripTop, stripSync: stripSync, markBriefs: markBriefs };
})(typeof window !== "undefined" ? window : this);
