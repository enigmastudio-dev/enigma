/* Loads and saves site content.
   With Supabase configured: one row (id = 'main') in table site_content.
   Without it: demo mode, stored in this browser's localStorage. */
(function () {
  var cfg = window.ENIGMA_CONFIG || {};
  var DEF = window.ENIGMA_DEFAULT;
  var LS_KEY = "enigma-content-demo";
  var client = null;
  if (cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase && window.supabase.createClient) {
    client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  // Saved data wins; keys that only exist in the defaults are filled in,
  // so new fields added to the site later still get a value.
  function merge(def, data) {
    if (Array.isArray(def)) return Array.isArray(data) ? clone(data) : clone(def);
    if (!isObj(def)) return data === undefined ? def : data;
    var out = {};
    Object.keys(def).forEach(function (k) { out[k] = merge(def[k], isObj(data) ? data[k] : undefined); });
    if (isObj(data)) Object.keys(data).forEach(function (k) { if (!(k in out)) out[k] = clone(data[k]); });
    return out;
  }

  // Saved copies older than DEF.contentVersion lose the keys in DEF.resetOnUpgrade,
  // so a new price list or ToS shipped in the code replaces the old saved one.
  function upgrade(data) {
    var out = merge(DEF, data), saved = +(data && data.contentVersion) || 1, plan = DEF.resetOnUpgrade || {};
    if (Array.isArray(plan)) plan = { 2: plan };
    Object.keys(plan).forEach(function (v) {
      if (saved >= +v) return;                          // this version was already applied and saved
      plan[v].forEach(function (entry) {
        // "path?text" resets the key only while its saved value still contains that text
        var parts = entry.split("?"), keys = parts[0].split("."), o = out, d = DEF;
        for (var i = 0; i < keys.length - 1; i++) { o = o[keys[i]]; d = d[keys[i]]; }
        var k = keys[keys.length - 1];
        if (parts[1] && JSON.stringify(o[k] || "").toLowerCase().indexOf(parts[1].toLowerCase()) < 0) return;
        o[k] = clone(d[k]);
      });
    });
    // DEF.addOnUpgrade: items appended to a saved list once, skipping any whose img is already there
    var adds = DEF.addOnUpgrade || {};
    Object.keys(adds).forEach(function (v) {
      if (saved >= +v) return;
      Object.keys(adds[v]).forEach(function (path) {
        var keys = path.split("."), o = out;
        for (var i = 0; i < keys.length - 1; i++) o = o[keys[i]] = o[keys[i]] || {};
        var k = keys[keys.length - 1], list = Array.isArray(o[k]) ? o[k] : (o[k] = []);
        adds[v][path].forEach(function (item) {
          if (!list.some(function (x) { return x && x.img === item.img; })) list.push(clone(item));
        });
      });
    });
    // DEF.editOnUpgrade: change fields of saved list items, found by img, while the old title is still there
    var edits = DEF.editOnUpgrade || {};
    Object.keys(edits).forEach(function (v) {
      if (saved >= +v) return;
      Object.keys(edits[v]).forEach(function (path) {
        var o = out; path.split(".").forEach(function (k) { o = o && o[k]; });
        if (!Array.isArray(o)) return;
        edits[v][path].forEach(function (e) {
          o.forEach(function (x) {
            if (x && x.img === e.img && String(x.title || "").indexOf(e.when) >= 0) Object.keys(e.set).forEach(function (k) { x[k] = e.set[k]; });
          });
        });
      });
    });
    // DEF.frontOnUpgrade: move saved list items (found by img) to the front, in the given order
    var fronts = DEF.frontOnUpgrade || {};
    Object.keys(fronts).forEach(function (v) {
      if (saved >= +v) return;
      Object.keys(fronts[v]).forEach(function (path) {
        var keys = path.split("."), o = out;
        for (var i = 0; i < keys.length - 1; i++) o = o && o[keys[i]];
        var k = keys[keys.length - 1]; if (!o || !Array.isArray(o[k])) return;
        var list = o[k], head = [];
        fronts[v][path].forEach(function (img) { var j = list.findIndex(function (x) { return x && x.img === img; }); if (j >= 0) head.push(list.splice(j, 1)[0]); });
        o[k] = head.concat(list);
      });
    });
    // DEF.swapOnUpgrade: two saved list items (found by img) trade places
    var swaps = DEF.swapOnUpgrade || {};
    Object.keys(swaps).forEach(function (v) {
      if (saved >= +v) return;
      Object.keys(swaps[v]).forEach(function (path) {
        var o = out; path.split(".").forEach(function (k) { o = o && o[k]; });
        if (!Array.isArray(o)) return;
        swaps[v][path].forEach(function (pair) {
          var at = function (img) { return o.findIndex(function (x) { return x && x.img === img; }); };
          var i = at(pair[0]), j = at(pair[1]);
          if (i >= 0 && j >= 0) { var t = o[i]; o[i] = o[j]; o[j] = t; }
        });
      });
    });
    // DEF.removeOnUpgrade: drop saved list items (found by img)
    var removes = DEF.removeOnUpgrade || {};
    Object.keys(removes).forEach(function (v) {
      if (saved >= +v) return;
      Object.keys(removes[v]).forEach(function (path) {
        var keys = path.split("."), o = out;
        for (var i = 0; i < keys.length - 1; i++) o = o && o[keys[i]];
        var k = keys[keys.length - 1]; if (!o || !Array.isArray(o[k])) return;
        o[k] = o[k].filter(function (x) { return !(x && removes[v][path].indexOf(x.img) >= 0); });
      });
    });
    out.contentVersion = DEF.contentVersion;
    return out;
  }

  async function load() {
    if (client) {
      var res = await client.from("site_content").select("data, updated_at").eq("id", "main").maybeSingle();
      if (res.error) { console.warn("Supabase load failed, showing defaults:", res.error.message); return clone(DEF); }
      return res.data && res.data.data ? upgrade(res.data.data) : clone(DEF);
    }
    try {
      var s = localStorage.getItem(LS_KEY);
      if (s) return upgrade(JSON.parse(s));
    } catch (e) {}
    return clone(DEF);
  }

  async function save(content) {
    if (client) {
      var res = await client.from("site_content").upsert({ id: "main", data: content, updated_at: new Date().toISOString() });
      if (res.error) throw res.error;
      return "supabase";
    }
    localStorage.setItem(LS_KEY, JSON.stringify(content));
    return "demo";
  }

  /* ---------- commission requests (from the public form) ---------- */
  var RQ_KEY = "enigma-requests-demo";
  function demoRequests() { try { return JSON.parse(localStorage.getItem(RQ_KEY) || "[]"); } catch (e) { return []; } }
  function demoWrite(list) { localStorage.setItem(RQ_KEY, JSON.stringify(list)); }

  async function submitRequest(r) {
    if (client) {
      var res = await client.from("requests").insert(r);   // no .select(): visitors may insert but not read
      if (res.error) throw res.error;
      return;
    }
    var list = demoRequests();
    list.unshift(Object.assign({ id: String(Date.now()), created_at: new Date().toISOString(), status: "new" }, r));
    demoWrite(list);
  }
  async function listRequests() {
    if (client) {
      var res = await client.from("requests").select("*").order("created_at", { ascending: false }).limit(200);
      if (res.error) throw res.error;
      return res.data || [];
    }
    return demoRequests();
  }
  async function updateRequest(id, patch) {
    if (client) { var res = await client.from("requests").update(patch).eq("id", id); if (res.error) throw res.error; return; }
    demoWrite(demoRequests().map(function (r) { return String(r.id) === String(id) ? Object.assign(r, patch) : r; }));
  }
  async function deleteRequest(id) {
    if (client) { var res = await client.from("requests").delete().eq("id", id); if (res.error) throw res.error; return; }
    demoWrite(demoRequests().filter(function (r) { return String(r.id) !== String(id); }));
  }

  window.EnigmaStore = {
    client: client,
    mode: client ? "supabase" : "demo",
    load: load,
    save: save,
    submitRequest: submitRequest,
    listRequests: listRequests,
    updateRequest: updateRequest,
    deleteRequest: deleteRequest,
    defaults: function () { return clone(DEF); },
    merge: function (data) { return merge(DEF, data); }
  };
})();
