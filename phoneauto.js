// Op gsm: de app scrolt na het starten vanzelf door de reels (zelfde tijden als de hand op pc, zie timing.js).
// Zelf swipen pauzeert het; de knop onderaan laat het verder lopen. index.html#opname = alles zelf bedienen.
(function () {
  if (window.top !== window.self || location.hash === "#opname") return;
  if (!(window.matchMedia && matchMedia("(hover: none)").matches)) return;
  var feed, auto = false, started = false, cur = -1, t = 0, last = 0, swiped = 0, cards = 0, btn;
  function idx() { return Math.round(feed.scrollTop / feed.clientHeight); }
  function takeOver(e) {
    if (!started || !auto || (e.target && e.target.id === "autoresume")) return;
    auto = false; btn.hidden = false;
  }
  function init() {
    feed = document.getElementById("feed"); if (!feed) return;
    btn = document.createElement("button");
    btn.id = "autoresume"; btn.type = "button"; btn.hidden = true; btn.textContent = "▶ Laat het verder scrollen";
    btn.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 96px);z-index:80;border:0;border-radius:24px;background:#fff;color:#111;font:600 14px -apple-system,system-ui,sans-serif;padding:11px 20px;box-shadow:0 6px 20px rgba(0,0,0,.5)";
    document.body.appendChild(btn);
    btn.addEventListener("click", function () { auto = true; cur = -1; btn.hidden = true; });
    ["touchstart", "pointerdown", "wheel", "keydown"].forEach(function (n) { addEventListener(n, takeOver, true); });
    setInterval(tick, 100);
  }
  function tick() {
    if (document.hidden || !window.REELS) return;
    if (!started) {
      var v0 = feed.querySelector("video");
      if (v0 && !v0.paused && v0.currentTime > 0.2 && !document.querySelector(".startscr:not([hidden])")) { started = auto = true; cur = -1; }
      return;
    }
    if (!auto) return;
    var i = idx(), sec = feed.children[i], r = window.REELS[i];
    if (!sec || !r) return;
    if (i !== cur) { cur = i; t = 0; last = 0; swiped = 0; cards = 0; }
    if (r.type === "end") { btn.hidden = true; return; }
    var want = (window.TIMING || {})[r.src || r.image || r.type] || 0, v = sec.querySelector("video"), done;
    if (v) {
      var d = v.duration; if (!d) return;
      var stop = Math.min(want || d, d) - 0.3;
      done = v.currentTime >= stop || v.currentTime < last - 1;
      last = v.currentTime;
    } else {
      t += 0.1; done = t >= (want || 7);
      if (r.type === "suggest" && !cards && t > 0.6) {
        var row = sec.querySelector(".srow");
        if (row) { cards = 1; row.scrollTo({ left: row.scrollWidth, behavior: "smooth" }); }
      }
    }
    if (done && Date.now() - swiped > 1500) {
      swiped = Date.now();
      feed.scrollTo({ top: (i + 1) * feed.clientHeight, behavior: "smooth" });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
