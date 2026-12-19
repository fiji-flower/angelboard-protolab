/* Source-level mock test for the rhythm-game audio and arcade loop in sound.js.
   Uses a minimal synchronous Web Audio graph; this is not a browser or listening claim. */
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const dir = path.resolve(__dirname, '..');
let now = 10;
const started = [], stopped = [], intervals = [], latchCueCalls = [], latchCueNodes = [];
let coastalDuckNode = null, coastalPresence = 1;

function param(initial = 0) {
  return {
    value: initial, calls: [],
    setValueAtTime(v, t) { this.value = v; this.calls.push({ op: 'set', v, t }); return this; },
    linearRampToValueAtTime(v, t) { this.value = v; this.calls.push({ op: 'lin', v, t }); return this; },
    exponentialRampToValueAtTime(v, t) { this.value = v; this.calls.push({ op: 'exp', v, t }); return this; },
    setTargetAtTime(v, t, tc) { this.value = v; this.calls.push({ op: 'target', v, t, tc }); return this; },
    cancelScheduledValues(t) { this.calls.push({ op: 'cancel', t }); return this; },
    cancelAndHoldAtTime(t) { this.calls.push({ op: 'hold', t }); return this; }
  };
}
class Node {
  constructor(kind) {
    this.kind = kind; this.targets = []; this.type = 'sine'; this.loop = false; this.buffer = null; this.onended = null;
    this.gain = param(1); this.frequency = param(440); this.detune = param(0); this.Q = param(1); this.playbackRate = param(1);
    this.threshold = { value: 0 }; this.knee = { value: 0 }; this.ratio = { value: 0 }; this.attack = { value: 0 }; this.release = { value: 0 };
  }
  connect(target) { this.targets.push(target); return target; }
  disconnect() { this.disconnected = true; this.targets = []; }
  start(when, offset) {
    const t = when === undefined ? now : when;
    this.startedAt = t;
    started.push({ node: this, kind: this.kind, when: t, offset, type: this.type, loop: this.loop, freq0: this.frequency.calls.length ? this.frequency.calls[0].v : this.frequency.value });
  }
  stop(when) { this.stopAt = when === undefined ? now : when; stopped.push({ node: this, when: this.stopAt }); }
}
class MockContext {
  constructor() { this.sampleRate = 600; this.state = 'running'; this.destination = new Node('destination'); this.outputLatency = 0; }
  get currentTime() { return now; }
  createGain() { return new Node('gain'); }
  createDynamicsCompressor() { return new Node('compressor'); }
  createBuffer(ch, len, sr) { return { numberOfChannels: ch, length: len, sampleRate: sr, getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return new Node('source'); }
  createBiquadFilter() { return new Node('filter'); }
  createOscillator() { return new Node('osc'); }
  resume() { this.state = 'running'; return Promise.resolve(); }
  getOutputTimestamp() { return { contextTime: now, performanceTime: performance.now() }; }
}
const coastalMock = {
  attach(context, destination) { coastalDuckNode = destination; return coastalMock; },
  presence() { return coastalPresence; },
  setLevels() {}, setEnabled() {}, setListener() {},
  playLatchCue(when, destination, gain) {
    latchCueCalls.push({ when, destination, gain });
    const src = new Node('source'); src.latchCue = true; latchCueNodes.push(src);
    return { src, gain: new Node('gain') };
  }
};
global.window = global;
global.AudioContext = MockContext;
global.document = { hidden: false, addEventListener() {}, removeEventListener() {} };
global.TuesdayCoastal = coastalMock;
global.setInterval = (fn, ms) => { intervals.push({ fn, ms }); return intervals.length; };
global.clearInterval = () => {};
global.setTimeout = () => 0;
global.clearTimeout = () => {};
vm.runInThisContext(fs.readFileSync(path.join(dir, 'sound.js'), 'utf8'), { filename: 'sound.js' });
const S = TuesdaySound;

(async () => {
  assert.equal(await S.enable(true), true, 'audio enabled');
  assert(coastalDuckNode, 'coastal duck bus connected');
  assert.equal(coastalDuckNode.gain.value, 1, 'coast starts unducked');
  const musicMaster = coastalDuckNode.targets[0];

  // 1. Jelly Ghost bubble on every target beat, in D/A/E, plus latch motif in the three pauses.
  const times = [2, 2.45, 3.35, 6, 6.45, 7.35, 10, 10.45, 11.35, 14, 14.45, 15.35];
  const at = now;
  started.length = 0; stopped.length = 0; latchCueCalls.length = 0; latchCueNodes.length = 0;
  const track = S.echoTrack(times);
  const beatOscs = started.filter(s => s.kind === 'osc');
  assert.equal(beatOscs.length, times.length * 4, 'two bubble layers (triangle + overtone, main + echo) per target beat');
  for (const t of times) {
    const primary = beatOscs.filter(s => Math.abs(s.when - (at + t)) < 1e-6);
    assert.equal(primary.length, 2, 'Jelly Ghost bubble starts on target beat ' + t + ' s');
    assert(primary.some(s => s.type === 'triangle') && primary.some(s => s.type === 'sine'), 'bubble has its body and soft overtone');
    const echo = beatOscs.filter(s => Math.abs(s.when - (at + t + .105)) < 1e-6);
    assert.equal(echo.length, 2, 'soft echo bubble follows target beat ' + t + ' s');
    const body = primary.find(s => s.type === 'triangle');
    const hz = body.freq0 / .82; // ghostBubble starts at hz * .82
    const pc = ((Math.round(69 + 12 * Math.log2(hz / 440)) % 12) + 12) % 12;
    assert([2, 4, 9].includes(pc), 'bubble pitch stays in open D/A/E harmony (pitch class ' + pc + ')');
  }
  assert.equal(latchCueCalls.length, 3, 'rail & latch motif plays in the three pauses');
  for (const base of [times[0], times[3], times[6]]) {
    const when = at + base + 1.55;
    assert(latchCueCalls.some(c => Math.abs(c.when - when) < 1e-6), 'latch cue scheduled at ' + when.toFixed(2));
    assert(when > at + base + 1.35 && when < at + base + 4, 'latch cue stays inside the pause between phrases');
  }
  for (const c of latchCueCalls) {
    assert.equal(c.destination.kind, 'gain');
    assert(c.destination.targets.includes(musicMaster), 'latch cue rides the rhythm-game bus to the master output');
    assert.equal(c.gain, .95, 'latch cue gain');
  }
  // Coast ducks during the round.
  assert.equal(coastalDuckNode.gain.value, .42, 'coast ducks to 42% during the round');
  const duck = coastalDuckNode.gain.calls.filter(c => c.op === 'target').pop();
  assert.equal(duck.v, .42); assert.equal(duck.t, at);
  // Coast comes back after the round.
  track.stop();
  assert.equal(coastalDuckNode.gain.value, 1, 'coast returns after the round');
  const restore = coastalDuckNode.gain.calls.filter(c => c.op === 'target').pop();
  assert.equal(restore.v, 1); assert.equal(restore.t, now);
  for (const cue of latchCueNodes) assert(stopped.some(s => s.node === cue), 'latch cue voices stop with the round');
  assert(track.lost() === false, 'round is live while audio context runs');

  // 1b. Answer round (reversed 0.90 s interval) still gets bubbles and three pause cues.
  const answer = [2, 2.9, 3.35, 6, 6.9, 7.35, 10, 10.9, 11.35, 14, 14.9, 15.35];
  const at2 = now;
  started.length = 0; latchCueCalls.length = 0;
  const track2 = S.echoTrack(answer);
  const answerOscs = started.filter(s => s.kind === 'osc');
  assert.equal(answerOscs.length, answer.length * 4, 'answer round gets a bubble on every target beat');
  for (const t of answer) assert.equal(answerOscs.filter(s => Math.abs(s.when - (at2 + t)) < 1e-6).length, 2, 'answer bubble at ' + t + ' s');
  assert.equal(latchCueCalls.length, 3, 'answer round gets the latch cue in its three pauses');
  assert.equal(coastalDuckNode.gain.value, .42, 'coast ducks for the answer round too');
  track2.stop();
  assert.equal(coastalDuckNode.gain.value, 1, 'coast returns after the answer round');

  // 2. Old arcade synth stays silent once the real Arcade loop is ready (shop room).
  const musicInterval = intervals.find(i => i.ms === 780);
  assert(musicInterval, 'legacy score interval registered');
  S.setScene('shop');
  coastalPresence = 1; // Arcade loop ready
  started.length = 0;
  musicInterval.fn(); musicInterval.fn();
  assert.equal(started.filter(s => s.kind === 'osc').length, 0, 'old arcade synth stays silent once the Arcade loop is ready');
  // Until the loop is ready, the old arcade tune still fills the room.
  coastalPresence = 0;
  started.length = 0;
  musicInterval.fn();
  assert(started.filter(s => s.kind === 'osc').length > 0, 'old arcade synth runs before the Arcade loop is ready');
  // The upstairs lounge keeps its old synth music.
  S.setScene('upstairs');
  coastalPresence = 1;
  started.length = 0;
  musicInterval.fn();
  assert(started.filter(s => s.kind === 'osc').length > 0, 'upstairs lounge music is unchanged');

  // 3. Storm rain on the roof inside the arcade and the glass shop only.
  S.setScene('shop'); S.setStorm(false);
  let rain = S.debug();
  assert.equal(rain.roofRainReady, true, 'roof rain loop built');
  assert.equal(rain.roofTapsReady, true, 'roof drop-tap loop built');
  assert.equal(rain.roofRain, 0, 'no roof rain before the storm');
  assert.equal(rain.roofTaps, 0, 'no loud roof drops before the storm');
  S.setStorm(true); rain = S.debug();
  assert(rain.roofRain > .15, 'rain drums on the arcade roof during the storm (' + rain.roofRain.toFixed(3) + ')');
  assert(rain.roofTaps > rain.roofRain && rain.roofTaps > .35, 'loud drops tap the arcade roof over the wash (' + rain.roofTaps.toFixed(3) + ')');
  assert(rain.roofCutoff < 2000 && rain.roofTapCutoff < 3500, 'arcade roof rain and drops are low and soft');
  const arcadeTapCutoff = rain.roofTapCutoff;
  S.setScene('coonglove'); rain = S.debug();
  assert(rain.storm === true && rain.roofRain > .15 && rain.roofTaps > .35, 'rain and loud drops hit the glasshouse roof during the storm');
  assert(rain.roofCutoff > 2000 && rain.roofTapCutoff > arcadeTapCutoff, 'glasshouse roof rain and drops are brighter');
  S.setScene('quay'); rain = S.debug();
  assert.equal(rain.roofRain, 0, 'no roof rain outdoors in the storm');
  assert.equal(rain.roofTaps, 0, 'no loud roof drops outdoors');
  S.setScene('upstairs'); rain = S.debug();
  assert.equal(rain.roofRain, 0, 'no roof rain in the upstairs lounge');
  assert.equal(rain.roofTaps, 0, 'no loud roof drops in the upstairs lounge');
  S.setScene('coonglove'); S.setStorm(false); rain = S.debug();
  assert.equal(rain.roofRain, 0, 'roof rain stops when the storm clears');
  assert.equal(rain.roofTaps, 0, 'loud roof drops stop when the storm clears');
  console.log('PASS rhythm-game audio: Jelly Ghost bubble on all 12 target beats (echo and answer rounds), recorded latch motif in the three pauses, coast duck and restore, old arcade synth silent once Arcade loop is ready, upstairs unchanged, storm roof rain and loud roof drops in the arcade and glass shop only');
})().catch(error => { console.error(error); process.exit(1); });
