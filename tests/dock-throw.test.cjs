// Run with node --test tests/dock-throw.test.cjs. Pointer times are in
// milliseconds. Simulation times are in seconds and positions in CSS pixels.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const filename = path.join(__dirname, '../extension/motion.js');
const source = new vm.Script(fs.readFileSync(filename, 'utf8') + '\ncreateDockPhysics', { filename });
const create = () => source.runInNewContext({})();
const rates = [30, 60, 120, 240];
const speed = v => Math.hypot(v.vx, v.vy);
const width = 1280, floor = 710, r = 22, g = 1200;
const close = (value, target, tolerance, label) => {
  assert.ok(Math.abs(value - target) <= tolerance,
    label + ' expected ' + target + ' ± ' + tolerance + ', got ' + value);
};

test('a grab without movement and a pause of at least 100 ms release at rest', () => {
  const { velocity } = create();
  const points = [{ x: 70, y: 450, t: 960 }, { x: 102, y: 424, t: 980 }, { x: 134, y: 398, t: 1000 }];
  assert.equal(speed(velocity(points.slice(-1), 1000)), 0);
  assert.ok(speed(velocity(points, 1000)) > 0);
  for (const time of [1100, 1101, 1400]) {
    // A browser may send no more moves, or repeat the same coordinates.
    assert.equal(speed(velocity(points, time)), 0);
    const repeated = [1040, 1070, time].map(t => ({ ...points.at(-1), t }));
    assert.equal(speed(velocity([...points, ...repeated], time)), 0);
  }
});

test('uniform motion retains its direction across regular and irregular sample intervals', () => {
  const { velocity } = create();
  const samples = rates.map(hz => Array.from({ length: hz / 5 + 1 }, (_, i) => i * 1000 / hz));
  samples.push([0, 34, 69, 99, 110, 146, 165, 166, 197, 200]);
  const speeds = samples.map(times => {
    const points = times.map(t => ({ x: 180 + .48 * t, y: 600 - .36 * t, t: 5000 + t }));
    const v = velocity(points, 5200);
    const magnitude = speed(v);
    assert.ok(Number.isFinite(magnitude) && magnitude > 0);
    assert.ok((.8 * v.vx - .6 * v.vy) / magnitude > .995, 'lost the direction of the last drag');
    return magnitude;
  });
  assert.ok(Math.max(...speeds) < 1.15 * Math.min(...speeds), 'speed varies with event frequency');
});

test('reversing the pointer just before release overrules the earlier drag', () => {
  const { velocity } = create();
  const points = [
    { x: 80, y: 500, t: 0 }, { x: 180, y: 440, t: 25 },
    { x: 280, y: 380, t: 50 }, { x: 380, y: 320, t: 75 }
  ];
  const forward = velocity(points, 75);
  assert.ok(forward.vx > 0 && forward.vy < 0);
  // The whole gesture still has positive x and negative y displacement.
  for (let i = 1; i <= 5; i++) points.push({ x: 380 - i * 26, y: 320 + i * 17, t: 75 + i * 15 });
  const back = velocity(points, 150);
  assert.ok(back.vx < 0 && back.vy > 0, 'the throw went in the original direction');
});

test('extreme flicks saturate at a finite speed', () => {
  const { velocity } = create();
  function flick(distance) {
    const points = [0, 12, 24, 36, 48].map(t => ({ x: 240 + distance * t / 48, y: 320, t }));
    const v = velocity(points, 48);
    assert.ok(v.vx > 0 && Number.isFinite(v.vx));
    assert.equal(Math.abs(v.vy), 0);
    return speed(v);
  }
  const fast = flick(1800), extreme = flick(18000);
  assert.ok(fast < 1800 / .048, 'raw pointer speed was not capped');
  close(extreme, fast, fast * .05, 'speed after saturation');
});

// Check the floor signal on every frame, including the first frame that
// crosses the floor. Rounding landing time to a display frame is expected.
function trace(start, hz, gravity = g) {
  const { step } = create();
  const ball = { ...start };
  const frames = [{ ...start }];
  for (let i = 1; i <= hz * 3; i++) {
    const landed = step(ball, 1 / hz, width, floor, r, gravity);
    const { x, y, vx, vy } = ball;
    assert.ok([x, y, vx, vy].every(Number.isFinite));
    assert.ok(x >= r && x <= width - r && y >= r && y <= floor - r, hz + ' Hz escaped viewport');
    assert.equal(landed, y === floor - r, hz + ' Hz floor signal on frame ' + i);
    frames.push({ ...ball });
    if (landed) return frames;
  }
  assert.fail(hz + ' Hz never reached the floor');
}

for (const hz of rates) {
  test(hz + ' Hz upward throw follows a parabola and lands on the dock floor', () => {
    const start = { x: 300, y: 420, vx: 300, vy: -360 };
    const frames = trace(start, hz);
    const apex = frames[hz * .3];
    assert.ok(apex.y < start.y && frames[hz * .6].y > apex.y);
    // Allow one integration frame of gravity error in the sampled position.
    for (const seconds of [.1, .3, .6, .8]) {
      const b = frames[Math.round(hz * seconds)];
      close(b.x, start.x + start.vx * seconds, 1, 'horizontal travel');
      close(b.y, start.y + start.vy * seconds + .5 * g * seconds ** 2,
        1 + .5 * g * seconds / hz, 'height');
      close(b.vy, start.vy + g * seconds, 1, 'vertical velocity');
    }
    const impact = (Math.sqrt(start.vy ** 2 + 2 * g * (floor - r - start.y)) - start.vy) / g;
    close((frames.length - 1) / hz, impact, 1.1 / hz, 'time to first contact');
    assert.equal(frames.at(-1).y, floor - r);
  });

  test(hz + ' Hz release from rest falls vertically with the supplied gravity', () => {
    const start = { x: 311, y: 150, vx: 0, vy: 0 };
    for (const gravity of [800, 1800]) {
      const frames = trace(start, hz, gravity);
      for (let i = 1; i < frames.length; i++) {
        assert.equal(frames[i].x, start.x);
        assert.equal(frames[i].vx, 0);
        assert.ok(frames[i].y >= frames[i - 1].y);
      }
      const impact = Math.sqrt(2 * (floor - r - start.y) / gravity);
      close((frames.length - 1) / hz, impact, 1.1 / hz, 'free fall duration');
    }
  });

  test(hz + ' Hz left, right and top contacts bounce inward before landing', () => {
    for (const [axis, sign, edge] of [['x', -1, r], ['x', 1, width - r], ['y', -1, r]]) {
      const v = 'v' + axis;
      const start = { x: width / 2, y: 300, vx: 0, vy: 0, [axis]: edge - sign, [v]: 680 * sign };
      const frames = trace(start, hz);
      assert.ok(frames[1][v] * sign < 0, axis + ' velocity did not reverse');
      assert.ok((frames[2][axis] - frames[1][axis]) * sign < 0, 'stuck to the boundary');
      assert.equal(frames.at(-1).y, floor - r);
    }
  });
}
