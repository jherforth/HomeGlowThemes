// Draws the Christmas Morning theme's pictures into ../assets. HomeGlow
// ignores this folder; it is kept so the pictures can be redrawn.
//
//   node christmas-morning/source/draw.mjs
//
// - scene-day.svg, scene-night.svg: the snowy ground along the bottom of the
//   screen, 2400 x 480. A cottage with lit windows and smoke from the chimney
//   on the left, a snowman, a sled whose tracks run down from the cottage,
//   snowy pines, and a village on the far hills. The bottom center is left
//   plain, since the dock covers it.
// - tree-day.svg, tree-night.svg: the tree with its gifts, Santa and Rudolph
//   (art.mjs), a sprite set about two-thirds of the way across. It stands on
//   the middle hill (8vh up, where MID is flat), above the dock. The still
//   drawing is baked to a WebP inside the SVG; only the tree lights and
//   Rudolph's nose stay as vectors, so the browser redraws just those small
//   shapes as they twinkle. Baking runs Microsoft Edge (or the browser in
//   HOMEGLOW_BROWSER) headless; on Windows through PowerShell.
// - cardinal.svg, moon.svg, snowflake-*.svg, gift-*.svg, bow.svg.

import { spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GROUP, SNOW, f, gift, groupLive, groupSvg, outline, seeded, snowBack, snowFront } from './art.mjs';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const save = (name, svg) => writeFileSync(join(ASSETS, name), `${svg}\n`);
const W = 2400, H = 480;

const PALETTE = {
  day: {
    far: '#d3e0ee', farSnow: '#f4f8fc', house: '#b3c3d8', farWindow: '#e9cf8a', farPine: '#a6bccd',
    mid: SNOW.day.base, near: '#f5f9fd', shade: '#cddcec', track: '#b9cbe0',
    pine: '#2f6a4a', pineDark: '#22553a', pineSnow: '#ffffff',
    wall: '#b8473c', wallLine: '#963a31', trim: '#f4efe6', roof: '#5b4a4a', roofSnow: '#ffffff', door: '#2b6a45',
    window: '#ffe2a0', frame: '#f4efe6', glow: 0.35, smoke: '#ffffff', smokeOpacity: 0.75,
    snowman: '#ffffff', snowmanShade: '#d5e2f0', wood: '#8a6a4a', sled: '#c4232b', metal: '#7f8a9a', bulbGlow: 0.25,
  },
  night: {
    far: '#25315c', farSnow: '#3f4c7a', house: '#1b264c', farWindow: '#ffd16a', farPine: '#1c2850',
    mid: SNOW.night.base, near: '#93a0c0', shade: '#7783a8', track: '#6c79a0',
    pine: '#1b3a3c', pineDark: '#132c2e', pineSnow: '#8d9abb',
    wall: '#6e2e30', wallLine: '#5a2427', trim: '#a9a8b8', roof: '#2d2836', roofSnow: '#a9b5d0', door: '#1d3f32',
    window: '#ffcf6a', frame: '#4a3a3a', glow: 0.9, smoke: '#8a95b5', smokeOpacity: 0.5,
    snowman: '#b3bfd8', snowmanShade: '#8a97b8', wood: '#4a3a32', sled: '#8e2228', metal: '#5a6580', bulbGlow: 0.7,
  },
};

// The ground lines, left to right.
const FAR = [[0, 290], [300, 270], [600, 295], [900, 262], [1200, 280], [1500, 258], [1800, 285], [2100, 265], [2400, 280]];
const MID = [[0, 330], [250, 322], [520, 344], [800, 372], [1100, 388], [1400, 374], [1700, 370], [2000, 368], [2250, 348], [2400, 345]];
const NEAR = [[0, 425], [300, 418], [600, 412], [900, 420], [1200, 428], [1500, 418], [1800, 410], [2100, 418], [2400, 412]];
const yAt = (pts, x) => {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
const ground = (pts, fill) => `<path d="${outline([[-40, pts[0][1]], ...pts, [W + 40, pts[pts.length - 1][1]]], false)}L${W + 40} ${H}L-40 ${H}Z" fill="${fill}"/>`;

// A snowy pine: tiers with scalloped hems, snow on the top of each.
function pine(x, y, h, c, rnd) {
  let s = `<rect x="${f(x - h * 0.03)}" y="${f(y - h * 0.12)}" width="${f(h * 0.06)}" height="${f(h * 0.14)}" fill="${c.wood}"/>`;
  const tiers = 4;
  for (let i = tiers - 1; i >= 0; i -= 1) {
    const top = y - h + (i * h * 0.78) / tiers, bottom = y - h * 0.1 - ((tiers - 1 - i) * h * 0.04), w = h * (0.14 + i * 0.075);
    let d = `M${f(x)} ${f(top)}L${f(x - w)} ${f(bottom)}`;
    const n = 3 + i;
    for (let k = 0; k < n; k += 1) d += `Q${f(x - w + (2 * w * (k + 0.5)) / n)} ${f(bottom + h * 0.035)} ${f(x - w + (2 * w * (k + 1)) / n)} ${f(bottom)}`;
    s += `<path d="${d}Z" fill="${i % 2 ? c.pine : c.pineDark}"/>`;
    const sy = top + (bottom - top) * rnd.between(0.42, 0.55);
    const sw = w * ((sy - top) / (bottom - top));
    s += `<path d="M${f(x)} ${f(top)}L${f(x - sw - 2)} ${f(sy)}Q${f(x - sw * 0.5)} ${f(sy + h * 0.04)} ${f(x)} ${f(sy - h * 0.01)}Q${f(x + sw * 0.5)} ${f(sy + h * 0.03)} ${f(x + sw + 2)} ${f(sy)}Z" fill="${c.pineSnow}"/>`;
  }
  return s;
}

function farVillage(c) {
  let s = '';
  const houses = [[880, 34, 22], [924, 26, 18], [964, 40, 26], [1100, 30, 20], [1140, 44, 24], [1192, 30, 18], [1236, 36, 22]];
  for (const [x, w, h] of houses) {
    const y = yAt(FAR, x + w / 2) + 6;
    s += `<rect x="${x}" y="${f(y - h)}" width="${w}" height="${h}" fill="${c.house}"/>`;
    s += `<path d="M${x - 3} ${f(y - h)}L${f(x + w / 2)} ${f(y - h - w * 0.45)}L${x + w + 3} ${f(y - h)}Z" fill="${c.farSnow}"/>`;
    s += `<rect x="${f(x + w * 0.3)}" y="${f(y - h * 0.65)}" width="5" height="6" fill="${c.farWindow}"/>`;
    if (w > 30) s += `<rect x="${f(x + w * 0.62)}" y="${f(y - h * 0.65)}" width="5" height="6" fill="${c.farWindow}"/>`;
  }
  // The church, with a steeple.
  const cx = 1030, cy = yAt(FAR, cx) + 6;
  s += `<rect x="${cx - 26}" y="${f(cy - 34)}" width="52" height="34" fill="${c.house}"/>`;
  s += `<path d="M${cx - 29} ${f(cy - 34)}L${cx} ${f(cy - 56)}L${cx + 29} ${f(cy - 34)}Z" fill="${c.farSnow}"/>`;
  s += `<rect x="${cx + 12}" y="${f(cy - 78)}" width="16" height="44" fill="${c.house}"/>`;
  s += `<path d="M${cx + 10} ${f(cy - 78)}L${cx + 20} ${f(cy - 112)}L${cx + 30} ${f(cy - 78)}Z" fill="${c.farSnow}"/>`;
  s += `<path d="M${cx + 20} ${f(cy - 112)}V${f(cy - 124)}M${cx + 15} ${f(cy - 119)}H${cx + 25}" stroke="${c.house}" stroke-width="2"/>`;
  s += `<path d="M${cx - 12} ${f(cy - 24)}a5 5 0 0 1 10 0v10h-10Z" fill="${c.farWindow}"/><rect x="${cx + 17}" y="${f(cy - 66)}" width="6" height="9" rx="3" fill="${c.farWindow}"/>`;
  return s;
}

function cottage(c, x, y) {
  const w = 210, wh = 92, apex = [x + w / 2, y - wh - 82];
  let s = '';
  // Chimney (behind the roof), and smoke.
  s += `<rect x="${x + 146}" y="${y - wh - 74}" width="26" height="54" fill="${c.wallLine}"/><rect x="${x + 142}" y="${y - wh - 80}" width="34" height="10" rx="4" fill="${c.roofSnow}"/>`;
  [[0, 0, 12], [10, -22, 15], [26, -46, 18], [48, -70, 21], [74, -92, 23]].forEach(([dx, dy, r], i) => {
    s += `<circle cx="${x + 159 + dx}" cy="${y - wh - 94 + dy}" r="${r}" fill="${c.smoke}" opacity="${f((c.smokeOpacity * (5 - i)) / 5 * 10) / 10}"/>`;
  });
  // Walls of logs.
  s += `<rect x="${x}" y="${y - wh}" width="${w}" height="${wh}" fill="${c.wall}"/>`;
  let logs = '';
  for (let ly = y - wh + 12; ly < y; ly += 12) logs += `M${x} ${ly}H${x + w}`;
  s += `<path d="${logs}" stroke="${c.wallLine}" stroke-width="2"/>`;
  s += `<path d="M${x + 3} ${y - wh}V${y}M${x + w - 3} ${y - wh}V${y}" stroke="${c.trim}" stroke-width="6"/>`;
  // Roof, with a thick cap of snow and icicles.
  s += `<path d="M${x - 24} ${y - wh + 4}L${apex[0]} ${apex[1]}L${x + w + 24} ${y - wh + 4}Z" fill="${c.roof}"/>`;
  let cap = `M${x - 30} ${y - wh + 2}L${apex[0]} ${apex[1] - 8}L${x + w + 30} ${y - wh + 2}`;
  for (let k = 0; k <= 10; k += 1) {
    const t = 1 - k / 10, px = x - 30 + (w + 60) * t;
    cap += `Q${f(px + 6)} ${y - wh + 12} ${f(px - (w + 60) / 20)} ${y - wh + 4}`;
  }
  s += `<path d="${cap}Z" fill="${c.roofSnow}"/>`;
  s += `<path d="M${x - 16} ${y - wh + 6}L${apex[0]} ${apex[1] + 12}L${x + w + 16} ${y - wh + 6}" stroke="${c.roof}" stroke-width="10" fill="none" stroke-linejoin="round" opacity="0.5"/>`;
  let ice = '';
  for (let ix = x + 8; ix < x + w; ix += 17) ice += `M${ix} ${y - wh + 8}l3 ${8 + ((ix * 7) % 9)}l3 ${-8 - ((ix * 7) % 9)}Z`;
  s += `<path d="${ice}" fill="${c.roofSnow}" opacity="0.9"/>`;
  // A round gable window.
  s += `<circle cx="${apex[0]}" cy="${apex[1] + 46}" r="13" fill="${c.window}" stroke="${c.frame}" stroke-width="4"/>`;
  // Windows, lit, with snowy sills.
  for (const wx of [x + 22, x + 146]) {
    s += `<rect x="${wx - 10}" y="${y - 84}" width="62" height="64" fill="url(#winglow)" opacity="${c.glow}"/>`;
    s += `<rect x="${wx}" y="${y - 72}" width="42" height="40" fill="${c.window}" stroke="${c.frame}" stroke-width="4"/>`;
    s += `<path d="M${wx + 21} ${y - 72}V${y - 32}M${wx} ${y - 52}H${wx + 42}" stroke="${c.frame}" stroke-width="3"/>`;
    s += `<rect x="${wx - 6}" y="${y - 33}" width="54" height="7" rx="3" fill="${c.roofSnow}"/>`;
  }
  // The door, with a wreath.
  s += `<rect x="${x + 88}" y="${y - 66}" width="36" height="66" rx="3" fill="${c.door}" stroke="${c.trim}" stroke-width="3"/>`;
  s += `<circle cx="${x + 117}" cy="${y - 32}" r="2.5" fill="#e8c35a"/>`;
  s += `<circle cx="${x + 106}" cy="${y - 46}" r="11" fill="none" stroke="#2f7a4a" stroke-width="6"/>`;
  s += `<circle cx="${x + 106}" cy="${y - 46}" r="11" fill="none" stroke="#1f5c3a" stroke-width="2" stroke-dasharray="2 4"/>`;
  s += `<path d="M${x + 106} ${y - 36}l-6 4 2-7Zm0 0l6 4-2-7Z" fill="#d6263a"/>`;
  // Lights along the eaves.
  const COLORS = ['#ff5a5a', '#ffd75e', '#62d26f', '#5aa8ff'];
  for (let k = 1; k < 16; k += 1) {
    for (const side of [-1, 1]) {
      const t = k / 16, bx = apex[0] + side * t * (w / 2 + 26), by = apex[1] + 4 + t * (wh + 82 - 2);
      const col = COLORS[(k + (side > 0 ? 2 : 0)) % COLORS.length];
      s += `<circle cx="${f(bx)}" cy="${f(by + 6)}" r="7" fill="${col}" opacity="${c.bulbGlow}"/><circle cx="${f(bx)}" cy="${f(by + 6)}" r="3" fill="${col}"/>`;
    }
  }
  // Snow banked against the walls.
  s += `<path d="${outline([[x - 40, y + 6], [x - 10, y - 8], [x + 40, y - 4], [x + 88, y - 2], [x + 124, y - 2], [x + 170, y - 6], [x + w + 20, y - 10], [x + w + 50, y + 6]], false)}Z" fill="${c.mid}"/>`;
  return s;
}

function fence(c, x0, x1, base) {
  let s = '';
  const yb = (x) => base(x);
  s += `<path d="M${x0} ${f(yb(x0) - 30)}L${x1} ${f(yb(x1) - 30)}M${x0} ${f(yb(x0) - 14)}L${x1} ${f(yb(x1) - 14)}" stroke="${c.wood}" stroke-width="5"/>`;
  s += `<path d="M${x0} ${f(yb(x0) - 33)}L${x1} ${f(yb(x1) - 33)}" stroke="${c.roofSnow}" stroke-width="3" stroke-linecap="round"/>`;
  for (let x = x0; x <= x1; x += 34) {
    s += `<rect x="${x - 4}" y="${f(yb(x) - 42)}" width="8" height="44" fill="${c.wood}"/>`;
    s += `<ellipse cx="${x}" cy="${f(yb(x) - 43)}" rx="7" ry="4" fill="${c.roofSnow}"/>`;
  }
  return s;
}

function snowman(c, x, y) {
  let s = `<ellipse cx="${x + 6}" cy="${y + 2}" rx="46" ry="8" fill="${c.shade}"/>`;
  // Stick arms.
  s += `<path d="M${x - 20} ${y - 86}L${x - 62} ${y - 112}M${x - 50} ${y - 105}l-6 -14M${x - 54} ${y - 107}l-14 -2M${x + 20} ${y - 88}L${x + 60} ${y - 98}M${x + 50} ${y - 96}l8 -12M${x + 52} ${y - 96}l10 6" stroke="${c.wood}" stroke-width="3.5" stroke-linecap="round"/>`;
  for (const [cy, r] of [[y - 30, 34], [y - 82, 25], [y - 120, 18]]) {
    s += `<circle cx="${x}" cy="${cy}" r="${r}" fill="${c.snowman}"/>`;
    s += `<path d="M${x + r * 0.2} ${cy - r * 0.98}A${r} ${r} 0 0 1 ${x + r * 0.2} ${cy + r * 0.98}A${r * 0.86} ${r} 0 0 0 ${x + r * 0.2} ${cy - r * 0.98}Z" fill="${c.snowmanShade}"/>`;
  }
  // Buttons, face, carrot.
  for (const by of [y - 92, y - 80, y - 68]) s += `<circle cx="${x - 2}" cy="${by}" r="2.6" fill="#2a2a30"/>`;
  s += `<circle cx="${x - 7}" cy="${y - 125}" r="2.4" fill="#2a2a30"/><circle cx="${x + 6}" cy="${y - 125}" r="2.4" fill="#2a2a30"/>`;
  s += `<path d="M${x - 1} ${y - 119}L${x + 22} ${y - 115}L${x - 1} ${y - 114}Z" fill="#ef8a2a"/>`;
  for (let k = 0; k < 5; k += 1) s += `<circle cx="${f(x - 8 + k * 4)}" cy="${f(y - 110 + Math.sin((k / 4) * Math.PI) * 3)}" r="1.4" fill="#2a2a30"/>`;
  // Scarf.
  s += `<path d="M${x - 20} ${y - 104}Q${x} ${y - 96} ${x + 20} ${y - 104}L${x + 20} ${y - 96}Q${x} ${y - 88} ${x - 20} ${y - 96}Z" fill="#d6263a"/>`;
  s += `<path d="M${x + 8} ${y - 98}L${x + 16} ${y - 70}L${x + 26} ${y - 72}L${x + 18} ${y - 100}Z" fill="#b81e30"/>`;
  s += `<path d="M${x + 15} ${y - 76}h11M${x + 13} ${y - 82}h11" stroke="#f3c64a" stroke-width="2"/>`;
  // Top hat.
  s += `<rect x="${x - 22}" y="${y - 140}" width="44" height="6" rx="2" fill="#1d1a1f"/><rect x="${x - 14}" y="${y - 168}" width="28" height="30" fill="#1d1a1f"/><rect x="${x - 14}" y="${y - 147}" width="28" height="6" fill="#d6263a"/>`;
  s += `<path d="M${x + 4} ${y - 147}l6 -6 2 7Z" fill="#2f7a4a"/>`;
  return s;
}

function sled(c, x, y) {
  let s = `<ellipse cx="${x + 46}" cy="${y + 3}" rx="62" ry="6" fill="${c.shade}"/>`;
  s += `<path d="M${x - 6} ${y}H${x + 92}C${x + 108} ${y} ${x + 112} ${y - 18} ${x + 98} ${y - 20}" stroke="${c.metal}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${x + 10} ${y}V${y - 14}M${x + 46} ${y}V${y - 14}M${x + 80} ${y}V${y - 14}" stroke="${c.metal}" stroke-width="3"/>`;
  s += `<path d="M${x - 4} ${y - 24}H${x + 88}Q${x + 104} ${y - 24} ${x + 104} ${y - 38}Q${x + 96} ${y - 30} ${x + 88} ${y - 14}H${x - 4}Z" fill="${c.sled}"/>`;
  s += `<path d="M${x + 4} ${y - 23}V${y - 15}M${x + 26} ${y - 23}V${y - 15}M${x + 48} ${y - 23}V${y - 15}M${x + 70} ${y - 23}V${y - 15}" stroke="#000" stroke-width="1.5" opacity="0.2"/>`;
  s += `<path d="M${x - 4} ${y - 24}H${x + 88}" stroke="${c.roofSnow}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="M${x + 100} ${y - 32}C${x + 130} ${y - 40} ${x + 150} ${y - 20} ${x + 176} ${y - 8}" stroke="#7a5432" stroke-width="2" fill="none"/>`;
  return s;
}

function scene(mode) {
  const c = PALETTE[mode];
  const rnd = seeded(mode === 'day' ? 1225 : 1224);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs>`
    + `<radialGradient id="winglow"><stop offset="0" stop-color="${c.window}" stop-opacity="0.9"/><stop offset="1" stop-color="${c.window}" stop-opacity="0"/></radialGradient>`
    + '</defs>';
  // The far hills, with pines and the village.
  s += ground(FAR, c.far);
  let fp = '';
  for (let x = 20; x < W; x += rnd.between(14, 40)) {
    if (x > 860 && x < 1290) continue;
    const y = yAt(FAR, x) + 8, h = rnd.between(16, 34);
    fp += `M${f(x)} ${f(y - h)}L${f(x - h * 0.3)} ${f(y)}H${f(x + h * 0.3)}Z`;
  }
  s += `<path d="${fp}" fill="${c.farPine}"/>`;
  s += farVillage(c);
  // The middle hill, with the cottage, its fence, and pines.
  s += ground(MID, c.mid);
  for (const [x, h] of [[1880, 84], [1930, 104], [1990, 76], [2040, 96]]) s += pine(x, yAt(MID, x) + 6, h, c, rnd);
  for (const [x, h] of [[70, 196], [150, 150], [600, 118]]) s += pine(x, yAt(MID, x) + 8, h, c, rnd);
  s += cottage(c, 236, 338);
  s += fence(c, 470, 676, (x) => yAt(MID, x) + 10);
  // Near snow, its shading, the sled's tracks, the snowman and the sled.
  s += ground(NEAR, c.near);
  for (const [x0, y0, x1, y1] of [[80, 450, 520, 440], [1300, 470, 1700, 462], [2000, 458, 2380, 448]]) {
    s += `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 - 14} ${x1} ${y1}" stroke="${c.shade}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  }
  s += `<path d="M470 356C520 380 520 420 556 446M482 356C532 380 532 418 566 446" stroke="${c.track}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += snowman(c, 780, 440);
  s += sled(c, 560, 452);
  for (const [x, h] of [[2190, 214], [2290, 170], [2370, 236]]) s += pine(x, yAt(NEAR, x) + 16, h, c, rnd);
  // Little drifts along the front.
  let drift = '';
  for (let x = -20; x < W; x += rnd.between(80, 160)) drift += `M${f(x)} ${H}Q${f(x + 60)} ${f(H - rnd.between(10, 20))} ${f(x + 140)} ${H}Z`;
  s += `<path d="${drift}" fill="${mode === 'day' ? '#ffffff' : '#a4b0cc'}"/>`;
  return `${s}</svg>`;
}

// ---------------------------------------------------------------- the group

const BROWSER = process.env.HOMEGLOW_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// Night falls on the baked figures as a navy wash over them alone.
const NIGHT_WASH = 'rgba(26, 42, 90, 0.3)';

function bake() {
  const dir = mkdtempSync(join(tmpdir(), 'hg-bake-'));
  try {
    writeFileSync(join(dir, 'group.svg'), groupSvg());
    const scale = 2, w = GROUP.width * scale, h = GROUP.height * scale;
    writeFileSync(join(dir, 'bake.html'), `<html><body><pre id="day">running</pre><pre id="night"></pre><script>
const img = new Image();
img.onload = () => {
  const c = document.createElement('canvas');
  c.width = ${w}; c.height = ${h};
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0, ${w}, ${h});
  document.getElementById('day').textContent = c.toDataURL('image/webp', 0.88).split(',')[1];
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '${NIGHT_WASH}';
  g.fillRect(0, 0, ${w}, ${h});
  document.getElementById('night').textContent = c.toDataURL('image/webp', 0.88).split(',')[1];
};
img.src = 'group.svg';
</script></body></html>`);
    const out = join(dir, 'out.html');
    const args = ['--headless', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${join(dir, 'profile')}`,
      '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(join(dir, 'bake.html')).href];
    if (process.platform === 'win32') {
      // On Windows the browser's launcher returns before its child writes the
      // page; PowerShell's Start-Process -Wait waits for the child too.
      const list = args.map((a) => `'"${a}"'`).join(',');
      spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command',
        `Start-Process -FilePath '${BROWSER}' -Wait -WindowStyle Hidden -RedirectStandardOutput '${out}' -ArgumentList @(${list})`], { stdio: 'inherit' });
    } else {
      const fd = openSync(out, 'w');
      spawnSync(BROWSER, args, { stdio: ['ignore', fd, 'ignore'] });
      closeSync(fd);
    }
    const html = readFileSync(out, 'utf8');
    const grab = (id) => {
      const m = html.match(new RegExp(`<pre id="${id}">([A-Za-z0-9+/=]+)</pre>`));
      if (!m) throw new Error(`baking failed: no ${id} picture`);
      return m[1];
    };
    return { day: grab('day'), night: grab('night') };
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

function group(mode, webp) {
  const night = mode === 'night';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GROUP.width} ${GROUP.height}">`;
  if (night) s += '<defs><radialGradient id="treeglow"><stop offset="0" stop-color="#ffcf7a" stop-opacity="0.32"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs><ellipse cx="170" cy="160" rx="200" ry="150" fill="url(#treeglow)"/>';
  s += snowBack(SNOW[mode]);
  s += `<image href="data:image/webp;base64,${webp}" width="${GROUP.width}" height="${GROUP.height}"/>`;
  s += snowFront(SNOW[mode]);
  s += groupLive({ night });
  return `${s}</svg>`;
}

// ---------------------------------------------------------------- small pictures

// A cardinal in flight, facing right.
function cardinal() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100"><defs>'
    + '<linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5373c"/><stop offset="1" stop-color="#a8161f"/></linearGradient></defs>'
    + `<path d="${outline([[8, 58], [30, 48], [52, 50], [44, 60], [24, 66]])}" fill="#a8161f"/>`
    + `<path d="${outline([[56, 50], [70, 12], [86, 4, 's'], [84, 22], [96, 50]])}" fill="#c4232b"/>`
    + `<path d="${outline([[40, 56], [70, 44], [104, 42], [122, 46], [130, 56], [118, 66], [92, 72], [60, 70]])}" fill="url(#r)"/>`
    + `<path d="${outline([[112, 44], [118, 30], [124, 36, 's'], [128, 26, 's'], [130, 40], [136, 50], [126, 54]])}" fill="#d22a32"/>`
    + `<path d="${outline([[60, 52], [76, 30], [96, 18, 's'], [92, 36], [100, 54]])}" fill="#b81e27"/>`
    + '<path d="M66 50 L80 34 M74 52 L88 32 M82 54 L94 30" stroke="#8e141c" stroke-width="2" stroke-linecap="round"/>'
    + '<path d="M128 42 L136 46 L132 56 L122 54Z" fill="#1d1a1f"/>'
    + '<path d="M134 46 L148 50 L134 54Z" fill="#f29a3a"/>'
    + '<circle cx="129" cy="46" r="1.6" fill="#fff"/>'
    + '</svg>';
}

function moon() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs>'
    + '<radialGradient id="g"><stop offset="0.38" stop-color="#fff6dc" stop-opacity="0.5"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="m" cx="0.4" cy="0.38" r="0.7"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#e9e2c6"/></radialGradient></defs>'
    + '<circle cx="60" cy="60" r="60" fill="url(#g)"/><circle cx="60" cy="60" r="26" fill="url(#m)"/>'
    + '<circle cx="52" cy="54" r="5" fill="#d9d1b2" opacity="0.6"/><circle cx="68" cy="66" r="7" fill="#d9d1b2" opacity="0.5"/><circle cx="64" cy="48" r="3" fill="#d9d1b2" opacity="0.6"/><circle cx="50" cy="70" r="3.5" fill="#d9d1b2" opacity="0.5"/>'
    + '</svg>';
}

function snowflake(color) {
  let d = '';
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3, ca = Math.cos(a), sa = Math.sin(a);
    const P = (r, t) => [20 + ca * r - sa * t, 20 + sa * r + ca * t];
    const [ex, ey] = P(17, 0);
    d += `M20 20L${f(ex)} ${f(ey)}`;
    for (const [r, l] of [[8, 5], [13, 3.5]]) {
      const [bx, by] = P(r, 0), [lx, ly] = P(r + l, l), [rx, ry] = P(r + l, -l);
      d += `M${f(lx)} ${f(ly)}L${f(bx)} ${f(by)}L${f(rx)} ${f(ry)}`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="${d}" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
}

function giftPicture(box, ribbon, stripe = null) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 64"><defs>'
    + '<linearGradient id="boxshade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.18"/></linearGradient></defs>'
    + gift(4, 62, 46, 38, { box, ribbon, stripe, depth: 8 }) + '</svg>';
}

// The bow on top of every card, as on a present.
function bow() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 48"><defs>'
    + '<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef4a50"/><stop offset="1" stop-color="#b81e2a"/></linearGradient></defs>'
    + `<path d="${outline([[46, 22], [36, 30, 's'], [26, 46, 's'], [20, 42], [32, 26]])}" fill="#a8161f"/>`
    + `<path d="${outline([[50, 22], [60, 30, 's'], [72, 46, 's'], [78, 42], [64, 26]])}" fill="#a8161f"/>`
    + `<path d="${outline([[48, 20], [30, 4], [12, 4], [6, 14], [14, 26], [36, 26]])}" fill="url(#b)"/>`
    + `<path d="${outline([[48, 20], [66, 4], [84, 4], [90, 14], [82, 26], [60, 26]])}" fill="url(#b)"/>`
    + '<path d="M44 20 C34 12 22 8 14 12 M52 20 C62 12 74 8 82 12" stroke="#8e141c" stroke-width="1.6" fill="none" opacity="0.6"/>'
    + '<path d="M20 9 C28 7 36 11 42 16 M76 9 C68 7 60 11 54 16" stroke="#ff9a9a" stroke-width="1.6" fill="none" opacity="0.7" stroke-linecap="round"/>'
    + '<rect x="41" y="13" width="14" height="15" rx="5" fill="#d22a32" stroke="#8e141c" stroke-width="1.2"/>'
    + '</svg>';
}

// ---------------------------------------------------------------- write

save('scene-day.svg', scene('day'));
save('scene-night.svg', scene('night'));
save('cardinal.svg', cardinal());
save('moon.svg', moon());
save('snowflake-day.svg', snowflake('#9fb8d4'));
save('snowflake-night.svg', snowflake('#ffffff'));
save('gift-red.svg', giftPicture('#d6263a', '#f3c64a'));
save('gift-green.svg', giftPicture('#1f8a4c', '#d6263a'));
save('gift-blue.svg', giftPicture('#2f6fd6', '#ffffff', '#3f82ea'));
save('bow.svg', bow());
if (!process.argv.includes('--no-bake')) {
  const webp = bake();
  save('tree-day.svg', group('day', webp.day));
  save('tree-night.svg', group('night', webp.night));
}
