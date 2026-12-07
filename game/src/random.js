// random.js - a tiny seeded generator (mulberry32) plus the precomputed
// decoration fields the painter uses for stars, rain and sea sparkle.
// Precomputing at load keeps every frame reproducible: the same seed always
// yields the same sky, the same rain and the same foam flecks.

export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildStarField(seed, count, width, height) {
  const next = createSeededRandom(seed);
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: Math.floor(next() * width),
      y: Math.floor(next() * height),
      r: 1 + Math.floor(next() * 2),
      twinkle: Math.floor(next() * 40),
    });
  }
  return stars;
}

export function buildRainField(seed, count, width, height) {
  const next = createSeededRandom(seed ^ 0x9e3779b9);
  const drops = [];
  for (let i = 0; i < count; i += 1) {
    drops.push({
      x: Math.floor(next() * width),
      y: Math.floor(next() * height),
      len: 9 + Math.floor(next() * 10),
      speed: 5 + Math.floor(next() * 4),
    });
  }
  return drops;
}

export function buildWaveField(seed, count, width) {
  const next = createSeededRandom(seed ^ 0x27d4eb2f);
  const waves = [];
  for (let i = 0; i < count; i += 1) {
    waves.push({
      x: Math.floor(next() * width),
      y: 118 + Math.floor(next() * 74),
      w: 16 + Math.floor(next() * 30),
      drift: 1 + Math.floor(next() * 3),
    });
  }
  return waves;
}

export function buildFoamField(seed, count, width) {
  const next = createSeededRandom(seed ^ 0x51ed27);
  const flecks = [];
  for (let i = 0; i < count; i += 1) {
    flecks.push({
      x: Math.floor(next() * width),
      w: 8 + Math.floor(next() * 22),
      phase: Math.floor(next() * 60),
    });
  }
  return flecks;
}
