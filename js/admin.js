/* Admin panel: login with Supabase Auth, edit content, save to Supabase. */
(function () {
  var Store = window.EnigmaStore;
  var client = Store.client;
  var cfg = window.ENIGMA_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var S = null, saved = null, section = "requests", dirty = false;

  /* ---------- path helpers ---------- */
  function get(p) { return p.split(".").reduce(function (a, k) { return a == null ? a : a[k]; }, S); }
  function set(p, v) { var ks = p.split("."), a = S; for (var i = 0; i < ks.length - 1; i++) a = a[ks[i]]; a[ks[ks.length - 1]] = v; }
  function markDirty(on) { dirty = on; $("saveBar").classList.toggle("show", on); }
  function toast(t) { var d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  var tName = function (k) { return S.team[k].name || k; };

  /* ---------- field builders ---------- */
  function inp(label, path, o) {
    o = o || {};
    var v = get(path);
    return '<label class="f"><span>' + label + '</span><input data-path="' + path + '"' + (o.num ? ' data-type="number" type="number" step="any"' : ' type="' + (o.type || "text") + '"') + ' value="' + esc(v == null ? "" : v) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + '></label>';
  }
  function area(label, path, rows) { return '<label class="f"><span>' + label + '</span><textarea data-path="' + path + '" rows="' + (rows || 3) + '">' + esc(get(path)) + '</textarea></label>'; }
  function sel(label, path, opts) {
    var v = get(path);
    return '<label class="f"><span>' + label + '</span><select data-path="' + path + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(v) === String(o[0]) ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select></label>';
  }
  function chk(label, path) { return '<label class="f chk"><input type="checkbox" data-path="' + path + '" data-type="bool"' + (get(path) ? " checked" : "") + '><span>' + label + '</span></label>'; }
  function artists(withX) { var o = [["a", tName("a")], ["b", tName("b")], ["c", tName("c")]]; if (withX) o.push(["x", tName("x")]); return o; }

  // A list editor: each row gets move/delete tools; "add" appends a template copy.
  function list(path, rowFn, tpl, addLabel) {
    var arr = get(path) || [];
    return '<div style="display:grid;gap:10px">' + arr.map(function (_, i) {
      return '<div class="row-item"><div class="row-head"><span>#' + (i + 1) + '</span><span class="tools">' +
        '<button type="button" data-act="up" data-path="' + path + '" data-i="' + i + '" aria-label="Move up">↑</button>' +
        '<button type="button" data-act="down" data-path="' + path + '" data-i="' + i + '" aria-label="Move down">↓</button>' +
        '<button type="button" class="del" data-act="del" data-path="' + path + '" data-i="' + i + '">Delete</button></span></div>' +
        rowFn(path + "." + i, i) + '</div>';
    }).join("") + '<button type="button" class="add" data-act="add" data-path="' + path + '" data-tpl="' + tpl + '">+ ' + addLabel + '</button></div>';
  }
  var TPL = {
    tier: { name: "New tier", desc: "", price: 0, days: "" },
    note: { title: "", body: "" },
    addon: { label: "New add-on", type: "flat", value: 0, group: "" },
    stage: { name: "NEW STAGE", items: [] },
    qitem: { no: "#", what: "", artist: "a" },
    price: { label: "", price: "" },
    tog: { name: "", kind: "EXPR", img: "" },
    tos: { title: "", body: "" },
    faq: { q: "", a: "" },
    gal: { title: "", artist: "a", rig: false, img: "" }
  };

  /* ---------- sections ---------- */
  var SECTIONS = [
    ["requests", "Requests"], ["kontak", "Contact & links"], ["status", "Status & hero"], ["tim", "Team"], ["harga", "Prices"], ["addons", "Add-ons"],
    ["antrean", "Queue"], ["toggles", "Toggles"], ["tos", "ToS"], ["faq", "FAQ"], ["galeri", "Gallery"], ["backup", "Backup"]
  ];

  var STATUS = [["new", "New"], ["replied", "Replied"], ["accepted", "Accepted"], ["declined", "Declined"]];
  var R = {
    requests: function () {
      return '<h2>Requests</h2><p class="hint">Sent from the Request Form on the site. Status changes and deletes save right away, no Save button needed.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="add" data-rq-act="refresh">Reload</button>' +
        '<label class="f" style="min-width:200px"><span>Show</span><select id="rqFilter"><option value="">All</option>' + STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (rqFilter === s[0] ? " selected" : "") + '>' + s[1] + '</option>'; }).join("") + '</select></label></div>' +
        '<div id="rqList" style="display:grid;gap:12px"><p class="hint">Loading…</p></div>';
    },
    kontak: function () {
      return '<h2>Contact & links</h2><p class="hint">Contact Us icons and footer links only show when the link is filled in. Links must start with https://</p>' +
        '<div class="box"><h3>Discord</h3><div class="grid2">' + inp("Name / handle", "contact.discordHandle", { ph: "enigmastudio" }) + inp("Link (invite or profile)", "contact.discordUrl", { type: "url", ph: "https://discord.gg/..." }) + '</div></div>' +
        '<div class="box"><h3>X / Twitter</h3><div class="grid2">' + inp("Handle", "contact.twitterHandle", { ph: "@enigmastudio" }) + inp("Profile link", "contact.twitterUrl", { type: "url", ph: "https://x.com/..." }) + '</div></div>' +
        '<div class="box"><h3>Email</h3>' + inp("Email address", "contact.email", { type: "email" }) + '</div>' +
        '<div class="box"><h3>Other links</h3><div class="grid2">' + inp("Trello board (Open Trello board button)", "links.trelloUrl", { type: "url", ph: "https://trello.com/b/..." }) + inp("Full ToS (optional)", "links.tosUrl", { type: "url", ph: "https://..." }) + '</div></div>';
    },
    status: function () {
      return '<h2>Status & hero</h2><div class="box">' + chk("Commissions are open", "status.open") +
        '<div class="grid2">' + inp("Text when open", "status.openText") + inp("Text when closed", "status.closedText") + '</div>' + area("Tagline under the title", "status.tagline", 2) + '</div>';
    },
    tim: function () {
      return '<h2>Team</h2><p class="hint">Member names are used automatically in the gallery, queue and Request Form.</p>' + ["a", "b", "c", "x"].map(function (k) {
        var p = "team." + k;
        return '<div class="box"><h3>' + (k === "x" ? "Rigger" : "Illustrator " + k.toUpperCase()) + '</h3><div class="grid2">' + inp("Name", p + ".name") + inp("Role", p + ".role") + inp("Slot status", p + ".slots", { ph: "2 slots open" }) +
          (k === "x" ? "" : inp("Short style (artist picker)", p + ".style")) + '</div>' + area("Bio", p + ".bio", 3) + inp("Tags (comma separated)", p + ".tags") +
          inp("Card picture (leave empty to use their first gallery piece)", p + ".sample", { ph: "https://... or /assets/gallery/..." }) + '</div>';
      }).join("");
    },
    harga: function () {
      var tier = function (p) { return '<div class="grid2">' + inp("Name", p + ".name") + inp("Price", p + ".price", { num: true }) + inp("Turnaround", p + ".days") + '</div>' + area("What is included", p + ".desc", 2); };
      return '<h2>Prices</h2><p class="hint">All artists share the same prices. Bundle savings are worked out from model art + rig in the same order.</p>' +
        '<div class="box"><h3>General</h3><div class="grid2">' + inp("Currency symbol", "prices.currency") + inp("Payment method", "prices.payment") + '</div></div>' +
        '<div class="box"><h3>Anime illustration</h3>' + list("prices.ill", tier, "tier", "Add tier") + '</div>' +
        '<div class="box"><h3>VTuber model art</h3>' + list("prices.model", tier, "tier", "Add tier") + '</div>' +
        '<div class="box"><h3>Live2D rigging (' + esc(tName("x")) + ')</h3>' + list("prices.rig", tier, "tier", "Add tier") + '</div>' +
        '<div class="box"><h3>Art + rig bundle</h3>' + list("prices.pkg", tier, "tier", "Add bundle") + '</div>' +
        '<div class="box"><h3>"Before you book" cards under the Request Form</h3>' + list("priceNotes", function (p) { return inp("Title", p + ".title") + area("Points (one per line)", p + ".body", 3); }, "note", "Add card") + '</div>';
    },
    addons: function () {
      var row = function (p) { return '<div class="grid2">' + inp("Name", p + ".label") + sel("Type", p + ".type", [["flat", "Fixed price"], ["pct", "Percent of the tier"]]) + inp("Value", p + ".value", { num: true }) + inp("Group (optional, one pick per group: bg, use, rush)", p + ".group", { ph: "rush" }) + '</div>'; };
      return '<h2>Add-ons</h2><p class="hint">Add-ons in the same group cannot be picked together, for example the two rush options. In the Request Form, bg shows under Background, use under Use, rush under Speed, and the rest under Extras.</p>' + [["ill", "Anime illustration"], ["pkg", "Art + rig bundle"], ["model", "VTuber model art"], ["rig", "Live2D rigging"]].map(function (s) {
        return '<div class="box"><h3>' + s[1] + '</h3>' + list("addons." + s[0], row, "addon", "Add add-on") + '</div>';
      }).join("");
    },
    antrean: function () {
      var stages = S.queue || [];
      var stageOpts = stages.map(function (st, i) { return [String(i), st.name || "Stage " + (i + 1)]; });
      return '<h2>Queue · Where\'s my file?</h2><p class="hint">Visitors can look up their order number on the Queue page. Move an order to another stage with "Move to".</p>' +
        list("queue", function (p, si) {
          var items = stages[si].items || [];
          return inp("Stage name", p + ".name") + '<div class="stage-items">' + items.map(function (_, ii) {
            var ip = p + ".items." + ii;
            return '<div class="row-item" style="background:var(--card)"><div class="row-head"><span>Order ' + (ii + 1) + '</span><span class="tools"><button type="button" class="del" data-act="del" data-path="' + p + '.items" data-i="' + ii + '">Delete</button></span></div><div class="grid2">' +
              inp("Order number", ip + ".no") + inp("Order", ip + ".what") + sel("Artist", ip + ".artist", artists(true)) +
              '<label class="f"><span>Move to</span><select data-move="' + si + "." + ii + '">' + stageOpts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === String(si) ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select></label></div></div>';
          }).join("") + '<button type="button" class="add" data-act="add" data-path="' + p + '.items" data-tpl="qitem">+ Add order</button></div>';
        }, "stage", "Add stage");
    },
    toggles: function () {
      return '<h2>Toggles</h2><div class="box">' + area("Intro paragraph", "toggles.intro", 3) + '</div>' +
        '<div class="box"><h3>Price list</h3>' + list("toggles.pricing", function (p) { return '<div class="grid2">' + inp("Name", p + ".label") + inp("Price (text)", p + ".price", { ph: "$15 each" }) + '</div>'; }, "price", "Add price row") + '</div>' +
        '<div class="box"><h3>Toggle & expression examples</h3>' + list("toggles.items", function (p) { return '<div class="grid2">' + inp("Name", p + ".name") + sel("Type", p + ".kind", [["EXPR", "Expression"], ["TOGGLE", "Toggle"], ["PROP", "Prop"]]) + inp("Picture (required, items without one are hidden)", p + ".img", { ph: "https://... or /assets/toggles/..." }) + '</div>'; }, "tog", "Add item") + '</div>';
    },
    tos: function () {
      return '<h2>Terms of Service</h2><p class="hint">The ToS cards on the site. Press Enter in the text box for a new line.</p>' +
        list("tos", function (p) { return inp("Title", p + ".title") + area("Points (one per line)", p + ".body", 4); }, "tos", "Add ToS item") +
        '<div class="box">' + inp("Full ToS link (optional)", "links.tosUrl", { type: "url", ph: "https://..." }) + '</div>';
    },
    faq: function () { return '<h2>FAQ</h2>' + list("faq", function (p) { return inp("Question", p + ".q") + area("Answer", p + ".a", 3); }, "faq", "Add question"); },
    galeri: function () {
      var row = function (p) { return '<div class="grid2">' + inp("Title", p + ".title") + sel("Artist", p + ".artist", artists(true)) + inp("Picture link (required, pieces without one are hidden)", p + ".img", { ph: "https://... or /assets/gallery/..." }) + inp("Video link (optional, opens when the piece is clicked)", p + ".link", { ph: "https://youtu.be/..." }) + '</div>' + chk("Rigged by " + esc(tName("x")), p + ".rig"); };
      return '<h2>Gallery</h2><p class="hint">Picture links can come from any image host (for example Imgur or Supabase Storage).</p>' +
        '<div class="box"><h3>VTuber tab</h3>' + list("gallery.v", row, "gal", "Add piece") + '</div><div class="box"><h3>Illustrations tab</h3>' + list("gallery.i", row, "gal", "Add piece") + '</div><div class="box"><h3>Rig tab</h3>' + list("gallery.r", row, "gal", "Add piece") + '</div>';
    },
    backup: function () {
      return '<h2>Backup</h2><div class="box"><h3>Download a copy</h3><p class="hint">Keep this JSON file before big changes.</p><button type="button" class="add" data-act="export">Download backup (.json)</button></div>' +
        '<div class="box"><h3>Restore from a file</h3><label class="f"><span>Choose a backup .json file</span><input type="file" accept="application/json,.json" id="importFile"></label></div>' +
        '<div class="box"><h3>Back to the starting content</h3><p class="hint">Replaces everything with the built-in content. Nothing is published until you press Save.</p><button type="button" class="add" data-act="reset" style="color:var(--red)">Use starting content</button></div>';
    }
  };

  function renderNav() {
    $("sideNav").innerHTML = SECTIONS.map(function (s) { return '<button type="button" data-sec="' + s[0] + '" aria-current="' + (s[0] === section) + '">' + s[1] + '</button>'; }).join("");
  }
  function render() { renderNav(); $("panel").innerHTML = R[section](); if (section === "requests") loadRequests(); }

  /* ---------- requests inbox ---------- */
  var rqFilter = "", rqCache = [];
  function fmtDate(s) { try { return new Date(s).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return s || ""; } }
  function drawRequests() {
    var box = $("rqList"); if (!box) return;
    var rows = rqCache.filter(function (r) { return !rqFilter || r.status === rqFilter; });
    if (!rows.length) { box.innerHTML = '<p class="hint">' + (rqCache.length ? "No requests with this status." : "No requests yet.") + '</p>'; return; }
    box.innerHTML = rows.map(function (r) {
      var art = r.artist === "match" ? "Match me" : (S.team[r.artist] ? S.team[r.artist].name : (r.artist || "-"));
      var refs = /^https?:\/\//i.test(r.references || "") ? '<a href="' + esc(r.references) + '" target="_blank" rel="noopener" style="color:var(--accent-text);word-break:break-all">' + esc(r.references) + '</a>' : '<span style="color:var(--muted2)">-</span>';
      return '<div class="box"><h3><span>' + esc(r.name) + '</span><span class="mono" style="font-weight:400;font-size:12px;letter-spacing:0;color:var(--muted2)">' + esc(fmtDate(r.created_at)) + '</span></h3>' +
        '<div class="grid2" style="font-size:14px;line-height:1.5">' +
        '<div><span style="color:var(--muted)">Contact</span><br><b style="word-break:break-all">' + esc(r.contact) + '</b></div>' +
        '<div><span style="color:var(--muted)">Artist</span><br><b>' + esc(art) + '</b></div>' +
        '<div style="grid-column:1/-1"><span style="color:var(--muted)">Estimate</span><br>' + esc(r.estimate || "-") + '</div>' +
        '<div style="grid-column:1/-1"><span style="color:var(--muted)">Reference</span><br>' + refs + '</div>' +
        (r.notes ? '<div style="grid-column:1/-1"><span style="color:var(--muted)">Notes</span><br><span style="white-space:pre-line">' + esc(r.notes) + '</span></div>' : "") +
        '</div><div style="display:flex;flex-wrap:wrap;gap:10px;align-items:end">' +
        '<label class="f" style="min-width:200px"><span>Status</span><select data-rq-status="' + esc(r.id) + '">' + STATUS.map(function (s) { return '<option value="' + s[0] + '"' + (r.status === s[0] ? " selected" : "") + '>' + s[1] + '</option>'; }).join("") + '</select></label>' +
        '<span class="tools"><button type="button" class="del" data-rq-act="del" data-id="' + esc(r.id) + '">Delete</button></span></div></div>';
    }).join("");
  }
  async function loadRequests() {
    try { rqCache = await Store.listRequests(); drawRequests(); }
    catch (e) { var b = $("rqList"); if (b) b.innerHTML = '<p class="msg err">Could not load: ' + esc(e.message || e) + '</p>'; }
  }
  $("panel").addEventListener("change", async function (e) {
    var el = e.target;
    if (el.id === "rqFilter") { rqFilter = el.value; drawRequests(); return; }
    if (el.dataset.rqStatus) {
      try { await Store.updateRequest(el.dataset.rqStatus, { status: el.value }); rqCache.forEach(function (r) { if (String(r.id) === el.dataset.rqStatus) r.status = el.value; }); toast("Status updated."); }
      catch (err) { toast("Failed: " + (err.message || err)); }
    }
  });
  $("panel").addEventListener("click", async function (e) {
    var b = e.target.closest("[data-rq-act]"); if (!b) return;
    if (b.dataset.rqAct === "refresh") { loadRequests(); return; }
    if (b.dataset.rqAct === "del") {
      if (!window.confirm("Delete this request?")) return;
      try { await Store.deleteRequest(b.dataset.id); rqCache = rqCache.filter(function (r) { return String(r.id) !== b.dataset.id; }); drawRequests(); toast("Request deleted."); }
      catch (err) { toast("Failed: " + (err.message || err)); }
    }
  });

  /* ---------- events ---------- */
  $("sideNav").addEventListener("click", function (e) { var b = e.target.closest("[data-sec]"); if (!b) return; section = b.dataset.sec; render(); window.scrollTo(0, 0); });

  $("panel").addEventListener("input", function (e) {
    var el = e.target, p = el.dataset.path;
    if (!p) return;
    var v = el.dataset.type === "number" ? (el.value === "" ? 0 : Number(el.value)) : el.dataset.type === "bool" ? el.checked : el.value;
    set(p, v); markDirty(true);
  });
  $("panel").addEventListener("change", function (e) {
    var el = e.target;
    if (el.dataset.type === "bool") { set(el.dataset.path, el.checked); markDirty(true); }
    if (el.tagName === "SELECT" && el.dataset.path) { set(el.dataset.path, el.value); markDirty(true); if (/^team\./.test(el.dataset.path)) render(); }
    if (el.dataset.move) {
      var parts = el.dataset.move.split("."), from = +parts[0], idx = +parts[1], to = +el.value;
      var item = S.queue[from].items.splice(idx, 1)[0];
      S.queue[to].items.push(item); markDirty(true); render();
    }
    if (el.id === "importFile" && el.files && el.files[0]) {
      var r = new FileReader();
      r.onload = function () {
        try { S = Store.merge(JSON.parse(r.result)); markDirty(true); render(); toast("Backup loaded. Press Save to publish."); }
        catch (err) { toast("Could not read the file: " + err.message); }
      };
      r.readAsText(el.files[0]);
    }
  });
  $("panel").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]");
    if (!b) return;
    var act = b.dataset.act, p = b.dataset.path, i = +b.dataset.i, arr = p ? get(p) : null;
    if (act === "add") { arr.push(JSON.parse(JSON.stringify(TPL[b.dataset.tpl]))); }
    else if (act === "del") { arr.splice(i, 1); }
    else if (act === "up" && i > 0) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); }
    else if (act === "down" && i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); }
    else if (act === "export") {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
      a.download = "enigma-content-" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      return;
    }
    else if (act === "reset") { if (!window.confirm("Replace everything with the starting content?")) return; S = Store.defaults(); }
    else return;
    markDirty(true); render();
  });

  $("saveBtn").addEventListener("click", async function () {
    var btn = this; btn.disabled = true; $("saveMsg").textContent = "Saving…";
    try {
      var where = await Store.save(S);
      saved = JSON.parse(JSON.stringify(S)); markDirty(false);
      toast(where === "supabase" ? "Saved. The site now shows the new content." : "Saved in this browser (demo mode).");
    } catch (err) {
      $("saveMsg").textContent = "Could not save: " + (err.message || err) + ". Check that your email is in the admins table.";
    }
    btn.disabled = false;
  });
  $("discardBtn").addEventListener("click", function () { S = JSON.parse(JSON.stringify(saved)); markDirty(false); render(); $("saveMsg").textContent = "You have unsaved changes."; });
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- auth ---------- */
  async function openApp(email) {
    $("loginView").classList.add("hidden");
    $("appView").classList.remove("hidden");
    $("whoami").textContent = email || "";
    $("logoutBtn").classList.toggle("hidden", !client);
    S = await Store.load();
    saved = JSON.parse(JSON.stringify(S));
    render();
  }
  function showLogin(msg) {
    $("appView").classList.add("hidden"); $("loginView").classList.remove("hidden");
    $("loginErr").textContent = msg || ""; $("loginErr").classList.toggle("hidden", !msg);
  }
  async function checkAdmin(user) {
    var res = await client.from("admins").select("email").eq("email", user.email).maybeSingle();
    return !res.error && !!res.data;
  }

  $("modeBadge").textContent = client ? "LIVE · Supabase" : "DEMO MODE";
  $("modeBadge").className = "mode " + (client ? "live" : "demo");

  if (!client) {
    $("demoInfo").classList.remove("hidden");
    $("demoBtn").classList.remove("hidden");
    $("loginBtn").classList.add("hidden");
    document.querySelectorAll("#loginForm .f").forEach(function (f) { f.classList.add("hidden"); });
    if (cfg.supabaseUrl && !window.supabase) showLogin("Supabase is set in config.js, but its library did not load. Check the connection and reload the page.");
    $("demoBtn").addEventListener("click", function () { openApp("demo"); });
  } else {
    client.auth.getSession().then(async function (r) {
      var u = r.data && r.data.session && r.data.session.user;
      if (u && await checkAdmin(u)) openApp(u.email);
    });
    $("loginForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      var email = $("loginEmail").value.trim(), pass = $("loginPass").value;
      if (!email || !pass) { showLogin("Enter your email and password."); return; }
      $("loginBtn").disabled = true; $("loginBtn").textContent = "Checking…";
      var res = await client.auth.signInWithPassword({ email: email, password: pass });
      $("loginBtn").disabled = false; $("loginBtn").textContent = "Log in";
      if (res.error) { showLogin("Wrong email or password."); return; }
      if (!(await checkAdmin(res.data.user))) { await client.auth.signOut(); showLogin("This account is not an admin yet. Add its email to the admins table in Supabase."); return; }
      openApp(res.data.user.email);
    });
    $("logoutBtn").addEventListener("click", async function () {
      if (dirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
      await client.auth.signOut(); markDirty(false); showLogin("");
    });
  }
})();
