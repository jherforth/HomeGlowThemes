// Stained glass from shapes. A region is a polygon; it is cut into panes by
// random straight lines, each pane a slightly different shade of the
// region's color, and every pane and region is outlined in lead.

export const f = (n) => Math.round(n * 10) / 10;

export function seeded(seed) {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { random, between: (a, b) => a + random() * (b - a) };
}

// Points along a smooth closed (or open) curve through `pts`, Catmull-Rom
// style; a point [x, y, 's'] is a sharp corner. `step` is the spacing.
export function smooth(pts, { closed = true, step = 12 } = {}) {
  const n = pts.length;
  const P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = p1[2] === 's' ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] === 's' ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    const k = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j += 1) {
      const t = j / k, u = 1 - t;
      out.push([
        u ** 3 * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * p2[0],
        u ** 3 * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * p2[1],
      ]);
    }
  }
  if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]);
  return out;
}

/** Points around an ellipse. */
export const ellipse = (cx, cy, rx, ry, n = 24) => Array.from({ length: n }, (_, k) => [cx + rx * Math.cos((2 * Math.PI * k) / n), cy + ry * Math.sin((2 * Math.PI * k) / n)]);

/** A polygon moved, scaled and optionally mirrored. */
export const place = (poly, x, y, s = 1, flip = false) => poly.map(([px, py]) => [x + (flip ? -px : px) * s, y + py * s]);

const area = (poly) => {
  let a = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length];
    a += x0 * y1 - x1 * y0;
  }
  return Math.abs(a) / 2;
};

// The two sides of a polygon cut by the line through `p` with normal `nrm`.
function cut(poly, p, nrm) {
  const side = (v) => (v[0] - p[0]) * nrm[0] + (v[1] - p[1]) * nrm[1];
  const a = [], b = [];
  for (let i = 0; i < poly.length; i += 1) {
    const v = poly[i], w = poly[(i + 1) % poly.length], sv = side(v), sw = side(w);
    (sv >= 0 ? a : b).push(v);
    if ((sv >= 0) !== (sw >= 0)) {
      const t = sv / (sv - sw), x = [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t];
      a.push(x);
      b.push(x);
    }
  }
  return [a, b];
}

/** A region cut into panes of about `size` across. */
export function panes(poly, size, rnd, depth = 0) {
  if (area(poly) < size * size || depth > 12 || poly.length < 3) return [poly];
  const xs = poly.map((v) => v[0]), ys = poly.map((v) => v[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const cx = xs.reduce((s, v) => s + v, 0) / xs.length, cy = ys.reduce((s, v) => s + v, 0) / ys.length;
  // Cut across the longer side, at a slant.
  const a = (w > h ? 0 : Math.PI / 2) + rnd.between(-0.6, 0.6);
  const p = [cx + rnd.between(-0.2, 0.2) * w, cy + rnd.between(-0.2, 0.2) * h];
  const [l, r] = cut(poly, p, [Math.cos(a), Math.sin(a)]);
  if (l.length < 3 || r.length < 3) return [poly];
  return [...panes(l, size, rnd, depth + 1), ...panes(r, size, rnd, depth + 1)];
}

// Colors.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
function toHsl([r, g, b]) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function toHex([h, s, l]) {
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const ch = (t) => {
    const tt = (t + 1) % 1;
    const v = tt < 1 / 6 ? p + (q - p) * 6 * tt : tt < 1 / 2 ? q : tt < 2 / 3 ? p + (q - p) * (2 / 3 - tt) * 6 : p;
    return Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  };
  return `#${ch(h + 1 / 3)}${ch(h)}${ch(h - 1 / 3)}`;
}
/** A shade of `color`: lightness moved by `dl`, hue by `dh` (turns). */
export function shade(color, dl, dh = 0) {
  const [h, s, l] = toHsl(hex(color));
  return toHex([(h + dh + 1) % 1, s, Math.max(0, Math.min(1, l + dl))]);
}

const d = (poly) => `M${poly.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;

/**
 * A region of glass: `poly`, cut into panes about `size` across, each a
 * shade of `color` (or a color from `colors`, by turns). `lead` is the lead's
 * color; `width` its width between panes, the outline a little heavier.
 */
export function glass(poly, { color, colors = null, size = 60, rnd, lead, width = 3, jitter = 0.06, outline = 1.5 }) {
  let s = '';
  panes(poly, size, rnd).forEach((pane, i) => {
    const base = colors ? colors[i % colors.length] : color;
    s += `<path d="${d(pane)}" fill="${shade(base, rnd.between(-jitter, jitter), rnd.between(-0.012, 0.012))}" stroke="${lead}" stroke-width="${width}" stroke-linejoin="round"/>`;
  });
  s += `<path d="${d(poly)}" fill="none" stroke="${lead}" stroke-width="${f(width * outline)}" stroke-linejoin="round"/>`;
  return s;
}

/** A lead line only, for details drawn across glass (folds, petals' veins). */
export const came = (path, lead, width = 3) => `<path d="${path}" fill="none" stroke="${lead}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
