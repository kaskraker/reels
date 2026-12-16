// Profielpagina (Insta-stijl). Opent via je fotootje onderaan of via je naam bij een reel.
(function () {
  var feed = document.getElementById("feed"), nav = document.querySelector(".nav");
  var tabs = nav.querySelectorAll(".tab"), meTab = tabs[tabs.length - 1];
  var end = window.REELS.filter(function (r) { return r.type === "end"; })[0];
  if (!end) return;
  var page = null, prevTab = null;

  // alleen eigen reels; klikken springt naar die reel
  var POSTS = ["redenen2", "reel1"];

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
  function tile(n) { return '<button data-go="' + n + '" style="background-image:url(videos/p_' + n + '.jpg)" aria-label="Bekijk reel">' + REELICON + '</button>'; }

  function open() {
    if (page) return;
    var mail = line("mail"), tel = line("tel"), li = line("in"), of = line("lock");
    var grid = POSTS.filter(function (n) { return reelIndex(n) >= 0; });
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
