/* Enigma Studio — visual effects on PixiJS (self-hosted /js/vendor/pixi.min.js, loaded on demand).
   1. Living starfield (desktop: mouse/trackpad only): drifting stars in three depths that twinkle,
      lean with the cursor and the scroll, brighten near the pointer, and an occasional shooting star.
      Phones keep the light CSS twinkles.
   2. Cinematic lightbox: artwork dissolves in and between pictures through a soft violet ripple.
   Nothing runs when the visitor asks for reduced motion; if PixiJS cannot load, the site stays as it was. */
(function () {
  "use strict";
  var mq = window.matchMedia ? function (q) { return matchMedia(q).matches; } : function () { return false; };
  if (mq("(prefers-reduced-motion: reduce)")) return;

  var pixiLoad = null;
  function loadPixi() {
    if (window.PIXI) return Promise.resolve(window.PIXI);
    if (pixiLoad) return pixiLoad;
    pixiLoad = new Promise(function (ok, bad) {
      var s = document.createElement("script");
      s.src = "/js/vendor/pixi.min.js"; s.async = true;
      s.onload = function () { window.PIXI ? ok(window.PIXI) : bad(new Error("no PIXI")); };
      s.onerror = bad;
      document.head.appendChild(s);
    });
    pixiLoad.catch(function () { pixiLoad = null; });
    return pixiLoad;
  }
  function light() { return document.documentElement.getAttribute("data-theme") === "light"; }
  function softDot(size, inner) {             // white radial dot as a canvas, used as a texture
    var c = document.createElement("canvas"); c.width = c.height = size;
    var g = c.getContext("2d"), r = size / 2, grd = g.createRadialGradient(r, r, 0, r, r, r);
    grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(inner, "rgba(255,255,255,.55)"); grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, size, size);
    return c;
  }

  /* ---------- 1. starfield ---------- */
  function starfield(PIXI) {
    var app = new PIXI.Application();
    return app.init({ backgroundAlpha: 0, antialias: false, resizeTo: window, autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2), powerPreference: "low-power" }).then(function () {
      var cv = app.canvas;
      cv.className = "fx-stars"; cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv);
      document.documentElement.classList.add("fx-stars-on");

      var dotTex = PIXI.Texture.from(softDot(32, 0.18));
      var layer = new PIXI.Container(); app.stage.addChild(layer);
      var W = innerWidth, H = innerHeight;
      var n = Math.round(Math.min(220, Math.max(80, W * H / 9000)));
      var stars = [];
      for (var i = 0; i < n; i++) {
        var depth = Math.random() < .55 ? .35 : Math.random() < .7 ? .65 : 1;   // far, mid, near
        var s = new PIXI.Sprite(dotTex); s.anchor.set(.5);
        var size = (1.4 + Math.random() * 1.9) * (.6 + depth * .7);
        s.width = s.height = size * 3.2;
        stars.push({ s: s, b: s.scale.x, hue: Math.random() < .3, x: Math.random() * W, y: Math.random() * H, d: depth, a: .55 + Math.random() * .45,
          tw: .6 + Math.random() * 1.8, ph: Math.random() * 6.28, ox: 0, oy: 0, vx: (Math.random() - .5) * .04 * depth, vy: -(.02 + Math.random() * .05) * depth });
        layer.addChild(s);
      }
      // shooting stars
      var streakC = document.createElement("canvas"); streakC.width = 256; streakC.height = 6;
      var sg = streakC.getContext("2d"), lg = sg.createLinearGradient(0, 0, 256, 0);
      lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(.85, "rgba(220,210,255,.85)"); lg.addColorStop(1, "rgba(255,255,255,1)");
      sg.fillStyle = lg; sg.fillRect(0, 2, 256, 2);
      var streakTex = PIXI.Texture.from(streakC), streaks = [], nextShot = performance.now() + 4000 + Math.random() * 6000;
      function shoot() {
        var sp = new PIXI.Sprite(streakTex); sp.anchor.set(1, .5);
        var ang = (18 + Math.random() * 22) * Math.PI / 180, len = 160 + Math.random() * 160;
        sp.width = len; sp.rotation = ang; sp.alpha = 0;
        var x = Math.random() * W * .7, y = Math.random() * H * .35;
        sp.x = x; sp.y = y; app.stage.addChild(sp);
        streaks.push({ sp: sp, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14, t: 0, life: 900 + Math.random() * 500 });
      }

      var mx = W / 2, my = H / 2, tx = 0, ty = 0, px = -999, py = -999;
      addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; px = e.clientX; py = e.clientY; }, { passive: true });
      document.addEventListener("pointerleave", function () { px = py = -999; });
      addEventListener("resize", function () { W = innerWidth; H = innerHeight; });
      function paint() { var L = light(), t = L ? 0x6E55F0 : 0xFFFFFF; stars.forEach(function (o) { o.s.tint = L ? t : (o.hue ? 0xC8BCFF : t); }); streaks.forEach(function (o) { o.sp.tint = t; }); }
      paint();
      new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      document.addEventListener("visibilitychange", function () { document.hidden ? app.ticker.stop() : app.ticker.start(); });

      var time = 0;
      app.ticker.add(function (tk) {
        var dt = Math.min(tk.deltaMS, 50); time += dt / 1000;
        // the whole field leans gently toward the cursor; each depth moves its own amount
        tx += ((mx / W - .5) * 2 - tx) * .04; ty += ((my / H - .5) * 2 - ty) * .04;
        var sy = window.scrollY || 0, lightMode = light(), base = lightMode ? .55 : 1;
        for (var i = 0; i < stars.length; i++) {
          var o = stars[i];
          o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.y < -10) { o.y = H + 10; o.x = Math.random() * W; } else if (o.y > H + 10) o.y = -10;
          if (o.x < -10) o.x = W + 10; else if (o.x > W + 10) o.x = -10;
          var X = o.x - tx * 18 * o.d, Y = ((o.y - sy * .06 * o.d) % (H + 20) + H + 20) % (H + 20) - 10 - ty * 12 * o.d;
          // near the pointer: stars brighten and drift aside a little, then settle back
          var dx = X - px, dy = Y - py, dist = Math.sqrt(dx * dx + dy * dy), near = dist < 140 ? 1 - dist / 140 : 0;
          o.ox += ((near ? dx / (dist || 1) * 14 * near * o.d : 0) - o.ox) * .08;
          o.oy += ((near ? dy / (dist || 1) * 14 * near * o.d : 0) - o.oy) * .08;
          o.s.x = X + o.ox; o.s.y = Y + o.oy;
          var tw = .55 + .45 * Math.sin(time * o.tw + o.ph);
          o.s.alpha = Math.min(1, (o.a * (.35 + .65 * tw) + near * .8) * base);
          o.s.scale.set(o.b * (1 + near * .6));
        }
        var now = performance.now();
        if (now > nextShot) { shoot(); nextShot = now + 7000 + Math.random() * 9000; }
        for (var j = streaks.length - 1; j >= 0; j--) {
          var st = streaks[j]; st.t += dt;
          st.sp.x += st.vx * dt / 16; st.sp.y += st.vy * dt / 16;
          var p = st.t / st.life; st.sp.alpha = (p < .2 ? p / .2 : 1 - (p - .2) / .8) * (lightMode ? .5 : .9);
          if (p >= 1) { st.sp.destroy(); streaks.splice(j, 1); }
        }
      });
      paint();
    });
  }
  if (document.body.hasAttribute("data-page") && mq("(hover: hover) and (pointer: fine)")) {
    var go = function () { loadPixi().then(starfield).catch(function () {}); };
    if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200);
  }

  /* ---------- 2. cinematic lightbox ---------- */
  var lbApp = null, lbReady = null, lbBusy = false;
  function lbStage() {
    if (lbReady) return lbReady;
    lbReady = loadPixi().then(function (PIXI) {
      var app = new PIXI.Application();
      return app.init({ backgroundAlpha: 0, resizeTo: window, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, 2) }).then(function () {
        app.canvas.className = "fx-lb"; app.canvas.setAttribute("aria-hidden", "true");
        app.ticker.stop();
        // soft cloudy noise for the ripple
        var c = document.createElement("canvas"); c.width = c.height = 256;
        var g = c.getContext("2d"); g.fillStyle = "rgb(128,128,128)"; g.fillRect(0, 0, 256, 256);
        for (var i = 0; i < 70; i++) {
          var x = Math.random() * 256, y = Math.random() * 256, r = 18 + Math.random() * 60, v = Math.round(Math.random() * 255);
          var grd = g.createRadialGradient(x, y, 0, x, y, r);
          grd.addColorStop(0, "rgba(" + v + "," + (255 - v) + "," + v + ",.55)"); grd.addColorStop(1, "rgba(128,128,128,0)");
          g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
        }
        var noiseTex = PIXI.Texture.from(c);
        noiseTex.source.addressMode = "repeat";
        var noise = new PIXI.Sprite(noiseTex); noise.width = noise.height = 900;
        var disp = new PIXI.DisplacementFilter({ sprite: noise, scale: 0 });
        var wrap = new PIXI.Container(); wrap.filters = [disp];
        var glow = new PIXI.Sprite(PIXI.Texture.from(softDot(128, .25))); glow.anchor.set(.5); glow.tint = 0x8B78FF; glow.alpha = 0;
        app.stage.addChild(noise, wrap, glow);
        lbApp = { PIXI: PIXI, app: app, wrap: wrap, disp: disp, noise: noise, glow: glow };
        return lbApp;
      });
    });
    lbReady.catch(function () { lbReady = null; });
    return lbReady;
  }
  function fitSprite(sp, r) { sp.x = r.left; sp.y = r.top; sp.width = r.width; sp.height = r.height; }

  /* Called by site.js before it shows a picture. Returns true if it takes care of the reveal. */
  function lbSwap(dialog, img, fromSrc, toSrc, dir) {
    if (!lbApp) { lbStage(); return false; }                 // first time: load quietly, plain fade this once
    if (lbBusy) return false;
    var L = lbApp, PIXI = L.PIXI, app = L.app;
    if (app.canvas.parentNode !== dialog) dialog.appendChild(app.canvas);
    var fromRect = fromSrc ? img.getBoundingClientRect() : null;
    lbBusy = true;
    img.style.opacity = "0";
    var done = function () { img.style.opacity = ""; lbBusy = false; L.wrap.removeChildren().forEach(function (c) { c.destroy(); }); app.ticker.stop(); app.render(); };
    var ready = new Promise(function (ok) { if (img.complete && img.naturalWidth && img.src.indexOf(toSrc) >= 0) ok(); else { img.addEventListener("load", ok, { once: true }); img.addEventListener("error", ok, { once: true }); } });
    var loads = [PIXI.Assets.load(toSrc)].concat(fromSrc ? [PIXI.Assets.load(fromSrc)] : []);
    Promise.all([ready].concat(loads)).then(function (tex) {
      var toRect = img.getBoundingClientRect();
      if (!toRect.width) { done(); return; }
      var next = new PIXI.Sprite(tex[1]); fitSprite(next, toRect); next.alpha = 0;
      var prev = null;
      if (fromSrc && fromRect && fromRect.width) { prev = new PIXI.Sprite(tex[2]); fitSprite(prev, fromRect); L.wrap.addChild(prev); }
      L.wrap.addChild(next);
      L.glow.x = toRect.left + toRect.width / 2; L.glow.y = toRect.top + toRect.height / 2;
      L.glow.width = toRect.width * 1.6; L.glow.height = toRect.height * 1.3;
      var t0 = performance.now(), dur = prev ? 820 : 900, shift = (dir || 1) * 40;
      var tick = function () {
        var p = Math.min(1, (performance.now() - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var wave = Math.sin(Math.PI * p);
        L.disp.scale.x = wave * 70; L.disp.scale.y = wave * 46;
        L.noise.x = -p * 260 * (dir || 1); L.noise.y = -p * 120;
        next.alpha = Math.min(1, e * 1.15);
        var k = 1.035 - .035 * e; next.width = toRect.width * k; next.height = toRect.height * k;
        next.x = toRect.left - (next.width - toRect.width) / 2 + (prev ? shift * (1 - e) : 0); next.y = toRect.top - (next.height - toRect.height) / 2;
        if (prev) { prev.alpha = 1 - e; prev.x = fromRect.left - shift * e; }
        L.glow.alpha = wave * .28;
        if (p >= 1) { app.ticker.remove(tick); done(); }
      };
      app.ticker.add(tick); app.ticker.start();
    }).catch(done);
    return true;
  }
  function lbWarm() { var d = document.querySelector("dialog.lightbox"); if (d) lbStage(); }

  ["pointerover", "touchstart", "focusin"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (!lbReady && e.target.closest && e.target.closest("#galGrid .gal-box")) lbStage(); }, { passive: true });
  });
  window.EnigmaFX = { lbSwap: lbSwap, lbWarm: lbWarm, loadPixi: loadPixi };
})();
