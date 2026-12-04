// Draws the Christmas theme's pictures into ../assets: the nativity scene
// (one per mode), the Star of Bethlehem, the angel and the sparkles.
// HomeGlow ignores this folder; it is kept so the pictures can be redrawn.
//
//   node christmas/source/draw.mjs
//
// The scene is 2400 x 480, drawn as a silhouette card: far hills with
// Bethlehem and the Magi, the stable in the middle, shepherds and their flock
// on the hills in front. HomeGlow shows it along the bottom of the screen,
// covering the width, so the stable stays centered and narrow screens lose
// the edges first.

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const save = (name, svg) => writeFileSync(join(ASSETS, name), `${svg}\n`);

const f = (n) => Math.round(n * 10) / 10;
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const between = (a, b) => a + rnd() * (b - a);

// A smooth outline through points; [x, y, 's'] marks a sharp corner.
function outline(pts, closed = true) {
  const n = pts.length;
  const P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = p1[2] === 's' ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] === 's' ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}
const at = (x, y, s = 1, flip = false) => `translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`;

// ---------------------------------------------------------------- figures
// Local coordinates: feet on y = 0, up is negative.

// Mary, kneeling, facing right, veiled, hands together.
const MARY = [
  [46, 0, 's'], [-50, 0, 's'], [-52, -14], [-46, -44], [-38, -72], [-32, -92], [-26, -110], [-14, -122],
  [2, -125], [13, -118], [16, -110, 's'], [18, -106], [22, -99, 's'], [19, -96], [20, -92], [16, -88],
  [12, -86], [17, -82, 's'], [23, -79], [33, -93, 's'], [35, -87], [29, -68], [27, -54], [42, -40],
  [50, -18], [50, -6],
];
const MARY_HEAD = [4, -108];

// Joseph, standing, facing left, headcloth and beard, a hand on his staff.
const JOSEPH = [
  [-32, 0, 's'], [36, 0, 's'], [34, -30], [30, -80], [28, -125], [26, -148], [22, -158], [22, -172],
  [14, -186], [0, -192], [-12, -187], [-15, -180, 's'], [-16, -175], [-22, -169, 's'], [-17, -166],
  [-18, -160], [-20, -152], [-15, -143], [-18, -138], [-32, -128], [-42, -124, 's'], [-42, -116],
  [-30, -112], [-24, -100], [-26, -60], [-30, -20],
];
const JOSEPH_HEAD = [-2, -176];
const STAFF = 'M-44 4 C-45 -80 -43 -150 -47 -212';

// A shepherd, standing, facing left, face turned up to the star.
const SHEPHERD = [
  [-28, 0, 's'], [30, 0, 's'], [27, -50], [25, -100], [23, -130], [19, -146], [21, -153], [17, -167],
  [7, -177], [-5, -178], [-13, -172, 's'], [-18, -170], [-23, -165, 's'], [-19, -161], [-18, -154],
  [-14, -147], [-20, -139], [-34, -126], [-40, -120, 's'], [-36, -113], [-24, -110], [-20, -90],
  [-24, -40], [-26, -14],
];
const CROOK = 'M-40 4 L-40 -196 C-40 -222 -66 -224 -67 -204 C-67 -197 -62 -194 -58 -196';

// A shepherd kneeling in wonder, facing left.
const KNEELER = [
  [-46, 0, 's'], [46, 0, 's'], [48, -14], [40, -40], [32, -72], [27, -96], [23, -110], [12, -121],
  [-2, -123], [-11, -117], [-14, -110, 's'], [-19, -104, 's'], [-16, -101], [-16, -92], [-12, -87],
  [-16, -84], [-28, -97, 's'], [-31, -91], [-24, -74], [-28, -55], [-42, -40], [-50, -18], [-50, -6],
];

// A shepherd boy, facing left, pointing up at the star.
const BOY = [
  [-22, 0, 's'], [24, 0, 's'], [21, -40], [19, -80], [17, -100], [14, -110], [14, -119], [8, -129],
  [-2, -131], [-10, -125], [-12, -117, 's'], [-17, -111, 's'], [-12, -108], [-12, -102], [-8, -99],
  [-12, -97], [-22, -112], [-33, -133], [-40, -148, 's'], [-34, -147], [-25, -128], [-14, -110],
  [-12, -92], [-16, -60], [-20, -20],
];

// The ox, lying down, facing right, horns up.
const OX = [
  [-64, 0, 's'], [58, 0, 's'], [62, -12], [68, -24], [84, -28], [92, -36], [88, -46], [78, -56],
  [74, -62], [82, -78, 's'], [70, -68], [62, -66], [56, -72, 's'], [52, -64], [40, -60], [10, -62],
  [-30, -60], [-58, -50], [-68, -30],
];

// The donkey, standing, facing left, long ears.
const DONKEY = [
  [-46, 0, 's'], [-38, 0, 's'], [-36, -40], [-10, -46], [30, -46], [34, -30], [32, 0, 's'], [40, 0, 's'],
  [44, -30], [52, -56], [50, -76], [-20, -82], [-46, -100], [-54, -110], [-50, -136, 's'], [-58, -114],
  [-62, -134, 's'], [-64, -112], [-72, -104], [-86, -86], [-82, -78, 's'], [-66, -80], [-50, -74],
  [-44, -58], [-44, -30],
];

// A camel with a crowned rider, facing left: one of the Magi.
const CAMEL = [
  [-36, 0, 's'], [-30, 0, 's'], [-28, -38], [-10, -44], [18, -44], [24, -36], [24, 0, 's'], [30, 0, 's'],
  [34, -40], [36, -56], [26, -66], [16, -78], [14, -92], [12, -100], [10, -108], [8, -118, 's'],
  [4, -112, 's'], [2, -120, 's'], [-2, -112, 's'], [-4, -118, 's'], [-6, -108], [-8, -102], [-8, -94],
  [-18, -86], [-20, -82, 's'], [-10, -80], [-14, -74], [-26, -66], [-42, -76], [-52, -88],
  [-50, -95, 's'], [-57, -90], [-70, -84], [-70, -78, 's'], [-56, -76], [-40, -60], [-36, -46],
  [-38, -30],
];

const figure = (pts, x, y, color, s = 1, flip = false) => `<path transform="${at(x, y, s, flip)}" d="${outline(pts)}" fill="${color}"/>`;

function sheep(x, y, s, flip, grazing, color) {
  let g = `<g transform="${at(x, y, s, flip)}" fill="${color}">`;
  g += '<ellipse cx="0" cy="-26" rx="28" ry="14"/>';
  for (let k = 0; k <= 10; k += 1) {
    const a = Math.PI + (k * Math.PI) / 10;
    g += `<circle cx="${f(27 * Math.cos(a))}" cy="${f(-26 + 13 * Math.sin(a))}" r="${f(between(6.5, 8.5))}"/>`;
  }
  for (const lx of [-19, -10, 9, 18]) g += `<rect x="${lx}" y="-16" width="4" height="16" rx="1.5"/>`;
  g += grazing
    ? '<ellipse cx="31" cy="-12" rx="9" ry="6" transform="rotate(50 31 -12)"/><ellipse cx="27" cy="-22" rx="5" ry="2" transform="rotate(20 27 -22)"/>'
    : '<ellipse cx="33" cy="-33" rx="9.5" ry="6" transform="rotate(18 33 -33)"/><ellipse cx="27" cy="-37" rx="5.5" ry="2.2" transform="rotate(-25 27 -37)"/>';
  return `${g}</g>`;
}

// A date palm: a curved, tapering trunk and drooping fronds with leaflets.
function palm(x, y, h, lean, color) {
  const tx = x + lean * h, ty = y - h, mx = x + lean * h * 0.25, my = y - h * 0.5;
  let g = `<g fill="${color}" stroke="${color}"><path stroke="none" d="M${f(x - 8)} ${y} Q${f(mx - 5)} ${f(my)} ${f(tx - 3)} ${f(ty)} L${f(tx + 3)} ${f(ty)} Q${f(mx + 5)} ${f(my)} ${f(x + 8)} ${y} Z"/>`;
  for (let k = 0; k < 8; k += 1) {
    const a = (Math.PI / 180) * (-190 + k * 30 + between(-10, 10));
    const L = h * between(0.36, 0.5);
    const tip = [tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.6 + L * 0.45];
    const c = [tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - L * 0.12];
    g += `<path stroke-width="3" fill="none" stroke-linecap="round" d="M${f(tx)} ${f(ty)} Q${f(c[0])} ${f(c[1])} ${f(tip[0])} ${f(tip[1])}"/>`;
    let leaves = '';
    for (let t = 0.15; t < 0.97; t += 0.07) {
      const px = (1 - t) ** 2 * tx + 2 * (1 - t) * t * c[0] + t * t * tip[0];
      const py = (1 - t) ** 2 * ty + 2 * (1 - t) * t * c[1] + t * t * tip[1];
      const dx = 2 * (1 - t) * (c[0] - tx) + 2 * t * (tip[0] - c[0]);
      const dy = 2 * (1 - t) * (c[1] - ty) + 2 * t * (tip[1] - c[1]);
      const len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
      const l = 15 * (1 - t * 0.6) * (h / 160);
      for (const side of [-1, 1]) {
        const nx = -uy * side, ny = ux * side;
        leaves += `M${f(px)} ${f(py)}l${f((nx * 0.8 + ux * 0.6) * l)} ${f((ny * 0.8 + uy * 0.6) * l + l * 0.35)}`;
      }
    }
    g += `<path stroke-width="1.8" fill="none" stroke-linecap="round" d="${leaves}"/>`;
  }
  g += `<circle cx="${f(tx)}" cy="${f(ty + 3)}" r="${f(h / 40)}" stroke="none"/>`;
  return `${g}</g>`;
}

// ---------------------------------------------------------------- the land
const W = 2400, H = 480;
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const hazeY = (x) => 322 + 14 * Math.sin(x / 230 + 1) - 16 * bump(x, 1500, 500);
const farY = (x) => 352 - 72 * bump(x, 430, 240) - 34 * bump(x, 2060, 380) + 8 * Math.sin(x / 170) + 4 * Math.sin(x / 61);
const midY = (x) => 444 - 6 * bump(x, 1200, 380) - 30 * bump(x, 660, 230) - 26 * bump(x, 1760, 260) + 3 * Math.sin(x / 90);
const nearY = (x) => 458 - 50 * bump(x, 1930, 330) - 24 * bump(x, 420, 260) + 2 * Math.sin(x / 40);
const land = (fn, color) => {
  let d = `M0 ${H}`;
  for (let x = 0; x <= W; x += 8) d += `L${x} ${f(fn(x))}`;
  return `<path d="${d}L${W} ${H}Z" fill="${color}"/>`;
};

function bethlehem(c) {
  let houses = '', windows = '';
  const win = (x, y) => { windows += `<rect x="${f(x)}" y="${f(y)}" width="4" height="6" rx="1"/>`; };
  for (let x = 210; x < 660;) {
    const w = between(22, 50);
    const h = between(20, 52) * (0.55 + 0.7 * bump(x + w / 2, 430, 150));
    const base = farY(x + w / 2) + 10, top = base - h;
    houses += `<rect x="${f(x)}" y="${f(top)}" width="${f(w)}" height="${f(h + 14)}"/>`;
    const roof = rnd();
    if (roof < 0.22) houses += `<path d="M${f(x + w * 0.12)} ${f(top)} A${f(w * 0.38)} ${f(w * 0.38)} 0 0 1 ${f(x + w * 0.88)} ${f(top)} Z"/><rect x="${f(x + w / 2 - 1)}" y="${f(top - w * 0.38 - 7)}" width="2" height="8"/>`;
    else if (roof < 0.5) for (let p = x; p < x + w - 4; p += 8) houses += `<rect x="${f(p)}" y="${f(top - 4)}" width="4" height="5"/>`;
    for (let k = 0; k < Math.floor(w / 13); k += 1) if (rnd() < 0.5) win(x + 5 + k * 13, top + 7 + rnd() * Math.max(2, h * 0.45));
    x += w * between(0.7, 1);
  }
  // A tower with a dome over the town.
  const tx = 468, tb = farY(tx) + 6;
  houses += `<rect x="${tx}" y="${f(tb - 118)}" width="20" height="124"/><path d="M${tx - 2} ${f(tb - 118)} A12 12 0 0 1 ${tx + 22} ${f(tb - 118)} Z"/><rect x="${tx + 9}" y="${f(tb - 142)}" width="2" height="14"/>`;
  win(tx + 8, tb - 104); win(tx + 8, tb - 80);
  return `<g fill="${c.far}">${houses}</g><g fill="${c.window}" opacity="${c.windowOpacity}">${windows}</g>`;
}

function stable(c) {
  const L = 1000, R = 1400, top = 232, floor = 440, cx = 1200;
  let s = `<rect x="${L + 6}" y="${top}" width="${R - L - 12}" height="${floor - top}" fill="url(#inside)"/>`;
  for (let x = L + 22; x < R - 10; x += 24) s += `<path d="M${x} ${top + 10}V${floor}" stroke="${c.plank}" stroke-width="2" opacity="0.35"/>`;
  s += `<path d="M${L} 330H${R}" stroke="${c.plank}" stroke-width="5" opacity="0.4"/>`;
  // The gable, with a round window letting the light out.
  s += `<path d="M${L - 4} ${top} L${cx} 152 L${R + 4} ${top} Z" fill="${c.figure}"/>`;
  s += `<circle cx="${cx}" cy="198" r="13" fill="#f9cf6e"/><path d="M${cx - 13} 198H${cx + 13}M${cx} 185V211" stroke="${c.figure}" stroke-width="2.5"/>`;
  // The ox and the donkey, warm shadows in the lamplight.
  s += figure(OX, 1112, floor, c.animal, 0.86, true);
  s += figure(DONKEY, 1296, floor, c.animal, 0.9, true);
  s += `<rect x="${R - 76}" y="410" width="54" height="30" rx="6" fill="${c.animal}"/>`;
  // Straw on the floor.
  let straw = '';
  for (let x = L + 10; x < R - 10; x += 5) {
    const a = between(-1, 1), l = between(5, 12);
    straw += `M${f(x)} ${floor}l${f(Math.sin(a) * l)} ${f(-Math.cos(a) * l)}`;
  }
  s += `<path d="${straw}" stroke="${c.straw}" stroke-width="1.5" opacity="0.8"/>`;
  // Halos, then Mary and Joseph.
  s += `<circle cx="${1118 + MARY_HEAD[0]}" cy="${floor + MARY_HEAD[1]}" r="20" fill="none" stroke="${c.halo}" stroke-width="2.5" opacity="0.85"/>`;
  s += `<circle cx="${1292 + JOSEPH_HEAD[0]}" cy="${floor + JOSEPH_HEAD[1]}" r="21" fill="none" stroke="${c.halo}" stroke-width="2.5" opacity="0.85"/>`;
  s += figure(MARY, 1118, floor, c.figure);
  s += `<g transform="${at(1292, floor)}"><path d="${STAFF}" stroke="${c.figure}" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
  s += figure(JOSEPH, 1292, floor, c.figure);
  // The manger, its straw catching the light, and the child.
  s += `<path d="M1150 398 L1250 398 L1238 420 L1162 420 Z" fill="${c.figure}"/>`;
  s += `<path d="M1160 416 L1182 ${floor} M1182 416 L1158 ${floor} M1218 416 L1242 ${floor} M1240 416 L1216 ${floor}" stroke="${c.figure}" stroke-width="5" stroke-linecap="round"/>`;
  let hay = '';
  for (let x = 1150; x <= 1250; x += 3) {
    const a = between(-0.9, 0.9), l = between(4, 11);
    hay += `M${x} 399l${f(Math.sin(a) * l)} ${f(-Math.cos(a) * l)}`;
  }
  s += `<path d="${hay}" stroke="#f3c868" stroke-width="1.6" stroke-linecap="round"/>`;
  s += '<circle cx="1200" cy="388" r="90" fill="url(#holy)"/>';
  s += '<ellipse cx="1204" cy="392" rx="25" ry="8.5" fill="#fff8e6"/><path d="M1186 392 Q1204 386 1224 391" stroke="#ead9b4" stroke-width="1.2" fill="none"/>';
  s += '<circle cx="1180" cy="388" r="8" fill="#ffefd2"/><circle cx="1180" cy="388" r="13" fill="none" stroke="#ffd36a" stroke-width="2"/>';
  // Posts, beam, braces, the thatched roof and a lantern.
  s += `<g fill="${c.figure}"><rect x="${L - 8}" y="${top}" width="16" height="${floor - top}"/><rect x="${R - 8}" y="${top}" width="16" height="${floor - top}"/>`;
  s += `<rect x="${L - 18}" y="${top - 6}" width="${R - L + 36}" height="12"/></g>`;
  s += `<path d="M${L + 6} ${top + 44} L${L + 46} ${top + 6} M${R - 6} ${top + 44} L${R - 46} ${top + 6}" stroke="${c.figure}" stroke-width="7"/>`;
  s += `<path d="M${L - 64} ${top + 32} L${cx} 132 L${R + 64} ${top + 32} L${R + 46} ${top + 40} L${cx} 156 L${L - 46} ${top + 40} Z" fill="${c.figure}"/>`;
  let fringe = '';
  for (const [x0, y0, x1, y1] of [[L - 64, top + 32, cx, 132], [cx, 132, R + 64, top + 32]]) {
    for (let t = 0.02; t < 1; t += 0.012) {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + 2;
      fringe += `M${f(x)} ${f(y)}l${f(between(-2, 2))} ${f(between(-9, -3))}`;
    }
  }
  s += `<path d="${fringe}" stroke="${c.figure}" stroke-width="2.2" stroke-linecap="round"/>`;
  let eave = '';
  for (let x = L - 60; x <= R + 60; x += 4) {
    const y = top + 32 + (x < L - 40 || x > R + 40 ? 0 : 6);
    if (x < L - 40 || x > R + 40) eave += `M${x} ${y}l${f(between(-1.5, 1.5))} ${f(between(5, 12))}`;
  }
  s += `<path d="${eave}" stroke="${c.figure}" stroke-width="2" stroke-linecap="round"/>`;
  s += `<circle cx="1050" cy="290" r="34" fill="url(#lamp)"/><path d="M1050 ${top + 6}V276" stroke="${c.figure}" stroke-width="2"/>`;
  s += `<path d="M1043 276H1057L1060 296H1040Z" fill="${c.figure}"/><rect x="1045" y="280" width="10" height="12" fill="#fff0b8"/>`;
  return s;
}

function campfire(x, y, c) {
  let s = `<circle cx="${x}" cy="${y - 20}" r="120" fill="url(#fireglow)"/>`;
  s += `<path d="M${x - 24} ${y} L${x + 20} ${y - 9} M${x - 20} ${y - 9} L${x + 24} ${y}" stroke="${c.figure}" stroke-width="7" stroke-linecap="round"/>`;
  for (const [dx, h, w] of [[-8, 30, 9], [6, 38, 10], [0, 22, 12]]) {
    s += `<path d="M${x + dx} ${y - 6 - h} C${x + dx + w * 0.5} ${y - 6 - h * 0.6} ${x + dx + w} ${y - 10} ${x + dx} ${y - 4} C${x + dx - w} ${y - 10} ${x + dx - w * 0.5} ${y - 6 - h * 0.6} ${x + dx} ${y - 6 - h} Z" fill="url(#flame)"/>`;
  }
  for (const [dx, dy] of [[-10, -52], [8, -60], [2, -72]]) s += `<circle cx="${x + dx}" cy="${y + dy}" r="1.6" fill="#ffcf6a" opacity="0.8"/>`;
  return s;
}

function tufts(fn, color, x0, x1) {
  let d = '';
  for (let x = x0; x < x1; x += between(8, 22)) {
    if (rnd() < 0.45) continue;
    const y = fn(x) + 2;
    for (let k = 0; k < 4; k += 1) d += `M${f(x + k * 2)} ${f(y)}l${f(between(-5, 5))} ${f(-between(5, 14))}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
}

function scene(c) {
  seed = 20261225;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs>`;
  s += `<radialGradient id="horizon"><stop offset="0" stop-color="${c.glow}" stop-opacity="${c.glowOpacity}"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>`;
  s += '<radialGradient id="inside" gradientUnits="userSpaceOnUse" cx="1200" cy="400" r="250"><stop offset="0" stop-color="#fff6d2"/><stop offset="0.3" stop-color="#fbd57a"/><stop offset="0.72" stop-color="#d98c3a"/><stop offset="1" stop-color="#8a4a1c"/></radialGradient>';
  s += '<radialGradient id="holy"><stop offset="0" stop-color="#fffbe8" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffe9a8" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>';
  s += '<radialGradient id="lamp"><stop offset="0" stop-color="#fff2c0" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>';
  s += `<radialGradient id="spill"><stop offset="0" stop-color="#ffc861" stop-opacity="${c.spill}"/><stop offset="1" stop-color="#ffc861" stop-opacity="0"/></radialGradient>`;
  s += `<radialGradient id="fireglow"><stop offset="0" stop-color="#ffb04a" stop-opacity="${c.fire}"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>`;
  s += '<linearGradient id="flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a24"/><stop offset="0.6" stop-color="#ffc247"/><stop offset="1" stop-color="#fff1b0"/></linearGradient>';
  s += '</defs>';
  s += `<ellipse cx="1200" cy="380" rx="1400" ry="190" fill="url(#horizon)"/>`;
  s += land(hazeY, c.haze);
  s += land(farY, c.far) + bethlehem(c);
  s += palm(300, farY(300) + 4, 50, 0.1, c.far) + palm(612, farY(612) + 4, 42, -0.12, c.far) + palm(660, farY(660) + 4, 54, 0.08, c.far);
  [1980, 2050, 2122].forEach((x, i) => { s += figure(CAMEL, x, farY(x) + 3, c.far, 0.44 - i * 0.02); });
  s += land(midY, c.mid);
  s += palm(770, midY(770) + 6, 175, -0.14, c.mid) + palm(836, midY(836) + 6, 140, 0.1, c.mid);
  s += palm(1586, midY(1586) + 6, 185, 0.12, c.mid) + palm(1656, midY(1656) + 6, 128, -0.16, c.mid);
  s += '<ellipse cx="1200" cy="448" rx="360" ry="46" fill="url(#spill)"/>';
  s += stable(c);
  s += land(nearY, c.near);
  s += tufts(nearY, c.near, 0, W);
  // The shepherds' field on the right, with their fire.
  s += campfire(2050, nearY(2050) + 4, c);
  s += figure(SHEPHERD, 1780, nearY(1780) + 4, c.figure);
  s += `<g transform="${at(1780, nearY(1780) + 4)}"><path d="${CROOK}" stroke="${c.figure}" stroke-width="5.5" stroke-linecap="round" fill="none"/></g>`;
  s += figure(KNEELER, 1878, nearY(1878) + 4, c.figure);
  s += figure(BOY, 1968, nearY(1968) + 4, c.figure);
  for (const [x, sc, flip, graze] of [[1610, 0.9, true, true], [1690, 1, false, false], [1840, 0.7, true, false],
    [2130, 1.05, true, true], [2210, 0.95, false, false], [2290, 1.1, true, true], [2350, 0.65, true, false], [2030, 0.75, false, true]]) {
    s += sheep(x, nearY(x) + 4, sc, flip, graze, c.figure);
  }
  // A shepherd and sheep on the left, watching from the other side.
  s += figure(SHEPHERD, 520, nearY(520) + 4, c.figure, 0.92, true);
  s += `<g transform="${at(520, nearY(520) + 4, 0.92, true)}"><path d="${CROOK}" stroke="${c.figure}" stroke-width="5.5" stroke-linecap="round" fill="none"/></g>`;
  for (const [x, sc, flip, graze] of [[260, 1, false, true], [340, 0.7, false, false], [420, 1.05, true, false],
    [610, 0.95, false, true], [700, 0.8, false, false], [130, 0.9, true, true], [780, 1, false, true]]) {
    s += sheep(x, nearY(x) + 4, sc, flip, graze, c.figure);
  }
  return `${s}</svg>`;
}

const NIGHT = {
  glow: '#f3c76b', glowOpacity: 0.2, haze: '#33416e', far: '#26325c', mid: '#18223f', near: '#0d1429',
  figure: '#060a17', animal: '#5a3a1c', plank: '#6b3f16', straw: '#c98f3a', halo: '#ffd98a',
  window: '#ffd27a', windowOpacity: 0.95, spill: 0.32, fire: 0.38,
};
const DAY = {
  glow: '#fff0c8', glowOpacity: 0.45, haze: '#d2bfd6', far: '#ab94bd', mid: '#7f689c', near: '#523f72',
  figure: '#2b1f43', animal: '#8c5a2e', plank: '#8a5424', straw: '#d29a45', halo: '#e2a93a',
  window: '#f2b445', windowOpacity: 0.9, spill: 0.26, fire: 0.3,
};
save('scene-night.svg', scene(NIGHT));
save('scene-day.svg', scene(DAY));

// ---------------------------------------------------------------- the sky
// The Star of Bethlehem: eight points, the lowest one long, pointing down.
const star = ({ core, glow, rays }) => {
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 200"><defs>'
    + `<radialGradient id="g"><stop offset="0" stop-color="${glow}" stop-opacity="0.75"/><stop offset="0.35" stop-color="${glow}" stop-opacity="0.25"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="tail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${core}"/><stop offset="1" stop-color="${core}" stop-opacity="0"/></linearGradient>`
    + '</defs><circle cx="60" cy="60" r="58" fill="url(#g)"/>';
  let r = '';
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2 + 0.1, l = k % 2 ? 40 : 54;
    r += `M${f(60 + Math.cos(a) * 12)} ${f(60 + Math.sin(a) * 12)}L${f(60 + Math.cos(a) * l)} ${f(60 + Math.sin(a) * l)}`;
  }
  s += `<path d="${r}" stroke="${rays}" stroke-width="0.8" opacity="0.5"/>`;
  s += `<path d="M60 18 L63.5 54 L60 60 L56.5 54 Z M102 60 L66 63.5 L60 60 L66 56.5 Z M18 60 L54 56.5 L60 60 L54 63.5 Z" fill="${core}"/>`;
  s += `<path d="M60 60 L63.5 66 L60 198 L56.5 66 Z" fill="url(#tail)"/>`;
  s += `<path d="M84 36 L62.5 58.5 L60 60 Z M36 36 L57.5 58.5 L60 60 Z M84 84 L62.5 61.5 L60 60 Z M36 84 L57.5 61.5 L60 60 Z" fill="${core}" stroke="${core}" stroke-width="1.5" stroke-linejoin="round"/>`;
  s += `<circle cx="60" cy="60" r="7" fill="${core}"/><circle cx="60" cy="60" r="3.5" fill="#ffffff"/>`;
  return `${s}</svg>`;
};
save('star-night.svg', star({ core: '#fff8df', glow: '#ffe7a3', rays: '#fff1c4' }));
save('star-day.svg', star({ core: '#e0a92e', glow: '#f6cf6a', rays: '#d9a432' }));

// A herald angel, flying right and sounding a long trumpet: one color, tinted
// by the theme. The robe trails back in a flowing hem; two wings rise from
// the shoulders, the far one a little behind the near.
const ANGEL_ROBE = [
  [132, 56], [142, 60], [146, 72], [141, 86], [129, 100], [113, 112], [97, 122], [80, 133, 's'],
  [76, 124], [63, 129, 's'], [61, 120], [46, 124, 's'], [51, 112], [34, 112, 's'], [56, 100], [80, 88],
  [100, 74], [116, 62], [124, 57],
];
const ANGEL_WING = [
  [128, 60], [123, 42], [113, 26], [97, 12], [74, 2, 's'], [82, 13, 's'], [65, 14, 's'], [79, 23, 's'],
  [61, 28, 's'], [80, 35, 's'], [65, 43, 's'], [86, 47, 's'], [77, 57, 's'], [100, 60], [116, 64],
];
const ANGEL_HAIR = [[130, 40], [138, 35], [146, 38], [140, 50], [132, 56], [124, 58, 's'], [127, 48]];
save('angel.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140">'
  + `<path transform="translate(18 -6) scale(0.86)" d="${outline(ANGEL_WING)}" opacity="0.75"/>`
  + `<path d="${outline(ANGEL_WING)}"/><path d="${outline(ANGEL_ROBE)}"/><path d="${outline(ANGEL_HAIR)}"/>`
  + '<circle cx="140" cy="46" r="9"/>'
  + '<path d="M138 62 Q150 64 160 54" stroke="#000" stroke-width="7" stroke-linecap="round" fill="none"/>'
  + '<path d="M146 48 L186 31 L185 26 L195 17 L199 35 L189 33 L148 52 Z"/>'
  + '<ellipse cx="139" cy="31" rx="11" ry="3.5" fill="none" stroke="#000" stroke-width="2.2"/>'
  + '</svg>');

// Small four-point sparkles for the sky and the confetti.
const sparkle = (fill, glow) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><radialGradient id="g">'
  + `<stop offset="0" stop-color="${glow}" stop-opacity="0.5"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>`
  + `<circle cx="20" cy="20" r="15" fill="url(#g)"/><path d="M20 2 Q21.6 18.4 38 20 Q21.6 21.6 20 38 Q18.4 21.6 2 20 Q18.4 18.4 20 2 Z" fill="${fill}"/></svg>`;
save('sparkle-night.svg', sparkle('#fff4d2', '#ffe9a8'));
save('sparkle-day.svg', sparkle('#c9962a', '#f0c75e'));
