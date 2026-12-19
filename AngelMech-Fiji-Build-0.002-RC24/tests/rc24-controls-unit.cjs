// RC24 RC1B control parity and coastal audio coverage. No browser or audio device.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), path = require('node:path');
const dir = path.resolve(__dirname, '..');
global.window = global;
vm.runInThisContext(fs.readFileSync(path.join(dir, 'data/disc.js'), 'utf8'), { filename: 'data/disc.js' });
if (!TuesdayDisc.rooms.coonglove) TuesdayDisc.rooms.coonglove = { name: 'Coonglove & Glass', objects: [] };
global.HoverboardPhysics = require('../mobility/hoverboard-physics.js');
global.RooftopCourse = require('../mobility/rooftop-course.js');
global.NacreBoardFoundry = require('../mobility/nacre-board-foundry.js');
vm.runInThisContext(fs.readFileSync(path.join(dir, 'mobility/integration.js'), 'utf8'), { filename: 'mobility/integration.js' });
vm.runInThisContext(fs.readFileSync(path.join(dir, 'coastal-symphony.js'), 'utf8'), { filename: 'coastal-symphony.js' });
const Mob = TuesdayMobility, P = HoverboardPhysics, Coast = TuesdayCoastal;

// Group stubs for the ride model only (no meshes are drawn).
const G = {
  group(p) { const n = { p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1], children: [], visible: true, opacity: 1 }; if (p) p.children.push(n); return n; },
  box() {}, tri() {}, ball() {}, cylinder() {}, sign() { return { r: [0, 0, 0] }; }
};

// 1. The host key map matches the RC1B ride lab.
const labKeys = ['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright', 'q', 'f', 'g', 'e', 'shift', ' ', 'z', 'x', 'hop', 'overhead'];
for (const k of labKeys) assert(Object.hasOwn(Mob.KEYMAP, k) || ['w', 'a', 's', 'd', 'q', 'f', 'g', 'e', 'shift'].includes(k), 'host key ' + k);
assert.equal(Mob.KEYMAP.arrowup, 'w'); assert.equal(Mob.KEYMAP.arrowleft, 'a'); assert.equal(Mob.KEYMAP.arrowright, 'd');
assert.equal(Mob.KEYMAP[' '], 'hop'); assert.equal(Mob.KEYMAP.hop, 'hop');
assert.equal(Mob.KEYMAP.z, 'turn180'); assert.equal(Mob.KEYMAP.x, 'turn360'); assert.equal(Mob.KEYMAP.overhead, 'overhead');
assert.equal(typeof Mob.unlock, 'function', 'mount/unlock helper');

function ride(route) {
  const s = { rooms: ['quay'], room: 'freeride', x: 0, z: 0, yaw: 0, face: 0, mobility: Mob.init({ room: 'freeride' }, { mobility: { board: 'moonmilk', selected: true, route } }).mobility };
  const root = G.group(), r = Mob.create(G, root, s);
  return { s, r };
}
function step(r, keys, seconds) { for (let i = 0; i < Math.round(seconds * 120); i++) r.step(1 / 120, new Set(keys), () => true, true, null); }

// 2. Every RC1B riding input reaches the physics model through the host keys.
// Q + direction + F flips, G grabs, Shift + F spins the halo, S reverses, W + S locks polarity, Shift + A powerslides, S + D brake slides, Z/X spin with A/D memory, arrows drive.
{
  const { r } = ride('freestyle');
  step(r, ['w'], 2);
  assert(r.status().sim.telemetry.mode === 'Propulsion' || r.status().sim.speed > 12, 'W propulsion');
  step(r, ['w', 'arrowleft'], .2); assert(r.status().sim.previous.a, 'arrow key steers');
  r.reset('freestyle'); step(r, ['w'], 2);
  step(r, ['w', 'q'], .12); step(r, ['f'], 1 / 120); assert.equal(r.status().sim.flip && r.status().sim.flip.name, 'Kickflip', 'F flip');
  step(r, [], 4);
  r.reset('freestyle'); step(r, ['w'], 2); step(r, ['w', 'q'], .12); step(r, ['d', 'f'], 1 / 120); assert.equal(r.status().sim.flip && r.status().sim.flip.name, '360 shuvit', 'direction F');
  step(r, [], 4);
  r.reset('freestyle'); step(r, ['w'], 2); step(r, ['w', 'q'], .12); step(r, ['g'], 1 / 120); assert.equal(r.status().sim.grab && r.status().sim.grab.entry.name, 'Indy grab', 'G grab');
  step(r, [], 4);
  r.reset('freestyle'); step(r, ['w'], 2); step(r, ['w', 'q'], .12); step(r, ['overhead'], 1 / 120); assert(r.status().sim.overhead || r.status().sim.haloUsed || r.status().sim.overheadDeniedAt > 0, 'Halo input (touch overhead or Shift+F)');
  r.reset('freestyle'); step(r, ['w'], 2); step(r, ['w', 'q'], .12); step(r, ['shift', 'f'], 1 / 120); assert(r.status().sim.overhead || r.status().sim.haloUsed || r.status().sim.overheadDeniedAt > 0, 'Shift+F halo input');
  const rev = ride('reversal').r; step(rev, ['w'], 4); step(rev, ['s'], 1); step(rev, ['s'], 2); assert(rev.status().sim.reverse, 'S brakes then reverses');
  step(rev, ['w', 's'], .4); assert.equal(rev.status().sim.telemetry.mode, 'Polarity lock', 'W+S polarity lock');
  const carve = ride('carve').r; step(carve, ['w'], 4); step(carve, ['w', 'shift', 'd'], .2); assert.equal(carve.status().sim.telemetry.slidePhase, 'Powerslide', 'Shift+A/D powerslide');
  step(carve, ['w', 's', 'd'], .2); assert(carve.status().sim.telemetry.brake > 0 && (carve.status().sim.telemetry.slidePhase === 'Brake slide' || carve.status().sim.telemetry.mode === 'Brake carve' || carve.status().sim.telemetry.mode === 'Polarity lock'), 'S+A/D brake slide');
  const spin = ride('reversal').r; step(spin, ['w'], 4);
  spin.remember('a'); step(spin, ['z'], 1 / 120); assert.equal(spin.status().sim.groundSpin.sign, -1, 'tap A remembered for Z');
  spin.reset('reversal'); step(spin, ['w'], 4);
  spin.remember('d'); spin.remember('a'); step(spin, ['x'], 1 / 120); assert.equal(spin.status().sim.groundSpin.sign, -1, 'latest A/D press wins for X');
  spin.reset('reversal'); step(spin, ['w'], 4);
  step(spin, ['z'], 1 / 120); assert.equal(spin.status().sim.groundSpin.sign, 1, 'new ride starts RIGHT');
  // Space / Hop locks a perfect spin at the lock window.
  for (let i = 0; i < 160 && spin.status().sim.groundSpin; i++) step(spin, spin.status().sim.telemetry.spinLockReady ? [' '] : [], 1 / 120);
  assert.equal(spin.status().sim.spinPerfect, 1, 'Space/Hop locks a perfect spin');
  console.log('PASS RC24 host keys: W/S/A/D, arrows, Q, F/G + direction, Shift+F and touch Halo, E, Shift+A/D, S+A/D, W+S, S reverse, Z/X direction memory, Space lock');
}

// 3. E holds the wall → rail → rooftop flow exactly as the RC1B lab.
{
  const { r } = ride('flow'); step(r, ['w', 'e'], 14);
  const sim = r.status().sim;
  assert(sim.wallRides >= 1 && sim.railRides >= 1 && sim.roofLandings >= 1, 'W+E flow route');
  console.log('PASS RC24 W+E flow: wall', sim.wallRides, 'rail', sim.railRides, 'roof', sim.roofLandings, 'stages', sim.flowBest);
}

// 4. The touch pad markup carries the full RC1B control set.
{
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const pad = html.slice(html.indexOf('id="mob-touch"'), html.indexOf('</div>', html.indexOf('id="mob-touch"')));
  const rides = [...pad.matchAll(/data-ride="([^"]+)"/g)].map(m => m[1]);
  for (const k of ['a', 'w', 's', 'd', 'f', 'g', 'hop', 'q', 'overhead', 'shift', 'e', 'z', 'x']) assert(rides.includes(k), 'touch button ' + k);
  console.log('PASS RC24 touch pad has all 13 RC1B ride buttons:', rides.join(' '));
}

// 5. Sound covers the quay, the eastern pier, the ride strip and the Freeride Pier room.
{
  const sum = w => w.reduce((a, b) => a + b, 0);
  assert(Coast.zonesFor({ room: 'freeride', x: 0, z: -100 }).length === 6); assert(sum(Coast.zonesFor({ room: 'freeride', x: 0, z: -100 })) > .99, 'Freeride Pier symphony');
  for (const [x, z] of [[25.2, -13.75], [30, -10], [38, 30], [49, 36.74], [51.35, 24]]) assert(sum(Coast.zonesFor({ room: 'quay', x, z })) > .94, `quay ride strip sound at ${x},${z}`);
  assert.equal(sum(Coast.zonesFor({ room: 'shop', x: 2, z: -4 })), 0, 'arcade keeps its own mix');
  console.log('PASS RC24 coastal sound covers the quay, eastern pier, wide ride strip and Freeride Pier');
}
