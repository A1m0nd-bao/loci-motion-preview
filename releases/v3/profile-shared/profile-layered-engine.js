// Sipplay Profile Themes · Original Engine 3-Layer Adapter
// Preserves 100% of each theme's original artwork & motion from sipplay-profile-*-transparent.html,
// cleanly separated into Layer 1 (Pure Background) and Layer 3 (Standalone Foreground Avatar Frame).
(() => {
  function mount(
    canvas,
    {
      platform = "web",
      effect = "butterfly",
      autoplay = true,
      width,
      speed = 1,
      knockout: enableKnockout = true,
      safeZones = null,
      borderOpacity = 0.5,
      layerMode = "full",
    } = {},
  ) {
    if (
      !["web", "mobile"].includes(platform) ||
      !["meteor", "butterfly", "aurora", "firefly", "golddust", "rain", "loveletter", "supernova"].includes(effect)
    )
      throw new TypeError("Invalid platform or effect");
    const target = canvas.getContext("2d");
    if (!target) throw new Error("Canvas 2D context unavailable");
    const webSize = 1,
      PI = Math.PI,
      tau = PI * 2,
      { sin, cos, pow, sqrt } = Math;
    const mobileMode = platform === "mobile",
      parent = canvas.parentElement;
    if (!parent && !mobileMode && width === undefined)
      throw new Error("Specify width or attach Web canvas to a sized parent");
    const staticTime = effect === "butterfly" ? 103 / 30 : 92 / 30;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = autoplay,
      visible = true,
      dead = false,
      frame = 0,
      prev = 0,
      next = 0,
      playbackSpeed = Number.isFinite(speed) && speed > 0 ? speed : 1,
      borderAlpha = Number.isFinite(borderOpacity)
        ? Math.max(0, Math.min(1, borderOpacity))
        : 0.5,
      current = motion.matches ? staticTime : 0,
      W;
    let c, seed;
    const rand = () =>
      (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    function grad(x, y, X, Y, colors) {
      let g = c.createLinearGradient(x, y, X, Y);
      colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
      return g;
    }
    function wash(...a) {
      c.fillStyle = grad(0, 0, 0, 230, a);
      c.fillRect(0, 0, 390, 230);
    }
    function glow(x, y, w, h, color) {
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    function line(p, s, l = 0.5) {
      c.strokeStyle = s;
      c.lineWidth = l;
      c.stroke(p);
    }
    function fill(p, s) {
      c.fillStyle = s;
      c.fill(p);
    }
    function dot(x, y, r, s) {
      let p = new Path2D();
      p.arc(x, y, r, 0, tau);
      fill(p, s);
    }
    function star(x, y, r, col = "#ffeedd") {
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      glow(0, 0, 2, 2, col + "55");
      fill(
        new Path2D(
          "M0 -1.4Q.07 -.09 .94 0Q.08 .06 0 1.4Q-.07 .08 -.94 0Q-.08 -.06 0 -1.4",
        ),
        col,
      );
      c.restore();
    }
    const ctx = [target],
      clamp = (v) => Math.max(0, Math.min(1, v)),
      mix = (a, b, t) => a + (b - a) * t,
      sm = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v)),
      mod = (t) => ((t % 8) + 8) % 8;
    // Butterfly geometry, materials and mobile flight
    const fore = new Path2D(
      "M0 0C4 -18 14 -32 35 -37Q43 -39 41 -32C40 -27 36 -22 37 -19Q33 -16 33 -12Q29 -11 28 -8Q25 -8 22 -5Q15 -1 0 2Z",
    );
    const hind = new Path2D(
      "M0 -1Q13 -12 25 -8C33 -5 32 3 28 8Q25 8 23 13Q20 12 19 15C16 18 20 26 14 30C16 23 11 20 9 18Q6 19 5 15Q2 14 2 10Z",
    );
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
    const veins = new Path2D(
      "M1 0Q27 -23 40 -36M1 0Q23 -12 36 -22M1 0Q24 -6 31 -12M1 0Q21 -1 30 -5M1 0Q15 4 30 2M1 0Q13 9 25 10M1 0Q13 13 18 17M1 0Q7 12 9 18",
    );
    const palettes = [
      ["#ffc192", "#f970ab", "#c933a2", "#6826bb", "#ffa9db", "#fff4db"],
      ["#ffe9cd", "#ffbced", "#ac83ff", "#6752cb", "#92e9ff", "#fff7e5"],
    ];
    function wing(side, angle, bank, pitch, light, pal) {
      c.save();
      let theta = angle + side * bank,
        fold = sin(theta),
        spread = cos(theta);
      c.transform(
        side * spread,
        fold * sin(pitch),
        0,
        cos(pitch),
        side * 0.59,
        0,
      );
      let ink = grad(0, 4, 39, -32, pal),
        trim = grad(6, 15, 23, -37, [
          "#ffcef6",
          "#fff6d7",
          "#f9aefb",
          "#fff7d5",
        ]);
      c.lineJoin = "round";
      for (let p of [hind, fore]) {
        fill(p, ink);
        line(p, "#6f396f99", 1.95);
        line(p, trim, 1.16);
      }
      for (let i = 0; i < cells.length; i++) {
        let p = cells[i];
        fill(
          p,
          grad(0, 0, i < 4 ? 34 : 24, i < 4 ? -24 : 10, [
            "#fffce4",
            "#ffdbe78c",
            "#fff1ff20",
            "#fff7f3cb",
          ]),
        );
        line(p, "#fffada9e", 0.45);
      }
      line(veins, "#fffaec99", 0.45);
      c.save();
      let outline = new Path2D();
      outline.addPath(fore);
      outline.addPath(hind);
      c.clip(outline);
      let k = light * 52 - 6 + side * 2;
      c.fillStyle = grad(k - 14, 4, k + 13, -8, [
        "#fff0",
        "#fff3",
        "#fff6",
        "#fff2",
        "#fff0",
      ]);
      c.fillRect(-1, -41, 47, 75);
      glow(4, 0, 22, 20, "#fffccc64");
      c.restore();
      for (let [x, y, r] of [
        [38, -32, 1.3],
        [35, -28, 0.8],
        [34, -21, 1.2],
        [31, -15, 0.84],
        [27, -10, 0.72],
        [28, -1, 1.24],
        [26, 5, 1],
        [21, 10, 0.89],
        [15, 15, 0.9],
        [11, 17, 0.6],
      ])
        dot(x, y, r, "#fffbe2");
      c.restore();
    }
    function butterfly(x, y, scale, roll, f, s, pal, phase) {
      c.save();
      c.translate(x, y);
      c.rotate(roll);
      c.scale(scale, scale);
      glow(0, -3, 59, 46, pal ? "#cab1ff50" : "#fda4df66");
      let bank = 0.18 * sin(phase) + 0.09,
        a = 0.16 + (1.09 - 0.57 * s) * (0.5 + 0.5 * cos(f)),
        pitch = 0.33 + 0.19 * sin(phase);
      for (let side of [-1, 1])
        wing(
          side,
          a,
          bank,
          pitch,
          0.5 + 0.48 * sin(f * 0.5 + phase),
          palettes[pal],
        );
      let antenna = new Path2D("M0 -4Q-2 -13 -9 -16M0 -4Q2 -13 9 -16");
      line(antenna, "#673958aa", 1.48);
      line(antenna, "#ffefc9", 0.82);
      dot(-9, -16, 1, "#fff5ce");
      dot(9, -16, 1, "#fff5ce");
      let body = new Path2D("M0 -7C-4 -4 -1.5 10 0 15C1.5 10 4 -4 0 -7");
      fill(
        body,
        grad(-2, 0, 2, 0, ["#762b74", "#ffe0a1", "#fffde7", "#a75f86"]),
      );
      line(body, "#fff6ce", 0.5);
      dot(0, -6, 1.98, "#ffe3ac");
      dot(0.5, -6.7, 0.9, "#fff");
      star(0, -1, 3.6);
      c.restore();
    }
    function curve(p, k) {
      let a = 1 - k;
      return [0, 1].map(
        (j) =>
          a * a * a * p[j] +
          3 * a * a * k * p[j + 2] +
          3 * a * k * k * p[j + 4] +
          k * k * k * p[j + 6],
      );
    }
    function path(i, time) {
      let t = mod(time),
        v = (t * PI) / 4,
        X,
        Y,
        R,
        S = 0,
        L = 1;
      if (i == 0) {
        if (t < 2.6) {
          let q = t / 2.6,
            k = 1 - (1 - q) ** 1.55;
          [X, Y] = curve([-42, 86, 72, 94, 114, -24, 72, 114], k);
          Y += sin(4 * PI * q) * 5 * (1 - q);
          R = mix(1.24, 0.48, k) + 0.39 * sin(q * tau);
          S = sm((t - 2.18) / 0.42);
        } else if (t < 5.75) {
          X = 72;
          Y = 114;
          R = 0.48;
          S = 1;
        } else {
          let q = (t - 5.75) / 2.25;
          [X, Y] = curve([72, 114, 85, 47, 5, 88, -42, 86], q * q * (2 - q));
          R = 0.48 - 1.91 * sm(q * 1.9);
          S = 1 - sm(q * 3.1);
        }
        L = 0.76 + 0.08 * sin(v * 2) * (1 - S);
      } else if (i == 1) {
        X = 342 + 12 * sin(v + 0.8);
        Y = 64 + 14 * sin(v - 0.28);
        R = -0.34 + 0.2 * cos(v);
        L = 0.51 + 0.04 * cos(v);
      } else {
        X = 284 + 12 * cos(v + 0.35);
        Y = 38 + 10 * sin(v * 2);
        R = 0.28 + 0.2 * sin(v);
        L = 0.265 + 0.03 * sin(v);
      }
      return [X, Y, R, L, S];
    }
    function shimmer(x, y, r, col) {
      glow(x, y, r * 2.6, r * 2.6, col + "6f");
      star(x, y, r, col);
    }
    function drawButterflyBorder(w, h, phone, v, opacity) {
      if (opacity <= 0.005) return;
      const rad = phone ? 18 : 14;
      const shift = 40 * sin(v);
      const borderGrad = grad(shift, 0, w + shift, h, [
        "#ff9dd4",
        "#ffe7ba",
        "#caa2ff",
        "#ffefd0",
        "#ff9dd4",
      ]);
      c.save();
      c.globalCompositeOperation = "source-over";
      const outer = new Path2D();
      outer.roundRect(1.5, 1.5, Math.max(4, w - 3), Math.max(4, h - 3), rad);
      c.globalAlpha = 0.24 * opacity;
      line(outer, borderGrad, 3.6);
      c.globalAlpha = 0.88 * opacity;
      line(outer, borderGrad, 1.15);

      const inner = new Path2D();
      inner.roundRect(
        4.5,
        4.5,
        Math.max(4, w - 9),
        Math.max(4, h - 9),
        Math.max(8, rad - 3),
      );
      c.globalAlpha = 0.36 * opacity;
      line(inner, borderGrad, 0.55);

      // Corner filigree brackets & star accents
      const corners = phone
        ? [
            [11, 11],
            [w - 11, 11],
          ]
        : [
            [10, 10],
            [w - 10, 10],
            [10, h - 10],
            [w - 10, h - 10],
          ];
      c.globalAlpha = 0.72 * opacity;
      for (let idx = 0; idx < corners.length; idx++) {
        const [cx, cy] = corners[idx];
        glimmer(cx, cy, 2.2 + 0.4 * sin(v + idx), idx % 2 ? "#e5ccff" : "#ffefd0");
      }
      c.restore();
    }
    let intensity = 0.96;
    function draw(time) {
      let t = mod(time),
        v = (t * PI) / 4;
      c = ctx[0];
      c.setTransform(3, 0, 0, 3, 0, 0);
      c.clearRect(0, 0, 390, 230);
      c.save();
      seed = 765;
      for (let i = 0; i < 66; i++) {
        let x = rand() * 104 + 4,
          y = (rand() * 155 + 155 - (t * ((i % 3) + 1) * 155) / 8) % 155,
          r = rand();
        if (i % 2) x = 390 - x;
        let b = 0.5 + 0.5 * sin(i + v * 3);
        c.globalAlpha =
          clamp(y / 24) * clamp((147 - y) / 37) * (0.28 + 0.7 * b);
        x += 6 * sin(v * 2 + i);
        if (i % 7 === 0)
          shimmer(x, y, 1 + r * 2 + b * 2, i % 2 ? "#fff3cf" : "#ffcef5");
        else {
          glow(x, y, r * 5, r * 5, "#fface198");
          dot(x, y, r * 0.9 + 0.2, "#fff2ca");
        }
      }
      for (let i of [2, 1, 0]) {
        let [x, y, r, l, s] = path(i, t),
          j = i ? 1 : 0;
        let p = new Path2D();
        for (let u = 0; u <= 30; u++) {
          let [px, py] = path(i, t - u * 0.024);
          p.lineTo(px, py);
        }
        let [tx, ty] = path(i, t - 0.72);
        if (Math.hypot(x - tx, y - ty) > 5) {
          c.globalAlpha = i ? 0.44 : 0.71;
          line(
            p,
            grad(tx, ty, x, y, ["#fac1f000", "#ffceff69", "#fff1cf"]),
            i ? 0.5 : 0.8,
          );
        }
        seed = 871 + i;
        for (let k = 0; k < 14; k++) {
          let d = rand(),
            [px, py] = path(i, t - d * 0.85);
          px += d * (rand() - 0.5) * 20;
          py += d * (rand() - 0.34) * 20;
          c.globalAlpha =
            (1 - d) *
            (0.45 + 0.25 * cos(k * 7 + v * 2)) *
            (i ? 0.58 : 0.78) *
            (1 - 0.66 * s);
          if (k % 6 === 0) shimmer(px, py, rand() * 2.0 + 0.6, "#fff2db");
          else dot(px, py, rand() * 0.85 + 0.25, "#ffe8da");
        }
        c.globalAlpha = i === 2 ? 0.85 : 1;
        let f =
          i === 0
            ? t < 2.6
              ? tau * 2.4 * t
              : t < 5.75
                ? tau * (6.24 + (t - 2.6) * 0.72)
                : tau * (8.508 + (t - 5.75) * 2.4)
            : v * (i === 1 ? 11 : 13) + i + sin(v * 2) * 0.28;
        butterfly(x, y, l, r, f, s, j, v * 2 + 1.45 * i);
        if (!i) {
          c.globalAlpha = 0.57 * s;
          glow(68, 119, 31, 12, "#ffb4edb5");
          shimmer(84, 106, 3.4 + 2.7 * sin(v * 4), "#fff6d8");
          shimmer(52, 96, 2.6 + 1.8 * cos(v * 5), "#ffdcf3");
        }
      }
      c.restore();
      drawButterflyBorder(390, 230, true, v, borderAlpha);
      c.globalCompositeOperation = "destination-in";
      c.globalAlpha = intensity;
      wash("#fff", "#fff", "#fff", "#ffffff25", "#ffffff00");
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
    }
    // Web avatar and luminous edges
    function settle(t) {
      let v = (t * PI) / 4,
        fly = 0.5 + 0.5 * cos(v),
        a = sm((fly - 0.25) / 0.74);
      return [
        96 - 73 * (1 - (1 - a) ** 2),
        40 + 68 * a ** 3 + 3 * a * sin(3 * v),
        0.49 - 0.98 * sin(v) * a,
        0.755 - 0.16 * a,
        1 - a,
      ];
    }
    function mainWing(t) {
      let v = (t * PI) / 4,
        [x, y, r, l, s] = settle(t);
      seed = 992;
      for (let i = 0; i < 18; i++) {
        let xx = 14 + rand() * 114,
          yy = 14 + rand() * 118;
        xx += sin(i + v) * 4;
        yy += cos(i + v) * 4;
        if (Math.hypot(xx - 76, yy - 76) < 41) continue;
        c.globalAlpha =
          (0.38 + 0.24 * sin(v + i)) * (xx > 90 && yy > 64 ? 0.05 : 1);
        if (i % 9 === 0) shimmer(xx, yy, 1.9 + 0.6 * sin(v + i), "#ffd4e9");
        else dot(xx, yy, 0.38 + rand() * 0.65, "#ffdfb9");
      }
      for (let i = 0; i < 12; i++) {
        let a = i / 12,
          [px, py] = settle(t - a * 0.82);
        c.globalAlpha = (0.8 - a * 0.8) * 0.55;
        dot(
          px + (rand() - 0.5) * a * 20,
          py + (rand() - 0.5) * a * 22,
          0.35 + rand() * 0.75,
          "#ffd3f2",
        );
      }
      c.globalAlpha = 1;
      butterfly(
        x,
        y,
        l,
        r,
        9 * v + 1.2 * sin(v) + 0.4 * sin(2 * v),
        s,
        0,
        v + 0.7,
      );
      c.globalAlpha = 0.56;
      shimmer(x - 22, y - 5, 2.4 + 0.8 * sin(v * 2), "#fff5dc");
      c.globalAlpha = 1;
    }
    // An open current of light with two independent gliding paths, in header coordinates.
    const sides = document.createElement("canvas"),
      jewel = sides.getContext("2d");
    let luxe = 1;
    const knockout = document.createElement("canvas");
    function glint(x, y, r, clr = "#ffe8bf") {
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
    function lace(p, color, width = 0.65) {
      line(new Path2D(p), color, width);
    }
    function moonleaf(x, y, angle, size, z, hue) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      let shade = hue ? "#7657fb" : "#e2389c",
        hi = hue ? "#88dfff" : "#ffbb91",
        k = sin(z);
      let lip = grad(0, 0, 41, -10, [
        "#fce5c137",
        hi + "d6",
        "#fcdeff80",
        "#fff0c1",
      ]);
      let shape = new Path2D(
        "M0 0C10 -1 18 -18 43 -9Q36 -6 32 -3C20 7 12 -1 0 0Z",
      );
      fill(
        shape,
        grad(2, -2, 41, -7, [
          shade + "10",
          shade + "7f",
          hi + "76",
          "#ffe3a4a6",
        ]),
      );
      line(shape, lip, 0.7);
      lace("M0 0C13 -1 21 -8 42 -9", lip, 0.8);
      fill(new Path2D("M15 -4L29 -11L24 -1Z"), hi + "44");
      c.globalAlpha *= 0.65 + 0.31 * k;
      dot(42, -9, 1.1, "#fff5d5");
      c.restore();
    }
    function feather(x, y, a, len, b, z, hue) {
      c.save();
      c.globalAlpha *= 0.76;
      c.translate(x, y);
      c.rotate(a);
      c.scale(len / 165, b / 28);
      let v = sin(z),
        base = hue ? "#9d67ff" : "#ed579d",
        cool = hue ? "#64baff" : "#ffd59a";
      let shell =
        "M0 0 C38 -2 61 " +
        (-45 - 6 * v) +
        " 165 -18 Q130 -14 116 -7 Q75 12 0 0Z";
      let p = new Path2D(shell),
        rim = grad(0, 0, 160, 0, [
          "#ffddbb24",
          base + "bd",
          "#ffe5b3b3",
          cool + "75",
          "#ffdeacaa",
        ]);
      fill(
        p,
        grad(16, -23, 21, 6, [
          cool + "46",
          base + "50",
          base + "0e",
          cool + "65",
        ]),
      );
      line(p, rim, 0.88);
      c.save();
      c.clip(p);
      for (let i = 0; i < 14; i++) {
        let q = i / 14,
          g = new Path2D();
        g.moveTo(0, 1);
        g.bezierCurveTo(45, -12 * q, 67, 10 - 49 * q + v * 4, 168, -18);
        line(g, i % 4 === 0 ? "#fff3d566" : cool + "44", 0.5);
      }
      let sx = 75 + 82 * sin(z);
      c.fillStyle = grad(sx - 25, 0, sx + 25, -22, [
        "#ffffff00",
        "#ffeace45",
        "#ffffff00",
      ]);
      c.fillRect(0, -42, 168, 59);
      c.restore();
      lace("M0 0 Q45 4 112 -13 Q140 -18 165 -18", rim, 0.63);
      c.restore();
    }
    function wingCorner(t, side, scale) {
      c.save();
      c.globalAlpha *= 0.52;
      let v = side ? (t * PI) / 4 : (-t * PI) / 4 + 0.5;
      c.scale(scale, 1);
      let move = sin(v) * 4,
        shade = side ? "#9458ff" : "#ff53b5";
      glow(0, 135, 206, 90, shade + "38");
      glow(48, 139, 126, 31, shade + "3c");
      let gold = grad(0, 70, 235, 142, [
        "#fbb8799e",
        "#ffead3",
        "#ffd09e99",
        "#f1b9e066",
        "#ffbbdd00",
      ]);
      feather(-29, 161, -0.48 + move * 0.008, 132, 32, v + 0.3, side);
      feather(-17, 157, -0.18 + move * 0.008, 171, 22, v + 2, side);
      feather(-13, 166, 0.015 + move * 0.005, 206, 24, v + 1, !side);
      for (let i = 0; i < 3; i++) {
        let p = new Path2D();
        p.moveTo(-6, 57 + i * 14);
        p.bezierCurveTo(
          21,
          146 - i * 7,
          101,
          158 - 3 * i + move,
          207,
          123 + i * 10,
        );
        line(p, gold, i ? 0.54 : 1.05);
      }
      for (let i = 0; i < 4; i++) {
        let p = new Path2D();
        p.moveTo(-6, 18 + i * 10);
        p.bezierCurveTo(
          65,
          111 + move + i * 24,
          88,
          90 + move + i * 4,
          227,
          141,
        );
        line(
          p,
          grad(0, 24, 210, 141, [
            "#fff0c4ba",
            shade + "65",
            "#ffeab049",
            "#ffeabc00",
          ]),
          i === 0 ? 0.92 : 0.4,
        );
      }
      moonleaf(14, 88, -1.26 + 0.11 * cos(v), 0.81, v, side);
      moonleaf(23, 107, -1.06 + 0.11 * sin(v), 0.58, v + 2, !side);
      moonleaf(65, 137, -0.32 + 0.09 * cos(v), 0.54, v + 1, side);
      moonleaf(88, 141, 0.48 + 0.08 * cos(v), 0.69, v, side);
      moonleaf(119, 137, 0.035 + 0.1 * cos(v), 0.48, v + 4, !side);
      seed = 866;
      for (let j = 0; j < 18; j++) {
        let q = j / 18,
          [x, y] = curve([0, 65, 28, 143, 95, 158 + move, 208, 126], q);
        dot(x, y, rand() * 0.9 + 0.4, "#ffe9bfab");
      }
      glint(27, 110 + move * 0.4, 4.8 + sin(v * 3) * 1.8);
      glint(87, 135 + move * 0.4, 3.7 + cos(v * 2) * 1.5, "#ffdbea");
      c.restore();
    }
    function aura(g, w, t) {
      if (!luxe) return;
      if (sides.width !== w * 2) {
        sides.width = w * 2;
        sides.height = 312;
      }
      c = jewel;
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, w, 156);
      c.save();
      const v = (t * PI) / 4,
        wide = sm((w - 410) / 310),
        hot = 0.5 + 0.5 * cos(v * 2);
      c.globalCompositeOperation = "lighter";
      glow(56, 21, 169, 63, "#ed4a9828");
      glow(w - 14, 46, 180, 120, "#9359fd20");
      glow(w * 0.72, 12, w * 0.26, 51, "#a980ff14");
      if (w > 750) {
        glow(389 + 27 * cos(v), 85, 120, 92, "#fd6fbe21");
        glow(w - 214 + 23 * sin(v), 66, 123, 82, "#9983ff20");
      }
      glow(w * 0.42, 139, w * 0.28, 46, "#ff5dba14");
      c.save();
      for (let i = 0; i < 2; i++) {
        c.save();
        if (i) {
          c.translate(w, 0);
          c.scale(-1, 1);
        }
        wingCorner(t, i, i ? 0.58 + 0.52 * wide : 0.76);
        let u = (i ? -v : v) + 0.87;
        let s = (i ? 1 : 0.86) * (0.57 + 0.43 * wide);
        c.save();
        c.translate(-4, 1);
        c.scale(s, 1);
        let tint = i ? "#ac8aff" : "#ff85ba";
        for (let j = 0; j < 15; j++) {
          let q = j / 14,
            arc = new Path2D();
          arc.moveTo(-12, 74 - 62 * q);
          arc.bezierCurveTo(
            56 + 21 * cos(u),
            -58 + 84 * q,
            127,
            44 - 62 * q + 7 * sin(u),
            355,
            -6,
          );
          let ink = grad(0, 21, 345, 0, [
            "#ffdc9a",
            tint,
            "#ffcead",
            tint,
            "#d1aaf900",
          ]);
          c.globalAlpha = j == 0 ? 0.38 : j == 14 ? 0.24 : 0.045;
          line(arc, ink, 0.72);
        }
        c.globalAlpha = 1;
        for (let j = 0; j < 29; j++) {
          let q = j / 29,
            [x, y] = curve(
              [-12, 72, 56 + 21 * cos(u), -58, 127, 44 + 7 * sin(u), 355, -6],
              q,
            );
          c.globalAlpha = 0.28 + 0.16 * cos(2 * v + j * 0.69);
          dot(x, y, j % 3 == 0 ? 1.15 : 0.6, "#ffd9b7");
        }
        c.globalAlpha = 0.5;
        moonleaf(20, 27, -0.24 + 0.055 * cos(u), 0.84, u, !i);
        moonleaf(36, 18, -0.08 + 0.06 * sin(u), 0.77, u + 2, i);
        moonleaf(45, 15, 0.26 + 0.05 * cos(u), 0.61, u, i);
        glint(24, 24 + cos(u) * 4, 4.8 + cos(2 * u) * 1.0);
        c.restore();
        c.restore();
      }
      c.restore();
      // orbit around avatar
      c.save();
      c.translate(76, 76);
      for (let j = 0; j < 3; j++) {
        let p = new Path2D();
        p.arc(0, 0, 46 + j * 3.2, 0, tau);
        if (j == 2) c.setLineDash([0.6, 4.2]);
        c.rotate(v * (j % 2 ? 1 : -1));
        line(
          p,
          grad(-45, -16, 46, 22, [
            "#ffe09b",
            "#e64ba575",
            "#ffe1b6d4",
            "#ff8de257",
            "#ffc88d",
          ]),
          j === 0 ? 1.1 : 0.73,
        );
      }
      c.setLineDash([]);
      for (let i = 0; i < 3; i++) {
        let k = (i * tau) / 3 + v;
        glint(
          49 * cos(k),
          49 * sin(k),
          3.7 + 1.6 * sin(k * 3 + 2 * i),
          "#ffe4b1",
        );
      }
      c.restore();
      // Iridescent dust from corner to corner
      for (let i = 0; i < 6; i++) {
        let x = ((i + 0.5) * w) / 6,
          y = 9 + 7 * sin(i * 6 + v),
          r = 1.2 + 1.9 * (1 + cos(i * 5 + v * 2));
        c.globalAlpha = 0.36 + 0.24 * sin(i + v * 3);
        glint(x + 11 * sin(v + 3 * i), y, r, i % 2 ? "#f3c5ff" : "#ffe3ac");
      }
      seed = 126;
      for (let i = 0; i < Math.floor(w * 0.39); i++) {
        let x = rand() * w + 6 * sin(v + i),
          z = rand(),
          y = (rand() * 156 + 156 - (t / 8) * 156) % 156;
        let amp =
          (0.5 + 0.46 * cos(i * 0.82 + v * 3)) *
          sm(y / 15) *
          sm((156 - y) / 15);
        let k = 1 - 0.68 * sm(Math.min(y, 156 - y) / 40);
        c.globalAlpha = k * amp;
        let col = i % 3 == 0 ? "#ffd594" : x > w * 0.54 ? "#dac6ff" : "#ff97c7";
        if (i % 21 === 0) glint(x, y, 2.4 + 1.8 * sin(i + v * 2), col);
        else if (i % 9 === 0) {
          glow(x, y, z * 8 + 2, z * 8 + 2, col + "35");
          dot(x, y, z * 1.85 + 0.65, col + "87");
        } else dot(x, y, 0.22 + 1.03 * z, col);
      }
      c.globalAlpha = 1;
      // A low, shifting edge of rose-gold light
      for (let i = 0; i < 11; i++) {
        let p = new Path2D();
        for (let j = 0; j <= 90; j++) {
          let q = j / 90,
            y =
              140 -
              (6 + i) * sin(q * 10 + 0.85 * sin(v) + i * 0.11) +
              5 * cos(17 * q - v);
          p.lineTo(q * w, y);
        }
        c.globalAlpha = i === 0 ? 0.40 : i === 10 ? 0.22 : 0.048;
        line(
          p,
          grad(0, 0, w, 0, [
            "#ffabee",
            "#fda1d2",
            "#ffdea5",
            "#f283c188",
            "#e8c6fa55",
            "#bf9aff",
            "#ffe3bb",
          ]),
          0.79,
        );
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        let q = (i / 3 + t / 8) % 1;
        c.globalAlpha = sm(q * 9) * sm((1 - q) * 9);
        glint(
          q * w,
          140 - 6 * sin(q * 10 + 0.85 * sin(v)) + 5 * cos(17 * q - v),
          4 + 2 * sin(v * 3 + i),
        );
      }
      c.globalAlpha = 1;
      if (w >= 795) {
        c.save();
        c.globalAlpha = 0.7 + 0.2 * sin(v * 2);
        glint(
          340 + 19 * cos(v),
          51 + 13 * sin(v * 2),
          3.8 + 1.1 * sin(v * 2),
          "#ffcae5",
        );
        glint(
          327 + 21 * cos(v),
          43 + 10 * sin(v * 2),
          1.65 + 0.5 * sin(v * 2),
          "#ffda99",
        );
        c.restore();
      }
      if (w >= 590) {
        let x = w - 104 + 21 * cos(v + 0.2),
          y = 98 + 8 * sin(2 * v - 0.48);
        c.globalCompositeOperation = "source-over";
        butterfly(
          x,
          y,
          0.41 + 0.04 * sin(3 * v),
          -0.61 + 0.21 * sin(2 * v),
          v * 14 - 1.4 * cos(2 * v),
          0.55,
          1,
          v,
        );
        glint(x + 17, y - 6, 2 + cos(v * 4));
      }
      c.restore();
      // Keep the avatar, labels and action clear, with a soft fade at the edges.
      if (enableKnockout) {
        if (knockout.width !== w * 2) {
          knockout.width = w * 2;
          knockout.height = 312;
          const mask = knockout.getContext("2d");
          mask.scale(2, 2);
          mask.fillStyle = "black";
          const av = safeZones?.avatar || { cx: 76, cy: 76, r: 44.5 };
          mask.beginPath();
          mask.arc(av.cx, av.cy, av.r, 0, tau);
          mask.fill();
          function safe(x, y, width, height, r) {
            mask.save();
            mask.shadowOffsetX = 2048;
            mask.shadowColor = "black";
            mask.shadowBlur = 28;
            mask.beginPath();
            mask.roundRect(x - 1024, y, width, height, r);
            mask.fill();
            mask.fill();
            mask.restore();
          }
          const nm = safeZones?.name || [132, 26, w < 570 ? 150 : 169, 68, 9];
          const st = safeZones?.stats || [131, 92, w < 570 ? 190 : 225, 36, 7];
          const fl =
            safeZones?.follow ||
            (w < 570 ? [w - 101, 27, 92, 37, 14] : [w - 161, 27, 135, 46, 22]);
          safe(nm[0], nm[1], nm[2], nm[3], nm[4]);
          safe(st[0], st[1], st[2], st[3], st[4]);
          safe(fl[0], fl[1], fl[2], fl[3], fl[4]);
        }
        c.save();
        c.globalCompositeOperation = "destination-out";
        c.drawImage(knockout, 0, 0, w, 156);
        c.restore();
      }
      c.save();
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = grad(0, 137, 0, 156, [
        "#fff",
        "#ffffffe0",
        "#ffffff9e",
        "#ffffff00",
      ]);
      c.fillRect(0, 0, w, 156);
      c.restore();
      c = g;
      c.save();
      c.globalAlpha = luxe;
      c.drawImage(sides, 0, 0, w, 156);
      c.restore();
    }

    function webEffect(g, w, t) {
      c = g;
      c.clearRect(0, 0, w, 156);
      c.save();
      aura(g, w, t);
      mainWing(t);
      let v = (t * PI) / 4;
      drawButterflyBorder(w, 156, false, v, borderAlpha);
      let gap = w - 528;
      if (gap < 108) {
        c.restore();
        return;
      }
      let L = 363,
        R = w - 164,
        D = R - L;
      let energy = sm((D - 125) / 254);
      let sx = webSize * (0.68 + 0.32 * sm((D - 120) / 355)),
        wide = D >= 272;
      function drift(q, z, offset = 0) {
        let u = q * 1.17 + 0.05 * sin(z) - 0.06;
        return (
          86 +
          energy *
            (18 * sin(5.96 * u + 0.2 * cos(z + 0.37)) + 4 * sin(10 * u + z)) +
          offset *
            (10 * sin(u * 6 + 0.3 * cos(z) + 1.85) + 6 * cos(q * 9 - z)) +
          2.5 * sin(z + q * 3)
        );
      }
      function glide(id, z) {
        let q = wide
          ? id
            ? 0.72 + 0.048 * cos(z + 0.4)
            : 0.27 + 0.042 * sin(z - 0.5)
          : 0.5 + 0.06 * sin(z + 0.35);
        let y = wide
          ? id
            ? 66 + 13 * sin(z - 0.35)
            : 44 + 11 * cos(z + 0.3)
          : 54 + 12 * sin(z - 0.3);
        return [L + D * q, y];
      }
      function color(u) {
        return u < 0.33 ? "#ffb3d8" : u < 0.63 ? "#ffe6c3" : "#dec5ff";
      }
      c.globalCompositeOperation = "lighter";

      let light = grad(L, 0, R, 0, [
        "#e968bc00",
        "#fb66c8",
        "#ff9e91",
        "#ffdbbd",
        "#e4acff",
        "#ba83ff",
        "#93bbff00",
      ]);
      // Translucent strands that fan out without forming closed shapes.
      for (let j = -9; j <= 9; j++) {
        let a = j / 9,
          p = new Path2D();
        for (let n = 0; n <= 58; n++) {
          let q = n / 58;
          p.lineTo(L + D * q, drift(q, v, a) + a * a * 9 * sin(4 * q + v));
        }
        c.globalAlpha =
          (0.028 +
            0.014 * cos(v + 3 * a) +
            (j === 0 ? 0.26 : 0) +
            (Math.abs(j) === 9 ? 0.09 : 0)) *
          (0.65 + 0.35 * energy);
        line(p, light, j === 0 ? 1.0 : 0.62);
      }
      for (let j = 0; j < 3; j++) {
        let p = new Path2D();
        for (let i = 0; i <= 54; i++) {
          let q = i / 54;
          p.lineTo(L + D * q, drift(q, v) + cos(6 * q + v) * j * 2.5);
        }
        c.globalAlpha = 0.036;
        line(p, light, 4 + j * 4);
      }
      let nDots = Math.floor(Math.min(110, D * 0.2));
      seed = 5898;
      for (let i = 0; i < nDots; i++) {
        let q = (rand() + 0.03 * sin(v + i) + 1) % 1,
          b = rand(),
          amp = 2 + pow(b, 1.7) * 32;
        let x = L + D * q,
          y = drift(q, v) + amp * cos(i * 1.8 + v),
          a = 0.38 + 0.24 * cos(v + i * 2);
        c.globalAlpha =
          a *
          clamp(q * 7) *
          clamp((1 - q) * 7) *
          clamp((152 - y) / 23) *
          clamp(y / 20);
        let col = color(q),
          r = rand();
        if (i % 35 === 0) shimmer(x, y, 1.2 + 1.8 * r * a, col);
        else {
          if (i % 8 === 0) glow(x, y, 3.6, 3.6, col + "38");
          dot(x, y, 0.21 + r * 0.78, col);
        }
      }
      for (let i = 0; i < 2; i++) {
        let u = (i / 2 + t / 8) % 1,
          x = L + u * D,
          y = drift(u, v);
        c.globalAlpha = pow(sin(u * PI), 2) * 0.56;
        shimmer(x, y, 1.9 + 0.6 * sin(v + i), color(u));
      }
      for (let id = wide ? 0 : 1; id <= 1; id++) {
        let [x, y] = glide(id, v),
          [px] = glide(id, v - 0.12),
          dx = x - px,
          col = id ? "#b080ff" : "#ff6fae",
          sz = (id ? 0.88 : 0.68) * sx * (1 + 0.025 * sin(v + id));
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.45;
        glow(x, y, 66 * sz, 46 * sz, col + "3d");
        for (let j = 0; j < 10; j++) {
          let h = j / 10,
            [tx, ty] = glide(id, v - h * 0.55);
          let r = rand();
          c.globalAlpha = (1 - h) * (0.18 + r * 0.24);
          dot(
            tx + sin(14 * j + v) * h * 7,
            ty + cos(j * 9 + v) * h * 8,
            0.35 + r * 0.65,
            j % 2 ? "#fff1c1" : col,
          );
        }
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1;
        let pose =
          (id ? -0.18 : 0.22) +
          0.16 * Math.tanh(dx / 6) +
          0.08 * sin(v + 0.9 * id);
        let beat = v * (id ? 7 : 8) + 0.6 * sin(v + id) + id * 1.7;
        butterfly(
          x,
          y,
          sz,
          pose,
          beat,
          0.62 + 0.12 * cos(v * 2 + id * 2.2),
          id,
          v + id,
        );
        c.globalAlpha = 0.45 + 0.2 * cos(v * 2 + id);
        shimmer(
          x + sz * (id ? 30 : -26),
          y - 18 * sz,
          2.2 + 0.5 * sin(v * 2),
          "#ffefce",
        );
      }
      c.restore();
    }

    // Enhanced mobile meteor shower
    function halo(x, y, w, h, col) {
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + "00");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }

    const clearPalette = [
      ["#2a529c", "#509ef9", "#8aebff"],
      ["#483584", "#8d73f1", "#c3c0ff"],
      ["#603978", "#bf79e3", "#f4cbff"],
      ["#283f87", "#5683eb", "#b7d6ff"],
    ];
    function needle(x, y, r, light, a, big = false) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      if (!big) halo(0, 0, r * 2.9, r * 2.9, "#22227565");
      halo(0, 0, r * 2.0, r * 2.0, light + "e2");
      halo(0, 0, r * 1.85, r * 0.19, light + "d9");
      c.scale(r, r);
      fill(
        new Path2D(
          "M0 -1.33 Q.07 -.09 .94 0 Q.08 .06 0 1.33 Q-.07 .08 -.94 0 Q-.08 -.06 0 -1.33",
        ),
        "#fff",
      );
      c.restore();
    }
    function clearFall(time, s, i) {
      let [peak, rel, alt, size, duration, key] = s;
      let age = (mod(time - peak + 4) - 4) / (duration * 1.18) + 0.5;
      if (age <= 0 || age >= 1) return;
      let v = age - 0.5,
        angle = 0.42 + 0.024 * sin(i * 15);
      let amp = sm(age / 0.36) * sm((1 - age) / 0.40);
      let sz = size + 0.08,
        vel = 136 * (0.76 + 0.24 * size);
      let x = 390 * rel - v * vel * cos(angle),
        y = alt + v * vel * sin(angle);
      let len = vel * (0.28 + 0.34 * sz) * (0.48 + 0.52 * sm(age / 0.51));
      let [ink, blue, light] = clearPalette[key];
      c.save();
      c.globalAlpha = amp * (size < 0.55 ? 0.52 + 0.18 * size : 0.70 + 0.16 * size);
      c.translate(x, y);
      c.rotate(-angle);
      function ray(l, r, colors) {
        let p = new Path2D();
        p.moveTo(-r * 0.36, 0);
        p.bezierCurveTo(1, -r, l * 0.61, -r * 0.23, l, 0);
        p.bezierCurveTo(l * 0.62, r * 0.23, 1, r, -r * 0.36, 0);
        fill(p, grad(0, 0, l, 0, colors));
      }
      // Dark, feathered contrast follows the meteor, leaving the photograph outside it untouched.
      if (size >= 0.55) {
        halo(len * 0.32, 0, len * 0.79, sz * 15, "#27326e84");
        halo(0, 0, sz * 23, sz * 23, "#2b326f9e");
      }
      ray(len * 1.11, sz * 10, [
        ink + "60",
        ink + "50",
        ink + "30",
        ink + "00",
      ]);
      ray(len * 1.08, sz * 6.1, [
        blue + "cc",
        blue + "98",
        blue + "44",
        blue + "00",
      ]);
      ray(len, sz * 3.7, [
        "#f3fcff",
        light,
        blue + "dd",
        blue + "88",
        blue + "00",
      ]);
      ray(len * 0.96, sz * 1.78, [
        "#ffffff",
        "#f5ffff",
        light + "ed",
        light + "66",
        light + "00",
      ]);
      // Small fragments of the same tail
      let base = c.globalAlpha;
      seed = 534 + i * 619;
      for (let k = 0; k < 8; k++) {
        let t = (rand() + age * 0.5) % 1,
          b = rand(),
          off = (k % 2 ? 1 : -1) * (2.2 + rand() * 5.2) * sz;
        c.globalAlpha = base * (0.25 + 0.5 * b) * sin(PI * t);
        let xx = len * t * 0.78,
          yy = off * (0.54 + t);
        halo(xx, yy, 3.0 * sz, 3.0 * sz, ink + "88");
        dot(xx, yy, sz * (0.45 + 0.55 * b), k % 2 ? light : "#ffffff");
      }
      c.globalAlpha = base;
      halo(0, 0, 15 * sz, 11 * sz, blue + "cc");
      halo(0, 0, 8 * sz, 6.5 * sz, light);
      c.rotate(angle);
      if (size >= 0.55) {
        let r = 4.6 * sz * (1 + 0.06 * cos(v * 8));
        needle(0, 0, r, light, 0.18, true);
      }
      dot(0, 0, sz * 1.85, "#ffffff");
      c.restore();
    }
    function clearPhone(cc, time) {
      let t = mod(time),
        v = (t * PI) / 4;
      c = cc;
      c.save();
      c.setTransform(3, 0, 0, 3, 0, 0);
      c.clearRect(0, 0, 390, 230);
      c.globalCompositeOperation = "source-over";
      seed = 89214;
      for (let n = 0; n < 64 * density; n++) {
        let x = rand() * 390,
          y = rand() * 124,
          r = rand(),
          k = rand();
        let f = 0.5 + 0.5 * sin(2 * PI * k + (1 + (n % 2)) * v),
          tone = ice[n % 4];
        y += sin(v + k * tau) * 0.8;
        c.globalAlpha = (0.38 + 0.28 * f) * sm(y / 9);
        halo(x, y, 3.5 * r + 1, 3.5 * r + 1, "#19205128");
        dot(x, y, 0.36 + 0.88 * r, n % 3 === 0 ? "#f6fbff" : tone);
      }
      for (let [x, y, id] of [
        [50, 32, 0],
        [91, 86, 1],
        [21, 96, 2],
        [303, 37, 3],
        [367, 90, 4],
        [321, 102, 5],
      ]) {
        let f = 0.5 + 0.5 * cos(v + id * 1.9);
        c.globalAlpha = 0.48 + 0.22 * f;
        needle(x, y + sin(v + id) * 1.2, 1.8 + 1.4 * f, ice[id % 4], 0.2);
      }
      c.globalAlpha = 1;
      sideSky.forEach((s, i) => {
        if (i >= 5 && i % 2 && density < 0.9) return;
        clearFall(time, s, i);
      });
      if (density > 1.1)
        for (let i of [0, 2, 3, 4]) {
          let s = sideSky[i];
          clearFall(
            time,
            [s[0] + 0.38, s[1] - 0.078, s[2] - 21, 0.47, 1.4, (i + 2) % 4],
            50 + i,
          );
        }
      if (enableKnockout) {
        c.globalCompositeOperation = "destination-out";
        c.drawImage(exclusion(390, 230, true, 3), 0, 0, 390, 230);
      }
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = grad(0, 97, 0, 139, ["#fff", "#ffffffe1", "#fff0"]);
      c.fillRect(0, 0, 390, 230);
      c.restore();
    }

    const density = 1;
    // Shared exclusion masks and the Web meteor field
    const webCut = document.createElement("canvas"),
      mobileCut = document.createElement("canvas");
    // Soft masks keep labels, avatar, portrait centre and the follow control clear.
    function exclusion(w, h, phone, px) {
      let cv = phone ? mobileCut : webCut;
      if (cv.width === w * px && cv.height === h * px) return cv;
      cv.width = w * px;
      cv.height = h * px;
      let a = cv.getContext("2d");
      a.scale(px, px);
      function mask(x, y, ww, hh, r, blur = 7, opacity = 1) {
        a.save();
        a.shadowOffsetX = 4096;
        a.shadowColor = "#000";
        a.shadowBlur = blur * px;
        a.globalAlpha = opacity;
        a.beginPath();
        a.roundRect(x - 4096 / px, y, ww, hh, r);
        a.fill();
        a.fill();
        a.restore();
      }
      if (phone) {
        mask(100, -10, 182, 180, 50, 22, 0.75);
        mask(-20, 120, 440, 126, 20, 15);
        mask(10, 109, 78, 79, 39, 4);
        mask(0, 0, 38, 40, 14);
      } else {
        mask(24, 24, 104, 104, 52, 5);
        mask(131, 23, w < 570 ? 149 : 169, 66, 13);
        mask(129, 94, w < 570 ? 186 : 232, 34, 9);
        if (w < 570) mask(w - 99, 25, 92, 41, 17, 4);
        else mask(w - 163, 25, 139, 51, 20, 6);
      }
      return cv;
    }
    const ice = ["#87ddff", "#a6a0ff", "#e5a6ff", "#9fc4ff"];
    function glimmer(x, y, r, colour) {
      c.save();
      c.translate(x, y);
      c.rotate(0.19);
      glow(0, 0, r * 3.8, r * 3.8, colour + "56");
      glow(0, 0, r * 2.5, r * 0.23, colour + "92");
      star(0, 0, r, "#edfaff");
      c.restore();
    }
    // time of maximum light, centre along the header, height, size, duration, tint
    const farSky = [
      // Wave 1 (0.2s - 1.3s)
      [0.45, 0.76, 62, 0.76, 1.95, 0],
      [0.72, 0.50, 36, 0.40, 1.35, 1],
      [1.05, 0.88, 92, 0.44, 1.40, 3],
      // Wave 2 (2.2s - 3.3s)
      [2.35, 0.56, 72, 0.74, 1.95, 1],
      [2.68, 0.36, 38, 0.38, 1.30, 0],
      [2.95, 0.79, 96, 0.45, 1.42, 2],
      // Wave 3 (4.2s - 5.3s)
      [4.35, 0.72, 58, 0.78, 2.00, 3],
      [4.62, 0.45, 88, 0.42, 1.38, 2],
      [4.95, 0.90, 44, 0.39, 1.32, 0],
      // Wave 4 (6.1s - 7.3s)
      [6.25, 0.52, 68, 0.72, 1.92, 0],
      [6.58, 0.82, 48, 0.44, 1.40, 1],
      [6.95, 0.65, 94, 0.37, 1.30, 3],
    ];
    const sideSky = [
      // Wave 1 (0.2s - 1.3s)
      [0.45, 0.84, 58, 0.76, 1.90, 0],
      [0.78, 0.16, 52, 0.42, 1.35, 1],
      [1.08, 0.91, 84, 0.44, 1.38, 3],
      // Wave 2 (2.2s - 3.3s)
      [2.35, 0.17, 64, 0.74, 1.88, 1],
      [2.70, 0.82, 42, 0.40, 1.32, 0],
      [3.00, 0.89, 86, 0.45, 1.38, 2],
      // Wave 3 (4.2s - 5.3s)
      [4.35, 0.86, 62, 0.78, 1.95, 0],
      [4.68, 0.15, 76, 0.42, 1.34, 3],
      [4.98, 0.79, 38, 0.38, 1.30, 1],
      // Wave 4 (6.1s - 7.3s)
      [6.25, 0.18, 56, 0.72, 1.88, 3],
      [6.65, 0.85, 74, 0.44, 1.40, 2],
    ];
    function meteor(t, w, phone, s, i) {
      let [peak, rel, alt, size, duration, key] = s;
      let age = (mod(t - peak + 4) - 4) / duration + 0.5;
      if (age <= 0 || age >= 1) return;
      let v = age - 0.5,
        ca = phone ? 0.85 : 1,
        angle = 0.42 + 0.024 * sin(i * 15);
      let cx,
        cy = alt;
      if (!phone && w < 760 && rel > 0.32) {
        let a = clamp((w - 420) / 340);
        cx = mix(w - 61 - (i % 3) * 32, rel * w, a);
        cy = mix(i % 2 ? 110 : 21, alt, a);
      } else cx = w * rel;
      let amp = sm(age / 0.38) * sm((1 - age) / 0.42);
      let sz = (size + 0.06) * ca,
        vel = (phone ? 136 : Math.min(w * 0.30, 276)) * (0.76 + 0.24 * size);
      let x = cx - v * vel * cos(angle),
        y = cy + v * vel * sin(angle);
      let len = vel * (0.21 + 0.29 * sz) * (0.44 + 0.56 * sm(age / 0.54));
      let col = ice[key],
        half = (0.58 + sz * 0.68) * sz;
      c.save();
      c.globalAlpha = amp * (size < 0.55 ? 0.46 + 0.18 * size : 0.66 + 0.18 * size);
      c.translate(x, y);
      c.rotate(-angle);
      function streak(length, width, palette) {
        let p = new Path2D();
        p.moveTo(-0.9 * sz, 0);
        p.quadraticCurveTo(4 * sz, -width, length, 0);
        p.quadraticCurveTo(4 * sz, width, -0.9 * sz, 0);
        fill(p, grad(0, 0, length, 0, palette));
      }
      glow(len * 0.2, 0, len * 0.86, sz * 16, col + "24");
      streak(len * 1.04, half * 5, [
        col + "97",
        col + "41",
        col + "22",
        col + "00",
      ]);
      streak(len, half * 1.94, [
        "#f3ffff",
        col,
        col + "80",
        col + "45",
        col + "00",
      ]);
      streak(len * 0.86, half * 0.81, [
        "#ffffff",
        "#f3fdff",
        col + "ad",
        col + "00",
      ]);
      glow(0, 0, sz * 22, sz * 12, col + "87");
      glow(0, 0, 9 * sz, 7 * sz, col + "bb");
      dot(0, 0, 2.25 * sz, "#ffffff");
      if (size > 0.68) glimmer(0, 0, sz * (3.0 + 0.4 * cos(4 * v)), col);
      let base = c.globalAlpha;
      seed = 8117 + i * 337;
      for (let j = 0; j < 12; j++) {
        let k = (rand() + age * 0.36) % 1,
          r = rand(),
          a = (rand() - 0.5) * 2;
        let dx = len * k * 0.94,
          dy = a * (3.2 + 5.5 * k) * sz;
        c.globalAlpha = base * sin(k * PI) ** 0.64 * (1 - k) * r * 0.7;
        dot(dx, dy, (0.32 + r * 0.72) * sz, j % 2 ? col : "#f6feff");
      }
      c.restore();
    }
    function shower(cc, w, phone, time) {
      const h = phone ? 230 : 156,
        px = phone ? 3 : 2,
        t = mod(time),
        v = (t * PI) / 4;
      c = cc;
      c.save();
      c.setTransform(px, 0, 0, px, 0, 0);
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      seed = 89214;
      let count = (phone ? 96 : w * 0.13) * density;
      for (let n = 0; n < count; n++) {
        let x = rand() * w,
          y = rand() * h * 0.97,
          r = rand(),
          k = rand();
        let f = 0.5 + 0.5 * sin(2 * PI * k + (1 + (n % 2)) * v),
          tone = ice[n % 4];
        y += sin(v + k * tau) * 0.8;
        c.globalAlpha = (0.35 + 0.28 * f) * sm(y / 12) * sm((h - y) / 16);
        if (n % 16 === 2) glimmer(x, y, 0.85 + r * 1.1 + 0.6 * f, tone);
        else {
          if (r > 0.82) glow(x, y, r * 3.5, r * 3.5, tone + "44");
          dot(x, y, 0.3 + 0.7 * r, n % 3 === 0 ? "#f3f6ff" : tone);
        }
      }
      c.globalAlpha = 1;
      let plan = phone ? sideSky : farSky;
      plan.forEach((s, i) => {
        if (i >= 5 && i % 2 && density < 0.9) return;
        if (i >= 5 && w < 550 && !phone && i % 3) return;
        meteor(t, w, phone, s, i);
      });
      if (density > 1.1)
        for (let i of [0, 2, 3, 4]) {
          let s = plan[i];
          meteor(
            t,
            w,
            phone,
            [
              s[0] + 0.38,
              s[1] - (phone ? 0.078 : 0.15),
              s[2] - 21,
              0.47,
              1.4,
              (i + 2) % 4,
            ],
            50 + i,
          );
        }
      if (enableKnockout) {
        c.globalCompositeOperation = "destination-out";
        c.drawImage(exclusion(w, h, phone, px), 0, 0, w, h);
      }
      c.globalCompositeOperation = "destination-over";
      if (!phone) {
        glow(w * 0.64, 14, w * 0.41, 134, "#5178e425");
        glow(w * 0.37, 100, w * 0.29, 94, "#9369ec14");
        glow(w * 0.9, 98, w * 0.18, 95, "#527ef316");
      } else {
        glow(30, 76, 94, 102, "#7caaff17");
        glow(366, 48, 88, 128, "#9180ff16");
      }
      c.globalCompositeOperation = "destination-in";
      washMeteor();
      function washMeteor() {
        c.fillStyle = grad(0, phone ? 90 : 118, 0, phone ? 160 : h, [
          "#fff",
          "#ffffffca",
          "#fff0",
        ]);
        c.fillRect(0, 0, w, h);
      }
      c.restore();
    }

    function finishOverlay(w, h, phone, px, fadeTop, fadeBot) {
      c.globalAlpha = 1;
      if (enableKnockout) {
        c.globalCompositeOperation = "destination-out";
        c.drawImage(exclusion(w, h, phone, px), 0, 0, w, h);
      }
      c.globalCompositeOperation = "destination-in";
      c.fillStyle = grad(0, fadeTop, 0, fadeBot, [
        "#fff",
        "#ffffffd8",
        "#fff0",
      ]);
      c.fillRect(0, 0, w, h);
      c.restore();
    }

    // Shared jewel & filigree craft helpers for V3 luxury themes
    function drawMarquisJewel(x, y, rot, len, wid, cMain, cHi, alpha = 1, v = 0) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.globalAlpha *= alpha;
      glow(0, 0, len * 1.15, wid * 1.6, cMain + "40");
      const p = new Path2D();
      p.moveTo(0, -len);
      p.bezierCurveTo(wid * 0.95, -len * 0.42, wid * 0.95, len * 0.42, 0, len);
      p.bezierCurveTo(-wid * 0.95, len * 0.42, -wid * 0.95, -len * 0.42, 0, -len);
      p.closePath();
      fill(p, grad(-wid, -len, wid, len, [cMain + "30", cMain + "aa", cHi + "cc", "#fff8e899"]));
      // Clipped sweeping specular refraction gleam + inner crystal facets
      c.save();
      c.clip(p);
      const sx = len * 0.7 * sin(v);
      c.fillStyle = grad(-wid, sx - 8, wid, sx + 8, ["#ffffff00", "#ffffff66", "#ffffff00"]);
      c.fillRect(-wid * 1.2, -len * 1.2, wid * 2.4, len * 2.4);
      line(new Path2D(`M0 ${-len * 0.9}L0 ${len * 0.9}M${-wid * 0.55} 0L${wid * 0.55} 0`), "#ffffff66", 0.42);
      c.restore();
      line(p, grad(0, -len, 0, len, ["#fff5dc", cHi, cMain + "cc"]), 0.68);
      dot(0, -len * 0.92, 0.95, "#fff8e4");
      c.restore();
    }

    function drawSilkLeaf(x, y, ang, len, bend, ph, v, cEdge, cFill) {
      c.save();
      c.translate(x, y);
      c.rotate(ang + 0.035 * sin(v + ph));
      const shell = `M0 0 C${len * 0.25} ${-bend * 0.7} ${len * 0.65} ${-bend * 1.15} ${len} 0 Q${len * 0.68} ${bend * 0.45} 0 0Z`;
      const p = new Path2D(shell);
      fill(p, grad(0, -bend, len, bend * 0.5, [cFill + "44", cEdge + "66", cFill + "22", "#ffffff00"]));
      line(p, grad(0, 0, len, 0, [cEdge + "dd", "#fff0c4bb", cEdge + "44"]), 0.78);
      c.save();
      c.clip(p);
      for (let i = 1; i <= 7; i++) {
        const q = i / 8;
        const vein = new Path2D();
        vein.moveTo(0, 0);
        vein.quadraticCurveTo(len * 0.45, -bend * 0.75 * q, len * (0.45 + 0.5 * q), -bend * 0.1 * q);
        line(vein, i % 2 ? "#fff3d055" : cEdge + "44", 0.42);
      }
      const sx = len * (0.5 + 0.45 * sin(v + ph));
      c.fillStyle = grad(sx - 20, 0, sx + 20, -bend, ["#ffffff00", "#fff4d43a", "#ffffff00"]);
      c.fillRect(0, -bend * 1.4, len, bend * 2.4);
      c.restore();
      dot(len * 0.98, 0, 1.0, "#fff4cf");
      c.restore();
    }

    function drawPolarRosette(x, y, r, rot, v, c0, c1, alpha = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.globalAlpha *= alpha;
      glow(0, 0, r * 2.1, r * 2.1, c0 + "44");
      const ring = new Path2D();
      ring.arc(0, 0, r * 0.62, 0, tau);
      line(ring, "#d8f8ff88", 0.55);
      for (let k = 0; k < 6; k++) {
        c.save();
        c.rotate((k * tau) / 6);
        const blade = new Path2D();
        blade.moveTo(0, 0);
        blade.quadraticCurveTo(r * 0.24, -r * 0.48, 0, -r);
        blade.quadraticCurveTo(-r * 0.24, -r * 0.48, 0, 0);
        fill(blade, grad(0, 0, 0, -r, [c1 + "aa", c0 + "cc", "#ffffffdd"]));
        line(blade, "#ffffffbb", 0.45);
        c.restore();
      }
      star(0, 0, r * 0.45, "#f0fdff");
      c.restore();
    }

    function drawImperialMedallion(x, y, r, rot, v, c0, c1, alpha = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.globalAlpha *= alpha;
      glow(0, 0, r * 2.2, r * 2.2, c0 + "4a");
      const outer = new Path2D();
      outer.arc(0, 0, r * 0.72, 0, tau);
      line(outer, grad(-r, 0, r, 0, ["#fff2c8", c1, "#fff2c8"]), 0.65);
      for (let k = 0; k < 4; k++) {
        c.save();
        c.rotate((k * PI) / 2);
        const sp = new Path2D();
        sp.moveTo(0, -r);
        sp.lineTo(r * 0.16, -r * 0.16);
        sp.lineTo(0, r);
        sp.lineTo(-r * 0.16, -r * 0.16);
        sp.closePath();
        fill(sp, grad(-r * 0.2, -r, r * 0.2, r, ["#fff8dc", c0 + "dd", c1 + "bb"]));
        line(sp, "#fff6d8cc", 0.45);
        c.restore();
      }
      const diag = new Path2D("M0 -1L0.2 -0.2L1 0L0.2 0.2L0 1L-0.2 0.2L-1 0L-0.2 -0.2Z");
      c.save();
      c.rotate(PI / 4);
      c.scale(r * 0.62, r * 0.62);
      fill(diag, grad(-1, -1, 1, 1, ["#fff6d4", c1]));
      c.restore();
      dot(0, 0, r * 0.18, "#fffef0");
      c.restore();
    }

    function drawSilkBridge(L, R, v, yMid, waveAmp, colors, strandCount, dotCount) {
      const D = R - L;
      if (D < 80) return;
      const light = grad(L, 0, R, 0, colors);
      const yAt = (q, off) =>
        yMid +
        waveAmp * sin(q * 6.1 + 0.4 * v) +
        5.5 * cos(q * 9.5 - v) +
        off * (8 * sin(q * 5 + v + 1.1) + 4 * cos(q * 8 - v));
      for (let j = -Math.floor(strandCount / 2); j <= Math.floor(strandCount / 2); j++) {
        const a = strandCount > 1 ? j / Math.floor(strandCount / 2) : 0;
        const p = new Path2D();
        for (let n = 0; n <= 48; n++) {
          const q = n / 48;
          p.lineTo(L + D * q, yAt(q, a));
        }
        c.globalAlpha = j === 0 ? 0.38 : 0.055 + 0.03 * (1 - Math.abs(a));
        line(p, light, j === 0 ? 1.05 : 0.58);
      }
      seed = 6102 + strandCount * 17;
      for (let i = 0; i < dotCount; i++) {
        const q = (rand() + 0.025 * sin(v + i) + 1) % 1;
        const off = (rand() - 0.5) * 2.2;
        const x = L + D * q;
        const y = yAt(q, off);
        const col = colors[Math.min(colors.length - 2, Math.max(1, 1 + Math.floor(q * (colors.length - 2))))].slice(0, 7);
        c.globalAlpha = (0.34 + 0.25 * cos(v + i * 2.1)) * clamp(q * 6) * clamp((1 - q) * 6);
        dot(x, y, 0.35 + rand() * 0.72, col);
      }
    }

    function drawAvatarOrbit(v, rings, starCount, starCol) {
      if (layerMode === "bg") return;
      c.save();
      c.translate(76, 76);
      for (const ring of rings) {
        c.save();
        c.rotate(ring.rot + (ring.spin ? ring.spin * v : 0));
        if (ring.sx || ring.sy) c.scale(ring.sx || 1, ring.sy || 1);
        const p = new Path2D();
        p.arc(0, 0, ring.r, 0, tau);
        if (ring.dash) c.setLineDash(ring.dash);
        c.globalAlpha = ring.alpha;
        line(p, grad(-ring.r, -16, ring.r, 18, ring.colors), ring.w);
        c.setLineDash([]);
        if (ring.ticks) {
          c.globalAlpha = ring.alpha * 0.78;
          for (let k = 0; k < ring.ticks; k++) {
            const a = (k * tau) / ring.ticks;
            const len = k % 3 === 0 ? 3.2 : 1.7;
            const tp = new Path2D();
            tp.moveTo((ring.r - len) * cos(a), (ring.r - len) * sin(a));
            tp.lineTo((ring.r + len * 0.6) * cos(a), (ring.r + len * 0.6) * sin(a));
            line(tp, ring.colors[0], k % 3 === 0 ? 0.78 : 0.45);
          }
        }
        c.restore();
      }
      for (let i = 0; i < starCount; i++) {
        const a = (i * tau) / starCount + v;
        c.globalAlpha = 0.82;
        glimmer(49 * cos(a), 49 * sin(a), 2.9 + 0.6 * sin(v + i), starCol);
      }
      c.restore();
    }

    // 1. Aurora Veil V3 (极光微澜 · 冰晶皇冠精细版)
    function renderAurora(cc, w, phone, time) {
      const h = phone ? 230 : 156,
        px = phone ? 3 : 2,
        t = mod(time),
        v = (t * PI) / 4;
      c = cc;
      c.save();
      c.setTransform(px, 0, 0, px, 0, 0);
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";

      // Nordic ice-tiara filigree corners & curved marquis sapphires (~0.48 corner alpha)
      for (let side = 0; side < 2; side++) {
        c.save();
        if (side) {
          c.translate(w, 0);
          c.scale(-1, 1);
        }
        c.globalAlpha = 0.48;
        const cGrad = grad(0, 124, 190, 18, ["#92fff0", "#76b8ffcc", "#c796ff66", "#ffffff00"]);
        for (let j = 0; j < 8; j++) {
          const arc = new Path2D();
          const q = j / 7;
          arc.moveTo(-10, (phone ? 114 : 146) - j * 9);
          arc.bezierCurveTo(
            38 + 8 * cos(v + q),
            (phone ? 84 : 112) - j * 7,
            98,
            (phone ? 58 : 78) - j * 5 + 3 * sin(v + j),
            phone ? 122 : 215,
            (phone ? 28 : 98) - j * 6,
          );
          c.globalAlpha = j === 0 ? 0.56 : j === 7 ? 0.34 : 0.12;
          line(arc, cGrad, j === 0 ? 1.05 : 0.52);
        }
        c.globalAlpha = 0.52;
        drawMarquisJewel(22, phone ? 92 : 128, -0.45 + 0.04 * sin(v), phone ? 12 : 15, 5.2, "#6ef4db", "#93b8ff", 0.85, v);
        drawMarquisJewel(48, phone ? 74 : 110, 0.18 + 0.03 * cos(v), phone ? 10 : 12, 4.4, "#8dd4ff", "#d49eff", 0.78, v + 1);
        drawMarquisJewel(76, phone ? 56 : 94, 0.62, phone ? 8 : 9.5, 3.6, "#a4ffee", "#b9a6ff", 0.7, v + 2);
        if (!phone) {
          drawMarquisJewel(20, 32, 0.25, 9, 3.8, "#7bf7df", "#a6b8ff", 0.65, v + 0.8);
        }
        c.restore();
      }

      // Layered silky aurora curtains
      const x0 = phone ? 8 : Math.min(w * 0.28, 300),
        x1 = phone ? w - 8 : w - 12,
        span = Math.max(80, x1 - x0);
      const layers = phone
        ? [
            { yBase: 76, amp: 14, hUp: 62, phase: 0.2, freq: 1, c0: "#47f0d1", c1: "#7f9bff" },
            { yBase: 54, amp: 11, hUp: 48, phase: 2.1, freq: -1, c0: "#6dd5ff", c1: "#d296ff" },
          ]
        : [
            { yBase: 108, amp: 16, hUp: 78, phase: 0.0, freq: 1, c0: "#4ef2d2", c1: "#6bb8ff" },
            { yBase: 86, amp: 13, hUp: 64, phase: 1.9, freq: -1, c0: "#79b4ff", c1: "#c78cff" },
            { yBase: 68, amp: 10, hUp: 52, phase: 3.7, freq: 1, c0: "#85ffe3", c1: "#f0a6ff" },
          ];

      for (const layer of layers) {
        const steps = phone ? 34 : 52;
        const crestPts = [];
        const minTop = layer.yBase - layer.hUp,
          maxBot = layer.yBase + layer.amp + 8;
        for (let i = 0; i <= steps; i++) {
          const q = i / steps;
          const x = x0 + span * q;
          const y =
            layer.yBase +
            layer.amp * sin(q * 5.2 + layer.freq * v + layer.phase) +
            4.5 * cos(q * 9.5 - v + layer.phase);
          const edgeTaper = sm(q * 4.5) * sm((1 - q) * 4.5);
          const rayH = layer.hUp * (0.68 + 0.32 * sin(q * 6.0 + v + layer.phase)) * edgeTaper;
          crestPts.push([x, y, y - rayH, q]);
        }
        const curtain = new Path2D();
        crestPts.forEach(([x, y], idx) => (idx ? curtain.lineTo(x, y) : curtain.moveTo(x, y)));
        for (let i = crestPts.length - 1; i >= 0; i--) curtain.lineTo(crestPts[i][0], crestPts[i][2]);
        curtain.closePath();
        c.globalAlpha = 0.44 + 0.14 * sin(v + layer.phase);
        fill(curtain, grad(x0, maxBot, x0, minTop, [layer.c0 + "00", layer.c0 + "8c", layer.c1 + "48", layer.c1 + "00"]));
        for (let i = 2; i < crestPts.length - 2; i += 4) {
          const [x, y, topY, q] = crestPts[i];
          const edgeFade = sm(q * 4.5) * sm((1 - q) * 4.5);
          const col = q < 0.52 ? layer.c0 : layer.c1;
          c.globalAlpha = 0.14 * edgeFade * (0.65 + 0.35 * sin(v + q * 4 + layer.phase));
          glow(x, (y + topY) * 0.55, span * 0.08, Math.max(8, (y - topY) * 0.55), col + "78");
        }
        const p = new Path2D();
        crestPts.forEach(([x, y], idx) => (idx ? p.lineTo(x, y) : p.moveTo(x, y)));
        const ink = grad(x0, 0, x1, 0, [layer.c0 + "00", layer.c0 + "cc", layer.c1 + "bb", layer.c1 + "00"]);
        c.globalAlpha = 0.44;
        line(p, ink, 1.45);
        c.globalAlpha = 0.14;
        line(p, ink, 8.5);
      }

      if (!phone) {
        drawAvatarOrbit(
          v,
          [
            { r: 47, w: 1.05, alpha: 0.78, rot: -0.2, spin: 0.2, colors: ["#94ffec", "#76b8ffcc", "#e0b8ff", "#6df2d8"] },
            { r: 51, w: 0.7, alpha: 0.54, rot: 0.3, spin: -0.25, dash: [1, 4.5], ticks: 24, colors: ["#d6fbff", "#9b8dff", "#76f7dd"] },
          ],
          3,
          "#e6fcff",
        );
        drawSilkBridge(355, w - 155, v, 96, 12, ["#5ef4d800", "#5ef4d8", "#7cc6ff", "#c59aff", "#a486ff00"], 11, 64);
        c.globalAlpha = 0.45;
        glow(76, 76, 56, 56, "#67f0d836");
        glow(w * 0.62, 66, w * 0.28, 62, "#6ee6d422");
        glow(w * 0.82, 54, w * 0.18, 56, "#a486ff20");
      } else {
        c.globalAlpha = 0.42;
        glow(62, 56, 72, 56, "#5cead228");
        glow(332, 64, 78, 62, "#9a85ff28");
      }

      // Hero floating 6-fold polar crystal rosettes
      const rosettes = phone
        ? [
            { rel: 0.16, y: 46, rx: 8, ry: 6, ph: 0.4, sz: 11.5, c0: "#82fff0", c1: "#8ab8ff" },
            { rel: 0.83, y: 42, rx: 10, ry: 7, ph: 2.1, sz: 13.0, c0: "#7ec8ff", c1: "#d5a2ff" },
            { rel: 0.88, y: 82, rx: 9, ry: 6, ph: 4.2, sz: 9.5, c0: "#92ffe9", c1: "#a29dff" },
          ]
        : [
            { rel: 0.42, y: 54, rx: 14, ry: 8, ph: 0.4, sz: 12.5, c0: "#78ffe8", c1: "#8ebbff" },
            { rel: 0.61, y: 78, rx: 16, ry: 9, ph: 2.2, sz: 14.0, c0: "#82ccff", c1: "#d69eff" },
            { rel: 0.78, y: 48, rx: 14, ry: 7, ph: 4.1, sz: 11.5, c0: "#94ffeb", c1: "#9ea2ff" },
          ];
      for (const r of rosettes) {
        const sx = w * r.rel + r.rx * sin(v + r.ph);
        const sy = r.y + r.ry * cos(v + r.ph);
        drawPolarRosette(sx, sy, r.sz, 0.2 * v + r.ph, v, r.c0, r.c1, 0.88);
        c.globalAlpha = 0.72;
        glimmer(sx + r.sz * 0.65, sy - r.sz * 0.65, 2.2 + 0.5 * sin(v + r.ph), "#e4fbff");
      }

      // Sparse calm ice-crystal stars
      seed = 3104;
      const starCount = phone ? 28 : 44;
      for (let i = 0; i < starCount; i++) {
        const q = rand();
        const x = phone ? (i % 2 ? 24 + q * 72 : 292 + q * 88) : 340 + q * Math.max(120, w - 375);
        const y = 16 + rand() * (phone ? 86 : 112);
        const f = 0.45 + 0.32 * cos(v + i * 1.7);
        const col = i % 3 === 0 ? "#b8fff0" : i % 3 === 1 ? "#bce4ff" : "#e4ccff";
        c.globalAlpha = f;
        if (i % 6 === 0) glimmer(x, y, 1.8 + 0.6 * cos(v + i), col);
        else dot(x, y, 0.45 + rand() * 0.75, col);
      }

      finishOverlay(w, h, phone, px, phone ? 96 : 128, phone ? 142 : h);
    }

    // 2. Forest Fireflies V3 (森境流萤 · 新艺术玻璃光叶精雕版)
    function renderFirefly(cc, w, phone, time) {
      const h = phone ? 230 : 156,
        px = phone ? 3 : 2,
        t = mod(time),
        v = (t * PI) / 4;
      c = cc;
      c.save();
      c.setTransform(px, 0, 0, px, 0, 0);
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";

      // Art Nouveau clipped veined botanical glass-leaves & golden vine filigree (~0.48 corner alpha)
      for (let side = 0; side < 2; side++) {
        c.save();
        if (side) {
          c.translate(w, 0);
          c.scale(-1, 1);
        }
        c.globalAlpha = 0.48;
        const baseY = phone ? 114 : 146;
        drawSilkLeaf(-8, baseY, -0.58, phone ? 76 : 122, 18, 0.3, v, "#74f2b4", "#2f8c68");
        drawSilkLeaf(6, baseY + 6, -0.26, phone ? 88 : 142, 15, 1.6, v, "#b5f298", "#48a674");
        drawSilkLeaf(18, baseY + 10, -0.04, phone ? 68 : 112, 12, 3.0, v, "#ffe28a", "#58b07a");
        const vGrad = grad(0, 126, 178, 18, ["#9cf7c4", "#ffe596bb", "#66d8a200"]);
        for (let j = 0; j < 6; j++) {
          const p = new Path2D();
          p.moveTo(-6, (phone ? 96 : 128) - j * 14);
          p.bezierCurveTo(38, (phone ? 70 : 96) - j * 10, 82, (phone ? 46 : 58) + 4 * sin(v + j), phone ? 112 : 194, (phone ? 26 : 32) + j * 10);
          c.globalAlpha = j === 0 ? 0.52 : 0.16;
          line(p, vGrad, j === 0 ? 1.05 : 0.52);
        }
        c.globalAlpha = 0.56;
        drawMarquisJewel(32, phone ? 86 : 120, -0.35, phone ? 8.5 : 10.5, 4.2, "#ffe58f", "#80f5b8", 0.78, v);
        c.restore();
      }

      if (!phone) {
        drawAvatarOrbit(
          v,
          [
            { r: 47, w: 1.05, alpha: 0.76, rot: 0.1, spin: 0.2, colors: ["#c2ffdc", "#ffe38abb", "#72eba8", "#fff0b0"] },
            { r: 51, w: 0.65, alpha: 0.50, rot: -0.2, spin: -0.25, dash: [1, 4.8], ticks: 18, colors: ["#94f7be", "#ffd67099"] },
          ],
          3,
          "#fff4bf",
        );
        drawSilkBridge(355, w - 155, v, 108, 10, ["#4ed89600", "#6ef0aa", "#c8f29e", "#ffe28a", "#58d89e00"], 9, 54);
        c.globalAlpha = 0.52;
        glow(w * 0.56, 126, w * 0.28, 48, "#3bb89426");
        glow(w * 0.84, 118, w * 0.16, 44, "#9bd66e22");
        glow(76, 86, 56, 48, "#7ef0b224");
      } else {
        c.globalAlpha = 0.48;
        glow(54, 92, 68, 44, "#46c49a26");
        glow(338, 86, 74, 48, "#a6df7424");
      }

      const bugs = phone
        ? [
            { rel: 0.14, y: 54, rx: 14, ry: 12, ph: 0.2, fy: 1, hue: 0, sz: 1.12, hero: true },
            { rel: 0.20, y: 84, rx: 10, ry: 10, ph: 1.8, fy: 2, hue: 1, sz: 0.80, hero: false },
            { rel: 0.11, y: 92, rx: 12, ry: 8, ph: 3.4, fy: 1, hue: 0, sz: 0.75, hero: false },
            { rel: 0.82, y: 46, rx: 16, ry: 13, ph: 0.9, fy: 1, hue: 0, sz: 1.18, hero: true },
            { rel: 0.90, y: 74, rx: 14, ry: 11, ph: 2.5, fy: 2, hue: 1, sz: 0.96, hero: true },
            { rel: 0.85, y: 96, rx: 13, ry: 9, ph: 4.1, fy: 1, hue: 0, sz: 0.78, hero: false },
            { rel: 0.78, y: 66, rx: 11, ry: 12, ph: 5.2, fy: 1, hue: 1, sz: 1.05, hero: true },
            { rel: 0.17, y: 38, rx: 9, ry: 8, ph: 4.8, fy: 2, hue: 1, sz: 0.72, hero: false },
          ]
        : [
            { rel: 0.08, y: 42, rx: 18, ry: 10, ph: 0.4, fy: 1, hue: 0, sz: 1.02, hero: true },
            { rel: 0.34, y: 58, rx: 22, ry: 14, ph: 1.2, fy: 1, hue: 1, sz: 0.95, hero: true },
            { rel: 0.42, y: 96, rx: 24, ry: 12, ph: 2.4, fy: 2, hue: 0, sz: 1.15, hero: true },
            { rel: 0.50, y: 46, rx: 20, ry: 13, ph: 3.6, fy: 1, hue: 0, sz: 0.82, hero: false },
            { rel: 0.58, y: 84, rx: 26, ry: 14, ph: 0.8, fy: 1, hue: 1, sz: 1.08, hero: true },
            { rel: 0.65, y: 54, rx: 20, ry: 12, ph: 4.5, fy: 2, hue: 0, sz: 0.78, hero: false },
            { rel: 0.72, y: 104, rx: 22, ry: 11, ph: 1.9, fy: 1, hue: 0, sz: 1.12, hero: true },
            { rel: 0.79, y: 44, rx: 18, ry: 12, ph: 5.3, fy: 1, hue: 1, sz: 0.92, hero: true },
            { rel: 0.87, y: 86, rx: 20, ry: 13, ph: 2.9, fy: 2, hue: 0, sz: 0.98, hero: false },
            { rel: 0.94, y: 66, rx: 15, ry: 11, ph: 4.0, fy: 1, hue: 1, sz: 0.82, hero: false },
          ];

      for (let i = 0; i < bugs.length; i++) {
        const b = bugs[i];
        const ph = (i * tau) / bugs.length;
        const pos = (zz) => [w * b.rel + b.rx * sin(zz + b.ph), b.y + b.ry * cos(b.fy * zz + b.ph * 0.7)];
        const [x, y] = pos(v);
        const pulse = pow(0.5 + 0.5 * sin(v + ph), 1.3);
        const alpha = 0.38 + 0.62 * pulse;
        const coreCol = b.hue ? "#c4ffe0" : "#fff2ad";
        const haloCol = b.hue ? "#6eeea8" : "#ffd059";

        const trail = new Path2D();
        for (let k = 0; k <= 8; k++) {
          const [tx, ty] = pos(v - k * 0.09);
          k ? trail.lineTo(tx, ty) : trail.moveTo(tx, ty);
        }
        c.globalAlpha = alpha * 0.24;
        line(trail, haloCol, b.hero ? 1.1 : 0.6);

        for (let k = 1; k <= 4; k++) {
          const [tx, ty] = pos(v - k * 0.14);
          c.globalAlpha = alpha * (0.36 - k * 0.075);
          dot(tx, ty, (1.4 - k * 0.22) * b.sz, haloCol);
        }

        c.globalAlpha = alpha;
        glow(x, y, 30 * b.sz, 30 * b.sz, haloCol + "5e");
        glow(x, y, 13 * b.sz, 13 * b.sz, haloCol + "bc");
        if (b.hero) {
          // Art Nouveau stained-glass filigree double wings with golden rim
          const flap = 0.45 + 0.45 * sin(v * 7 + i);
          c.save();
          c.translate(x, y);
          c.scale(b.sz, b.sz);
          c.globalAlpha = alpha * 0.72;
          for (const sgn of [-1, 1]) {
            c.save();
            c.rotate(sgn * (0.42 + 0.32 * flap));
            const wPath = new Path2D("M0 0C3 -8 10 -12 13 -6C12 -1 6 1 0 0Z");
            fill(wPath, grad(0, 0, 12, -8, ["#fff7d499", haloCol + "77", "#ffffff44"]));
            line(wPath, "#ffe89ecc", 0.55);
            line(new Path2D("M1 -1Q7 -5 11 -5"), "#fff8dc99", 0.38);
            c.restore();
          }
          c.restore();
        }
        dot(x, y, 2.4 * b.sz, coreCol);
        dot(x, y, 1.1 * b.sz, "#ffffff");
      }

      seed = 4421;
      const sporeCount = phone ? 26 : 42;
      for (let i = 0; i < sporeCount; i++) {
        const x = phone ? (i % 2 ? 20 + rand() * 76 : 290 + rand() * 88) : 330 + rand() * Math.max(120, w - 360);
        const y = 18 + rand() * (phone ? 92 : 118) + 3 * sin(v + i);
        c.globalAlpha = 0.2 + 0.16 * sin(v + i * 2.1);
        dot(x, y, 0.45 + rand() * 0.65, i % 2 ? "#ffe89e" : "#9af7c7");
      }

      finishOverlay(w, h, phone, px, phone ? 98 : 128, phone ? 142 : h);
    }

    // 3. Champagne Gold Orbit V3 (碎金星环 · 黑金高定星象仪精细版)
    function renderGolddust(cc, w, phone, time) {
      const h = phone ? 230 : 156,
        px = phone ? 3 : 2,
        t = mod(time),
        v = (t * PI) / 4;
      c = cc;
      c.save();
      c.setTransform(px, 0, 0, px, 0, 0);
      c.clearRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";

      // Haute-horlogerie black-gold corner filigree, laurel leaves & cut marquis diamonds (~0.48 corner alpha)
      for (let side = 0; side < 2; side++) {
        c.save();
        if (side) {
          c.translate(w, 0);
          c.scale(-1, 1);
        }
        const gRay = grad(0, 144, 195, 16, ["#fff0be", "#e6aa54aa", "#ffffff00"]);
        for (let j = 0; j < 8; j++) {
          const arc = new Path2D();
          arc.moveTo(-8, (phone ? 116 : 148) - j * 9);
          arc.bezierCurveTo(
            42 + 6 * sin(v + j),
            (phone ? 86 : 116) - j * 7,
            106,
            (phone ? 58 : 78) - j * 6,
            phone ? 116 : 204,
            (phone ? 32 : 52) - j * 6,
          );
          c.globalAlpha = j === 0 ? 0.56 : j === 7 ? 0.34 : 0.13;
          line(arc, gRay, j === 0 ? 1.1 : 0.52);
        }
        c.globalAlpha = 0.54;
        drawMarquisJewel(22, phone ? 94 : 128, -0.42 + 0.04 * sin(v), phone ? 12 : 15, 5.2, "#e8a848", "#fff0be", 0.88, v);
        drawMarquisJewel(48, phone ? 76 : 112, 0.16 + 0.03 * cos(v), phone ? 10 : 12, 4.4, "#f5be66", "#fff6d8", 0.8, v + 1.2);
        drawMarquisJewel(76, phone ? 60 : 96, 0.65, phone ? 8 : 9.5, 3.6, "#ffd98c", "#ffefc4", 0.72, v + 2.4);
        c.restore();
      }

      if (!phone) {
        // Fine hairline luxury black-gold outer border accent
        c.save();
        const frame = new Path2D();
        frame.roundRect(1.5, 1.5, Math.max(4, w - 3), 153, 14);
        c.globalAlpha = 0.28;
        line(frame, grad(0, 0, w, 156, ["#ffdf96", "#e8a64e55", "#fff4cf", "#d6943c55", "#ffdf96"]), 0.9);
        c.restore();

        // 36-tick imperial astrolabe crown around avatar (76, 76)
        drawAvatarOrbit(
          v,
          [
            { r: 46, w: 1.15, alpha: 0.82, rot: -0.24, spin: 0.08, sx: 1.15, sy: 0.92, colors: ["#fff2c4", "#e8a84e88", "#fffbe4", "#d9983c77", "#ffe39f"] },
            { r: 51, w: 0.75, alpha: 0.62, rot: 0.22, spin: -0.1, sx: 1.14, sy: 0.94, dash: [1.1, 4.4], ticks: 36, colors: ["#ffe8ab", "#f0b86099", "#fff5d2"] },
            { r: 56, w: 0.55, alpha: 0.40, rot: 0, spin: 0.15, colors: ["#ffe09c88", "#f2bc68cc", "#ffe09c88"] },
          ],
          3,
          "#fff3c9",
        );
        drawSilkBridge(355, w - 155, v, 102, 11, ["#ffe39a00", "#ffe6a8", "#f2b458", "#fff0c4", "#e0a24c00"], 11, 58);
        c.globalAlpha = 0.42;
        glow(76, 76, 56, 56, "#f5be6026");
        glow(w * 0.65, 92, w * 0.28, 52, "#f0b95820");
        glow(w * 0.86, 56, w * 0.16, 46, "#ffe09a1e");
      } else {
        for (let k = 0; k < 2; k++) {
          const p = new Path2D();
          p.moveTo(14, 34 + k * 14);
          p.bezierCurveTo(115, 12 + 4 * sin(v + k), 275, 82 + 4 * cos(v + k), 378, 42 + k * 12);
          c.globalAlpha = k ? 0.34 : 0.52;
          line(p, grad(14, 24, 378, 50, ["#ffe3a100", "#ffe8b4cc", "#f0b25488", "#fff3d1cc", "#ffe3a100"]), k ? 0.7 : 1.1);
        }
        c.globalAlpha = 0.44;
        glow(58, 56, 66, 44, "#f0b95826");
        glow(336, 62, 74, 50, "#ffd98c28");
      }

      // Hero floating 8-point Imperial Compass Medallions
      const medallions = phone
        ? [
            { rel: 0.16, y: 48, rx: 8, ry: 7, ph: 0.6, sz: 11.0 },
            { rel: 0.82, y: 44, rx: 10, ry: 8, ph: 2.3, sz: 12.5 },
            { rel: 0.88, y: 86, rx: 9, ry: 6, ph: 4.4, sz: 9.5 },
          ]
        : [
            { rel: 0.40, y: 52, rx: 12, ry: 9, ph: 0.5, sz: 11.5 },
            { rel: 0.56, y: 86, rx: 14, ry: 8, ph: 2.1, sz: 13.5 },
            { rel: 0.72, y: 48, rx: 12, ry: 8, ph: 3.8, sz: 11.0 },
            { rel: 0.86, y: 82, rx: 10, ry: 7, ph: 5.2, sz: 12.0 },
          ];
      for (const m of medallions) {
        const fx = w * m.rel + m.rx * sin(v + m.ph);
        const fy = m.y + m.ry * cos(v + m.ph);
        drawImperialMedallion(fx, fy, m.sz, 0.25 * v + m.ph, v, "#ffeaa8", "#ebaa4a", 0.90);
        c.globalAlpha = 0.78;
        glimmer(fx - m.sz * 0.6, fy - m.sz * 0.6, 2.3 + 0.6 * cos(v + m.ph), "#fff4cf");
      }

      // Sparse ascending champagne gold foil motes (seamless 8s loop)
      seed = 7731;
      const count = phone ? 32 : 48;
      for (let i = 0; i < count; i++) {
        const q = rand();
        const xBase = phone ? (i % 2 ? 24 + q * 70 : 292 + q * 88) : 342 + q * Math.max(120, w - 375);
        const speedMul = (i % 2) + 1;
        const spanY = phone ? 112 : 146;
        const y = (((rand() * spanY - (t / 8) * speedMul * spanY) % spanY) + spanY) % spanY;
        const x = xBase + 5 * sin(v + i * 1.3);
        const fade = sm(y / 18) * sm((spanY - y) / 18);
        const r = rand();
        const col = i % 3 === 0 ? "#fff6d6" : i % 3 === 1 ? "#ffd98c" : "#f5bc66";
        c.globalAlpha = (0.44 + 0.36 * cos(v + i * 1.9)) * fade;
        if (i % 8 === 0) glimmer(x, y, 2.1 + 0.7 * sin(v + i), col);
        else {
          if (i % 4 === 0) glow(x, y, 5.2, 5.2, col + "48");
          dot(x, y, 0.55 + r * 1.1, col);
        }
      }

      finishOverlay(w, h, phone, px, phone ? 98 : 128, phone ? 142 : h);
    }

    // Drawing geometry is in logical profile coordinates. Each effect has an 8 s period.
    let novaSprite;
    function drawCollection(t) {
      const m=mobileMode, w=W,h=m?230:156,px=m?3:2,a=t*tau/8;
      const u=(x)=>x-Math.floor(x), rnd=i=>u(Math.sin(i*45.118+8.37)*3187.762);
      const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
      c=target;c.save();c.setTransform(px,0,0,px,0,0);c.clearRect(0,0,w,h);
      c.lineJoin=c.lineCap='round';
      function path(d,color,l=1) {c.lineWidth=l;c.strokeStyle=color;c.stroke(typeof d==='string'?new Path2D(d):d)}
      function oval(x,y,rx,ry,color,stroke=0,angle=0) {c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
      function fog(x,y,rx,ry,col,opacity=1) {c.save();c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=opacity;let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
      function blink(x,y,s,col,rot=0) {c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.fillStyle=col;c.fill(new Path2D('M0 -1 Q.065 -.08 .78 0 Q.065 .08 0 1 Q-.065 .08 -.78 0 Q-.065 -.08 0 -1'));c.restore()}
      const avatar=safeZones?.avatar||(m?{cx:48,cy:148,r:32}:{cx:76,cy:76,r:44});
      const {cx,cy,r}=avatar;
      function shield() {
        if(!enableKnockout)return;
        c.save();c.globalCompositeOperation='destination-out';
        if(m){
          fog(195,77,137,127,'#000000');fog(195,75,120,105,'#000000');
          c.fillStyle=grad(0,102,0,148,['#0000','#0008','#000']);c.fillRect(0,102,w,h);
          c.fillStyle='#000';c.fillRect(0,0,43,39);
        } else {
          c.fillStyle=grad(106,0,Math.min(428,w*.97),0,['#000c','#000','#000','#0000']);
          c.fillRect(0,0,Math.min(428,w*.97),h);
          c.fillStyle=grad(0,130,0,156,['#0000','#000']);c.fillRect(0,130,w,26);
        }
        c.fillStyle='#000';oval(cx,cy,r+1,r+1,'#000');
        const boxes=m?[[90,123,196,56,6],[288,130,100,45,8]]:[[132,28,180,63,8],[130,92,225,32,6],[w-165,25,140,52,22]];
        for(const [j,b] of boxes.entries()){const zone=safeZones?.[['name','stats','follow'][m&&j===1?2:j]]||b;c.beginPath();c.roundRect(...zone);c.fill()}
        c.restore();
      }
      if(effect==='rain'){
        // Bokeh reflected in wet glass. Droplets cling, accelerate, and break into beads.
        for(let i=0;i<(m?14:33);i++){
          const x=w*rnd(49+i)+5*sin(a+i),y=(m?112:144)*rnd(86+i),s=4+14*rnd(32+i);
          const color=['#729dfc','#a69aff','#56d8ff','#ff9ba9','#ffc281'][i%5];
          c.globalAlpha=.18+.08*sin(a*2+i);fog(x,y,s*2.7,s*2.2,color);
          oval(x,y,s*.57,s*.57,color+'72');oval(x,y,s*.57,s*.57,color+'64',.7);
        }
        c.globalAlpha=1;
        for(let i=0;i<(m?60:150);i++){
          const ph=u(t/8*(1+i%3)+rnd(157+i)),x=rnd(1611+i)*w,travel=i%4===0;
          let y=travel?-12+(h+50)*(.32*ph+.68*ph**3):rnd(765+i)*h+ph*7;
          const s=(.6+2.1*rnd(244+i))*(travel?1.38:.84),dy=travel?4+ph*ph*40:0;
          c.globalAlpha=(.35+.6*rnd(i))*smooth(ph*9)*smooth((1-ph)*9);
          if(travel)path('M'+x+' '+(y-dy)+' q-1 '+dy*.6+' 0 '+dy,grad(x,y-dy,x,y,['#b2dbff00','#c5ecff47','#d1f2ff99']),s*.65);
          oval(x,y,s,s*1.21,grad(x,y-s,x,y+s,['#0a12268c','#1225468c','#98cffe8f','#eefbffdf']));
          oval(x-s*.32,y-s*.57,s*.39,s*.23,'#f3fbff',0,-.6);
          oval(x+s*.36,y+s*.56,s*.22,s*.19,'#ffffffb0');
        }
        c.globalAlpha=1;shield();
      }
      if(effect==='loveletter'){
        const pink='#ff4d93',blush='#ffaad3';
        const width=m?390:Math.max(10,w-335),base=m?0:335;
        fog(m?332:base+width*.52,m?50:74,m?88:width*.58,88,'#ed105e',.16);
        function ink(d,color,l,phase=1){
          c.save();let p=new Path2D(d);
          if(phase<1){c.setLineDash([Math.max(.01,phase*365),700]);}
          c.shadowColor=color;c.shadowBlur=px*5;path(p,color,l+1.3);c.shadowBlur=0;path(p,'#ffe0ee',l*.44);c.restore()
        }
        function heart(x,y,k,angle,phase,variant){
          c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
          const d=variant?'M-4 33 C-13 9 -57 -13 -36 -31 C-19 -45 -3 -26 0 -12 C10 -42 44 -42 40 -19 Q37 3 -8 38':'M-4 36 C-24 15 -58 -22 -34 -35 C-14 -45 0 -20 1 -10 C16 -48 55 -54 42 -18 Q34 6 -12 41';
          ink(d,variant?blush:pink,2.35,phase);
          if(!variant&&phase>.8)ink('M-22 -28 Q-31 -31 -30 -20',blush,1.2);
          c.restore()
        }
        const fx=m?328:base+width*.45,fy=m?60:73,sc=m?.65:Math.min(1.18,width/420);
        const pass=u(t/8+.018),draw=smooth(pass/.14);
        const opacity=smooth(pass/.08)*smooth((1-pass)/.05);
        c.globalAlpha=opacity;
        if(!m&&width>280){
          c.save();c.translate(fx,fy);c.scale(sc,sc);c.globalAlpha*=.78;
          ink('M-170 11 C-152 4 -130 0 -115 5 S-74 23 -84 34 C-96 47 -116 27 -84 15 Q-62 5 -42 9',pink,1.25);
          ink('M25 20 Q73 0 97 8 C132 20 137 -12 160 -10 Q191 -8 183 -22',pink,1.2);
          c.restore()
        }
        heart(fx,fy+2*sin(a*2),sc*(1+.048*Math.pow(Math.max(0,cos(4*a)),8)),-.19+.05*sin(a),draw,0);
        heart(m?68:fx+sc*64,m?84:fy-16,sc*.52,.31+.08*sin(a*2),smooth((pass-.055)/.12),1);
        if(!m&&width>420)heart(base+width*.76,99+6*sin(a),.32,-.26,.99,1);
        for(let i=0;i<(m?9:23);i++){
          let f=u(rnd(i+4)+t/8),x=m?(i%2?22:300)+rnd(i)*71:base+width*rnd(i+77);
          let y=(m?137:159)*(1-f);c.globalAlpha=.9*sin(Math.PI*f);
          if(i%3===0)blink(x,y,3+5*rnd(i+21),'#ffb3d6',.24);else oval(x,y,1.3,1.3,'#ff679e');
        }
        c.globalAlpha=1;shield();
        if(layerMode!=='bg')heart(cx+r*.78,cy-r*.83,.245+.016*sin(3*a),.21,1,0);
      }
      if(effect==='supernova'){
        const base=m?0:Math.min(360,w*.5),span=w-base;
        const x=m?316:base+span*.45,y=m?64:77,sz=m?37:Math.min(60,span*.155);
        const entry=smooth(t/1.15),fade=smooth((8-t)/.72),ready=entry*fade;
        const flash=Math.pow(Math.max(0,1-Math.abs(t-1.06)/.42),2);
        const dx=(1-entry)*(m?70:span*.34)-(1-fade)*(m?-70:-span*.34);
        const sx=x+dx,sy=y+3*sin(a*2)-14*(1-ready);
        fog(sx,sy,sz*3.9,sz*1.55,'#6238ff',.27+.15*flash);
        fog(sx,sy,sz*2.5,sz,'#44baff',.21);
        for(let i=0;i<(m?59:136);i++){
          let f=u(rnd(i+30)+t/8),xx=m?(i%2?rnd(i)*86:277+rnd(i)*120):base+span*rnd(i+473);
          let yy=(m?135:157)*rnd(i+174)+sin(a+i)*5;
          c.globalAlpha=(.18+.72*Math.pow(.5+.5*cos(3*a+41*i),4))*sin(f*PI);
          if(i%8===0)blink(xx,yy,3+rnd(i)*5,'#dcefff',.18);
          else oval(xx,yy,.45+rnd(i),.45+rnd(i),'#cbcaff');
        }
        c.globalAlpha=1;
        function chrome(x,y,R,angle,alpha){
          if(!novaSprite)novaSprite=makeChrome();
          c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
          c.drawImage(novaSprite,-R,-R,R*2,R*2);
          if(R>26){
            const v=cos(2*a)*R*.65;
            c.save();c.beginPath();c.moveTo(-.12*R,-.12*R);c.lineTo(0,-R*.76);c.lineTo(R*.12,-R*.12);c.lineTo(R*.76,0);c.lineTo(.12*R,.12*R);c.lineTo(0,R*.76);c.lineTo(-R*.12,R*.12);c.lineTo(-R*.76,0);c.closePath();
            c.fillStyle=grad(v-.3*R,0,v+.3*R,0,['#ffffff00','#ffffff63','#ffffff00']);c.fill();c.restore();
          }
          c.restore()
        }
        function orbit(front){
          c.save();c.translate(sx,sy);c.rotate(-.24+.07*sin(a));const R=sz*(m?1.86:2.76);
          for(let j=0;j<2;j++){
            const p=new Path2D();p.ellipse(0,0,R*(1-j*.09),sz*(.35+j*.08),0,front?0:PI,front?PI:tau);
            path(p,grad(-R,0,R,0,['#e2edff10','#c6c0ffc0','#ffffff','#7fa6ffcb','#eedbff27']),j?.52:1.25);
          }
          const b=a*2+.3;
          if((sin(b)>0)===front){const xx=R*cos(b),yy=sz*.35*sin(b);fog(xx,yy,17,17,'#a1cdff',.8);blink(xx,yy,8,'#fff',.18)}
          c.restore()
        }
        c.globalAlpha=ready;orbit(false);
        chrome(sx,sy,sz*(.6+.4*ready+.08*flash),-.22+.13*sin(a)+1.45*(1-ready),1);
        orbit(true);
        chrome(m?58:sx-1.95*sz,m?74:sy-21,sz*.34,.28-.32*cos(a),.92);
        chrome(m?366:sx+sz*2,m?106:sy+26,sz*.235,-.26+.22*sin(2*a),.88);
        fog(sx,sy,sz*2.8,sz*.08,'#e1faff',.34+.55*flash);
        blink(sx-sz*.18,sy-sz*.28,4+9*Math.pow(.5+.5*sin(a*3),6),'#fff',.3);
        c.globalAlpha=1;
        if(flash>0){fog(sx,sy,2*sz,sz,'#d8faff',flash*.75);blink(sx,sy,sz*.67*flash,'#ffffffa8',.25)}
        shield();
        if(layerMode!=='bg'){
        c.save();c.translate(cx,cy);c.rotate(a);let R=r+3;
        const g=grad(-R,-R,R,R,['#ffffff','#86afff','#6d46df','#f4f4ff','#84e5ff','#ad83ff']);
        oval(0,0,R,R,g,2.3);oval(0,0,R+3.2,R+3.2,'#b8b1ff8c',.65);
        for(let j=0;j<3;j++){let q=j*tau/3;const d=new Path2D();d.arc(0,0,R+3.1,q,q+.46);path(d,'#f2f7ff',1.2);blink((R+3)*cos(q),(R+3)*sin(q),4.1,'#fff',-a)}
        c.restore();
        const bx=cx+r*.75,by=cy+r*.73;
        fog(bx,by,24,24,'#7770ff',.73);chrome(bx,by,m?15:19,-.23+.15*sin(a),1);
        blink(cx-r*.68,cy-r*.82,5+flash*9,'#fff',.2);
        if(t>.86&&t<1.85){
          const k=smooth((t-.86)/.99),xx=(m?74:sx)+(cx-(m?74:sx))*k,yy=m?75+(cy-r-75)*k-12*sin(PI*k):18+(sy-18)*(1-k)**4+12*k*k;
          c.globalAlpha=sin(PI*k);
          const tail=new Path2D();tail.moveTo(xx,yy);tail.quadraticCurveTo(xx+(m?3:50),yy-(m?13:6),xx+(m?10:100),yy-(m?22:3));
          path(tail,grad(xx,yy,xx+(m?10:100),yy-(m?22:3),['#ddfaff','#bfa4ff00']),1.4);
          fog(xx,yy,24,11,'#aee6ff',.8);blink(xx,yy,11,'#fff',.12);
        }
        }
      }
      c.restore();
    }
    // Surface normals of a rounded four-point star, lit by a striped studio environment.
    function makeChrome(){
      const tile=document.createElement('canvas'),n=384;tile.width=tile.height=n;
      const ctx=tile.getContext('2d'),img=ctx.createImageData(n,n);
      const z=(x,y)=>Math.sqrt(Math.max(0,1-(Math.pow(Math.hypot(x,.016),.65)+Math.pow(Math.hypot(y,.016),.65))**2));
      const stops=[[20,12,50],[107,78,233],[202,164,255],[255,255,255],[116,172,255],[33,19,91],[171,127,255],[249,252,255],[96,221,255],[49,29,99],[222,190,255],[255,255,255]];
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){
        const x=(2*i/n-1)*.94,y=(2*j/n-1)*.94,H=z(x,y);if(!H)continue;
        let nx=(z(x-.004,y)-z(x+.004,y))*38,ny=(z(x,y-.004)-z(x,y+.004))*38;
        const L=Math.hypot(nx,ny,1);nx/=L;ny/=L;
        const v=(.5+.5*sin(5.5*ny+3*nx+1.8*H+sin(5*nx)+x*2))*10.99;
        const k=Math.floor(v),f=v-k,idx=(j*n+i)*4;
        for(let e=0;e<3;e++)img.data[idx+e]=stops[k][e]*(1-f)+stops[k+1][e]*f+Math.max(0,1-H*5)*120;
        img.data[idx+3]=Math.min(255,H*3300);
      }
      ctx.putImageData(img,0,0);return tile
    }

    function render(seconds) {
      if (dead) return;
      current = mod(seconds);
      if (effect==="rain" || effect==="loveletter" || effect==="supernova") return drawCollection(current);
      target.setTransform(2, 0, 0, 2, 0, 0);
      if (mobileMode) {
        if (effect === "butterfly") draw(current);
        else if (effect === "meteor") clearPhone(target, current);
        else if (effect === "aurora") renderAurora(target, 390, true, current);
        else if (effect === "firefly") renderFirefly(target, 390, true, current);
        else renderGolddust(target, 390, true, current);
      } else {
        if (effect === "butterfly") webEffect(target, W, current);
        else if (effect === "meteor") shower(target, W, false, current);
        else if (effect === "aurora") renderAurora(target, W, false, current);
        else if (effect === "firefly") renderFirefly(target, W, false, current);
        else renderGolddust(target, W, false, current);
      }
    }
    function resize() {
      if (dead) return;
      W = mobileMode
        ? 390
        : Math.max(1, Math.round(width ?? parent.clientWidth));
      let scale = mobileMode ? 3 : 2;
      canvas.width = W * scale;
      canvas.height = mobileMode ? 690 : 312;
      render(current);
    }
    function tick(now) {
      if (dead) return;
      if (!prev) prev = now;
      if (now >= next) {
        render(current + ((now - prev) / 1000) * playbackSpeed);
        prev = now;
        next = now + 30;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      prev = next = 0;
      if (dead) return;
      if (motion.matches && active) render(staticTime);
      if (active && visible && !document.hidden && !motion.matches)
        frame = requestAnimationFrame(tick);
    }
    let observer, intersection;
    if (!mobileMode && width === undefined) {
      observer = new ResizeObserver(resize);
      observer.observe(parent);
    }
    if ("IntersectionObserver" in window) {
      intersection = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        sync();
      });
      intersection.observe(canvas);
    }
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    if (layerMode !== "frame") { resize(); sync(); }

    function renderAvatarFrame(seconds) {
      if (dead) return;
      const t = mod(seconds);
      const v = (t * PI) / 4;
      const a = (t * tau) / 8;
      const S = 160;
      const sc = canvas.width / S;
      c = target;
      c.save();
      c.setTransform(sc, 0, 0, sc, 0, 0);
      c.clearRect(0, 0, S, S);
      c.globalCompositeOperation = "lighter";

      const prevLayerMode = layerMode;
      layerMode = "frame";
      const drawOrbitAtCenter = (rings, starCount, starCol) => {
        c.save();
        c.translate(4, 4); // shift original (76,76) -> (80,80) center of 160x160 frame
        drawAvatarOrbit(v, rings, starCount, starCol);
        c.restore();
      };

      if (effect === "aurora") {
        drawOrbitAtCenter(
          [
            { r: 47, w: 1.15, alpha: 0.85, rot: -0.2, spin: 0.2, colors: ["#94ffec", "#76b8ffcc", "#e0b8ff", "#6df2d8"] },
            { r: 51, w: 0.75, alpha: 0.62, rot: 0.3, spin: -0.25, dash: [1, 4.5], ticks: 24, colors: ["#d6fbff", "#9b8dff", "#76f7dd"] },
          ],
          3,
          "#e6fcff",
        );
        c.globalAlpha = 0.55;
        glow(80, 80, 58, 58, "#67f0d836");
      } else if (effect === "firefly") {
        drawOrbitAtCenter(
          [
            { r: 47, w: 1.15, alpha: 0.84, rot: 0.1, spin: 0.2, colors: ["#c2ffdc", "#ffe38abb", "#72eba8", "#fff0b0"] },
            { r: 51, w: 0.72, alpha: 0.58, rot: -0.2, spin: -0.25, dash: [1, 4.8], ticks: 18, colors: ["#94f7be", "#ffd67099"] },
          ],
          3,
          "#fff4bf",
        );
        // 2 original winged Art Nouveau fireflies orbiting the rim IN FRONT OF avatar
        for (let i = 0; i < 2; i++) {
          const ang = v * (i === 0 ? 1 : -1) + i * PI - 0.6;
          const R = 48 + 3.5 * sin(v * 2 + i * 2);
          const fx = 80 + R * cos(ang), fy = 80 + R * sin(ang);
          const haloCol = i ? "#6eeea8" : "#ffd059";
          const coreCol = i ? "#c4ffe0" : "#fff2ad";
          const pulse = 0.62 + 0.38 * sin(v * 3 + i * 2);
          c.globalAlpha = pulse;
          glow(fx, fy, 20, 20, haloCol + "5e");
          glow(fx, fy, 9, 9, haloCol + "bc");
          const flap = 0.45 + 0.45 * sin(v * 7 + i);
          c.save();
          c.translate(fx, fy);
          c.globalAlpha = pulse * 0.78;
          for (const sgn of [-1, 1]) {
            c.save();
            c.rotate(sgn * (0.42 + 0.32 * flap));
            const wPath = new Path2D("M0 0C3 -8 10 -12 13 -6C12 -1 6 1 0 0Z");
            fill(wPath, grad(0, 0, 12, -8, ["#fff7d499", haloCol + "77", "#ffffff44"]));
            line(wPath, "#ffe89ecc", 0.55);
            c.restore();
          }
          c.restore();
          c.globalAlpha = pulse;
          dot(fx, fy, 2.2, coreCol);
          dot(fx, fy, 1.0, "#ffffff");
        }
      } else if (effect === "golddust") {
        drawOrbitAtCenter(
          [
            { r: 46, w: 1.25, alpha: 0.88, rot: -0.24, spin: 0.08, sx: 1.15, sy: 0.92, colors: ["#fff2c4", "#e8a84e88", "#fffbe4", "#d9983c77", "#ffe39f"] },
            { r: 51, w: 0.82, alpha: 0.68, rot: 0.22, spin: -0.1, sx: 1.14, sy: 0.94, dash: [1.1, 4.4], ticks: 36, colors: ["#ffe8ab", "#f0b86099", "#fff5d2"] },
            { r: 56, w: 0.60, alpha: 0.46, rot: 0, spin: 0.15, colors: ["#ffe09c88", "#f2bc68cc", "#ffe09c88"] },
          ],
          3,
          "#fff3c9",
        );
      } else if (effect === "meteor") {
        drawOrbitAtCenter(
          [
            { r: 46.5, w: 1.2, alpha: 0.86, rot: -0.15, spin: 0.25, colors: ["#9ee6ff", "#7b8affaa", "#ffffffdd", "#d6a4ff88", "#88d8ff"] },
            { r: 50.5, w: 0.75, alpha: 0.56, rot: 0.2, spin: -0.2, dash: [1.4, 4.2], ticks: 24, colors: ["#bfefff", "#a6a0ff88"] },
          ],
          2,
          "#d8f2ff",
        );
        const q = (t % 4) / 4;
        const sa = sin(q * PI);
        const mx = 80 + 48 - q * 34, my = 80 - 46 + q * 22;
        c.globalAlpha = sa;
        c.strokeStyle = grad(mx, my, mx + 22, my - 14, ["#ffffff", "#87ddff", "#87ddff00"]);
        c.lineWidth = 1.9;
        c.lineCap = "round";
        c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + 22, my - 14); c.stroke();
        glimmer(mx, my, 3.2 * sa, "#87ddff");
      } else if (effect === "loveletter") {
        drawOrbitAtCenter(
          [
            { r: 46, w: 1.35, alpha: 0.86, rot: 0, spin: 0.15, colors: ["#ff6ea8", "#ffe0ee", "#ff4d93aa", "#ffaad3"] },
            { r: 50, w: 0.75, alpha: 0.52, rot: 0.2, spin: -0.2, dash: [2.5, 4.5], colors: ["#ffaad3", "#ff4d9388"] },
          ],
          2,
          "#ffe0ee",
        );
        const hx = 80 + 44 * 0.78, hy = 80 - 44 * 0.83;
        c.save();
        c.globalCompositeOperation = "source-over";
        c.translate(hx, hy);
        c.rotate(0.21);
        const k = 0.26 + 0.016 * sin(3 * a);
        c.scale(k, k);
        const d = "M-4 36 C-24 15 -58 -22 -34 -35 C-14 -45 0 -20 1 -10 C16 -48 55 -54 42 -18 Q34 6 -12 41";
        const p = new Path2D(d);
        c.lineJoin = c.lineCap = "round";
        c.shadowColor = "#ff4d93";
        c.shadowBlur = 10;
        line(p, "#ff4d93", 3.65);
        c.shadowBlur = 0;
        line(p, "#ffe0ee", 1.04);
        line(new Path2D("M-22 -28 Q-31 -31 -30 -20"), "#ffaad3", 1.2);
        c.restore();
      } else if (effect === "supernova") {
        c.save();
        c.translate(80, 80);
        c.rotate(a);
        const R = 47;
        const g = grad(-R, -R, R, R, ["#ffffff", "#86afff", "#6d46df", "#f4f4ff", "#84e5ff", "#ad83ff"]);
        const ring1 = new Path2D(); ring1.arc(0, 0, R, 0, tau); line(ring1, g, 2.3);
        const ring2 = new Path2D(); ring2.arc(0, 0, R + 3.2, 0, tau); line(ring2, "#b8b1ff8c", 0.65);
        for (let j = 0; j < 3; j++) {
          const q = (j * tau) / 3;
          const arc = new Path2D(); arc.arc(0, 0, R + 3.1, q, q + 0.46); line(arc, "#f2f7ff", 1.2);
          glimmer((R + 3) * cos(q), (R + 3) * sin(q), 2.4, "#ffffff");
        }
        c.restore();
        if (!novaSprite) novaSprite = makeChrome();
        const bx = 80 + 44 * 0.75, by = 80 + 44 * 0.73;
        glow(bx, by, 24, 24, "#7770ffbb");
        c.save();
        c.globalCompositeOperation = "source-over";
        c.translate(bx, by);
        c.rotate(-0.23 + 0.15 * sin(a));
        const bR = 18;
        c.drawImage(novaSprite, -bR, -bR, bR * 2, bR * 2);
        c.restore();
        glimmer(80 - 44 * 0.68, 80 - 44 * 0.82, 2.9 + 1.5 * pow(0.5 + 0.5 * sin(a * 3), 4), "#ffffff");
      }

      layerMode = prevLayerMode;
      c.restore();
    }

    return {
      render,
      renderAvatarFrame,
      play() {
        active = true;
        sync();
      },
      pause() {
        active = false;
        sync();
      },
      seek(seconds) {
        if (!Number.isFinite(seconds)) throw new TypeError("Provide seconds");
        render(seconds);
        prev = next = 0;
      },
      setSpeed(nextSpeed) {
        if (Number.isFinite(nextSpeed) && nextSpeed > 0) {
          playbackSpeed = nextSpeed;
        }
      },
      setBorderOpacity(nextOpacity) {
        if (Number.isFinite(nextOpacity)) {
          borderAlpha = Math.max(0, Math.min(1, nextOpacity));
          render(current);
        }
      },
      getCurrentTime() {
        return current;
      },
      destroy() {
        dead = true;
        sync();
        observer?.disconnect();
        intersection?.disconnect();
        motion.removeEventListener("change", sync);
        document.removeEventListener("visibilitychange", sync);
        target.setTransform(1, 0, 0, 1, 0, 0);
        target.clearRect(0, 0, canvas.width, canvas.height);
      },
    };
  }


  const BG_BACKDROPS = {
    meteor:     ["#080d1a", "#0d1226", "#090b18"],
    aurora:     ["#071219", "#0b1722", "#100d1e"],
    firefly:    ["#08130f", "#0b1914", "#08110e"],
    golddust:   ["#130f0a", "#17120c", "#100c09"],
    loveletter: ["#170b15", "#1c0e19", "#130a15"],
    supernova:  ["#100818", "#160b20", "#0c0919"],
  };

  function mountBackground(canvas, { theme = "aurora", platform = "web", borderOpacity = 0.5 } = {}) {
    const target = canvas.getContext("2d");
    const off = document.createElement("canvas");
    let mode = platform;
    let player = null;

    function initPlayer() {
      if (player) player.destroy();
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (mode === "mobile") {
        const W = 390;
        const H = Math.max(294, Math.round(390 * (rect.height / Math.max(1, rect.width || 390))));
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        player = mount(off, {
          platform: "mobile",
          effect: theme,
          autoplay: false,
          knockout: false,
          borderOpacity,
          layerMode: "bg",
        });
      } else {
        const W = 1060, H = 240;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        // Logical width 689 @ 156px height => exact 1060/240 ratio -> ZERO stretching!
        const logicW = Math.round(1060 * 156 / 240);
        player = mount(off, {
          platform: "web",
          effect: theme,
          width: logicW,
          autoplay: false,
          knockout: false,
          borderOpacity,
          layerMode: "bg",
        });
      }
    }

    initPlayer();
    return {
      resize() { initPlayer(); },
      setPlatform(p) { mode = p; initPlayer(); },
      render(t) {
        player.render(t);
        const cols = BG_BACKDROPS[theme] || BG_BACKDROPS.aurora;
        const dpr = canvas.width / (mode === "mobile" ? 390 : 1060);
        const W = canvas.width / dpr, H = canvas.height / dpr;
        target.setTransform(dpr, 0, 0, dpr, 0, 0);
        target.clearRect(0, 0, W, H);
        const g = target.createLinearGradient(0, 0, mode === "mobile" ? 0 : W, H);
        cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
        target.fillStyle = g;
        target.fillRect(0, 0, W, H);
        if (mode === "mobile") {
          target.drawImage(off, 0, 0, 390, 230);
        } else {
          target.drawImage(off, 0, 0, W, H);
        }
      },
    };
  }

  function mountAvatarFrame(canvas, { theme = "aurora" } = {}) {
    const player = mount(canvas, {
      platform: "web",
      effect: theme,
      width: 160,
      autoplay: false,
      knockout: false,
      layerMode: "frame",
    });
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const px = Math.max(160, Math.round((rect.width || 160) * dpr));
      canvas.width = px;
      canvas.height = px;
    }
    resize();
    return {
      resize,
      render(t) { player.renderAvatarFrame(t); },
    };
  }

  window.SipplayProfileLayeredFX = { mountBackground, mountAvatarFrame };
})();
