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
window.ME = "";        // jouw profielfoto rechtsonder, bv. "ik.jpg" in de map videos
window.FRIENDS = [];  // 3 fotootjes naast "Vrienden", bv. ["a.jpg","b.jpg","c.jpg"]

window.REELS = [
  { src: "reel1.mp4", user: "tom.devos",       follow: true,  caption: "Zondagse rit 🚗💨 #vroemvroem",        likes: "12,4K", comments: "318",   reposts: "",    shares: "1.204", followedBy: "jonasvdb",      others: "214",   sponsored: false },
  { src: "reel2.mp4", user: "lotte_en_co",     follow: true,  caption: "Het moet haalbaar blijven he 😅",        likes: "8.912", comments: "142",   reposts: "",    shares: "587",   followedBy: "marie.peeters", others: "1.847", sponsored: false },
  { src: "reel3.mp4", user: "jonasvdb",        follow: true,  caption: "Voorrang van rechts!! #verkeer",         likes: "45,1K", comments: "1.021", reposts: "312", shares: "6.310", followedBy: "",              others: "",      sponsored: false },
  { src: "reel4.mp4", user: "marie.peeters",   follow: true,  caption: "Kalm blijven 🧘‍♀️",                        likes: "85",    comments: "1",     reposts: "",    shares: "6",     followedBy: "bram.official", others: "96",    sponsored: true  },
  { src: "reel5.mp4", user: "bram.official",   follow: true,  verified: true,  caption: "Wie herkent dit? 😂 #relatable",         likes: "101K",  comments: "2.874", reposts: "1.022", shares: "14,2K", followedBy: "",            others: "",      sponsored: false },
  { src: "reel6.mp4", user: "sofie.verhaegen", follow: true,  caption: "Nog een toertje? 🏁",                    likes: "27,8K", comments: "496",   reposts: "",    shares: "3.095", followedBy: "tom.devos",     others: "58",    sponsored: false },
  { src: "reel7.mp4", user: "kasper.dm",       follow: false, caption: "Vroem vroem 🏎️",                         likes: "9.341", comments: "187",   reposts: "",    shares: "402",   followedBy: "",              others: "",      sponsored: false }
];
