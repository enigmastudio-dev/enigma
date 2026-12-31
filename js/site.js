/* Public pages: each page renders only the sections it contains, from the saved content. */
(function () {
  var C = null;                       // current content
  var st = { gal: document.body.dataset.gal || "v", svc: "ill", art: "a", tier: 1, add: {}, faq: 0 };
  var $ = function (id) { return document.getElementById(id); };
  var EST_KEY = "enigma-estimate";    // carries the price builder result to the contact page
  var readEst = function () { try { return JSON.parse(sessionStorage.getItem(EST_KEY) || "null"); } catch (e) { return null; } };
  var writeEst = function (v) { try { sessionStorage.setItem(EST_KEY, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var safeUrl = function (u) { u = String(u || "").trim(); return /^(https?:|mailto:)/i.test(u) ? u : ""; };
  // images may also be files on this site ("/assets/..."), never protocol-relative "//"
  // short looping clips (.mp4/.webm) play like a GIF; a .jpg with the same name is their poster
  var isVid = function (u) { return /\.(mp4|webm)(\?|#|$)/i.test(String(u || "")); };
  var posterOf = function (u) { return String(u).replace(/\.(mp4|webm)(?=\?|#|$)/i, ".jpg"); };
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function vidTag(src, cls, label) {
    return '<video' + (cls ? ' class="' + cls + '"' : "") + ' src="' + esc(src) + '" poster="' + esc(posterOf(src)) + '" muted loop playsinline preload="metadata"' + (REDUCED ? "" : " autoplay") +
      ' aria-label="' + esc(label) + '" onloadedmetadata="this.parentNode.style.setProperty(\'--ar\',this.videoWidth/this.videoHeight)"></video>';
  }
  var safeImg = function (u) { u = String(u || "").trim(); return /^\/(?!\/)/.test(u) ? u : safeUrl(u); };
  /* a gallery piece with a video link (e.g. YouTube) opens that link when its picture is clicked */
  var ytLink = function (g, title) {
    var u = safeUrl(g && g.link); if (!/^https:\/\//i.test(u)) return "";
    return '<a class="gal-yt" href="' + esc(u) + '" target="_blank" rel="noopener" aria-label="Play ' + esc(title || "") + ' video" aria-haspopup="dialog"><span class="gal-yt-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Play video</span></a>';
  };
  var COLOR = { a: "var(--c-a)", b: "var(--c-b)", c: "var(--c-c)", x: "var(--c-x)" };
  var title = function (s) { s = String(s || ""); return s.charAt(0) + s.slice(1).toLowerCase(); };
  var money = function (n) { return (C.prices.currency || "$") + Number(n || 0).toLocaleString("en-US"); };
  var tags = function (s) { return String(s || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean); };
  var nameOf = function (k) { return (C.team[k] && C.team[k].name) || k; };

  /* ---------- theme ---------- */
  var SUN = '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';
  var MOON = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
  function paintThemeBtn() {
    var light = document.documentElement.getAttribute("data-theme") === "light";
    $("themeBtn").innerHTML = light ? MOON : SUN;
    $("themeBtn").setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  }
  // Theme switch: the new theme spreads out in a circle from the theme button.
  // Uses a view transition where the browser has one; otherwise (or with reduced motion) it switches at once.
  var themeBusy = false;
  $("themeBtn").addEventListener("click", function () {
    var root = document.documentElement, btn = $("themeBtn");
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    var apply = function () {
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("enigma-theme", next); } catch (e) {}
      paintThemeBtn();
    };
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || still || themeBusy) { apply(); return; }
    var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    themeBusy = true;
    root.classList.add("vt-theme");                      // one whole-page snapshot, no CSS colour fades inside it
    var vt = document.startViewTransition(apply);
    vt.ready.then(function () {
      root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + far + "px at " + x + "px " + y + "px)"] },
        { duration: 900, easing: "cubic-bezier(.45,0,.25,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
    vt.finished.finally(function () { root.classList.remove("vt-theme"); themeBusy = false; });
  });

  /* ---------- static-ish sections ---------- */
  function renderStatus() {
    var s = C.status;
    if ($("tagline")) $("tagline").textContent = s.tagline;
    // Price and Contact pages: show the closed notice only while commissions are closed
    var cb = $("closedBanner");
    if (cb) { cb.textContent = s.closedText; cb.classList.toggle("hidden", !!s.open); }
    if (!$("statusText")) return;   // status pill removed from the hero; kept here in case it returns
    $("statusText").textContent = s.open ? s.openText : s.closedText;
    $("statusPill").classList.toggle("closed", !s.open);
  }

  // team card image: the member's chosen sample, else their first gallery piece with an image
  function sampleOf(k) {
    if (C.team[k] && safeImg(C.team[k].sample)) return safeImg(C.team[k].sample);
    var all = [].concat((C.gallery && C.gallery.i) || [], (C.gallery && C.gallery.v) || []);
    for (var i = 0; i < all.length; i++) if (all[i].artist === k && safeImg(all[i].img)) return safeImg(all[i].img);
    return "";
  }

  function renderTeam() {
    if (!$("teamGrid")) return;
    $("teamGrid").innerHTML = ["a", "b", "c", "x"].map(function (k) {
      var m = C.team[k], n = String(m.name || "");
      var tab = (k === "x" ? ["r", "v", "i"] : ["i", "v", "r"]).filter(function (t) { return galFor(t, k).length; })[0] || "";
      return '<article class="member' + (tab ? " has-link" : "") + '">' + (tab ? '<a class="member-link" href="' + galHref(tab, k) + '" aria-label="See ' + esc(title(n)) + "'s work\"></a>" : "") + '<div class="member-art' + (sampleOf(k) ? " has-img" : "") + '" style="background:var(--tint-' + k + ')">' +
        (sampleOf(k) ? (isVid(sampleOf(k)) ? vidTag(sampleOf(k), "member-img", title(n) + " rig demo") : '<img class="member-img' + (/model-sheet/.test(sampleOf(k)) ? " sheet" : "") + '" src="' + esc(sampleOf(k)) + '" alt="' + esc(title(n)) + ' sample artwork" loading="lazy">') : '<div class="ph">' + (k === "x" ? "RIG DEMO CLIP" : esc(n) + " STYLE SAMPLE") + '</div>') +
        '<span class="slots">' + esc(m.slots) + '</span></div>' +
        '<div class="member-body"><div style="display:grid;gap:4px"><span class="member-name"><span style="color:' + COLOR[k] + '">' + esc(n.charAt(0)) + '</span>' + esc(n.slice(1)) + '</span>' +
        '<span class="member-role">' + esc(m.role) + '</span></div>' +
        '<p class="member-bio">' + esc(m.bio) + '</p>' +
        '<div class="tags">' + tags(m.tags).map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + '</div>' +
        '<div class="member-cta">' +
        '<a class="btn btn-solid" style="border-radius:12px" href="/contact#artist-' + k + '">' + "Price with " + esc(title(n)) + '</a></div></div></article>';
    }).join("");
  }

  // only pieces with an image are shown; a tab without any points to the other tab
  /* ---------- gallery by artist ----------
     ?artist=<name> on a gallery page shows one artist's pieces. The rigger's pieces are
     everything they rigged. Chips above the grid switch artist; the tabs keep the choice. */
  var ARTISTS = ["a", "b", "c", "x"];
  function artistSlug(k) { return String((C.team[k] && C.team[k].name) || k).toLowerCase().replace(/[^a-z0-9]+/g, ""); }
  function artistFromUrl() {
    var q = (new URLSearchParams(location.search).get("artist") || "").toLowerCase();
    if (!q) return "";
    for (var i = 0; i < ARTISTS.length; i++) if (artistSlug(ARTISTS[i]) === q || ARTISTS[i] === q) return ARTISTS[i];
    return "";
  }
  function byArtist(g, k) { return g.artist === k; }   /* a rigged piece stays under its illustrator; Dyrave shows only on the Rig tab */
  function galFor(tab, k) { return galItems(tab).filter(function (g) { return !k || byArtist(g, k); }); }
  var GAL_PATH = { v: "/gallery-vtuber", i: "/gallery-illustrations", r: "/gallery-rig" };
  var GAL_ONE = { v: "VTuber model", i: "illustration", r: "rig" }, GAL_MANY = { v: "VTuber models", i: "illustrations", r: "rigs" };
  function galHref(tab, k) { return (GAL_PATH[tab] || GAL_PATH.v) + (k ? "?artist=" + artistSlug(k) : ""); }
  function galOther(ak) { return ["v", "i", "r"].filter(function (t) { return t !== st.gal && galFor(t, ak).length; })[0] || ""; }
  /* the picked artist has nothing in a tab: switch to the first artist who does (keeps the view filtered, never empty) */
  function fitArtist(tab, k) {
    if (!k || galFor(tab, k).length) return k;
    return ARTISTS.filter(function (a) { return galFor(tab, a).length; })[0] || "";
  }
  function renderGalFilter(k) {
    var box = $("galFilter"); if (!box) return;
    var who = ARTISTS.filter(function (a) { return a === k || galFor(st.gal, a).length; });   /* only artists with work in this category */
    box.innerHTML = '<button type="button" class="gal-chip" data-artist="" aria-pressed="' + !k + '">All</button>' + who.map(function (a) {
      return '<button type="button" class="gal-chip" data-artist="' + a + '" aria-pressed="' + (a === k) + '"><i class="dot" style="background:' + COLOR[a] + '"></i>' + esc(title(nameOf(a))) + '</button>';
    }).join("");
    document.querySelectorAll('.tabs a[href^="/gallery"]').forEach(function (t) {
      var h = t.getAttribute("href"), tab = /illustrations/.test(h) ? "i" : /rig/.test(h) ? "r" : "v";
      t.setAttribute("href", galHref(tab, fitArtist(tab, k)));
    });
  }
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("#galFilter .gal-chip"); if (!c) return;
    var k = c.dataset.artist, u = new URL(location.href);
    if (k) u.searchParams.set("artist", artistSlug(k)); else u.searchParams.delete("artist");
    if (c.getAttribute("aria-pressed") === "true") return;
    var chips = [].slice.call(document.querySelectorAll("#galFilter .gal-chip")),
        from = chips.findIndex(function (x) { return x.getAttribute("aria-pressed") === "true"; }), to = chips.indexOf(c);
    var update = function () {
      try { history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (err) {}
      renderGallery();
      var imgs = [].slice.call(document.querySelectorAll("#galGrid img")).slice(0, 6);
      imgs.forEach(function (i) { i.loading = "eager"; });
      return Promise.race([Promise.all(imgs.map(function (i) { return i.decode().catch(function () {}); })), new Promise(function (r) { setTimeout(r, 300); })]);
    };
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || !(window.ViewTransition && "types" in ViewTransition.prototype) || still) { update(); return; }
    var root = document.documentElement; root.classList.add("vt-gal");
    var vt = document.startViewTransition({ update: update, types: [to > from ? "gal-forward" : "gal-back"] });
    vt.finished.finally(function () { root.classList.remove("vt-gal"); });
  });

  /* /gallery: two square choices, each showing the first piece of its category */
  function renderGalPick() {
    var box = $("galPick"); if (!box) return;
    if (/[?&]artist=/.test(location.search)) { location.replace("/gallery-vtuber" + location.search); return; }   // old shared links
    [["v", 0], ["i", 1]].forEach(function (t) {
      var card = box.children[t[1]], list = galItems(t[0]), g = list[0];
      if (!card) return;
      card.hidden = !list.length;
      var cover = safeImg((C.galleryCover || {})[t[0]] || "");
      var src = cover || (g ? (isVid(g.img) ? posterOf(safeImg(g.img)) : safeImg(g.img)) : "");
      card.querySelector(".pick-img").innerHTML = src ? '<img src="' + esc(src) + '" alt="" loading="eager">' : "";
      card.querySelector("small").textContent = list.length + (t[0] === "v" ? (list.length === 1 ? " model" : " models") : (list.length === 1 ? " illustration" : " illustrations"));
    });
  }
  function galItems(tab) { return ((C.gallery && C.gallery[tab]) || []).filter(function (g) { return safeImg(g.img); }); }
  /* one artist picked: every piece by that artist in one grid, VTuber models first as portrait sheets */
  var SHEETS = { "mandalu-vivi-model-sheet-v2": "/assets/gallery/vivi-model-sheet-portrait-v2.webp" };
  function sheetOf(g) {
    if (g.sheet && safeImg(g.sheet)) return safeImg(g.sheet);
    var base = String(g.img || "").split("/").pop().replace(/\.[a-z0-9]+$/i, "");
    return SHEETS[base] || safeImg(g.img);
  }
  function renderArtistWork(ak) {
    /* one artist picked: only their work in the open category (Vtuber, Illustrations or Rig) */
    var list = galFor(st.gal, ak).map(function (g) {
      return st.gal === "v" ? { g: g, img: sheetOf(g), kind: "VTuber model" } : { g: g, img: safeImg(g.img), kind: st.gal === "r" ? "Live2D rig" : "Illustration" };
    });
    if (!list.length) {
      var other = galOther(ak), who = esc(title(nameOf(ak))), one = GAL_ONE[st.gal];
      $("galGrid").innerHTML = '<div class="gal-empty gal-sealed"><span class="gal-sealed-tag">FILE SEALED</span>' +
        '<h3>Still drawn in the dark</h3>' +
        '<p>' + who + ' hasn\'t opened ' + (/^[aeiou]/i.test(one) ? "an " : "a ") + one + ' file yet. Every character holds a secret, and this one is still being worked out.</p>' +
        (other ? '<a class="btn btn-solid" href="' + galHref(other, ak) + '">See ' + who + "'s " + GAL_MANY[other] + '</a>' : "") + '</div>';
      return;
    }
    $("galGrid").innerHTML = list.map(function (it, i) {
      var g = it.g, by = nameOf(g.artist) + (g.rig && g.artist !== "x" ? " – " + nameOf("x") : ""), img = it.img;
      var media = isVid(img) ? vidTag(img, "", g.title + " by " + by) : '<img src="' + esc(img) + '" alt="' + esc(g.title) + " by " + esc(by) + '" loading="lazy">';
      return '<figure id="art-a-' + i + '"' + (isVid(img) ? ' class="vid"' : "") + '><div class="gal-box" style="background:var(--tint-' + esc(g.artist) + ')"' +
        (isVid(img) || g.link ? "" : ' tabindex="0" role="button" aria-label="View ' + esc(g.title) + ' full screen"') + '>' + media + ytLink(g, g.title) +
        '</div><figcaption><b>' + esc(g.title) + '</b><span><i class="dot" style="background:' + COLOR[g.artist] + '"></i>' + esc(it.kind) + '</span></figcaption></figure>';
    }).join("");
  }
  function renderGallery() {
    renderGalPick();
    if (!$("galGrid")) return;
    var ak = artistFromUrl(), other = galOther("") || (st.gal === "v" ? "i" : "v");
    var fit = fitArtist(st.gal, ak);
    if (fit !== ak) {   // e.g. Rig > Dyrave, then Illustrations: Dyrave has none there, so show Comgi instead
      ak = fit;
      try { var u = new URL(location.href); if (ak) u.searchParams.set("artist", artistSlug(ak)); else u.searchParams.delete("artist"); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (e) {}
    }
    var items = galFor(st.gal, ak);
    renderGalFilter(ak);
    document.body.classList.toggle("gal-artist", !!ak);
    $("galGrid").classList.toggle("gal-all", !!ak);
    if (ak) { renderArtistWork(ak); return; }
    if (!items.length && ak) {
      var there = galFor(other, ak).length;
      $("galGrid").innerHTML = '<div class="gal-empty"><p>No ' + GAL_MANY[st.gal] + " by " + esc(title(nameOf(ak))) + ' yet.</p>' +
        (there ? '<a class="btn btn-solid" href="' + galHref(other, ak) + '">See ' + esc(title(nameOf(ak))) + "'s " + GAL_MANY[other] + '</a>' : "") + '</div>';
      return;
    }
    if (!items.length) {
      $("galGrid").innerHTML = '<div class="gal-empty"><p>' + (st.gal === "v" ? "VTuber model showcase coming soon." : st.gal === "r" ? "Rig showcase coming soon." : "Illustrations coming soon.") + '</p>' +
        (galItems(other).length ? '<a class="btn btn-solid" href="' + GAL_PATH[other] + '">See ' + GAL_MANY[other] + '</a>' : "") + '</div>';
      return;
    }
    var figs = items.map(function (g, i) {
      var by = nameOf(g.artist) + (g.rig && g.artist !== "x" ? " – " + nameOf("x") : "");
      var img = safeImg(g.img);
      var media = isVid(img) ? vidTag(img, "", g.title + " by " + by)
        : '<img src="' + esc(img) + '" alt="' + esc(g.title) + " by " + esc(by) + '" loading="lazy" onload="this.parentNode.style.setProperty(\'--ar\',this.naturalWidth/this.naturalHeight);if(this.naturalWidth>this.naturalHeight*1.2)this.closest(\'figure\').classList.add(\'wide\')">';
      return '<figure id="art-' + st.gal + '-' + i + '"' + (isVid(img) ? ' class="vid"' : "") + '><div class="gal-box" style="background:var(--tint-' + esc(g.artist) + ')"' +
        (isVid(img) || g.link ? "" : ' tabindex="0" role="button" aria-label="View ' + esc(g.title) + ' full screen"') + '>' + media + ytLink(g, g.title) +
        '</div><figcaption><b>' + esc(g.title) + '</b><span><i class="dot" style="background:' + COLOR[g.artist] + '"></i>' + esc(by) + '</span></figcaption></figure>';
    });
    if (st.gal === "i") { $("galGrid").innerHTML = figs.join(""); return; }
    // Rig tab, no artist picked: the one showcase video, laid out like the VTuber tab (big left, list right)
    var show = C.rigShowcase && safeImg(C.rigShowcase.img);
    if (st.gal === "r" && show) {
      var sc = C.rigShowcase, ttl = esc(sc.title || "Rig showcase"), who = esc(nameOf(sc.artist || "x")), dot = COLOR[sc.artist || "x"];
      $("galGrid").innerHTML = '<div class="v-main"><figure id="art-r-0" class="vid rig-fit"><div class="gal-box" style="background:#fff">' +
        (isVid(show) ? '<video src="' + esc(show) + '" poster="' + esc(posterOf(show)) + '" muted loop playsinline controls preload="metadata"' + (REDUCED ? "" : " autoplay") + ' aria-label="' + ttl + '"></video>'
          : '<img src="' + esc(show) + '" alt="' + ttl + '">') + ytLink(sc, sc.title) +
        '</div><figcaption><b>' + ttl + '</b><span><i class="dot" style="background:' + dot + '"></i>' + who + '</span></figcaption></figure></div>' +
        '<aside class="v-side" aria-label="Rig showcase"><h2 class="v-side-title">Live2D Rig</h2><div class="v-rail"><p class="v-rail-h">All rigs <span>1</span></p>' +
        '<a class="v-thumb rig-wide" href="#art-r-0"><img src="' + esc(isVid(show) ? posterOf(show) : show) + '" alt="" loading="lazy"><span><b>' + ttl + '</b><small><i class="dot" style="background:' + dot + '"></i>' + who + '</small></span></a></div></aside>';
      return;
    }
    // VTuber and Rig tabs: big pieces on the left, a small list of every piece on the right
    var isRig = st.gal === "r";
    $("galGrid").innerHTML = '<div class="v-main">' + figs.join("") + '</div>' +
      '<aside class="v-side" aria-label="' + (isRig ? "All rigs" : "All VTuber models") + '"><h2 class="v-side-title">' + (isRig ? "Live2D Rig" : "VTuber Model") + '</h2><div class="v-rail"><p class="v-rail-h">' + (isRig ? "All rigs" : "All models") + ' <span>' + items.length + '</span></p>' +
      items.map(function (g, i) {
        return '<a class="v-thumb" href="#art-' + st.gal + '-' + i + '" data-go="art-' + st.gal + '-' + i + '"><img src="' + esc(isVid(g.img) ? posterOf(safeImg(g.img)) : safeImg(g.img)) + '" alt="" loading="lazy">' +
          '<span><b>' + esc(g.title) + '</b><small><i class="dot" style="background:' + COLOR[g.artist] + '"></i>' + esc(nameOf(g.artist) + (g.rig && g.artist !== "x" ? " – " + nameOf("x") : "")) + '</small></span></a>';
      }).join("") + '</div></aside>';
    $("galGrid").querySelectorAll(".v-thumb").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = document.getElementById(a.dataset.go); if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: "smooth", block: "center" });
        t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
      });
    });
  }

  function renderQueue() {
    if (!$("board")) return;
    var q = ($("findNo").value || "").trim().replace(/^#/, "").toLowerCase();
    var found = null;
    $("board").innerHTML = (C.queue || []).map(function (col) {
      var items = col.items || [];
      return '<div class="col"><h3>' + esc(col.name) + '<span>' + items.length + '</span></h3>' + items.map(function (it) {
        var hit = q && String(it.no || "").replace(/^#/, "").toLowerCase() === q;
        if (hit) found = col.name;
        var who = it.artist === "x" ? nameOf("x") : nameOf(it.artist);
        return '<div class="card-q' + (hit ? " hit" : "") + '"><span class="no">' + esc(it.no) + '</span><b>' + esc(it.what) + '</b><span><i class="dot" style="background:' + (COLOR[it.artist] || "var(--nav)") + '"></i>' + esc(who) + '</span></div>';
      }).join("") + (items.length ? "" : '<p class="q-empty">No orders here</p>') + '</div>';
    }).join("");
    $("findMsg").textContent = q ? (found ? "Order #" + q + " is in " + found + "." : "No order #" + q + " found. Check the number or message us.") : "";
    var t = safeUrl(C.links.trelloUrl);
    $("trelloBtn").classList.toggle("hidden", !t);
    if (t) $("trelloBtn").href = t;
  }

  function renderToggles() {
    var T = C.toggles;
    if (!$("togGrid")) return;
    if ($("togIntro")) $("togIntro").textContent = T.intro;
    if ($("togPrices")) $("togPrices").innerHTML = (T.pricing || []).map(function (p) {
      // "Extra toggle (accessory, pose, item)" -> name + note; "$25 each" -> amount + unit
      var l = String(p.label || "").match(/^(.*?)\s*\((.*)\)\s*$/), pr = String(p.price || "").match(/^(\S+)\s+(.+)$/);
      return '<div class="pb-row"><span class="pb-name">' + esc(l ? l[1] : p.label) + (l ? '<small>' + esc(l[2]) + '</small>' : "") + '</span>' +
        '<span class="pb-price"><strong>' + esc(pr ? pr[1] : p.price) + '</strong>' + (pr ? '<small>' + esc(pr[2]) + '</small>' : "") + '</span></div>';
    }).join("");
    // only examples with a picture are shown
    $("togGrid").innerHTML = (T.items || []).filter(function (t) { return safeImg(t.img); }).map(function (t) {
      var lab = t.name + ' ' + (t.kind === "EXPR" ? "expression" : t.kind === "PROP" ? "prop" : "toggle") + ' example';
      return '<div class="tog-card"><div class="th">' + (isVid(t.img) ? vidTag(safeImg(t.img), "", lab) : '<img src="' + esc(safeImg(t.img)) + '" alt="' + esc(lab) + '" loading="lazy">') + '</div><div><b>' + esc(t.name) + '</b><small>' + esc(t.kind) + '</small></div></div>';
    }).join("");
  }

  function renderPriceNotes() {
    if (!$("priceNotes")) return;
    $("priceNotes").innerHTML = (C.priceNotes || []).map(function (n) {
      var lines = String(n.body || "").split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
      return '<article class="tos-card"><h3>' + esc(n.title) + '</h3>' + (lines.length ? '<ul>' + lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + '</ul>' : '<p>' + esc(n.body) + '</p>') + '</article>';
    }).join("");
  }

  function renderTos() {
    if (!$("tosGrid")) return;
    $("tosGrid").innerHTML = (C.tos || []).map(function (t) { var lines = String(t.body || "").split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
      return '<div class="tos-card"><h3>' + esc(t.title) + '</h3>' + (lines.length ? '<ul>' + lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + '</ul>' : '<p>' + esc(t.body) + '</p>') + '</div>'; }).join("");
    var u = safeUrl(C.links.tosUrl);
    $("tosLink").classList.toggle("hidden", !u);
    if (u) $("tosLink").href = u;
  }

  function renderFaq() {
    if (!$("faqList")) return;
    $("faqList").innerHTML = (C.faq || []).map(function (f, i) {
      var open = st.faq === i + 1;
      return '<div class="faq-item"><button type="button" aria-expanded="' + open + '" data-faq="' + (i + 1) + '">' + esc(f.q) + '<span aria-hidden="true">' + (open ? "−" : "+") + '</span></button>' + (open ? "<p>" + esc(f.a) + "</p>" : "") + '</div>';
    }).join("");
  }

  var ICON = {
    discord: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7c3-1.5 7-1.5 10 0l2 9c-2 2-4 2.5-5 2.5l-1-2M7 7L5 16c2 2 4 2.5 5 2.5l1-2"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/></svg>',
    twitter: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"/></svg>',
    email: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'
  };
  function renderContact() {
    var c = C.contact, items = [];
    var d = safeUrl(c.discordUrl), t = safeUrl(c.twitterUrl), e = String(c.email || "").trim();
    if (d) items.push({ k: "discord", label: "Discord", href: d });
    if (t) items.push({ k: "twitter", label: "X / Twitter", href: t });
    if (e) items.push({ k: "email", label: "Email", href: "mailto:" + e });
    if ($("socials")) $("socials").innerHTML = items.map(function (i) { return '<a href="' + esc(i.href) + '" aria-label="' + i.label + '"' + (i.k === "email" ? "" : ' target="_blank" rel="noopener"') + '>' + ICON[i.k] + '</a>'; }).join("");
    var text = [c.discordHandle && !/^\[/.test(c.discordHandle) ? "Discord: " + c.discordHandle : "", c.twitterHandle ? "X: " + c.twitterHandle : "", e].filter(Boolean).join(" · ");
    if ($("contactText")) $("contactText").textContent = text;
    $("footLinks").innerHTML = items.filter(function (i) { return i.k !== "email"; }).map(function (i) { return '<a href="' + esc(i.href) + '" target="_blank" rel="noopener">' + i.label + '</a>'; }).join("") + '<a href="/tos">TOS</a><a href="/tos#faq">FAQ</a>';
    document.querySelectorAll("[data-name]").forEach(function (el) { el.textContent = nameOf(el.dataset.name); });
    if (typeof fillContactPop === "function") fillContactPop();
  }

  /* ---------- price builder ---------- */
  function tiersFor(svc) {
    var P = C.prices;
    return (P[svc] || []).map(function (t, i) {
      var o = { name: t.name, desc: t.desc, price: +t.price || 0, days: t.days || "" };
      if (svc === "pkg") {   // what the same tier costs when art and rig are booked separately
        var m = P.model[i], r = P.rig[i];
        if (m && r) o.separate = (+m.price || 0) + (+r.price || 0);
      }
      return o;
    });
  }

  var SVC_INFO = [
    { id: "ill", name: "Anime illustration", desc: "Fully rendered character art, bust up to full body or chibi" },
    { id: "pkg", name: "Art + rig bundle", desc: "Model art by your artist, rigged by our rigger, ready for your debut" },
    { id: "model", name: "VTuber model art", desc: "Rig-ready separated PSD + PNG for your own rigger" },
    { id: "rig", name: "Live2D rigging", desc: "Our rigger rigs the separated PSD you already have" }
  ];
  // Price page: a menu. Each package opens the request form with it selected.
  // price page jump row: the chip of the section in view turns white
  var jumpObs = null;
  function watchPriceJump() {
    if (jumpObs) { jumpObs.disconnect(); jumpObs = null; }
    var row = $("priceJump");
    if (!row || !window.IntersectionObserver) return;
    var links = [].slice.call(row.querySelectorAll("a"));
    jumpObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + en.target.id;
          a.classList.toggle("on", on);
          if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) jumpObs.observe(t); });
  }
  function renderMenu() {
    if (!$("priceMenu")) return;
    $("priceMenu").innerHTML = SVC_INFO.map(function (sv) {
      var t = tiersFor(sv.id); if (!t.length) return "";
      var desc = sv.desc.replace("our rigger", title(nameOf("x"))).replace("Our rigger", title(nameOf("x")));
      var save = Math.max.apply(null, [0].concat(t.map(function (x) { return x.separate ? x.separate - x.price : 0; })));
      var adds = C.addons[sv.id] || [];
      return '<section class="menu-svc" id="svc-' + sv.id + '"><header><h2>' + esc(sv.name) + '</h2><p>' + esc(desc) + '</p>' + (save > 0 ? '<span class="badge">Save up to ' + money(save) + ' vs booking separately</span>' : "") + '</header>' +
        '<div class="menu-rows">' + t.map(function (x, i) {
          return '<a class="menu-row" href="/contact#order-' + sv.id + '-' + i + '"><span class="mr-main"><b>' + esc(x.name) + '</b><small>' + esc(x.desc) + '</small></span>' +
            '<span class="mr-price">' + (x.separate > x.price ? '<s>' + money(x.separate) + '</s>' : "") + '<b>' + money(x.price) + '</b><small>' + esc(x.days) + '</small></span><span class="mr-go" aria-hidden="true">→</span></a>';
        }).join("") + '</div>' +
        (adds.length ? '<div class="menu-adds"><p>Add-ons</p><ul>' + adds.map(function (a) { return '<li><span>' + esc(a.label) + '</span><b>' + (a.type === "pct" ? "+" + a.value + "%" : "+" + money(a.value)) + '</b></li>'; }).join("") + '</ul></div>' : "") +
        '</section>';
    }).join("");
  }

  function renderBuilder() {
    if (!$("svcOpts")) return;
    var P = C.prices;
    var bestSave = Math.max.apply(null, [0].concat(tiersFor("pkg").map(function (t) { return t.separate ? t.separate - t.price : 0; })));
    var SV = [
      { id: "ill", name: "Anime illustration", desc: "Fully rendered character art, bust up to full body or chibi" },
      { id: "pkg", name: "Art + rig bundle", desc: "Model art by your artist, rigged by " + title(nameOf("x")) + ", ready for your debut", badge: bestSave > 0 ? "Save up to " + money(bestSave) : "" },
      { id: "model", name: "VTuber model art", desc: "Rig-ready separated PSD + PNG for your own rigger" },
      { id: "rig", name: "Live2D rigging", desc: title(nameOf("x")) + " rigs the separated PSD you already have" }
    ];
    var isRig = st.svc === "rig", key = isRig ? "x" : st.art;
    var tiers = tiersFor(st.svc);
    if (!tiers.length) tiers = [{ name: "—", desc: "", price: 0, days: "" }];
    var ti = Math.min(st.tier, tiers.length - 1), tier = tiers[ti], base = tier.price;

    $("svcOpts").innerHTML = SV.map(function (s) {
      var t = tiersFor(s.id), from = t.length ? Math.min.apply(null, t.map(function (x) { return x.price; })) : 0;
      return '<button type="button" class="opt" data-svc="' + s.id + '" aria-pressed="' + (s.id === st.svc) + '"><span class="row"><span class="name">' + s.name + '</span><span class="radio"></span></span><span class="desc">' + esc(s.desc) + '</span><span class="row" style="justify-content:flex-start;margin-top:4px"><span class="mono" style="font-size:13px">from ' + money(from) + '</span>' + (s.badge ? '<span class="badge">' + esc(s.badge) + '</span>' : "") + '</span></button>';
    }).join("");

    $("step2Title").textContent = "02 · " + (isRig ? "RIGGER" : "ARTIST");
    var x = C.team.x;
    if (isRig) {
      $("step2").innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:18px;padding:18px;border-radius:0 0 24px 0;border:2px solid var(--c-x);background:var(--teal-bg)"><div style="flex:1 1 200px;display:grid;gap:6px;align-content:start"><span style="font-family:var(--f-hud);font-weight:600;font-size:11px;letter-spacing:.16em;color:var(--teal-text)">YOUR RIGGER</span><span class="member-name" style="font-size:26px">' + esc(x.name) + '</span><span style="font-size:14px;color:var(--muted)">' + esc(x.role) + ' · ' + esc(x.slots) + '</span></div><div style="flex:2 1 280px;display:grid;gap:8px;align-content:start"><b style="font-size:14px">Please send with your request</b><ul style="margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px;line-height:1.5;color:var(--soft)"><li>Separated PSD, every moving part on its own layer (repairs are quoted after review)</li><li>Canvas of at least 4000 px tall</li><li>Closed eyes, open mouth, and back hair drawn in full</li><li>Expression and toggle references, if you want them</li></ul></div></div>';
    } else {
      $("step2").innerHTML = '<div class="opt-grid">' + ["a", "b", "c"].map(function (k) {
        var m = C.team[k];
        return '<button type="button" class="opt artist-opt" style="--sel:' + COLOR[k] + '" data-art="' + k + '" aria-pressed="' + (k === st.art) + '"><span class="swatch"></span><span class="in"><span class="row"><span class="an">' + esc(m.name) + '</span><span class="radio"></span></span><span class="desc">' + esc(m.style || m.role) + '</span><span style="font-size:12.5px;color:var(--green);font-weight:600">' + esc(m.slots) + '</span></span></button>';
      }).join("") + '</div>' + (st.svc === "pkg" ? '<div class="callout" style="margin-top:12px"><i class="dot" style="background:var(--c-x)"></i><span><strong>Rigged by ' + esc(title(x.name)) + '.</strong> Your artist designs the model with rigging in mind, then hands the PSD straight to ' + esc(title(x.name)) + '.</span></div>' : "");
    }

    $("tierOpts").innerHTML = tiers.map(function (t, i) {
      return '<button type="button" class="opt tier" data-tier="' + i + '" aria-pressed="' + (i === ti) + '"><span class="radio"></span><span class="tmain"><span class="name">' + esc(t.name) + '</span><span class="desc">' + esc(t.desc) + '</span></span><span class="tprice"><b>' + money(t.price) + '</b><small>' + esc(t.days) + '</small></span></button>';
    }).join("");

    var total = base, lines = [];
    var adds = (C.addons[st.svc] || []);
    $("addOpts").innerHTML = adds.map(function (a, i) {
      var on = !!st.add[i], cost = a.type === "pct" ? Math.round(base * (+a.value) / 100) : +a.value;
      if (on) { total += cost; lines.push({ label: a.label, price: "+" + money(cost) }); }
      return '<button type="button" class="chip" data-add="' + i + '" aria-pressed="' + on + '"><span class="box">' + (on ? "✓" : "") + '</span><span>' + esc(a.label) + '</span><span class="p">' + (a.type === "pct" ? "+" + a.value + "%" : "+" + money(a.value)) + '</span></button>';
    }).join("");

    var team = [];
    if (!isRig) team.push({ n: title(nameOf(key)), r: "Illustration", c: COLOR[key] });
    if (st.svc === "pkg" || isRig) team.push({ n: title(nameOf("x")), r: "Rigging", c: COLOR.x });
    $("sumTeam").innerHTML = team.map(function (m) { return '<span class="team-chip"><i class="dot" style="background:' + m.c + '"></i><strong>' + esc(m.n) + '</strong><span class="muted">' + m.r + '</span></span>'; }).join("");
    var svcName = SV.filter(function (s) { return s.id === st.svc; })[0].name;
    $("sumSvc").textContent = svcName;
    $("sumCode").textContent = { ill: "ILL", pkg: "L2D", model: "ART", rig: "RIG" }[st.svc] + "-" + String(nameOf(key)).slice(0, 2).toUpperCase() + "-0" + (ti + 1);
    var sep = st.svc === "pkg" && tier.separate > base ? tier.separate : 0;
    var html = '<div class="line"><span>' + esc(tier.name) + (sep ? " (booked separately " + money(sep) + ")" : "") + '</span><span class="mono">' + money(sep || base) + '</span></div>';
    if (sep) html += '<div class="line gold"><span>Bundle saving</span><span class="mono">−' + money(sep - base) + '</span></div>';
    lines.forEach(function (l) { html += '<div class="line muted"><span>' + esc(l.label) + '</span><span class="mono">' + l.price + '</span></div>'; });
    var card = st.svc !== "ill";   // free Character File card comes with VTuber / Live2D services only
    if (card) html += '<div class="line muted"><span>Character File card</span><span class="mono gold">Free</span></div>';
    $("sumLines").innerHTML = html;
    $("sumTotal").textContent = money(total);
    $("sumDays").textContent = tier.days || "";
    $("sumPay").textContent = "50% now, " + money(Math.ceil(total / 2)) + " before files";
    // Revisions and delivered files (ToS clauses 2 and 6)
    if ($("sumRev")) $("sumRev").textContent = "2 major at sketch, 2 corrections";
    if ($("sumFiles")) $("sumFiles").textContent = { ill: "Full-res PNG", model: "Separated PSD + PNG", rig: ".moc3, textures, VTS files", pkg: "PSD, PNG, .moc3, VTS files" }[st.svc];
    var who = isRig ? title(nameOf("x")) : title(nameOf(key)) + (st.svc === "pkg" ? " + " + title(nameOf("x")) : "");
    var summary = tier.name + " · " + who + " · est. " + money(total);
    writeEst({ summary: summary, estimate: svcName + " | " + summary + (lines.length ? " | add-ons: " + lines.map(function (l) { return l.label; }).join(", ") : "") + (card ? " | free: Character File card" : ""),
      state: { svc: st.svc, art: st.art, tier: ti, add: st.add } });
  }

  // Contact page: show the estimate from the price page and let it be edited right here.
  var SVC_NAMES = { ill: "Anime illustration", pkg: "Art + rig bundle", model: "VTuber model art", rig: "Live2D rigging" };
  var es = null;   // estimate choices on the request form: { svc, tier, add, art }
  function formArtist() { var r = document.querySelector('#requestForm input[name="artist"]:checked'); return r ? r.value : "a"; }
  /* add-ons priced "(each)" take a count; the rest are on/off */
  function isEach(a) { return a && a.type !== "pct" && /\(each\)/i.test(a.label || ""); }
  function addQty(a, v) { if (!v) return 0; return isEach(a) && typeof v === "number" ? Math.max(1, Math.min(20, v | 0)) : 1; }
  function computeEst(s) {
    var tiers = tiersFor(s.svc); if (!tiers.length) return null;
    var ti = Math.min(s.tier, tiers.length - 1), tier = tiers[ti], base = tier.price, total = base, labels = [], lines = [];
    (C.addons[s.svc] || []).forEach(function (a, i) {
      var q = addQty(a, s.add[i]); if (!q) return;
      var cost = (a.type === "pct" ? Math.round(base * (+a.value) / 100) : +a.value) * q;
      var lab = q > 1 ? String(a.label).replace(/\s*\(each\)\s*/i, "") + " ×" + q : a.label;
      total += cost; labels.push(lab); lines.push({ label: lab, cost: cost });
    });
    var who = s.svc === "rig" ? title(nameOf("x")) : (/^[abc]$/.test(s.art) ? title(nameOf(s.art)) : "Match me") + (s.svc === "pkg" ? " + " + title(nameOf("x")) : "");
    var summary = tier.name + " · " + who + " · est. " + money(total), card = s.svc !== "ill";
    return { ti: ti, total: total, summary: summary, svcName: SVC_NAMES[s.svc], tierName: tier.name, days: tier.days, who: who, labels: labels, card: card,
      base: base, lines: lines, sep: s.svc === "pkg" && tier.separate > base ? tier.separate : 0,
      estimate: SVC_NAMES[s.svc] + " | " + summary + (labels.length ? " | add-ons: " + labels.join(", ") : "") + (card ? " | free: Character File card" : "") };
  }
  function renderSumCard(r) {
    if (!$("estCard")) return;
    $("estCard").classList.toggle("est-empty", !r);
    if (!r) {
      $("sumCode").textContent = "ESTIMATE"; $("sumSvc").textContent = "Pick a service"; $("sumTeam").innerHTML = "";
      $("sumLines").innerHTML = '<div class="line muted"><span>Choose VTuber or Illustration in the form to see your price.</span></div>';
      $("sumTotal").textContent = "—"; ["sumDays", "sumPay", "sumRev", "sumFiles"].forEach(function (id) { if ($(id)) $(id).textContent = "—"; });
      return;
    }
    var isRig = es.svc === "rig", key = isRig ? "x" : (/^[abc]$/.test(es.art) ? es.art : "");
    var team = [];
    if (!isRig) team.push(key ? { n: title(nameOf(key)), r: "Illustration", c: COLOR[key] } : { n: "Match me", r: "Illustration", c: "var(--nav)" });
    if (es.svc === "pkg" || isRig) team.push({ n: title(nameOf("x")), r: "Rigging", c: COLOR.x });
    $("sumTeam").innerHTML = team.map(function (m) { return '<span class="team-chip"><i class="dot" style="background:' + m.c + '"></i><strong>' + esc(m.n) + '</strong><span class="muted">' + m.r + '</span></span>'; }).join("");
    $("sumSvc").textContent = r.svcName;
    $("sumCode").textContent = { ill: "ILL", pkg: "L2D", model: "ART", rig: "RIG" }[es.svc] + "-" + (key ? String(nameOf(key)).slice(0, 2).toUpperCase() : "MM") + "-0" + (r.ti + 1);
    var html = '<div class="line"><span>' + esc(r.tierName) + (r.sep ? " (booked separately " + money(r.sep) + ")" : "") + '</span><span class="mono">' + money(r.sep || r.base) + '</span></div>';
    if (r.sep) html += '<div class="line gold"><span>Bundle saving</span><span class="mono">−' + money(r.sep - r.base) + '</span></div>';
    r.lines.forEach(function (l) { html += '<div class="line muted"><span>' + esc(l.label) + '</span><span class="mono">+' + money(l.cost) + '</span></div>'; });
    if (r.card) html += '<div class="line muted"><span>Character File card</span><span class="mono gold">Free</span></div>';
    $("sumLines").innerHTML = html;
    $("sumTotal").textContent = money(r.total);
    $("sumDays").textContent = r.days || "";
    $("sumPay").textContent = "50% now, " + money(Math.ceil(r.total / 2)) + " before files";
    $("sumRev").textContent = "2 major at sketch, 2 corrections";
    $("sumFiles").textContent = { ill: "Full-res PNG", model: "Separated PSD + PNG", rig: ".moc3, textures, VTS files", pkg: "PSD, PNG, .moc3, VTS files" }[es.svc];
  }
  function saveEs() {
    if (!es.picked) { renderSumCard(null); renderEstimate(); return; }
    var r = computeEst(es); if (!r) return;
    es.tier = r.ti;
    renderSumCard(r);
    writeEst({ summary: r.summary, estimate: r.estimate, state: { svc: es.svc, art: es.art, tier: es.tier, add: es.add, picked: true } });
    renderEstimate();
  }
  function renderEstPanel() {
    if (!$("estPanel") || !es) return;
    var vt = es.svc !== "ill";
    if ($("requestForm")) $("requestForm").classList.toggle("svc-unpicked", !es.picked);
    document.querySelectorAll("#estPanel [data-etype]").forEach(function (b) { b.setAttribute("aria-checked", String(es.picked && (b.dataset.etype === "v") === vt)); });
    document.querySelectorAll("#estPanel [data-esvc]").forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.esvc === es.svc)); });
    $("vtKindWrap").hidden = !es.picked || !vt;
    if ($("toggles")) $("toggles").hidden = !es.picked || !vt;
    $("estNote").textContent = es.svc === "rig" ? title(nameOf("x")) + " rigs the separated PSD you already have." :
      es.svc === "pkg" ? "Your artist draws the model and " + title(nameOf("x")) + " rigs it. Percent add-ons are worked out from the package price." :
      "Pick your artist under Preferred artist below. Percent add-ons are worked out from the package price.";
    syncArtists();
    paintSvcArt();
    $("estTier").innerHTML = tiersFor(es.svc).map(function (t, i) { return '<option value="' + i + '"' + (i === es.tier ? " selected" : "") + '>' + esc(t.name) + ' · ' + money(t.price) + (t.days ? ' · ' + esc(t.days) : "") + '</option>'; }).join("");
    var adds = C.addons[es.svc] || [];
    // add-ons by purpose: Background, Extras (cheapest first), Usage & privacy, then Speed last.
    // One pick per data group (bg, use, rush) still applies; this only sets where each row shows.
    var GROUPS = [["bg", "Background"], ["extra", "Extras"], ["use", "Usage & privacy"], ["rush", "Speed"]];
    var where = function (a) {
      if (a.group === "bg" || a.group === "rush" || a.group === "use") return a.group;
      return /merch|commercial|private|nda/i.test(a.label) ? "use" : "extra";
    };
    var row = function (a, i) {
      var q = addQty(a, es.add[i]), on = q > 0, each = isEach(a);
      var step = each && on ? '<span class="add-qty" role="group" aria-label="How many">' +
        '<span class="add-qty-b" role="button" tabindex="0" data-eqty="' + i + '" data-d="-1" aria-label="One less">−</span>' +
        '<span class="add-qty-n" aria-live="polite">' + q + '</span>' +
        '<span class="add-qty-b" role="button" tabindex="0" data-eqty="' + i + '" data-d="1" aria-label="One more"' + (q >= 20 ? ' aria-disabled="true"' : "") + '>+</span></span>' : "";
      var price = a.type === "pct" ? "+" + a.value + "%" : "+" + money(+a.value * (q || 1));
      return '<button type="button" class="chip add-row' + (step ? " has-qty" : "") + '" data-eadd="' + i + '" aria-pressed="' + on + '"><span class="box">' + (on ? "✓" : "") + '</span><span class="l">' + esc(a.label) + '</span>' + step + '<span class="p">' + price + '</span></button>';
    };
    $("estAdds").innerHTML = adds.length ? GROUPS.map(function (g) {
      var items = adds.map(function (a, i) { return [a, i]; }).filter(function (p) { return where(p[0]) === g[0]; });
      if (g[0] === "extra") items.sort(function (x, y) { return ((x[0].type === "pct") - (y[0].type === "pct")) || (+x[0].value - +y[0].value); });
      return items.length ? '<div class="add-group"><span class="add-group-h">' + g[1] + '</span>' + items.map(function (p) { return row(p[0], p[1]); }).join("") + '</div>' : "";
    }).join("") : '<span class="note">No add-ons for this service.</span>';
  }
  /* service type cards and Rig only carry art; it fades in when picked */
  function svcArtSrc(key) {   // the two service type cards and Rig only show art; the other VTuber sub-choices stay plain
    var cov = C.galleryCover || {}, first = function (t) { var g = galItems(t)[0]; return g ? safeImg(g.img) : ""; };
    if (key === "v") return safeImg(cov.v || "") || first("v");
    if (key === "i") return safeImg(cov.i || "") || first("i");
    if (key === "rig") return sampleOf("x");
    return "";
  }
  function paintSvcArt() {
    document.querySelectorAll("#estPanel [data-etype],#estPanel [data-esvc]").forEach(function (b) {
      var src = svcArtSrc(b.dataset.etype || b.dataset.esvc);
      var box = b.querySelector(".svc-art");
      if (!src) { if (box) box.remove(); return; }
      if (box && box.dataset.src === src) return;
      if (!box) { box = document.createElement("span"); box.className = "svc-art"; box.setAttribute("aria-hidden", "true"); b.insertBefore(box, b.firstChild); }
      box.dataset.src = src;
      box.innerHTML = isVid(src) ? vidTag(src, "", "") : '<img src="' + esc(src) + '" alt="" loading="lazy">';
    });
  }
  /* the rigger shows only for Rig only; illustrators (and Match me) for every other service */
  var lastArt = "a";   // illustrator picked before switching to Rig only, restored when switching back
  function syncArtists() {
    var form = $("requestForm"); if (!form || !es) return;
    var rig = es.svc === "rig";
    form.querySelectorAll('input[name="artist"]').forEach(function (r) {
      var show = rig ? r.value === "x" : r.value !== "x";
      r.closest("label").hidden = !show; r.disabled = !show;
    });
    if (/^(a|b|c|match)$/.test(es.art)) lastArt = es.art;
    var want = rig ? "x" : lastArt;
    var r = form.querySelector('input[name="artist"][value="' + want + '"]'); if (r) r.checked = true;
    es.art = want;
    if ($("artistLegend")) $("artistLegend").textContent = rig ? "Your rigger" : "Preferred artist";
  }
  function setSvc(svc) {
    if (svc === es.svc && es.picked) return;
    if (svc !== es.svc) { es.add = {}; es.tier = svc === "ill" ? 1 : 0; }
    es.picked = true; es.svc = svc; es.tier = svc === "ill" ? 1 : 0; es.add = {};
    syncArtists(); saveEs(); renderEstPanel();
  }
  function renderEstimate() {
    if (!$("estPanel")) return;
    var e = readEst();
    if (!es) {   // first render on this page: a menu link, a team card link, or the last estimate
      var s0 = e && e.state, h = location.hash || "", m;
      es = s0 ? { svc: s0.svc, tier: +s0.tier || 0, add: s0.add || {}, art: s0.svc === "rig" ? "x" : s0.art, picked: !!s0.picked } : { svc: "ill", tier: 1, add: {}, art: formArtist(), picked: false };
      if ((m = /^#order-(ill|pkg|model|rig)-(\d+)$/.exec(h))) { es.svc = m[1]; es.tier = +m[2]; es.add = {}; if (es.svc === "rig") es.art = "x"; else if (es.art === "x") es.art = "a"; es.picked = true; }
      else if (h === "#toggles") { if (!es.picked || es.svc === "ill") { es.svc = "pkg"; es.tier = 0; es.add = {}; } es.picked = true; }
      else if ((m = /^#artist-([abcx])$/.exec(h))) { es.art = m[1]; if (m[1] === "x") { es.svc = "rig"; es.tier = 0; es.add = {}; es.picked = true; } else if (es.svc === "rig") { es.svc = "ill"; es.tier = 1; es.add = {}; } }
      var r = document.querySelector('#requestForm input[name="artist"][value="' + es.art + '"]'); if (r) r.checked = true;
      if (/^[abc]$/.test(es.art)) lastArt = es.art;
      if (!es.picked) { try { sessionStorage.removeItem(EST_KEY); } catch (err) {} }
      saveEs(); renderEstPanel(); return;
    }
    $("formSummary").textContent = e ? e.summary : "";
    $("estimateField").value = e ? e.estimate : "";
  }
  document.addEventListener("click", function (ev) {
    if (!C || !$("estPanel")) return;
    var ty = ev.target.closest("[data-etype]"), sv = ev.target.closest("[data-esvc]");
    if (ty) { setSvc(ty.dataset.etype === "i" ? "ill" : (es.svc !== "ill" ? es.svc : "pkg")); return; }
    if (sv) { setSvc(sv.dataset.esvc); return; }
    var qb = ev.target.closest("[data-eqty]");
    if (qb) { stepQty(qb); return; }
    var c = ev.target.closest("[data-eadd]");
    if (c) {
      var ai = +c.dataset.eadd, list = C.addons[es.svc] || [], on = !es.add[ai];
      if (on && list[ai] && list[ai].group) list.forEach(function (a, i) { if (i !== ai && a.group === list[ai].group) es.add[i] = false; });
      es.add[ai] = on; saveEs(); renderEstPanel();
    }
  });
  function stepQty(b) {
    var i = +b.dataset.eqty, a = (C.addons[es.svc] || [])[i]; if (!a) return;
    var q = addQty(a, es.add[i]) + (+b.dataset.d);
    es.add[i] = q <= 0 ? false : Math.min(20, q);
    saveEs(); renderEstPanel();
    var again = document.querySelector('[data-eqty="' + i + '"][data-d="' + b.dataset.d + '"]') || document.querySelector('[data-eadd="' + i + '"]');
    if (again) again.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", function (ev) {
    var b = ev.target.closest && ev.target.closest("[data-eqty]");
    if (b && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ev.stopPropagation(); stepQty(b); }
  }, true);
  document.addEventListener("change", function (ev) {
    if (!C || !es) return;
    if (ev.target.id === "estTier") { es.tier = +ev.target.value; saveEs(); }
    else if (ev.target.name === "artist" && ev.target.closest("#requestForm")) {
      es.art = ev.target.value;
      if (readEst()) saveEs();
    }
  });

  // Price page opened from a team card: /prices#artist-a / -b / -c / -x
  function applyPick() {
    var m = /^#artist-([abcx])$/.exec(location.hash || "");
    if (!m) return;
    if (m[1] === "x") { st.svc = "rig"; st.tier = 0; st.add = {}; }
    else { st.art = m[1]; st.svc = "ill"; st.tier = 1; }
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-svc],[data-art],[data-tier],[data-add],[data-faq]");
    if (!t || !C) return;
    if (t.dataset.svc) { st.svc = t.dataset.svc; st.tier = st.svc === "ill" ? 1 : 0; st.add = {}; renderBuilder(); }
    else if (t.dataset.art) { st.art = t.dataset.art; renderBuilder(); }
    else if (t.dataset.tier) { st.tier = +t.dataset.tier; renderBuilder(); }
    else if (t.dataset.add) {
      var ai = +t.dataset.add, list = C.addons[st.svc] || [], on = !st.add[ai];
      if (on && list[ai] && list[ai].group) list.forEach(function (a, i) { if (i !== ai && a.group === list[ai].group) st.add[i] = false; });
      st.add[ai] = on; renderBuilder();
    }
    else if (t.dataset.faq) { var n = +t.dataset.faq; st.faq = st.faq === n ? 0 : n; renderFaq(); }
  });
  document.addEventListener("input", function (e) { if (e.target.id === "findNo" && C) renderQueue(); });

  // after sending: show the estimated price for what was requested
  function renderRecap(r) {
    var box = $("formRecap"); if (!box) return;
    if (!r) { box.hidden = true; return; }
    var rows = [["Service", r.svcName], ["Package", r.tierName], [r.svcName === SVC_NAMES.rig ? "Rigger" : "Artist", r.who]];
    if (r.labels.length) rows.push(["Add-ons", r.labels.join(", ")]);
    if (r.days) rows.push(["Turnaround", r.days]);
    box.innerHTML = '<p class="recap-h">Your estimate</p>' +
      rows.map(function (x) { return '<div class="recap-row"><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>'; }).join("") +
      (r.card ? '<div class="recap-row"><span>Character File card</span><b class="gold">Free</b></div>' : "") +
      '<div class="recap-total"><span>Estimated total</span><strong>' + money(r.total) + '</strong></div>' +
      '<p class="recap-note">50% (' + money(Math.ceil(r.total / 2)) + ') to start, the rest before files are delivered. This is an estimate: the final price comes with our quote.</p>';
    box.hidden = false;
  }

  /* ---------- request form → Supabase table "requests" ---------- */
  document.addEventListener("submit", async function (e) {
    if (e.target.id !== "requestForm") return;
    var form = e.target;
    e.preventDefault();
    var fd = new FormData(form), err = $("formErr");
    err.textContent = "";
    if (fd.get("website")) return;                       // honeypot: bots fill hidden fields
    var name = String(fd.get("name") || "").trim(), contact = String(fd.get("contact") || "").trim();
    var discord = String(fd.get("discord") || "").trim().replace(/^@/, "").slice(0, 64);
    if (es && !es.picked) { err.textContent = "Please choose VTuber or Illustration service first."; var ep = $("estPanel"); if (ep) ep.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (!name) { err.textContent = "Please add your name or handle."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) { err.textContent = "Please add a valid email. We send your PayPal invoice there."; var ce = $("rq-contact"); if (ce) ce.focus(); return; }
    if (!form.querySelector('[name="agree_tos"]').checked) { err.textContent = "Please confirm you have read the Terms of Service."; return; }
    var refs = String(fd.get("references") || "").trim();
    if (refs && !/^https?:\/\//i.test(refs)) { err.textContent = "The reference link should start with https://"; return; }
    // no estimate built yet: work one out from the form's artist and the default package
    var recap = es ? computeEst(es) : null;
    var btn = $("formSubmit"); btn.disabled = true; btn.textContent = "Sending…";
    try {
      var reqData = {
        name: name.slice(0, 120), contact: (contact + (discord ? " · Discord: " + discord : "")).slice(0, 200),
        artist: String(fd.get("artist") || ""), references: refs.slice(0, 500),
        notes: String(fd.get("notes") || "").slice(0, 4000), estimate: String(fd.get("estimate") || "").slice(0, 500)
      };
      await window.EnigmaStore.submitRequest(reqData);
      // email the studio inbox; the request is already saved, so a failed email never blocks the client
      try {
        var an = reqData.artist === "match" ? "Match me" : (/^[abcx]$/.test(reqData.artist) ? title(nameOf(reqData.artist)) : reqData.artist);
        fetch("/api/notify-request", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ artistName: an }, reqData)) }).catch(function () {});
      } catch (x) {}
      form.reset(); form.classList.add("hidden"); $("formDone").classList.remove("hidden");
      renderRecap(recap);
      renderEstimate();
    } catch (ex) {
      console.warn(ex);
      err.textContent = "Your request could not be sent. Please try again, or message us on Discord or email.";
    }
    btn.disabled = false; btn.textContent = "Send request";
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("#formAgain")) return;
    $("formDone").classList.add("hidden"); $("requestForm").classList.remove("hidden");
  });

  /* ---------- estimate card position ----------
     Side by side, the estimate sits next to the form. Once the form wraps under it
     (phones, small tablets), the card moves down to just above Send request. */
  function placeEstCard() {
    var card = $("estCard"), form = $("requestForm"), side = document.querySelector(".contact-side"), row = $("submitRow");
    if (!card || !form || !side || !row) return;
    var stacked = form.offsetTop > side.offsetTop + 5;
    if (stacked && card.parentNode !== form) form.insertBefore(card, row);
    else if (!stacked && card.parentNode !== side) side.appendChild(card);
  }
  var estRaf = 0;
  window.addEventListener("resize", function () { cancelAnimationFrame(estRaf); estRaf = requestAnimationFrame(placeEstCard); });

  /* ---------- full screen viewer for gallery art ----------
     Tap or click a gallery picture to see it full screen. Arrows, the keyboard
     (left/right, Esc) and a sideways swipe move through the pictures on the page. */
  var lb = null, lbList = [], lbAt = 0;
  function lbBuild() {
    lb = document.createElement("dialog");
    lb.className = "lightbox"; lb.setAttribute("aria-label", "Artwork viewer");
    lb.innerHTML = '<figure><img alt=""><figcaption><b></b><span></span></figcaption></figure>' +
      '<button class="lb-btn lb-close" type="button" aria-label="Close">\u2715</button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Previous picture">\u2039</button>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Next picture">\u203A</button>' +
      '<p class="lb-count" aria-live="polite"></p>';
    document.body.appendChild(lb);
    lb.querySelector(".lb-close").addEventListener("click", lbClose);
    lb.querySelector(".lb-prev").addEventListener("click", function () { lbShow(lbAt - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { lbShow(lbAt + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") lbClose(); });
    lb.addEventListener("cancel", function (e) { e.preventDefault(); lbClose(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") lbShow(lbAt - 1);
      else if (e.key === "ArrowRight") lbShow(lbAt + 1);
    });
    var x0 = null, y0 = 0;
    lb.addEventListener("touchstart", function (e) { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) lbShow(lbAt + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) lbClose();          // swipe down closes
    }, { passive: true });
  }
  function lbShow(i) {
    if (!lbList.length) return;
    var dir = i < lbAt ? -1 : 1;
    lbAt = (i + lbList.length) % lbList.length;
    var it = lbList[lbAt], img = lb.querySelector("img");
    var prevSrc = lb.open && img.getAttribute("src") ? (img.currentSrc || img.src) : null;
    // PixiJS ripple (fx.js) when it is ready; otherwise the plain CSS fade
    var fx = !!(window.EnigmaFX && window.EnigmaFX.lbSwap(lb, img, prevSrc, it.src, dir));
    img.classList.remove("in");
    if (!fx) void img.offsetWidth;
    img.src = it.src; img.alt = it.alt;
    if (!fx) img.classList.add("in");
    lb.querySelector("figcaption b").textContent = it.title;
    lb.querySelector("figcaption span").textContent = it.by;
    lb.querySelector(".lb-count").textContent = lbList.length > 1 ? (lbAt + 1) + " / " + lbList.length : "";
    lb.classList.toggle("single", lbList.length < 2);
  }
  function lbOpen(box) {
    var boxes = [].slice.call(document.querySelectorAll('#galGrid .gal-box[role="button"]'));
    lbList = boxes.map(function (b) {
      var im = b.querySelector("img"), cap = b.parentNode.querySelector("figcaption");
      return { src: im ? im.currentSrc || im.src : "", alt: im ? im.alt : "", title: cap ? cap.querySelector("b").textContent : "", by: cap ? cap.querySelector("span").textContent : "" };
    });
    if (!lb) lbBuild();
    lbShow(Math.max(0, boxes.indexOf(box)));
    document.documentElement.classList.add("lb-open");
    if (lenis) lenis.stop();
    lb.classList.remove("closing");
    if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    lb.querySelector(".lb-close").focus({ preventScroll: true });
    lb._from = box;
  }
  function lbClose() {
    if (!lb || !lb.open) return;
    lb.classList.add("closing");
    setTimeout(function () {
      lb.classList.remove("closing");
      if (lb.close) lb.close(); else lb.removeAttribute("open");
      document.documentElement.classList.remove("lb-open");
      if (lenis) lenis.start();
      if (lb._from && document.contains(lb._from)) lb._from.focus({ preventScroll: true });
    }, reduceMotionLb ? 0 : 200);
  }
  var reduceMotionLb = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", function (e) {
    var box = e.target.closest && e.target.closest('#galGrid .gal-box[role="button"]');
    if (box && box.querySelector("img")) lbOpen(box);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches('#galGrid .gal-box[role="button"]')) { e.preventDefault(); lbOpen(e.target); }
  });

  /* ---------- twinkling stars ----------
     A few small stars over the static starfield, each with its own rhythm and delay,
     so they never blink together. Skipped when the visitor asks for reduced motion. */
  (function () {
    if (!document.body.hasAttribute("data-page") || document.querySelector(".twinkles")) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var box = document.createElement("div");
    box.className = "twinkles"; box.setAttribute("aria-hidden", "true");
    var n = Math.min(36, Math.max(12, Math.round(innerWidth * innerHeight / (innerWidth <= 600 ? 44000 : 34000))));
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    for (var i = 0; i < n; i++) {
      var d = rnd(2.4, 8), size = rnd(1, 2.4), el = document.createElement("i");
      el.style.cssText = "left:" + rnd(0, 100).toFixed(2) + "%;top:" + rnd(0, 100).toFixed(2) + "%;width:" + size.toFixed(1) + "px;height:" + size.toFixed(1) + "px;" +
        "--peak:" + rnd(0.45, 0.95).toFixed(2) + ";animation-duration:" + d.toFixed(2) + "s;animation-delay:-" + rnd(0, d).toFixed(2) + "s";
      box.appendChild(el);
    }
    document.body.appendChild(box);
  })();

  /* ---------- video pop-up: a gallery piece with a YouTube link plays right here, no leaving the site ---------- */
  function ytId(u) {
    var m = String(u || "").match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/i);
    return m ? m[1] : "";
  }
  var vbox = null;
  function vidClose() {
    if (!vbox || !vbox.open) return;
    vbox.close();
  }
  function vidOpen(id, title, href) {
    if (!vbox) {
      vbox = document.createElement("dialog");
      vbox.className = "vid-pop";
      vbox.setAttribute("aria-label", "Video");
      vbox.innerHTML = '<div class="vid-pop-in"><button type="button" class="vid-pop-x" aria-label="Close video">&times;</button>' +
        '<div class="vid-pop-frame"></div><a class="vid-pop-yt" target="_blank" rel="noopener">Open on YouTube</a></div>';
      document.body.appendChild(vbox);
      vbox.querySelector(".vid-pop-x").addEventListener("click", vidClose);
      vbox.addEventListener("click", function (e) { if (e.target === vbox) vidClose(); });
      vbox.addEventListener("close", function () {
        vbox.querySelector(".vid-pop-frame").innerHTML = "";      // stop the sound
        document.documentElement.classList.remove("vid-open");
        document.dispatchEvent(new CustomEvent("enigma:video", { detail: false }));
      });
    }
    vbox.querySelector(".vid-pop-frame").innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + esc(title || "Video") +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    vbox.querySelector(".vid-pop-yt").href = href;
    document.documentElement.classList.add("vid-open");
    document.dispatchEvent(new CustomEvent("enigma:video", { detail: true }));
    vbox.showModal();
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".gal-yt"); if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;   // let ctrl/cmd-click open YouTube in a tab
    var id = ytId(a.getAttribute("href")); if (!id) return;
    e.preventDefault();
    var fig = a.closest("figure"), t = fig && fig.querySelector("figcaption b");
    vidOpen(id, t ? t.textContent : "", a.getAttribute("href"));
  });

  /* ---------- background music ----------
     Browsers block sound until the visitor interacts with the page, so music starts on the
     first click or key press (or right away if the browser allows it). The choice and the
     play position are remembered across visits; within a visit, soft navigation keeps it playing. */
  var musicBtn = $("musicBtn");
  if (musicBtn) {
    var MKEY = "enigma-music", TKEY = "enigma-music-t";
    var NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>';
    var NOTE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/><path d="M3 3l18 18"/></svg>';
    var pref = function () { try { return localStorage.getItem(MKEY) || "on"; } catch (e) { return "on"; } };
    var setPref = function (v) { try { localStorage.setItem(MKEY, v); } catch (e) {} };
    var bgm = new Audio("/assets/bgm.mp3");
    bgm.loop = true; bgm.volume = 0.35; bgm.preload = "none";
    var showState = function () {
      var on = !bgm.paused;
      musicBtn.setAttribute("aria-pressed", String(on));
      musicBtn.setAttribute("aria-label", on ? "Mute background music" : "Play background music");
      musicBtn.innerHTML = on ? NOTE : NOTE_OFF;
    };
    var start = function () {
      try { var t = +sessionStorage.getItem(TKEY); if (t > 0 && !bgm.currentTime) bgm.currentTime = t % 60; } catch (e) {}
      var p = bgm.play();
      if (p && p.catch) p.catch(function () { showState(); });
    };
    bgm.addEventListener("play", showState);
    bgm.addEventListener("pause", showState);
    var firstTouch = function (e) {
      if (musicBtn.contains(e.target)) return;
      if (pref() === "on" && bgm.paused) start();
      document.removeEventListener("pointerdown", firstTouch, true);
      document.removeEventListener("keydown", firstTouch, true);
    };
    document.addEventListener("pointerdown", firstTouch, true);
    document.addEventListener("keydown", firstTouch, true);
    var vidPaused = false;   // music steps aside while a video pop-up plays, then comes back
    document.addEventListener("enigma:video", function (e) {
      if (e.detail) { if (!bgm.paused) { vidPaused = true; bgm.pause(); } }
      else if (vidPaused) { vidPaused = false; start(); }
    });
    musicBtn.addEventListener("click", function () {
      if (bgm.paused) { setPref("on"); start(); } else { setPref("off"); bgm.pause(); }
    });
    var saveTime = function () { try { if (!bgm.paused) sessionStorage.setItem(TKEY, String(bgm.currentTime)); } catch (e) {} };
    addEventListener("pagehide", saveTime);
    setInterval(saveTime, 1000);
    showState();
    // Try to play as soon as the page opens; if the browser blocks sound, the first click or key press starts it.
    if (pref() === "on") { bgm.preload = "auto"; start(); }
  }

  /* ---------- Contact Us button: native popover with email and X (works even before this script runs) ---------- */
  function fillContactPop() {
    var pop = $("contactPop"); if (!pop || !C || !C.contact) return;
    var c = C.contact, e = String(c.email || "").trim(), t = safeUrl(c.twitterUrl);
    var em = pop.querySelector('[data-c="email"]'), xx = pop.querySelector('[data-c="x"]');
    if (em) { em.hidden = !e; if (e) { em.href = "mailto:" + e; em.querySelector("small").textContent = e; } }
    if (xx) { xx.hidden = !t; if (t) { xx.href = t; xx.querySelector("small").textContent = c.twitterHandle || t.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, "@"); } }
  }
  document.addEventListener("click", function (ev) {
    var pop = $("contactPop"); if (!pop) return;
    if (ev.target.closest && ev.target.closest("#contactPop a")) { try { pop.hidePopover(); } catch (e) { pop.classList.remove("open"); } return; }
    // browsers without the popover attribute: toggle it by hand
    if (!("popover" in HTMLElement.prototype)) {
      if (ev.target.closest && ev.target.closest(".float-contact")) { pop.classList.toggle("open"); }
      else if (!ev.target.closest("#contactPop")) pop.classList.remove("open");
    }
  });

  /* ---------- mobile menu ---------- */
  var navBtn = $("navToggle");
  if (navBtn) navBtn.addEventListener("click", function () {
    var nav = navBtn.closest(".nav"), open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    navBtn.setAttribute("aria-expanded", String(open));
    navBtn.textContent = open ? "Close" : "Menu";
  });

  /* ---------- contact button: hides while scrolling down, returns on scroll up ----------
     On phones (the CSS limits this) the round contact button would sit on top of the content,
     so it starts hidden, stays hidden while the visitor scrolls down, and comes back
     as soon as they scroll up a little. */
  var fabY = window.scrollY, fabUp = 0, fabDown = 0;
  function watchFab(reset) {
    var root = document.documentElement, max = root.scrollHeight - innerHeight;
    var y = Math.min(Math.max(window.scrollY, 0), Math.max(max, 0));   // ignore the iPhone bounce past either end
    // a page too short to scroll keeps the button, or there would be no way to bring it back
    if (reset === true) { document.body.classList.toggle("fab-hide", max > 40); fabY = y; fabUp = fabDown = 0; return; }
    var d = y - fabY; fabY = y;
    // small moves either way are ignored so the button doesn't flicker
    if (d > 0) { fabUp = 0; fabDown += d; if (fabDown > 16) document.body.classList.add("fab-hide"); }
    else if (d < 0) { fabDown = 0; fabUp -= d; if (fabUp > 24 || y <= 0) document.body.classList.remove("fab-hide"); }
  }
  window.addEventListener("scroll", watchFab, { passive: true });
  watchFab(true);

  /* ---------- soft navigation ----------
     Internal links swap the page content in place instead of loading a new document,
     so the background music keeps playing without a break. The slide direction follows
     the nav order. Any failure falls back to a normal page load. */
  var ORDER = { "": 0, index: 0, team: 1, gallery: 2, "gallery-vtuber": 2.2, "gallery-illustrations": 2.5, "gallery-rig": 2.7, toggles: 3, prices: 4, contact: 5, queue: 6, tos: 7 };
  var pageKey = function (path) { var k = path.split("/").pop().replace(/\.html$/, ""); return Object.prototype.hasOwnProperty.call(ORDER, k) ? k : null; };
  var canTypes = !!(window.ViewTransition && "types" in ViewTransition.prototype);
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var navSeq = 0;
  /* pages are fetched as soon as a link is pointed at or touched, so the click itself starts the transition at once */
  var pageCache = {};
  function pageText(url) {
    var key = url.href.split("#")[0], hit = pageCache[key];
    if (hit && Date.now() - hit.t < 60000) return hit.p;
    var p = fetch(key, { credentials: "same-origin" }).then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.text(); });
    pageCache[key] = { p: p, t: Date.now() };
    p.catch(function () { delete pageCache[key]; });
    return p;
  }
  ["pointerover", "touchstart", "focusin"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target) return;
      var url = new URL(a.getAttribute("href"), location.href);
      if (url.origin !== location.origin || pageKey(url.pathname) === null || url.pathname === location.pathname) return;
      pageText(url).catch(function () {});
    }, { passive: true });
  });
  // wait (briefly) for the first pictures of the new page, so the slide never shows empty boxes
  function firstPicsReady() {
    var imgs = [].slice.call(document.querySelectorAll("main img")).filter(function (i) { var r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }).slice(0, 8);
    imgs.forEach(function (i) { i.loading = "eager"; });
    return Promise.race([Promise.all(imgs.map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })), new Promise(function (r) { setTimeout(r, 350); })]);
  }
  async function softGo(url, push) {
    var seq = ++navSeq, from = pageKey(location.pathname), to = pageKey(url.pathname);
    var html = await pageText(url);
    var doc = new DOMParser().parseFromString(html, "text/html");
    var newMain = doc.querySelector("main"), newNav = doc.getElementById("navLinks");
    if (!newMain || !newNav) throw new Error("not a site page");
    if (seq !== navSeq) return;                         // a newer click won
    var swap = function () {
      document.querySelector("main").replaceWith(document.importNode(newMain, true));
      document.title = doc.title;
      [['meta[name="description"]', "content"], ['link[rel="canonical"]', "href"]].forEach(function (q) {
        var a = document.querySelector(q[0]), b = doc.querySelector(q[0]);
        if (a && b) a.setAttribute(q[1], b.getAttribute(q[1]));
      });
      document.body.dataset.page = doc.body.dataset.page || "";
      homeScrollMode();
      if (doc.body.dataset.gal) document.body.dataset.gal = doc.body.dataset.gal; else delete document.body.dataset.gal;
      $("navLinks").innerHTML = newNav.innerHTML;
      var nav = document.querySelector(".nav");
      if (nav && nav.classList.contains("open")) { nav.classList.remove("open"); var nb = $("navToggle"); if (nb) { nb.setAttribute("aria-expanded", "false"); nb.textContent = "Menu"; } }
      if (push) { try { history.pushState({ soft: 1 }, "", url.pathname + url.search + url.hash); } catch (e) {} }
      homeScrollMode();   // new history entries copy the mode, so set it again for this page
      st = { gal: document.body.dataset.gal || "v", svc: "ill", art: "a", tier: 1, add: {}, faq: 0 }; es = null;
      if (C) renderAll();
      var target = url.hash && document.getElementById(url.hash.slice(1));
      if (target && !/^#artist-/.test(url.hash)) { if (!lenisJump(target)) target.scrollIntoView(); } else if (!lenisJump(0)) window.scrollTo(0, 0);
      watchFab(true);
      var h = document.querySelector("main h1");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    };
    var dir = from !== null && to !== null && ORDER[to] !== ORDER[from] ? (ORDER[to] > ORDER[from] ? "forward" : "back") : null;
    if (document.startViewTransition && canTypes && dir && !reduceMotion) {
      var rootEl = document.documentElement; rootEl.classList.add("vt-busy");
      var vtx = document.startViewTransition({ update: function () { swap(); return firstPicsReady(); }, types: [dir] });
      vtx.finished.finally(function () { rootEl.classList.remove("vt-busy"); if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
    }
    else swap();
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    var url = new URL(a.getAttribute("href"), location.href);
    if (url.origin !== location.origin || pageKey(url.pathname) === null) return;   // other sites, admin, files
    if (url.pathname === location.pathname && url.hash) return;                    // same page: let the browser jump to the section
    e.preventDefault();
    softGo(url, true).catch(function (err) { console.warn(err); location.href = url.href; });
  });
  addEventListener("popstate", function () {
    softGo(new URL(location.href), false).catch(function () { location.reload(); });
  });

  /* home: the scroll cue fades once the visitor scrolls; a click glides to Our team */
  function syncCue() { document.body.classList.toggle("cue-off", window.scrollY > 40); }
  // decorative loops (twinkles, sheen) pause while the page scrolls, so every frame goes to the scroll
  var scrollIdle = 0;
  window.addEventListener("scroll", function () {
    var r = document.documentElement;
    if (!r.classList.contains("is-scrolling")) r.classList.add("is-scrolling");
    clearTimeout(scrollIdle); scrollIdle = setTimeout(function () { r.classList.remove("is-scrolling"); }, 180);
  }, { passive: true });
  window.addEventListener("scroll", syncCue, { passive: true });
  syncCue();
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest(".scroll-cue"); if (!c) return;
    var t = document.getElementById("team"); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (lenis) lenis.scrollTo(t, { offset: -16 }); else t.scrollIntoView({ behavior: "smooth" });
  }, true);

  /* ---------- smooth scroll: Lenis (self-hosted), mouse and trackpad only; touch keeps the native scroll ---------- */
  var lenis = null;
  (function () {
    var mq = window.matchMedia;
    if (!mq || !mq("(hover:hover) and (pointer:fine)").matches || mq("(prefers-reduced-motion: reduce)").matches) return;
    var s = document.createElement("script"); s.src = "/js/vendor/lenis.min.js";
    s.onload = function () {
      if (!window.Lenis) return;
      lenis = new window.Lenis({ autoRaf: false, lerp: .1, wheelMultiplier: 1, allowNestedScroll: true });
      lenis.on("scroll", function () { if (window.ScrollTrigger) window.ScrollTrigger.update(); });
      // one frame loop for everything: Lenis runs on its own rAF until GSAP arrives, then on GSAP's ticker
      var onGsap = false;
      (function raf(t) { if (onGsap) return; lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
      window.EnigmaLenisToGsap = function (gsap) {
        if (onGsap || !gsap) return; onGsap = true;
        gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
      };
      if (window.gsap) window.EnigmaLenisToGsap(window.gsap);
      if (document.documentElement.classList.contains("lb-open")) lenis.stop();
    };
    document.head.appendChild(s);
  })();
  /* home, laptops and up: two stops only. A little scroll down glides "Meet our artists" all the way up over the hero;
     a little scroll up glides back to the hero. No half-way positions. */
  (function () {
    var busy = false, quietUntil = 0;
    function stops() {
      if (document.body.dataset.page !== "home" || !lenis || innerWidth < 901) return null;
      var t = document.getElementById("team"); if (!t) return null;
      var max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      return { top: 0, team: Math.min(t.offsetTop, max) };
    }
    function go(dir) {
      var st = stops(); if (!st) return false;
      var y = window.scrollY;
      var target = dir > 0 ? (y < st.team - 2 ? st.team : null) : (y > 2 && y <= st.team + 2 ? 0 : null);
      if (target === null) return false;
      busy = true;
      lenis.scrollTo(target, { duration: 1.05, easing: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, lock: true, force: true,
        onComplete: function () { busy = false; quietUntil = performance.now() + 450; } });
      return true;
    }
    document.addEventListener("wheel", function (e) {
      if (!stops() || e.ctrlKey) return;
      if (busy || performance.now() < quietUntil) { e.preventDefault(); e.stopPropagation(); return; }   // swallow trackpad inertia
      if (Math.abs(e.deltaY) < 2) return;
      if (go(e.deltaY > 0 ? 1 : -1)) { e.preventDefault(); e.stopPropagation(); }
    }, { capture: true, passive: false });
    document.addEventListener("keydown", function (e) {
      if (!stops() || e.altKey || e.ctrlKey || e.metaKey) return;
      var tag = (e.target.tagName || "").toLowerCase(); if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) return;
      var dir = { ArrowDown: 1, PageDown: 1, " ": e.shiftKey ? -1 : 1, End: 1, ArrowUp: -1, PageUp: -1, Home: -1 }[e.key];
      if (!dir) return;
      if (busy) { e.preventDefault(); return; }
      if (go(dir)) e.preventDefault();
    });
  })();
  /* home always opens on the hero: a refresh does not restore the old scroll position there */
  function homeScrollMode() {
    if (!("scrollRestoration" in history)) return;
    history.scrollRestoration = document.body.dataset.page === "home" ? "manual" : "auto";
  }
  homeScrollMode();
  if (document.body.dataset.page === "home") { window.scrollTo(0, 0); addEventListener("load", function () { if (document.body.dataset.page === "home" && !location.hash) { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); } }); }
  function lenisJump(target) {     // instant jump that also resets Lenis' own target (no glide back to the old spot)
    if (!lenis) return false;
    lenis.scrollTo(target, { immediate: true, force: true });
    return true;
  }

  function renderAll() {
    applyPick();
    renderStatus(); renderTeam(); renderGallery(); renderBuilder(); renderMenu(); watchPriceJump(); renderQueue(); renderToggles(); renderPriceNotes(); renderTos(); renderFaq(); renderContact(); renderEstimate(); placeEstCard();
    window.__enigmaRendered = true;
    if (window.EnigmaFX && window.EnigmaFX.scrollFx) window.EnigmaFX.scrollFx();   // GSAP scroll motion (fx.js)
    if (window.scrollY === 0) watchFab(true);   // page height may have changed now the content is in
  }

  $("year").textContent = new Date().getFullYear();
  paintThemeBtn();
  window.EnigmaStore.load()
    .then(function (data) { C = data; })
    .catch(function (err) { console.warn(err); C = window.EnigmaStore.defaults(); })
    .then(renderAll);
})();
