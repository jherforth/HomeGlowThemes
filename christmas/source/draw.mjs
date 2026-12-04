// Draws the Christmas theme's pictures into ../assets: the nativity scene
// (one per mode), the Star of Bethlehem, the angel and the sparkles.
// HomeGlow ignores this folder; it is kept so the pictures can be redrawn.
//
//   node christmas/source/draw.mjs
//
// The scene is 2400 x 480, drawn as a silhouette card: far hills with
// Bethlehem and the Magi, the stable in the middle, shepherds and their flock
// on the hills in front. HomeGlow shows it along the bottom of the screen,
// covering the width and cropping the edges evenly. The stable stands at
// x = 1540, about two-thirds of the way across a 16:9 or 16:10 screen, clear
// of the dock at the bottom center; the shepherds come from the left.
// Only the Holy Family is in color; everything else is a silhouette.

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOY, CAMEL, DONKEY, JOSEPH, KNEELER, MARY, OX, SHEPHERD, f, figure, outline, paint, sheep } from './figures.mjs';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const save = (name, svg) => writeFileSync(join(ASSETS, name), `${svg}\n`);

let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const between = (a, b) => a + rnd() * (b - a);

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
const SHIFT = 340; // the stable is drawn about x = 1200 and moved to 1540
const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
const hazeY = (x) => 322 + 14 * Math.sin(x / 230 + 1) - 16 * bump(x, 1500, 500);
const farY = (x) => 352 - 72 * bump(x, 430, 240) - 34 * bump(x, 2060, 380) + 8 * Math.sin(x / 170) + 4 * Math.sin(x / 61);
const midY = (x) => 444 - 6 * bump(x, 1540, 380) - 30 * bump(x, 660, 230) - 24 * bump(x, 2060, 260) + 3 * Math.sin(x / 90);
const nearY = (x) => 458 - 46 * bump(x, 1010, 300) - 24 * bump(x, 380, 240) - 18 * bump(x, 2160, 260) + 2 * Math.sin(x / 40);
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
  s += figure(OX, 1112, floor, { color: c.animal, cut: c.animalCut, scale: 0.86, flip: true });
  s += figure(DONKEY, 1316, floor, { color: c.animal, cut: c.animalCut, scale: 0.9, flip: true });
  s += `<rect x="${R - 76}" y="410" width="54" height="30" rx="6" fill="${c.animal}"/>`;
  // Straw on the floor.
  let straw = '';
  for (let x = L + 10; x < R - 10; x += 5) {
    const a = between(-1, 1), l = between(5, 12);
    straw += `M${f(x)} ${floor}l${f(Math.sin(a) * l)} ${f(-Math.cos(a) * l)}`;
  }
  s += `<path d="${straw}" stroke="${c.straw}" stroke-width="1.5" opacity="0.8"/>`;
  // Halos, then Mary and Joseph.
  s += `<circle cx="${1118 + MARY.head[0]}" cy="${floor + MARY.head[1]}" r="20" fill="none" stroke="${c.halo}" stroke-width="2.5" opacity="0.85"/>`;
  s += `<circle cx="${1306 + JOSEPH.head[0]}" cy="${floor + JOSEPH.head[1]}" r="21" fill="none" stroke="${c.halo}" stroke-width="2.5" opacity="0.85"/>`;
  s += paint(MARY, 1118, floor, { id: 'mary' });
  s += paint(JOSEPH, 1306, floor, { id: 'joseph' });
  // The manger, its straw catching the light, and the child.
  s += `<path d="M1150 398 L1250 398 L1238 420 L1162 420 Z" fill="${c.figure}"/>`;
  s += `<path d="M1153 405H1247M1157 412H1243M1176 399V419M1224 399V419" stroke="${c.cutIn}" stroke-width="1.4" opacity="0.8"/>`;
  s += `<path d="M1160 416 L1182 ${floor} M1182 416 L1158 ${floor} M1218 416 L1242 ${floor} M1240 416 L1216 ${floor}" stroke="${c.figure}" stroke-width="5" stroke-linecap="round"/>`;
  let hay = '';
  for (let x = 1150; x <= 1250; x += 3) {
    const a = between(-0.9, 0.9), l = between(4, 11);
    hay += `M${x} 399l${f(Math.sin(a) * l)} ${f(-Math.cos(a) * l)}`;
  }
  s += `<path d="${hay}" stroke="#f3c868" stroke-width="1.6" stroke-linecap="round"/>`;
  s += '<circle cx="1200" cy="388" r="90" fill="url(#holy)"/>';
  s += '<circle cx="1180" cy="388" r="14" fill="#ffe08a" opacity="0.55"/><circle cx="1180" cy="388" r="14" fill="none" stroke="#e8a92a" stroke-width="1.6"/>';
  s += '<path d="M1180 374.5V380M1166.5 388H1172M1193.5 388H1188" stroke="#c9821e" stroke-width="3" stroke-linecap="round"/>';
  s += '<path d="M1184 384 C1196 381 1216 382 1228 386 C1232 389 1230 396 1224 398 C1210 401 1194 400 1184 396 Z" fill="#fbf6ea" stroke="#d9ccb0" stroke-width="1"/>';
  s += '<path d="M1196 383 C1194 388 1194 395 1196 399M1208 382.5 C1206 388 1206 395 1208 400M1219 384 C1217 389 1217 395 1219 399" stroke="#d6c7a6" stroke-width="1.3" fill="none"/>';
  s += '<circle cx="1180" cy="388" r="7.5" fill="#f2c8a0"/><path d="M1174 384 C1176 380 1184 380 1186 384" stroke="#8a5a30" stroke-width="1.6" fill="none"/>';
  s += '<path d="M1182.5 388.5h1.6M1177.5 388.5h1.6" stroke="#6a4024" stroke-width="1" stroke-linecap="round"/>';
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
  s += `<ellipse cx="1400" cy="380" rx="1400" ry="190" fill="url(#horizon)"/>`;
  s += land(hazeY, c.haze);
  s += land(farY, c.far) + bethlehem(c);
  s += palm(300, farY(300) + 4, 50, 0.1, c.far) + palm(612, farY(612) + 4, 42, -0.12, c.far) + palm(660, farY(660) + 4, 54, 0.08, c.far);
  [1980, 2050, 2122].forEach((x, i) => { s += figure(CAMEL, x, farY(x) + 3, { color: c.far, scale: 0.44 - i * 0.02 }); });
  s += land(midY, c.mid);
  s += palm(770, midY(770) + 6, 175, -0.14, c.mid) + palm(836, midY(836) + 6, 140, 0.1, c.mid);
  s += palm(1846, midY(1846) + 6, 180, 0.12, c.mid) + palm(2250, midY(2250) + 6, 140, -0.14, c.mid);
  s += `<ellipse cx="${1200 + SHIFT}" cy="448" rx="360" ry="46" fill="url(#spill)"/>`;
  s += `<g transform="translate(${SHIFT} 0)">${stable(c)}</g>`;
  s += land(nearY, c.near);
  s += tufts(nearY, c.near, 0, W);
  // The shepherds, between their fire and the stable, facing it.
  s += campfire(870, nearY(870) + 4, c);
  const out = { color: c.figure, cut: c.cutOut };
  s += figure(BOY, 950, nearY(950) + 4, { ...out, flip: true });
  s += figure(KNEELER, 1050, nearY(1050) + 4, { ...out, flip: true });
  s += figure(SHEPHERD, 1160, nearY(1160) + 4, { ...out, flip: true });
  for (const [x, sc, flip, graze] of [[770, 0.8, false, true], [820, 0.65, true, false], [1232, 0.9, false, true],
    [1830, 1, true, false], [1900, 0.75, true, true], [1996, 1.05, false, true], [2080, 0.9, true, false], [2170, 1.1, true, true], [2246, 0.7, false, false]]) {
    s += sheep(x, nearY(x) + 4, { ...out, scale: sc, flip, grazing: graze, random: rnd });
  }
  // A shepherd and sheep further off on the left.
  s += figure(SHEPHERD, 520, nearY(520) + 4, { ...out, scale: 0.92, flip: true });
  for (const [x, sc, flip, graze] of [[260, 1, false, true], [340, 0.7, false, false], [420, 1.05, true, false],
    [610, 0.95, false, true], [130, 0.9, true, true]]) {
    s += sheep(x, nearY(x) + 4, { ...out, scale: sc, flip, grazing: graze, random: rnd });
  }
  return `${s}</svg>`;
}

const NIGHT = {
  glow: '#f3c76b', glowOpacity: 0.2, haze: '#33416e', far: '#26325c', mid: '#18223f', near: '#0d1429',
  figure: '#060a17', animal: '#5a3a1c', plank: '#6b3f16', straw: '#c98f3a', halo: '#ffd98a',
  window: '#ffd27a', windowOpacity: 0.95, spill: 0.32, fire: 0.38,
  cutIn: '#a8692a', cutOut: '#222c4a', animalCut: '#8a5a2a',
};
const DAY = {
  glow: '#fff0c8', glowOpacity: 0.45, haze: '#d2bfd6', far: '#ab94bd', mid: '#7f689c', near: '#523f72',
  figure: '#2b1f43', animal: '#8c5a2e', plank: '#8a5424', straw: '#d29a45', halo: '#e2a93a',
  window: '#f2b445', windowOpacity: 0.9, spill: 0.26, fire: 0.3,
  cutIn: '#b8763a', cutOut: '#54457a', animalCut: '#b07a44',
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
