// Draws the Easter theme's pictures into ../assets, as stained glass
// (glass.mjs). HomeGlow ignores this folder; it is kept so the pictures can
// be redrawn.
//
//   node easter/source/draw.mjs
//
// The scene is Easter morning, 2400 x 480, along the bottom of the screen:
// the garden tomb about two-thirds across (x = 1560, clear of the dock), its
// stone rolled away and an angel sitting on it, light from the open door and
// a sunburst rising behind. The women come up the garden path from the left
// with their spices (with lamps, in the dark before dawn). Far off on the
// hill stand three small, empty crosses; the city walls beyond; an olive
// tree; Easter lilies in front. The story is told by its morning: there is
// no figure on a cross and nothing of the Passion itself.

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { came, ellipse, f, glass, place, seeded, shade, smooth } from './glass.mjs';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const save = (name, svg) => writeFileSync(join(ASSETS, name), `${svg}\n`);
const W = 2400, H = 480;

const PALETTE = {
  day: {
    lead: '#2b2420', rays: ['#f6c445', '#fbe3a0'], sun: '#fff4c8',
    far: '#b9a6c9', city: '#e3cfae', cross: '#6b4b3a',
    rock: '#c2a27a', door: '#fff3c6', linen: '#ffffff', stone: '#a59d90',
    robe: '#fbf8f0', wing: '#efc75e', halo: '#f6d77a', skin: '#f0c9a4',
    mid: '#7fa860', near: '#5a8a4a', path: '#e2c995', trunk: '#7a5a40', leaf: '#8aa874',
    jar: '#c48a3a', lily: '#fbf8ef', throat: '#f4d35e', stem: '#4f8a3e',
    women: [['#3d5fa8', '#c9707f'], ['#a8475c', '#efe2c4'], ['#6a4a9a', '#9cb98a']],
    lamp: null,
  },
  night: {
    lead: '#0c0b16', rays: ['#3a3f8a', '#b8963e'], sun: '#ffe9a8',
    far: '#2b2a5a', city: '#4a4570', cross: '#1f1a30',
    rock: '#56507a', door: '#ffe28a', linen: '#fff6d8', stone: '#5e5a78',
    robe: '#f1eefc', wing: '#d8b65a', halo: '#ffe08a', skin: '#c9a08a',
    mid: '#2c4a5e', near: '#1f3550', path: '#6a6288', trunk: '#3a2e3e', leaf: '#33525a',
    jar: '#9a6a32', lily: '#e8e6f6', throat: '#d9b84a', stem: '#2c5a4a',
    women: [['#2a3f78', '#8a4a5a'], ['#6e2f40', '#9a927c'], ['#463268', '#5a7a5a']],
    lamp: '#ffcf6a',
  },
};

const FAR = [[0, 300], [250, 286], [460, 254], [560, 236], [660, 254], [820, 290], [1000, 278], [1200, 292], [1400, 282], [1700, 290], [2000, 272], [2400, 292]];
const MID = [[0, 382], [300, 372], [600, 386], [900, 374], [1200, 382], [1400, 392], [1800, 394], [2100, 376], [2400, 386]];
const NEAR = [[0, 446], [400, 436], [800, 452], [1200, 454], [1600, 448], [2000, 438], [2400, 446]];
const yAt = (pts, x) => {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
// A band of ground: the smoothed line, closed along the bottom.
const land = (pts) => [...smooth([[-20, pts[0][1]], ...pts, [W + 20, pts[pts.length - 1][1]]], { closed: false, step: 30 }), [W + 20, H + 4], [-20, H + 4]];

// ---------------------------------------------------------------- pieces

function sunburst(c, rnd) {
  const cx = 1560, cy = 272, R = 236, n = 18;
  let s = '';
  for (let k = 0; k < n; k += 1) {
    const a0 = Math.PI + (k * Math.PI) / n, a1 = Math.PI + ((k + 1) * Math.PI) / n;
    const wedge = [[cx, cy]];
    for (let j = 0; j <= 4; j += 1) {
      const a = a0 + ((a1 - a0) * j) / 4, r = R * (k % 2 ? 0.86 : 1);
      wedge.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    s += glass(wedge, { color: c.rays[k % 2], size: 90, rnd, lead: c.lead });
  }
  s += glass(ellipse(cx, cy, 64, 64, 32), { color: c.sun, size: 44, rnd, lead: c.lead, jitter: 0.03 });
  return s;
}

function crosses(c, rnd) {
  let s = '';
  for (const [x, h] of [[512, 40], [560, 54], [608, 40]]) {
    const y = yAt(FAR, x) + 4, w = h * 0.13, arm = h * 0.34, ay = y - h * 0.72;
    const poly = [[x - w / 2, y], [x - w / 2, ay + w / 2], [x - arm, ay + w / 2], [x - arm, ay - w / 2], [x - w / 2, ay - w / 2], [x - w / 2, y - h],
      [x + w / 2, y - h], [x + w / 2, ay - w / 2], [x + arm, ay - w / 2], [x + arm, ay + w / 2], [x + w / 2, ay + w / 2], [x + w / 2, y]];
    s += glass(poly, { color: c.cross, size: 400, rnd, lead: c.lead, width: 2, outline: 1 });
  }
  return s;
}

function city(c, rnd) {
  const x0 = 830, x1 = 1110;
  const top = (x) => yAt(FAR, x) - 26;
  const wall = [[x0, yAt(FAR, x0) + 8]];
  for (let x = x0; x <= x1; x += 14) wall.push([x, top(x)], [x + 7, top(x)], [x + 7, top(x) + 5], [x + 14, top(x) + 5]);
  wall.push([x1, yAt(FAR, x1) + 8]);
  let s = glass(wall, { color: c.city, size: 46, rnd, lead: c.lead, width: 2.4 });
  for (const [x, h] of [[870, 52], [960, 40], [1060, 58]]) {
    const y = top(x) + 12;
    s += glass([[x - 12, y], [x - 12, y - h + 10], [x, y - h], [x + 12, y - h + 10], [x + 12, y]], { color: shade(c.city, -0.06), size: 400, rnd, lead: c.lead, width: 2.4 });
  }
  return s;
}

function tomb(c, rnd) {
  let s = '';
  const hill = smooth([[1320, 424, 's'], [1350, 360], [1400, 306], [1470, 278], [1560, 268], [1650, 276], [1724, 306], [1774, 356], [1806, 424, 's']], { step: 20 });
  s += glass(hill, { color: c.rock, size: 56, rnd, lead: c.lead, jitter: 0.07 });
  // The doorway, an arch, full of light; the folded linen inside.
  const door = [[1522, 424], ...smooth([[1522, 370], [1546, 342], [1574, 342], [1598, 370]], { closed: false, step: 8 }), [1598, 424]];
  s += glass(door, { color: c.door, size: 30, rnd, lead: c.lead, jitter: 0.03 });
  s += glass([[1534, 422], [1536, 410], [1566, 406], [1584, 410], [1586, 422]], { color: c.linen, size: 400, rnd, lead: c.lead, width: 2 });
  s += came('M1542 414 L1578 411', c.lead, 1.6);
  // The stone, rolled aside.
  s += glass(ellipse(1676, 380, 52, 50, 28), { color: c.stone, size: 34, rnd, lead: c.lead });
  s += came(`M${f(1676 - 34)} 380A34 32 0 1 1 ${f(1676 + 34)} 380A34 32 0 1 1 ${f(1676 - 34)} 380`, c.lead, 2);
  return s + angel(c, rnd, 1676, 332);
}

// The angel sitting on the stone, facing the women, one hand raised:
// "He is not here; for he is risen."
function angel(c, rnd, x, y) {
  const P = (pts) => place(smooth(pts, { step: 6 }), x, y, 1.15);
  let s = '';
  s += glass(P([[6, -44], [22, -76], [46, -98], [64, -100], [56, -82], [62, -72], [48, -60], [50, -48], [32, -38], [16, -28]]), { color: c.wing, size: 16, rnd, lead: c.lead, width: 2 });
  s += came(`M${f(x + 18 * 1.15)} ${f(y - 54 * 1.15)}L${f(x + 50 * 1.15)} ${f(y - 86 * 1.15)}M${f(x + 22 * 1.15)} ${f(y - 42 * 1.15)}L${f(x + 52 * 1.15)} ${f(y - 64 * 1.15)}`, c.lead, 1.8);
  s += glass(P([[-40, 30, 's'], [-38, 8], [-22, -2], [-18, -26], [-12, -46], [-4, -52], [8, -50], [14, -40], [16, -18], [22, 2], [28, 30, 's']]), { color: c.robe, size: 22, rnd, lead: c.lead, width: 2, jitter: 0.04 });
  s += glass(P([[-10, -46], [-22, -64], [-30, -88], [-23, -90], [-14, -70], [0, -48]]), { color: c.robe, size: 400, rnd, lead: c.lead, width: 2, jitter: 0.03 });
  s += glass(place(ellipse(-2, -66, 15, 15, 20), x, y, 1.15), { color: c.halo, size: 400, rnd, lead: c.lead, width: 2 });
  s += glass(place(ellipse(-3, -64, 8.5, 9.5, 16), x, y, 1.15), { color: c.skin, size: 400, rnd, lead: c.lead, width: 1.8 });
  s += came(`M${f(x - 20 * 1.15)} ${f(y - 30 * 1.15)}C${f(x - 12 * 1.15)} ${f(y - 10 * 1.15)} ${f(x - 22 * 1.15)} ${f(y + 10 * 1.15)} ${f(x - 16 * 1.15)} ${f(y + 30 * 1.15)}M${f(x + 6 * 1.15)} ${f(y - 30 * 1.15)}C${f(x + 4 * 1.15)} ${f(y - 6 * 1.15)} ${f(x + 12 * 1.15)} ${f(y + 10 * 1.15)} ${f(x + 10 * 1.15)} ${f(y + 30 * 1.15)}`, c.lead, 1.6);
  return s;
}

// One of the women: robed and veiled, walking right, holding spices (or, in
// the dark, a lamp) before her. (x, y) is between her feet.
function woman(c, rnd, x, y, s, [mantle, dress]) {
  const P = (pts) => place(smooth(pts, { step: 6 }), x, y, s);
  let g = '';
  g += glass(P([[26, 0, 's'], [-30, 0, 's'], [-28, -12], [-24, -40], [-20, -70], [-18, -94], [-14, -110], [-6, -120], [4, -122], [12, -118], [15, -110], [14, -100], [12, -92], [18, -84], [26, -76], [22, -64], [16, -52], [18, -30], [22, -12]]), { color: mantle, size: 20, rnd, lead: c.lead, width: 2 });
  g += glass(P([[6, -48, 's'], [16, -50], [19, -30], [23, -10], [24, 0, 's'], [4, 0, 's'], [2, -24]]), { color: dress, size: 18, rnd, lead: c.lead, width: 2 });
  g += glass(P([[5, -112], [12, -109], [13, -99], [9, -94], [4, -99]]), { color: c.skin, size: 400, rnd, lead: c.lead, width: 1.6 });
  g += came(`M${f(x - 10 * s)} ${f(y - 104 * s)}C${f(x - 14 * s)} ${f(y - 70 * s)} ${f(x - 12 * s)} ${f(y - 40 * s)} ${f(x - 16 * s)} ${f(y)}`, c.lead, 1.6);
  if (c.lamp) {
    // A small clay lamp, its flame, and its glow.
    g += `<circle cx="${f(x + 32 * s)}" cy="${f(y - 82 * s)}" r="${f(30 * s)}" fill="url(#lampglow)"/>`;
    g += glass(P([[22, -74], [40, -74], [36, -68], [26, -68]]), { color: c.jar, size: 400, rnd, lead: c.lead, width: 1.6 });
    g += glass(P([[34, -76], [37, -84], [40, -91], [42, -84], [40, -76]]), { color: c.lamp, size: 400, rnd, lead: c.lead, width: 1.4 });
  } else {
    g += glass(P([[24, -84], [34, -84], [37, -76], [35, -64], [25, -64], [22, -74]]), { color: c.jar, size: 400, rnd, lead: c.lead, width: 1.6 });
    g += came(`M${f(x + 23 * s)} ${f(y - 76 * s)}H${f(x + 36 * s)}`, c.lead, 1.2);
  }
  return g;
}

function olive(c, rnd, x, y) {
  let s = glass(smooth([[x - 14, y, 's'], [x - 8, y - 40], [x - 18, y - 74], [x - 6, y - 96], [x + 6, y - 90], [x + 2, y - 60], [x + 14, y - 30], [x + 16, y, 's']], { step: 8 }), { color: c.trunk, size: 26, rnd, lead: c.lead, width: 2.4 });
  for (const [dx, dy, rx, ry] of [[-60, -110, 54, 30], [10, -128, 60, 34], [70, -104, 50, 28], [-20, -150, 46, 26], [40, -160, 40, 24]]) {
    s += glass(ellipse(x + dx, y + dy, rx, ry, 22), { color: c.leaf, size: 30, rnd, lead: c.lead, width: 2.4, jitter: 0.08 });
  }
  return s;
}

function path(c, rnd) {
  const centre = smooth([[180, 486], [480, 438], [800, 414], [1100, 408], [1360, 414], [1560, 426]], { closed: false, step: 30 });
  const left = [], right = [];
  centre.forEach(([x, y], i) => {
    const t = i / (centre.length - 1), w = 120 * (1 - t) + 26 * t;
    const [nx, ny] = i < centre.length - 1 ? centre[i + 1] : centre[i - 1];
    const dx = (nx - x) * (i < centre.length - 1 ? 1 : -1), dy = (ny - y) * (i < centre.length - 1 ? 1 : -1), l = Math.hypot(dx, dy);
    left.push([x - (dy / l) * w / 2, y + (dx / l) * w / 2]);
    right.push([x + (dy / l) * w / 2, y - (dx / l) * w / 2]);
  });
  return glass([...left, ...right.reverse()], { color: c.path, size: 46, rnd, lead: c.lead });
}

// A clump of Easter lilies: long leaves, stems, white trumpets.
function lilies(c, rnd, x, y, n, flip = false) {
  let s = '';
  for (let k = 0; k < n; k += 1) {
    const sx = x + (flip ? -1 : 1) * k * 26, h = rnd.between(86, 126), lean = rnd.between(-10, 10);
    s += came(`M${f(sx)} ${y}Q${f(sx + lean)} ${f(y - h / 2)} ${f(sx + lean * 1.6)} ${f(y - h)}`, c.stem, 4.5);
    for (const [dir, dy] of [[1, 0], [-1, 14]]) {
      const tip = [sx + lean * 1.6, y - h + dy];
      const trumpet = [[0, -3], [18, -6], [30, -14], [37, -12], [34, -4], [42, 2], [34, 8], [37, 16], [30, 17], [18, 6], [0, 3]];
      s += glass(place(trumpet, tip[0], tip[1], 0.9, dir < 0), { color: c.lily, size: 400, rnd, lead: c.lead, width: 2, jitter: 0.03 });
      s += glass(place([[2, -2], [14, -3], [14, 3], [2, 2]], tip[0], tip[1], 0.9, dir < 0), { color: c.throat, size: 400, rnd, lead: c.lead, width: 1.4 });
      s += came(`M${f(tip[0] + dir * 14)} ${f(tip[1])}L${f(tip[0] + dir * 36)} ${f(tip[1] + 2)}`, c.lead, 1.2);
    }
    for (const side of [-1, 1]) {
      const lx = sx + side * 4;
      s += glass(smooth([[lx - side * 4, y, 's'], [lx + side * 22, y - 34], [lx + side * 42, y - 64, 's'], [lx + side * 12, y - 30], [lx + side * 8, y, 's']], { step: 6 }), { color: shade(c.stem, 0.08), size: 400, rnd, lead: c.lead, width: 1.8 });
    }
  }
  return s;
}

function scene(mode) {
  const c = PALETTE[mode];
  const rnd = seeded(mode === 'day' ? 330 : 331);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">`;
  if (c.lamp) s += `<defs><radialGradient id="lampglow"><stop offset="0" stop-color="${c.lamp}" stop-opacity="0.55"/><stop offset="1" stop-color="${c.lamp}" stop-opacity="0"/></radialGradient></defs>`;
  s += sunburst(c, rnd);
  s += glass(land(FAR), { color: c.far, size: 90, rnd, lead: c.lead });
  s += crosses(c, rnd) + city(c, rnd);
  s += glass(land(MID), { color: c.mid, size: 80, rnd, lead: c.lead });
  s += olive(c, rnd, 1210, yAt(MID, 1210) + 6);
  s += tomb(c, rnd);
  s += path(c, rnd);
  s += woman(c, rnd, 610, 432, 0.95, c.women[0]);
  s += woman(c, rnd, 690, 424, 0.9, c.women[1]);
  s += woman(c, rnd, 770, 418, 1, c.women[2]);
  s += glass(land(NEAR).map(([x, y]) => [x, y]), { color: c.near, size: 80, rnd, lead: c.lead });
  s += lilies(c, rnd, 120, 474, 4) + lilies(c, rnd, 2000, 470, 3) + lilies(c, rnd, 2290, 474, 3, true);
  return `${s}</svg>`;
}

// ---------------------------------------------------------------- small pictures

// A dove in flight, facing right, in white glass.
function dove(c) {
  const rnd = seeded(7);
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110">';
  s += glass(smooth([[60, 62], [44, 30], [40, 4, 's'], [62, 18], [84, 46], [88, 60]], { step: 5 }), { color: shade(c.robe, -0.04), size: 18, rnd, lead: c.lead, width: 2.4 });
  s += glass(smooth([[8, 64, 's'], [30, 62], [50, 66], [40, 76], [16, 78, 's']], { step: 5 }), { color: shade(c.robe, -0.06), size: 400, rnd, lead: c.lead, width: 2.4 });
  s += glass(smooth([[40, 70], [66, 58], [100, 56], [120, 50], [134, 54], [140, 62, 's'], [128, 66], [104, 76], [70, 82]], { step: 5 }), { color: c.robe, size: 22, rnd, lead: c.lead, width: 2.4, jitter: 0.03 });
  s += glass(smooth([[78, 60], [96, 30], [120, 14, 's'], [116, 36], [106, 58]], { step: 5 }), { color: shade(c.robe, -0.02), size: 18, rnd, lead: c.lead, width: 2.4 });
  s += glass([[139, 58], [152, 62], [140, 65]], { color: c.wing, size: 400, rnd, lead: c.lead, width: 1.6 });
  s += `<circle cx="131" cy="57" r="2.2" fill="${c.lead}"/>`;
  return `${s}</svg>`;
}

// A butterfly, wings open, in jewel glass.
function butterfly(c, upper, lower) {
  const rnd = seeded(11);
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80">';
  for (const flip of [false, true]) {
    s += glass(place(smooth([[2, -4], [18, -30], [40, -36], [44, -22], [30, -6]], { step: 4 }), 50, 40, 1, flip), { color: upper, size: 16, rnd, lead: c.lead, width: 2.2 });
    s += glass(place(smooth([[2, 2], [26, 6], [36, 20], [26, 32], [10, 26]], { step: 4 }), 50, 40, 1, flip), { color: lower, size: 16, rnd, lead: c.lead, width: 2.2 });
  }
  s += glass(ellipse(50, 42, 4, 18, 14), { color: c.trunk, size: 400, rnd, lead: c.lead, width: 1.6 });
  s += came('M48 24 Q42 12 36 8 M52 24 Q58 12 64 8', c.lead, 1.6);
  return `${s}</svg>`;
}

// The morning star, in gold glass with a glow (dark mode).
function morningStar(c) {
  const rnd = seeded(3);
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g"><stop offset="0.2" stop-color="#fff1c2" stop-opacity="0.6"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></radialGradient></defs>';
  s += '<circle cx="50" cy="50" r="50" fill="url(#g)"/>';
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4 - Math.PI / 2, r = k % 2 ? 22 : 38, b = Math.PI / 8;
    s += glass([[50, 50], [50 + Math.cos(a - b) * 9, 50 + Math.sin(a - b) * 9], [50 + Math.cos(a) * r, 50 + Math.sin(a) * r], [50 + Math.cos(a + b) * 9, 50 + Math.sin(a + b) * 9]], { color: k % 2 ? '#fbe3a0' : '#f6c445', size: 400, rnd, lead: c.lead, width: 1.8 });
  }
  s += glass(ellipse(50, 50, 7, 7, 14), { color: '#fffbe8', size: 400, rnd, lead: c.lead, width: 1.6 });
  return `${s}</svg>`;
}

// A card corner: a quarter rose window in jewel glass (top-left; mirrored).
function corner(c) {
  const rnd = seeded(5);
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">';
  const ring = (r0, r1, n, colors) => {
    for (let k = 0; k < n; k += 1) {
      const a0 = (k * Math.PI) / 2 / n, a1 = ((k + 1) * Math.PI) / 2 / n, pts = [];
      for (let j = 0; j <= 4; j += 1) pts.push([Math.cos(a0 + ((a1 - a0) * j) / 4) * r1, Math.sin(a0 + ((a1 - a0) * j) / 4) * r1]);
      for (let j = 4; j >= 0; j -= 1) pts.push([Math.cos(a0 + ((a1 - a0) * j) / 4) * r0, Math.sin(a0 + ((a1 - a0) * j) / 4) * r0]);
      s += glass(pts.map(([x, y]) => [x + 3, y + 3]), { color: colors[k % colors.length], size: 400, rnd, lead: c.lead, width: 2, jitter: 0.02 });
    }
  };
  ring(0, 16, 2, ['#f6c445', '#e9b23a']);
  ring(16, 30, 3, ['#b8323f', '#2f5ea8', '#b8323f']);
  ring(30, 40, 5, ['#6a9a58', '#f6c445', '#6a9a58', '#f6c445', '#6a9a58']);
  return `${s}</svg>`;
}

// ---------------------------------------------------------------- write

save('scene-day.svg', scene('day'));
save('scene-night.svg', scene('night'));
save('dove.svg', dove(PALETTE.day));
save('butterfly-gold.svg', butterfly(PALETTE.day, '#f6c445', '#e08a3a'));
save('butterfly-blue.svg', butterfly(PALETTE.day, '#5a8ad6', '#8e6ac8'));
save('morning-star.svg', morningStar({ lead: '#7a5a1a' }));
save('corner-day.svg', corner(PALETTE.day));
save('corner-night.svg', corner({ lead: '#d9b45a' }));
