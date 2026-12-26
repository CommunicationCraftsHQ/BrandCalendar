/* name="cc-tool-version" content="V1.0" — the kit's Conversation. Read by deploy.js from the first 8,000 bytes. */
/* ══ CC SUITE KIT · CONVERSATION ═════════════════════════════════════
   V1.0 · 27 Dec 2026 · Chirag, 26 Dec ("CC Suite kit: versions and
   variations, starting with Conversation"), option A, plan 1.

   ONE FILE, LOADED LIVE. Every tool loads this from
     https://communicationcraftshq.github.io/BrandCalendar/kit/conversation.js
   so one push reaches every tool on its next reload. The file before it
   stays published as kit/conversation-V<previous>.js, so going back is
   copying one file over another.

   WHAT LIVES HERE: the list of messages — the name line, one person's run
   of messages under one name line, edited, the reply quote's place, the
   files' place, reactions, and Edit / Delete on your own message.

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
  var VERSION = "V1.0";

  /* The options a variation can switch off. Everything is on in the main
     item; a variation lists only what it turns off. */
  var OPTIONS = ["writing", "tags", "attach", "upload", "react", "reply", "edit"];
  var VARIATIONS = {
    conversation: { label: "Conversation", off: [] },
    chat:         { label: "Chat",         off: ["attach", "upload"] }
  };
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
       canReact()         may this person react
       mine(m)            is this message the reader's own       (edit)
       meSide(m)          is it drawn on the reader's side
       editing(m)         is it open for editing now
       editBox(m)         the edit box to draw instead           (edit)
       act                {react, edit, del}: the names of the place's handlers
     Add-ons (optional):
       special(m)         a whole row the place draws itself (the pinned brief)
       side(m)            "cli" for the client's side, else ""
       kind(m)            the side's word ("Team" / "Client"); none hides it
       by(m)              the "recorded by" / "added by" line
       react / shown      the emoji to offer and the emoji that may show       */
  function row(m, h, o, r) {
    o = o || opts("conversation"); r = r || {};
    if (h.special) { var sp = h.special(m); if (sp) return sp; }
    var side = h.side ? h.side(m) : "", cli = side === "cli";
    if (o.edit && h.editing && h.editing(m)) return h.editBox(m);
    var who = h.esc(h.who(m) || "someone");
    var by = h.by ? h.by(m) : "";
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
        add = h.canReact() ? '<span class="th-addrx">' + (h.react || []).map(function (e) {
          return '<span onclick="' + h.act.react + "('" + h.attr(m.id) + "','" + e + "')\" title=\"React\">" + e + "</span>";
        }).join("") + "</span>" : "";
      }
      var own = o.edit && h.mine(m) ? '<button onclick="' + h.act.edit + "('" + h.attr(m.id) + "')\">Edit</button>\n      <button onclick=\"" + h.act.del + "('" + h.attr(m.id) + "')\">Delete</button>" : "";
      acts = '<div class="th-acts' + (shown ? " always" : "") + '">\n      <span class="th-rx">' + shown + add + '</span><span class="rgt">' + own + "</span></div>";
    }
    var rp = o.reply && h.reply ? h.reply(m) : { quote: "", rest: m.body, hasCard: false };
    var me = h.meSide(m), when = m.created_at ? h.when(m.created_at) : "";
    var kind = h.kind ? h.kind(m) : "";
    var txt = String(rp.rest || "").replace(/<[^>]*>/g, "").trim() || /<img/i.test(rp.rest || "");
    return '<div class="th-m tm' + (cli ? " cli" : "") + (me ? " me" : "") + (r.cont ? " cont" : "") + (m._pending ? " pend" : "") + '" data-mid="' + h.attr(m.id) + '">\n    '
      + (r.cont ? "" : '<div class="tm-who">' + h.face(m, side) + "<b>" + who + "</b>\n      "
        + (kind ? '<span class="th-kind' + (cli ? " cli" : "") + '">' + kind + "</span>" : "") + "\n      "
        + by + '<span class="th-when">' + when + (m.edited_at ? " · edited" : "") + "</span></div>")
      + '\n    <div class="tm-b">\n      ' + (rp.quote || "") + "\n      "
      + (!rp.hasCard && txt ? '<div class="th-t" title="' + h.attr(when) + '">' + h.body(rp.rest) + (r.cont && m.edited_at ? ' <span class="tm-ed">· edited</span>' : "") + "</div>" : "")
      + "\n      " + (o.attach && h.files ? h.files(m) : "") + "\n      " + acts + "\n    </div></div>";
  }

  root.CCConv = { VERSION: VERSION, OPTIONS: OPTIONS, VARIATIONS: VARIATIONS, opts: opts, list: list, row: row, sameRun: sameRun };
})(typeof window !== "undefined" ? window : this);
