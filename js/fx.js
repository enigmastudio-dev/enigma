/* Enigma Studio — visual effects on PixiJS (self-hosted /js/vendor/pixi.min.js, loaded on demand).
   Cinematic lightbox: artwork dissolves in and between pictures through a soft violet ripple.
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

  /* ---------- cinematic lightbox ---------- */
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
  /* ---------- scroll motion: GSAP + ScrollTrigger (self-hosted, loaded at idle) ----------
     Home hero drifts in depth as you scroll (art slower than text, nothing fades); cards and pictures rise
     into place the first time they come into view. Re-run by site.js after every page render. */
  var gsLoad = null, gsCtx = null, gsMain = null;
  function loadGsap() {
    if (window.gsap && window.ScrollTrigger) return Promise.resolve();
    if (gsLoad) return gsLoad;
    var add = function (src) { return new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); };
    gsLoad = add("/js/vendor/gsap.min.js").then(function () { return add("/js/vendor/ScrollTrigger.min.js"); });
    gsLoad.catch(function () { gsLoad = null; });
    return gsLoad;
  }
  function scrollFx() {
    var main = document.querySelector("main");
    if (!main || gsMain === main) { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); return; }
    loadGsap().then(function () {
      if (document.querySelector("main") !== main) return;
      var gsap = window.gsap, ST = window.ScrollTrigger; gsap.registerPlugin(ST);
      ST.config({ ignoreMobileResize: true });
      if (window.EnigmaLenisToGsap) window.EnigmaLenisToGsap(gsap);
      if (gsCtx) gsCtx.revert();
      gsMain = main;
      gsCtx = gsap.context(function () {
        var mm = gsap.matchMedia();
        /* home hero: the 16:9 art drifts a little slower than the page */
        if (main.querySelector(".hero-art.is-wide")) {
          // the hero stays (css sticky); as Our team rises over it, the art and title sink back a little
          if (main.querySelector("#team")) {
            gsap.to([".hero-art.is-wide", ".hero:has(.hero-art.is-wide) .hero-copy"], { scale: .97, opacity: .45, ease: "none", transformOrigin: "50% 40%",
              scrollTrigger: { trigger: "#team", start: "top bottom", end: "top top", scrub: .5 } });
          }
        }
        /* things that rise into place the first time they are seen */
        var groups = [
          ["#team .h2", .12], ["#teamGrid .member", .1], ["#galGrid figure", .07], ["#galPick .pick-card", .12],
          ["#tosGrid .tos-card", .06], ["#priceNotes .tos-card", .06], ["#faqList .faq-item", .05], ["#queueBoard > *, .board > *", .06]
        ];
        groups.forEach(function (g) {
          var els = gsap.utils.toArray(g[0], main).filter(function (el) { return el.getBoundingClientRect().top > innerHeight * .92; });   // what is already on screen stays put
          if (!els.length) return;
          els.forEach(function (el) { el.classList.add("gs-rise"); });
          gsap.set(els, { autoAlpha: 0, y: 48 });
          ST.batch(els, { start: "top 92%", once: true, onEnter: function (b) {
            gsap.to(b, { autoAlpha: 1, y: 0, duration: .85, ease: "power3.out", stagger: g[1], overwrite: true, clearProps: "transform,opacity,visibility",
              onComplete: function () { b.forEach(function (el) { el.classList.remove("gs-rise"); }); } });
          } });
        });
      }, main);
      setTimeout(function () { ST.refresh(); }, 600);
      // safety net: anything still waiting to rise but already on screen (scroll restored, fast jumps) is shown
      var reveal = function () {
        gsap.utils.toArray(".gs-rise", main).forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < innerHeight && r.bottom > 0 && getComputedStyle(el).visibility === "hidden")
            gsap.to(el, { autoAlpha: 1, y: 0, duration: .7, ease: "power3.out", overwrite: true, clearProps: "transform,opacity,visibility", onComplete: function () { el.classList.remove("gs-rise"); } });
        });
      };
      setTimeout(reveal, 900); window.addEventListener("load", function () { setTimeout(reveal, 300); }, { once: true });
      window.addEventListener("scroll", function () { clearTimeout(reveal.t); reveal.t = setTimeout(reveal, 250); }, { passive: true });
      window.addEventListener("load", function () { ST.refresh(); }, { once: true });
    }).catch(function () {});
  }

  window.EnigmaFX = { lbSwap: lbSwap, lbWarm: lbWarm, loadPixi: loadPixi, scrollFx: scrollFx };
  if (window.__enigmaRendered) scrollFx();   // site.js rendered before this file loaded
})();
