/* glyphs.js — physics drawings that live on the background lattice.
   Each is drawn faintly in the lattice colour, scrolls with the page, and
   lights up when the pointer comes near it (or a click ripple passes over it):
     clock      Z_d clock states of a qudit: the shift X moves the hand, d steps 2, 3, 5, 7
     string     a flux string between a charge pair stretches, then breaks
     tensor     rank-6 tensor, one site of a 3d network: legs glow, neighbours appear
     ket        |ψ⟩ = Σ ψ(s)|s⟩ as amplitudes: bars light up and breathe
     plaquette  lattice links: Wilson loops U_□ light up in turn
     formulas   von Neumann entropy and stabilizer Rényi entropy, with GHZ values
     bloch      Bloch sphere (d = 2): the state vector precesses about z
     bkt        XY spins on a square lattice: a vortex-antivortex pair unbinds at T_BKT
   Place one with <i class="glyph" data-glyph="NAME" aria-hidden="true"></i>;
   the element's box (set in CSS) is where it is drawn. Needs field.js. */
(function () {
  "use strict";
  if (!window.Field) return;
  var F = window.Field, root = document.documentElement;
  var dot = [152, 163, 187], hot = [255, 184, 51], qc = {}, inkDark = [11, 15, 24];
  var light = false;
  var SERIF = '"Source Serif 4", Georgia, serif', SANS = '"IBM Plex Sans", system-ui, sans-serif';

  function rgb(hex) {
    hex = hex.trim().replace("#", "");
    if (hex.length === 3) hex = hex.replace(/./g, "$&$&");
    var n = parseInt(hex, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function readColors() {
    var cs = getComputedStyle(root);
    var trip = function (k, fb) {
      var v = cs.getPropertyValue(k).split(",").map(parseFloat);
      return v.length === 3 && !v.some(isNaN) ? v : fb;
    };
    dot = trip("--dot", dot); hot = trip("--dot-hot", hot);
    light = root.getAttribute("data-theme") === "light";
    qc = light ? { r: rgb("#d7263d"), g: rgb("#138a4a"), b: rgb("#2463d6") }
               : { r: rgb("#ff5f6d"), g: rgb("#3ad37e"), b: rgb("#5aa7ff") };
  }
  function mixc(a, b, t) { return Math.round(a[0] + (b[0] - a[0]) * t) + "," + Math.round(a[1] + (b[1] - a[1]) * t) + "," + Math.round(a[2] + (b[2] - a[2]) * t); }
  // faint lattice colour at e = 0, gold at e = 1
  var IDLE = 2.2;   // how strongly the drawings show before they are lit
  function col(e, a0, a1) {
    var b = Math.min(0.86, a0 * IDLE * (light ? 1.12 : 1)), top = Math.max(a1, b);
    return "rgba(" + mixc(dot, hot, e) + "," + Math.min(1, b + (top - b) * e).toFixed(3) + ")";
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")"; }

  // a line of math: parts are [text, mode], mode: r roman, i italic, sub, isub, sup
  function rich(c, x, y, parts, size, align) {
    var fonts = parts.map(function (p) {
      var small = p[1] === "sub" || p[1] === "isub" || p[1] === "sup";
      var it = p[1] === "i" || p[1] === "isub";
      return (it ? "italic " : "") + (small ? size * 0.7 : size).toFixed(1) + "px " + SERIF;
    });
    var widths = parts.map(function (p, i) { c.font = fonts[i]; return c.measureText(p[0]).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0);
    var cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    var keep = c.textAlign;
    c.textAlign = "left";   // parts are placed one after another from the left
    parts.forEach(function (p, i) {
      c.font = fonts[i];
      var dy = p[1] === "sub" || p[1] === "isub" ? size * 0.28 : p[1] === "sup" ? -size * 0.4 : 0;
      c.fillText(p[0], cx, y + dy);
      cx += widths[i];
    });
    c.textAlign = keep;
  }
  function seeded(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); }
  function seg(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }

  var G = {};

  /* rank-6 tensor ---------------------------------------------------------- */
  G.tensor = { w: 200, h: 184, draw: function (c, e, t) {
    var cx = 100, cy = 92, L = 42, br = 1 + 0.05 * e * Math.sin(t * 3);
    var dirs = [[1, 0, "x", 0, -9], [-1, 0, "x′", 0, -9], [0, -1, "y", -10, 0], [0, 1, "y′", 11, 0], [-0.66, 0.5, "z", 6, 8], [0.66, -0.5, "z′", -6, -8]];
    c.lineCap = "round";
    if (e > 0.02) {
      dirs.forEach(function (d) {
        var len = (d[0] && d[1] ? L * 1.05 : L) * br;
        var ex = cx + d[0] * len, ey = cy + d[1] * len, gx = cx + d[0] * len * 1.8, gy = cy + d[1] * len * 1.8;
        c.setLineDash([2, 3]); c.lineWidth = 1.2; c.strokeStyle = col(e, 0, 0.55);
        seg(c, ex, ey, gx, gy); c.setLineDash([]);
        circle(c, gx, gy, 6.5); c.stroke();
      });
    }
    dirs.forEach(function (d, i) {
      var len = (d[0] && d[1] ? L * 1.05 : L) * br;
      var ex = cx + d[0] * len, ey = cy + d[1] * len;
      c.lineWidth = 1.8; c.strokeStyle = col(e, 0.34, 0.95);
      if (i === 5) c.setLineDash([3, 3]);
      seg(c, cx, cy, ex, ey); c.setLineDash([]);
      c.fillStyle = col(e, 0.4, 1); circle(c, ex, ey, 2.4); c.fill();
      c.fillStyle = col(e * 0.6, 0.38, 0.85);
      c.font = "italic 13px " + SERIF; c.textAlign = "center";
      c.fillText(d[2], cx + d[0] * len * 0.72 + d[3], cy + d[1] * len * 0.72 + d[4] + 4);
    });
    circle(c, cx, cy, 13);
    c.fillStyle = rgba(hot, 0.92 * e); c.fill();
    c.lineWidth = 1.8; c.strokeStyle = col(e, 0.4, 1); c.stroke();
    c.fillStyle = "rgba(" + mixc(dot, inkDark, e) + "," + (0.5 + 0.5 * e).toFixed(2) + ")";
    c.font = "600 14px " + SERIF; c.fillText("T", cx, cy + 5);
    c.textAlign = "start";
  } };

  /* |ψ⟩ ---------------------------------------------------------------------- */
  var KP = (function () {
    var a = [0.55, 0.22, 0.36, 0.14, 0.3, 0.47, 0.24, 0.4], n = a.reduce(function (s, v) { return s + v * v; }, 0);
    var p = a.map(function (v) { return v * v / n; }), m = Math.max.apply(null, p);
    return p.map(function (v) { return v / m; });
  })();
  G.ket = { w: 200, h: 160, draw: function (c, e, t) {
    c.fillStyle = col(e * 0.8, 0.42, 0.95);
    rich(c, 100, 22, [["|ψ⟩ = ", "i"], ["Σ", "r"], ["s", "isub"], [" ψ(s) |s⟩", "i"]], 17, "center");
    var base = 128, x0 = 15, pitch = 22.4, bw = 13;
    c.strokeStyle = col(0, 0.3, 0.3); c.lineWidth = 1; seg(c, 8, base + 0.5, 192, base + 0.5);
    for (var i = 0; i < 8; i++) {
      var h = 82 * KP[i] * (1 + 0.24 * e * Math.sin(t * 2.6 + i * 1.3));
      c.fillStyle = col(e, 0.3, 0.88);
      c.fillRect(x0 + i * pitch, base - h, bw, h);
      c.fillStyle = col(0, 0.36, 0.36); c.font = "500 8.5px " + SANS; c.textAlign = "center";
      c.fillText(i.toString(2).padStart(3, "0"), x0 + i * pitch + bw / 2, base + 13);
    }
    c.textAlign = "start";
  } };

  /* plaquette ------------------------------------------------------------------ */
  G.plaquette = { w: 190, h: 150, draw: function (c, e, t) {
    var xs = [20, 70, 120, 170], ys = [20, 70, 120], i, j;
    c.lineWidth = 1.3; c.strokeStyle = col(e * 0.25, 0.3, 0.55);
    for (j = 0; j < 3; j++) seg(c, xs[0], ys[j], xs[3], ys[j]);
    for (i = 0; i < 4; i++) seg(c, xs[i], ys[0], xs[i], ys[2]);
    c.fillStyle = col(e * 0.4, 0.45, 0.9);
    for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) { circle(c, xs[i], ys[j], 2.6); c.fill(); }
    if (e < 0.02) return;
    var order = [3, 4, 5, 2, 1, 0], k = order[Math.floor(t / 0.9) % 6], pi = k % 3, pj = k < 3 ? 0 : 1;
    var bx = xs[pi], by = ys[pj + 1], ex = xs[pi + 1], ey = ys[pj], g = 6, mx = (bx + ex) / 2, my = (by + ey) / 2, ch = 4.5;
    c.fillStyle = rgba(hot, 0.08 * e); c.fillRect(bx + 3, ey + 3, ex - bx - 6, by - ey - 6);
    c.beginPath();
    c.moveTo(bx + g, by); c.lineTo(ex - g, by); c.moveTo(ex, by - g); c.lineTo(ex, ey + g);
    c.moveTo(ex - g, ey); c.lineTo(bx + g, ey); c.moveTo(bx, ey + g); c.lineTo(bx, by - g);
    // chevrons: counter-clockwise, ν pointing up
    c.moveTo(mx - ch, by - ch); c.lineTo(mx + ch / 2, by); c.lineTo(mx - ch, by + ch);
    c.moveTo(ex - ch, my + ch); c.lineTo(ex, my - ch / 2); c.lineTo(ex + ch, my + ch);
    c.moveTo(mx + ch, ey - ch); c.lineTo(mx - ch / 2, ey); c.lineTo(mx + ch, ey + ch);
    c.moveTo(bx - ch, my - ch); c.lineTo(bx, my + ch / 2); c.lineTo(bx + ch, my - ch);
    c.lineWidth = 2.3; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = rgba(hot, 0.95 * e); c.stroke();
    c.fillStyle = rgba(hot, e);
    rich(c, mx, my + 5, [["U", "i"], ["□", "sub"]], 15, "center");
    c.fillStyle = col(e * 0.5, 0, 0.85);
    rich(c, 95, 145, [["U", "i"], ["□", "sub"], [" = ", "r"], ["U", "i"], ["μ", "isub"], ["U", "i"], ["ν", "isub"], ["U", "i"], ["μ†", "isub"], ["U", "i"], ["ν†", "isub"]], 13, "center");
  } };

  /* formulas ------------------------------------------------------------------- */
  G.formulas = { w: 250, h: 108, draw: function (c, e) {
    c.fillStyle = col(e * 0.85, 0.42, 0.95);
    rich(c, 0, 24, [["S", "i"], ["A", "isub"], [" = −Tr ", "r"], ["ρ", "i"], ["A", "isub"], [" ln ", "r"], ["ρ", "i"], ["A", "isub"]], 17, "left");
    rich(c, 0, 60, [["M", "i"], ["2", "sub"], [" = −ln( ", "r"], ["d", "i"], ["−1", "sup"], [" Σ", "r"], ["P", "isub"], [" ⟨", "r"], ["ψ", "i"], ["|", "r"], ["P", "i"], ["|", "r"], ["ψ", "i"], ["⟩", "r"], ["4", "sup"], [" )", "r"]], 17, "left");
    if (e > 0.02) {
      c.fillStyle = rgba(hot, 0.95 * e);
      rich(c, 0, 96, [["GHZ:  ", "r"], ["S", "i"], ["A", "isub"], [" = ln 2,   ", "r"], ["M", "i"], ["2", "sub"], [" = 0", "r"]], 14, "left");
    }
  } };

  /* Bloch sphere ---------------------------------------------------------------- */
  G.bloch = { w: 190, h: 196, draw: function (c, e, t, st) {
    var cx = 95, cy = 100, R = 64, az = 0.52, el = 0.33;
    var Rv = [-Math.sin(az), Math.cos(az), 0];
    var Uv = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)];
    var Dv = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
    function P(x, y, z) {   // screen x, screen y, depth (> 0 faces the viewer)
      return [cx + R * (x * Rv[0] + y * Rv[1] + z * Rv[2]), cy - R * (x * Uv[0] + y * Uv[1] + z * Uv[2]), x * Dv[0] + y * Dv[1] + z * Dv[2]];
    }
    function ring(z, r, styleFront, styleBack, width) {   // circle of latitude at height z
      var pts = [];
      for (var k = 0; k <= 72; k++) { var a = k / 72 * 6.2832; pts.push(P(r * Math.cos(a), r * Math.sin(a), z)); }
      for (var pass = 0; pass < 2; pass++) {
        c.beginPath(); var open = false;
        for (k = 0; k < pts.length; k++) {
          var front = pts[k][2] >= 0;
          if (front === (pass === 1)) { if (!open) { c.moveTo(pts[k][0], pts[k][1]); open = true; } else c.lineTo(pts[k][0], pts[k][1]); }
          else open = false;
        }
        c.lineWidth = width; c.setLineDash(pass ? [] : [3, 3]); c.strokeStyle = pass ? styleFront : styleBack; c.stroke();
      }
      c.setLineDash([]);
    }
    if (st.lt == null) { st.lt = t; st.phi = 0.75; }
    var dt = Math.min(0.05, Math.max(0, t - st.lt)); st.lt = t;
    st.phi += dt * 1.7 * e;   // precession about z while lit
    var th = 0.95, ph = st.phi;
    if (e > 0.02) {
      var gr = c.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      gr.addColorStop(0, rgba(hot, 0.12 * e)); gr.addColorStop(1, rgba(hot, 0.02 * e));
      c.fillStyle = gr; circle(c, cx, cy, R); c.fill();
    }
    circle(c, cx, cy, R); c.lineWidth = 1.5; c.strokeStyle = col(e * 0.4, 0.36, 0.8); c.stroke();
    ring(0, 1, col(e * 0.3, 0.3, 0.65), col(e * 0.3, 0.16, 0.4), 1.2);                 // equator
    if (e > 0.02) ring(Math.cos(th), Math.sin(th), rgba(hot, 0.6 * e), rgba(hot, 0.28 * e), 1.3);   // latitude traced by the precession
    // axes
    var o = P(0, 0, 0), zt = P(0, 0, 1.14), zb = P(0, 0, -1.14), xa = P(1.3, 0, 0), ya = P(0, 1.32, 0);
    c.lineWidth = 1.1; c.strokeStyle = col(e * 0.3, 0.3, 0.6); c.setLineDash([2, 3]);
    seg(c, zb[0], zb[1], zt[0], zt[1]); c.setLineDash([]);
    seg(c, o[0], o[1], xa[0], xa[1]); seg(c, o[0], o[1], ya[0], ya[1]);
    c.fillStyle = col(e * 0.5, 0.42, 0.92);
    var l0 = P(0, 0, 1.34), l1 = P(0, 0, -1.4), lx = P(1.48, 0, 0), ly = P(0, 1.5, 0);
    rich(c, l0[0], l0[1] + 2, [["|0⟩", "r"]], 14, "center");
    rich(c, l1[0], l1[1] + 8, [["|1⟩", "r"]], 14, "center");
    rich(c, lx[0], lx[1] + 6, [["x", "i"]], 13, "center");
    rich(c, ya[0] + 9, ya[1] + 4, [["y", "i"]], 13, "center");
    // state vector, its shadow on the equator plane, and the tip
    var sx = Math.sin(th) * Math.cos(ph), sy = Math.sin(th) * Math.sin(ph), sz = Math.cos(th);
    var tip = P(sx, sy, sz), foot = P(sx, sy, 0);
    if (e > 0.02) {
      c.setLineDash([2, 3]); c.lineWidth = 1; c.strokeStyle = rgba(hot, 0.55 * e);
      seg(c, o[0], o[1], foot[0], foot[1]); seg(c, foot[0], foot[1], tip[0], tip[1]); c.setLineDash([]);
    }
    c.lineWidth = 2.2; c.lineCap = "round"; c.strokeStyle = col(e, 0.5, 1);
    seg(c, o[0], o[1], tip[0], tip[1]);
    var ang = Math.atan2(tip[1] - o[1], tip[0] - o[0]), hl = 8;
    c.beginPath();
    c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] - hl * Math.cos(ang - 0.42), tip[1] - hl * Math.sin(ang - 0.42));
    c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] - hl * Math.cos(ang + 0.42), tip[1] - hl * Math.sin(ang + 0.42));
    c.stroke();
    if (e > 0.02) {
      var g2 = c.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 9);
      g2.addColorStop(0, rgba(hot, 0.9 * e)); g2.addColorStop(1, rgba(hot, 0));
      c.fillStyle = g2; circle(c, tip[0], tip[1], 9); c.fill();
    }
    c.fillStyle = col(e * 0.5, 0.4, 0.9); circle(c, o[0], o[1], 2.2); c.fill();
    c.fillStyle = col(e, 0.45, 1);
    var lab = P(sx * 1.32, sy * 1.32, sz * 1.32);
    rich(c, lab[0] + 4, lab[1] + 2, [["|ψ⟩", "i"]], 15, "center");
  } };

  /* BKT: XY spins on a square lattice, a vortex-antivortex pair unbinding ---------- */
  var BKT_NOISE = (function () { var r = seeded(11), a = []; for (var i = 0; i < 49; i++) a.push([r() * 6.2832, 0.6 + r() * 0.8]); return a; })();
  G.bkt = { w: 190, h: 204, draw: function (c, e, t, st) {
    var n = 7, sp = 24, ox = 23, oy = 16, cy = oy + 2.5 * sp;   // the pair sits in the middle row of plaquettes
    if (st.lt == null) { st.lt = t; st.clock = 0; }
    var dt = Math.min(0.05, Math.max(0, t - st.lt)); st.lt = t;
    if (e > 0.05) st.clock += dt; else st.clock = 0;
    // separation: bound (one lattice spacing) at rest; while lit it opens up and closes again
    var u = e > 0.05 ? 0.5 - 0.5 * Math.cos(st.clock * 1.5) : 0;
    var d = sp * (1 + 3 * u), xc = ox + 3 * sp;
    var vp = [xc - d / 2, cy], vm = [xc + d / 2, cy];
    var amp = 0.12 + 0.3 * e * u;   // thermal wobble grows as the pair unbinds
    c.lineCap = "round"; c.lineJoin = "round";
    // faint lattice
    c.lineWidth = 1; c.strokeStyle = col(0, 0.12, 0.12);
    for (var i = 0; i < n; i++) { seg(c, ox + i * sp, oy, ox + i * sp, oy + (n - 1) * sp); seg(c, ox, oy + i * sp, ox + (n - 1) * sp, oy + i * sp); }
    for (i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var x = ox + i * sp, y = oy + j * sp;
      var th = Math.atan2(y - vp[1], x - vp[0]) - Math.atan2(y - vm[1], x - vm[0]);   // winding +1 at vp, -1 at vm
      var nz = BKT_NOISE[i * n + j];
      th += amp * Math.sin(nz[0] + t * nz[1] * (e > 0.05 ? 2.2 : 0));
      var near = Math.min(Math.hypot(x - vp[0], y - vp[1]), Math.hypot(x - vm[0], y - vm[1]));
      var glow = e * Math.max(0, 1 - near / 46);
      var L = 8, ax = Math.cos(th) * L, ay = Math.sin(th) * L;
      c.lineWidth = 1.7; c.strokeStyle = col(Math.max(glow, e * 0.35), 0.4, 1);
      c.beginPath(); c.moveTo(x - ax, y - ay); c.lineTo(x + ax, y + ay);
      var hx = x + ax, hy = y + ay, a1 = th + Math.PI - 0.5, a2 = th + Math.PI + 0.5;
      c.moveTo(hx, hy); c.lineTo(hx + 4.2 * Math.cos(a1), hy + 4.2 * Math.sin(a1));
      c.moveTo(hx, hy); c.lineTo(hx + 4.2 * Math.cos(a2), hy + 4.2 * Math.sin(a2));
      c.stroke();
    }
    if (e > 0.02) {   // the two defects
      [[vp, hot, "+1"], [vm, qc.b, "−1"]].forEach(function (v) {
        circle(c, v[0][0], v[0][1], 6.5);
        c.fillStyle = rgba(v[1], 0.25 * e); c.fill();
        c.lineWidth = 1.6; c.strokeStyle = rgba(v[1], 0.95 * e); c.stroke();
        c.fillStyle = rgba(v[1], e); c.font = "600 10px " + SANS; c.textAlign = "center";
        c.fillText(v[2], v[0][0], v[0][1] - 10);
      });
      c.fillStyle = col(1, 0, 0.9 * e); c.font = "500 11px " + SANS; c.textAlign = "right";
      c.fillText(u < 0.35 ? "bound pair" : "free vortices", ox + (n - 1) * sp + 6, oy + (n - 1) * sp + 19);
      c.textAlign = "start";
    }
    c.fillStyle = col(e * 0.5, 0.42, 0.95);
    rich(c, ox - 4, oy + (n - 1) * sp + 34, [["T", "i"], ["BKT", "sub"], [" ≈ 0.893 ", "r"], ["J", "i"]], 14, "left");
  } };

  /* Z_d clock: a qudit's d states on a circle; the shift X moves the hand,
     and d steps through 2, 3, 5, 7 while the drawing is lit ------------------- */
  var DS = [2, 3, 5, 7];
  G.clock = { w: 220, h: 236, draw: function (c, e, t) {
    var cx = 110, cy = 102, R = 64;
    var d = e > 0.02 ? DS[Math.floor(t / 4.2) % DS.length] : 5;
    var k = e > 0.02 ? Math.floor(t / 0.7) % d : 0;
    var ang = function (j) { return -Math.PI / 2 + 2 * Math.PI * j / d; };
    // the circle and its d states
    c.lineWidth = 1.4; c.strokeStyle = col(e * 0.25, 0.26, 0.5);
    circle(c, cx, cy, R); c.stroke();
    for (var j = 0; j < d; j++) {
      var a = ang(j), px = cx + R * Math.cos(a), py = cy + R * Math.sin(a), on = j === k && e > 0.02;
      circle(c, px, py, on ? 7 : 4);
      c.fillStyle = on ? rgba(hot, Math.min(1, 0.25 + e)) : col(e * 0.4, 0.45, 0.9); c.fill();
      c.fillStyle = col(e * 0.5, 0.34, 0.85);
      c.font = "italic 12px " + SERIF; c.textAlign = "center";
      c.fillText("|" + j + "⟩", cx + (R + 19) * Math.cos(a), cy + (R + 19) * Math.sin(a) + 4);
    }
    // the hand: Z|k⟩ = ω^k |k⟩, the phase of the current state
    var ah = ang(k), hx = cx + (R - 12) * Math.cos(ah), hy = cy + (R - 12) * Math.sin(ah);
    c.lineCap = "round"; c.lineWidth = 2.4; c.strokeStyle = col(e, 0.36, 1);
    seg(c, cx, cy, hx, hy);
    c.fillStyle = col(e, 0.45, 1); circle(c, cx, cy, 3.2); c.fill();
    if (e > 0.02) {   // the step just taken by X, as an arc
      var a0 = ang(k - 1), a1 = ah;
      if (a1 < a0) a1 += 2 * Math.PI;
      c.beginPath(); c.arc(cx, cy, R + 7, a0 + 0.12, a1 - 0.12);
      c.lineWidth = 1.6; c.strokeStyle = rgba(hot, 0.8 * e); c.stroke();
      c.fillStyle = rgba(hot, e); c.font = "600 12px " + SANS; c.textAlign = "right";
      c.fillText("d = " + d, 214, 14);
    }
    c.fillStyle = col(e * 0.8, 0.42, 0.95);
    rich(c, cx, 206, [["X", "i"], ["|", "r"], ["k", "i"], ["⟩ = |", "r"], ["k", "i"], ["+1⟩,   ", "r"], ["Z", "i"], ["|", "r"], ["k", "i"], ["⟩ = ", "r"], ["ω", "i"], ["k", "sup"], [" |", "r"], ["k", "i"], ["⟩", "r"]], 14, "center");
    rich(c, cx, 228, [["ω", "i"], [" = e", "r"], ["2πi/d", "sup"]], 13, "center");
    c.textAlign = "start";
  } };

  /* a flux string between a static charge pair stretches, then breaks ---------- */
  G.string = { w: 230, h: 120, draw: function (c, e, t) {
    var n = 9, x0 = 15, sp = 25, y = 46, i;
    var xs = function (i) { return x0 + i * sp; };
    c.fillStyle = col(e * 0.3, 0.42, 0.85);
    for (i = 0; i < n; i++) { circle(c, xs(i), y, 2.4); c.fill(); }
    var p = e > 0.02 ? (t % 4.6) / 4.6 : 1, strings, charges;
    if (p < 0.62) {   // stretching: the antiquark moves right, the string grows
      var r = 1 + Math.min(7, Math.floor(p / 0.62 * 8));
      strings = [[0, r]]; charges = [[0, "q"], [r, "q̄"]];
    } else {          // broken: a pair has popped out of the vacuum
      strings = [[0, 3], [5, 8]]; charges = [[0, "q"], [3, "q̄"], [5, "q"], [8, "q̄"]];
    }
    if (e <= 0.02) { strings = [[0, 8]]; charges = [[0, "q"], [8, "q̄"]]; }
    strings.forEach(function (s) {
      c.lineCap = "round"; c.lineWidth = e > 0.02 ? 4 : 2;
      c.strokeStyle = e > 0.02 ? rgba(hot, 0.75 * e) : col(0, 0.3, 0.3);
      seg(c, xs(s[0]), y, xs(s[1]), y);
    });
    charges.forEach(function (q) {
      var anti = q[1] === "q̄", cc = anti ? qc.r : hot;
      circle(c, xs(q[0]), y, 7);
      c.fillStyle = e > 0.02 ? rgba(cc, 0.9 * e) : col(0, 0.4, 0.4); c.fill();
      c.fillStyle = e > 0.02 ? rgba(cc, e) : col(0, 0.4, 0.4);
      c.font = "italic 13px " + SERIF; c.textAlign = "center";
      c.fillText(q[1], xs(q[0]), y - 13);
    });
    c.fillStyle = col(e * 0.6, 0.42, 0.95);
    rich(c, 115, 86, [["V", "i"], ["(", "r"], ["r", "i"], [") ≈ ", "r"], ["σ r", "i"]], 15, "center");
    if (e > 0.02) {
      c.fillStyle = rgba(hot, e); c.font = "500 11px " + SANS;
      c.fillText(p < 0.62 ? "confinement" : "string breaking", 115, 110);
    }
    c.textAlign = "start";
  } };

  /* placement, pointer proximity, drawing ------------------------------------------ */
  var items = [];
  function measure() {
    var sx = window.scrollX || 0, sy = window.scrollY || 0;
    items.forEach(function (it) {
      var r = it.el.getBoundingClientRect();
      it.vis = r.width > 0;
      it.s = r.width / it.g.w;
      it.x = r.left + sx; it.y = r.top + sy; it.w = r.width; it.h = it.g.h * it.s;
    });
    F.redraw();
  }
  function collect() {
    Array.prototype.forEach.call(document.querySelectorAll(".glyph[data-glyph]"), function (el) {
      var g = G[el.getAttribute("data-glyph")];
      if (g && !el.__glyph) {
        el.__glyph = true;
        el.style.aspectRatio = g.w + " / " + g.h;
        items.push({ el: el, g: g, e: 0, st: {}, tap: 0, greet: 0, seen: false });
      }
    });
  }

  var lastT = 0;
  var layer = {
    draw: function (c, now, sy, W, H) {
      var t = now / 1000, dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
      var ptr = F.pointer, damp = 0;
      items.forEach(function (it) {
        if (!it.vis) return;
        var x = it.x - (window.scrollX || 0), y = it.y - sy;
        // how close the pointer is: 1 inside the drawing, fading to 0 at 90px
        var target = 0;
        if (!F.reduced && ptr.inside) {
          var dx = Math.max(x - ptr.x, 0, ptr.x - (x + it.w)), dy = Math.max(y - ptr.y, 0, ptr.y - (y + it.h));
          target = Math.max(0, 1 - Math.hypot(dx, dy) / 90);
        }
        if (!F.reduced && y < H && y + it.h > 0) target = Math.max(target, Math.min(1, 1.6 * F.rippleAt(x + it.w / 2, y + it.h / 2)));
        if (now < it.tap) target = 1;
        if (now < it.greet) target = Math.max(target, 0.8);
        it.target = target;
        damp = Math.max(damp, Math.min(1, it.e * 1.4));
        it.e += (target - it.e) * (target > it.e ? 0.16 : 0.07);
        if (it.e < 0.004) it.e = 0;
        if (y > H || y + it.h < 0) return;
        c.save();
        c.translate(x, y); c.scale(it.s, it.s);
        c.textBaseline = "alphabetic";
        it.g.draw(c, it.e, t, it.st);
        c.restore();
      });
      ptr.damp = damp;
    },
    active: function () {
      var now = performance.now();
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.vis && (it.e > 0.004 || it.target > 0 || now < it.tap || now < it.greet)) return true;
      }
      return false;
    }
  };

  readColors();
  collect();
  F.addLayer(layer);
  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); }).observe(document.body);
  document.addEventListener("themechange", function () { readColors(); F.redraw(); });
  window.addEventListener("pointermove", function () { if (layer.active()) F.wake(); }, { passive: true });
  // a tap (or click) on a drawing lights it for a few seconds: phones have no hover
  window.addEventListener("pointerdown", function (ev) {
    if (F.reduced) return;
    var sx = window.scrollX || 0, sy = window.scrollY || 0, hit = false;
    items.forEach(function (it) {
      if (!it.vis) return;
      var x = ev.clientX + sx, y = ev.clientY + sy;
      if (x > it.x - 12 && x < it.x + it.w + 12 && y > it.y - 12 && y < it.y + it.h + 12) { it.tap = performance.now() + 3200; hit = true; }
    });
    if (hit) F.wake();
  }, { passive: true });
  // the first time each drawing scrolls into view it lights up once, so people see it reacts
  if (!F.reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        items.forEach(function (it) {
          if (it.el === en.target && !it.seen) {
            it.seen = true;
            var k = items.indexOf(it);   // cascade outward from the tensor
            setTimeout(function () { it.greet = performance.now() + 1000; F.wake(); }, 650 + k * 170);
          }
        });
        io.unobserve(en.target);
      });
    }, { threshold: 0.6, rootMargin: "0px 0px -10% 0px" });
    items.forEach(function (it) { io.observe(it.el); });
  }
  window.Glyphs = { refresh: function () { collect(); measure(); } };
})();
