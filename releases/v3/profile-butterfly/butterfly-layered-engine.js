// Sipplay Butterfly Kiss · 3-Layer Decoupled Engine
// Layer 1: mountBackground(canvas, { platform, borderOpacity }) — pure ambient background (NO avatar frame)
// Layer 3: mountAvatarFrame(canvas) — standalone transparent 160x160 avatar frame + foreground perched butterfly
(() => {
  const PI = Math.PI, tau = PI * 2;
  const { sin, cos, pow } = Math;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const sm = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const mod = (t) => ((t % 8) + 8) % 8;

  const fore = new Path2D("M0 0C4 -18 14 -32 35 -37Q43 -39 41 -32C40 -27 36 -22 37 -19Q33 -16 33 -12Q29 -11 28 -8Q25 -8 22 -5Q15 -1 0 2Z");
  const hind = new Path2D("M0 -1Q13 -12 25 -8C33 -5 32 3 28 8Q25 8 23 13Q20 12 19 15C16 18 20 26 14 30C16 23 11 20 9 18Q6 19 5 15Q2 14 2 10Z");
  const cells = [
    "M2 -4Q14 -28 37 -35Q28 -24 2 -4Z",
    "M4 -4Q22 -21 34 -25C32 -18 18 -9 4 -4Z",
    "M3 -2Q18 -9 30 -16Q27 -7 3 -2Z",
    "M2 -1Q15 -4 24 -7Q23 -2 2 -1Z",
    "M2 1Q20 -4 27 -4Q26 4 2 1Z",
    "M3 2Q15 4 25 3Q22 11 3 2Z",
    "M3 3Q15 9 19 9Q14 15 3 3Z",
    "M3 4Q9 11 13 14Q6 18 3 4Z",
  ].map((p) => new Path2D(p));
  const veins = new Path2D("M1 0Q27 -23 40 -36M1 0Q23 -12 36 -22M1 0Q24 -6 31 -12M1 0Q21 -1 30 -5M1 0Q15 4 30 2M1 0Q13 9 25 10M1 0Q13 13 18 17M1 0Q7 12 9 18");
  const palettes = [
    ["#ffc192", "#f970ab", "#c933a2", "#6826bb", "#ffa9db", "#fff4db"],
    ["#ffe9cd", "#ffbced", "#ac83ff", "#6752cb", "#92e9ff", "#fff7e5"],
  ];

  function createPrimitives(getCtx) {
    let seed = 1;
    const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const setSeed = (s) => { seed = s; };

    function grad(x, y, X, Y, colors) {
      const c = getCtx();
      const g = c.createLinearGradient(x, y, X, Y);
      colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
      return g;
    }
    function glow(x, y, w, h, color) {
      const c = getCtx();
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    function line(p, s, l = 0.5) {
      const c = getCtx();
      c.strokeStyle = s;
      c.lineWidth = l;
      c.stroke(p);
    }
    function fill(p, s) {
      const c = getCtx();
      c.fillStyle = s;
      c.fill(p);
    }
    function dot(x, y, r, s) {
      const p = new Path2D();
      p.arc(x, y, r, 0, tau);
      fill(p, s);
    }
    function star(x, y, r, col = "#ffeedd") {
      const c = getCtx();
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      glow(0, 0, 2, 2, col + "55");
      fill(new Path2D("M0 -1.4Q.07 -.09 .94 0Q.08 .06 0 1.4Q-.07 .08 -.94 0Q-.08 -.06 0 -1.4"), col);
      c.restore();
    }
    function shimmer(x, y, r, col) {
      glow(x, y, r * 2.6, r * 2.6, col + "6f");
      star(x, y, r, col);
    }
    function glint(x, y, r, clr = "#ffe8bf") {
      const c = getCtx();
      c.save();
      c.translate(x, y);
      c.rotate(0.16);
      glow(0, 0, r * 3, r * 2.6, clr + "64");
      glow(0, 0, r * 3, r * 0.18, clr + "de");
      star(0, 0, r, clr);
      c.rotate(0.785);
      star(0, 0, r * 0.47, "#fffbed");
      c.restore();
    }
    function glimmer(x, y, r, colour) {
      const c = getCtx();
      c.save();
      c.translate(x, y);
      c.rotate(0.19);
      glow(0, 0, r * 3.8, r * 3.8, colour + "56");
      glow(0, 0, r * 2.5, r * 0.23, colour + "92");
      star(0, 0, r, "#edfaff");
      c.restore();
    }
    function lace(p, color, width = 0.65) {
      line(new Path2D(p), color, width);
    }
    function curve(p, k) {
      const a = 1 - k;
      return [0, 1].map((j) =>
        a * a * a * p[j] + 3 * a * a * k * p[j + 2] + 3 * a * k * k * p[j + 4] + k * k * k * p[j + 6]
      );
    }
    function wing(side, angle, bank, pitch, light, pal) {
      const c = getCtx();
      c.save();
      const theta = angle + side * bank, fold = sin(theta), spread = cos(theta);
      c.transform(side * spread, fold * sin(pitch), 0, cos(pitch), side * 0.59, 0);
      const ink = grad(0, 4, 39, -32, pal);
      const trim = grad(6, 15, 23, -37, ["#ffcef6", "#fff6d7", "#f9aefb", "#fff7d5"]);
      c.lineJoin = "round";
      for (const p of [hind, fore]) {
        fill(p, ink);
        line(p, "#6f396f99", 1.95);
        line(p, trim, 1.16);
      }
      for (let i = 0; i < cells.length; i++) {
        const p = cells[i];
        fill(p, grad(0, 0, i < 4 ? 34 : 24, i < 4 ? -24 : 10, ["#fffce4", "#ffdbe78c", "#fff1ff20", "#fff7f3cb"]));
        line(p, "#fffada9e", 0.45);
      }
      line(veins, "#fffaec99", 0.45);
      c.save();
      const outline = new Path2D();
      outline.addPath(fore);
      outline.addPath(hind);
      c.clip(outline);
      const k = light * 52 - 6 + side * 2;
      c.fillStyle = grad(k - 14, 4, k + 13, -8, ["#fff0", "#fff3", "#fff6", "#fff2", "#fff0"]);
      c.fillRect(-1, -41, 47, 75);
      glow(4, 0, 22, 20, "#fffccc64");
      c.restore();
      for (const [x, y, r] of [
        [38, -32, 1.3], [35, -28, 0.8], [34, -21, 1.2], [31, -15, 0.84],
        [27, -10, 0.72], [28, -1, 1.24], [26, 5, 1], [21, 10, 0.89],
        [15, 15, 0.9], [11, 17, 0.6],
      ]) dot(x, y, r, "#fffbe2");
      c.restore();
    }
    function butterfly(x, y, scale, roll, f, s, pal, phase) {
      const c = getCtx();
      c.save();
      c.translate(x, y);
      c.rotate(roll);
      c.scale(scale, scale);
      glow(0, -3, 59, 46, pal ? "#cab1ff50" : "#fda4df66");
      const bank = 0.18 * sin(phase) + 0.09;
      const a = 0.16 + (1.09 - 0.57 * s) * (0.5 + 0.5 * cos(f));
      const pitch = 0.33 + 0.19 * sin(phase);
      for (const side of [-1, 1]) wing(side, a, bank, pitch, 0.5 + 0.48 * sin(f * 0.5 + phase), palettes[pal]);
      const antenna = new Path2D("M0 -4Q-2 -13 -9 -16M0 -4Q2 -13 9 -16");
      line(antenna, "#673958aa", 1.48);
      line(antenna, "#ffefc9", 0.82);
      dot(-9, -16, 1, "#fff5ce");
      dot(9, -16, 1, "#fff5ce");
      const body = new Path2D("M0 -7C-4 -4 -1.5 10 0 15C1.5 10 4 -4 0 -7");
      fill(body, grad(-2, 0, 2, 0, ["#762b74", "#ffe0a1", "#fffde7", "#a75f86"]));
      line(body, "#fff6ce", 0.5);
      dot(0, -6, 1.98, "#ffe3ac");
      dot(0.5, -6.7, 0.9, "#fff");
      star(0, -1, 3.6);
      c.restore();
    }
    function moonleaf(x, y, angle, size, z, hue) {
      const c = getCtx();
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      const shade = hue ? "#7657fb" : "#e2389c", hi = hue ? "#88dfff" : "#ffbb91", k = sin(z);
      const lip = grad(0, 0, 41, -10, ["#fce5c137", hi + "d6", "#fcdeff80", "#fff0c1"]);
      const shape = new Path2D("M0 0C10 -1 18 -18 43 -9Q36 -6 32 -3C20 7 12 -1 0 0Z");
      fill(shape, grad(2, -2, 41, -7, [shade + "10", shade + "7f", hi + "76", "#ffe3a4a6"]));
      line(shape, lip, 0.7);
      lace("M0 0C13 -1 21 -8 42 -9", lip, 0.8);
      fill(new Path2D("M15 -4L29 -11L24 -1Z"), hi + "44");
      c.globalAlpha *= 0.65 + 0.31 * k;
      dot(42, -9, 1.1, "#fff5d5");
      c.restore();
    }
    function feather(x, y, a, len, b, z, hue) {
      const c = getCtx();
      c.save();
      c.globalAlpha *= 0.76;
      c.translate(x, y);
      c.rotate(a);
      c.scale(len / 165, b / 28);
      const v = sin(z), base = hue ? "#9d67ff" : "#ed579d", cool = hue ? "#64baff" : "#ffd59a";
      const p = new Path2D("M0 0 C38 -2 61 " + (-45 - 6 * v) + " 165 -18 Q130 -14 116 -7 Q75 12 0 0Z");
      const rim = grad(0, 0, 160, 0, ["#ffddbb24", base + "bd", "#ffe5b3b3", cool + "75", "#ffdeacaa"]);
      fill(p, grad(16, -23, 21, 6, [cool + "46", base + "50", base + "0e", cool + "65"]));
      line(p, rim, 0.88);
      c.save();
      c.clip(p);
      for (let i = 0; i < 14; i++) {
        const q = i / 14, g = new Path2D();
        g.moveTo(0, 1);
        g.bezierCurveTo(45, -12 * q, 67, 10 - 49 * q + v * 4, 168, -18);
        line(g, i % 4 === 0 ? "#fff3d566" : cool + "44", 0.5);
      }
      const sx = 75 + 82 * sin(z);
      c.fillStyle = grad(sx - 25, 0, sx + 25, -22, ["#ffffff00", "#ffeace45", "#ffffff00"]);
      c.fillRect(0, -42, 168, 59);
      c.restore();
      lace("M0 0 Q45 4 112 -13 Q140 -18 165 -18", rim, 0.63);
      c.restore();
    }
    function wingCorner(t, side, scale) {
      const c = getCtx();
      c.save();
      c.globalAlpha *= 0.52;
      const v = side ? (t * PI) / 4 : (-t * PI) / 4 + 0.5;
      c.scale(scale, 1);
      const move = sin(v) * 4, shade = side ? "#9458ff" : "#ff53b5";
      glow(0, 135, 206, 90, shade + "38");
      glow(48, 139, 126, 31, shade + "3c");
      const gold = grad(0, 70, 235, 142, ["#fbb8799e", "#ffead3", "#ffd09e99", "#f1b9e066", "#ffbbdd00"]);
      feather(-29, 161, -0.48 + move * 0.008, 132, 32, v + 0.3, side);
      feather(-17, 157, -0.18 + move * 0.008, 171, 22, v + 2, side);
      feather(-13, 166, 0.015 + move * 0.005, 206, 24, v + 1, !side);
      for (let i = 0; i < 3; i++) {
        const p = new Path2D();
        p.moveTo(-6, 57 + i * 14);
        p.bezierCurveTo(21, 146 - i * 7, 101, 158 - 3 * i + move, 207, 123 + i * 10);
        line(p, gold, i ? 0.54 : 1.05);
      }
      for (let i = 0; i < 4; i++) {
        const p = new Path2D();
        p.moveTo(-6, 18 + i * 10);
        p.bezierCurveTo(65, 111 + move + i * 24, 88, 90 + move + i * 4, 227, 141);
        line(p, grad(0, 24, 210, 141, ["#fff0c4ba", shade + "65", "#ffeab049", "#ffeabc00"]), i === 0 ? 0.92 : 0.4);
      }
      moonleaf(14, 88, -1.26 + 0.11 * cos(v), 0.81, v, side);
      moonleaf(23, 107, -1.06 + 0.11 * sin(v), 0.58, v + 2, !side);
      moonleaf(65, 137, -0.32 + 0.09 * cos(v), 0.54, v + 1, side);
      moonleaf(88, 141, 0.48 + 0.08 * cos(v), 0.69, v, side);
      moonleaf(119, 137, 0.035 + 0.1 * cos(v), 0.48, v + 4, !side);
      setSeed(866);
      for (let j = 0; j < 18; j++) {
        const q = j / 18, [x, y] = curve([0, 65, 28, 143, 95, 158 + move, 208, 126], q);
        dot(x, y, rand() * 0.9 + 0.4, "#ffe9bfab");
      }
      glint(27, 110 + move * 0.4, 4.8 + sin(v * 3) * 1.8);
      glint(87, 135 + move * 0.4, 3.7 + cos(v * 2) * 1.5, "#ffdbea");
      c.restore();
    }
    function drawButterflyBorder(w, h, phone, v, opacity) {
      if (opacity <= 0.005) return;
      const c = getCtx();
      const rad = phone ? 18 : 14;
      const shift = 40 * sin(v);
      const borderGrad = grad(shift, 0, w + shift, h, ["#ff9dd4", "#ffe7ba", "#caa2ff", "#ffefd0", "#ff9dd4"]);
      c.save();
      c.globalCompositeOperation = "source-over";
      const outer = new Path2D();
      outer.roundRect(1.5, 1.5, Math.max(4, w - 3), Math.max(4, h - 3), rad);
      c.globalAlpha = 0.24 * opacity;
      line(outer, borderGrad, 3.6);
      c.globalAlpha = 0.88 * opacity;
      line(outer, borderGrad, 1.15);
      const inner = new Path2D();
      inner.roundRect(4.5, 4.5, Math.max(4, w - 9), Math.max(4, h - 9), Math.max(8, rad - 3));
      c.globalAlpha = 0.36 * opacity;
      line(inner, borderGrad, 0.55);
      const corners = phone
        ? [[11, 11], [w - 11, 11]]
        : [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]];
      c.globalAlpha = 0.72 * opacity;
      for (let idx = 0; idx < corners.length; idx++) {
        const [cx, cy] = corners[idx];
        glimmer(cx, cy, 2.2 + 0.4 * sin(v + idx), idx % 2 ? "#e5ccff" : "#ffefd0");
      }
      c.restore();
    }
    return { rand, setSeed, grad, glow, line, fill, dot, star, shimmer, glint, glimmer, lace, curve, butterfly, moonleaf, wingCorner, drawButterflyBorder };
  }

  // ── LAYER 1: Pure Ambient Background (NO avatar rings, NO perched hero butterfly) ──
  function mountBackground(canvas, { platform = "web", borderOpacity = 0.5 } = {}) {
    const target = canvas.getContext("2d");
    let currentCtx = target;
    const pr = createPrimitives(() => currentCtx);
    const sides = document.createElement("canvas");
    const jewel = sides.getContext("2d");
    let mode = platform;
    let W = 1060, H = 240;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (mode === "mobile") {
        W = 390;
        H = Math.max(240, Math.round(390 * (rect.height / Math.max(1, rect.width || 390))));
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      } else {
        W = 1060;
        H = 240;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
    }

    function renderWebBg(t) {
      const dpr = canvas.width / W;
      const c = target;
      currentCtx = c;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      // Dark velvet nocturnal backdrop
      const bg = c.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#130b14");
      bg.addColorStop(0.45, "#100a14");
      bg.addColorStop(1, "#0e0a16");
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      // Uniform (isotropic) scale so butterflies, stars and glows have ZERO vertical stretching
      const sUniform = H / 156;
      const w = W / sUniform;
      c.save();
      c.scale(sUniform, sUniform);

      const sw = Math.ceil(w * 2);
      if (sides.width !== sw) { sides.width = sw; sides.height = 312; }
      currentCtx = jewel;
      jewel.setTransform(2, 0, 0, 2, 0, 0);
      jewel.clearRect(0, 0, w, 156);
      jewel.save();
      const v = (t * PI) / 4, wide = sm((w - 410) / 310);
      jewel.globalCompositeOperation = "lighter";
      pr.glow(56, 21, 169, 63, "#ed4a9828");
      pr.glow(w - 14, 46, 180, 120, "#9359fd20");
      pr.glow(w * 0.72, 12, w * 0.26, 51, "#a980ff14");
      pr.glow(389 + 27 * cos(v), 85, 120, 92, "#fd6fbe21");
      pr.glow(w - 214 + 23 * sin(v), 66, 123, 82, "#9983ff20");
      pr.glow(w * 0.42, 139, w * 0.28, 46, "#ff5dba14");

      // Corner lace wings (left & right)
      for (let i = 0; i < 2; i++) {
        jewel.save();
        if (i) { jewel.translate(w, 0); jewel.scale(-1, 1); }
        pr.wingCorner(t, i, i ? 0.58 + 0.52 * wide : 0.76);
        const u = (i ? -v : v) + 0.87;
        const s = (i ? 1 : 0.86) * (0.57 + 0.43 * wide);
        jewel.save();
        jewel.translate(-4, 1);
        jewel.scale(s, 1);
        const tint = i ? "#ac8aff" : "#ff85ba";
        for (let j = 0; j < 15; j++) {
          const q = j / 14, arc = new Path2D();
          arc.moveTo(-12, 74 - 62 * q);
          arc.bezierCurveTo(56 + 21 * cos(u), -58 + 84 * q, 127, 44 - 62 * q + 7 * sin(u), 355, -6);
          const ink = pr.grad(0, 21, 345, 0, ["#ffdc9a", tint, "#ffcead", tint, "#d1aaf900"]);
          jewel.globalAlpha = j === 0 ? 0.38 : j === 14 ? 0.24 : 0.045;
          pr.line(arc, ink, 0.72);
        }
        jewel.globalAlpha = 1;
        for (let j = 0; j < 29; j++) {
          const q = j / 29, [x, y] = pr.curve([-12, 72, 56 + 21 * cos(u), -58, 127, 44 + 7 * sin(u), 355, -6], q);
          jewel.globalAlpha = 0.28 + 0.16 * cos(2 * v + j * 0.69);
          pr.dot(x, y, j % 3 === 0 ? 1.15 : 0.6, "#ffd9b7");
        }
        jewel.globalAlpha = 0.5;
        pr.moonleaf(20, 27, -0.24 + 0.055 * cos(u), 0.84, u, !i);
        pr.moonleaf(36, 18, -0.08 + 0.06 * sin(u), 0.77, u + 2, i);
        pr.moonleaf(45, 15, 0.26 + 0.05 * cos(u), 0.61, u, i);
        pr.glint(24, 24 + cos(u) * 4, 4.8 + cos(2 * u) * 1.0);
        jewel.restore();
        jewel.restore();
      }

      // NOTE: Avatar orbit rings & hero perched butterfly are INTENTIONALLY REMOVED from Layer 1!
      // They live in Layer 3 (mountAvatarFrame) so they sit cleanly IN FRONT OF the user's avatar.

      // Iridescent rising dust
      for (let i = 0; i < 6; i++) {
        const x = ((i + 0.5) * w) / 6, y = 9 + 7 * sin(i * 6 + v), r = 1.2 + 1.9 * (1 + cos(i * 5 + v * 2));
        jewel.globalAlpha = 0.36 + 0.24 * sin(i + v * 3);
        pr.glint(x + 11 * sin(v + 3 * i), y, r, i % 2 ? "#f3c5ff" : "#ffe3ac");
      }
      pr.setSeed(126);
      for (let i = 0; i < Math.floor(w * 0.32); i++) {
        const x = pr.rand() * w + 6 * sin(v + i), z = pr.rand(), y = (pr.rand() * 156 + 156 - (t / 8) * 156) % 156;
        const amp = (0.5 + 0.46 * cos(i * 0.82 + v * 3)) * sm(y / 15) * sm((156 - y) / 15);
        const k = 1 - 0.68 * sm(Math.min(y, 156 - y) / 40);
        jewel.globalAlpha = k * amp;
        const col = i % 3 === 0 ? "#ffd594" : x > w * 0.54 ? "#dac6ff" : "#ff97c7";
        if (i % 21 === 0) pr.glint(x, y, 2.4 + 1.8 * sin(i + v * 2), col);
        else if (i % 9 === 0) { pr.glow(x, y, z * 8 + 2, z * 8 + 2, col + "35"); pr.dot(x, y, z * 1.85 + 0.65, col + "87"); }
        else pr.dot(x, y, 0.22 + 1.03 * z, col);
      }
      jewel.globalAlpha = 1;
      // Shifting rose-gold bottom wave
      for (let i = 0; i < 11; i++) {
        const p = new Path2D();
        for (let j = 0; j <= 90; j++) {
          const q = j / 90, y = 140 - (6 + i) * sin(q * 10 + 0.85 * sin(v) + i * 0.11) + 5 * cos(17 * q - v);
          p.lineTo(q * w, y);
        }
        jewel.globalAlpha = i === 0 ? 0.4 : i === 10 ? 0.22 : 0.048;
        pr.line(p, pr.grad(0, 0, w, 0, ["#ffabee", "#fda1d2", "#ffdea5", "#f283c188", "#e8c6fa55", "#bf9aff", "#ffe3bb"]), 0.79);
      }
      jewel.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const q = (i / 3 + t / 8) % 1;
        jewel.globalAlpha = sm(q * 9) * sm((1 - q) * 9);
        pr.glint(q * w, 140 - 6 * sin(q * 10 + 0.85 * sin(v)) + 5 * cos(17 * q - v), 4 + 2 * sin(v * 3 + i));
      }
      // Small distant butterfly on far right
      const rx = w - 104 + 21 * cos(v + 0.2), ry = 98 + 8 * sin(2 * v - 0.48);
      jewel.globalCompositeOperation = "source-over";
      jewel.globalAlpha = 1;
      pr.butterfly(rx, ry, 0.41 + 0.04 * sin(3 * v), -0.61 + 0.21 * sin(2 * v), v * 14 - 1.4 * cos(2 * v), 0.55, 1, v);
      pr.glint(rx + 17, ry - 6, 2 + cos(v * 4));
      jewel.restore();

      currentCtx = c;
      c.drawImage(sides, 0, 0, sides.width / 2, 156);

      // Ambient silk strands & 2 mid-air background butterflies (safe in middle/right)
      const L = Math.round(w * 0.34), R = Math.round(w * 0.84), D = R - L;
      const energy = sm((D - 125) / 254);
      const sx = 0.68 + 0.32 * sm((D - 120) / 355);
      const drift = (q, z, offset = 0) => {
        const u = q * 1.17 + 0.05 * sin(z) - 0.06;
        return 86 + energy * (18 * sin(5.96 * u + 0.2 * cos(z + 0.37)) + 4 * sin(10 * u + z))
          + offset * (10 * sin(u * 6 + 0.3 * cos(z) + 1.85) + 6 * cos(q * 9 - z)) + 2.5 * sin(z + q * 3);
      };
      const glide = (id, z) => {
        const q = id ? 0.72 + 0.048 * cos(z + 0.4) : 0.27 + 0.042 * sin(z - 0.5);
        const y = id ? 66 + 13 * sin(z - 0.35) : 44 + 11 * cos(z + 0.3);
        return [L + D * q, y];
      };
      const colAt = (u) => (u < 0.33 ? "#ffb3d8" : u < 0.63 ? "#ffe6c3" : "#dec5ff");
      c.save();
      c.globalCompositeOperation = "lighter";
      const light = pr.grad(L, 0, R, 0, ["#e968bc00", "#fb66c8", "#ff9e91", "#ffdbbd", "#e4acff", "#ba83ff", "#93bbff00"]);
      for (let j = -9; j <= 9; j++) {
        const a = j / 9, p = new Path2D();
        for (let n = 0; n <= 58; n++) { const q = n / 58; p.lineTo(L + D * q, drift(q, v, a) + a * a * 9 * sin(4 * q + v)); }
        c.globalAlpha = (0.028 + 0.014 * cos(v + 3 * a) + (j === 0 ? 0.26 : 0) + (Math.abs(j) === 9 ? 0.09 : 0)) * (0.65 + 0.35 * energy);
        pr.line(p, light, j === 0 ? 1.0 : 0.62);
      }
      for (let id = 0; id <= 1; id++) {
        const [x, y] = glide(id, v), [px] = glide(id, v - 0.12), dx = x - px;
        const col = id ? "#b080ff" : "#ff6fae";
        const sz = (id ? 0.88 : 0.68) * sx * (1 + 0.025 * sin(v + id));
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.45;
        pr.glow(x, y, 66 * sz, 46 * sz, col + "3d");
        pr.setSeed(5898 + id * 99);
        for (let j = 0; j < 10; j++) {
          const h = j / 10, [tx, ty] = glide(id, v - h * 0.55), r = pr.rand();
          c.globalAlpha = (1 - h) * (0.18 + r * 0.24);
          pr.dot(tx + sin(14 * j + v) * h * 7, ty + cos(j * 9 + v) * h * 8, 0.35 + r * 0.65, j % 2 ? "#fff1c1" : col);
        }
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1;
        const pose = (id ? -0.18 : 0.22) + 0.16 * Math.tanh(dx / 6) + 0.08 * sin(v + 0.9 * id);
        const beat = v * (id ? 7 : 8) + 0.6 * sin(v + id) + id * 1.7;
        pr.butterfly(x, y, sz, pose, beat, 0.62 + 0.12 * cos(v * 2 + id * 2.2), id, v + id);
        c.globalAlpha = 0.45 + 0.2 * cos(v * 2 + id);
        pr.shimmer(x + sz * (id ? 30 : -26), y - 18 * sz, 2.2 + 0.5 * sin(v * 2), "#ffefce");
      }
      c.restore();
      pr.drawButterflyBorder(w, 156, false, v, borderOpacity);
      c.restore();
    }

    function renderMobileBg(t) {
      const dpr = canvas.width / W;
      const c = target;
      currentCtx = c;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#190f1d");
      bg.addColorStop(0.32, "#130b16");
      bg.addColorStop(1, "#0d0911");
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      const v = (t * PI) / 4;
      c.save();
      c.globalCompositeOperation = "lighter";
      pr.glow(72, 92, 165, 110, "#ed4a982c");
      pr.glow(330, 74, 150, 115, "#9a66ff28");
      pr.glow(200, 190, 210, 90, "#f278c416");
      c.restore();

      // Ambient rising dust & 2 background butterflies on upper-right (hero avatar butterfly is in Layer 3!)
      c.save();
      pr.setSeed(765);
      for (let i = 0; i < 66; i++) {
        let x = pr.rand() * 145 + 4;
        const y = (pr.rand() * 210 + 210 - (t * ((i % 3) + 1) * 210) / 8) % 210;
        const r = pr.rand();
        if (i % 2) x = 390 - x;
        const b = 0.5 + 0.5 * sin(i + v * 3);
        c.globalAlpha = clamp(y / 28) * clamp((200 - y) / 48) * (0.28 + 0.7 * b);
        x += 6 * sin(v * 2 + i);
        if (i % 7 === 0) pr.shimmer(x, y, 1 + r * 2 + b * 2, i % 2 ? "#fff3cf" : "#ffcef5");
        else { pr.glow(x, y, r * 5, r * 5, "#fface198"); pr.dot(x, y, r * 0.9 + 0.2, "#fff2ca"); }
      }
      // Two ambient upper-right butterflies
      const ambient = [
        { x: 334 + 13 * sin(v + 0.8), y: 74 + 14 * sin(v - 0.28), r: -0.34 + 0.2 * cos(v), l: 0.54 + 0.04 * cos(v), f: v * 11 + 1 + sin(v * 2) * 0.28, pal: 1 },
        { x: 274 + 12 * cos(v + 0.35), y: 44 + 10 * sin(v * 2), r: 0.28 + 0.2 * sin(v), l: 0.30 + 0.03 * sin(v), f: v * 13 + 2 + sin(v * 2) * 0.28, pal: 1 },
      ];
      for (let i = 0; i < ambient.length; i++) {
        const b = ambient[i];
        c.globalAlpha = i === 1 ? 0.86 : 1;
        pr.butterfly(b.x, b.y, b.l, b.r, b.f, 0.2, b.pal, v * 2 + 1.45 * (i + 1));
      }
      c.restore();
      pr.drawButterflyBorder(390, 294, true, v, borderOpacity * 0.75);
    }

    resize();
    return {
      resize,
      setPlatform(p) { mode = p; resize(); },
      render(time) {
        const t = mod(time);
        if (mode === "mobile") renderMobileBg(t);
        else renderWebBg(t);
      },
    };
  }

  // ── LAYER 3: Standalone Transparent Avatar Frame (160x160 logical coords, center=(80,80), avatar radius=44) ──
  function mountAvatarFrame(canvas) {
    const target = canvas.getContext("2d");
    const pr = createPrimitives(() => target);
    const SIZE = 160;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const px = Math.max(160, Math.round((rect.width || SIZE) * dpr));
      canvas.width = px;
      canvas.height = px;
    }

    function settle(t) {
      const v = (t * PI) / 4;
      const fly = 0.5 + 0.5 * cos(v);
      const a = sm((fly - 0.25) / 0.74);
      // Perches cleanly on top-right rim of the avatar circle (cx=80, cy=80, r=44)
      return [
        104 - 72 * (1 - (1 - a) ** 2),
        44 + 66 * a ** 3 + 3 * a * sin(3 * v),
        0.49 - 0.98 * sin(v) * a,
        0.74 - 0.14 * a,
        1 - a,
      ];
    }

    resize();
    return {
      resize,
      render(time) {
        const t = mod(time);
        const v = (t * PI) / 4;
        const scale = canvas.width / SIZE;
        const c = target;
        c.setTransform(scale, 0, 0, scale, 0, 0);
        c.clearRect(0, 0, SIZE, SIZE);

        // 1. Three counter-rotating luminous rose-gold & magenta orbit rings around avatar rim (r=44)
        c.save();
        c.translate(80, 80);
        c.globalCompositeOperation = "lighter";
        for (let j = 0; j < 3; j++) {
          c.save();
          const p = new Path2D();
          p.arc(0, 0, 45.5 + j * 3.1, 0, tau);
          if (j === 2) c.setLineDash([0.8, 4.2]);
          c.rotate(v * (j % 2 ? 1 : -1));
          pr.line(
            p,
            pr.grad(-46, -16, 46, 22, ["#ffe09b", "#e64ba585", "#ffe1b6e0", "#ff8de265", "#ffc88d"]),
            j === 0 ? 1.35 : 0.85,
          );
          c.restore();
        }
        c.setLineDash([]);
        // 3 orbiting golden star glints along outer ring
        for (let i = 0; i < 3; i++) {
          const k = (i * tau) / 3 + v;
          pr.glint(48.5 * cos(k), 48.5 * sin(k), 3.9 + 1.5 * sin(k * 3 + 2 * i), "#ffe4b1");
        }
        c.restore();

        // 2. Luminous rim sparkles & fairy-dust trail
        const [x, y, r, l, s] = settle(t);
        pr.setSeed(992);
        for (let i = 0; i < 18; i++) {
          let xx = 18 + pr.rand() * 124, yy = 18 + pr.rand() * 124;
          xx += sin(i + v) * 3.8;
          yy += cos(i + v) * 3.8;
          if (Math.hypot(xx - 80, yy - 80) < 42) continue;
          c.globalAlpha = (0.42 + 0.25 * sin(v + i)) * (xx > 96 && yy > 68 ? 0.15 : 1);
          if (i % 9 === 0) pr.shimmer(xx, yy, 2.0 + 0.6 * sin(v + i), "#ffd4e9");
          else pr.dot(xx, yy, 0.42 + pr.rand() * 0.68, "#ffdfb9");
        }
        for (let i = 0; i < 12; i++) {
          const a = i / 12, [px, py] = settle(t - a * 0.82);
          c.globalAlpha = (0.8 - a * 0.8) * 0.62;
          pr.dot(px + (pr.rand() - 0.5) * a * 18, py + (pr.rand() - 0.5) * a * 20, 0.4 + pr.rand() * 0.78, "#ffd3f2");
        }

        // 3. Hero Butterfly Kiss butterfly perched cleanly IN FRONT OF avatar rim!
        c.globalAlpha = 1;
        pr.butterfly(x, y, l, r, 9 * v + 1.2 * sin(v) + 0.4 * sin(2 * v), s, 0, v + 0.7);
        c.globalAlpha = 0.62;
        pr.shimmer(x - 20, y - 5, 2.4 + 0.8 * sin(v * 2), "#fff5dc");
        c.globalAlpha = 1;
      },
    };
  }

  window.ButterflyLayeredFX = { mountBackground, mountAvatarFrame };
})();
