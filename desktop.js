// Op een pc: de app in een iPhone op tafel tonen (tafel.html). Op een telefoon verandert er niets.
(function () {
  if (window.top === window.self) {
    var pc = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(display-mode: standalone)").matches;
    if (pc && location.hash !== "#vol") location.replace("tafel.html");
    return;
  }
  // in de iPhone-kader: zelfde veilige marges als op een echte iPhone
  var root = document.documentElement;
  root.classList.add("inphone");
  root.style.setProperty("--safe-t", "54px");
  root.style.setProperty("--safe-b", "34px");

  document.addEventListener("DOMContentLoaded", function () {
    var feed = document.getElementById("feed"), busy = false, last = 0;
    function index() { return Math.round(feed.scrollTop / feed.clientHeight); }
    function go(i) {
      i = Math.max(0, Math.min(feed.children.length - 1, i));
      feed.scrollTo({ top: i * feed.clientHeight, behavior: "smooth" });
    }
    window.step = function (d) {
      if (busy) return false;
      busy = true; go(index() + d);
      setTimeout(function () { busy = false; }, 380);
      return true;
    };
    // één beweging met scrollwiel of touchpad = één reel.
    // Touchpad: kleine stapjes optellen tot het genoeg is, daarna de uitbollende "momentum"-events
    // negeren tot de beweging stopt of er duidelijk een nieuwe veeg begint.
    var acc = 0, accT = 0, locked = false, lockT = 0, lastAbs = 0, idle = null;
    window.wheelStep = function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      var now = Date.now(), dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1), ab = Math.abs(dy);
      clearTimeout(idle);
      idle = setTimeout(function () { locked = false; acc = 0; lastAbs = 0; }, 160);
      if (locked) {
        // nieuwe veeg terwijl de vorige nog uitbolt: delta wordt plots weer groter
        if (now - lockT > 280 && ab > lastAbs * 1.6 + 4) { locked = false; acc = 0; }
        else { lastAbs = ab; return; }
      }
      if (now - accT > 200) acc = 0;
      accT = now; acc += dy; lastAbs = ab;
      if (Math.abs(acc) >= 28 && window.step(acc > 0 ? 1 : -1)) {
        locked = true; lockT = now; acc = 0;
      }
    };
    feed.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault(); window.wheelStep(e);
    }, { passive: false });
    document.addEventListener("keydown", function (e) {
      if (/Arrow(Up|Down)|^ $/.test(e.key)) { e.preventDefault(); window.step(e.key === "ArrowUp" ? -1 : 1); }
    });

    // met de muis slepen, zoals met je duim
    var drag = null;
    feed.addEventListener("dragstart", function (e) { e.preventDefault(); });
    feed.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button,.srow")) return;
      drag = { y: e.clientY, top: feed.scrollTop, i: index(), moved: false };
    });
    addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) < 8) return;
      drag.moved = true;
      feed.style.scrollSnapType = "none";
      feed.scrollTop = drag.top - dy;
    });
    function release(e) {
      if (!drag) return;
      var d = drag, dy = e.clientY - d.y; drag = null;
      if (!d.moved) return;
      go(d.i + (Math.abs(dy) > 60 ? (dy < 0 ? 1 : -1) : 0));
      setTimeout(function () { feed.style.scrollSnapType = ""; }, 500);
    }
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);

    // "Voorgesteld voor jou": kaartjes opzij bekijken (pijltjes links/rechts of slepen met de muis)
    function activeRow() {
      var el = feed.children[index()];
      return el ? el.querySelector(".srow") : null;
    }
    window.rowInfo = function () {
      var r = activeRow(); if (!r) return null;
      var b = r.getBoundingClientRect(); return { top: b.top, height: b.height };
    };
    window.hstep = function (d) {
      var r = activeRow(); if (!r) return false;
      var card = r.querySelector(".scard"), w = card ? card.offsetWidth + 8 : 184;
      r.scrollBy({ left: d * w, behavior: "smooth" });
      return true;
    };
    document.addEventListener("keydown", function (e) {
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && window.hstep(e.key === "ArrowRight" ? 1 : -1)) e.preventDefault();
    });
    var hd = null;
    feed.addEventListener("pointerdown", function (e) {
      var r = e.target.closest(".srow");
      if (!r || e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button")) return;
      hd = { r: r, x: e.clientX, left: r.scrollLeft, moved: false };
    });
    addEventListener("pointermove", function (e) {
      if (!hd) return;
      var dx = e.clientX - hd.x;
      if (!hd.moved && Math.abs(dx) < 6) return;
      hd.moved = true; hd.r.style.scrollSnapType = "none"; hd.r.scrollLeft = hd.left - dx;
    });
    addEventListener("pointerup", function () {
      if (!hd) return;
      var r = hd.r, card = r.querySelector(".scard"), w = card ? card.offsetWidth + 8 : 184; hd = null;
      r.scrollTo({ left: Math.round(r.scrollLeft / w) * w, behavior: "smooth" });
      setTimeout(function () { r.style.scrollSnapType = ""; }, 450);
    });
  });
})();
