const WIDTH = 390;
const HEIGHT = 844;
const TAU = Math.PI * 2;

function seeded(seed = 2027) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
const random = seeded();
const range = (min, max) => min + random() * (max - min);

function layer(selector, stage) {
  const canvas = stage.querySelector(selector);
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d', { alpha: true });
  context.imageSmoothingEnabled = false;
  return context;
}

function pixel(context, x, y, size, color, alpha = 1) {
  context.globalAlpha = alpha;
  context.fillStyle = color;
  context.fillRect(Math.round(x), Math.round(y), size, size);
}

function sparkle(context, x, y, size, alpha = 1) {
  context.globalAlpha = alpha;
  context.fillStyle = '#ffdf70';
  context.fillRect(Math.round(x - size), Math.round(y), size * 2 + 1, 1);
  context.fillStyle = '#fff4bd';
  context.fillRect(Math.round(x), Math.round(y - size), 1, size * 2 + 1);
}

// Snow, twinkles and airport illumination are independent of the art layers.
export class WinterAtmosphere {
  constructor(stage, motion) {
    this.motion = motion;
    this.sky = layer('#atmosphere', stage);
    this.magic = layer('#magic', stage);
    this.snow = layer('#snow', stage);
    this.stars = Array.from({ length: 42 }, () => ({ x: range(15, 380), y: range(6, 241), size: random() > .91 ? 2 : 1, phase: range(0, TAU), speed: range(.35, .9) }));
    this.flakes = Array.from({ length: 69 }, () => ({ x: range(-8, WIDTH + 8), y: range(-10, HEIGHT), depth: range(.25, 1), phase: range(0, TAU), speed: range(6, 16) }));
    this.sparks = Array.from({ length: 52 }, () => ({ phase: range(0, 1), sway: range(3, 13), seed: range(0, TAU), speed: range(.045, .085) }));
    this.lamps = [[17,70],[49,60],[71,52],[103,37],[85,22],[147,12],[11,285],[21,267],[27,318],[369,391],[376,415],[366,436],[17,481],[11,507],[380,560]];
    this.runway = Array.from({ length: 11 }, (_, i) => ({ x: 18 + i * 36, y: 399 + (i % 3) * 7, phase: i * .61 }));
    this.bursts = [];
    this.time = 0;
    this.last = 0;
    this.lastBurst = 3;
    this.departTime = null;
    this.running = false;
    this.onVisibility = () => {
      if (document.hidden) { cancelAnimationFrame(this.frame); this.running = false; }
      else this.start();
    };
    document.addEventListener('visibilitychange', this.onVisibility);
    motion.addEventListener('change', () => {
      cancelAnimationFrame(this.frame); this.running = false; this.last = 0; this.start();
    });
  }

  start() {
    if (this.running || document.hidden) return;
    if (this.motion.matches) { this.draw(0, 0); return; }
    this.running = true;
    this.last = performance.now();
    const tick = now => {
      if (!this.running) return;
      const delta = Math.min((now - this.last) / 1000, .05);
      this.last = now;
      this.time += delta;
      this.draw(this.time, delta);
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  pause() { cancelAnimationFrame(this.frame); this.running = false; }
  depart() { this.departTime = this.time; }
  reset() { this.departTime = null; }

  glow(context, x, y, radius, color, opacity) {
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    context.globalAlpha = opacity;
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  draw(time, delta) {
    const sky = this.sky;
    const magic = this.magic;
    const snow = this.snow;
    for (const context of [sky, magic, snow]) { context.globalAlpha = 1; context.clearRect(0, 0, WIDTH, HEIGHT); }
    for (const star of this.stars) {
      const alpha = .25 + .55 * (.5 + .5 * Math.sin(time * star.speed + star.phase));
      pixel(sky, star.x, star.y, star.size, '#dfd7ff', alpha);
      if (star.size === 2) sparkle(sky, star.x + .5, star.y + .5, 2, alpha * .65);
    }
    for (let i = 0; i < this.lamps.length; i++) {
      const [x,y] = this.lamps[i];
      const alpha = .32 + .16 * Math.sin(time * .7 + i * 1.2);
      // Draw over the vegetation texture so its opaque pixels do not hide the light variation.
      this.glow(magic, x, y, 7, '#ffbd3f', alpha);
      pixel(magic, x, y, 2, '#fff1b0', alpha + .1);
    }
    for (const lamp of this.runway) {
      const alpha = .28 + .16 * Math.sin(time * .75 + lamp.phase);
      this.glow(sky, lamp.x, lamp.y, 6, '#30aaff', alpha);
      pixel(sky, lamp.x, lamp.y, 2, '#99eaff', alpha + .12);
      pixel(sky, lamp.x, lamp.y + 5, 1, '#39aaff', alpha * .4);
    }
    this.drawMagic(time);
    this.drawSnow(time, delta);
    if (!this.motion.matches) this.drawFireworks(time, delta);
    for (const context of [sky, magic, snow]) context.globalAlpha = 1;
  }

  drawSnow(time, delta) {
    for (const flake of this.flakes) {
      flake.y += delta * flake.speed * flake.depth;
      flake.x += delta * (1.3 + flake.depth * 2);
      if (flake.y > HEIGHT + 5) { flake.y = -5; flake.x = range(-8, WIDTH); }
      if (flake.x > WIDTH + 5) flake.x = -5;
      const x = flake.x + Math.sin(time * .24 + flake.phase) * 4 * flake.depth;
      const titleArea = flake.y > 73 && flake.y < 204 && x > 40 && x < 350;
      pixel(this.snow, x, flake.y, flake.depth > .78 ? 2 : 1, '#e3e3ff', (titleArea ? .22 : .5) * flake.depth);
    }
  }

  drawMagic(time) {
    const context = this.magic;
    const flying = this.departTime === null ? 0 : Math.min((time - this.departTime) / 1.65, 1);
    const fade = this.departTime === null ? 1 : 1 - flying;
    for (const spark of this.sparks) {
      const progress = (spark.phase + time * spark.speed) % 1;
      const y = 574 - progress * 172 - flying * 120;
      const x = 255 + Math.sin(progress * 6 + spark.seed) * spark.sway * (1 - progress * .4) + (progress ** 2) * 72;
      const alpha = Math.sin(progress * Math.PI) * fade;
      if (alpha < .01) continue;
      this.glow(context, x, y, 4, '#ffb627', alpha * .27);
      pixel(context, x, y, progress < .6 ? 2 : 1, '#ffe98c', alpha);
      if (spark.phase > .78) sparkle(context, x, y, 2, alpha * .8);
    }
    if (flying > 0 && flying < 1) {
      for (let i = 0; i < 12; i++) {
        const p = Math.max(0, flying - i * .025);
        pixel(context, 254 + 75 * p + Math.sin(i) * 3, 560 - 267 * p + i * 2, 2, '#ffe895', (1 - i / 12) * fade);
      }
    }
  }

  drawFireworks(time, delta) {
    if (time - this.lastBurst > 13) {
      this.lastBurst = time;
      const right = random() > .5;
      this.bursts.push({ x: right ? 373 : 12, y: right ? range(47, 78) : range(140, 177), age: 0, rays: Array.from({ length: 22 }, (_, i) => ({ angle: i / 22 * TAU, speed: range(16, 27) })) });
    }
    for (const burst of this.bursts) {
      burst.age += delta;
      const alpha = Math.max(0, 1 - burst.age / 2.8) * .8;
      for (const ray of burst.rays) {
        for (let i = 0; i < 4; i++) {
          const t = Math.max(0, burst.age - i * .065);
          const x = burst.x + Math.cos(ray.angle) * ray.speed * t;
          const y = burst.y + Math.sin(ray.angle) * ray.speed * t + t * t * 7;
          pixel(this.sky, x, y, 1, i === 0 ? '#ffedb1' : '#eda45c', alpha * (1 - i * .2));
        }
      }
    }
    this.bursts = this.bursts.filter(burst => burst.age < 2.8);
  }
}
