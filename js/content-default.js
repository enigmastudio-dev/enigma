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
    a: { name: "COMGI", role: "Illustration · Background", slots: "2 slots open", bio: "Bright cel-shaded anime with pastel color and crisp line art. Shines on avatars, emotes, and cute VTuber models.", tags: "CEL SHADING, PASTEL, EXPRESSIVE", style: "Soft cel-shaded anime, pastel color", sample: "/assets/gallery/comgi-high-roller.webp" },
    b: { name: "AXNONS", role: "Chibi · Illustration", slots: "2 slots open", bio: "Painterly rendering with deep shadows and rim light, close to gacha splash art. Rich detail for dark fantasy designs.", tags: "PAINTERLY, DRAMATIC LIGHT, FANTASY", style: "Painterly, dramatic light and shadow", sample: "/assets/gallery/axnons-christmas-snow-globe.webp" },
    c: { name: "MANDALU", role: "Live2D · Illustration", slots: "2 slots open", bio: "Cel-shaded anime with dramatic lighting and dynamic, complex poses. Made for action shots and characters full of attitude.", tags: "CEL SHADE, DRAMATIC LIGHT, COMPLEX POSE", style: "Cel shade, dramatic light, complex poses", sample: "/assets/gallery/vivi-model-sheet-portrait-v2.webp" },
    x: { name: "DYRAVE", role: "Rig · Animation", slots: "3 slots open", bio: "Live2D Cubism rigging with natural hair physics and expressive tracking. Rigs our artists' models, or your own art.", tags: "LIVE2D, VTUBE STUDIO, PHYSICS", sample: "/assets/gallery/dyrave-vivi-rig-popcorn.mp4" }
  },
  // Price list, ToS and turnaround from the Nov 2026 draft price list (PDF).
  // When defaults below must override what was saved in the admin panel, bump
  // contentVersion and list the keys under that version number. A saved copy older
  // than a version gets that version's keys replaced (see js/store.js).
  contentVersion: 46,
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
    12: ["team.a.sample"],                                                                      // Comgi's card photo: High Roller
    20: ["tos", "priceNotes"],                                                                  // ToS and "Before you book" rewritten as short bullet points
    21: ["team.a.sample"],                                                                       // Comgi's card photo: Red Wine (High Roller is the home hero)
    22: ["team.a.sample"],                                                                       // Comgi's card photo: Cat Maid, bust-up crop
    23: ["team.a.sample"],                                                                       // Comgi's card photo: Yellow Ribbons, bust-up crop
    25: ["team.a.sample"],
    34: ["team.a.role", "team.b.role", "team.c.role", "team.x.role"],                           // specialities per artist
    46: ["prices.ill"],                                                                         // Chibi illustration package removed
    45: ["prices.ill", "addons.ill"],                                                          // illustration prices: bust-up $40, half $65, full $90; backgrounds $40 / $80
    44: ["rigShowcase"],                                                                        // Rig showcase opens the full video on YouTube
    43: ["team.x.sample"],                                                                      // Dyrave card: Pop Corn rig clip from the Rig gallery
    41: ["rigShowcase"],                                                                        // Rig showcase: 30-second cut
    36: ["team.c.sample"],                                                                      // Mandalu card photo: new Vivi portrait sheet
    33: ["team.c.sample"]                                                                       // Mandalu card photo: Vivi portrait sheet
  },
  // Items added to a saved list at a version, without touching what the admin already has.
  // Each item is added once, at the end, unless the list already holds the same img.
  addOnUpgrade: {
    12: { "gallery.i": [                                                                        // Comgi's portfolio
      { title: "High Roller", artist: "a", rig: false, img: "/assets/gallery/comgi-high-roller.webp" },
      { title: "Red Wine", artist: "a", rig: false, img: "/assets/gallery/comgi-red-wine.webp" },
      { title: "Cat Maid", artist: "a", rig: false, img: "/assets/gallery/comgi-cat-maid.webp" },
      { title: "Yellow Ribbons", artist: "a", rig: false, img: "/assets/gallery/comgi-yellow-ribbons.webp" }
    ] },
    39: { "gallery.r": [                                                                        // Dyrave: four more Vivi rig clips
      { title: "Vivi · Pop Corn", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-popcorn.mp4" },
      { title: "Vivi · Book", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-book.mp4" },
      { title: "Vivi · Dizzy", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-dizzy.mp4" },
      { title: "Vivi · Open Shirt", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-openshirt.mp4" }
    ] },
    26: { "gallery.i": [                                                                        // Comgi: Christmas Gift
      { title: "Christmas Gift", artist: "a", rig: false, img: "/assets/gallery/comgi-christmas-gift.webp" }
    ] },
    27: { "gallery.i": [                                                                        // Comgi: Miku
      { title: "Miku", artist: "a", rig: false, img: "/assets/gallery/comgi-miku-stage.webp" }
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
    17: { "gallery.i": ["/assets/gallery/axnons-team-group.webp"] },                            // Enigma Artists group piece taken out of the portfolio
    19: { "gallery.i": ["/assets/gallery/axnons-zombie-nurse.webp", "/assets/gallery/axnons-jiangshi.webp"] },  // Axnons Halloween pieces taken out
    24: { "gallery.i": ["/assets/gallery/comgi-pink-embrace.webp"] },                         // Pink & Blue taken out of Comgi's portfolio
    29: { "gallery.i": ["/assets/gallery/mandalu-axe-duo.webp", "/assets/gallery/mandalu-rubble-crouch.webp"] },  // Fern & Stark and Gabimaru taken down
    30: { "gallery.v": ["/assets/gallery/comgi-korn-model-sheet.webp"] },                    // Korn VTuber model taken down
    31: { "gallery.v": ["/assets/gallery/axnons-yuii-model-sheet.webp"] },
    40: { "gallery.r": ["/assets/gallery/dyrave-vivi-rig-openshirt.mp4"] },                  // Vivi rig Open Shirt taken down                    // Yuii VTuber model taken down
    32: { "gallery.i": ["/assets/gallery/comgi-yellow-ribbons.webp", "/assets/gallery/comgi-cat-maid.webp"] }  // Yellow Ribbons and Cat Maid taken down
  },
  editOnUpgrade: {
    13: { "gallery.i": [ { img: "/assets/gallery/axnons-team-group.webp", when: "Three characters", set: { title: "Enigma Artists" } } ] },
    28: { "gallery.i": [ { img: "/assets/gallery/comgi-miku-mic.webp", when: "", set: { img: "/assets/gallery/comgi-miku-stage.webp" } } ] },
    38: { "gallery.r": [ { img: "/assets/gallery/dyrave-vivi-rig-still.webp", when: "", set: { img: "/assets/gallery/dyrave-vivi-rig-pout.mp4" } } ] },   // Vivi rig: animated
    39: { "gallery.r": [ { img: "/assets/gallery/dyrave-vivi-rig-pout.mp4", when: "Vivi", set: { title: "Vivi · Pout" } } ] },
    44: { "gallery.v": [ { img: "/assets/gallery/dyrave-vivi-rig-showcase-30s.mp4", when: "", set: { link: "https://youtu.be/WAvBYIKTvgU" } } ] },   // Vivi: full showcase on YouTube
    42: { "gallery.v": [ { img: "/assets/gallery/mandalu-vivi-model-sheet-v2.webp", when: "", set: { img: "/assets/gallery/dyrave-vivi-rig-showcase-30s.mp4", rig: true, sheet: "/assets/gallery/vivi-model-sheet-portrait-v2.webp" } } ] },   // Vivi: rigged showcase, art Mandalu, rig Dyrave
    35: { "gallery.v": [ { img: "/assets/gallery/mandalu-vivi-model-sheet.webp", when: "", set: { img: "/assets/gallery/mandalu-vivi-model-sheet-v2.webp" } } ] }   // Vivi: new model sheet   // Miku: new portrait version
  },
  prices: {
    currency: "$",
    payment: "PayPal invoice or Wise",
    ill: [
      { name: "Bust-up", desc: "Head to chest, full render, plain background", price: 40, days: "1–3 weeks" },
      { name: "Half-body", desc: "Head to hips, full render, plain background", price: 65, days: "1–3 weeks" },
      { name: "Full-body", desc: "The full character, head to toe, full render, plain background", price: 90, days: "1–3 weeks" }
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
      { label: "Simple background", type: "flat", value: 40, group: "bg" },
      { label: "Complex background", type: "flat", value: 80, group: "bg" },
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
    { title: "STARTING PRICES", body: "Prices in USD, for standard complexity\nHighly detailed designs may cost more; confirmed before work starts\nPayPal invoice or Wise" },
    { title: "TURNAROUND", body: "Illustration: 1–3 weeks\nModel art only: 4–6 weeks\nRigging only: 4–6 weeks\nArt + rig bundle: 8–12 weeks" },
    { title: "RUSH ORDERS", body: "+30%: shortened deadline\n+50%: half the turnaround\nNo rush rigging under 2 weeks" },
    { title: "HOW TO ORDER", body: "Send your reference (or idea), service, and deadline\nWe confirm quote, slot, and start date before you pay" },
    { title: "BOOKING & UPDATES", body: "Slot confirmed after the first payment\nProgress shared at sketch, final art, and rigging for your approval" },
    { title: "GOOD TO KNOW", body: "Design from scratch: quoted before booking\nRigging needs a separated PSD; repairs quoted after review\nVTuber models: streaming and monetised use included" }
  ],
  // cover image of each category card on /gallery; empty = the first piece of that category
  galleryCover: { v: "", i: "/assets/gallery/comgi-high-roller.webp" },
  // Rig tab with no artist picked: one showcase video only (the separate clips show under the Dyrave filter)
  rigShowcase: { title: "Vivi · Rig Showcase", artist: "x", img: "/assets/gallery/dyrave-vivi-rig-showcase-30s.mp4", link: "https://youtu.be/WAvBYIKTvgU" },
  gallery: {
    v: [
      { title: "Vivi", artist: "c", rig: true, img: "/assets/gallery/dyrave-vivi-rig-showcase-30s.mp4", sheet: "/assets/gallery/vivi-model-sheet-portrait-v2.webp", link: "https://youtu.be/WAvBYIKTvgU" }
    ],
    r: [
      { title: "Vivi · Pout", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-pout.mp4" },
      { title: "Vivi · Pop Corn", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-popcorn.mp4" },
      { title: "Vivi · Book", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-book.mp4" },
      { title: "Vivi · Dizzy", artist: "x", rig: true, img: "/assets/gallery/dyrave-vivi-rig-dizzy.mp4" }
    ],
    i: [
      { title: "High Roller", artist: "a", rig: false, img: "/assets/gallery/comgi-high-roller.webp" },
      { title: "Red Wine", artist: "a", rig: false, img: "/assets/gallery/comgi-red-wine.webp" },
      { title: "Christmas Gift", artist: "a", rig: false, img: "/assets/gallery/comgi-christmas-gift.webp" },
      { title: "Miku", artist: "a", rig: false, img: "/assets/gallery/comgi-miku-stage.webp" },
      { title: "Christmas Snow Globe", artist: "b", rig: false, img: "/assets/gallery/axnons-christmas-snow-globe.webp" },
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
    { title: "1. PAYMENT", body: "50% upfront books your slot, 50% before the final files\nPayPal invoice or Wise\nWork starts after the first payment; files are sent after full payment" },
    { title: "2. REVISIONS", body: "2 major revisions at the sketch stage\n2 rounds of corrections during production\nMinor fixes and studio mistakes: always free\nBig changes after approval or delivery: quoted as extra work" },
    { title: "3. CANCELLATION & REFUNDS", body: "Before work starts: full refund, minus payment fees\nAfter work starts: partial refund, based on work already done\nAfter delivery: no refund\nIf the studio cancels: full refund" },
    { title: "4. COMMERCIAL USE", body: "VTuber models: streaming and monetised content included; merch +50%\nIllustrations: personal use only; commercial +50%, merch +100%\nGames, ads, agency or corporate projects: quoted separately" },
    { title: "5. PRIVATE COMMISSIONS", body: "Keep it private and unpublished: +20% privacy / NDA fee\nWithout the fee, we keep it confidential until your debut (up to 12 months)" },
    { title: "6. FILES DELIVERED", body: "Model art: separated PSD + transparent PNG\nRigging: .moc3, textures, VTube Studio files\nEditable .cmo3 file: buyout at 2× the rigging fee\nIllustration: full-resolution PNG" },
    { title: "7. OWNERSHIP & RIGHTS", body: "The studio keeps the copyright; you get a licence to use the work\nNo reselling, sharing, transferring, or claiming it as yours without our written OK" },
    { title: "8. CREDIT", body: "VTuber models: credit Enigma Studio somewhere visible (bio, about page, or panels)" },
    { title: "9. PROHIBITED USE", body: "No AI training or generative AI editing\nNo NFT or crypto projects" },
    { title: "10. PORTFOLIO", body: "We may post finished work and WIPs after your debut or public release\nNot shown if you paid the privacy fee" },
    { title: "11. COMMUNICATION", body: "Please reply to progress updates in reasonable time\nLong approval delays can move you back in the queue" },
    { title: "12. AGREEMENT", body: "Your first payment confirms you accept these terms and the final quote" }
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
