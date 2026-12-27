/* name="cc-tool-version" content="V1.5" — the kit's Conversation. Read by deploy.js from the first 8,000 bytes. */
/* ══ CC SUITE KIT · CONVERSATION ═════════════════════════════════════
   V1.0 · 26 Dec 2026 · Chirag, 26 Dec ("CC Suite kit: versions and
   variations, starting with Conversation"), option A, plan 1.
   V1.1 · 26 Dec 2026 · the capsule (the hover row: reactions, reply,
   pencil, bin) moves into the kit from the Calendar, unchanged; the Chat
   variation (1:1 chats) draws its messages here; a look of its own for
   places that do not carry the Calendar's stylesheet (.ccv).

   ONE FILE, LOADED LIVE. Every tool loads this from
     https://communicationcraftshq.github.io/BrandCalendar/kit/conversation.js
   so one push reaches every tool on its next reload. Each version is also
   published as kit/conversation-V<n>.js and never changed again, so going
   back is copying one file over another.

   WHAT LIVES HERE: the list of messages — the name line, one person's run
   of messages under one name line, edited, the reply quote's place, the
   files' place, reactions, the capsule, Edit / Delete on your own message.

   WHAT DOES NOT: anything only one place has. Those are ADD-ONS the place
   passes in as hooks (plan 1): milestone dividers, deliveries, the client
   side, the pinned brief. A variation can switch a part off, never copy it.

   The place passes a HOST: the functions that know its people, its files
   and its words. This file never reads a tool's globals.

   No saved message is read differently: the body still goes through the
   place's own reader (host.body), so every stored row looks as it did.
   ════════════════════════════════════════════════════════════════════ */
(function (root) {
  "use strict";
  var VERSION = "V1.5";

  /* The options a variation can switch off. Everything is on in the main
     item; a variation lists only what it turns off. */
  var OPTIONS = ["writing", "tags", "attach", "upload", "react", "reply", "edit", "lift"];
  var VARIATIONS = {
    conversation: { label: "Conversation", off: [] },
    chat:         { label: "Chat",         off: ["attach", "upload", "lift"] }
  };
  /* the changes, newest first — the Kit page reads this */
  var CHANGES = [
    { v: "V1.5", on: "27 Dec 2026", what: "In the Calendar, the Mood board and Help desk conversations wear the kit's own look (they had the list without its hover row). The Dashboards' Tasks tab is the Calendar's Client view, so it uses the task conversation." },
    { v: "V1.4", on: "27 Dec 2026", what: "Five more places on the kit: Mood board item and Help desk in the Calendar, Help desk in People & Access, Shoot notes in the Planner, Hot lead notes in the Sales Desk, the Dashboards' Tasks tab. Meeting minutes and For review are not conversations and leave this list." },
    { v: "V1.3", on: "26 Dec 2026", what: "Promotion and Creative confirmed on the kit: they draw their conversation with the same code as a task, so they moved with it in V1.0." },
    { v: "V1.2", on: "26 Dec 2026", what: "New switch: card on hover. Off in Chat, so a chat shows only the reaction row on hover." },
    { v: "V1.1", on: "26 Dec 2026", what: "The capsule (reactions, reply, pencil, bin) moves into the kit. 1:1 chats move onto the Chat variation." },
    { v: "V1.0", on: "26 Dec 2026", what: "First version, made from the task conversation. Chat added as a variation." }
  ];
  /* the Kit page reads these: what each option is called, and every place a
     conversation lives today. "live" = loads this file, so it is always on the
     newest version; "behind" = the same build, not moved yet; "own" = its own copy. */
  var LABELS = { writing: "Writing tools", tags: "@ tags", attach: "Attachments", upload: "File upload",
    react: "Reactions", reply: "Reply", edit: "Edit, delete", lift: "Card on hover" };
  var USED_IN = [
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Task", variation: "conversation", state: "live", note: "Deliver and milestone dividers are the task's add-ons" },
    { tool: "All tools", colour: "#4B5563", place: "1:1 Chat", variation: "chat", state: "live", note: "" },
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Promotion", variation: "conversation", state: "live", note: "Same as a task, without Deliver" },
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Creative", variation: "conversation", state: "live", note: "Same as a task, without Deliver" },
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Post feedback", variation: "", state: "own", note: "Adds rounds and resolve; kept as it is for now (Chirag, 27 Dec)" },
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Mood board item", variation: "conversation", state: "live", note: "No reactions on a general board's picture (it has no brand)" },
    { tool: "Marketing Calendar", colour: "#C8102E", place: "Help desk", variation: "conversation", state: "live", note: "Status moves and Me too are grey lines in the list" },
    { tool: "People & Access", colour: "#374151", place: "Help desk", variation: "conversation", state: "live", note: "Status moves and Me too are grey lines in the list" },
    { tool: "Production Planner", colour: "#F59E0B", place: "Shoot notes", variation: "conversation", state: "live", note: "Files under a note are the Planner's chips" },
    { tool: "Sales Desk", colour: "#1F6FEB", place: "Hot lead notes", variation: "conversation", state: "live", note: "Stage moves, steps and attached documents are grey lines" },
    { tool: "MarTech", colour: "#2E8B57", place: "Dashboards · Tasks", variation: "conversation", state: "live", note: "Shows the Calendar's Client view, so it is the task conversation" }
  ];
  /* what a variation has on, as one object: {writing:true, attach:false, ...} */
  function opts(name) {
    var v = VARIATIONS[name] || VARIATIONS.conversation, o = {};
    OPTIONS.forEach(function (k) { o[k] = v.off.indexOf(k) < 0; });
    o.variation = VARIATIONS[name] ? name : "conversation";
    return o;
  }

  /* One person's run of messages shares one name line, the way a chat app
     reads: same author, same side, nothing between, within 20 minutes. */
  var RUN_MS = 20 * 60 * 1000;
  function sameRun(prev, m) {
    return !!(prev && (prev.author_id || prev.author_name) === (m.author_id || m.author_name)
      && prev.author_kind === m.author_kind
      && (new Date(m.created_at) - new Date(prev.created_at)) < RUN_MS);
  }

  /* ── the list ─────────────────────────────────────────────────────
     msgs : the rows, oldest first, deleted ones already dropped
     h    : the host (see row)
     o    : opts(variation)
     h.marks (add-on): [{at, label}] drawn as dividers where they fall  */
  function list(msgs, h, o) {
    o = o || opts("conversation");
    var marks = (h.marks ? h.marks() : []) || [], rows = [], mi = 0, prev = null;
    var div = function (mk) { return '<div class="th-div"><span>' + h.esc(mk.label) + '</span></div>'; };
    (msgs || []).forEach(function (m) {
      while (mi < marks.length && String(marks[mi].at) <= String(m.created_at)) { rows.push(div(marks[mi])); mi++; prev = null; }
      rows.push(row(m, h, o, { cont: sameRun(prev, m) }));
      prev = m;
    });
    while (mi < marks.length) { rows.push(div(marks[mi])); mi++; }
    return rows.join("");
  }

  /* ── the capsule ──────────────────────────────────────────────────
     Moved here from the Calendar (V118.42 capDress), markup unchanged:
     the reactions in a well, reply, the place's add-on (Deliver on a
     task), then the pencil and the bin on your own message.
       c = { mid, react: [emoji] | null, mine(e), reply: bool, own: bool,
             extra: html, open: bool, act: {react, reply, edit, del} }   */
  function cap(c) {
    var q = String(c.mid).replace(/[&<>"']/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[x]; });
    var well = c.react ? '<span class="well">' + c.react.map(function (e) {
      return '<button class="b emo' + (c.mine && c.mine(e) ? " mine" : "") + '" onclick="' + c.act.react + "('" + q + "','" + e + "')\" title=\"React " + e + '">' + e + "</button>";
    }).join("") + "</span>" : "";
    var rpb = c.reply ? '<button class="b ic rep" onclick="' + c.act.reply + "(event,'" + q + "')\" title=\"Reply to this message\"><i class=\"ti ti-corner-up-left\"></i></button>" : "";
    var ed = c.own ? '<button class="b ic" onclick="' + c.act.edit + "('" + q + "')\" title=\"Edit\"><i class=\"ti ti-pencil\"></i></button>\n      <button class=\"b ic del\" onclick=\"" + c.act.del + "('" + q + "')\" title=\"Delete\"><i class=\"ti ti-trash\"></i></button>" : "";
    if (!well && !rpb && !ed && !c.extra) return "";
    return '<div class="cap' + (c.open ? " on" : "") + '">' + well + rpb + (c.extra || "") + ed + "</div>";
  }

  /* ── one message ──────────────────────────────────────────────────
     The host gives, for a message m:
       esc, attr          escape text / an attribute
       who(m)             the name to show
       face(m, side)      the picture
       when(iso)          the time
       body(html)         the place's reader for a stored body
       reply(m)           {quote: html, rest: stored body without the reply marker}
       files(m)           the files under the message            (attach)
       rx(m)              {list:[{emoji,actor_name}], mine(e)}  (react)
       canReact(m)        may this person react (to this message)
       mine(m)            is this message the reader's own       (edit)
       meSide(m)          is it drawn on the reader's side
       editing(m)         is it open for editing now
       editBox(m)         the edit box to draw instead           (edit)
       act                {react, reply, edit, del}: the names of the place's handlers
       capsule            true: the capsule is drawn here (V1.1). A place that
                          dresses its rows afterwards (the Calendar task, which adds
                          Deliver) leaves it out and calls CCConv.cap itself.
     Add-ons (optional):
       special(m)         a whole row the place draws itself (the pinned brief)
       side(m)            "cli" for the client's side, else ""
       kind(m)            the side's word ("Team" / "Client"); none hides it
       by(m)              the "recorded by" / "added by" line
       tail(m)            words after the time ("· Seen")
       react / shown      the emoji to offer and the emoji that may show       */
  function row(m, h, o, r) {
    o = o || opts("conversation"); r = r || {};
    if (h.special) { var sp = h.special(m); if (sp) return sp; }
    var side = h.side ? h.side(m) : "", cli = side === "cli";
    if (o.edit && h.editing && h.editing(m)) return h.editBox(m);
    var who = h.esc(h.who(m) || "someone");
    var by = h.by ? h.by(m) : "";
    var mayRx = o.react && h.rx && h.canReact(m);
    var isMine = o.edit && h.mine(m);
    var acts = "";
    if (o.react || o.edit) {
      var shown = "", add = "";
      if (o.react && h.rx) {
        var rx = h.rx(m), counts = {};
        rx.list.forEach(function (x) { counts[x.emoji] = (counts[x.emoji] || 0) + 1; });
        shown = (h.shown || []).filter(function (e) { return counts[e]; }).map(function (e) {
          return '<span class="has' + (rx.mine(e) ? " mine" : "") + '" onclick="' + h.act.react + "('" + h.attr(m.id) + "','" + e + "')\"\n       title=\""
            + rx.list.filter(function (x) { return x.emoji === e; }).map(function (x) { return h.attr(x.actor_name); }).join(", ") + '">' + e + " " + counts[e] + "</span>";
        }).join("");
        /* with the capsule drawn here, the offer to react lives in the capsule only */
        add = !h.capsule && mayRx ? '<span class="th-addrx">' + (h.react || []).map(function (e) {
          return '<span onclick="' + h.act.react + "('" + h.attr(m.id) + "','" + e + "')\" title=\"React\">" + e + "</span>";
        }).join("") + "</span>" : "";
      }
      var own = !h.capsule && isMine ? '<button onclick="' + h.act.edit + "('" + h.attr(m.id) + "')\">Edit</button>\n      <button onclick=\"" + h.act.del + "('" + h.attr(m.id) + "')\">Delete</button>" : "";
      acts = (h.capsule && !shown) ? "" : '<div class="th-acts' + (shown ? " always" : "") + '">\n      <span class="th-rx">' + shown + add + '</span><span class="rgt">' + own + "</span></div>";
    }
    var rp = o.reply && h.reply ? h.reply(m) : { quote: "", rest: m.body, hasCard: false };
    var me = h.meSide(m), when = m.created_at ? h.when(m.created_at) : "";
    var kind = h.kind ? h.kind(m) : "";
    var tail = h.tail ? h.tail(m) : "";
    var txt = String(rp.rest || "").replace(/<[^>]*>/g, "").trim() || /<img/i.test(rp.rest || "");
    var capsule = h.capsule ? cap({ mid: m.id, react: mayRx ? (h.react || []) : null, mine: mayRx ? h.rx(m).mine : null,
      reply: o.reply && !!h.act.reply && h.canReact(m), own: isMine, extra: h.capExtra ? h.capExtra(m) : "", act: h.act }) : "";
    return '<div class="th-m tm' + (cli ? " cli" : "") + (me ? " me" : "") + (r.cont ? " cont" : "") + (m._pending ? " pend" : "") + (o.lift === false ? " nolift" : "") + '" data-mid="' + h.attr(m.id) + '">\n    '
      + (r.cont ? "" : '<div class="tm-who">' + h.face(m, side) + "<b>" + who + "</b>\n      "
        + (kind ? '<span class="th-kind' + (cli ? " cli" : "") + '">' + kind + "</span>" : "") + "\n      "
        + by + '<span class="th-when">' + when + (m.edited_at ? " · edited" : "") + tail + "</span></div>")
      + '\n    <div class="tm-b">\n      ' + (rp.quote || "") + "\n      "
      + (!rp.hasCard && txt ? '<div class="th-t" title="' + h.attr(when) + '">' + h.body(rp.rest) + (r.cont && m.edited_at ? ' <span class="tm-ed">· edited</span>' : "") + "</div>" : "")
      + (r.cont && tail ? '<div class="tm-tail">' + h.esc(String(tail).replace(/^\s*·\s*/, "")) + "</div>" : "")
      + "\n      " + (o.attach && h.files ? h.files(m) : "") + "\n      " + acts + "\n    </div>" + capsule + "</div>";
  }

  /* ── the look, for a place without the Calendar's stylesheet ──────
     Wrap the list in <div class="ccv">. Every value here was read off the
     live task conversation (26 Dec 2026), so a chat in People & Access
     and a task in the Calendar are the same thing to look at. Written
     specific enough to win over the Calendar's own older rules, so the
     Calendar's chat looks the same as every other tool's. */
  var CSS = [
    ".ccv{font-size:13.5px;line-height:20.25px;color:#0D0D0D}",
    ".ccv .th-div{display:flex;align-items:center;gap:11px;margin:10px 0 8px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#A8A49B;justify-content:center}",
    ".ccv .th-div::before,.ccv .th-div::after{content:'';flex:1;height:1px;background:#F1EFEA}",
    ".ccv .th-m.tm{display:block;position:relative;padding:14px 12px 10px;margin:4px 0 0;border:0;border-radius:12px;box-shadow:inset 0 1px 0 #F1EFEA;transition:background 120ms,box-shadow 120ms;gap:0}",
    ".ccv .th-div + .th-m.tm,.ccv .th-m.tm:first-child{box-shadow:none}",
    ".ccv .th-m.tm.cont{padding:4px 12px 6px;margin-top:2px;box-shadow:none}",
    ".ccv .th-m.tm:hover,.ccv .th-m.tm:has(> .cap.on){background:#fff;box-shadow:0 2px 10px rgba(13,13,13,.08),0 0 0 1px #E7E5E0;z-index:2}",
    ".ccv .tm-who{display:flex;align-items:center;gap:10px;height:30px;margin:0 0 8px;font-size:13px}",
    ".ccv .tm-who b{font-weight:700}",
    ".ccv .th-av{width:30px;height:30px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:17px;overflow:hidden}",
    ".ccv .th-av img{width:100%;height:100%;object-fit:cover;display:block}",
    ".ccv .th-when{color:#AAA;font-size:11.5px;margin:0}",
    ".ccv .tm-b{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:0 0 0 40px}",
    ".ccv .th-t{display:block;max-width:100%;padding:10px 13px;border-radius:12px;background:#F6F5F2;line-height:21.6px;overflow-wrap:anywhere;white-space:normal}",
    ".ccv .th-m.tm:not(.cont) .th-t{border-radius:4px 12px 12px}",
    ".ccv .th-m.tm.me .th-t{background:#FFF1EF}",
    ".ccv .th-m.tm:not(.nolift):hover .th-t{background:#F1EFEA}",
    ".ccv .th-m.tm.me:not(.nolift):hover .th-t{background:#FFE6E2}",
    /* lift switched off (Chat, V1.2): no card on hover, only the reaction row; wins over the Calendar's own task rule */
    ".ccv .th-m.tm.nolift:hover,.ccv .th-m.tm.nolift:has(> .cap.on){background:transparent!important;box-shadow:inset 0 1px 0 #F1EFEA!important}",
    ".ccv .th-m.tm.nolift.cont:hover,.ccv .th-m.tm.nolift.cont:has(> .cap.on),.ccv .th-div + .th-m.tm.nolift:hover{box-shadow:none!important}",
    ".ccv .th-m.tm.nolift:hover .th-t{background:#F6F5F2!important}",
    ".ccv .th-m.tm.me.nolift:hover .th-t{background:#FFF1EF!important}",
    ".ccv .th-t ul,.ccv .th-t ol{margin:4px 0;padding-left:22px}.ccv .th-t li{margin:2px 0}",
    ".ccv .th-t a{color:#2B5FB0;text-decoration:none;font-weight:600}.ccv .th-t a:hover{text-decoration:underline}",
    ".ccv .th-t p{margin:0}",
    ".ccv .tm-ed{color:#AAA;font-size:11px}",
    ".ccv .tm-tail{color:#AAA;font-size:11px;margin-top:-2px}",
    ".ccv .th-t.del{color:#A8A49B;font-style:italic;background:transparent;padding-left:0}",
    ".ccv .tm-q.tm-qm{display:flex;gap:8px;max-width:100%;padding:6px 10px;border-left:3px solid #0D0D0D;background:#F6F5F2;color:#6B6B6B;font-size:12px;line-height:18px;cursor:pointer;border-radius:0}",
    ".ccv .tm-q.tm-qm b{color:#0D0D0D;font-weight:650}",
    ".ccv .th-acts{display:flex;align-items:center;gap:14px;margin:0;padding:0 0 0 2px;min-height:22px}",
    ".ccv .th-rx{display:flex;flex-wrap:wrap;align-items:center;gap:5px}",
    ".ccv .th-rx .has{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border:1px solid #E4E4E2;border-radius:999px;background:#fff;font-size:11.5px;cursor:pointer}",
    ".ccv .th-rx .has.mine{border-color:rgba(214,40,40,.35);background:rgba(214,40,40,.1);color:#D62828}",
    ".ccv .cap{position:absolute;top:8px;right:10px;display:flex;align-items:center;gap:2px;background:#fff;border:1px solid #E2DFD9;border-radius:999px;padding:3px;box-shadow:0 6px 18px rgba(20,20,26,.10);opacity:0;pointer-events:none;transition:opacity 120ms;z-index:3}",
    ".ccv .th-m.tm.cont > .cap{top:0}",
    ".ccv .th-m.tm:hover > .cap,.ccv .cap.on{opacity:1;pointer-events:auto}",
    ".ccv .cap .well{display:flex;background:#F4F3F0;border-radius:999px;padding:0 2px}",
    ".ccv .cap .b{height:30px;min-width:30px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;background:transparent;cursor:pointer;font:inherit;font-size:12.5px;font-weight:700;color:#55555C;padding:0 6px}",
    ".ccv .cap .b i{font-size:16px}",
    ".ccv .cap .emo{font-size:16px;padding:0 4px;transition:transform 120ms}",
    ".ccv .cap .emo:hover{transform:scale(1.18)}",
    ".ccv .cap .emo.mine{background:rgba(214,40,40,.10)}",
    ".ccv .cap .rep{padding:0 8px}",
    ".ccv .cap .ic:hover{background:#F1F0ED;color:#0D0D0D}",
    ".ccv .cap .del:hover{background:#FDECEA;color:#D62828}",
    /* the suite's reply arrow (↵), as on every file tile and message */
    ".ccv .rep .ti-corner-up-left::before{content:'\\ea7c'}"
  ].join("\n");
  function css() {
    if (typeof document === "undefined" || document.getElementById("ccconv-css")) return;
    var st = document.createElement("style"); st.id = "ccconv-css"; st.textContent = CSS; document.head.appendChild(st);
  }

  root.CCConv = { VERSION: VERSION, OPTIONS: OPTIONS, VARIATIONS: VARIATIONS, CHANGES: CHANGES, LABELS: LABELS, USED_IN: USED_IN, opts: opts, list: list, row: row, cap: cap, css: css, sameRun: sameRun };
})(typeof window !== "undefined" ? window : this);
