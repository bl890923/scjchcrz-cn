/* v10 交互：首页通栏幻灯、内页图带、表单校验 */
(function () {
  "use strict";

  /* ---------- 首页通栏幻灯（推入切换） ---------- */
  var hero = document.querySelector("[data-hero]");
  if (hero) {
    var track = hero.querySelector(".hero-track");
    var slides = [].slice.call(hero.querySelectorAll(".hero-slide"));
    var axis = [].slice.call(hero.querySelectorAll(".hero-axis button"));
    var segs = [].slice.call(hero.querySelectorAll(".hero-segs button"));
    var nowEl = document.getElementById("heroNow");
    var bigEl = document.getElementById("heroBig");
    var n = slides.length, cur = 0, timer = null, paused = false;
    var DUR = 7200;

    function markSegs(i) {
      segs.forEach(function (b, k) {
        b.classList.remove("on", "done");
        void b.offsetWidth;
        if (k < i) b.classList.add("done");
        if (k === i) b.classList.add("on");
      });
    }

    function paint(i, animate) {
      cur = (i + n) % n;
      track.style.transition = animate === false ? "none" : "";
      track.style.transform = "translateX(" + (-cur * 100) + "%)";
      slides.forEach(function (s, k) { s.classList.toggle("on", k === cur); });
      axis.forEach(function (b, k) {
        b.classList.toggle("on", k === cur);
        b.setAttribute("aria-current", k === cur ? "true" : "false");
      });
      if (nowEl) nowEl.textContent = ("0" + (cur + 1)).slice(-2);
      if (bigEl) bigEl.textContent = ("0" + (cur + 1)).slice(-2);
      markSegs(cur);
      if (animate === false) requestAnimationFrame(function () { track.style.transition = ""; });
    }

    function play() {
      stop();
      timer = setInterval(function () { paint(cur + 1); }, DUR);
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    function go(i) { paint(i); if (!paused) play(); }

    axis.forEach(function (b, k) { b.addEventListener("click", function () { go(k); }); });
    segs.forEach(function (b, k) { b.addEventListener("click", function () { go(k); }); });

    hero.addEventListener("mouseenter", function () { paused = true; stop(); });
    hero.addEventListener("mouseleave", function () { paused = false; play(); });
    hero.addEventListener("focusin", function () { paused = true; stop(); });
    hero.addEventListener("focusout", function () { paused = false; play(); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else if (!paused) play();
    });

    var tx = 0, ty = 0, touched = false;
    hero.addEventListener("touchstart", function (e) {
      tx = e.touches[0].clientX; ty = e.touches[0].clientY; touched = true; stop();
    }, { passive: true });
    hero.addEventListener("touchend", function (e) {
      if (!touched) return;
      touched = false;
      var dx = e.changedTouches[0].clientX - tx;
      var dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) paint(cur + (dx < 0 ? 1 : -1));
      if (!paused) play();
    }, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") paint(cur + 1);
      if (e.key === "ArrowLeft") paint(cur - 1);
    });

    paint(0, false);
    play();
  }

  /* ---------- 内页图带 ---------- */
  [].forEach.call(document.querySelectorAll("[data-strip]"), function (box) {
    var items = [].slice.call(box.querySelectorAll(".strip-i"));
    var dots = [].slice.call(box.querySelectorAll(".strip-dots button"));
    if (items.length < 2) return;
    var i = 0, t = null;
    function show(k) {
      i = (k + items.length) % items.length;
      items.forEach(function (el, j) { el.classList.toggle("on", j === i); });
      dots.forEach(function (d, j) { d.classList.toggle("on", j === i); });
    }
    function run() { stop(); t = setInterval(function () { show(i + 1); }, 4600); }
    function stop() { if (t) { clearInterval(t); t = null; } }
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); run(); }); });
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", run);
    show(0);
    run();
  });

  /* ---------- 表单校验 ---------- */
  var form = document.getElementById("applyForm");
  if (form) {
    var msg = document.getElementById("applyMsg");
    var setMsg = function (txt, cls) {
      if (!msg) return;
      msg.textContent = txt;
      msg.className = "msg" + (cls ? " " + cls : "");
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      ["name", "tel", "city"].forEach(function (k) {
        var el = form.elements[k];
        var bad = !el.value.trim() || (k === "tel" && el.value.replace(/\D/g, "").length < 6);
        el.closest(".fld").classList.toggle("err", bad);
        if (bad) ok = false;
      });
      if (!ok) { setMsg("称呼、回电号码、城市这三项填一下就能回电。", "bad"); return; }
      var tel = form.elements.tel.value.trim();
      setMsg("已记下 " + tel + "，坐席在一个工作日内回电；急事可直接拨 400-999-0004。", "ok");
      form.reset();
    });
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".fld");
      if (f) f.classList.remove("err");
    });
  }

  /* ---------- 问答：同组只开一个 ---------- */
  [].forEach.call(document.querySelectorAll(".qas"), function (box) {
    var all = [].slice.call(box.querySelectorAll("details.qa"));
    all.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        all.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });
})();
