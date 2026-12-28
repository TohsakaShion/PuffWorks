// Run locally with node --test tests/motion.test.cjs. Distances are CSS pixels.
// Compare physical outcomes, not exact trajectories after many collisions.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const filename = path.join(__dirname, '../extension/motion.js');
const source = new vm.Script(fs.readFileSync(filename, 'utf8') + '\ncreateCompanions', { filename });
const width = 1280, height = 720, unit = 28;
const center = { x: width / 2, y: height / 2 };
const rates = [30, 60, 120, 240];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const speed = b => Math.hypot(b.vx, b.vy);
const range = values => Math.max(...values) - Math.min(...values);
const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
const snapshot = sim => Array.from(sim.bodies, b => ({ ...b }));

function create(...args) {
  // Identical initial randomness keeps the route comparison meaningful.
  let seed = 137;
  const math = Object.create(Math);
  math.random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 2 ** 32);
  const factory = source.runInNewContext({ Math: math });
  return factory(...args);
}

function follow(sim, hz, seconds, start, end = start) {
  const count = Math.round(hz * seconds);
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / count;
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t;
    sim.advance(1 / hz, x, y, width, height, unit);
    return snapshot(sim);
  });
}

// Controlled starting positions isolate one contact from other collisions.
// Offsets are in cloud diameters and velocities in CSS pixels per second.
function scene(positions, pointer = center) {
  const sim = create();
  sim.advance(1 / 60, pointer.x, pointer.y, width, height, unit);
  positions.forEach(([x, y, vx = 0, vy = 0], index) => {
    Object.assign(sim.bodies[index], {
      x: pointer.x + unit * x, y: pointer.y + unit * y, vx, vy, strain: 0, rate: 0
    });
  });
  return sim;
}

test('a still pointer permits gentle independent drift without a rigid orbit', () => {
  const sim = create();
  follow(sim, 60, 1, center);
  const ids = Array.from(sim.bodies);
  assert.equal(ids.length, 3);
  const frames = follow(sim, 60, 12, center);
  const clouds = frames.flat();
  assert.ok(clouds.every(b => distance(b, center) < 5.5 * unit));
  assert.ok(mean(clouds.map(speed)) < 2 * unit, 'idle motion should stay gentle');
  const changes = [];
  for (let i = 0; i < 3; i++) {
    assert.equal(sim.bodies[i], ids[i], 'stable cloud identity');
    const positions = frames.map(frame => frame[i]);
    const travel = Math.max(...positions.map(b => distance(b, positions[0])));
    assert.ok(travel > .28 * unit, 'cloud ' + i + ' barely leaves its seat');
    const gaps = frames.map(frame => distance(frame[i], frame[(i + 1) % 3]));
    assert.ok(Math.min(...gaps) > .72 * unit, 'idle clouds must stay separate');
    changes.push(range(gaps));
  }
  assert.ok(mean(changes) > .32 * unit, 'pair distances should vary as the clouds drift');
});

test('cloud identities are not assigned fixed left, right or bottom seats', () => {
  // Exchange two bodies in a roomy triangle, then let each layout drift.
  const left = [-1.8, -.6], right = [1.8, -.6], lower = [0, 1.8];
  for (const layout of [[left, lower, right], [right, lower, left]]) {
    const sim = scene(layout);
    const order = Math.sign(layout[2][0] - layout[0][0]);
    const trace = follow(sim, 60, 1, center);
    assert.ok(trace.every(([a, , b]) => (b.x - a.x) * order > unit),
      'a stationary pointer pulled an exchanged pair back into the same order');
  }
});

// Find the smallest displacement between two arrangements, allowing every
// relabelling. Swapping two identical clouds alone is not a different shape.
const permutations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function layoutDistance(a, b) {
  return Math.min(...permutations.map(order => mean(order.map((j, i) => distance(a[i], b[j])))));
}

test('different approaches to the same resting point retain different arrangements', () => {
  const traces = [{ x: 120, y: 360 }, { x: 1160, y: 360 }, { x: 640, y: 60 }].map(start => {
    const sim = create();
    follow(sim, 60, .5, start);
    follow(sim, 60, .3, start, center);
    follow(sim, 60, 2, center);
    return follow(sim, 60, 2, center);
  });
  const differences = traces.map((trace, i) =>
    mean(trace.map((frame, j) => layoutDistance(frame, traces[(i + 1) % 3][j]))));
  assert.ok(mean(differences) > .4 * unit, 'the group reset to a single formation');
});

test('fast drags lag and coast beyond an abrupt stop at 30, 60, 120 and 240 Hz', () => {
  const start = { x: 320, y: 360 }, stop = { x: 920, y: 360 };
  const peaks = [];
  for (const hz of rates) {
    const sim = create();
    follow(sim, hz, 1, start);
    const release = follow(sim, hz, .3, start, stop).at(-1);
    const lag = mean(release.map(b => stop.x - b.x));
    assert.ok(lag > .5 * unit && lag < 5.5 * unit, hz + ' Hz trailing distance ' + lag);
    assert.ok(mean(release.map(b => b.vx)) > 300, hz + ' Hz lost drag momentum');
    const after = follow(sim, hz, .4, stop);
    assert.ok(mean(after[0].map((b, i) => b.x - release[i].x)) > 0, hz + ' Hz snapped on release');
    const peak = Math.max(...after.flat().map(b => b.x - stop.x));
    assert.ok(peak > unit && peak < unit * 5.5, hz + ' Hz forward reach ' + peak);
    peaks.push(peak);
    const later = follow(sim, hz, 3, stop).slice(-hz).flat();
    assert.ok(mean(later.map(speed)) < unit * 3, hz + ' Hz still racing after three seconds');
  }
  assert.ok(range(peaks) < 1.6 * unit, 'large refresh-rate dependence in the first overshoot');
});

test('a direct impact transfers momentum, separates both clouds and deforms them briefly', () => {
  const sim = scene([[-.8, 1.4, 530, 0], [.8, 1.4], [0, -2]]);
  const frames = follow(sim, 240, .18, center);
  const hit = frames.findIndex(([a, b]) => b.vx > 100 && b.vx > a.vx);
  assert.ok(hit >= 0 && hit < 24, 'the moving cloud failed to push the stationary one');
  const [a, b] = frames[hit];
  assert.ok(distance(a, b) < 1.55 * unit && a.x < b.x, 'response must come from a nearby contact');
  const [laterA, laterB] = frames[hit + 5];
  assert.ok(distance(laterA, laterB) > distance(a, b), 'clouds should move apart');
  for (const i of [0, 1]) {
    assert.ok(frames.slice(hit, hit + 18).some(frame => Math.abs(frame[i].strain) > .012),
      'missing impact deformation on cloud ' + i);
  }
});

test('a cloud rebounds from the pointer boundary while the pointer stays still', () => {
  const sim = scene([[-1.4, 1.1], [-1.4, -1.1], [1.6, 0, 1780]]);
  const trace = follow(sim, 240, .35, center).map(frame => frame[2]);
  const hit = trace.findIndex((b, i) => i && trace[i - 1].vx > 120 && b.vx < -40);
  assert.ok(hit > 0, 'missing normal velocity reversal');
  const reach = distance(trace[hit], center) / unit;
  assert.ok(reach > 2.2 && reach < 5.5, 'unexpected radius ' + reach);
  assert.ok(trace.slice(hit, hit + 20).some(b => Math.abs(b.strain) > .02));
  assert.ok(trace.slice(hit + 1).some(b => b.x < trace[hit].x - unit * .15));
});

test('each screen edge reflects a cloud before its center can leave the viewport', () => {
  for (const axis of ['x', 'y']) for (const sign of [-1, 1]) {
    const boundary = sign < 0 ? 0 : axis === 'x' ? width : height;
    const pointer = { ...center, [axis]: boundary - sign * 2.8 * unit };
    const along = (forward, side, v = 0) => axis === 'x'
      ? [sign * forward, side, sign * v, 0] : [side, sign * forward, 0, sign * v];
    const sim = scene([along(1.4, 0, 1300), along(-1.4, 1.2), along(-1.4, -1.2)], pointer);
    const trace = follow(sim, 240, .2, pointer).map(frame => frame[0]);
    const gap = b => sign * (boundary - b[axis]);
    const toward = b => sign * b['v' + axis];
    assert.ok(trace.every(b => gap(b) >= unit * .32), 'cloud clipped at ' + axis + ' ' + boundary);
    assert.ok(trace.some((b, i) => i && gap(b) < unit && toward(trace[i - 1]) > 80 && toward(b) < -30),
      'no reflection at ' + axis + ' ' + boundary);
  }
});

for (const [method, sign] of [['launch', 1], ['absorb', -1]]) {
  test(method + ' immediately displaces the parent, carries momentum and visibly flexes', () => {
    for (const [dx, dy] of [[300, -400], [-400, 300], [0, 350], [-400, 0]]) {
      const sim = scene([[0, 1.4], [-1.6, -1.3], [1.6, -1.3]]);
      const start = snapshot(sim)[0];
      // Both calls receive the parent-to-task vector. Returning cargo travels
      // in the opposite direction and pushes the parent along its approach.
      const project = (x, y) => sign * (x * dx + y * dy) / Math.hypot(dx, dy);
      const offset = b => project(b.x - start.x, b.y - start.y);
      sim[method](0, dx, dy);
      const first = snapshot(sim)[0];
      assert.ok(offset(first) > .1 && offset(first) < unit, 'missing or reversed initial displacement');
      assert.ok(project(first.vx, first.vy) > 10, 'missing directional momentum');
      const trace = follow(sim, 120, .15, center).map(frame => frame[0]);
      assert.ok(offset(trace[0]) > offset(first), 'the impulse should continue into the next frame');
      assert.ok([first, ...trace].some(b => Math.abs(b.strain) > .025), 'no visible deformation');
      const rested = follow(sim, 60, 2, center).slice(-30);
      assert.ok(mean(rested.map(frame => Math.abs(frame[0].strain))) < .025, 'persistent deformation');
    }
  });
}

test('large pointer jumps, paused frames and tiny viewports keep the simulation finite', () => {
  const sim = create();
  for (let repeat = 0; repeat < 12; repeat++) {
    for (const [dt, x, y, w, h] of [
      [0, 640, 360, width, height], [1 / 240, 1e8, -1e8, 7680, 4320],
      [.002, -1e8, 1e8, 7680, 4320], [5, 7680, 4320, 7680, 4320],
      [.048, 0, 0, 320, 480], [1 / 60, 2500, 2400, 32, 24]
    ]) {
      sim.advance(dt, x, y, w, h, unit);
      const target = { x: Math.min(w, Math.max(0, x)), y: Math.min(h, Math.max(0, y)) };
      for (const b of sim.bodies) {
        assert.ok([b.x, b.y, b.vx, b.vy, b.strain].every(Number.isFinite));
        assert.ok(b.x >= 0 && b.y >= 0 && b.x <= w && b.y <= h);
        assert.ok(speed(b) < 120 * unit && Math.abs(b.strain) < .65);
        assert.ok(distance(target, b) < 6 * unit);
      }
    }
  }
});

test('zero to five companions can move and receive copies without invalid indices', () => {
  for (let n = 0; n <= 5; ++n) {
    const sim = create(.37, n);
    assert.equal(sim.bodies.length, n);
    for (let t = 0; t < 32; ++t) {
      const x = t % 2 ? 0 : width, y = t % 3 ? height : 0;
      sim.advance(1 / 60, x, y, width, height, unit);
      for (let id = 0; id < Math.max(1, n); ++id) {
        sim.launch(id, 1, 0);
        sim.absorb(id, -1, 0);
      }
      sim.bodies.forEach((b, id) => {
        assert.equal(b.id, id);
        assert.ok(Object.values(b).every(Number.isFinite));
        assert.ok(b.x >= 0 && b.x <= width && b.y >= 0 && b.y <= height);
        assert.ok(distance(b, {x, y}) < 3.61 * unit);
      });
    }
  }
  assert.equal(create(0, 2.5).bodies.length, 3);
  assert.equal(create(0, 50000).bodies.length, 5);
});

test('all ten pairs in a five-companion group collide even with copy impulses off', () => {
  for (let i = 0; i < 5; ++i) for (let j = i + 1; j < 5; ++j) {
    const sim = create(0, 5, 0);
    sim.advance(1 / 60, center.x, center.y, width, height, unit);
    let side = -1;
    for (const b of sim.bodies) {
      const hit = b.id === i || b.id === j;
      b.x = center.x + unit * (hit ? b.id === i ? -.5 : .5 : 1.8 * side++);
      b.y = center.y + unit * (hit ? 1.4 : -1.4);
      b.vx = b.id === i ? 450 : 0;
      b.vy = 0;
    }
    sim.advance(1 / 240, center.x, center.y, width, height, unit);
    assert.ok(sim.bodies[j].vx > 300, 'no impact between ' + i + ' and ' + j);
  }
});

test('copy force is live, has a true zero and preserves the original default', () => {
  for (const method of ['launch', 'absorb']) {
    const current = scene([[0, 1.5], [-2, -1.2], [2, -1.2]]);
    const before = snapshot(current);
    current.setImpulse(0);
    current[method](0, 1, 0);
    assert.deepEqual(snapshot(current), before);
    const delta = value => {
      Object.assign(current.bodies[0], before[0]);
      current.setImpulse(value);
      current[method](0, 1, 0);
      return current.bodies[0].x - before[0].x;
    };
    const base = delta(100);
    assert.ok(Math.abs(base) > 1);
    assert.equal(delta(undefined), base);
    assert.ok(Math.abs(delta(200) - base * 2) < 1e-8);
    assert.ok(Math.abs(delta(50) - base / 2) < 1e-8);
    assert.equal(delta(500), delta(200));
  }
});

test('repeated full strength launches and returns stay bounded even within a single frame', () => {
  const sim = create(0, 1, 200);
  sim.advance(1 / 60, center.x, center.y, width, height, unit);
  for (let i = 0; i < 340; ++i) {
    if (i % 2) sim.launch(0, 300, 400);
    else sim.absorb(0, -300, -400);
    const [b] = sim.bodies;
    assert.ok(speed(b) <= 65 * unit + 1e-7);
    assert.ok(distance(b, center) <= 3.6 * unit + 1e-7);
  }
  const after = follow(sim, 120, 2, center).flat();
  assert.ok(after.every(b => Number.isFinite(b.strain) && Math.abs(b.strain) <= .28));
});
