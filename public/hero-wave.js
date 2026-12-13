// Decorative hero wave (docs/MOTION.md rule 9). It never moves page content.
const field = document.querySelector('.hero-wave');
if (field) mountWave(field);

function mountWave(field) {
  const canvas = field.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.ResizeObserver || !window.IntersectionObserver) return;

  const { sin, cos, exp, min, max, abs, hypot, sqrt, random, PI } = Math;
  const TAU = PI * 2, LEVELS = 10, LIFE = 2.6;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const intro = field.closest('.hero-intro');
  const portrait = intro.querySelector('.hero-portrait-frame');
  const heading = intro.querySelector('h1');
  const subtitle = intro.querySelector('.hero-subtitle');
  const eyebrow = intro.querySelector('.section-label');
  const tags = field.closest('.hero-grid').querySelectorAll('.hero-tags > span');
  let axis = 0, stacked = false, width = 0, height = 0, density = 0, clearances = [];
  let inView = false, frame = 0, previous = null, time = 0, nextDrop = 2.2;
  let pointerX = 0, pointerY = 0, yaw = 0, pitch = 0, lensX = 0, lensY = 0, lens = 0, lensOn = 0;
  // Ripples spread from a press or a timed drop. Signals are bright pulses along one row.
  const ripples = [];
  const signal = () => ({ row: 5 + (random() * 12 | 0), x: -60 - random() * 900, speed: 150 + random() * 210 });
  const signals = [signal(), signal(), signal()];

  function smooth(value) {
    const n = min(1, max(0, value));
    return n * n * (3 - 2 * n);
  }

  function lines(element) {
    const range = document.createRange();
    range.selectNodeContents(element);
    const rects = [...range.getClientRects()].filter(box => box.width > 0);
    return rects.length ? rects : [element.getBoundingClientRect()];
  }

  // Dots dim near the painted text lines, so the copy stays readable.
  function legibility(x, y, fade) {
    let nearest = fade * fade;
    for (const box of clearances) {
      const dx = max(0, x - box.right, box.left - x);
      if (dx >= fade) continue;
      const dy = max(0, y - box.bottom, box.top - y);
      nearest = min(nearest, dx * dx + dy * dy);
    }
    return .135 + .865 * smooth(sqrt(nearest) / fade);
  }

  function drop(x, y, strength) {
    ripples.push({ x, y, t: time, s: strength });
    if (ripples.length > 3) ripples.shift();
  }

  function paint() {
    const light = root.dataset.theme === 'light';
    const rise = reduce.matches ? 1 : smooth(time / 1.6);
    const spread = min(height * .98, stacked ? 354 : 410) * (.3 + .7 * rise);
    const spacing = max(stacked ? 6.7 : 9.8, width / 182);
    const rows = stacked ? 21 : 28;
    const wavelength = min(1120, max(460, width * .66));
    const crest = time * .57, sweep = time * .84, margin = stacked ? 44 : 84;
    // One fill per brightness level, not per dot.
    const base = [], glow = [];
    for (let i = 0; i < LEVELS; i++) base.push(new Path2D()), glow.push(new Path2D());

    for (let row = 1; row < rows; row++) {
      const z = row * 2 / rows - 1;
      const depth = 1 / (1 - .235 * z);
      const rowFade = smooth((1 - abs(z)) * 2.2);
      const step = spacing * depth;
      const shift = (time * (stacked ? 8 : 14) + spread * z * (.18 + yaw * .04)
        + 6 * sin(.47 * time + 2.3 * z)) * depth;
      const tilt = (.201 + .036 * pitch) * z + .033 * pitch;
      let head = null;
      for (const s of signals) if (s.row === row) head = s.x;
      for (let x = shift % step; x < width; x += step) {
        if (x < 0) continue;
        const phase = TAU * x / wavelength - crest;
        const a = phase - 1.96 * z + .24 * yaw;
        const b = .62 * phase - .15 * time + 1.75 * z + .68;
        const displacement = tilt + .137 * sin(a) + .059 * sin(b)
          + .041 * z * cos(phase - .28 * time);
        let y = axis + spread * displacement * depth;
        let lift = 0, spark = 0;
        for (const r of ripples) {
          const age = time - r.t, d = hypot(x - r.x, (y - r.y) * 1.7) - age * 230;
          const ring = exp(-d * d / 500) * r.s * (1 - age / LIFE) ** 2;
          lift += ring * 16;
          spark += ring;
        }
        if (lens > .01) {
          const l = lens * exp(-((x - lensX) ** 2 + ((y - lensY) * 1.3) ** 2) / 7000);
          lift += l * 10;
          spark += l * .8;
        }
        if (head !== null) {
          const d = x - head;
          spark += d > 0 ? exp(-d * d / 80) : exp(d / 110);
        }
        y -= lift * depth;
        if (y <= 0 || y >= height) continue;

        const edge = smooth(min(y, height - y) / (height * .21))
          * smooth(min(x, width - x) / min(width * .065, 70));
        const pulse = (.5 + .5 * cos(TAU * x / width - sweep - .88 * z)) ** 6;
        const shimmer = .5 + .5 * cos(a + .35 * time);
        const weight = edge * rowFade * legibility(x, y, margin) * rise
          * (.37 + .155 * shimmer + .37 * pulse + .07 * z + .9 * spark);
        if (weight < .012) continue;
        const radius = (stacked ? .65 : .83) + .1 * z + .17 * pulse + .5 * min(spark, 1);
        const path = (spark > .3 ? glow : base)[min(LEVELS - 1, weight * LEVELS | 0)];
        path.moveTo(x + radius, y);
        path.arc(x, y, radius, 0, TAU);
      }
    }

    ctx.clearRect(0, 0, width, height);
    const [dim, hot] = light ? ['#135fa8', '#0a3a75'] : ['#74baff', '#e3f1ff'];
    for (let i = 0; i < LEVELS; i++) {
      ctx.globalAlpha = (i + .5) / LEVELS * (light ? .8 : 1);
      ctx.fillStyle = dim;
      ctx.fill(base[i]);
      ctx.fillStyle = hot;
      ctx.fill(glow[i]);
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    const elapsed = previous === null ? 0 : now - previous;
    if (previous !== null && elapsed < (stacked ? 32 : 15.6)) return;
    const dt = min(.065, elapsed / 1000);
    previous = now;
    time += dt;
    const follow = 1 - exp(-4.5 * dt);
    yaw += (pointerX - yaw) * follow;
    pitch += (pointerY - pitch) * follow;
    lens += (lensOn - lens) * follow;
    while (ripples.length && time - ripples[0].t > LIFE) ripples.shift();
    if (time > nextDrop) {
      drop(width * (.15 + random() * .8), axis, .7);
      nextDrop = time + 4 + random() * 4;
    }
    for (const s of signals) {
      s.x += s.speed * dt;
      if (s.x > width + 160) Object.assign(s, signal());
    }
    paint();
  }

  function update() {
    const enabled = width > 0 && height > 0;
    const playing = enabled && !reduce.matches && !document.hidden && inView;
    if (enabled) paint();
    field.classList.toggle('is-rendered', enabled);
    if (playing && !frame) {
      previous = null;
      frame = requestAnimationFrame(tick);
    } else if (!playing && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function resize() {
    const rect = field.getBoundingClientRect();
    const dpr = min(window.devicePixelRatio || 1, 2);
    const photo = portrait.getBoundingClientRect();
    const title = heading.getBoundingClientRect();
    stacked = title.top >= photo.bottom;
    const titleMid = title.top + title.height / 2;
    axis = (stacked ? .64 : .4) * (photo.top + photo.height / 2 - titleMid) + titleMid - rect.top;
    clearances = [eyebrow.getBoundingClientRect(), ...lines(heading), ...lines(subtitle),
      ...Array.from(tags, tag => tag.getBoundingClientRect())]
      .map(box => ({ left: box.left - rect.left, right: box.right - rect.left,
        top: box.top - rect.top, bottom: box.bottom - rect.top }));

    if (rect.width === width && rect.height === height && dpr === density) {
      if (!frame) paint();
      return;
    }
    width = rect.width;
    height = rect.height;
    density = dpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    update();
  }

  document.addEventListener('pointermove', event => {
    if (!frame || event.pointerType !== 'mouse') return;
    const box = field.getBoundingClientRect();
    lensX = event.clientX - box.left;
    lensY = event.clientY - box.top;
    lensOn = lensY >= 0 && lensY <= box.height ? 1 : 0;
    pointerX = lensOn * (lensX / box.width * 2 - 1);
    pointerY = lensOn * (lensY / box.height * 2 - 1);
  }, { passive: true });
  root.addEventListener('pointerleave', () => { pointerX = pointerY = lensOn = 0; });
  // A press on the hero, not on a link or control, sends a ripple.
  document.addEventListener('pointerdown', event => {
    if (!frame || event.target.closest?.('a, button, summary, input, label, select, textarea')) return;
    const box = field.getBoundingClientRect();
    const y = event.clientY - box.top;
    if (y >= 0 && y <= box.height) drop(event.clientX - box.left, y, 1);
  }, { passive: true });

  const sizes = new ResizeObserver(resize);
  for (const el of [field, intro, heading, portrait]) sizes.observe(el);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  }).observe(field);
  new MutationObserver(update).observe(root, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', update);
  reduce.addEventListener('change', update);
  resize();
}
