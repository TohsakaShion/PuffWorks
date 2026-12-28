// Small foley voices. All source times are absolute AudioContext seconds.
self.PuffSound = function makeFX(ctx) {
  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.8), ctx.sampleRate);
  const data = noise.getChannelData(0);
  let seed = 493;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < data.length; ++i) data[i] = rand() * 2 - 1;
  const bus = ctx.createGain();
  bus.gain.value = 0.66;
  bus.connect(ctx.destination);

  return function play(kind, when, variation = 0) {
    const t = Math.max(ctx.currentTime, when);
    seed = Math.imul(variation | 0, 0x9e3779b1) >>> 0;
    const speed = .925 + .15 * rand();
    // Noise grains for air, paper and contact. Brief sine sweeps model
    // the resonance of a key press or a bubble popping.
    function grain(at, span, level, f0, f1, attack, q = .75) {
      const start = t + at / speed, end = start + span / speed;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, start);
      env.gain.linearRampToValueAtTime(level, start + attack / speed);
      env.gain.exponentialRampToValueAtTime(level * .001, end);
      env.connect(bus);
      let src, frequency;
      if (q > 0) {
        src = ctx.createBufferSource();
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = q;
        frequency = filter.frequency;
        src.connect(filter).connect(env);
      } else {
        src = ctx.createOscillator();
        frequency = src.frequency;
        src.connect(env);
      }
      frequency.setValueAtTime(f0 * speed, start);
      frequency.exponentialRampToValueAtTime(f1 * speed, end);
      if (q > 0) src.start(start, rand() * (noise.duration - span / speed));
      else src.start(start);
      src.stop(end);
    }
    switch (kind) {
      case 'flit':
        for (let i = 0; i < 3; i++) {
          grain(i * .085, .148, .21 - .045 * i, 490, 2300, .037);
          grain(i * .085 + .045, .085, .084, 1750, 540, .015);
        }
        break;

      case 'pop':
        grain(0, .079, .121, 358, 1250, .006, 0);
        grain(0, .048, .078, 1570, 2700, .002);
        break;
      case 'tap':
        grain(0, .029, .144, 3300, 1200, .001);
        grain(.003, .046, .055, 303, 152, .001, 0);
        grain(.031, .03, .067, 1300, 3470, .002);
        break;

    }
  };
};
