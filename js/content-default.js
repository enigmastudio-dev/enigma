/* Default content for the Enigma Studio site.
   The admin panel edits a copy of this object and stores it in Supabase.
   Everything shown on the public page comes from here or from the saved copy. */
window.ENIGMA_DEFAULT = {
  status: {
    open: true,
    openText: "Commissions open",
    closedText: "Commissions closed",
    tagline: "Every character holds a secret. We draw it out."
  },
  contact: {
    discordHandle: "[discord handle]",
    discordUrl: "",
    twitterHandle: "@enigmvstudio",
    twitterUrl: "https://x.com/enigmvstudio",
    email: "enigmvstudio@gmail.com"
  },
  links: {
    trelloUrl: "",
    tosUrl: ""
  },
  team: {
    a: { name: "COMGI", role: "Illustrator", slots: "2 slots open", bio: "Bright cel-shaded anime with pastel color and crisp line art. Shines on avatars, emotes, and cute VTuber models.", tags: "CEL SHADING, PASTEL, EXPRESSIVE", style: "Soft cel-shaded anime, pastel color", sample: "/assets/gallery/comgi-high-roller.webp" },
    b: { name: "AXNONS", role: "Illustrator", slots: "2 slots open", bio: "Painterly rendering with deep shadows and rim light, close to gacha splash art. Rich detail for dark fantasy designs.", tags: "PAINTERLY, DRAMATIC LIGHT, FANTASY", style: "Painterly, dramatic light and shadow", sample: "/assets/gallery/axnons-christmas-snow-globe.webp" },
    c: { name: "MANDALU", role: "Illustrator", slots: "2 slots open", bio: "Cel-shaded anime with dramatic lighting and dynamic, complex poses. Made for action shots and characters full of attitude.", tags: "CEL SHADE, DRAMATIC LIGHT, COMPLEX POSE", style: "Cel shade, dramatic light, complex poses" },
    x: { name: "DYRAVE", role: "Live2D Rigger", slots: "3 slots open", bio: "Live2D Cubism rigging with natural hair physics and expressive tracking. Rigs our artists' models, or your own art.", tags: "LIVE2D, VTUBE STUDIO, PHYSICS", sample: "/assets/gallery/dyrave-vivi-rig.mp4" }
  },
  // Price list, ToS and turnaround from the Nov 2026 draft price list (PDF).
  // When defaults below must override what was saved in the admin panel, bump
  // contentVersion and list the keys under that version number. A saved copy older
  // than a version gets that version's keys replaced (see js/store.js).
  contentVersion: 18,
  resetOnUpgrade: {
    2: ["prices", "addons", "priceNotes", "tos", "faq", "toggles.intro", "toggles.pricing"],   // Nov 2026 price list
    3: ["team.a.slots", "team.b.slots", "team.c.slots", "team.x.slots"],                        // slots: artists 2, rigger 3
    4: ["queue?#0142"],                                                                         // drop the sample orders, keep a real queue
    5: ["team.x.name?XYN"],                                                                     // old rigger name
    6: ["team.a.name?DYRAVE", "team.x.name?COMGI"],                                             // illustrators Comgi, Axnons, Mandalu; rigger Dyrave
    7: ["team.a.name?XYN"],                                                                     // saved data had illustrator Xyn, now Comgi
    8: ["gallery.i?Character File card"],                                                       // first real piece (Axnons); replaces the untouched sample list
    9: ["gallery.v?Rig only"],                                                                  // first VTuber piece (Comgi); replaces the untouched sample list
    10: ["toggles.items?Blush"],                                                                // real toggle examples (Vivi); replaces the untouched sample list
    11: ["contact.email?artstd", "contact.twitterHandle", "contact.twitterUrl"],              // studio email and X: enigmvstudio
    12: ["team.a.sample"]                                                                       // Comgi's card photo: High Roller
  },
  // Items added to a saved list at a version, without touching what the admin already has.
  // Each item is added once, at the end, unless the list already holds the same img.
  addOnUpgrade: {
    12: { "gallery.i": [                                                                        // Comgi's portfolio
      { title: "High Roller", artist: "a", rig: false, img: "/assets/gallery/comgi-high-roller.webp" },
      { title: "Red Wine", artist: "a", rig: false, img: "/assets/gallery/comgi-red-wine.webp" },
      { title: "Cat Maid", artist: "a", rig: false, img: "/assets/gallery/comgi-cat-maid.webp" },
      { title: "Yellow Ribbons", artist: "a", rig: false, img: "/assets/gallery/comgi-yellow-ribbons.webp" },
      { title: "Pink & Blue", artist: "a", rig: false, img: "/assets/gallery/comgi-pink-embrace.webp" }
    ] },
    18: { "gallery.i": [                                                                        // Axnons: two Halloween pieces
      { title: "Zombie Nurse", artist: "b", rig: false, img: "/assets/gallery/axnons-zombie-nurse.webp" },
      { title: "Jiangshi", artist: "b", rig: false, img: "/assets/gallery/axnons-jiangshi.webp" }
    ] }
  },
  // Fields changed on saved list items at a version. An item is found by its img and changed
  // only while its saved title still contains "when" (so an edit made in the admin panel stays).
  // Saved list items moved to the front at a version, in this order (found by img); the rest keep their order.
  frontOnUpgrade: {
    14: { "gallery.i": ["/assets/gallery/axnons-christmas-snow-globe.webp", "/assets/gallery/comgi-high-roller.webp", "/assets/gallery/comgi-red-wine.webp", "/assets/gallery/comgi-cat-maid.webp"] }
  },
  // Saved list items that trade places at a version (pairs of img); skipped if either is missing.
  swapOnUpgrade: {
    15: { "gallery.i": [["/assets/gallery/comgi-yellow-ribbons.webp", "/assets/gallery/axnons-christmas-snow-globe.webp"]] }
  },
  // Saved list items removed at a version (found by img).
  removeOnUpgrade: {
    17: { "gallery.i": ["/assets/gallery/axnons-team-group.webp"] }                             // Enigma Artists group piece taken out of the portfolio
  },
  editOnUpgrade: {
    13: { "gallery.i": [ { img: "/assets/gallery/axnons-team-group.webp", when: "Three characters", set: { title: "Enigma Artists" } } ] }
  },
  prices: {
    currency: "$",
    payment: "PayPal invoice or Wise",
    ill: [
      { name: "Bust up", desc: "Head to chest, full render, simple background included", price: 80, days: "1–3 weeks" },
      { name: "Half body", desc: "Head to hips, full render, simple background included", price: 150, days: "1–3 weeks" },
      { name: "Full body", desc: "The full character, head to toe, full render, simple background included", price: 250, days: "1–3 weeks" },
      { name: "Chibi", desc: "Chibi-style full character, full render, simple background included", price: 50, days: "1–3 weeks" }
    ],
    model: [
      { name: "Half body", desc: "Head to hips or mid-thigh. Separated PSD + PNG, 3 basic expressions", price: 400, days: "4–6 weeks" },
      { name: "Full body", desc: "Head to toe. Separated PSD + PNG, 3 basic expressions", price: 600, days: "4–6 weeks" },
      { name: "Chibi", desc: "Chibi-style full model. Separated PSD + PNG, 3 basic expressions", price: 250, days: "4–6 weeks" }
    ],
    rig: [
      { name: "Half body", desc: "Head and body XYZ, physics, mouth tracking, 3 basic expressions or toggles", price: 400, days: "4–6 weeks" },
      { name: "Full body", desc: "Head and body XYZ, full physics including hips and legs, mouth tracking, 5 basic expressions or toggles", price: 550, days: "4–6 weeks" },
      { name: "Chibi", desc: "Head and body XYZ, physics, mouth tracking, 3 basic expressions or toggles", price: 250, days: "4–6 weeks" }
    ],
    pkg: [
      { name: "Half body bundle", desc: "Half body model art (separated PSD + PNG) with full Live2D rigging, 3 basic expressions", price: 700, days: "8–12 weeks" },
      { name: "Full body bundle", desc: "Full body model art (separated PSD + PNG) with full Live2D rigging, 5 basic expressions", price: 1000, days: "8–12 weeks" },
      { name: "Chibi bundle", desc: "Chibi model art (separated PSD + PNG) with Live2D rigging, 3 basic expressions", price: 450, days: "8–12 weeks" }
    ]
  },
  // group: picking one add-on clears the others in the same group
  addons: {
    ill: [
      { label: "Simplified scene background", type: "flat", value: 50, group: "bg" },
      { label: "Complex scene background", type: "flat", value: 150, group: "bg" },
      { label: "Extra character", type: "pct", value: 80 },
      { label: "Commercial use", type: "pct", value: 50, group: "use" },
      { label: "Merchandise use", type: "pct", value: 100, group: "use" },
      { label: "Private / NDA", type: "pct", value: 20 },
      { label: "Rush, shortened deadline", type: "pct", value: 30, group: "rush" },
      { label: "Rush, half the turnaround", type: "pct", value: 50, group: "rush" }
    ],
    model: [
      { label: "Extra expression (each)", type: "flat", value: 20 },
      { label: "Extra outfit", type: "flat", value: 400 },
      { label: "Merchandise use", type: "pct", value: 50 },
      { label: "Private / NDA", type: "pct", value: 20 },
      { label: "Rush, shortened deadline", type: "pct", value: 30, group: "rush" },
      { label: "Rush, half the turnaround", type: "pct", value: 50, group: "rush" }
    ],
    rig: [
      { label: "Extra expression (each)", type: "flat", value: 20 },
      { label: "Animated expression (each)", type: "flat", value: 40 },
      { label: "Extra toggle (each)", type: "flat", value: 25 },
      { label: "VBridger setup", type: "flat", value: 125 },
      { label: ".cmo3 project file buyout", type: "pct", value: 200 },
      { label: "Merchandise use", type: "pct", value: 50 },
      { label: "Private / NDA", type: "pct", value: 20 },
      { label: "Rush, shortened deadline", type: "pct", value: 30, group: "rush" },
      { label: "Rush, half the turnaround", type: "pct", value: 50, group: "rush" }
    ],
    pkg: [
      { label: "Extra expression (each)", type: "flat", value: 20 },
      { label: "Animated expression (each)", type: "flat", value: 40 },
      { label: "Extra toggle (each)", type: "flat", value: 25 },
      { label: "VBridger setup", type: "flat", value: 125 },
      { label: "Extra outfit (art + rig)", type: "flat", value: 400 },
      { label: "Merchandise use", type: "pct", value: 50 },
      { label: "Private / NDA", type: "pct", value: 20 },
      { label: "Rush, shortened deadline", type: "pct", value: 30, group: "rush" },
      { label: "Rush, half the turnaround", type: "pct", value: 50, group: "rush" }
    ]
  },
  priceNotes: [
    { title: "STARTING PRICES", body: "All prices are in USD and are fixed starting prices for standard complexity. Highly detailed designs may cost more, and any increase is confirmed with you before work begins. Payment by PayPal invoice or Wise." },
    { title: "TURNAROUND", body: "Illustration 1–3 weeks. Model art only 4–6 weeks. Rigging only 4–6 weeks. Art + rig bundle 8–12 weeks. Counted from the start of work." },
    { title: "RUSH ORDERS", body: "Available when the schedule allows: +30% for a shortened deadline, or +50% to halve the standard turnaround. Rush rigging under 2 weeks is not accepted." },
    { title: "HOW TO ORDER", body: "Send your character reference (or your idea if you don't have one yet), the service you want, and your deadline if you have one. We confirm the final quote, the slot, and the start date before any payment." },
    { title: "BOOKING & UPDATES", body: "Your slot is confirmed once the first payment arrives. Work starts on the agreed date, and progress is shared at the sketch, final art, and rigging stages for your approval." },
    { title: "GOOD TO KNOW", body: "Character design from scratch (no existing reference) is quoted before booking. Rigging needs a properly separated PSD; PSD repairs can be quoted after review. Streaming and monetised content use is included for VTuber models." }
  ],
  // cover image of each category card on /gallery; empty = the first piece of that category
  galleryCover: { v: "", i: "/assets/gallery/comgi-high-roller.webp" },
  gallery: {
    v: [
      { title: "Vivi", artist: "c", rig: false, img: "/assets/gallery/mandalu-vivi-model-sheet.webp" },
      { title: "Yuii", artist: "b", rig: false, img: "/assets/gallery/axnons-yuii-model-sheet.webp" },
      { title: "Korn", artist: "a", rig: false, img: "/assets/gallery/comgi-korn-model-sheet.webp" }
    ],
    i: [
      { title: "Yellow Ribbons", artist: "a", rig: false, img: "/assets/gallery/comgi-yellow-ribbons.webp" },
      { title: "High Roller", artist: "a", rig: false, img: "/assets/gallery/comgi-high-roller.webp" },
      { title: "Red Wine", artist: "a", rig: false, img: "/assets/gallery/comgi-red-wine.webp" },
      { title: "Cat Maid", artist: "a", rig: false, img: "/assets/gallery/comgi-cat-maid.webp" },
      { title: "Fern & Stark", artist: "c", rig: false, img: "/assets/gallery/mandalu-axe-duo.webp" },
      { title: "Gabimaru", artist: "c", rig: false, img: "/assets/gallery/mandalu-rubble-crouch.webp" },
      { title: "Christmas Snow Globe", artist: "b", rig: false, img: "/assets/gallery/axnons-christmas-snow-globe.webp" },
      { title: "Pink & Blue", artist: "a", rig: false, img: "/assets/gallery/comgi-pink-embrace.webp" },
      { title: "Zombie Nurse", artist: "b", rig: false, img: "/assets/gallery/axnons-zombie-nurse.webp" },
      { title: "Jiangshi", artist: "b", rig: false, img: "/assets/gallery/axnons-jiangshi.webp" }
    ]
  },
  queue: [
    { name: "WAITING", items: [] },
    { name: "SKETCH", items: [] },
    { name: "RENDERING", items: [] },
    { name: "RIGGING", items: [] },
    { name: "DELIVERED", items: [] }
  ],
  toggles: {
    intro: "Toggles are extra looks you switch on stream with a hotkey. Pick from our suggestions, or describe your own. Half body and chibi rigs include 3 basic expressions or toggles, full body rigs include 5.",
    pricing: [
      { label: "Extra expression", price: "$20 each" },
      { label: "Animated expression", price: "$40 each" },
      { label: "Extra toggle (accessory, pose, item)", price: "$25 each" },
      { label: "VBridger setup", price: "$125" }
    ],
    items: [
      { name: "Confused", kind: "EXPR", img: "/assets/toggles/vivi-confused.webp" },
      { name: "Nervous", kind: "EXPR", img: "/assets/toggles/vivi-nervous.webp" },
      { name: "Sweat drop", kind: "TOGGLE", img: "/assets/toggles/vivi-sweat.webp" },
      { name: "Popcorn (animated)", kind: "TOGGLE", img: "/assets/toggles/vivi-popcorn.gif" }
    ]
  },
  tos: [
    { title: "1. PAYMENT", body: "50% upfront books your slot. The remaining 50% is paid before the final files are delivered. Payment by PayPal invoice or Wise. Work starts only after the first payment, and final files are sent only after payment is complete." },
    { title: "2. REVISIONS", body: "Each commission includes 2 rounds of major revisions at the sketch stage and 2 rounds of corrections during production. Minor fixes and mistakes made by the studio are always free. Major changes after a stage is approved, or after delivery, are charged as extra work and quoted before they are made." },
    { title: "3. CANCELLATION & REFUNDS", body: "Cancel before work begins: full refund minus payment platform fees. Cancel after work begins: a partial refund may be issued based on the work already done. No refund after the final files are delivered. If the studio cancels your commission for any reason, you get a full refund." },
    { title: "4. COMMERCIAL USE", body: "VTuber models: streaming and monetised content use is included. Merchandise use is +50% of the base price. Other commercial uses (games, ads, agency or corporate projects) are quoted separately. Illustrations: the base price covers personal use only. Commercial use is +50% and merchandise use is +100%." },
    { title: "5. PRIVATE COMMISSIONS", body: "To keep your commission private and unpublished, a privacy / NDA fee of +20% applies. Without it, finished work may be kept confidential until your debut, for up to 12 months." },
    { title: "6. FILES DELIVERED", body: "Model art: a separated, rig-ready PSD and a transparent PNG. Rigging: runtime files only (.moc3, textures, and VTube Studio files). The editable .cmo3 project file is not included and can be bought out for 2x the rigging fee. Illustration: full-resolution PNG." },
    { title: "7. OWNERSHIP & RIGHTS", body: "The studio keeps the copyright to all artwork and rigging. You receive a licence to use the work under these terms. The work may not be resold, redistributed, transferred, or claimed as your own creation without written permission from the studio." },
    { title: "8. CREDIT", body: "For all VTuber model work, credit to Enigma Studio is required in a visible place, such as your channel bio, about page, or stream panels." },
    { title: "9. PROHIBITED USE", body: "The work may not be used for AI training, generative AI editing, NFT, or cryptocurrency projects under any circumstances." },
    { title: "10. PORTFOLIO", body: "The studio may show finished work and work in progress in its portfolio and on social media after your debut or public release, unless the privacy fee in clause 5 has been paid." },
    { title: "11. COMMUNICATION", body: "Please reply to progress updates within a reasonable time. Long delays in approval may move your commission back in the queue and extend the turnaround." },
    { title: "12. AGREEMENT", body: "Sending the first payment confirms that you have read and agreed to these terms and to the final quote for your commission." }
  ],
  faq: [
    { q: "How do I choose an illustrator?", a: "Every illustrator works at the same price, so pick the style you like. Check each artist's samples on the Our Team page, or choose \"Match me\" in the request form and we suggest one." },
    { q: "Is a bundle cheaper than booking art and rigging separately?", a: "Yes. A half body bundle is $700 instead of $800, full body $1,000 instead of $1,150, and chibi $450 instead of $500. The art is also drawn with rigging in mind, so nothing needs to be re-cut later." },
    { q: "Can you rig art from another artist?", a: "Yes, with Live2D rigging only. Send a properly separated PSD. If it needs repairs, we quote them after review." },
    { q: "How does payment work?", a: "50% upfront to book your slot and 50% before the final files, by PayPal invoice or Wise. We confirm the final quote and start date before you pay anything." },
    { q: "How many revisions do I get?", a: "2 rounds of major revisions at the sketch stage and 2 rounds of corrections during production. Minor fixes and our own mistakes are always free." },
    { q: "Which files do I get?", a: "Model art: separated PSD and transparent PNG. Rigging: .moc3, textures, and VTube Studio files. The .cmo3 project file can be bought out for 2x the rigging fee. Illustration: full-resolution PNG." },
    { q: "Which apps does the model work with?", a: "Rigs are delivered ready for VTube Studio. VBridger setup is available as an add-on." },
    { q: "Do I have to credit the studio?", a: "Yes, for VTuber model work. Please credit Enigma Studio in a visible place such as your channel bio, about page, or stream panels." },
    { q: "Can I use the art commercially?", a: "Streaming and monetised content are included for VTuber models; merchandise is +50%. For illustrations, commercial use is +50% and merchandise +100%. Games, ads, and agency projects are quoted separately." },
    { q: "Can I get a rush order?", a: "When the schedule allows: +30% for a shortened deadline or +50% to halve the turnaround. Rush rigging under 2 weeks is not accepted." }
  ]
};
