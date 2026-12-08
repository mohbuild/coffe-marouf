import { BarState } from '../bar3d';
import { ARC_SLOTS, clamp, lerp } from '../data';

export interface StormSeed {
  useActive: boolean;
  bitIdx: number;
  angle: number;
  ph: number;
  spin: number;
  sizeFactor: number;
}

function makeSeededStorm(): StormSeed[] {
  let s = 1337;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: 20 }, (_, i) => ({
    useActive: i < 14,
    bitIdx: Math.floor(rnd() * 5),
    angle: rnd() * Math.PI * 2,
    ph: i / 20 + rnd() * 0.03,
    spin: (rnd() > 0.5 ? 1 : -1) * (240 + rnd() * 140),
    sizeFactor: 0.7 + rnd() * 0.7,
  }));
}

export const STORM_SEEDS = makeSeededStorm();

export function solveBezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  let t = x;
  for (let i = 0; i < 6; i++) {
    const xt = ((ax * t + bx) * t + cx) * t - x;
    if (Math.abs(xt) < 1e-5) break;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-6) break;
    t -= xt / dx;
  }
  t = clamp(t, 0, 1);
  return ((ay * t + by) * t + cy) * t;
}

export function easeSineInOut(t: number): number {
  return -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;
}

export function mod5(n: number): number {
  return ((n % 5) + 5) % 5;
}

export function lerpBarState(a: BarState, b: BarState, t: number): BarState {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    h: lerp(a.h, b.h, t),
    rz: lerp(a.rz, b.rz, t),
    ry: lerp(a.ry, b.ry, t),
    rx: lerp(a.rx, b.rx, t),
    z: lerp(a.z, b.z, t),
    op: lerp(a.op, b.op, t),
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    shadow: lerp(a.shadow, b.shadow, t),
  };
}

export function getHeroMetrics(vw: number, vh: number, heroH: number) {
  const isCompact = vw < 1024;
  const u = isCompact
    ? Math.min(vw / 560, heroH / 980)
    : Math.min(vw / 1440, vh / 900);
  const cx = isCompact ? vw * 0.5 : vw * 0.29;
  const cy = isCompact ? heroH * 0.27 : heroH * 0.52;
  const spread = isCompact ? 0.90 : 0.86;
  return { u, cx, cy, spread, isCompact };
}

export function evalArc(
  j: number,
  k: number,
  now: number,
  vw: number,
  vh: number,
  heroH: number,
  reducedMotion: boolean,
): BarState {
  const { u, cx, cy, spread, isCompact } = getHeroMetrics(vw, vh, heroH);
  const ak = Math.min(4, Math.abs(k));
  const sign = k >= 0 ? 1 : -1;
  const i0 = Math.floor(ak);
  const i1 = Math.min(4, i0 + 1);
  const f = ak - i0;
  const s0 = ARC_SLOTS[i0];
  const s1 = ARC_SLOTS[i1];

  const rawDx = lerp(s0.dx, s1.dx, f);
  const dx = -rawDx * sign;
  const dy = lerp(s0.dy, s1.dy, f) * (isCompact ? 0.44 : 0.88);
  const hSlot = lerp(s0.h, s1.h, f) * (isCompact ? 0.80 : 1);
  let rz = lerp(s0.rz, s1.rz, f) * sign * (isCompact ? 0.65 : 1);
  const ry = Math.abs(k) < 0.05 ? lerp(6, s1.ry, f) : lerp(s0.ry, s1.ry, f) * sign;

  const x = cx + dx * u * spread;
  let y = cy + dy * u;
  const h = hSlot * u;
  const z = -Math.abs(k) * (isCompact ? 70 : 92) * u;
  const op = Math.abs(k) <= 1.85 ? 1 : clamp(1 - (Math.abs(k) - 1.85) / 0.55, 0, 1);

  if (!reducedMotion) {
    const b = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * j);
    y -= (0.5 * b + 0.5) * 6 * u;
    rz += 0.3 * b;
  }

  return { x, y, h, rz, ry, rx: 0, z, op, sx: 1, sy: 1, shadow: 1 };
}

export function computeTitleFontSize(name: string, vw: number, vh: number): number {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  if (!ctx) return 48;
  ctx.font = '900 100px "Poppins", "Cairo", sans-serif';

  if (vw >= 1024) {
    const u = Math.min(vw / 1440, vh / 900);
    const w = Math.max(1, ctx.measureText(name).width);
    return Math.min(54 * u, (515 * u * 100) / w);
  }

  const words = name.split(' ');
  const maxWordW = Math.max(1, ...words.map((wd) => ctx.measureText(wd).width));
  const isLandscape = vw > vh;
  const base = isLandscape ? 28 : clamp(vw * 0.086, 26, 42);
  return Math.min(base, ((vw - 40) * 100) / maxWordW);
}

export function buildTitleWordNodes(name: string, dir: number, instant: boolean) {
  const frag = document.createDocumentFragment();
  const words = name.split(' ');

  words.forEach((word, wIdx) => {
    const wSpan = document.createElement('span');
    wSpan.className = 'word';

    const inner = document.createElement('span');
    inner.className = 'word-in';
    inner.textContent = word;

    if (!instant) {
      inner.style.transform = `translateY(${dir >= 0 ? 110 : -110}%)`;
      inner.style.opacity = '0';
      inner.animate(
        [
          { transform: `translateY(${dir >= 0 ? 110 : -110}%)`, opacity: 0 },
          { transform: 'translateY(0%)', opacity: 1 },
        ],
        {
          duration: 520,
          delay: 90 + 60 * wIdx,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'forwards',
        },
      );
    }

    wSpan.appendChild(inner);
    frag.appendChild(wSpan);
    if (wIdx < words.length - 1) {
      frag.appendChild(document.createTextNode(' '));
    }
  });

  return frag;
}

export function formatArabicPrice(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return num
    .toFixed(2)
    .replace(/\d/g, (d) => digits[Number(d)]);
}

export function toArabicDigits(num: number | string): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}
