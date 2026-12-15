(function () {
  var feed = document.getElementById("feed");
  var muted = false;            // eerst proberen met geluid, anders valt hij terug op stil
  var soundTried = false;

  var ICON = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round"><path d="M12 20.4S3.4 15.2 3.4 8.9A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.6 2.3c0 6.300-8.600 11.500-8.600 11.500z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M20.4 12a8.400 8.400 0 0 1-12.100 7.500L3.600 20.600l1.200-4.400A8.400 8.400 0 1 1 20.400 12z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3.500-18 7 7 2.500 2.500 7z"/><path d="m10 13 4.500-4.500"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="#fff"><circle cx="5" cy="12" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="19" cy="12" r="1.700"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M9 3v12.200A3.600 3.600 0 1 0 11 18.400V8h7V3z"/></svg>',
    on: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9.500v5h3.500L11.500 19V5L6.500 9.500zM14.500 8.500a5 5 0 0 1 0 7M17 6a8.500 8.500 0 0 1 0 12" stroke="#fff" stroke-width="1.800" stroke-linecap="round" fill-opacity="1"/></svg>',
    off: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 9.500v5h3.500L11.500 19V5L6.500 9.500z"/><path d="m15 9.500 5 5m0-5-5 5" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>'
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  window.REELS.forEach(function (r, i) {
    var el = document.createElement("section");
    el.className = "reel";
    var avatarStyle = r.avatar
      ? "background-image:url('videos/" + esc(r.avatar) + "')"
      : "background-image:linear-gradient(135deg,hsl(" + ((i * 57 + 200) % 360) + ",70%,55%),hsl(" + ((i * 57 + 260) % 360) + ",70%,45%))";
    el.innerHTML =
      '<video playsinline webkit-playsinline loop preload="auto" src="videos/' + esc(r.src) + '"></video>' +
      '<div class="ph">Zet <b>&nbsp;' + esc(r.src) + '&nbsp;</b> in de map &ldquo;videos&rdquo;</div>' +
      '<div class="bigheart">' + ICON.heart.replace('fill="none" stroke="#fff"', 'fill="#ff3040" stroke="#ff3040"') + '</div>' +
      '<div class="flash"></div>' +
      '<div class="actions">' +
        '<button class="act like">' + ICON.heart + '<span>' + esc(r.likes) + '</span></button>' +
        '<button class="act">' + ICON.comment + '<span>' + esc(r.comments) + '</span></button>' +
        '<button class="act">' + ICON.send + '<span>' + esc(r.shares) + '</span></button>' +
        '<button class="act">' + ICON.more + '</button>' +
        '<div class="audio-thumb"></div>' +
      '</div>' +
      '<div class="meta">' +
        '<div class="who"><div class="avatar" style="' + avatarStyle + '"></div>' +
          '<span class="name">' + esc(r.user) + '</span>' +
          (r.follow ? '<button class="follow">Volg</button>' : '') + '</div>' +
        '<div class="caption">' + esc(r.caption) + '</div>' +
        '<div class="audio">' + ICON.note + '<span>' + esc(r.audio) + '</span></div>' +
      '</div>' +
      '<div class="progress"><i></i></div>';
    feed.appendChild(el);
    setup(el, r);
  });

  function setup(el, r) {
    var v = el.querySelector("video");
    var bar = el.querySelector(".progress i");
    var heartBtn = el.querySelector(".act.like");
    var big = el.querySelector(".bigheart");
    var flash = el.querySelector(".flash");

    v.addEventListener("error", function () { el.classList.add("novideo"); });
    v.addEventListener("timeupdate", function () { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + "%"; });

    function setLike(on) {
      heartBtn.classList.toggle("on", on);
      heartBtn.classList.remove("pop"); void heartBtn.offsetWidth; if (on) heartBtn.classList.add("pop");
    }
    heartBtn.addEventListener("click", function (e) { e.stopPropagation(); setLike(!heartBtn.classList.contains("on")); });

    var fb = el.querySelector(".follow");
    if (fb) fb.addEventListener("click", function (e) { e.stopPropagation(); fb.classList.toggle("on"); fb.textContent = fb.classList.contains("on") ? "Volgend" : "Volg"; });
    Array.prototype.forEach.call(el.querySelectorAll(".act:not(.like)"), function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); }); });

    function showFlash() {
      flash.innerHTML = muted ? ICON.off : ICON.on;
      flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
    }

    // tik = geluid aan/uit · dubbel tik = like · vasthouden = pauze
    var downT = 0, downX = 0, downY = 0, hold = null, held = false, lastTap = 0, tapTimer = null;
    el.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".actions,.follow")) return;
      downT = Date.now(); downX = e.clientX; downY = e.clientY; held = false;
      hold = setTimeout(function () { held = true; v.pause(); }, 350);
    });
    function end(e, cancelled) {
      clearTimeout(hold);
      if (held) { held = false; v.play().catch(function () {}); return; }
      if (cancelled || !downT) { downT = 0; return; }
      var moved = Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY);
      var dt = Date.now() - downT; downT = 0;
      if (moved > 12 || dt > 350) return;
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

    el._play = function () {
      v.currentTime = 0;
      v.muted = muted;
      var p = v.play();
      if (p && p.catch) p.catch(function () {
        // autoplay met geluid geweigerd -> stil starten
        muted = true; v.muted = true; v.play().catch(function () {});
      });
    };
    el._pause = function () { v.pause(); };
  }

  function applyMute() {
    Array.prototype.forEach.call(document.querySelectorAll("video"), function (v) { v.muted = muted; });
  }

  // speel alleen de reel die in beeld is
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.intersectionRatio >= 0.7) en.target._play && en.target._play();
      else en.target._pause && en.target._pause();
    });
  }, { threshold: [0, 0.7, 1] });
  Array.prototype.forEach.call(document.querySelectorAll(".reel"), function (r) { io.observe(r); });

  // eerste aanraking ontgrendelt geluid op toestellen die autoplay met geluid blokkeren
  document.addEventListener("touchstart", function once() {
    document.removeEventListener("touchstart", once);
    if (muted) return;
    applyMute();
  }, { passive: true });

  // geen zoom of rubber-band
  document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
})();
