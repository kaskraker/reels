// Profielpagina (Insta-stijl). Opent via je fotootje onderaan of via je naam bij een reel.
(function () {
  var feed = document.getElementById("feed"), nav = document.querySelector(".nav");
  var tabs = nav.querySelectorAll(".tab"), meTab = tabs[tabs.length - 1];
  var end = window.REELS.filter(function (r) { return r.type === "end"; })[0];
  if (!end) return;
  var page = null, prevTab = null;

  // de posts, nieuwste eerst: reel = springt naar die reel, photo = foto uit "videos", card = tekstkaart
  var POSTS = [
    { reel: "redenen2" },
    { photo: "hireme_bg.jpg", text: "Nieuwe bril. Sterkte onbekend." },
    { reel: "reel1" },
    { card: ["🥁", "Kunst Veredelt", "Ingelmunster"], bg: "#7a1f2b,#c4453a", text: "Muzikant bij Kunst Veredelt Ingelmunster. Ook van de drumband en de socials." },
    { card: ["🇬🇹", "Guatemala", "met Humasol"], bg: "#0b6e69,#35b58a", text: "Projectstudent in Guatemala met Humasol, de vzw van studenten die duurzame projecten bouwt." },
    { card: ["🏃", "21,1 km", "in training"], bg: "#1d3b8b,#4f8df0", text: "Aan het trainen voor een halve marathon. Vraag niet hoe het gaat." },
    { photo: "kasper_post.jpg", text: "De foto die ik gebruik als ik serieus genomen wil worden." },
    { card: ["☀️", "Thesis", "zonnepanelen"], bg: "#c2620a,#f5b82e", text: "Master Energie aan de KU Leuven. Thesis over zonnepanelen die in het gebouw zelf verwerkt zitten." },
    { card: ["🧦", "Sokken", "enkel voeten"], bg: "#b8246b,#ff7ab8", text: "Mijn tweede carrière.", sokken: true }
  ];

  function line(icon) { return (end.lines || []).filter(function (l) { return l.icon === icon; })[0] || {}; }
  function reelIndex(name) {
    for (var i = 0; i < window.REELS.length; i++) if (window.REELS[i].src === name + ".mp4") return i;
    return -1;
  }
  function jump(i) {
    close();
    feed.scrollTo({ top: i * feed.clientHeight, behavior: "auto" });
  }
  function link(l, label, main) {
    return '<a class="pbtn' + (main ? ' main' : '') + '" href="' + l.href + '" target="_blank" rel="noopener">' + label + '</a>';
  }

  var REELICON = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="#fff"/><path d="M10 8.5v7l6-3.5z" fill="#222"/></svg>';
  function card(q) { return '<span class="pcard" style="background:linear-gradient(145deg,' + q.bg + ')"><i>' + q.card[0] + '</i><b>' + q.card[1] + '</b><em>' + q.card[2] + '</em></span>'; }
  function tile(q, k) {
    if (q.reel) return '<button data-go="' + q.reel + '" style="background-image:url(videos/p_' + q.reel + '.jpg)" aria-label="Bekijk reel">' + REELICON + '</button>';
    if (q.photo) return '<button data-post="' + k + '" style="background-image:url(videos/' + q.photo + ')" aria-label="Bekijk foto"></button>';
    return '<button data-post="' + k + '">' + card(q) + '</button>';
  }
  // een foto of kaartje groot bekijken, met bijschrift
  function openPost(q) {
    var v = document.createElement("div");
    v.className = "ppost";
    v.innerHTML = '<div class="ptop"><button class="pback ppback" aria-label="Terug"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 7 12l8 8"/></svg></button><b>Posts</b></div>' +
      '<div class="ppwho"><i style="background-image:url(videos/' + end.avatar + ')"></i><b>kasperdumoulin</b></div>' +
      '<div class="ppimg"' + (q.photo ? ' style="background-image:url(videos/' + q.photo + ')"' : '') + '>' + (q.card ? card(q) : '') + '</div>' +
      '<div class="pptext"><button class="pplike" aria-label="Vind ik leuk">♡</button><p><b>kasperdumoulin</b> ' + q.text + '</p>' +
      (q.sokken ? '<button class="pbtn main ppsok">Naar de sokken</button>' : '') + '</div>';
    page.appendChild(v);
    v.addEventListener("click", function (e) {
      e.stopPropagation();
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("ppback")) v.remove();
      else if (b.classList.contains("ppsok")) window.openSokken(end);
      else { b.classList.toggle("on"); b.textContent = b.classList.contains("on") ? "♥" : "♡"; }
    });
  }

  function open() {
    if (page) return;
    var mail = line("mail"), tel = line("tel"), li = line("in"), of = line("lock");
    var grid = POSTS.filter(function (q) { return !q.reel || reelIndex(q.reel) >= 0; });
    page = document.createElement("div");
    page.className = "prof";
    page.innerHTML =
      '<div class="ptop"><button class="pback" aria-label="Terug"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 7 12l8 8"/></svg></button><b>kasperdumoulin</b></div>' +
      '<div class="pscroll">' +
        '<div class="phead"><div class="pav"><i style="background-image:url(videos/' + end.avatar + ')"></i></div>' +
          '<div class="pcol"><div class="pfull">Kasper Dumoulin</div><div class="pstats">' +
            '<span><b>' + grid.length + '</b>posts</span><span><b>1</b>volger (mama)</span><span><b>0</b>jobs</span></div></div></div>' +
        '<div class="pbio"><em>Open to work</em>Direct inzetbaar · nu beschikbaar ✦<br>Ingenieur · muzikant · sokkenondernemer<br>' +
          '<a href="' + li.href + '" target="_blank" rel="noopener">🔗 ' + li.text + '</a></div>' +
        '<div class="pbtns">' + link(mail, "Hire me", true) + link(tel, "Bellen") + link(li, "LinkedIn") + '</div>' +
        '<div class="phl">' +
          '<button data-go="redenen2"><i style="background-image:url(videos/p_redenen2.jpg)"></i>5 redenen</button>' +
          '<button data-sok="1"><i class="emo">🧦</i>' + (of.page ? "Sokken" : "") + '</button>' +
          '<button data-end="1"><i style="background-image:url(videos/' + end.avatar + ')"></i>Hire me</button>' +
        '</div>' +
        '<div class="ptabs"><span class="on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/></svg></span>' +
          '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4.8"/><path d="M10 8.6v6.8l5.6-3.4z"/></svg></span></div>' +
        '<div class="pgrid">' + grid.map(tile).join("") + '</div>' +
      '</div>';
    document.body.appendChild(page);
    page.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("pback")) close();
      else if (b.dataset.post) openPost(grid[+b.dataset.post]);
      else if (b.dataset.go) jump(reelIndex(b.dataset.go));
      else if (b.dataset.end) jump(window.REELS.indexOf(end));
      else if (b.dataset.sok) window.openSokken(end);
    });
    Array.prototype.forEach.call(document.querySelectorAll("video"), function (v) { v.pause(); });
    prevTab = nav.querySelector(".tab.active");
    if (prevTab) prevTab.classList.remove("active");
    meTab.classList.add("active");
    document.body.classList.add("prof-on");
    void page.offsetWidth; page.classList.add("open");
  }

  function close() {
    if (!page) return;
    var p = page; page = null;
    p.classList.remove("open"); setTimeout(function () { p.remove(); }, 300);
    meTab.classList.remove("active");
    if (prevTab) prevTab.classList.add("active");
    document.body.classList.remove("prof-on");
    Array.prototype.forEach.call(feed.children, function (s) { if (s._active && s._play) s._play(); });
  }

  meTab.addEventListener("click", open);
  Array.prototype.forEach.call(tabs, function (t) { if (t !== meTab) t.addEventListener("click", close); });
  // scrolt de feed verder (pijltjestoetsen, scrollende hand), dan gaat het profiel weer dicht
  feed.addEventListener("scroll", function () { if (page && page.classList.contains("open")) close(); }, { passive: true });

  // tik op je eigen naam of foto bij een reel
  Array.prototype.forEach.call(feed.querySelectorAll(".reel"), function (sec, i) {
    if ((window.REELS[i] || {}).user !== "kasperdumoulin") return;
    Array.prototype.forEach.call(sec.querySelectorAll(".who .avatar, .who .name"), function (x) {
      x.style.cursor = "pointer";
      x.addEventListener("pointerup", function (e) { e.stopPropagation(); });
      x.addEventListener("click", function (e) { e.stopPropagation(); open(); });
    });
  });
})();
