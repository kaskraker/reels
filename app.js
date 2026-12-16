(function () {
  var feed = document.getElementById("feed");
  var muted = false;            // eerst proberen met geluid, anders valt hij terug op stil
  var autoMuted = false;        // true = iOS weigerde geluid bij autoplay, eerste aanraking zet het aan
  var skipTap = false;
  var needsKick = false;        // iOS weigerde zelfs stil afspelen (bv. energiebesparingsmodus)
  var soundTried = false;

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M12 20.4S3.4 15.2 3.4 8.9A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.6 2.3c0 6.3-8.6 11.5-8.6 11.5z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M19.6 16.2A8.6 8.6 0 1 0 16.4 19.4L20.8 20.6Z"/></svg>',
    repost: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12V9.5a3 3 0 0 1 3-3h11"/><path d="m15.5 3.5 3 3-3 3"/><path d="M19.5 12v2.5a3 3 0 0 1-3 3h-11"/><path d="m8.5 20.5-3-3 3-3"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3.4 4.2h17.4L11.6 20.6 9.8 11.4z"/><path d="M9.8 11.4 20.8 4.2"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2h5"/><path d="M14.5 3.5h6v6M20.5 3.5 11 13"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M9 3.5v11.2A3.3 3.3 0 1 0 11 17.6V8.2l9-2V14a3.3 3.3 0 1 0 2 2.9V1.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M4 9h16M8 15h12"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9.5v5h3.5L11.5 19V5L6.5 9.5z"/><path d="M14.5 8.5a5 5 0 0 1 0 7M17 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9.5v5h3.5L11.5 19V5L6.5 9.5z"/><path d="m15 9.5 5 5m0-5-5 5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };


  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  var KNOWN = window.KNOWN_AVATARS || {};
  function grad(i) { return "background-image:linear-gradient(135deg,hsl(" + ((i * 57 + 200) % 360) + ",65%,58%),hsl(" + ((i * 57 + 250) % 360) + ",60%,40%))"; }
  function pic(f, i) { return f ? "background-image:url('videos/" + esc(f) + "')" : grad(i); }

  var BADGE = '<svg class="badge" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#3897f0"/><path d="m7.5 12.3 3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // iPhone-beginschermapp: volledige schermhoogte gebruiken (anders zwarte balk onderaan)
  function fitHeight() {
    var standalone = window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    var h = window.innerHeight;
    if (standalone) h = Math.max(h, screen.height, document.documentElement.clientHeight);
    document.documentElement.style.setProperty("--app-h", h + "px");
    if (location.hash === "#debug") {
      var d = document.getElementById("dbg") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "dbg" }));
      var cs = getComputedStyle(document.documentElement);
      d.textContent = "standalone " + !!standalone + "\ninnerH " + innerHeight + "\nscreenH " + screen.height +
        "\nclientH " + document.documentElement.clientHeight + "\napp-h " + h + "\nfeed " + Math.round(feed.getBoundingClientRect().top) + "→" + Math.round(feed.getBoundingClientRect().bottom);
    }
  }
  fitHeight();
  window.addEventListener("resize", fitHeight);
  window.addEventListener("load", fitHeight);
  setTimeout(fitHeight, 500);
  window.addEventListener("orientationchange", function () { setTimeout(fitHeight, 300); });

  Array.prototype.forEach.call(document.querySelectorAll(".friends i"), function (el, k) {
    var f = (window.FRIENDS || [])[k];
    el.setAttribute("style", f ? "background-image:url('videos/" + f + "')" : grad(k + 5));
  });

  if (window.ME) document.querySelector(".me").style.backgroundImage = "url('videos/" + window.ME + "')";

  // eindslide ("HIRE ME") met foto en contactgegevens
  var EICON = {
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3.5h3.5l1.8 4.6-2.3 1.5a11 11 0 0 0 6.4 6.4l1.5-2.3 4.6 1.8V19a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 5.7 2 2 0 0 1 5 3.5z"/></svg>',
    in: '<svg viewBox="0 0 24 24"><path d="M6 10v8M6 6.2v.1M10.5 18v-4.5c0-1.8 1.1-3.2 2.8-3.2s2.7 1.2 2.7 3.2V18M10.5 10v8" stroke="#111" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>'
  };
  function buildEnd(r) {
    var el = document.createElement("section");
    el.className = "reel endslide";
    if (r.photo) el.style.backgroundImage = "url('videos/" + r.photo + "')";
    var lines = (r.lines || []).map(function (l) {
      var inner = '<i>' + (EICON[l.icon] || "") + '</i><span>' + esc(l.text) + (l.note ? ' <em>' + esc(l.note) + '</em>' : '') + '</span>' +
        '<b class="echev"><svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></b>';
      var cls = l.icon === "lock" ? "eline of" : "eline";
      if (l.page) return '<div role="button" class="' + cls + '" data-page="' + esc(l.page) + '">' + inner + '</div>';
      return l.href ? '<a class="' + cls + '" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + inner + '</a>' : '<div class="' + cls + '">' + inner + '</div>';
    }).join("");
    var tape = new Array(9).join('<b>' + esc(r.tape || "OPEN TO WORK") + '</b><s>✦</s>');
    el.innerHTML =
      '<div class="egrain"></div>' +
      '<h1 class="etitle"><span>' + esc(r.title || "HIRE ME") + '</span></h1>' +
      (r.sticker ? '<div class="esticker"><svg viewBox="0 0 100 100"><defs><path id="ec" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0"/></defs><text><textPath href="#ec" textLength="224" lengthAdjust="spacing">' + esc(r.sticker) + '</textPath></text></svg><i>★</i></div>' : '') +
      '<div class="etape"><div>' + tape + tape + '</div></div>' +
      '<div class="ebox"><div class="elines">' + lines + '</div></div>';
    Array.prototype.forEach.call(el.querySelectorAll("a"), function (x) { x.addEventListener("click", function (e) { e.stopPropagation(); }); });
    Array.prototype.forEach.call(el.querySelectorAll("[data-page]"), function (x) {
      x.addEventListener("click", function (e) { e.stopPropagation(); openSokken(r); });
    });
    return el;
  }

  // grappige "OnlySokken"-pagina (parodie, geen echte site)
  function openSokken(r) {
    var posts = [
      ["Linkersok, licht vochtig", "#ffb3d1,#c77dff"], ["Rechtersok na de halve marathon", "#ffd166,#ef476f"],
      ["Sok met gat (limited edition)", "#06d6a0,#118ab2"], ["Kerstsok 🎄 nog nooit gewassen", "#e63946,#2a9d8f"],
      ["Tennissok, ASMR-versie", "#f4a261,#e76f51"], ["Sok die ik kwijt ben 👀", "#8338ec,#3a86ff"]
    ].map(function (p) {
      return '<div class="okpost" style="background:linear-gradient(135deg,' + p[1] + ')"><span class="oksock">🧦</span>' +
        '<div class="oklock"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg></div>' +
        '<div class="okcap">' + esc(p[0]) + '</div></div>';
    }).join("");
    var ov = document.createElement("div");
    ov.className = "okpage";
    ov.innerHTML =
      '<div class="oktop"><button class="okback" aria-label="Terug"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4 7 12l8 8"/></svg></button>' +
        '<div class="oklogo">only<b>socks</b> 🧦</div><span></span></div>' +
      '<div class="okscroll">' +
        '<div class="okbanner"><span>🧦</span><span>🧦</span><span>🧦</span><span>🧦</span><span>🧦</span></div>' +
        '<div class="okprof"><div class="okav" style="' + pic(r.avatar || "hireme.jpg", 0) + '"></div>' +
          '<div class="okname">Kasper <span class="okv">✓</span></div><div class="okhandle">@kaspers.sokken · enkel voeten</div>' +
          '<div class="okstats"><b>6</b> sokken <i>·</i> <b>2</b> voeten <i>·</i> <b>0</b> fans</div>' +
          '<p class="okbio">Exclusieve content van mijn sokken. Gedragen. Ongewassen. 100% authentiek. Geen gezichten, geen schoenen, geen spijt. 🧦</p></div>' +
        '<div class="oksub"><div><b>ABONNEER</b><span>Eerste maand gratis bij elke goeie mop</span></div><button class="okbuy">€0,49 / maand</button></div>' +
        '<div class="oktabs"><span class="on">6 posts</span><span>0 video\'s</span><span>1 geur</span></div>' +
        '<div class="okgrid">' + posts + '</div>' +
        '<p class="okfoot">Dit is een parodie. Er zijn geen sokken beschadigd tijdens het maken van deze pagina.</p>' +
      '</div>';
    document.body.appendChild(ov);
    void ov.offsetWidth; ov.classList.add("open");
    function close() { ov.classList.remove("open"); setTimeout(function () { ov.remove(); }, 300); }
    ov.querySelector(".okback").addEventListener("click", close);
    ov.querySelector(".okbuy").addEventListener("click", function () {
      var m = document.createElement("div"); m.className = "okmodal";
      m.innerHTML = '<div><div class="okm1">😬</div><b>Betaling geweigerd</b><p>Je bank vond dit "een rare uitgave voor een dinsdagavond". Probeer het opnieuw na het wassen.</p><button>Oké, sorry</button></div>';
      ov.appendChild(m); m.querySelector("button").addEventListener("click", function () { m.remove(); });
    });
    ["touchmove", "wheel"].forEach(function (t) { ov.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  }

  window.openSokken = openSokken;

  window.REELS.forEach(function (r, i) {
    if (r.type === "suggest") { feed.appendChild(buildSuggest(r)); return; }
    if (r.type === "end") { feed.appendChild(buildEnd(r)); return; }
    var el = document.createElement("section");
    el.className = "reel";
    el.innerHTML =
      (r.image
        ? '<img class="media" alt="" src="videos/' + esc(r.image) + '?v=' + (window.VIDEO_VERSION || 1) + '">'
        : '<video playsinline webkit-playsinline loop preload="auto" data-src="videos/' + esc(r.src) + '"></video>') +
      '<div class="ph">Deze video kon niet laden. Herlaad de pagina om het opnieuw te proberen.</div>' +
      '<div class="bigheart">' + ICON.heart.replace('fill="none" stroke="#fff"', 'fill="#ff3040" stroke="#ff3040"') + '</div>' +
      '<div class="flash"></div>' +
      '<div class="actions">' +
        '<button class="act like">' + ICON.heart + '<span>' + esc(r.likes || "") + '</span></button>' +
        '<button class="act">' + ICON.comment + '<span>' + esc(r.comments || "") + '</span></button>' +
        '<button class="act">' + ICON.repost + '<span>' + esc(r.reposts || "") + '</span></button>' +
        '<button class="act">' + ICON.send + '<span>' + esc(r.shares || "") + '</span></button>' +
        '<button class="act menu">' + ICON.menu + '</button>' +
      '</div>' +
      '<div class="meta">' +
        (r.cta ? '<div class="cta" style="background:' + esc(r.ctaColor || "#d94848") + '"><span>' + esc(r.cta) + '</span>' + ICON.ext + '</div>' : '') +
        (r.reposter ? '<div class="reposter" style="' + pic(r.reposter, i) + '"><i>' + ICON.repost + '</i></div>' : '') +
        '<div class="who"><div class="avatar' + (r.ring ? ' ring' : '') + (r.duoAvatar ? ' duo' : '') + '" style="' + pic(r.duoAvatar || r.avatar, i) + '"></div>' +
          '<div class="whocol"><div class="wholine"><span class="name">' + esc(r.user) + (r.collab ? ' <em>en</em> ' + esc(r.collab) : '') + '</span>' + (r.verified ? BADGE : '') +
          (r.follow ? '<button class="follow">Volgen</button>' : '') + '</div>' +
          (r.music ? '<div class="music">' + ICON.note + '<span>' + esc(r.music) + '</span></div>' : '') +
          '</div></div>' +
        (r.image
          ? '<div class="caprow"><div class="caption">' + esc(r.caption) + '</div>' + (r.sponsored ? '<span class="spons">Gesponsord</span>' : '') + '</div>'
          : '<div class="caption">' + esc(r.caption) + '</div>') +
        (r.likedBy ? '<div class="row"><div class="followed liked"><span class="minis">' +
            (r.likedAvatars || [r.likedBy]).slice(0, 3).map(function (n, k) { return '<i style="' + pic(KNOWN[n] || n, i + k + 4) + '"></i>'; }).join("") +
            '</span><span><b>' + esc(r.likedBy) + '</b> en <b>' + esc(r.likedOthers || "") + ' anderen</b> vinden dit leuk</span></div></div>' : '') +
        ((!r.likedBy && (r.followedBy || (r.sponsored && !r.image))) ?
          '<div class="row">' +
            (r.followedBy ? '<div class="followed"><div class="mini" style="' + pic(r.followedByAvatar || KNOWN[r.followedBy], i + 3) + '"></div><span>Gevolgd door <b>' + esc(r.followedBy) + '</b>' +
              (r.others ? ' en ' + esc(r.others) + ' anderen' : '') + '</span></div>' : '') +
            (r.sponsored && !r.image ? '<span class="spons">Gesponsord</span>' : '') +
          '</div>' : '') +
      '</div>' +
      (r.image ? '' : '<div class="athumb" style="' + pic(r.audioThumb || r.avatar, i) + '"></div>' +
      '<div class="progress"><i></i></div>');
    if (r.image) el.classList.add("ad");
    if (r.commentBar) {
      el.classList.add("cbar");
      el.insertAdjacentHTML("beforeend",
        '<svg class="cback" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2 7 12l10 10"/></svg>' +
        '<svg class="cplus" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"><path d="M12 2v20M2 12h20"/></svg>' +
        '<div class="cfoot"><div class="cpill">Opmerking toevoegen...</div></div>');
    }
    feed.appendChild(el);
    if (r.tags) addTags(el, r);
    setup(el, r);
  });

  // producttags op een reclamebeeld: tik = paneel onderaan, zoals in de echte app
  function addTags(el, r) {
    var W = r.imageSize[0], H = r.imageSize[1];
    var spots = r.tags.map(function (t) {
      var b = document.createElement("button");
      b.className = "ptag"; b.setAttribute("aria-label", t.name);
      b.addEventListener("click", function (e) { e.stopPropagation(); openSheet(r, t); });
      el.appendChild(b);
      return b;
    });
    function place() {
      // zelfde uitsnede als object-fit: cover
      var w = el.clientWidth, h = el.clientHeight, s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = (h - H * s) / 2;
      spots.forEach(function (b, i) {
        var q = r.tags[i].box;   // [links, boven, rechts, onder] in pixels van de afbeelding
        b.style.left = (ox + q[0] * s - 6) + "px"; b.style.top = (oy + q[1] * s - 8) + "px";
        b.style.width = ((q[2] - q[0]) * s + 12) + "px"; b.style.height = ((q[3] - q[1]) * s + 16) + "px";
      });
    }
    if (window.ResizeObserver) new ResizeObserver(place).observe(el); else setTimeout(place, 0);
  }

  var sheet = null;
  function closeSheet() {
    if (!sheet) return;
    var s = sheet; sheet = null;
    s.classList.remove("open");
    setTimeout(function () { s.remove(); }, 300);
  }
  function openSheet(r, t) {
    closeSheet();
    var k = 84 / 560;   // uitsnede van 560 px rond het shirt
    sheet = document.createElement("div");
    sheet.className = "sheet";
    sheet.innerHTML =
      '<div class="panel">' +
        '<i class="grip"></i>' +
        '<div class="prod">' +
          '<div class="thumb" style="background-image:url(\'videos/' + esc(r.thumbImage || r.image) + '?v=' + (window.VIDEO_VERSION || 1) + '\');background-size:' +
            (r.imageSize[0] * k) + 'px;background-position:' + (-(t.center[0] - 280) * k) + 'px ' + (-(t.center[1] - 280) * k) + 'px"></div>' +
          '<div><div class="pname">' + esc(t.product) + '</div><div class="price">' + esc(t.price) + '</div><div class="shop">' + esc(r.user) + '</div></div>' +
        '</div>' +
        '<div class="sizes"><span>S</span><span>M</span><span class="on">L</span><span>XL</span></div>' +
        '<button class="buy" style="background:' + esc(r.ctaColor) + '">Bekijk op website</button>' +
      '</div>';
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet || e.target.closest(".grip")) closeSheet();
      var s = e.target.closest(".sizes span");
      if (s) Array.prototype.forEach.call(sheet.querySelectorAll(".sizes span"), function (x) { x.classList.toggle("on", x === s); });
    });
    var startY = null;
    sheet.addEventListener("pointerdown", function (e) { startY = e.clientY; });
    sheet.addEventListener("pointerup", function (e) { if (startY !== null && e.clientY - startY > 60) closeSheet(); startY = null; });
    sheet.addEventListener("touchmove", function (e) { e.preventDefault(); }, { passive: false });
    sheet.addEventListener("touchend", function (e) { if (startY !== null && e.changedTouches[0].clientY - startY > 60) closeSheet(); });
    document.body.appendChild(sheet);
    void sheet.offsetWidth;
    sheet.classList.add("open");
  }
  feed.addEventListener("scroll", closeSheet, { passive: true });

  function buildSuggest(r) {
    var el = document.createElement("section");
    el.className = "reel suggest";
    var cards = (r.people || []).map(function (p, k) {
      return '<div class="scard">' +
        '<button class="sx" aria-label="Sluiten"><svg viewBox="0 0 24 24" fill="none" stroke="#a8a8a8" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '<div class="sav" style="' + pic(p.avatar, k + 2) + '"></div>' +
        '<div class="sname">' + esc(p.name) + '</div>' +
        '<div class="suser">' + esc(p.user) + '</div>' +
        '<div class="ssub">' + esc(p.sub || "") + '</div>' +
        '<button class="sfollow">Volgen</button>' +
      '</div>';
    }).join("");
    el.innerHTML =
      '<div class="sbox">' +
        '<div class="shead"><div><div class="stitle">' + esc(r.title || "") + '</div>' +
        '<div class="ssubtitle">' + esc(r.subtitle || "") + '</div></div>' +
        '<span class="sall">Alles bekijken</span></div>' +
        '<div class="srow">' + cards + '</div>' +
      '</div>';
    Array.prototype.forEach.call(el.querySelectorAll(".sfollow"), function (b) {
      b.addEventListener("click", function () { b.classList.toggle("on"); b.textContent = b.classList.contains("on") ? "Volgend" : "Volgen"; });
    });
    Array.prototype.forEach.call(el.querySelectorAll(".sx"), function (b) {
      b.addEventListener("click", function () { var c = b.parentNode; c.style.transition = "opacity .25s,transform .25s"; c.style.opacity = 0; c.style.transform = "scale(.9)"; setTimeout(function () { c.remove(); }, 250); });
    });
    return el;
  }

  function setup(el, r) {
    var img = el.querySelector("img.media");
    if (img) img.addEventListener("error", function () { el.classList.add("novideo"); });
    var v = el.querySelector("video") || { pause: function () {}, play: function () { return Promise.resolve(); }, addEventListener: function () {}, getAttribute: function () { return null; }, muted: false };
    var bar = el.querySelector(".progress i");
    var heartBtn = el.querySelector(".act.like");
    var big = el.querySelector(".bigheart");
    var flash = el.querySelector(".flash");

    var tries = 0;
    v.addEventListener("error", function () {
      if (tries++ < 3 && v.getAttribute("data-src")) {
        setTimeout(function () { v.removeAttribute("src"); stream(v); if (el._active) el._play(); }, 900 * tries);
      } else el.classList.add("novideo");
    });
    el._bar = bar; el._video = v; el._fullBar = !!r.fullBar;

    // likes: getal telt 1 op bij een like (alleen bij gewone getallen zoals 4 of 2.285, niet bij 48,2K)
    var likeSpan = heartBtn.querySelector("span"), likeBase = likeSpan ? likeSpan.textContent : "";
    function likeText(on) {
      if (!/^\d{1,3}(\.\d{3})*$/.test(likeBase)) return likeBase;
      var n = parseInt(likeBase.replace(/\./g, ""), 10) + (on ? 1 : 0);
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    function setLike(on) {
      if (likeSpan) likeSpan.textContent = likeText(on);
      heartBtn.classList.toggle("on", on);
      heartBtn.classList.remove("pop"); void heartBtn.offsetWidth; if (on) heartBtn.classList.add("pop");
    }
    heartBtn.addEventListener("click", function (e) { e.stopPropagation(); setLike(!heartBtn.classList.contains("on")); });

    var fb = el.querySelector(".follow");
    if (fb) fb.addEventListener("click", function (e) { e.stopPropagation(); fb.classList.toggle("on"); fb.textContent = fb.classList.contains("on") ? "Volgend" : "Volgen"; });
    Array.prototype.forEach.call(el.querySelectorAll(".act:not(.like)"), function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); }); });

    function showFlash() {
      flash.innerHTML = muted ? ICON.off : ICON.on;
      flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
    }

    // tik = geluid aan/uit · dubbel tik = like · vasthouden = pauze
    var downT = 0, downX = 0, downY = 0, hold = null, held = false, lastTap = 0, tapTimer = null;
    el.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".actions,.follow,.nav,.top,.ptag")) return;
      downT = Date.now(); downX = e.clientX; downY = e.clientY; held = false;
      hold = setTimeout(function () { held = true; el._held = true; v.pause(); }, 350);
    });
    // wie sleept (met de muis) wil scrollen, niet pauzeren
    el.addEventListener("pointermove", function (e) {
      if (downT && !held && Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 12) clearTimeout(hold);
    });
    function end(e, cancelled) {
      clearTimeout(hold);
      if (held) { held = false; el._held = false; v.play().catch(function () {}); return; }
      if (cancelled || !downT) { downT = 0; return; }
      var moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
      var dt = Date.now() - downT; downT = 0;
      if (moved > 12 || dt > 350) return;
      if (skipTap) { skipTap = false; return; }
      var now = Date.now();
      if (now - lastTap < 300) {
        clearTimeout(tapTimer); lastTap = 0;
        setLike(true);
        big.classList.remove("go"); void big.offsetWidth; big.classList.add("go");
      } else {
        lastTap = now;
        tapTimer = setTimeout(function () {
          muted = !muted; applyMute(); showFlash();
        }, 300);
      }
    }
    el.addEventListener("pointerup", function (e) { end(e, false); });
    el.addEventListener("pointercancel", function (e) { end(e, true); });

    // zodra een reel in beeld schuift: alvast stil laten lopen, het geluid volgt in _play
    el._pre = function () {
      if (el._active || el._rolling || el._left || !v.getAttribute("src")) return;
      el._rolling = true;
      v.muted = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () { el._rolling = false; });
    };
    el._play = function () {
      if (!v.getAttribute("src")) {
        if (!v.getAttribute("data-src") || v === first) return;
        stream(v);                                  // nog niet ingeladen: deze krijgt voorrang
      }
      el._rolling = false;
      v.muted = muted;
      var p = v.play();
      if (p && p.catch) p.catch(function () {
        // autoplay met geluid geweigerd -> stil starten
        if (!el._active) return;
        if (!muted) { muted = true; autoMuted = true; showStart(); }
        v.muted = true;
        v.play().catch(function () { needsKick = true; });
      });
    };
    el._pause = function () {
      el._rolling = false;
      el._left = true;      // net weggeswipet: niet opnieuw starten tot het scrollen stopt
      v.pause();
      // terugspoelen gebeurt al buiten beeld, zodat de video bij terugkomen meteen kan starten
      setTimeout(function () { if (!el._active && !el._rolling) { try { v.currentTime = 0; } catch (e) {} if (el._bar) el._bar.style.width = "0"; } }, 350);
    };
  }

  function applyMute() {
    Array.prototype.forEach.call(document.querySelectorAll("video"), function (v) { v.muted = muted; });
  }

  // alle video's vooraf volledig inladen (eerst de eerste, dan de rest op volgorde)
  var VV = window.VIDEO_VERSION || 1;
  function vurl(v) { return v.getAttribute("data-src") + "?v=" + VV; }
  // rechtstreeks afspelen terwijl hij nog binnenkomt (geen wachttijd tot het hele bestand er is)
  function stream(v) {
    if (v.getAttribute("src")) return;
    v.preload = "auto";
    v.src = vurl(v) + "#t=0.001";
  }
  function fromCache(v) {
    if (!window.caches) return Promise.resolve(null);
    return caches.match(vurl(v)).then(function (r) { return r ? r.blob() : null; }).catch(function () { return null; });
  }
  function useBlob(v, b) {
    if (v.getAttribute("src")) return;              // speelt intussen al rechtstreeks
    v.src = URL.createObjectURL(b) + "#t=0.001";    // eerste beeld meteen tonen
    v.load();
    if (blessed) { blessed = false; }
    var sec = v.closest(".reel");
    if (sec && sec._active) sec._play();
  }
  function loadOne(v) {
    if (v.getAttribute("src")) return Promise.resolve();
    return fetch(vurl(v)).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.blob();
    }).then(function (b) { useBlob(v, b); }).catch(function () { stream(v); });
  }
  // wachten tot een rechtstreeks spelende video genoeg binnen heeft, dan pas de rest ophalen
  function buffered(v) {
    return new Promise(function (ok) {
      var n = 0, t = setInterval(function () {
        var b = v.buffered, d = v.duration, e = b && b.length ? b.end(b.length - 1) : 0;
        if (v.error || (d && e >= Math.min(d - 0.5, v.currentTime + 12)) || ++n > 40) { clearInterval(t); ok(); }
      }, 250);
    });
  }
  var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-src]"));
  var first = vids[0];
  if (first) {
    fromCache(first).then(function (b) {
      if (b) { useBlob(first, b); return; }
      stream(first);
      var sec = first.closest(".reel"); if (sec && sec._active) sec._play();
      return buffered(first);
    }).then(function () {
      return vids.slice(1).reduce(function (p, v) { return p.then(function () { return loadOne(v); }); }, Promise.resolve());
    }).then(function () {
      // alles wat rechtstreeks speelde alsnog bewaren, dan opent de app de volgende keer meteen
      if (navigator.serviceWorker && navigator.serviceWorker.controller) vids.reduce(function (p, v) {
        return p.then(function () { return /^blob:/.test(v.src) ? null : fetch(vurl(v)).then(function (r) { return r.blob(); }).catch(function () {}); });
      }, Promise.resolve());
    });
  }

  // cache zodat een volgende keer openen meteen uit het toestel laadt
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  // kop bovenaan verbergen zolang er gescrold wordt
  var scrollT = null;
  feed.addEventListener("scroll", function () {
    document.body.classList.add("scrolling");
    clearTimeout(scrollT);
    scrollT = setTimeout(function () { document.body.classList.remove("scrolling"); }, 160);
  }, { passive: true });

  // de volgende (of vorige) reel start bij de eerste pixel die in beeld komt
  var settleT = null;
  function settle() {
    Array.prototype.forEach.call(feed.children, function (sec) {
      if (sec._rolling && !sec._active) sec._pause();
      sec._left = false;
    });
  }
  feed.addEventListener("scroll", function () {
    clearTimeout(settleT); settleT = setTimeout(settle, 200);
    var h = feed.clientHeight, pos = feed.scrollTop / h, a = Math.floor(pos), off = pos - a;
    if (off < 0.004 || off > 0.996) return;
    [a, a + 1].forEach(function (i) { var sec = feed.children[i]; if (sec && sec._pre) sec._pre(); });
  }, { passive: true });

  // speel alleen de reel die in beeld is
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.intersectionRatio >= 0.5) {
        if (!en.target._active) { en.target._active = true; document.body.classList.toggle("cbar-on", en.target.classList.contains("cbar")); en.target._play && en.target._play(); }
      } else if (en.target._active || !en.isIntersecting) { en.target._active = false; en.target._pause && en.target._pause(); }
    });
  }, { threshold: [0, 0.5, 1] });
  Array.prototype.forEach.call(document.querySelectorAll(".reel"), function (r) { io.observe(r); });

  // eerste aanraking ontgrendelt geluid op toestellen die autoplay met geluid blokkeren
  var blessed = false;
  function bless() {
    if (blessed) return; blessed = true;
    Array.prototype.forEach.call(document.querySelectorAll("video"), function (v) {
      var sec = v.closest(".reel");
      if (!v.getAttribute("src") || (sec && (sec._active || sec._rolling))) return;
      var wasMuted = v.muted; v.muted = true;
      var p = v.play();
      if (p && p.then) p.then(function () { if (sec && (sec._active || sec._rolling)) return; v.pause(); try { v.currentTime = 0; } catch (e) {} v.muted = wasMuted; }).catch(function () {});
    });
  }
  function kickActive() {
    Array.prototype.forEach.call(document.querySelectorAll(".reel"), function (sec) { if (sec._active && sec._play) sec._play(); });
  }
  function unlock(e) {
    if (e && e.type !== "scroll") bless();
    if (needsKick) { needsKick = false; kickActive(); }
    if (!autoMuted) return;
    autoMuted = false; muted = false;
    if (e && e.type !== "scroll") skipTap = true;   // deze eerste tik niet ook als "geluid uit" tellen
    Array.prototype.forEach.call(document.querySelectorAll("video"), function (v) {
      v.muted = false;
      var sec = v.closest(".reel");
      if (sec && sec._active) v.play().catch(function () {});
    });
  }
  ["touchend", "click", "pointerup", "keydown"].forEach(function (t) { document.addEventListener(t, unlock, true); });
  // startscherm "Tik om te starten" als de browser geen geluid toelaat zonder tik
  // (niet in de beginscherm-app op iPhone: daar zet de eerste aanraking het geluid aan)
  var startEl = null;
  function isStandalone() { return window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches); }
  function showStart() {
    if (startEl || isStandalone()) return;
    startEl = document.createElement("div");
    startEl.className = "startscr";
    startEl.innerHTML = '<button class="startbtn" aria-label="Start met geluid">' +
      '<svg viewBox="0 0 24 24" fill="#111"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></button>' +
      '<div class="starttxt">Tik om te starten</div><div class="startsub">🔊 met geluid</div>';
    document.body.appendChild(startEl);
    hideSplash();
    startEl.addEventListener("click", function (e) {
      e.stopPropagation();
      unlock({ type: "click" }); skipTap = false;
      hideStart(true);
    });
  }
  function hideStart(restart) {
    if (!startEl) return;
    var s = startEl; startEl = null;
    s.classList.add("gone"); setTimeout(function () { s.remove(); }, 300);
    if (restart) Array.prototype.forEach.call(document.querySelectorAll(".reel"), function (sec) {
      if (sec._active && sec._video) { sec._video.currentTime = 0; sec._video.play().catch(function () {}); }
    });
  }
  // vanuit de tafelpagina (spatie/klik buiten de gsm): geluid aanzetten
  window.unlockSound = function () { unlock({ type: "keydown" }); skipTap = false; hideStart(true); };
  feed.addEventListener("scroll", function () { if (autoMuted) setTimeout(function () { unlock({ type: "scroll" }); }, 0); }, { passive: true });

  // laadscherm (staat al in index.html) weghalen zodra er iets te zien of te tikken valt
  function hideSplash() {
    var s = document.getElementById("splash"); if (!s) return;
    s.id = ""; s.classList.add("gone"); setTimeout(function () { s.remove(); }, 350);
  }
  if (first) ["playing", "loadeddata"].forEach(function (n) { first.addEventListener(n, hideSplash); });
  setTimeout(function () { if (document.getElementById("splash")) { hideSplash(); if (first && first.paused) showStart(); } }, 6000);

  // voortgangsbalk elke frame bijwerken (vloeiend zoals in de echte app)
  (function tick() {
    Array.prototype.forEach.call(document.querySelectorAll(".reel"), function (sec) {
      if (!sec._active || !sec._video || !sec._bar) { sec._elapsed = 0; sec._lastT = null; return; }
      var v = sec._video;
      // draaiend wieltje als de video nog moet laden
      var wait = !!v.getAttribute("data-src") && v.readyState < 3 && !sec.classList.contains("novideo") && !startEl;
      if (!wait) sec._waitT = 0; else if (!sec._waitT) sec._waitT = Date.now();
      sec.classList.toggle("loading", wait && Date.now() - sec._waitT > 250);
      if (v.duration) {
        // voortgang: het einde van de video staat op PROGRESS_END (bv. de helft), zodat de balk nooit vol raakt
        var t = v.currentTime, d = v.duration;
        if (sec._lastT == null || sec._elapsed == null) { sec._elapsed = t; }
        else { var dt = t - sec._lastT; if (dt < -d / 2) dt += d; if (dt > 0 && dt < 1) sec._elapsed += dt; }
        sec._lastT = t;
        var x = sec._elapsed / d, end = window.PROGRESS_END || 0.5, f;
        f = x <= 1 ? end * x : end + (0.95 - end) * (1 - Math.exp(-(x - 1) * 1.5));
        if (sec._fullBar) f = Math.min(1, t / Math.max(0.1, d - 0.05));   // balk loopt gelijk met de video en is vol op het einde
        sec._bar.style.width = (f * 100) + "%";
      }
      // vastgelopen? opnieuw proberen
      if (v.paused && !sec._held && v.readyState >= 2 && !document.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    requestAnimationFrame(tick);
  })();
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kickActive(); });

  // geen zoom of rubber-band
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
})();
