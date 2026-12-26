// The first screen: one minaret stays in place while the day passes around it.
import house from './house.js';
import photos from './photos.json';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const mins = (c) => { const [h, m] = c.split(':').map(Number); return h * 60 + m; };

export function startDay() {
  const section = document.querySelector('.day');
  const screen = section.querySelector('.day-screen');
  const layers = [...section.querySelectorAll('.day-photo')];
  const lines = [...section.querySelectorAll('[data-line]')];
  const clock = section.querySelector('.day-clock');
  const bar = document.querySelector('.bar');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const days = house.day;
  const upright = matchMedia('(max-aspect-ratio: 4/5)'); // the same test is in render.js
  let W, H, phone, rest, size, towers, target = 0, now = -1, running = false;

  // Photos 2, 3, 4 load after the first one, so the first screen opens fast.
  const loadRest = () => section.querySelectorAll('[data-srcset]').forEach((el) => {
    el.srcset = el.dataset.srcset; delete el.dataset.srcset;
    if (el.dataset.src) { el.src = el.dataset.src; delete el.dataset.src; }
  });
  if (document.readyState === 'complete') loadRest(); else addEventListener('load', loadRest, { once: true });

  // Place photo i so that its tower stands at X,Y and is `tower` pixels wide,
  // but always cover the screen and never go above the photo's own pixels.
  function frame(i, X, Y, tower) {
    const { x, y, w: tw } = towers[i];
    const ratio = size[i].width / size[i].height;
    const cover = Math.max(W, H * ratio);
    const need = Math.max(X / x, (W - X) / (1 - x), (Y / y) * ratio, ((H - Y) / (1 - y)) * ratio);
    const top = Math.max(cover, size[i].width / devicePixelRatio);
    const w = Math.min(Math.max(need, tower / tw), top);
    const h = w / ratio;
    return { w, l: clamp(X - x * w, W - w, 0), t: clamp(Y - y * h, H - h, 0) };
  }
  function place(i, f) {
    const s = f.w / layers[i].offsetWidth;
    layers[i].style.transform = `translate3d(${f.l}px,${f.t}px,0) scale(${s})`;
  }

  function measure() {
    W = screen.clientWidth; H = screen.clientHeight; phone = upright.matches;
    // Phones show an upright crop of each photo, so the tower is elsewhere in it.
    size = days.map((d) => (phone && photos[d.photo].phone) || photos[d.photo]);
    towers = days.map((d, i) => {
      const full = photos[d.photo].width, { left = 0, width } = size[i];
      return { x: (d.tower.x * full - left) / width, y: d.tower.y, w: (d.tower.w * full) / width };
    });
    rest = days.map((d, i) => {
      const r = phone ? d.restPhone : d.rest;
      const X = r.x * W, Y = r.y * H;
      const f = frame(i, X, Y, 0);
      const ratio = size[i].width / size[i].height;
      layers[i].style.width = `${f.w}px`; // drawn at rest size, so rest is pixel-sharp
      layers[i].style.height = `${f.w / ratio}px`;
      return { X: f.l + towers[i].x * f.w, Y: f.t + towers[i].y * (f.w / ratio), S: f.w * towers[i].w, f };
    });
    now = -1; scroll();
  }

  const HOLD = 0.2; // share of every step where the picture rests
  function draw(p) {
    const n = days.length - 1;
    const at = clamp(p) * (n + HOLD);
    const i = Math.min(Math.floor(Math.max(at - HOLD, 0)), n - 1);
    const t = clamp((at - HOLD - i) / (1 - HOLD));
    const k = ease(clamp(t));
    const fade = ease(clamp((t - 0.5) / 0.34));
    const a = rest[i], b = rest[i + 1];

    layers.forEach((el, j) => {
      el.style.visibility = (j === i && fade < 1) || (j === i + 1 && fade > 0) ? 'visible' : 'hidden';
      el.style.opacity = j === i + 1 ? fade : 1;
    });
    if (still.matches) { place(i, a.f); place(i + 1, b.f); }
    else {
      const X = mix(a.X, b.X, k), Y = mix(a.Y, b.Y, k), S = mix(a.S, b.S, k);
      if (fade < 1) place(i, t ? frame(i, X, Y, S) : a.f);
      if (fade > 0) place(i + 1, t < 1 ? frame(i + 1, X, Y, S) : b.f);
    }

    const shown = fade > 0.5 ? i + 1 : i;
    screen.dataset.text = bar.dataset.text = days[shown].text;
    screen.classList.toggle('later', at > HOLD * 1.4);
    lines.forEach((el, j) => {
      const on = j === i ? 1 - clamp((t - 0.2) / 0.22) : j === i + 1 ? clamp((t - 0.74) / 0.22) : 0;
      el.style.opacity = on; el.style.visibility = on ? 'visible' : 'hidden';
    });
    const m = Math.round(mix(mins(days[i].clock), mins(days[i + 1].clock), t) / 5) * 5;
    clock.textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  }

  function tick() {
    now = now < 0 || still.matches ? target : now + (target - now) * 0.16;
    if (Math.abs(target - now) < 0.0004) now = target;
    draw(now);
    if (now !== target) requestAnimationFrame(tick); else running = false;
  }
  function scroll() {
    const r = section.getBoundingClientRect();
    target = clamp(-r.top / (r.height - H));
    if (!running && now !== target) { running = true; requestAnimationFrame(tick); }
  }
  measure();
  screen.classList.add('ready');
  addEventListener('scroll', scroll, { passive: true });
  new ResizeObserver(measure).observe(screen);
  still.addEventListener('change', measure);
}
