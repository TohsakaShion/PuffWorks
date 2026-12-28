// Free, soft discs in a moving circular boundary. CSS pixels, seconds.
// The seed controls initial placement and slow changes in the air current.
// There are no spring anchors or assigned seats.
function createCompanions(seed = 0, count = 3, impulse = 100) {
  const { min, max, sin, cos, hypot, atan2, exp, ceil } = Math;
  const clamp = (v, lo, hi) => min(hi, max(lo, v));
  const length = Number.isInteger(count) ? clamp(count, 0, 5) : 3;
  const bodies = Array.from({ length }, (_, id) => ({
    id, x: 0, y: 0, vx: 0, vy: 0, strain: 0, rate: 0, angle: 0,
    glow: 0, charge: 0, phase: id * 2.273 + 6.283185 * seed
  }));
  let clock = 0, cx, cy, unit = 28, widthNow, heightNow;

  // Scale only the momentum exchanged with working copies.
  let strength;
  function setImpulse(value) {
    strength = Number.isFinite(value) ? clamp(value, 0, 200) / 100 : 1;
  }
  setImpulse(impulse);

  function compress(b, nx, ny, speed) {
    if (speed < unit * .69) return;
    b.angle = atan2(ny, nx);
    b.rate = max(-7.1, b.rate - min(5.8, .8 + speed / unit * .24));
  }

  // The vector points from parent to task. A copy tugs on take-off.
  // At contact on the way back, its incoming momentum has the opposite sign.
  // Successive events within a burst share a finite impulse budget.
  function transfer(i, dx, dy, incoming) {
    const b = bodies[i];
    if (!b || !strength) return;
    let r = hypot(dx, dy);
    if (!(r > .01)) {
      dx = cos(b.phase + clock); dy = sin(b.phase + clock); r = 1;
    }
    const nx = dx / r, ny = dy / r;
    const power = strength / (1 + 2.3 * b.charge);
    const push = unit * (incoming ? -6.45 : 4.95) * power;
    b.vx += nx * push; b.vy += ny * push;
    const speed = hypot(b.vx, b.vy), cap = unit * 65;
    if (speed > cap) { b.vx *= cap / speed; b.vy *= cap / speed; }
    // Start the tug on the contact frame, even before the next time step.
    if (cx !== undefined) {
      const x = b.x + nx * push * .012 - cx, y = b.y + ny * push * .012 - cy;
      const k = min(1, 3.6 * unit / (hypot(x,y) || 1));
      const edge = min(unit * .58, widthNow / 2, heightNow / 2);
      b.x = clamp(cx + x * k, edge, widthNow - edge);
      b.y = clamp(cy + y * k, edge, heightNow - edge);
    }
    b.charge = min(3, b.charge + 1);
    b.angle = atan2(ny, nx);
    if (incoming) {
      b.glow = 1;
      b.rate = max(-7.4, min(0, b.rate) - 5.3 * power);
    } else {
      b.rate = min(6.7, max(0, b.rate) + 4.8 * power);
    }
  }
  const launch = (i, dx, dy) => transfer(i, dx, dy, false);
  const absorb = (i, dx, dy) => transfer(i, dx, dy, true);

  function separate(a, b, gap) {
    const dx = b.x - a.x, dy = b.y - a.y, r = hypot(dx, dy);
    if (r >= gap) return;
    const nx = r > .0001 ? dx / r : 1, ny = r > .0001 ? dy / r : 0;
    const shift = (gap - r) / 2;
    a.x -= shift * nx; a.y -= shift * ny;
    b.x += shift * nx; b.y += shift * ny;
    const speed = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (speed <= 0) return;
    // Equal masses. Tangential momentum is unchanged.
    const j = .91 * speed;
    a.vx -= j * nx; a.vy -= j * ny;
    b.vx += j * nx; b.vy += j * ny;
    compress(a, nx, ny, speed * .78);
    compress(b, nx, ny, speed * .78);
  }

  function advance(dt, px, py, width, height, scale) {
    if (!length) return;
    unit = scale; widthNow = width; heightNow = height;
    const radius = 3.6 * unit;
    const edge = min(unit * .58, width / 2, height / 2);
    const tx = clamp(px, 0, width), ty = clamp(py, 0, height);
    if (cx === undefined) {
      cx = tx; cy = ty;
      for (const b of bodies) {
        const a = b.phase + .37, r = (1.52 + .24 * b.id) * unit;
        b.x = cx + r * cos(a); b.y = cy + r * sin(a);
        b.vx = .55 * unit * cos(2.1 * a);
        b.vy = .55 * unit * sin(2.1 * a);
      }
    }
    const elapsed = clamp(dt, .0001, .064);
    // A fast, possibly coalesced mouse event moves the wall through space.
    // Resolve it in small steps, including frames immediately after a pause.
    const steps = min(52, max(1, ceil(elapsed * 240 - 1e-9),
      ceil(hypot(tx - cx, ty - cy) / (unit * .28))));
    const h = elapsed / steps;
    const dx = (tx - cx) / steps, dy = (ty - cy) / steps;
    const cap = unit * 65, wallSpeed = hypot(dx, dy) / h;
    const factor = min(1, cap / (wallSpeed || 1));
    const ux = dx / h * factor, uy = dy / h * factor;
    for (let n = 0; n < steps; n++) {
      cx += dx; cy += dy; clock += h;
      for (const b of bodies) {
        const phase = b.phase;
        // A bounded, varying breeze sustains the drift after momentum dissipates.
        const a = phase + 1.32 * sin(.93 * clock + phase) +
          1.81 * sin(.51 * clock + 2.21 * phase) + .68 * cos(1.54 * clock - phase);
        const wind = unit * (1.08 + .31 * sin(1.13 * clock + 3.35 * phase));
        let ax = wind * cos(a), ay = wind * sin(a);
        const x = b.x - cx, y = b.y - cy;
        const r = hypot(x, y) || .001;
        // Soft cushions near the pointer and rim keep resting discs clear of
        // links and prevent them sticking against the wall after a collision.
        const cushion = max(0, unit * 1.05 - r) * 42 - max(0, r - radius + .56 * unit) * 8;
        ax += x / r * cushion; ay += y / r * cushion;
        if (b.x < edge + unit * .32) ax += (edge + unit * .32 - b.x) * 11;
        if (b.y < edge + unit * .32) ay += (edge + unit * .32 - b.y) * 11;
        if (b.x > width - edge - unit * .32) ax -= (b.x - width + edge + unit * .32) * 11;
        if (b.y > height - edge - unit * .32) ay -= (b.y - height + edge + unit * .32) * 11;
        const drag = exp(-h * (1.65 + 2.32 * min(1, hypot(b.vx, b.vy) / (unit * 7))));
        b.vx = (b.vx + ax * h) * drag; b.vy = (b.vy + ay * h) * drag;
        b.x += b.vx * h; b.y += b.vy * h;
        b.rate += (-515 * b.strain - 17.8 * b.rate) * h;
        b.strain = clamp(b.strain + b.rate * h, -.28, .24);
        b.glow = max(0, b.glow - h * 4.25);
        b.charge *= exp(-h * 12);
      }
      for (let pass = 0; pass < 3; pass++) {
        for (let gap = 1; gap < length; gap++) {
          for (let i = 0; i + gap < length; i++) separate(bodies[i], bodies[i + gap], unit * 1.035);
        }
        for (const b of bodies) {
          const x = b.x - cx, y = b.y - cy, r = hypot(x, y);
          if (r > radius) {
            const nx = x / r, ny = y / r;
            b.x = cx + nx * radius; b.y = cy + ny * radius;
            const outward = (b.vx - ux) * nx + (b.vy - uy) * ny;
            if (outward > 0) {
              const j = outward * 1.68;
              b.vx -= j * nx; b.vy -= j * ny;
              compress(b, nx, ny, outward);
            }
          }
          if ((b.x < edge && b.vx < 0) || (b.x > width - edge && b.vx > 0)) {
            compress(b, 1, 0, Math.abs(b.vx)); b.vx *= -.67;
          }
          if ((b.y < edge && b.vy < 0) || (b.y > height - edge && b.vy > 0)) {
            compress(b, 0, 1, Math.abs(b.vy)); b.vy *= -.67;
          }
          b.x = clamp(b.x, edge, width - edge);
          b.y = clamp(b.y, edge, height - edge);
          const speed = hypot(b.vx, b.vy);
          if (speed > cap) { b.vx *= cap / speed; b.vy *= cap / speed; }
        }
      }
    }
    cx = tx; cy = ty;
  }
  return { bodies, advance, absorb, launch, setImpulse };
}

// In CSS pixels and seconds. Pointer samples use the browser's millisecond clock.
function createDockPhysics() {
  function velocity(points, time) {
    const rest = { vx: 0, vy: 0 };
    let i = points.length - 1;
    if (i < 1) return rest;
    const last = points[i];
    while (i > 0 && points[i-1].x === last.x && points[i-1].y === last.y) i--;
    const end = points[i].t, idle = Math.max(0, time - end);
    if (!i || idle >= 100) return rest;

    // Integrate recent displacements. Weight by elapsed time rather than
    // event count, favoring the end of a flick on a sudden reversal.
    let vx = 0, vy = 0, total = 0;
    for (let j = i; j > 0; --j) {
      const a = points[j-1], b = points[j];
      const age = end - b.t, dt = b.t - a.t;
      if (age >= 80) break;
      if (dt <= 0) continue;
      const weight = Math.exp(-age / 32) - Math.exp(-Math.min(80, age + dt) / 32);
      vx += (b.x - a.x) / dt * weight;
      vy += (b.y - a.y) / dt * weight;
      total += weight;
    }
    if (!total) return rest;
    const speed = Math.hypot(vx, vy) * 1000 / total;
    if (speed < 24) return rest;
    const fade = Math.min(1, (100 - idle) / 73);
    const factor = 1000 / total * Math.min(1, 1820 / speed) * fade * fade;
    return { vx: vx * factor, vy: vy * factor };
  }

  function step(ball, dt, width, floor, r, g) {
    const steps = Math.max(1, Math.ceil(dt * 240));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      ball.x += ball.vx * h;
      ball.y += (ball.vy + .5 * g * h) * h;
      ball.vy += g * h;
      if (ball.x < r || ball.x > width - r) {
        const wall = ball.x < r ? r : width - r;
        ball.x = Math.max(r, Math.min(width - r, wall - .6 * (ball.x - wall)));
        ball.vx *= -.6;
      }
      if (ball.y < r) {
        ball.y = r + (r - ball.y) * .48;
        ball.vy = Math.abs(ball.vy) * .48;
      }
      if (ball.y >= floor - r) {
        ball.y = floor - r;
        return true;
      }
    }
    return false;
  }
  return { velocity, step };
}
