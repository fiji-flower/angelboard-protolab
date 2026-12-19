// The Coastal Symphony: six original recorded stems (Surf, Arcade, Harps,
// Rail & latch, Overtones, Glass) arranged on one shared twelve-second phrase
// clock and mixed by Fiji's position along the coastal walk. Each passage
// loops the real stem material for its twelve-second score section. The glass
// phrase (A, E, higher A at 62.00 / 62.45 / 63.35 in the 72-second score) plays
// once per approach on the shared clock and rings out on a persistent tail bus
// when Fiji walks away.
window.TuesdayCoastal = (() => {
  "use strict";
  const BAR = 12, LOOP = 72, SOFT = 3;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // Route from the arcade door to Coonglove & Glass, in world X/Z metres.
  const ROUTE = [[2.83, -4], [0, 8.5], [0, 13.71], [26, 13.71], [49.44, 13.71], [49.44, 23.21], [53.38, 23.21], [58, 19.21], [59, 19.21]];
  const CUM = [0];
  for (let i = 1; i < ROUTE.length; i++) CUM.push(CUM[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const BOUNDS = [11, 29, 46, 76, 82];
  function project(x, z) {
    let best = { s: 0, dist: Infinity };
    for (let i = 1; i < ROUTE.length; i++) {
      const [ax, az] = ROUTE[i - 1], [bx, bz] = ROUTE[i], dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz || 1;
      const t = clamp(((x - ax) * dx + (z - az) * dz) / len2, 0, 1), px = ax + dx * t, pz = az + dz * t, dist = Math.hypot(x - px, z - pz);
      if (dist < best.dist) best = { s: CUM[i - 1] + Math.sqrt(len2) * t, dist };
    }
    return best;
  }
  // Position-driven target weights for the six passages (pure; used by tests).
  function zonesFor(state) {
    const w = [0, 0, 0, 0, 0, 0];
    if (!state) return w;
    if (state.room === "coonglove") { w[5] = 1; return w; }
    // The Freeride Pier is a coastal practice court: Offshore Voices and
    // Behind the Headland keep the recorded symphony and surf playing there.
    if (state.room === "freeride") { w[3] = .7; w[4] = .3; return w; }
    if (state.room !== "quay") return w;
    const { s, dist } = project(state.x ?? 0, state.z ?? 7.55);
    // The whole walkable quay, the eastern pier and its wide ride strip keep
    // the symphony. Only points far outside the coast route fade to silence.
    const fade = 1 - ss(28, 40, dist);
    const steps = BOUNDS.map(c => ss(c - SOFT, c + SOFT, s));
    w[0] = 1 - steps[0];
    for (let i = 1; i < 5; i++) w[i] = steps[i - 1] - steps[i];
    w[5] = steps[4];
    return w.map(v => Math.max(0, v) * fade);
  }
  // Canonical 72-second score event times (seconds) from The Coastal Symphony.md.
  const SCORE = {
    arcadeDoor: [0, 12], openQuay: [12, 24], silverFrames: [24, 36],
    offshoreVoices: [36, 48], behindHeadland: [48, 60], coongloveGlass: [60, 72],
    taps: [18.00, 18.45, 19.35],
    railTones: [25.50, 26.80, 28.30],
    latch: [39.90, 40.35, 41.25],
    glass: [62.00, 62.45, 63.35]
  };
  // Bar-offset marks tracked for debug and tests (the sounds themselves come
  // from the recorded Rail & latch stem inside each passage loop).
  const MARKS = [
    ...[6.00, 6.45, 7.35].map(off => ({ section: 1, off, key: "tap" })),
    ...[1.50, 2.80, 4.30].map(off => ({ section: 2, off, key: "rail" })),
    ...[7.40, 7.85].map(off => ({ section: 2, off, key: "latch" })),
    ...[3.90, 4.35, 5.25].map(off => ({ section: 3, off, key: "latch" }))
  ].map(m => ({ ...m, last: -Infinity }));

  // The audio files in assets/coastal/ are the six supplied stems mixed into
  // six twelve-second passage loops (music and surf separately) plus the
  // one-shot glass phrase. Levels are placed beside character speech.
  const ASSETS = [
    "passage-0-music.wav", "passage-1-music.wav", "passage-2-music.wav",
    "passage-3-music.wav", "passage-4-music.wav", "passage-5-music.wav",
    "passage-0-surf.wav", "passage-1-surf.wav", "passage-2-surf.wav",
    "passage-3-surf.wav", "passage-4-surf.wav", "passage-5-surf.wav",
    "glass-phrase.wav", "rail-continue.wav", "arcade-loop.wav", "latch-cue.wav"
  ];
  const ASSET_ROOT = "assets/coastal/";
  const MUSIC_GAIN = 5.7, ENV_GAIN = 3.2;

  let ctx = null, out = null, musicOut = null, envOut = null, tailMusic = null, indoor = null, railLayer = null, arcadeLayer = null, surfRoom = null;
  let musicLayers = [], surfLayers = [], railGoal = 0;
  let active = false, timer = 0, origin = 0, lastHorizon = 0, lastWeight = 0, lastTick = 0;
  let listener = { room: "quay", x: .18, z: 7.55 };
  let weights = [0, 0, 0, 0, 0, 0], targets = [0, 0, 0, 0, 0, 0], glassArmed = true, glassPending = false, glassBase = 0, lastGlassAt = -1, lastRoom = "quay";
  const counts = { tap: 0, rail: 0, latch: 0, glass: 0, glassPhrase: 0 };
  let ready = false, loading = false, loadError = "";
  let musicBuf = [], surfBuf = [], glassBuf = null, railBuf = null, arcadeBuf = null, latchBuf = null;
  let loopNodes = [], loopsRunning = false, glassVoice = null;

  function at(when) { return Math.max(when, ctx.currentTime + .006); }
  function cleanup(...nodes) { for (const n of nodes) { try { n?.disconnect?.(); } catch {} } }

  // ---------- indoor environment bed (zone 5 only) ----------
  function waterfallBed(sec) {
    const sr = ctx.sampleRate, n = Math.floor(sr * sec), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let mid = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, white = Math.random() * 2 - 1;
      mid = .86 * mid + .14 * white;
      const pulse = 1 + .09 * Math.sin(2 * Math.PI * t / 3.1);
      d[i] = pulse * (mid * 1.15 + (white - mid) * .22);
    }
    return buf;
  }
  function buildIndoorBeds() {
    // Low waterfall, aquarium pump and a hint of greenhouse air under the glass.
    const src = ctx.createBufferSource(), g = ctx.createGain(), flt = ctx.createBiquadFilter();
    src.buffer = waterfallBed(7.4); src.loop = true; flt.type = "lowpass"; flt.frequency.value = 2400; flt.Q.value = .5;
    src.connect(flt); flt.connect(g); g.gain.value = .35; g.connect(indoor); src.start();
    const pumpGain = ctx.createGain(), lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
    pumpGain.gain.value = 1; pumpGain.connect(indoor);
    lfo.type = "sine"; lfo.frequency.value = .21; lfoGain.gain.value = .10; lfo.connect(lfoGain); lfoGain.connect(pumpGain.gain); lfo.start();
    for (const [freq, type, level] of [[58, "sine", .028], [116, "triangle", .009], [174, "sine", .0034]]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = freq; og.gain.value = level; o.connect(og); og.connect(pumpGain); o.start();
    }
  }

  // ---------- stem loading and passage loops ----------
  function decodeBuffer(data) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const ok = b => { if (!settled) { settled = true; resolve(b); } };
      const bad = e => { if (!settled) { settled = true; reject(e); } };
      try {
        const p = ctx.decodeAudioData(data, ok, bad);
        if (p && p.then) p.then(ok, bad);
      } catch (e) { bad(e); }
    });
  }
  async function loadBuffer(name) {
    if (typeof fetch !== "function") throw new Error("Audio loading is unavailable");
    const res = await fetch(ASSET_ROOT + name);
    if (!res.ok) throw new Error(name + " returned " + res.status);
    return decodeBuffer(await res.arrayBuffer());
  }
  async function loadStems() {
    if (loading || ready) return;
    loading = true; loadError = "";
    try {
      const buffers = await Promise.all(ASSETS.map(loadBuffer));
      musicBuf = buffers.slice(0, 6); surfBuf = buffers.slice(6, 12); glassBuf = buffers[12]; railBuf = buffers[13]; arcadeBuf = buffers[14]; latchBuf = buffers[15];
      ready = true; loading = false;
      if (active && ctx.state === "running") ensureLoops();
    } catch (error) {
      loading = false;
      loadError = error && error.message ? error.message : String(error);
      try { console.warn("Coastal Symphony stems unavailable:", loadError); } catch {}
    }
  }
  function ensureLoops() {
    if (!ready || loopsRunning || !ctx) return;
    const lead = .06, now = ctx.currentTime, startAt = now + lead;
    const offset = (((startAt - origin) % BAR) + BAR) % BAR;
    const startOne = (buf, dest) => {
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true; src.loopStart = 0; src.loopEnd = BAR;
      src.connect(dest);
      src.start(startAt, offset);
      src.onended = () => { try { src.disconnect(); } catch {} };
      loopNodes.push(src);
    };
    for (let i = 0; i < 6; i++) { startOne(musicBuf[i], musicLayers[i]); startOne(surfBuf[i], surfLayers[i]); }
    startOne(railBuf, railLayer);
    if (arcadeBuf) {
      const src = ctx.createBufferSource(), dur = arcadeBuf.duration || 18;
      src.buffer = arcadeBuf; src.loop = true; src.loopStart = 0; src.loopEnd = dur;
      src.connect(arcadeLayer);
      src.start(startAt, (((startAt - origin) % dur) + dur) % dur);
      src.onended = () => { try { src.disconnect(); } catch {} };
      loopNodes.push(src);
    }
    loopsRunning = true;
  }
  function stopLoops(when) {
    if (!ctx) return;
    const t = when ?? (ctx.currentTime + .04);
    for (const src of loopNodes) { try { src.stop(t); } catch {} }
    loopNodes = []; loopsRunning = false;
  }
  function stopGlass(fade = .12) {
    if (!glassVoice || !ctx) return;
    const voice = glassVoice; glassVoice = null;
    try {
      const t = ctx.currentTime;
      voice.gain.gain.cancelScheduledValues(t);
      voice.gain.gain.setTargetAtTime(0, t, .04);
      voice.src.stop(t + fade);
    } catch {}
  }

  // Recorded latch motif (39.90 / 40.35 / 41.25 s of the score) for the rhythm
  // game's pauses. The caller supplies the destination bus and start time.
  function playLatchCue(when, destination, gain = 1) {
    if (!ctx || !latchBuf || !destination) return null;
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = latchBuf; g.gain.value = clamp(gain, 0, 2);
    src.connect(g); g.connect(destination);
    src.start(Math.max(when, ctx.currentTime + .005), 0);
    src.onended = () => { cleanup(src, g); };
    return { src, gain: g };
  }

  // ---------- glass phrase ----------
  // Bar-grid slot for a score offset (62.00 / 62.45 / 63.35 fall at bar offsets
  // 2.00 / 2.45 / 3.35 in the shared phrase clock).
  function nextSlot(off, now) {
    const k = Math.floor((now - origin - off) / BAR) + 1;
    return origin + BAR * k + off;
  }
  // The glass melody is aligned to the shared phrase clock and debounced for a
  // whole approach/entry episode. A, E and the higher A sound at bar offsets
  // 2.00, 2.45 and 3.35 (62.00, 62.45, 63.35 in the 72-second score).
  function fireGlass(when) {
    lastGlassAt = when;
    counts.glass += 3; counts.glassPhrase++;
    if (!glassBuf) return;
    if (glassVoice) stopGlass(.35);
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = glassBuf; g.gain.value = 1;
    src.connect(g); g.connect(tailMusic);
    src.start(at(when), 0);
    glassVoice = { src, gain: g };
    src.onended = () => { cleanup(g); if (glassVoice && glassVoice.src === src) glassVoice = null; };
  }

  // ---------- transport ----------
  function updateWeights(force) {
    if (!ctx) return;
    const now = ctx.currentTime;
    if (!force && now - lastWeight < .09) return;
    const dt = clamp(now - (lastWeight || now), .001, .5);
    lastWeight = now;
    const target = zonesFor(listener), room = listener.room;
    targets = target;
    const coastRoom = room === "quay" || room === "coonglove" || room === "freeride";
    const insideShop = room === "coonglove";
    // More muffled ocean inside Coonglove & Glass.
    surfRoom.frequency.setTargetAtTime(insideShop ? 420 : 2400, now, .18);
    for (let i = 0; i < 6; i++) {
      const goal = target[i], cur = weights[i];
      const tau = goal > cur ? .55 : (coastRoom ? 1.4 : .35);
      weights[i] += (goal - weights[i]) * (1 - Math.exp(-dt / tau));
      if (Math.abs(goal - weights[i]) < .0005) weights[i] = goal;
      musicLayers[i].gain.setTargetAtTime(weights[i], now, .04);
      surfLayers[i].gain.setTargetAtTime(weights[i] * (insideShop ? .7 : 1), now, .06);
    }
    indoor.gain.setTargetAtTime(weights[5], now, .06);
    // The recorded Arcade stem loops inside the arcade room.
    arcadeLayer.gain.setTargetAtTime(room === "shop" ? 1 : 0, now, .12);
    // The real Rail & latch motif carries through Behind the Headland and the
    // glasshouse approach, so it keeps playing while Fiji talks to the Jelly
    // Ghost. The same 36-48 s stem slice keeps the shared bar-clock timing as
    // Offshore Voices; it releases inside Coonglove & Glass.
    railGoal = listener.room === "coonglove" ? 0 : clamp(weights[4] + weights[5], 0, 1);
    railLayer.gain.setTargetAtTime(railGoal, now, .04);
    if (!glassArmed && !glassPending && weights[5] < .06 && target[5] < .06) glassArmed = true;
    if (glassArmed && !glassPending && active && ctx.state === "running" && !document.hidden && weights[5] >= .36) {
      glassArmed = false;
      glassPending = true;
      glassBase = nextSlot(2.00, now);
    }
  }
  function tick() {
    if (!ctx) return;
    const now = ctx.currentTime;
    const canPlay = active && ctx.state === "running" && !document.hidden;
    if (!canPlay) {
      if (loopsRunning) stopLoops();
      lastTick = now; lastHorizon = now; lastWeight = now;
      return;
    }
    if (ready && !loopsRunning) ensureLoops();
    if (now - lastTick > .11) { lastTick = now; updateWeights(false); }
    const horizon = now + .42;
    if (lastHorizon < now - .5 || lastHorizon > now + .6) lastHorizon = now;
    if (ready && loopsRunning) {
      for (const m of MARKS) {
        if (weights[m.section] < .14) continue;
        const occ = origin + BAR * Math.floor((now + .001 - origin - m.off) / BAR) + m.off;
        if (occ > now - .07 && occ <= horizon && occ > m.last) { counts[m.key]++; m.last = occ; }
      }
    }
    if (glassPending) {
      // Leaving the shop approach before the clock slot cancels the pending phrase
      // and re-arms it for the next approach episode.
      if (targets[5] < .08) { glassPending = false; glassArmed = true; }
      else {
        if (glassBase < now - .07) glassBase = nextSlot(2.00, now);
        if (glassBase <= horizon) { fireGlass(Math.max(glassBase, now + .006)); glassPending = false; }
      }
    }
    lastHorizon = horizon;
  }
  function presence() {
    if (!ready) return 0;
    if (listener.room === "shop") return 1;
    return clamp(weights[0] + weights[1] + weights[2] + weights[3] + weights[4] * .85 + weights[5] * .6, 0, 1);
  }

  // ---------- public API ----------
  function attach(context, destination) {
    if (ctx) return api;
    ctx = context; out = destination;
    origin = ctx.currentTime; lastHorizon = origin; lastTick = origin; lastWeight = origin;
    musicOut = ctx.createGain(); musicOut.gain.value = 0; musicOut.connect(out);
    envOut = ctx.createGain(); envOut.gain.value = 0; envOut.connect(out);
    tailMusic = ctx.createGain(); tailMusic.gain.value = 1; tailMusic.connect(musicOut);
    surfRoom = ctx.createBiquadFilter(); surfRoom.type = "lowpass"; surfRoom.frequency.value = 2400; surfRoom.Q.value = .5; surfRoom.connect(envOut);
    for (let i = 0; i < 6; i++) {
      musicLayers[i] = ctx.createGain(); musicLayers[i].gain.value = 0; musicLayers[i].connect(musicOut);
      surfLayers[i] = ctx.createGain(); surfLayers[i].gain.value = 0; surfLayers[i].connect(surfRoom);
    }
    railLayer = ctx.createGain(); railLayer.gain.value = 0; railLayer.connect(musicOut);
    arcadeLayer = ctx.createGain(); arcadeLayer.gain.value = 0; arcadeLayer.connect(musicOut);
    indoor = ctx.createGain(); indoor.gain.value = 0; indoor.connect(envOut);
    buildIndoorBeds();
    loadStems();
    timer = setInterval(tick, 110);
    return api;
  }
  function setLevels(music = .45, environment = .62) {
    if (!ctx) return;
    const t = ctx.currentTime;
    // Mixed to sit near the dialogue bus so the melody matches character speech.
    musicOut.gain.setTargetAtTime(clamp(music, 0, 1) * MUSIC_GAIN, t, .08);
    envOut.gain.setTargetAtTime(clamp(environment, 0, 1) * ENV_GAIN, t, .08);
  }
  function setEnabled(value) {
    const next = !!value;
    if (next && !active && ctx) { lastHorizon = ctx.currentTime; lastTick = ctx.currentTime; lastWeight = 0; }
    active = next;
    if (!active && ctx) { glassArmed = true; glassPending = false; stopLoops(); stopGlass(); }
  }
  function setListener(state) {
    if (!state) return;
    listener = { room: state.room || "quay", x: state.x ?? 0, z: state.z ?? 7.55 };
    if (!ctx) return;
    if (listener.room !== lastRoom) { lastRoom = listener.room; updateWeights(true); }
    else updateWeights(false);
  }
  function debug() {
    return {
      clock: ctx ? (ctx.currentTime - origin) % LOOP : 0,
      weights: weights.slice(), zones: zonesFor(listener), listener: { ...listener },
      glassArmed, glassPending, glassBase, lastGlassAt, counts: { ...counts }, active, state: ctx?.state || "none",
      ready, loading, loadError, loopsRunning, loopNodes: loopNodes.length, glassPlaying: !!glassVoice, railGoal, railGain: railLayer?.gain.value ?? 0,
      arcadeGain: arcadeLayer?.gain.value ?? 0, surfCutoff: surfRoom?.frequency.value ?? 0,
      route: ROUTE.map(p => p.slice()), bounds: BOUNDS.slice(), score: SCORE
    };
  }
  const api = { attach, setLevels, setEnabled, setListener, presence, playLatchCue, debug, zonesFor, SCORE, LOOP, BAR };
  return api;
})();
