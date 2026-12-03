/* SipPlay mobile input bar
 * Tokens are the single source of truth for motion / interaction values.
 * Geometry comes from the Figma SVG exports (see 验收说明.md).
 * Plus→send morph feel/technique from W2-01; waveform from W2-05.
 */
(function () {
  "use strict";

  const animate = window.Motion && window.Motion.animate;
  if (!animate) {
    throw new Error("Motion.animate is not available (expected assets/motion-11.18.0.js)");
  }

  const TOKENS = {
    holdDelayMs: 160,          // [tunable] tap vs hold
    cancelThresholdPx: 56,     // [tunable] swipe-up cancel
    bottomInsetPx: 34,         // [tunable] gap above the well bottom
    shellExpandMs: 300,        // [tunable] 280–320
    shellCollapseMs: 240,      // [tunable] slightly faster return
    staggerMs: 50,             // [tunable] 40–60
    morphMs: 360,              // [tunable] plus → send; aligned with W2-01 0.36s
    morphEase: [0.22, 1, 0.36, 1], // W2-01 shape: crisp start, soft end
    morphFadeEase: [0.4, 0, 0.2, 1], // W2-01 ink / ready
    morphFadeRatio: 0.7,       // W2-01: ink & ready duration = morphMs * 0.7
    fadeMs: 180,               // [tunable]
    pressMs: 80,               // [tunable]; 0 under reduced motion
    enterShift: 6,             // [tunable] px
    pressWash: 0.22,           // [tunable]
    shellEase: "cubic-bezier(0.22, 0.9, 0.28, 1)",
    shellEaseArray: [0.22, 0.9, 0.28, 1],
    idleHeight: 55,
    expandedHeight: 102,
    idleShellH: 53,
    expandedShellH: 100,
    idleRadius: 26.5,
    expandedRadius: 20,
    idleBlur: 8,
    expandedBlur: 12,
    actionTopIdle: 12,
    actionTopInput: 60,
  };

  const SAMPLE_FILLED =
    "The hand holding the champagne flute freezes\nin midair. The hand holding the champagne flu...";

  // Source-art / W2-05 waveform (44 capsules, pitch 5, width 1.5).
  // Midline stays on the mobile record art (y = 36.5), not the 25-tall v2 stage.
  const WAVE_CX0 = 64.75;
  const WAVE_PITCH = 5;
  const WAVE_WIDTH = 1.5;
  const WAVE_MID = 36.5;
  const WAVE_HEIGHTS = [
    8, 12.80078, 24, 8, 8, 12.80078, 12.80078, 24, 19.19922, 11,
    4, 2, 2, 4, 2, 12.80078, 24, 8, 8, 12.80078,
    12.80078, 25, 19.19922, 11, 11, 4, 2, 2, 8, 12.80078,
    24, 8, 8, 12.80078, 12.80078, 24, 8, 12.80078, 24, 8,
    8, 12.80078, 12.80078, 24,
  ];

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let forceReduced = false;
  const isReduced = () => forceReduced || reducedQuery.matches;

  const bar = document.getElementById("bar");
  const shell = document.getElementById("shell");
  const shellBlur = document.getElementById("shellBlur");
  const clip = document.getElementById("clip");
  const layerIdle = document.getElementById("layerIdle");
  const layerRecord = document.getElementById("layerRecord");
  const layerInput = document.getElementById("layerInput");
  const holdHit = document.getElementById("holdHit");
  const actionBtn = document.getElementById("actionBtn");
  const emojiBtn = document.getElementById("emojiBtn");
  const micBtn = document.getElementById("micBtn");
  const composer = document.getElementById("composer");
  const waveform = document.getElementById("waveform");
  const qa = document.querySelector(".qa");

  const shaft = actionBtn.querySelector(".shaft");
  const arms = actionBtn.querySelector(".arms");
  const stencil = actionBtn.querySelector(".stencil");
  const ink = actionBtn.querySelector(".action-ink");
  const readyRect = actionBtn.querySelector(".action-ready");

  let mode = "idle"; // idle | record | input
  let running = [];
  let holdTimer = 0;
  let holdPointerId = null;
  let holdStartY = 0;
  let holding = false;
  let cancelArmed = false;
  let waveRaf = 0;
  let waveLast = 0;
  let waveTime = 0.3;
  let waveSmoothed = 0.65;
  const waveHeights = WAVE_HEIGHTS.slice();
  const waveBars = [];

  const mix = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => {
    if (a == null) return Math.max(0, Math.min(1, v));
    return Math.max(a, Math.min(b, v));
  };
  const smooth = (p) => {
    p = clamp(p);
    return p * p * (3 - 2 * p);
  };
  const waveRandom = (n, seed) => {
    const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const waveNoise = (t, seed) => {
    const n = Math.floor(t);
    const p = t - n;
    const ease = p * p * (3 - 2 * p);
    return mix(waveRandom(n, seed), waveRandom(n + 1, seed), ease);
  };
  const waveVoices = Array.from({ length: 44 }, (_, i) => ({
    rate: 2.7 + waveRandom(i, 4) * 2.5,
    phase: waveRandom(i, 7) * 17,
    delay: waveRandom(i, 11) * 0.13,
    attack: 30 + waveRandom(i, 19) * 24,
    release: 9 + waveRandom(i, 23) * 10,
  }));

  // W2-01 plus / cannot-send / can-send, driven here as add ↔ ready
  // (empty input keeps the plus, matching the mobile source art).
  const morph = {
    value: "add",
    shape: 0,
    inkOpacity: 1,
    readyAmount: 0,
    controls: [],
    epoch: 0,
  };

  function stopRunning() {
    running.forEach((a) => {
      try { if (a && typeof a.stop === "function") a.stop(); } catch (e) { /* ignore */ }
    });
    running = [];
  }

  function dur(ms) {
    return isReduced() ? 0 : ms / 1000;
  }

  function applyShellInstant(expanded) {
    const h = expanded ? TOKENS.expandedHeight : TOKENS.idleHeight;
    const sh = expanded ? TOKENS.expandedShellH : TOKENS.idleShellH;
    const r = (expanded ? TOKENS.expandedRadius : TOKENS.idleRadius) + "px";
    const blur = (expanded ? TOKENS.expandedBlur : TOKENS.idleBlur) + "px";
    bar.style.height = h + "px";
    shell.style.height = sh + "px";
    shell.style.borderRadius = r;
    clip.style.borderRadius = r;
    shellBlur.style.webkitBackdropFilter = "blur(" + blur + ")";
    shellBlur.style.backdropFilter = "blur(" + blur + ")";
  }

  function readPx(el, prop) {
    const v = parseFloat(getComputedStyle(el)[prop]);
    return Number.isFinite(v) ? v : 0;
  }

  // JS tweens (same Motion number + onUpdate path as W2-01) so height / fade
  // stay interruptible and keep working when a recorder hooks rAF.
  function tween(from, to, durationSec, onUpdate) {
    if (!Number.isFinite(from)) from = to;
    if (durationSec <= 0 || isReduced() || Math.abs(to - from) < 0.0001) {
      onUpdate(to);
      return { finished: Promise.resolve(), stop: function () {} };
    }
    let stopped = false;
    const ctrl = animate(from, to, {
      duration: durationSec,
      ease: TOKENS.shellEaseArray,
      onUpdate: (v) => { if (!stopped) onUpdate(v); },
    });
    return {
      finished: Promise.resolve(ctrl),
      stop: function () { stopped = true; try { ctrl.stop(); } catch (e) { /* ignore */ } },
    };
  }

  function animateShell(expanded) {
    const h = expanded ? TOKENS.expandedHeight : TOKENS.idleHeight;
    const sh = expanded ? TOKENS.expandedShellH : TOKENS.idleShellH;
    const r = expanded ? TOKENS.expandedRadius : TOKENS.idleRadius;
    const blur = (expanded ? TOKENS.expandedBlur : TOKENS.idleBlur) + "px";
    const ms = expanded ? TOKENS.shellExpandMs : TOKENS.shellCollapseMs;
    if (isReduced()) {
      applyShellInstant(expanded);
      return;
    }
    const d = dur(ms);
    const h0 = readPx(bar, "height") || TOKENS.idleHeight;
    const sh0 = readPx(shell, "height") || TOKENS.idleShellH;
    const r0 = readPx(shell, "borderRadius") || TOKENS.idleRadius;
    running.push(
      tween(h0, h, d, (v) => { bar.style.height = v + "px"; }),
      tween(sh0, sh, d, (v) => { shell.style.height = v + "px"; }),
      tween(r0, r, d, (v) => {
        const px = v + "px";
        shell.style.borderRadius = px;
        clip.style.borderRadius = px;
      })
    );
    shellBlur.style.webkitBackdropFilter = "blur(" + blur + ")";
    shellBlur.style.backdropFilter = "blur(" + blur + ")";
  }

  function setLayer(el, visible, delayMs, fromShift, immediate) {
    const shift = fromShift == null ? TOKENS.enterShift : fromShift;
    if (immediate || isReduced()) {
      el.style.opacity = visible ? "1" : "0";
      el.style.transform = "none";
      return;
    }
    const op0 = parseFloat(getComputedStyle(el).opacity);
    const startOp = Number.isFinite(op0) ? op0 : (visible ? 0 : 1);
    const endOp = visible ? 1 : 0;
    const startY = visible ? shift : 0;
    const endY = visible ? 0 : Math.round(shift * 0.4);
    const delay = visible ? delayMs : 0;
    const runFade = () => {
      el.style.transform = "translateY(" + startY + "px)";
      running.push(
        tween(startOp, endOp, dur(TOKENS.fadeMs), (p) => {
          const t = (endOp === startOp) ? 1 : (p - startOp) / (endOp - startOp);
          el.style.opacity = String(p);
          el.style.transform = "translateY(" + (startY + (endY - startY) * t) + "px)";
        })
      );
    };
    if (delay > 0 && !isReduced()) {
      const timer = setTimeout(runFade, delay);
      running.push({ finished: Promise.resolve(), stop: function () { clearTimeout(timer); } });
    } else {
      runFade();
    }
  }

  function renderMorph() {
    const p = clamp(morph.shape);
    const fold = smooth((p - 0.1) / 0.9);
    const x = mix(15, 14.999, fold);
    const junction = mix(15, 9.02832, fold);
    const width = mix(1.3, 1.5, fold);
    // Retract the upper arm before folding, so no vertical prong crosses the apex.
    const upper = 5.625 * (1 - smooth(p / 0.3));
    const start = junction - upper + width * 0.45 * fold;
    shaft.setAttribute("d", "M" + x + " " + start + "L" + x + " " + mix(20.625, 21.0283, fold));
    arms.setAttribute(
      "d",
      "M" + mix(9.375, 8.99902, fold) + " " + mix(15, 14.0283, fold) +
      "L" + x + " " + junction +
      "L" + mix(20.625, 20.999, fold) + " " + mix(15, 14.0283, fold)
    );
    stencil.setAttribute("stroke-width", String(width));
    ink.setAttribute("opacity", String(clamp(morph.inkOpacity)));
    const ready = clamp(morph.readyAmount);
    readyRect.setAttribute("opacity", String(ready));
    actionBtn.style.setProperty("--action-ready", String(ready));
  }

  function stopMorph() {
    morph.epoch += 1;
    morph.controls.forEach((c) => {
      try { if (c && typeof c.stop === "function") c.stop(); } catch (e) { /* ignore */ }
    });
    morph.controls = [];
  }

  function morphTarget(value) {
    return {
      shape: value === "add" ? 0 : 1,
      inkOpacity: value === "disabled" ? 0.2 : 1,
      readyAmount: value === "ready" ? 1 : 0,
    };
  }

  function setMorphValue(value, instant) {
    const next = value === "disabled" || value === "ready" ? value : "add";
    const target = morphTarget(next);
    const already =
      morph.value === next &&
      Math.abs(morph.shape - target.shape) < 0.00001 &&
      Math.abs(morph.inkOpacity - target.inkOpacity) < 0.00001 &&
      Math.abs(morph.readyAmount - target.readyAmount) < 0.00001;
    if (already && (instant || isReduced() || morph.controls.length === 0)) {
      morph.value = next;
      Object.assign(morph, target);
      renderMorph();
      return;
    }
    stopMorph();
    morph.value = next;
    if (instant || isReduced()) {
      Object.assign(morph, target);
      renderMorph();
      return;
    }
    const run = morph.epoch;
    const d = TOKENS.morphMs / 1000;
    ["shape", "inkOpacity", "readyAmount"].forEach((key) => {
      if (Math.abs(morph[key] - target[key]) < 0.00001) return;
      morph.controls.push(
        animate(morph[key], target[key], {
          duration: key === "shape" ? d : d * TOKENS.morphFadeRatio,
          delay: key === "inkOpacity" && next === "disabled" ? d * 0.15 : 0,
          ease: key === "shape" ? TOKENS.morphEase : TOKENS.morphFadeEase,
          onUpdate: (valueNow) => {
            if (run !== morph.epoch) return;
            morph[key] = valueNow;
            renderMorph();
          },
        })
      );
    });
    if (!morph.controls.length) {
      Object.assign(morph, target);
      renderMorph();
      return;
    }
    Promise.all(morph.controls.map((c) => Promise.resolve(c))).then(() => {
      if (run !== morph.epoch) return;
      Object.assign(morph, target);
      renderMorph();
      morph.controls = [];
    });
  }

  function setAction(kind, { immediate } = {}) {
    // kind: "idle" | "input" | "hidden"
    const show = kind !== "hidden";
    const top = kind === "input" ? TOKENS.actionTopInput : TOKENS.actionTopIdle;
    const isSend = kind === "input" && composer.value.trim().length > 0;
    actionBtn.classList.toggle("is-send", isSend);
    actionBtn.classList.toggle("is-action-hidden", !show);
    actionBtn.setAttribute("aria-label", isSend ? "Send" : "Add");
    setMorphValue(isSend ? "ready" : "add", immediate || isReduced());
    const ms = immediate || isReduced() ? 0 : TOKENS.shellExpandMs;
    const delay = kind === "input" && !immediate && !isReduced() ? TOKENS.staggerMs / 1000 : 0;
    if (immediate || isReduced()) {
      actionBtn.style.transition = "none";
      actionBtn.style.top = top + "px";
      actionBtn.style.opacity = show ? "1" : "0";
      void actionBtn.offsetWidth;
      return;
    }
    actionBtn.style.transition = "none";
    const top0 = readPx(actionBtn, "top");
    const op0 = parseFloat(getComputedStyle(actionBtn).opacity);
    const startOp = Number.isFinite(op0) ? op0 : 1;
    const endOp = show ? 1 : 0;
    const start = () => {
      running.push(
        tween(top0, top, dur(ms), (v) => { actionBtn.style.top = v + "px"; }),
        tween(startOp, endOp, dur(TOKENS.fadeMs), (v) => { actionBtn.style.opacity = String(v); })
      );
    };
    if (delay > 0) {
      const timer = setTimeout(start, delay * 1000);
      running.push({ finished: Promise.resolve(), stop: function () { clearTimeout(timer); } });
    } else {
      start();
    }
  }

  function syncFilledClass() {
    const filled = mode === "input" && composer.value.trim().length > 0;
    bar.classList.toggle("is-filled", filled);
    if (mode === "input") {
      actionBtn.classList.toggle("is-send", filled);
      actionBtn.setAttribute("aria-label", filled ? "Send" : "Add");
      setMorphValue(filled ? "ready" : "add", isReduced());
    } else if (mode !== "record") {
      actionBtn.classList.remove("is-send");
      setMorphValue("add", isReduced());
    }
  }

  function paintWave() {
    for (let i = 0; i < waveBars.length; i++) {
      const h = waveHeights[i];
      waveBars[i].setAttribute("y", String(WAVE_MID - h / 2));
      waveBars[i].setAttribute("height", String(h));
    }
  }

  function renderWaveStatic() {
    for (let i = 0; i < 44; i++) waveHeights[i] = WAVE_HEIGHTS[i];
    paintWave();
  }

  // W2-05 demo envelope: speech-like beats over a 6.9s cycle.
  function demoLevel(t) {
    t = ((t % 6.9) + 6.9) % 6.9;
    const beat = (center, width, gain) => gain * Math.exp(-(((t - center) / width) ** 2));
    return clamp(
      beat(0.28, 0.14, 0.9) + beat(0.64, 0.19, 0.75) + beat(1.02, 0.13, 1) +
      beat(1.37, 0.22, 0.72) + beat(1.86, 0.12, 0.94) + beat(2.13, 0.18, 0.82) +
      beat(2.61, 0.17, 0.95) + beat(3.18, 0.18, 0.77) + beat(3.51, 0.12, 1) +
      beat(3.94, 0.21, 0.82) + beat(4.23, 0.14, 0.66) + beat(4.82, 0.19, 0.96) +
      beat(5.16, 0.12, 0.78) + beat(5.43, 0.15, 0.92) + beat(6.19, 0.22, 0.87),
      0,
      1
    );
  }

  function stopWave(reset) {
    if (waveRaf) cancelAnimationFrame(waveRaf);
    waveRaf = 0;
    waveLast = 0;
    if (reset) renderWaveStatic();
  }

  function startWave() {
    stopWave(false);
    if (isReduced()) {
      renderWaveStatic();
      return;
    }
    waveTime = 0.3;
    waveSmoothed = 0.65;
    for (let i = 0; i < 44; i++) {
      waveHeights[i] = 2 + (WAVE_HEIGHTS[i] - 2) * waveSmoothed;
    }
    paintWave();
    const tick = (now) => {
      waveRaf = 0;
      const dt = waveLast ? Math.min((now - waveLast) / 1000, 0.05) : 0;
      waveLast = now;
      waveTime += dt;
      const level = demoLevel(waveTime);
      const response = level > waveSmoothed ? 28 : 12;
      waveSmoothed += (level - waveSmoothed) * (1 - Math.exp(-dt * response));
      for (let i = 0; i < 44; i++) {
        const voice = waveVoices[i];
        const region = i / 5;
        const band = Math.floor(region);
        const broad = mix(
          waveNoise(waveTime * 2.35, band + 41),
          waveNoise(waveTime * 2.35, band + 42),
          region - band
        );
        const grain = waveNoise(waveTime * voice.rate + voice.phase, i + 101);
        const accent = waveNoise(waveTime * 6.3 + voice.phase, i + 203);
        const local = 0.04 + 0.35 * broad ** 1.5 + 0.72 * grain ** 2.2 + 0.2 * accent * grain;
        const contour = 0.19 * (WAVE_HEIGHTS[i] - 2) / 23 + 0.81 * local;
        const presence = 0.35 + 0.65 * waveNoise(waveTime * 0.93 + voice.phase, i + 307);
        const delayed = demoLevel(waveTime - voice.delay);
        const strength = 0.36 * waveSmoothed + 0.64 * delayed;
        const target = clamp(2 + 23 * strength * contour ** 1.7 * presence * 2.8, 2, 25);
        const rate = target > waveHeights[i] ? voice.attack : voice.release;
        waveHeights[i] += (target - waveHeights[i]) * (1 - Math.exp(-dt * rate));
      }
      paintWave();
      waveRaf = requestAnimationFrame(tick);
    };
    waveRaf = requestAnimationFrame(tick);
  }

  function buildWaveform() {
    waveform.setAttribute("viewBox", "0 0 343 102");
    const ns = "http://www.w3.org/2000/svg";
    WAVE_HEIGHTS.forEach((h, i) => {
      const rect = document.createElementNS(ns, "rect");
      const cx = WAVE_CX0 + i * WAVE_PITCH;
      rect.setAttribute("x", String(cx - WAVE_WIDTH / 2));
      rect.setAttribute("y", String(WAVE_MID - h / 2));
      rect.setAttribute("width", String(WAVE_WIDTH));
      rect.setAttribute("height", String(h));
      rect.setAttribute("rx", "0.75");
      rect.setAttribute("fill", "#fff");
      waveform.appendChild(rect);
      waveBars.push(rect);
      waveHeights[i] = h;
    });
  }

  function setCancelArmed(on) {
    cancelArmed = !!on;
    bar.classList.toggle("is-cancel-armed", cancelArmed);
  }

  function updateQa() {
    if (!qa) return;
    qa.querySelectorAll("[data-qa]").forEach((btn) => {
      const id = btn.getAttribute("data-qa");
      let on = false;
      if (id === "idle") on = mode === "idle";
      else if (id === "record") on = mode === "record";
      else if (id === "empty") on = mode === "input" && !composer.value.trim();
      else if (id === "filled") on = mode === "input" && !!composer.value.trim();
      else if (id === "reduced") on = forceReduced;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function go(next, { immediate, text, focus } = {}) {
    const prev = mode;
    if (next !== "record") {
      holding = false;
      holdPointerId = null;
      setCancelArmed(false);
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
      stopWave(true);
    }

    if (typeof text === "string") {
      composer.value = text;
    }
    if (next !== "input") {
      composer.blur();
    }

    stopRunning();
    mode = next;
    bar.dataset.state = next === "input"
      ? (composer.value.trim() ? "filled" : "empty")
      : next;
    bar.classList.toggle("is-idle", next === "idle");
    bar.classList.toggle("is-record", next === "record");
    bar.classList.toggle("is-input", next === "input");
    syncFilledClass();

    const expanded = next !== "idle";
    if (immediate || isReduced()) applyShellInstant(expanded);
    else animateShell(expanded);

    const delay = immediate || isReduced() ? 0 : TOKENS.staggerMs;

    if (next === "idle") {
      setLayer(layerIdle, true, prev === "idle" ? 0 : delay, prev === "idle" ? 0 : -TOKENS.enterShift, immediate);
      setLayer(layerRecord, false, 0, 0, immediate);
      setLayer(layerInput, false, 0, 0, immediate);
      setAction("idle", { immediate: immediate || prev === "idle" });
    } else if (next === "record") {
      setLayer(layerIdle, false, 0, 0, immediate);
      setLayer(layerRecord, true, delay, TOKENS.enterShift, immediate);
      setLayer(layerInput, false, 0, 0, immediate);
      setAction("hidden", { immediate: immediate });
      startWave();
    } else {
      setLayer(layerIdle, false, 0, 0, immediate);
      setLayer(layerRecord, false, 0, 0, immediate);
      setLayer(layerInput, true, delay, TOKENS.enterShift, immediate);
      setAction("input", { immediate: immediate || prev === "input" });
      if (focus !== false && !immediate) {
        // Keep keyboard-open affordance after send / entering input.
        requestAnimationFrame(() => composer.focus());
      }
    }

    updateQa();
    const finished = running
      .map((a) => a && a.finished)
      .filter(Boolean);
    return Promise.all(finished).then(() => window.__mobileInput && window.__mobileInput.getState());
  }

  function sendVoice() {
    // Release in place = treat as send, return to idle. No extra toast / screen.
    go("idle");
  }

  function cancelVoice() {
    go("idle");
  }

  function onHoldDown(event) {
    if (mode !== "idle") return;
    if (event.button != null && event.button !== 0) return;
    event.preventDefault();
    holdStartY = event.clientY;
    holdPointerId = event.pointerId;
    cancelArmed = false;
    holding = false;
    try { holdHit.setPointerCapture(event.pointerId); } catch (e) { /* ignore */ }
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      holdTimer = 0;
      holding = true;
      go("record");
    }, TOKENS.holdDelayMs);
  }

  function onHoldMove(event) {
    if (holdPointerId == null || event.pointerId !== holdPointerId) return;
    const up = holdStartY - event.clientY;
    if (holding) setCancelArmed(up >= TOKENS.cancelThresholdPx);
  }

  function onHoldUp(event) {
    if (holdPointerId == null || (event.pointerId != null && event.pointerId !== holdPointerId)) return;
    const armed = cancelArmed;
    const wasHolding = holding;
    const hadTimer = !!holdTimer;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
    holding = false;
    holdPointerId = null;
    setCancelArmed(false);
    try { holdHit.releasePointerCapture(event.pointerId); } catch (e) { /* ignore */ }

    if (wasHolding) {
      if (armed) cancelVoice();
      else sendVoice();
      return;
    }
    if (hadTimer) {
      // Released before the hold delay: short tap → empty input.
      go("input", { text: composer.value, focus: true });
    }
  }

  function onHoldCancel(event) {
    if (holdPointerId == null || (event.pointerId != null && event.pointerId !== holdPointerId)) return;
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
    const wasHolding = holding;
    holding = false;
    holdPointerId = null;
    setCancelArmed(false);
    if (wasHolding) cancelVoice();
  }

  function bindPress(el) {
    const down = () => el.classList.add("is-pressed");
    const up = () => el.classList.remove("is-pressed");
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("blur", up);
  }

  holdHit.addEventListener("pointerdown", onHoldDown);
  holdHit.addEventListener("pointermove", onHoldMove);
  holdHit.addEventListener("pointerup", onHoldUp);
  holdHit.addEventListener("pointercancel", onHoldCancel);

  // If the pointer leaves the hit after capture, pointermove/up still fire on holdHit.
  window.addEventListener("pointerup", (e) => {
    if (holdPointerId != null) onHoldUp(e);
  });

  composer.addEventListener("input", () => {
    if (mode !== "input") go("input", { immediate: true, focus: false });
    syncFilledClass();
    updateQa();
  });

  actionBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (mode === "input" && composer.value.trim()) {
      composer.value = "";
      syncFilledClass();
      go("input", { focus: true });
    }
    // plus / idle plus: press feedback only (handled by bindPress)
  });

  micBtn.addEventListener("click", (e) => {
    e.preventDefault();
    go("idle");
  });

  bindPress(actionBtn);
  bindPress(emojiBtn);
  bindPress(micBtn);
  bindPress(document.getElementById("chipJaylo"));
  bindPress(document.getElementById("chipMojito"));

  qa.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qa]");
    if (!btn) return;
    const id = btn.getAttribute("data-qa");
    if (id === "reduced") {
      forceReduced = !forceReduced;
      document.documentElement.classList.toggle("force-reduced", forceReduced);
      // Snap current state to the reduced rule (waveform static if recording).
      if (mode === "record") {
        if (forceReduced || reducedQuery.matches) stopWave(true);
        else startWave();
      }
      if (mode === "input") setMorphValue(composer.value.trim() ? "ready" : "add", true);
      else if (mode === "idle") setMorphValue("add", true);
      updateQa();
      return;
    }
    if (id === "idle") go("idle");
    else if (id === "record") go("record");
    else if (id === "empty") go("input", { text: "", focus: true });
    else if (id === "filled") go("input", { text: SAMPLE_FILLED, focus: false });
  });

  reducedQuery.addEventListener("change", () => {
    if (mode === "record") {
      if (isReduced()) stopWave(true);
      else startWave();
    }
    if (isReduced()) {
      if (mode === "input") setMorphValue(composer.value.trim() ? "ready" : "add", true);
      else setMorphValue("add", true);
    }
  });

  buildWaveform();
  applyShellInstant(false);
  setAction("idle", { immediate: true });
  layerIdle.style.opacity = "1";
  layerRecord.style.opacity = "0";
  layerInput.style.opacity = "0";

  window.__mobileInput = {
    tokens: TOKENS,
    sampleFilled: SAMPLE_FILLED,
    getState() {
      return {
        mode,
        state: bar.dataset.state,
        text: composer.value,
        filled: composer.value.trim().length > 0,
        recording: mode === "record",
        holding,
        cancelArmed,
        reduced: isReduced(),
        forceReduced,
        barHeight: bar.getBoundingClientRect().height,
        morph: morph.value,
        morphShape: morph.shape,
        morphReady: morph.readyAmount,
      };
    },
    go,
    setForceReduced(on) {
      forceReduced = !!on;
      document.documentElement.classList.toggle("force-reduced", forceReduced);
      if (mode === "record") {
        if (isReduced()) stopWave(true);
        else startWave();
      }
      if (mode === "input") setMorphValue(composer.value.trim() ? "ready" : "add", true);
      else setMorphValue("add", true);
      updateQa();
    },
    elements: { bar, shell, clip, holdHit, actionBtn, emojiBtn, micBtn, composer, waveform, layerIdle, layerRecord, layerInput },
  };

  updateQa();
})();
