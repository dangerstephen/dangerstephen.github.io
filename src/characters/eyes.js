// Eyes that follow you. Each one hangs on a spring: tight while you move, loose when you let go, so it wobbles back.
// Done by hand because a CSS transition starts over with every movement, and then the eye never catches your finger.

// how strongly it pulls, and how fast it calms down
export const FOLLOW = [900, 52];
export const GLANCE = [130, 21];
export const WOBBLE = [210, 6];

// Where each creature's eye rests in its drawing, and how far it can be pulled.
export const EYES = {
  me: { home: [137, 215], limit: [40, 17] },
  os: { home: [124, 206], limit: [50, 38] },
};

const springs = new Map(); // element: { x, y, vx, vy, tx, ty, pull, calm, moving }
let frame = 0;
let then = 0;

const calmMode = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const draw = (el, s) => {
  el.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px)`;
};
const spring = (el) => {
  if (!springs.has(el)) springs.set(el, { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
  return springs.get(el);
};

function step(now) {
  const time = Math.min(0.05, (now - then) / 1000);
  then = now;
  let busy = false;
  springs.forEach((s, el) => {
    if (!el.isConnected) return springs.delete(el);
    if (!s.moving) return;
    for (let left = time; left > 0; left -= 1 / 240) {
      const t = Math.min(left, 1 / 240);
      s.vx += (s.pull * (s.tx - s.x) - s.calm * s.vx) * t;
      s.vy += (s.pull * (s.ty - s.y) - s.calm * s.vy) * t;
      s.x += s.vx * t;
      s.y += s.vy * t;
    }
    s.moving = Math.hypot(s.vx, s.vy) > 0.6 || Math.hypot(s.tx - s.x, s.ty - s.y) > 0.08;
    if (!s.moving) Object.assign(s, { x: s.tx, y: s.ty, vx: 0, vy: 0 });
    draw(el, s);
    busy = busy || s.moving;
  });
  frame = busy ? requestAnimationFrame(step) : 0;
}

// Look over there.
export function aim(el, x, y, [pull, calm] = FOLLOW) {
  const s = spring(el);
  Object.assign(s, { tx: x, ty: y, pull, calm, moving: true });
  if (calmMode()) {
    Object.assign(s, { x, y, vx: 0, vy: 0, moving: false });
    return draw(el, s);
  }
  if (frame) return;
  then = performance.now();
  frame = requestAnimationFrame(step);
}

// Someone is holding it: be exactly here, and remember the speed for when they let go.
export function hold(el, x, y) {
  const s = spring(el);
  const now = performance.now();
  const time = Math.max(8, now - (s.held || 0)) / 1000;
  const speed = (to, from) => Math.max(-900, Math.min(900, (to - from) / time));
  Object.assign(s, { vx: speed(x, s.x), vy: speed(y, s.y), x, y, tx: x, ty: y, held: now, moving: false });
  draw(el, s);
}

// Sticks to the finger at first, then gives less and less.
export const stretch = (distance, limit) => limit * Math.tanh(distance / limit);
