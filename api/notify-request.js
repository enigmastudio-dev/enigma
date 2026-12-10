// Vercel Function: POST /api/notify-request
// Emails each new commission request to the studio inbox through Resend.
// The request itself is already saved in Supabase by the browser; this only notifies.
//
// Environment variables (set on Vercel):
//   RESEND_API_KEY  added by the Resend integration from the Vercel Marketplace (required)
//   NOTIFY_TO       inbox that receives the requests (default enigmvstudio@gmail.com)
//   NOTIFY_FROM     sender, on a domain verified in Resend (default request@enigmvstudio.com)

const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_TO = "enigmvstudio@gmail.com";
const DEFAULT_FROM = "Enigma Studio <request@enigmvstudio.com>";
const FALLBACK_FROM = "Enigma Studio <onboarding@resend.dev>"; // works before the domain is verified, only to the Resend account owner

// small per-instance limit so the form cannot be used to flood the inbox
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 5;
}

const clip = (v, n) => String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, n);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isEmail = (s) => /^[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+$/.test(s);

async function send(key, payload) {
  const r = await fetch(RESEND_URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  let data = null;
  try { data = await r.json(); } catch (e) { /* empty body */ }
  return { ok: r.ok, status: r.status, data };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.statusCode = 405; res.setHeader("Allow", "POST"); return res.end(); }

  const key = process.env.RESEND_API_KEY;
  if (!key) { res.statusCode = 503; return res.end(JSON.stringify({ ok: false, reason: "email not set up" })); }

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) { res.statusCode = 429; return res.end(JSON.stringify({ ok: false })); }

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== "object" || b.website) { res.statusCode = 400; return res.end(JSON.stringify({ ok: false })); }

  const f = {
    name: clip(b.name, 120),
    contact: clip(b.contact, 200),
    artist: clip(b.artistName || b.artist, 60),
    estimate: clip(b.estimate, 500),
    references: clip(b.references, 500),
    notes: clip(b.notes, 4000)
  };
  if (!f.name || !f.contact) { res.statusCode = 400; return res.end(JSON.stringify({ ok: false })); }

  const summary = f.estimate.split(" | ")[1] || f.estimate.split(" | ")[0] || "No estimate";
  const rows = [
    ["Name", f.name],
    ["Contact", f.contact],
    ["Preferred artist", f.artist || "-"],
    ["Estimate", f.estimate || "-"],
    ["Reference", f.references || "-"],
    ["Brief", f.notes || "-"]
  ];
  const text = "New commission request from enigmvstudio.com\n\n" +
    rows.map(([k, v]) => k + ": " + v).join("\n\n") +
    "\n\nAll requests are also listed in /enigma-artist.";
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#16151c;max-width:620px">' +
    '<p style="margin:0 0 4px;font-size:12px;letter-spacing:2px;color:#6E55F0;font-weight:bold">NEW COMMISSION REQUEST</p>' +
    '<h2 style="margin:0 0 16px;font-size:22px">' + esc(f.name) + " · " + esc(summary) + "</h2>" +
    '<table style="border-collapse:collapse;width:100%">' +
    rows.map(([k, v]) =>
      '<tr><td style="padding:8px 12px 8px 0;vertical-align:top;color:#6b6878;white-space:nowrap">' + esc(k) + "</td>" +
      '<td style="padding:8px 0;border-bottom:1px solid #eee;white-space:pre-wrap">' +
      (k === "Reference" && /^https?:\/\//i.test(v) ? '<a href="' + esc(v) + '">' + esc(v) + "</a>" : esc(v)) + "</td></tr>"
    ).join("") +
    "</table>" +
    '<p style="margin:18px 0 0;font-size:13px;color:#6b6878">' +
    (isEmail(f.contact) ? "Reply to this email to answer the client directly. " : "") +
    "All requests are also listed in /enigma-artist.</p></div>";

  const payload = {
    from: process.env.NOTIFY_FROM || DEFAULT_FROM,
    to: [process.env.NOTIFY_TO || DEFAULT_TO],
    subject: ("New request: " + f.name + " · " + summary).slice(0, 180),
    text,
    html
  };
  if (isEmail(f.contact)) payload.reply_to = f.contact;

  try {
    let out = await send(key, payload);
    // sender domain not verified in Resend yet: try Resend's test sender
    if (!out.ok && (out.status === 403 || out.status === 422) && !process.env.NOTIFY_FROM) {
      out = await send(key, Object.assign({}, payload, { from: FALLBACK_FROM }));
    }
    if (!out.ok) console.error("notify-request: Resend refused", out.status, out.data && (out.data.message || out.data.name));
    res.statusCode = out.ok ? 200 : 502;
    return res.end(JSON.stringify({ ok: out.ok }));
  } catch (e) {
    console.error("notify-request: send failed", e && e.message);
    res.statusCode = 502;
    return res.end(JSON.stringify({ ok: false }));
  }
};
