(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  root.setAttribute("data-theme", saved || "dark");

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });
  document.getElementById("year").textContent = new Date().getFullYear();

  // Hero animation: laser beams plus drifting photon wave packets.
  var canvas = document.getElementById("laser-canvas");
  if (!canvas) return; // pages without the hero animation
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var w, h, dpr, packets = [], beams = [];

  function css(name) { return getComputedStyle(root).getPropertyValue(name).trim(); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    packets = [];
    for (var i = 0; i < 9; i++) packets.push(spawn(true));
  }

  function spawn(initial) {
    return {
      x: initial ? Math.random() * w : -80,
      y: Math.random() * h,
      len: 50 + Math.random() * 60,
      amp: 6 + Math.random() * 10,
      k: 0.15 + Math.random() * 0.2,
      v: 0.5 + Math.random() * 1.2,
      hue: Math.random() < 0.5 ? 1 : 2
    };
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    var c1 = css("--c1"), c2 = css("--c2");
    var light = root.getAttribute("data-theme") === "light";
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";


    packets.forEach(function (p, i) {
      ctx.strokeStyle = p.hue === 1 ? c1 : c2;
      ctx.lineWidth = 2;
      for (var s = 0; s < p.len; s += 2) {
        var env = Math.sin((s / p.len) * Math.PI);
        ctx.globalAlpha = env * (light ? 0.6 : 0.75);
        ctx.beginPath();
        var x0 = p.x + s, x1 = p.x + s + 2;
        ctx.moveTo(x0, p.y + Math.sin((x0 - t * 0.02) * p.k) * p.amp * env);
        ctx.lineTo(x1, p.y + Math.sin((x1 - t * 0.02) * p.k) * p.amp * env);
        ctx.stroke();
      }
      if (!reduce) p.x += p.v;
      if (p.x > w + 20) packets[i] = spawn(false);
    });
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", function () { resize(); if (reduce) draw(0); });
  resize();
  if (reduce) draw(0); else requestAnimationFrame(draw);
  // Redraw immediately on theme change when animation is paused.
  document.getElementById("theme-toggle").addEventListener("click", function () { if (reduce) draw(0); });
})();
