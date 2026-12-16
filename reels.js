// ============================================================
//  PAS HIER JE REELS AAN
//  src:        bestandsnaam in de map "videos" (mp4, 9:16)
//  user:       gebruikersnaam
//  avatar:     (optioneel) profielfoto in "videos", bv. "tom.jpg"
//  follow:     true = "Volgen"-knop tonen
//  caption:    bijschrift (wordt na één regel afgekapt met …)
//  likes / comments / reposts / shares: tekst zoals je hem wil zien ("" = geen getal)
//  followedBy: naam in "Gevolgd door X en N anderen" ("" = regel weglaten)
//  others:     het getal N in die regel
//  sponsored:  true = "Gesponsord" rechts onderaan
//  verified:   true = blauw vinkje naast de naam
//  collab:     (optioneel) tweede account: "user en collab" · duoAvatar: dubbele profielfoto
//  commentBar: true  = scherm met pijltje terug en "Opmerking toevoegen..." i.p.v. kop en navigatiebalk
//  audioThumb: (optioneel) afbeelding voor het vierkantje rechtsonder (anders de avatar)
// ============================================================
// verhoog dit getal als je een video vervangt door een nieuwe met dezelfde naam
window.VIDEO_VERSION = 23;

// waar het einde van een video op de voortgangsbalk valt (0.5 = halverwege); de balk raakt nooit helemaal vol
window.PROGRESS_END = 0.5;

window.ME = "kasper.jpg";        // jouw profielfoto rechtsonder, bv. "ik.jpg" in de map videos
window.FRIENDS = ["pf_lukas.jpg", "pf_willem.jpg", "pf_jade.jpg"];  // fotootjes naast "Vrienden"

// profielfoto's die automatisch gebruikt worden bij "Gevolgd door <naam>"
window.KNOWN_AVATARS = {
  "lukas.lelie": "pf_lukas.jpg",
  "willem.leyssens": "pf_willem.jpg",
  "jade.mintjens": "pf_jade.jpg",
  "kasperdumoulin": "kasper.jpg",
  "birgit.aertgeerts": "pf_birgit.jpg",
  "vincentvoeten": "pf_vincent.jpg",
  "bert.janssens": "pf_bert.jpg",
  "ella.leyers": "pf_ella.jpg"
};

window.REELS = [
  { src: "reel1.mp4", user: "kasperdumoulin", avatar: "kasper.jpg", verified: false, follow: true, caption: "", likes: "4", comments: "0", reposts: "", shares: "", followedBy: "", sponsored: false },
  { src: "kamelen.mp4", user: "sporza.be", avatar: "sporza_pf.jpg", audioThumb: "sporza_pf.jpg", verified: true, follow: false,
    music: "Originele audio · sporza.be", caption: "Spannende ontknoping in de woestijn 🐪 #kamelenrace", likes: "4.157", comments: "23", reposts: "26", shares: "1.440",
    likedBy: "lukas.lelie", likedOthers: "4.156", likedAvatars: ["lukas.lelie", "ella.leyers", "vincentvoeten"] },
  { src: "monke.mp4", user: "monke", collab: "joren.desmedt", duoAvatar: "monke_duo.png", audioThumb: "monke_audio.png", follow: true, commentBar: false,
    caption: "CONSCIOUS NEW YEAR’S EVE ✨ …", likes: "75", comments: "10", reposts: "2", shares: "1.184" },
  { src: "toet.mp4", user: "humo.be", collab: "2 anderen", duoAvatar: "humo_duo.png", audioThumb: "humo_audio.png", reposter: "humo_pf.png", follow: true, commentBar: false,
    caption: "Teo is een echte spraakwaterval. Deze keer heeft hij Dina mee in de wagen", likes: "2.285", comments: "27", reposts: "17", shares: "80" },
  { src: "lukas.mp4", user: "lukas.lelie", avatar: "pf_lukas.jpg", follow: true, caption: "", likes: "1.204", comments: "38", reposts: "", shares: "112", followedBy: "ella.leyers", others: "402", sponsored: false },
  // ---- pagina "Voorgesteld voor jou" (staat tussen reel 3 en reel 4) ----
  { type: "suggest", title: "Voorgesteld voor jou", subtitle: "Volg accounts die je misschien kent",
    people: [
      { user: "lukas.lelie",     name: "Lukas Lelie",     avatar: "pf_lukas.jpg",      sub: "Gevolgd door jonasvdb + 12" },
      { user: "willem.leyssens", name: "Willem Leyssens", avatar: "pf_willem.jpg",     sub: "Gevolgd door tom.devos + 4" },
      { user: "jade.mintjens",   name: "Jade Mintjens",            avatar: "pf_jade.jpg",       sub: "Voorgesteld voor jou" },
      { user: "ella.leyers",       name: "Ella Leyers",       avatar: "pf_ella.jpg",    sub: "Gevolgd door jade.mintjens + 31" },
      { user: "vincentvoeten",     name: "Vincent Voeten",    avatar: "pf_vincent.jpg", sub: "Gevolgd door lukas.lelie + 7" },
      { user: "birgit.aertgeerts", name: "Birgit Aertgeerts", avatar: "pf_birgit.jpg",  sub: "Voorgesteld voor jou" },
      { user: "bert.janssens",     name: "Bert Janssens",     avatar: "pf_bert.jpg",    sub: "Gevolgd door willem.leyssens + 2" }
    ] },
  { src: "basgitaar.mp4", user: "kasperdumoulin", avatar: "kasper.jpg", verified: false, follow: true, caption: "Wie zegt dat een basgitaar geen strijkstok nodig heeft 🎻", likes: "1.204", comments: "58", reposts: "12", shares: "97", followedBy: "jade.mintjens", others: "96", sponsored: false },
  { src: "reel5.mp4", user: "bram.official",   follow: true,  verified: true,  caption: "Wie herkent dit? 😂 #relatable",         likes: "101K",  comments: "2.874", reposts: "1.022", shares: "14,2K", followedBy: "vincentvoeten", others: "8.120",      sponsored: false },
  // ---- reclame met een afbeelding (staat tussen reel 5 en reel 6) ----
  // image: afbeelding in "videos" (9:16, bv. 1080x1920) · cta: tekst op de knop · ctaColor: kleur van de knop
  { image: "reclame.jpg", imageSize: [1530, 2720], thumbImage: "shirts.jpg",
    tags: [
      { name: "rode mehdi",           product: "Kerstshirt \u201CRode Mehdi\u201D",           price: "\u20AC 24,95", box: [189, 1640, 491, 1720],  center: [260, 1550] },
      { name: "jean-claude betlegem", product: "Kerstshirt \u201CJean-Claude Betlegem\u201D", price: "\u20AC 24,95", box: [455, 1785, 985, 1865],  center: [670, 1550] },
      { name: "benito ramadan",       product: "Kerstshirt \u201CBenito Ramadan\u201D",       price: "\u20AC 24,95", box: [922, 1405, 1318, 1485], center: [1140, 1550] }
    ],
    user: "stoutesanta", avatar: "stoutesanta.jpg", ring: true, verified: true, follow: true,
    caption: "Het foutste kerstcadeau van het jaar 🎅 Ontwerp je eigen shirt", cta: "Shoppen", ctaColor: "#c62f2f", sponsored: true,
    likes: "", comments: "", reposts: "", shares: "" },
  { src: "reel6.mp4", user: "sofie.verhaegen", follow: true,  caption: "Nog een toertje? 🏁",                    likes: "27,8K", comments: "496",   reposts: "",    shares: "3.095", followedBy: "lukas.lelie",   others: "58",    sponsored: false },
  { src: "reel7.mp4", user: "kasper.dm",       follow: false, caption: "Vroem vroem 🏎️",                         likes: "9.341", comments: "187",   reposts: "",    shares: "402",   followedBy: "bert.janssens", others: "77",      sponsored: false }
];
