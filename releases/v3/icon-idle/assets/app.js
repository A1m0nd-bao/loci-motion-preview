/*
 * SipPlay 图标 · 常驻 idle 动效
 * 酒瓶轻摇 + 液面跟随 + 气泡上浮 + 原稿山形叠左流波纹
 * + 背景径向光斑旋转 + 背景横光扫过 + 前景斜向流光
 * 依赖：本地 Motion 11.18.0（assets/motion-11.18.0.js，全局 Motion）
 *
 * 实现说明：Motion 11.18 对 SVG 内部元素（<g>/<path>）的 rotate/x/y 不会写出 transform，
 * 所以这里用 Motion 驱动 motionValue（缓动、循环、delay、暂停都由 Motion 负责），
 * 再把数值写进 SVG transform 属性 / style。时间轴统一用「秒」。
 *
 * 参数（174×174 画布坐标；单位 px / 秒 / 度）
 * ─ 酒瓶 #bottle：枢轴 (97,81)；rotate ±4° + 波纹斜率轻倾；竖直跟随 x≈92.5 液面 dy；周期 2.8s
 * ─ 气泡 A/B：周期 2.4s / 2.7s（delay 0 / 0.45s）；上浮保留；竖直附加酒瓶跟随
 * ─ 前景流光 #gleam：周期 5.0s；斜向光带扫过灰色图形；峰值 opacity 0.55；overlay
 * ─ 背景横光 #hGleam（参考 .gleam 运动）：
 *     foreignObject 内 HTML div，inset -35%，110deg 淡光带 rgba(210,208,208,0.22)
 *     plus-lighter（soft-light 在紫底上几乎看不见）；translateX(-90%)→(90%) rotate(-12°)
 *     opacity 0→0.75→0；周期 5.76s + repeatDelay 0.25s；easeInOut
 * ─ 波浪 #landscape：
 *     保留原稿山形顶边 y0(x)，叠竖直位移 amp*sin(2π*(x/λ + t/3.2))，波峰向左。
 *     波长 ≈24.309px；振幅 2.0px；周期 3.2s / 波长；底边与左右侧边保持原稿。
 *     clip：#sipplay-idle-liquid-clip
 *     静止（?static=1 / reduced-motion / reset）：恢复原稿 d，无 transform
 * ─ 背景流光 #bgFlow（参考 .flow）：
 *     foreignObject 内 HTML div，inset -55%，blur(12px)，opacity 1；blur 12px；收紧亮核
 *     正常叠加；收小范围的亮/暗紫斑，提高局部对比，旋转时能跟到光斑边缘
 *     8s 线性：translate(-4%,-3%) rotate(0°) → (5%,3%) rotate(180°) → (-4%,-3%) rotate(360°)
 *     静止时层 opacity 0，不提亮紫底
 * ─ 相框 / 太阳：静止
 * ─ prefers-reduced-motion: reduce → 不启动动画，显示原稿构图
 * ─ 页面隐藏 → 暂停；回到前台 → 继续
 *
 * 预览调试参数：
 *   ?t=1.2     所有动画定位到 1.2s 并暂停（截帧）
 *   ?static=1  静止原稿
 *   ?scale=0.75 整体缩放
 */
(function () {
  'use strict';

  var LIQUID_LEFT = 65;
  var LIQUID_RIGHT = 102.192;
  var LIQUID_WIDTH = LIQUID_RIGHT - LIQUID_LEFT; // 37.192
  var REF_CUP_WIDTH = 24.4792;
  var WAVE_SCALE = LIQUID_WIDTH / REF_CUP_WIDTH; // ≈1.519331
  var WAVE_PERIOD_PX = 16 * WAVE_SCALE; // ≈24.309
  // 叠在山形上的波纹振幅：看得见起伏，但不抹平山峰、不穿相框
  var WAVE_AMPLITUDE = 2.0;
  // 原稿底边 / 圆角（不动）
  var BOTTOM_LEFT_Y = 99.6817;
  var BOTTOM_Y = 105.716;
  var BOTTOM_LEFT_X = 71.0346;
  var BOTTOM_RIGHT_X = 96.1578;
  // 酒瓶底部弧线附近取样 x（跟随液面）
  var BOTTLE_FOLLOW_X = 92.5;

  // 原稿顶边 y0(x)：从 x=65→102.192 均匀采样（由原稿 path 顶边线段+三次贝塞尔重采样）
  var Y0_X = [65,65.5903,66.1807,66.771,67.3614,67.9517,68.5421,69.1324,69.7228,70.3131,70.9035,71.4938,72.0842,72.6745,73.2649,73.8552,74.4456,75.0359,75.6263,76.2166,76.807,77.3973,77.9877,78.578,79.1684,79.7587,80.3491,80.9394,81.5298,82.1201,82.7105,83.3008,83.8912,84.4815,85.0719,85.6622,86.2526,86.8429,87.4333,88.0236,88.614,89.2043,89.7947,90.385,90.9754,91.5657,92.1561,92.7464,93.3368,93.9271,94.5175,95.1078,95.6982,96.2885,96.8789,97.4692,98.0596,98.6499,99.2403,99.8306,100.421,101.0113,101.6017,102.192];
  var Y0_Y = [90.2358,90.5637,90.8915,91.2194,91.5473,91.8752,92.203,92.5309,92.8573,93.1562,93.416,93.6396,93.8283,93.9843,94.1093,94.2037,94.2682,94.304,94.3105,94.2881,94.2372,94.156,94.0452,93.9039,93.7296,93.5221,93.2795,93.0098,92.7383,92.4667,92.1952,91.9236,91.6521,91.3805,91.109,90.8465,90.6189,90.4256,90.2647,90.1363,90.0378,89.9692,89.9301,89.9193,89.9383,89.9857,90.0625,90.1696,90.307,90.4765,90.6796,90.9176,91.1929,91.5085,91.8457,92.1828,92.5199,92.8571,93.1942,93.5314,93.8685,94.2056,94.5428,94.8799];

  var PARAMS = {
    bottle: { pivot: [97, 81], angle: 4, period: 2.8, followX: BOTTLE_FOLLOW_X, waveTiltMax: 3, minGap: 2 },
    bubbles: [
      { id: 'bubbleA', period: 2.4, delay: 0.0, rise: 11, drift: 1.5, scalePeak: 1.08 },
      { id: 'bubbleB', period: 2.7, delay: 0.45, rise: 9, drift: 2.0, scalePeak: 1.1 }
    ],
    // 前景图形内斜向流光；峰值略降，避免与背景横光叠发白
    gleam: { period: 5.0, sweep: 2.2, from: 0, to: 300, peak: 0.55, tilt: 20 },
    wave: {
      period: 3.2, // 一个波长向左走完的时间
      periodPx: WAVE_PERIOD_PX,
      amplitude: WAVE_AMPLITUDE
    },
    bgFlow: {
      period: 8.0,
      tx: [-4, 5, -4],
      ty: [-3, 3, -3],
      rot: [0, 180, 360]
    },
    // 参考 .gleam：flowDuration * 0.72 = 5.76；repeatDelay 0.25
    hGleam: {
      period: 5.76,
      repeatDelay: 0.25,
      from: -90,
      to: 90,
      peak: 0.75,
      tilt: -12
    }
  };

  var M = window.Motion;
  var bottle = document.getElementById('bottle');
  var gleam = document.getElementById('gleam');
  var bgFlow = document.getElementById('bgFlow');
  var bgFlowLayer = document.getElementById('bgFlowLayer');
  var hGleam = document.getElementById('hGleam');
  var landscape = document.getElementById('landscape');
  var stage = document.getElementById('stage');

  var ORIGINAL_LANDSCAPE_D = landscape.getAttribute('d');

  var qs = new URLSearchParams(location.search);
  var scale = parseFloat(qs.get('scale'));
  if (scale > 0) stage.style.setProperty('--icon-scale', String(scale));
  var forceStatic = qs.get('static') === '1';
  var seekTime = qs.has('t') ? parseFloat(qs.get('t')) : NaN;
  var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  var tracks = []; // { controls, reset }

  // 共享：波浪相位 → 酒瓶竖直跟随；气泡附加同一跟随量
  var currentWaveP = 0;
  var currentBottleRot = 0;
  var bubbleState = {};

  function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function fmt(n) { return (Math.round(n * 1000) / 1000).toString(); }

  function progressTrack(opts, render, reset) {
    var mv = M.motionValue(0);
    mv.on('change', render);
    var controls = M.animate(mv, [0, 1], {
      duration: opts.duration,
      delay: opts.delay || 0,
      repeat: Infinity,
      ease: 'linear'
    });
    tracks.push({ controls: controls, reset: reset });
    render(mv.get());
  }

  function keyframes(p, stops, values) {
    if (p <= stops[0]) return values[0];
    for (var i = 1; i < stops.length; i++) {
      if (p <= stops[i]) {
        var local = (p - stops[i - 1]) / (stops[i] - stops[i - 1]);
        return values[i - 1] + (values[i] - values[i - 1]) * easeInOut(local);
      }
    }
    return values[values.length - 1];
  }

  function keyframesLinear(p, stops, values) {
    if (p <= stops[0]) return values[0];
    for (var i = 1; i < stops.length; i++) {
      if (p <= stops[i]) {
        var local = (p - stops[i - 1]) / (stops[i] - stops[i - 1]);
        return values[i - 1] + (values[i] - values[i - 1]) * local;
      }
    }
    return values[values.length - 1];
  }

  function y0At(x) {
    if (x <= Y0_X[0]) return Y0_Y[0];
    if (x >= Y0_X[Y0_X.length - 1]) return Y0_Y[Y0_Y.length - 1];
    var t = (x - Y0_X[0]) / (Y0_X[Y0_X.length - 1] - Y0_X[0]);
    var f = t * (Y0_X.length - 1);
    var i = Math.floor(f);
    if (i >= Y0_X.length - 1) return Y0_Y[Y0_Y.length - 1];
    var local = f - i;
    return Y0_Y[i] + (Y0_Y[i + 1] - Y0_Y[i]) * local;
  }

  // 液面相对原稿的竖直位移（与 buildMountainWaveD 同公式）
  function liquidDy(x, waveP) {
    return WAVE_AMPLITUDE * Math.sin(Math.PI * 2 * (x / WAVE_PERIOD_PX + waveP));
  }

  // 瓶底正下方 x≈92.5 的液面 dy（1:1 跟随；不再取区间最高点把瓶子顶住）
  function bottleFollowY() {
    return liquidDy(BOTTLE_FOLLOW_X, currentWaveP);
  }

  // 正弦波纹在 followX 处的斜率 → 轻微倾角（度）；衰减后再夹紧，避免几乎总顶满
  function bottleWaveTilt() {
    var b = PARAMS.bottle;
    var phase = Math.PI * 2 * (BOTTLE_FOLLOW_X / WAVE_PERIOD_PX + currentWaveP);
    var dydx = WAVE_AMPLITUDE * (Math.PI * 2 / WAVE_PERIOD_PX) * Math.cos(phase);
    // atan 最大约 ±27°；×0.10 → 约 ±2.7°，再夹到 waveTiltMax
    var deg = Math.atan(dydx) * (180 / Math.PI) * 0.10;
    var maxT = b.waveTiltMax || 3;
    if (deg > maxT) deg = maxT;
    if (deg < -maxT) deg = -maxT;
    return deg;
  }

  function applyBottle() {
    var y = bottleFollowY();
    var b = PARAMS.bottle;
    var rot = currentBottleRot + bottleWaveTilt();
    bottle.setAttribute('transform',
      'translate(0 ' + fmt(y) + ') rotate(' + fmt(rot) + ' ' + b.pivot[0] + ' ' + b.pivot[1] + ')');
  }

  function applyBubbleEl(cfg) {
    var el = document.getElementById(cfg.id);
    if (!el) return;
    var st = bubbleState[cfg.id] || { x: 0, y: 0, s: 1, o: 1 };
    var followY = bottleFollowY();
    var bb = el.__bb || (el.__bb = el.getBBox());
    var cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
    el.setAttribute('transform',
      'translate(' + fmt(st.x) + ' ' + fmt(st.y + followY) + ') translate(' + fmt(cx) + ' ' + fmt(cy) + ') scale(' + fmt(st.s) + ') translate(' + fmt(-cx) + ' ' + fmt(-cy) + ')');
    el.setAttribute('opacity', fmt(st.o));
  }

  function applyFollowers() {
    applyBottle();
    PARAMS.bubbles.forEach(applyBubbleEl);
  }

  // ── 酒瓶：轻摇 ±4° + 波纹斜率轻倾；竖直 = x≈92.5 液面 dy（无独立 bob）──
  function startBottle() {
    var b = PARAMS.bottle;
    var stops = [0, 0.25, 0.5, 0.75, 1];
    progressTrack({ duration: b.period }, function (p) {
      currentBottleRot = keyframes(p, stops, [0, b.angle, 0, -b.angle, 0]);
      applyBottle();
    }, function () {
      currentBottleRot = 0;
      bottle.removeAttribute('transform');
    });
  }

  // ── 气泡 ──────────────────────────────────────────────
  function startBubble(cfg) {
    var stops = [0, 0.3, 0.62, 0.8, 1];
    progressTrack({ duration: cfg.period, delay: cfg.delay }, function (p) {
      bubbleState[cfg.id] = {
        y: keyframes(p, stops, [0, -cfg.rise * 0.45, -cfg.rise, 0, 0]),
        x: keyframes(p, stops, [0, cfg.drift * 0.45, cfg.drift, 0, 0]),
        o: keyframes(p, stops, [1, 0.75, 0, 0, 1]),
        s: keyframes(p, stops, [1, cfg.scalePeak, 0.85, 0.9, 1])
      };
      applyBubbleEl(cfg);
    }, function () {
      bubbleState[cfg.id] = { x: 0, y: 0, s: 1, o: 1 };
      var el = document.getElementById(cfg.id);
      if (el) { el.removeAttribute('transform'); el.removeAttribute('opacity'); }
    });
  }

  // ── 前景流光 #gleam（斜向扫光，保留；峰值略降）────────
  function startGleam(el, g) {
    var sweepEnd = g.sweep / g.period;
    progressTrack({ duration: g.period, delay: g.delay || 0 }, function (p) {
      var x, o;
      if (p < sweepEnd) {
        var s = p / sweepEnd;
        x = g.from + (g.to - g.from) * s;
        var fade = 0.2;
        if (s < fade) o = g.peak * easeInOut(s / fade);
        else if (s > 1 - fade) o = g.peak * easeInOut((1 - s) / fade);
        else o = g.peak;
      } else {
        x = g.to; o = 0;
      }
      el.style.transform = 'translateX(' + fmt(x) + 'px) rotate(' + g.tilt + 'deg)';
      el.style.opacity = fmt(o);
    }, function () {
      el.style.transform = 'rotate(' + g.tilt + 'deg)';
      el.style.opacity = '0';
    });
  }

  // ── 背景横光 #hGleam（参考 .gleam）────────────────────
  // 周期 5.76s + repeatDelay 0.25 → 总循环 6.01s；扫过段用 easeInOut
  function hideHGleam() {
    if (!hGleam) return;
    hGleam.style.transform = 'translateX(-90%) rotate(-12deg)';
    hGleam.style.opacity = '0';
  }

  function startHGleam() {
    if (!hGleam) return;
    var g = PARAMS.hGleam;
    var total = g.period + g.repeatDelay;
    var sweepFrac = g.period / total;
    progressTrack({ duration: total }, function (p) {
      if (p >= sweepFrac) {
        hGleam.style.transform = 'translateX(' + g.to + '%) rotate(' + g.tilt + 'deg)';
        hGleam.style.opacity = '0';
        return;
      }
      var s = p / sweepFrac;
      var tx = g.from + (g.to - g.from) * easeInOut(s);
      var o;
      if (s <= 0.5) o = g.peak * easeInOut(s / 0.5);
      else o = g.peak * (1 - easeInOut((s - 0.5) / 0.5));
      hGleam.style.transform = 'translateX(' + fmt(tx) + '%) rotate(' + g.tilt + 'deg)';
      hGleam.style.opacity = fmt(o);
    }, hideHGleam);
  }

  // ── 波浪：原稿山形 y0(x) + 向左传播的竖直波纹 ───────────
  // y(x,t) = y0(x) + amp * sin(2π * (x/λ + p))，p = t/3.2 ∈ [0,1)
  // 「+ p」使等相位点 x 随 t 减小 → 波峰向左
  function buildMountainWaveD(p) {
    var amp = WAVE_AMPLITUDE;
    var period = WAVE_PERIOD_PX;
    var n = Y0_X.length;
    var parts = [];
    for (var i = 0; i < n; i++) {
      var x = Y0_X[i];
      var y = Y0_Y[i] + amp * Math.sin(Math.PI * 2 * (x / period + p));
      parts.push((i === 0 ? 'M' : 'L') + fmt(x) + ' ' + fmt(y));
    }
    // 右侧下落 → 底边圆角（原稿）→ 左侧回到起点
    parts.push('V' + fmt(BOTTOM_LEFT_Y));
    parts.push('C' + fmt(LIQUID_RIGHT) + ' ' + fmt(103.015) +
               ' ' + fmt(99.4906) + ' ' + fmt(BOTTOM_Y) +
               ' ' + fmt(BOTTOM_RIGHT_X) + ' ' + fmt(BOTTOM_Y));
    parts.push('H' + fmt(BOTTOM_LEFT_X));
    parts.push('C' + fmt(67.7018) + ' ' + fmt(BOTTOM_Y) +
               ' ' + fmt(LIQUID_LEFT) + ' ' + fmt(103.015) +
               ' ' + fmt(LIQUID_LEFT) + ' ' + fmt(BOTTOM_LEFT_Y));
    parts.push('Z');
    return parts.join('');
  }

  function startWave() {
    var w = PARAMS.wave;
    progressTrack({ duration: w.period }, function (p) {
      currentWaveP = p;
      landscape.setAttribute('d', buildMountainWaveD(p));
      landscape.removeAttribute('transform');
      applyFollowers();
    }, function () {
      currentWaveP = 0;
      landscape.setAttribute('d', ORIGINAL_LANDSCAPE_D);
      landscape.removeAttribute('transform');
    });
  }

  // ── 背景流光：参考 .flow 旋转 + 漂移（HTML div CSS transform）──
  function hideBgFlow() {
    if (bgFlowLayer) bgFlowLayer.style.opacity = '0';
    if (bgFlow) bgFlow.style.transform = 'translate(-4%, -3%) rotate(0deg)';
  }

  function startBgFlow() {
    if (!bgFlow || !bgFlowLayer) return;
    var f = PARAMS.bgFlow;
    var stops = [0, 0.5, 1];
    bgFlowLayer.style.opacity = '1';
    progressTrack({ duration: f.period }, function (p) {
      var tx = keyframesLinear(p, stops, f.tx);
      var ty = keyframesLinear(p, stops, f.ty);
      var rot = keyframesLinear(p, stops, f.rot);
      bgFlow.style.transform =
        'translate(' + fmt(tx) + '%, ' + fmt(ty) + '%) rotate(' + fmt(rot) + 'deg)';
    }, hideBgFlow);
  }

  function startAll() {
    if (!M || tracks.length) return;
    startBottle();
    PARAMS.bubbles.forEach(startBubble);
    startWave();
    startGleam(gleam, PARAMS.gleam);
    startHGleam();
    startBgFlow();
    if (!isNaN(seekTime)) seek(seekTime);
    else if (document.hidden) pauseAll();
  }

  function stopAll() {
    tracks.forEach(function (t) {
      t.controls.stop();
      if (t.reset) t.reset();
    });
    tracks = [];
  }

  function pauseAll() { tracks.forEach(function (t) { t.controls.pause(); }); }
  function resumeAll() {
    if (!isNaN(seekTime)) return;
    tracks.forEach(function (t) { t.controls.play(); });
  }
  function seek(sec) {
    tracks.forEach(function (t) { t.controls.pause(); t.controls.time = sec; });
  }

  function applyMotionPreference() {
    if (forceStatic || reducedQuery.matches) {
      stopAll();
      hideBgFlow();
      hideHGleam();
      landscape.setAttribute('d', ORIGINAL_LANDSCAPE_D);
      landscape.removeAttribute('transform');
    } else startAll();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) pauseAll(); else resumeAll();
  });
  if (reducedQuery.addEventListener) reducedQuery.addEventListener('change', applyMotionPreference);

  // 静止默认：背景层隐藏，避免亮斑提亮紫底
  hideBgFlow();
  hideHGleam();
  applyMotionPreference();

  function reset() {
    stopAll();
    landscape.setAttribute('d', ORIGINAL_LANDSCAPE_D);
    landscape.removeAttribute('transform');
    hideBgFlow();
    hideHGleam();
    if (!forceStatic && !reducedQuery.matches) startAll();
  }

  window.SipPlayIconIdle = {
    params: PARAMS,
    originalLandscapeD: ORIGINAL_LANDSCAPE_D,
    waveGeom: {
      liquidWidth: LIQUID_WIDTH,
      scale: WAVE_SCALE,
      periodPx: WAVE_PERIOD_PX,
      amplitude: WAVE_AMPLITUDE,
      mode: 'mountain+sin-left'
    },
    bottleFollowY: bottleFollowY,
    bottleWaveTilt: bottleWaveTilt,
    liquidDy: liquidDy,
    y0At: y0At,
    seek: seek,
    pause: pauseAll,
    resume: resumeAll,
    reset: reset,
    running: function () { return tracks.length > 0; }
  };
})();
