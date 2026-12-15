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
//  audioThumb: (optioneel) afbeelding voor het vierkantje rechtsonder (anders de avatar)
// ============================================================
// verhoog dit getal als je een video vervangt door een nieuwe met dezelfde naam
window.VIDEO_VERSION = 7;

window.ME = "";        // jouw profielfoto rechtsonder, bv. "ik.jpg" in de map videos
window.FRIENDS = ["pf_lukas.jpg", "pf_willem.jpg", "pf_jade.jpg"];  // fotootjes naast "Vrienden"

// profielfoto's die automatisch gebruikt worden bij "Gevolgd door <naam>"
window.KNOWN_AVATARS = {
  "lukas.lelie": "pf_lukas.jpg",
  "willem.leyssens": "pf_willem.jpg",
  "jade": "pf_jade.jpg",
  "crazy.casperrr": "crazykasper.jpg"
};

window.REELS = [
  { src: "reel1.mp4", user: "crazy.casperrr", avatar: "crazykasper.jpg", verified: true, follow: true, caption: "", likes: "48,2K", comments: "1.312", reposts: "2.107", shares: "5.844", followedBy: "lukas.lelie",   others: "3.512", sponsored: false },
  { src: "reel2.mp4", user: "lotte_en_co",     follow: true,  caption: "Het moet haalbaar blijven he 😅",        likes: "8.912", comments: "142",   reposts: "",    shares: "587",   followedBy: "willem.leyssens", others: "1.847", sponsored: false },
  { src: "reel3.mp4", user: "jonasvdb",        follow: true,  caption: "Voorrang van rechts!! #verkeer",         likes: "45,1K", comments: "1.021", reposts: "312", shares: "6.310", followedBy: "",              others: "",      sponsored: false },
  // ---- pagina "Voorgesteld voor jou" (staat tussen reel 3 en reel 4) ----
  { type: "suggest", title: "Voorgesteld voor jou", subtitle: "Volg accounts die je misschien kent",
    people: [
      { user: "lukas.lelie",     name: "Lukas Lelie",     avatar: "pf_lukas.jpg",      sub: "Gevolgd door jonasvdb + 12" },
      { user: "willem.leyssens", name: "Willem Leyssens", avatar: "pf_willem.jpg",     sub: "Gevolgd door tom.devos + 4" },
      { user: "jade",            name: "Jade",            avatar: "pf_jade.jpg",       sub: "Voorgesteld voor jou" },
      { user: "naam.invullen",   name: "Naam invullen",   avatar: "pf_afbeelding.jpg", sub: "Nieuw account" }
    ] },
  { src: "reel4.mp4", user: "marie.peeters",   follow: true,  caption: "Kalm blijven 🧘‍♀️",                        likes: "85",    comments: "1",     reposts: "",    shares: "6",     followedBy: "jade",          others: "96",    sponsored: true  },
  { src: "reel5.mp4", user: "bram.official",   follow: true,  verified: true,  caption: "Wie herkent dit? 😂 #relatable",         likes: "101K",  comments: "2.874", reposts: "1.022", shares: "14,2K", followedBy: "",            others: "",      sponsored: false },
  // ---- reclame met een afbeelding (staat tussen reel 5 en reel 6) ----
  // image: afbeelding in "videos" (9:16, bv. 1080x1920) · cta: tekst op de knop · ctaColor: kleur van de knop
  { image: "reclame.jpg", user: "stoutesanta", avatar: "stoutesanta.jpg", ring: true, verified: true, follow: true,
    caption: "Het foutste kerstcadeau van het jaar 🎅 Ontwerp je eigen shirt", cta: "Shoppen", ctaColor: "#c62f2f", sponsored: true,
    likes: "", comments: "", reposts: "", shares: "" },
  { src: "reel6.mp4", user: "sofie.verhaegen", follow: true,  caption: "Nog een toertje? 🏁",                    likes: "27,8K", comments: "496",   reposts: "",    shares: "3.095", followedBy: "lukas.lelie",   others: "58",    sponsored: false },
  { src: "reel7.mp4", user: "kasper.dm",       follow: false, caption: "Vroem vroem 🏎️",                         likes: "9.341", comments: "187",   reposts: "",    shares: "402",   followedBy: "",              others: "",      sponsored: false }
];
