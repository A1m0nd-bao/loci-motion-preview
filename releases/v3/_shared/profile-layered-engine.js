// Sipplay Profile Themes · Unified 3-Layer Decoupled Engine
// Supports: meteor, aurora, firefly, golddust, loveletter, supernova
// Layer 1: mountBackground(canvas, { theme, platform, borderOpacity }) — 1:1 isotropic pure background (NO avatar frame)
// Layer 3: mountAvatarFrame(canvas, { theme }) — standalone transparent 160x160 avatar frame (r=44) ALWAYS in front of avatar
(() => {
  const PI = Math.PI, tau = PI * 2;
  const { sin, cos, pow } = Math;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const sm = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const mod = (t) => ((t % 8) + 8) % 8;

  function makePr(getC) {
    let seed = 1;
    const setSeed = (s) => { seed = s >>> 0; };
    const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    const grad = (x, y, X, Y, cols) => {
      const g = getC().createLinearGradient(x, y, X, Y);
      cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
      return g;
    };
    const glow = (x, y, rx, ry, col) => {
      const c = getC();
      c.save(); c.translate(x, y); c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, col); g.addColorStop(1, "transparent");
      c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
    };
    const dot = (x, y, r, col) => {
      const c = getC(); c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = col; c.fill();
    };
    const star = (x, y, r, col = "#fff4dc") => {
      const c = getC();
      c.save(); c.translate(x, y); c.scale(r, r);
      glow(0, 0, 2.2, 2.2, col + "55");
      c.fillStyle = col;
      c.fill(new Path2D("M0 -1.4Q.07 -.09 .94 0Q.08 .06 0 1.4Q-.07 .08 -.94 0Q-.08 -.06 0 -1.4"));
      c.restore();
    };
    const glint = (x, y, r, col = "#fff2d0") => {
      const c = getC();
      c.save(); c.translate(x, y); c.rotate(0.18);
      glow(0, 0, r * 3.1, r * 2.5, col + "52");
      glow(0, 0, r * 3.0, r * 0.2, col + "cc");
      star(0, 0, r, col);
      c.rotate(0.785); star(0, 0, r * 0.48, "#ffffff");
      c.restore();
    };
    const heart = (x, y, s, rot, col, strokeCol) => {
      const c = getC();
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
      const p = new Path2D("M0 3.2 C-4.8 -0.6 -8 -4.4 -4.6 -7.4 C-2.2 -9.4 0 -7 0 -5.2 C0 -7 2.2 -9.4 4.6 -7.4 C8 -4.4 4.8 -0.6 0 3.2 Z");
      if (col) { c.fillStyle = col; c.fill(p); }
      if (strokeCol) { c.strokeStyle = strokeCol; c.lineWidth = 1.1; c.stroke(p); }
      c.restore();
    };
    const border = (w, h, phone, v, opacity, cols) => {
      if (opacity <= 0.005) return;
      const c = getC(), rad = phone ? 18 : 14, shift = 42 * sin(v);
      const g = grad(shift, 0, w + shift, h, cols);
      c.save(); c.globalCompositeOperation = "source-over";
      const o = new Path2D(); o.roundRect(1.5, 1.5, Math.max(4, w - 3), Math.max(4, h - 3), rad);
      c.globalAlpha = 0.24 * opacity; c.strokeStyle = g; c.lineWidth = 3.4; c.stroke(o);
      c.globalAlpha = 0.85 * opacity; c.lineWidth = 1.1; c.stroke(o);
      const inn = new Path2D(); inn.roundRect(4.5, 4.5, Math.max(4, w - 9), Math.max(4, h - 9), Math.max(8, rad - 3));
      c.globalAlpha = 0.34 * opacity; c.lineWidth = 0.55; c.stroke(inn);
      c.restore();
    };
    return { setSeed, rand, grad, glow, dot, star, glint, heart, border };
  }

  const THEMES = {
    meteor: {
      bgCols: ["#090d1a", "#0c1224", "#090b18"],
      borderCols: ["#87ddff", "#a6a0ff", "#e5a6ff", "#9fc4ff", "#87ddff"],
      bg(c, pr, w, h, t, phone) {
        const v = (t * PI) / 4;
        c.save(); c.globalCompositeOperation = "lighter";
        pr.glow(w * 0.22, h * 0.25, w * 0.28, h * 0.65, "#4278ff28");
        pr.glow(w * 0.78, h * 0.3, w * 0.32, h * 0.7, "#8d5cff26");
        pr.glow(w * 0.52, h * 0.85, w * 0.38, h * 0.5, "#36b6ff18");
        // Twinkling starfield
        pr.setSeed(109);
        const count = phone ? 56 : 92;
        for (let i = 0; i < count; i++) {
          const x = pr.rand() * w, y = pr.rand() * h, r = 0.3 + pr.rand() * 1.1;
          c.globalAlpha = 0.25 + 0.65 * (0.5 + 0.5 * sin(v * 2 + i * 1.7));
          const col = i % 3 === 0 ? "#9adfff" : i % 3 === 1 ? "#d4c4ff" : "#ffffff";
          if (i % 13 === 0) pr.star(x, y, 1.5 + r, col);
          else pr.dot(x, y, r, col);
        }
        // Diagonal meteor streaks
        const meteors = [
          [0.12, 0.76, 0.14, 1.5, 0], [0.34, 0.52, 0.22, 1.2, 1],
          [0.56, 0.88, 0.18, 1.4, 2], [0.78, 0.64, 0.12, 1.3, 0],
          [0.24, 0.92, 0.35, 1.1, 1], [0.66, 0.42, 0.28, 1.25, 2],
        ];
        const ice = ["#87ddff", "#b8a8ff", "#f2b8ff"];
        for (const [start, sx, sy, dur, ci] of meteors) {
          const age = ((t / 8 - start + 1) % 1) / (dur / 8);
          if (age < 0 || age > 1) continue;
          const ease = 1 - (1 - age) ** 2;
          const x = w * sx - ease * (phone ? 170 : 210);
          const y = h * sy + ease * (phone ? 120 : 105);
          const len = (phone ? 58 : 74) * sin(age * PI);
          c.globalAlpha = sin(age * PI);
          const tx = x + len * 0.82, ty = y - len * 0.48;
          c.strokeStyle = pr.grad(x, y, tx, ty, ["#ffffff", ice[ci], ice[ci] + "00"]);
          c.lineWidth = 1.9; c.lineCap = "round";
          c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
          pr.glint(x, y, 2.8 * sin(age * PI), ice[ci]);
        }
        c.restore();
      },
      frame(c, pr, t) {
        const v = (t * PI) / 4;
        c.save(); c.translate(80, 80); c.globalCompositeOperation = "lighter";
        for (let j = 0; j < 3; j++) {
          c.save(); c.rotate(v * (j % 2 ? 1 : -1) * (1 + j * 0.25));
          const p = new Path2D(); p.arc(0, 0, 45.5 + j * 3.0, 0, tau);
          if (j === 2) c.setLineDash([1.5, 4.5]);
          c.strokeStyle = pr.grad(-48, -20, 48, 24, ["#a6e7ff", "#7b8aff88", "#ffffffdd", "#d6a4ff77", "#88d8ff"]);
          c.lineWidth = j === 0 ? 1.5 : 0.9; c.stroke(p); c.restore();
        }
        c.setLineDash([]);
        // Twin orbiting comets sweeping IN FRONT OF avatar rim
        for (let i = 0; i < 2; i++) {
          const ang = v * 2 + i * PI - 0.6;
          const R = 48.5;
          for (let k = 0; k < 14; k++) {
            const a = ang - k * 0.085;
            c.globalAlpha = (1 - k / 14) * 0.75;
            pr.dot(R * cos(a), R * sin(a), (1 - k / 14) * 2.2, i ? "#d8b4ff" : "#9ce6ff");
          }
          c.globalAlpha = 1;
          pr.glint(R * cos(ang), R * sin(ang), 4.6 + 1.2 * sin(v * 3 + i), i ? "#e4ccff" : "#bdf0ff");
        }
        // Corner shooting star crossing top-right edge
        const q = (t % 4) / 4;
        const sa = sin(q * PI);
        const mx = 46 - q * 34, my = -46 + q * 24;
        c.globalAlpha = sa;
        c.strokeStyle = pr.grad(mx, my, mx + 22, my - 15, ["#ffffff", "#88e0ff", "#88e0ff00"]);
        c.lineWidth = 2.0; c.lineCap = "round";
        c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + 22, my - 15); c.stroke();
        pr.glint(mx, my, 3.6 * sa, "#dff6ff");
        c.restore();
      },
    },

    aurora: {
      bgCols: ["#07131a", "#0a1822", "#110d20"],
      borderCols: ["#6cf7d4", "#5ad8ff", "#b58cff", "#82ffe2", "#6cf7d4"],
      bg(c, pr, w, h, t, phone) {
        const v = (t * PI) / 4;
        c.save(); c.globalCompositeOperation = "lighter";
        pr.glow(w * 0.3, h * 0.35, w * 0.35, h * 0.8, "#2cf2b824");
        pr.glow(w * 0.72, h * 0.25, w * 0.38, h * 0.75, "#7e68ff28");
        // Flowing aurora ribbons
        const ribbons = [
          { y0: h * 0.38, amp: h * 0.16, cols: ["#38f5c400", "#42f5c878", "#58d4ff72", "#9e7aff66", "#9e7aff00"], ph: 0 },
          { y0: h * 0.56, amp: h * 0.14, cols: ["#5ad8ff00", "#68e8ff55", "#6cf7d466", "#c692ff52", "#c692ff00"], ph: 1.7 },
          { y0: h * 0.72, amp: h * 0.11, cols: ["#a87eff00", "#8e72ff44", "#4af0cb52", "#68e8ff44", "#68e8ff00"], ph: 3.2 },
        ];
        for (const rb of ribbons) {
          const g = pr.grad(0, 0, w, 0, rb.cols);
          for (let j = -6; j <= 6; j++) {
            const p = new Path2D();
            for (let s = 0; s <= 48; s++) {
              const q = s / 48;
              const y = rb.y0 + sin(q * 5.2 + v + rb.ph) * rb.amp + cos(q * 9 - v + j * 0.18) * 7 + j * 3.4;
              if (s === 0) p.moveTo(q * w, y); else p.lineTo(q * w, y);
            }
            c.globalAlpha = j === 0 ? 0.45 : 0.085;
            c.strokeStyle = g; c.lineWidth = j === 0 ? 2.2 : 5.5; c.stroke(p);
          }
        }
        pr.setSeed(209);
        for (let i = 0; i < (phone ? 45 : 70); i++) {
          const x = (pr.rand() * w + 10 * sin(v + i)) % w;
          const y = pr.rand() * h;
          c.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * cos(v * 2 + i));
          const col = i % 2 ? "#8effe4" : "#cbb4ff";
          if (i % 11 === 0) pr.glint(x, y, 2.2, col); else pr.dot(x, y, 0.5 + pr.rand() * 1.1, col);
        }
        c.restore();
      },
      frame(c, pr, t) {
        const v = (t * PI) / 4;
        c.save(); c.translate(80, 80); c.globalCompositeOperation = "lighter";
        // Undulating aurora veil ring hugging r=44
        for (let k = 0; k < 3; k++) {
          const p = new Path2D();
          for (let i = 0; i <= 72; i++) {
            const a = (i / 72) * tau;
            const r = 46 + k * 2.8 + sin(a * 4 + v * (k % 2 ? -2 : 2) + k) * 1.6;
            const x = r * cos(a), y = r * sin(a);
            if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
          }
          p.closePath();
          c.strokeStyle = pr.grad(-52, -40, 52, 42, ["#58f7cf", "#68d8ffaa", "#c294ffdd", "#7effdf", "#58f7cf"]);
          c.globalAlpha = k === 0 ? 0.92 : 0.45;
          c.lineWidth = k === 0 ? 1.8 : 1.0; c.stroke(p);
        }
        // Soft polar mist wisps & crystals on top-left & bottom-right
        pr.glow(-26, -38, 22, 14, "#58f7cf48");
        pr.glow(32, 34, 24, 15, "#a67eff44");
        for (let i = 0; i < 4; i++) {
          const a = v + (i * tau) / 4;
          c.globalAlpha = 0.72 + 0.25 * sin(v * 3 + i);
          pr.glint(48.5 * cos(a), 48.5 * sin(a), 3.6 + 1.1 * sin(v * 2 + i), i % 2 ? "#c9a8ff" : "#86ffe3");
        }
        c.restore();
      },
    },

    firefly: {
      bgCols: ["#091410", "#0b1a14", "#08120e"],
      borderCols: ["#b6ff7e", "#ffe680", "#6cf0a8", "#fff0a6", "#b6ff7e"],
      bg(c, pr, w, h, t, phone) {
        const v = (t * PI) / 4;
        c.save(); c.globalCompositeOperation = "lighter";
        pr.glow(w * 0.25, h * 0.75, w * 0.34, h * 0.8, "#3bd47c24");
        pr.glow(w * 0.75, h * 0.4, w * 0.34, h * 0.8, "#d4e85820");
        pr.setSeed(309);
        const count = phone ? 36 : 58;
        for (let i = 0; i < count; i++) {
          const bx = pr.rand() * w, by = pr.rand() * h;
          const x = bx + sin(v + i * 1.3) * 18;
          const y = (by - (t / 8) * 34 + h + cos(v * 2 + i) * 9) % h;
          const pulse = 0.22 + 0.78 * (0.5 + 0.5 * sin(v * 3 + i * 2.1));
          const r = 1.2 + pr.rand() * 2.2;
          const col = i % 3 === 0 ? "#a4ff8c" : "#ffe97d";
          c.globalAlpha = pulse * 0.85;
          pr.glow(x, y, r * 6.5, r * 6.5, col + "48");
          pr.dot(x, y, r * 0.85, "#fffbe0");
        }
        c.restore();
      },
      frame(c, pr, t) {
        const v = (t * PI) / 4;
        c.save(); c.translate(80, 80); c.globalCompositeOperation = "lighter";
        // Golden-emerald botanical ring
        for (let j = 0; j < 2; j++) {
          c.save(); c.rotate(v * (j ? -0.6 : 0.6));
          const p = new Path2D(); p.arc(0, 0, 45.8 + j * 3.2, 0, tau);
          if (j === 1) c.setLineDash([2, 5]);
          c.strokeStyle = pr.grad(-48, -32, 48, 32, ["#a8ff7c", "#ffe778cc", "#64e89c99", "#fff2a8", "#a8ff7c"]);
          c.lineWidth = j === 0 ? 1.5 : 0.9; c.stroke(p); c.restore();
        }
        c.setLineDash([]);
        // 3 hero glowing fireflies weaving IN FRONT OF avatar edge
        for (let i = 0; i < 3; i++) {
          const a = v * (i === 0 ? 1 : -1) + (i * tau) / 3;
          const r = 46 + sin(v * 2 + i * 2) * 5.5;
          const fx = r * cos(a), fy = r * sin(a);
          const pulse = 0.55 + 0.45 * sin(v * 4 + i * 2.1);
          for (let k = 1; k <= 7; k++) {
            const ta = a - k * 0.08 * (i === 0 ? 1 : -1);
            c.globalAlpha = (1 - k / 8) * 0.45 * pulse;
            pr.dot(r * cos(ta), r * sin(ta), 1.3 * (1 - k / 8), "#e6ff8a");
          }
          c.globalAlpha = pulse;
          pr.glow(fx, fy, 16, 16, "#d9ff6670");
          pr.glow(fx, fy, 7, 7, "#fff499cc");
          pr.dot(fx, fy, 2.2, "#ffffff");
        }
        c.restore();
      },
    },

    golddust: {
      bgCols: ["#14100b", "#18120c", "#110d0a"],
      borderCols: ["#ffdf96", "#e8a64e", "#fff4cf", "#d6943c", "#ffdf96"],
      bg(c, pr, w, h, t, phone) {
        const v = (t * PI) / 4;
        c.save(); c.globalCompositeOperation = "lighter";
        pr.glow(w * 0.25, h * 0.3, w * 0.32, h * 0.75, "#f0b24822");
        pr.glow(w * 0.78, h * 0.65, w * 0.34, h * 0.75, "#ffcf7020");
        // Champagne silk ribbons
        const g = pr.grad(0, 0, w, 0, ["#ffdf9600", "#ffdf9678", "#fff6d888", "#e8a64e66", "#ffdf9600"]);
        for (let j = -5; j <= 5; j++) {
          const p = new Path2D();
          for (let s = 0; s <= 50; s++) {
            const q = s / 50;
            const y = h * 0.58 + sin(q * 6 + v) * (h * 0.14) + j * 3.8 * cos(q * 4 - v);
            if (s === 0) p.moveTo(q * w, y); else p.lineTo(q * w, y);
          }
          c.globalAlpha = j === 0 ? 0.42 : 0.065;
          c.strokeStyle = g; c.lineWidth = j === 0 ? 1.4 : 0.8; c.stroke(p);
        }
        pr.setSeed(409);
        for (let i = 0; i < (phone ? 55 : 95); i++) {
          const x = pr.rand() * w + 5 * sin(v + i);
          const y = (pr.rand() * h + h - (t / 8) * h * 0.5) % h;
          c.globalAlpha = (0.28 + 0.62 * (0.5 + 0.5 * cos(v * 3 + i))) * sm(y / 18) * sm((h - y) / 18);
          const col = i % 2 ? "#ffe8ae" : "#ffcf70";
          if (i % 14 === 0) pr.glint(x, y, 2.5, col); else pr.dot(x, y, 0.4 + pr.rand() * 1.15, col);
        }
        c.restore();
      },
      frame(c, pr, t) {
        const v = (t * PI) / 4;
        c.save(); c.translate(80, 80); c.globalCompositeOperation = "lighter";
        // 36-tick champagne astrolabe crown
        c.save(); c.rotate(v * 0.5);
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * tau;
          const r0 = 46, r1 = i % 3 === 0 ? 52.5 : 49.2;
          c.strokeStyle = i % 3 === 0 ? "#fff3ccdd" : "#e8b45c77";
          c.lineWidth = i % 3 === 0 ? 1.2 : 0.7;
          c.beginPath(); c.moveTo(r0 * cos(a), r0 * sin(a)); c.lineTo(r1 * cos(a), r1 * sin(a)); c.stroke();
        }
        c.restore();
        for (let j = 0; j < 2; j++) {
          c.save(); c.rotate(v * (j ? -1 : 1));
          const p = new Path2D(); p.arc(0, 0, 45.5 + j * 4.2, 0, tau);
          c.strokeStyle = pr.grad(-48, -20, 48, 20, ["#fff4cf", "#e5a64688", "#ffffff", "#d9923488", "#ffe49e"]);
          c.lineWidth = j === 0 ? 1.5 : 0.85; c.stroke(p); c.restore();
        }
        for (let i = 0; i < 4; i++) {
          const a = v + (i * tau) / 4;
          pr.glint(49.5 * cos(a), 49.5 * sin(a), 4.0 + 1.4 * sin(v * 3 + i), "#fff0be");
        }
        c.restore();
      },
    },

    loveletter: {
      bgCols: ["#180c16", "#1d0f1a", "#140b16"],
      borderCols: ["#ff8ec8", "#ffd4ea", "#ff6ea8", "#ffe2c6", "#ff8ec8"],
      bg(c, pr, w, h, t, phone) {
        const v = (t * PI) / 4;
        c.save(); c.globalCompositeOperation = "lighter";
        pr.glow(w * 0.25, h * 0.35, w * 0.32, h * 0.75, "#ff5ca826");
        pr.glow(w * 0.76, h * 0.55, w * 0.35, h * 0.75, "#d870ff22");
        // Floating doodle hearts & sparkle dust
        pr.setSeed(509);
        for (let i = 0; i < (phone ? 22 : 34); i++) {
          const x = pr.rand() * w + sin(v + i) * 10;
          const y = (pr.rand() * h + h - (t / 8) * h * 0.65) % h;
          const a = (0.26 + 0.45 * (0.5 + 0.5 * sin(v * 2 + i))) * sm(y / 22) * sm((h - y) / 22);
          c.globalAlpha = a;
          if (i % 3 === 0) {
            pr.heart(x, y, 0.75 + pr.rand() * 0.7, sin(v + i) * 0.3, i % 2 ? "#ff7ec048" : null, i % 2 ? "#ffb8de" : "#ffd8ec");
          } else {
            pr.dot(x, y, 0.6 + pr.rand() * 1.1, i % 2 ? "#ffd6ea" : "#ff9ad0");
          }
        }
        c.restore();
      },
      frame(c, pr, t) {
        const v = (t * PI) / 4;
        c.save(); c.translate(80, 80); c.globalCompositeOperation = "lighter";
        for (let j = 0; j < 2; j++) {
          c.save(); c.rotate(v * (j ? -0.8 : 0.8));
          const p = new Path2D(); p.arc(0, 0, 45.5 + j * 3.2, 0, tau);
          if (j === 1) c.setLineDash([3, 4]);
          c.strokeStyle = pr.grad(-48, -28, 48, 28, ["#ff82c4", "#ffe4f2ee", "#ff5ea6aa", "#ffd6a8", "#ff82c4"]);
          c.lineWidth = j === 0 ? 1.6 : 0.9; c.stroke(p); c.restore();
        }
        c.setLineDash([]);
        // Perched glowing hearts on top-right & bottom-left IN FRONT OF avatar rim
        const bob = sin(v * 2) * 2.4;
        c.globalAlpha = 0.95;
        pr.glow(32, -32 + bob, 18, 18, "#ff68b466");
        pr.heart(32, -32 + bob, 1.55 + 0.12 * sin(v * 4), 0.25 + 0.08 * sin(v * 2), "#ff7ec4cc", "#fff0f8");
        pr.heart(42, -20 - bob * 0.7, 0.95, 0.45, "#ffb4dcbb", "#ffffff");
        pr.heart(-34, 32 - bob * 0.8, 1.05, -0.35, "#ff8ec8aa", "#ffe8f4");
        pr.glint(22, -42 + bob, 3.6 + 1.0 * sin(v * 3), "#ffe8f5");
        pr.glint(-42, 22, 2.8 + 0.8 * cos(v * 3), "#ffd8b8");
        c.restore();
      },
    },

    supernova: {
      bgCols: ["#110818", "#180b20", "#0d091a"],
      borderCols: ["#ff965a", "#ff5cd4", "#70e8ff", "#ffe596", "#ff965a"],
      bg(c, pr, w, h, t, phone) {
        const v = (t * PI) / 4;
        c.save(); c.globalCompositeOperation = "lighter";
        pr.glow(w * 0.72, h * 0.48, w * 0.34, h * 0.85, "#ff48b02c");
        pr.glow(w * 0.32, h * 0.35, w * 0.28, h * 0.7, "#ff964022");
        pr.glow(w * 0.82, h * 0.35, w * 0.26, h * 0.65, "#4cd8ff24");
        // Radiant supernova shockwave rings in background right side
        const cx = w * 0.72, cy = h * 0.48;
        for (let k = 0; k < 3; k++) {
          const q = (t / 8 + k / 3) % 1;
          const r = 18 + q * (phone ? 150 : 210);
          c.globalAlpha = sin(q * PI) * 0.32;
          c.strokeStyle = pr.grad(cx - r, cy, cx + r, cy, ["#ff8048", "#ff52cc", "#64e4ff"]);
          c.lineWidth = 1.6;
          c.beginPath(); c.ellipse(cx, cy, r, r * 0.48, -0.22, 0, tau); c.stroke();
        }
        pr.setSeed(609);
        for (let i = 0; i < (phone ? 52 : 86); i++) {
          const x = pr.rand() * w, y = pr.rand() * h;
          c.globalAlpha = 0.28 + 0.65 * (0.5 + 0.5 * sin(v * 3 + i * 1.4));
          const col = i % 3 === 0 ? "#ffcf82" : i % 3 === 1 ? "#ff88dc" : "#88eeff";
          if (i % 12 === 0) pr.glint(x, y, 2.6, col); else pr.dot(x, y, 0.45 + pr.rand() * 1.2, col);
        }
        c.restore();
      },
      frame(c, pr, t) {
        const v = (t * PI) / 4;
        c.save(); c.translate(80, 80); c.globalCompositeOperation = "lighter";
        for (let j = 0; j < 3; j++) {
          c.save(); c.rotate(v * (j % 2 ? 1.2 : -1.2));
          const p = new Path2D(); p.arc(0, 0, 45.2 + j * 3.1, 0, tau);
          if (j === 2) c.setLineDash([1.2, 4.0]);
          c.strokeStyle = pr.grad(-50, -30, 50, 30, ["#ffe28a", "#ff58c4cc", "#72ebffdd", "#ff9648bb", "#ffe28a"]);
          c.lineWidth = j === 0 ? 1.8 : 0.95; c.stroke(p); c.restore();
        }
        c.setLineDash([]);
        // Twin orbiting plasma flares + starburst crossing rim
        for (let i = 0; i < 2; i++) {
          const a = v * 2 + i * PI;
          const R = 48.5;
          pr.glow(R * cos(a), R * sin(a), 18, 18, i ? "#6ae8ff66" : "#ff66c866");
          pr.glint(R * cos(a), R * sin(a), 4.8 + 1.4 * sin(v * 4 + i), i ? "#b8f4ff" : "#ffe6a8");
        }
        c.restore();
      },
    },
  };

  function mountBackground(canvas, { theme = "aurora", platform = "web", borderOpacity = 0.5 } = {}) {
    const c = canvas.getContext("2d");
    const pr = makePr(() => c);
    const cfg = THEMES[theme] || THEMES.aurora;
    let mode = platform, W = 1060, H = 240;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (mode === "mobile") {
        W = 390;
        H = Math.max(294, Math.round(390 * (rect.height / Math.max(1, rect.width || 390))));
      } else {
        W = 1060;
        H = 240;
      }
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }

    resize();
    return {
      resize,
      setPlatform(p) { mode = p; resize(); },
      render(time) {
        const t = mod(time), v = (t * PI) / 4;
        const dpr = canvas.width / W;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, W, H);
        const bg = pr.grad(0, 0, mode === "mobile" ? 0 : W, H, cfg.bgCols);
        c.fillStyle = bg; c.fillRect(0, 0, W, H);
        if (mode === "mobile") {
          cfg.bg(c, pr, W, 294, t, true);
          pr.border(W, 294, true, v, borderOpacity * 0.78, cfg.borderCols);
        } else {
          // 1:1 isotropic scale (ZERO stretching!)
          const s = H / 156, w = W / s;
          c.save(); c.scale(s, s);
          cfg.bg(c, pr, w, 156, t, false);
          pr.border(w, 156, false, v, borderOpacity, cfg.borderCols);
          c.restore();
        }
      },
    };
  }

  function mountAvatarFrame(canvas, { theme = "aurora" } = {}) {
    const c = canvas.getContext("2d");
    const pr = makePr(() => c);
    const cfg = THEMES[theme] || THEMES.aurora;
    const SIZE = 160;
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const px = Math.max(160, Math.round((rect.width || SIZE) * dpr));
      canvas.width = px; canvas.height = px;
    }
    resize();
    return {
      resize,
      render(time) {
        const t = mod(time);
        const s = canvas.width / SIZE;
        c.setTransform(s, 0, 0, s, 0, 0);
        c.clearRect(0, 0, SIZE, SIZE);
        cfg.frame(c, pr, t);
      },
    };
  }

  window.SipplayProfileLayeredFX = { mountBackground, mountAvatarFrame };
})();
