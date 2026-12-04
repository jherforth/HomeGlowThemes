// Draws the Easter Egg Hunt theme's pictures into ../assets. HomeGlow
// ignores this folder; it is kept so the pictures can be redrawn.
//
//   node easter-egg-hunt/source/draw.mjs
//
// - scene-day.svg, scene-night.svg: the meadow along the bottom of the
//   screen, 2400 x 480. A bunny's burrow with a round door on the left, a
//   picket fence, blossom trees on the far hills, tulips and daisies, and
//   painted eggs tucked in the grass (glowing, at night). The bottom center
//   is left plain, since the dock covers it.
// - group-day.svg, group-night.svg: the Easter Bunny with his basket, the
//   chicks, the egg tree and hidden eggs (art.mjs), a sprite about
//   two-thirds of the way across, standing on the middle hill (8vh up, where
//   MID is flat), above the dock. The drawing is baked to a WebP inside the
//   SVG; at night the hidden eggs glow over it, the only parts redrawn.
//   Baking runs Microsoft Edge (or the browser in HOMEGLOW_BROWSER)
//   headless; on Windows through PowerShell.
// - bunny.svg (hopping in the grass), cloud.svg, sun.svg, moon.svg,
//   balloon.svg, butterfly-*.svg, ears.svg (top right of every card), egg-*.svg and
//   chick.svg (confetti).

import { spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EGG_COLORS, GROUP, INK, egg, f, grassBack, grassFront, groupLive, groupSvg, lin, outline, rad, seeded } from './art.mjs';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const save = (name, svg) => writeFileSync(join(ASSETS, name), `${svg}\n`);
const W = 2400, H = 480;
const ink = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-opacity="0.5"`;

const PALETTE = {
  day: {
    far: '#c9edb4', farTree: '#9ed58a', blossom: '#ffd0de', mid: '#aee08e', near: '#94d472', shade: '#7cc260',
    blade: '#7cc65c', blade2: '#6ab64e', mound: '#9ad77a', door: '#e8605a', wood: '#f6efe6', window: '#fff3b0',
    glow: 0, fence: '#ffffff', eggGlow: 0,
  },
  night: {
    far: '#4a4a86', farTree: '#3e5a7e', blossom: '#a888c8', mid: '#4a6a80', near: '#3f6670', shade: '#33565e',
    blade: '#4f7a78', blade2: '#456e6c', mound: '#4a7276', door: '#a8434a', wood: '#c9c0d8', window: '#ffe08a',
    glow: 0.9, fence: '#c9c3e0', eggGlow: 0.55,
  },
};
// The grass the group stands in: the middle hill's color.
const GRASS = {
  day: { base: PALETTE.day.mid, shade: '#8cc86e', blade: PALETTE.day.blade, blade2: PALETTE.day.blade2 },
  night: { base: PALETTE.night.mid, shade: '#3c5a6c', blade: PALETTE.night.blade, blade2: PALETTE.night.blade2 },
};

const FAR = [[0, 300], [300, 280], [600, 300], [900, 276], [1200, 290], [1500, 270], [1800, 288], [2100, 268], [2400, 286]];
const MID = [[0, 336], [250, 326], [520, 346], [800, 370], [1100, 384], [1400, 374], [1700, 370], [2000, 368], [2250, 350], [2400, 348]];
const NEAR = [[0, 428], [300, 420], [600, 416], [900, 424], [1200, 430], [1500, 422], [1800, 414], [2100, 420], [2400, 414]];
const yAt = (pts, x) => {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};
const ground = (pts, fill) => `<path d="${outline([[-40, pts[0][1]], ...pts, [W + 40, pts[pts.length - 1][1]]], false)}L${W + 40} ${H}L-40 ${H}Z" fill="${fill}" ${ink(2.5)}/>`;

// A cloud of round puffs, outlined only at its edge.
const puffs = (list, fill, w = 3) => list.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ink(w)}/>`).join('')
  + list.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"/>`).join('');

function farTrees(c, rnd) {
  let s = '';
  for (let x = 40; x < W; x += rnd.between(90, 200)) {
    if (x > 1300 && x < 2050) continue;
    const y = yAt(FAR, x) + 6, h = rnd.between(30, 54), blossom = rnd.random() > 0.5;
    s += `<rect x="${f(x - 3)}" y="${f(y - h * 0.5)}" width="6" height="${f(h * 0.5)}" fill="#8a6a5a"/>`;
    s += puffs([[x, y - h * 0.7, h * 0.32], [x - h * 0.22, y - h * 0.55, h * 0.24], [x + h * 0.22, y - h * 0.55, h * 0.24]], blossom ? c.blossom : c.farTree, 2);
  }
  return s;
}

function burrow(c, x, y) {
  const arch = `M${x - 150} ${y + 10} C${x - 130} ${y - 120} ${x + 130} ${y - 120} ${x + 150} ${y + 10}`;
  let s = `<path d="${arch}Z" fill="${c.mound}"/><path d="${arch}" fill="none" ${ink(3)}/>`;
  // Flowers and grass on the roof.
  for (const [dx, col] of [[-80, '#ff8fb1'], [-40, '#ffd166'], [10, '#ffffff'], [60, '#c4a2ff'], [100, '#ff8fb1']]) {
    const fy = y - 92 + Math.abs(dx) * 0.4;
    s += `<path d="M${x + dx} ${fy + 10} V${fy}" stroke="#5aa04a" stroke-width="2.5"/>`;
    for (let k = 0; k < 5; k += 1) s += `<ellipse cx="${x + dx}" cy="${fy - 4}" rx="3" ry="5.5" fill="${col}" transform="rotate(${k * 72} ${x + dx} ${fy})"/>`;
    s += `<circle cx="${x + dx}" cy="${fy}" r="2.8" fill="#f2b631"/>`;
  }
  // The round door, with a knob and a wreath of flowers; a round window.
  s += `<circle cx="${x}" cy="${y - 34}" r="40" fill="${c.wood}" ${ink(3)}/>`;
  s += `<circle cx="${x}" cy="${y - 34}" r="32" fill="${c.door}" ${ink(2.5)}/>`;
  s += `<path d="M${x - 12} ${y - 63}V${y - 5}M${x + 12} ${y - 63}V${y - 5}" stroke="#000" stroke-opacity="0.15" stroke-width="2"/>`;
  s += `<circle cx="${x + 20}" cy="${y - 18}" r="4" fill="#ffd166" ${ink(1.4)}/>`;
  s += `<circle cx="${x + 78}" cy="${y - 50}" r="20" fill="url(#lit)" opacity="${c.glow}"/>`;
  s += `<circle cx="${x + 78}" cy="${y - 50}" r="14" fill="${c.window}" stroke="${c.wood}" stroke-width="4"/><path d="M${x + 78} ${y - 64}V${y - 36}M${x + 64} ${y - 50}H${x + 92}" stroke="${c.wood}" stroke-width="2.5"/>`;
  // A carrot-shaped sign and a doormat.
  s += `<rect x="${x - 26}" y="${y + 2}" width="52" height="8" rx="4" fill="#c46a5a"/>`;
  s += `<path d="M${x - 120} ${y + 8} V${y - 30}" stroke="#a8703e" stroke-width="5"/><path d="M${x - 146} ${y - 46} L${x - 94} ${y - 52} L${x - 92} ${y - 34} L${x - 146} ${y - 30}Z" fill="#ff9a3a" ${ink(2)}/><path d="M${x - 92} ${y - 44} l10 -8 M${x - 92} ${y - 42} l12 0 M${x - 92} ${y - 40} l10 8" stroke="#5aa04a" stroke-width="3" stroke-linecap="round"/>`;
  return s;
}

function fence(c, x0, x1, base) {
  let s = `<path d="M${x0} ${f(base(x0) - 30)}L${x1} ${f(base(x1) - 30)}M${x0} ${f(base(x0) - 14)}L${x1} ${f(base(x1) - 14)}" stroke="${c.fence}" stroke-width="6" ${''}/>`;
  for (let x = x0; x <= x1; x += 26) {
    const y = base(x);
    s += `<path d="M${x - 7} ${f(y + 2)} V${f(y - 40)} L${x} ${f(y - 48)} L${x + 7} ${f(y - 40)} V${f(y + 2)}Z" fill="${c.fence}" ${ink(2)}/>`;
  }
  return s;
}

function tulips(x, y, n, rnd) {
  const COLS = ['#ff6f9f', '#ffd166', '#ff8a5c', '#c4a2ff', '#ff4f6a'];
  let s = '';
  for (let k = 0; k < n; k += 1) {
    const tx = x + k * 22 + rnd.between(-5, 5), h = rnd.between(40, 64), col = COLS[Math.floor(rnd.between(0, COLS.length))];
    s += `<path d="M${f(tx)} ${y} Q${f(tx + 3)} ${f(y - h / 2)} ${f(tx)} ${f(y - h)}" stroke="#4f9a3e" stroke-width="3.5" fill="none"/>`;
    s += `<path d="M${f(tx)} ${y} Q${f(tx - 16)} ${f(y - 20)} ${f(tx - 12)} ${f(y - 34)} Q${f(tx - 4)} ${f(y - 18)} ${f(tx)} ${y}Z" fill="#6ab64e" ${ink(1.4)}/>`;
    s += `<path d="M${f(tx - 10)} ${f(y - h + 2)} L${f(tx - 11)} ${f(y - h - 14)} L${f(tx - 4)} ${f(y - h - 8)} L${f(tx)} ${f(y - h - 18)} L${f(tx + 4)} ${f(y - h - 8)} L${f(tx + 11)} ${f(y - h - 14)} L${f(tx + 10)} ${f(y - h + 2)} Q${f(tx)} ${f(y - h + 10)} ${f(tx - 10)} ${f(y - h + 2)}Z" fill="${col}" ${ink(1.6)}/>`;
  }
  return s;
}

function daisies(c, rnd, x0, x1, yFn, n) {
  let s = '';
  for (let k = 0; k < n; k += 1) {
    const x = rnd.between(x0, x1), y = yFn(x) + rnd.between(6, 40), col = rnd.random() > 0.3 ? '#ffffff' : '#ffd166';
    for (let p = 0; p < 6; p += 1) s += `<ellipse cx="${f(x)}" cy="${f(y - 4)}" rx="2.4" ry="4.5" fill="${col}" transform="rotate(${p * 60} ${f(x)} ${f(y)})"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="#f2b631"/>`;
  }
  return s;
}

function scene(mode) {
  const c = PALETTE[mode];
  const rnd = seeded(mode === 'day' ? 404 : 405);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><defs>`
    + lin('eggshade', [[0, '#fff', 0.15], [0.5, '#fff', 0], [1, '#3a2a5a', 0.2]], 0, 0, 1, 1)
    + rad('lit', [[0, c.window, 0.9], [1, c.window, 0]])
    + EGG_COLORS.map((col, i) => rad(`eg${i}`, [[0, col[0], 0.8], [0.4, col[0], 0.3], [1, col[0], 0]])).join('')
    + '</defs>';
  s += ground(FAR, c.far) + farTrees(c, rnd);
  s += ground(MID, c.mid);
  s += burrow(c, 430, yAt(MID, 430) + 14);
  s += fence(c, 600, 860, (x) => yAt(MID, x) + 10);
  s += ground(NEAR, c.near);
  for (const [x0, y0, x1, y1] of [[60, 452, 420, 446], [1900, 452, 2340, 444]]) s += `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 - 12} ${x1} ${y1}" stroke="${c.shade}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  s += daisies(c, rnd, 20, 760, (x) => yAt(NEAR, x), 22) + daisies(c, rnd, 1700, 2380, (x) => yAt(NEAR, x), 18);
  s += daisies(c, rnd, 820, 2200, (x) => yAt(MID, x), 18);
  s += tulips(70, 470, 6, rnd) + tulips(560, 450, 5, rnd) + tulips(2120, 462, 7, rnd);
  // Eggs hidden in the grass, glowing at night.
  [[210, 448, 15, -12], [470, 430, 12, 10], [700, 458, 14, 6], [1960, 446, 14, -8], [2300, 460, 13, 14], [880, 398, 10, -6], [1880, 384, 11, 8]].forEach(([x, y, r, a], k) => {
    if (c.eggGlow) s += `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#eg${k % EGG_COLORS.length})" opacity="${c.eggGlow}"/>`;
    s += egg(x, y, r, EGG_COLORS[k % EGG_COLORS.length], k + 1, a);
    s += `<path d="M${x - r} ${y + r * 0.8} q4 -12 6 0 q3 -10 6 0 q3 -12 6 0 q3 -10 6 0" fill="${c.blade}"/>`;
  });
  return `${s}</svg>`;
}

// ---------------------------------------------------------------- the group

const BROWSER = process.env.HOMEGLOW_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
// Twilight falls on the baked drawing as a lavender wash over it alone.
const NIGHT_WASH = 'rgba(46, 34, 100, 0.32)';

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
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GROUP.width} ${GROUP.height}">`;
  s += grassBack(GRASS[mode]);
  s += `<image href="data:image/webp;base64,${webp}" width="${GROUP.width}" height="${GROUP.height}"/>`;
  s += grassFront(GRASS[mode], seeded(99));
  if (mode === 'night') s += groupLive();
  return `${s}</svg>`;
}

// ---------------------------------------------------------------- small pictures

const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;

// A bunny sitting in the grass, side on, facing right.
function bunnySmall(fur, shade) {
  let s = `<ellipse cx="26" cy="66" rx="10" ry="9" fill="#ffffff" ${ink(2)}/>`;
  s += `<path d="${outline([[30, 88, 's'], [24, 70], [32, 50], [52, 42], [70, 50], [76, 70], [72, 88, 's']])}" fill="${fur}" ${ink(2.4)}/>`;
  s += `<ellipse cx="46" cy="86" rx="16" ry="5" fill="${shade}" ${ink(2)}/>`;
  s += `<path d="${outline([[58, 32], [56, 6], [62, 2], [68, 26], [70, 34]])}" fill="${fur}" ${ink(2.4)}/><path d="M60 28 L60 10 L64 10 L66 28Z" fill="#ffc2d4"/>`;
  s += `<path d="${outline([[66, 34], [72, 8], [78, 6], [78, 30], [74, 38]])}" fill="${fur}" ${ink(2.4)}/>`;
  s += `<ellipse cx="72" cy="44" rx="18" ry="15" fill="${fur}" ${ink(2.4)}/>`;
  s += '<circle cx="78" cy="40" r="3" fill="#2d2440"/><circle cx="79" cy="39" r="1" fill="#fff"/><circle cx="89" cy="46" r="2.6" fill="#ff7a9c"/><circle cx="80" cy="49" r="3" fill="#ffb3c8" opacity="0.7"/>';
  s += `<path d="M62 80 q6 6 14 6" stroke="${INK}" stroke-opacity="0.5" stroke-width="2" fill="none"/>`;
  return svg(100, 96, s);
}

function cloud() {
  return svg(200, 100, puffs([[50, 64, 30], [86, 44, 36], [128, 50, 32], [160, 66, 26], [100, 70, 30], [30, 74, 20]], '#ffffff', 3));
}

function sun() {
  let s = '';
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI) / 6;
    s += `<path d="M${f(60 + Math.cos(a) * 36)} ${f(60 + Math.sin(a) * 36)} L${f(60 + Math.cos(a + 0.12) * 54)} ${f(60 + Math.sin(a + 0.12) * 54)} L${f(60 + Math.cos(a - 0.12) * 54)} ${f(60 + Math.sin(a - 0.12) * 54)}Z" fill="#ffc94a" ${ink(1.6)}/>`;
  }
  s += `<circle cx="60" cy="60" r="34" fill="url(#s)" ${ink(2.4)}/>`;
  s += '<path d="M46 56 q4 -5 8 0 M66 56 q4 -5 8 0" stroke="#5b4a72" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  s += '<path d="M48 68 q12 10 24 0" stroke="#5b4a72" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="44" cy="66" r="4.5" fill="#ff9a8a" opacity="0.6"/><circle cx="76" cy="66" r="4.5" fill="#ff9a8a" opacity="0.6"/>';
  return svg(120, 120, s, rad('s', [[0, '#fff3a6'], [1, '#ffd166']], 0.4, 0.4, 0.7));
}

function moon() {
  let s = '<circle cx="60" cy="60" r="58" fill="url(#g)"/>';
  s += `<path d="M76 22 A40 40 0 1 0 92 86 A32 32 0 1 1 76 22Z" fill="#fff6d0" ${ink(2.4)}/>`;
  s += '<path d="M40 60 q4 4 8 0" stroke="#5b4a72" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M44 74 q6 4 12 0" stroke="#5b4a72" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="38" cy="70" r="4" fill="#ffb3c8" opacity="0.6"/>';
  return svg(120, 120, s, rad('g', [[0.4, '#fff6d0', 0.45], [1, '#fff6d0', 0]]));
}

// An egg-shaped hot-air balloon with a bunny in the basket.
function balloon() {
  let s = '';
  s += egg(60, 62, 52, ['#ff8fb1', '#ffd6e3', '#ffffff'], 0);
  s += '<path d="M28 100 L46 140 M92 100 L74 140" stroke="#8a5a32" stroke-width="2"/>';
  s += `<path d="${outline([[54, 128], [52, 112], [56, 110], [60, 126]])}" fill="#ffffff" ${ink(1.6)}/><path d="${outline([[64, 126], [66, 108], [70, 110], [68, 128]])}" fill="#ffffff" ${ink(1.6)}/>`;
  s += `<circle cx="61" cy="134" r="8" fill="#ffffff" ${ink(1.6)}/><circle cx="58" cy="133" r="1.2" fill="#2d2440"/><circle cx="64" cy="133" r="1.2" fill="#2d2440"/>`;
  s += `<path d="M44 138 H76 L72 158 H48Z" fill="#d9a066" ${ink(2)}/><path d="M46 146 H74 M47 152 H73" stroke="#8a5a32" stroke-width="1.4"/>`;
  return svg(120, 162, s, lin('eggshade', [[0, '#fff', 0.15], [0.5, '#fff', 0], [1, '#3a2a5a', 0.2]], 0, 0, 1, 1));
}

function butterfly(a, b) {
  let s = '';
  for (const sx of [1, -1]) {
    s += `<g transform="translate(50 40) scale(${sx} 1)"><path d="${outline([[2, -4], [16, -30], [38, -34], [42, -18], [28, -4]])}" fill="${a}" ${ink(2)}/>`;
    s += `<path d="${outline([[2, 2], [24, 6], [34, 22], [22, 32], [8, 24]])}" fill="${b}" ${ink(2)}/><circle cx="26" cy="-20" r="5" fill="#ffffff" opacity="0.8"/><circle cx="20" cy="16" r="4" fill="#ffffff" opacity="0.7"/></g>`;
  }
  s += `<ellipse cx="50" cy="42" rx="4" ry="16" fill="#5b4a72"/><circle cx="50" cy="24" r="5" fill="#5b4a72"/>`;
  s += '<path d="M48 20 Q42 8 36 6 M52 20 Q58 8 64 6" stroke="#5b4a72" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="36" cy="6" r="2.4" fill="#5b4a72"/><circle cx="64" cy="6" r="2.4" fill="#5b4a72"/>';
  return svg(100, 80, s);
}

// Bunny ears, peeking over the top right of each card, in from the corner.
function ears() {
  let s = '<g transform="translate(10 0)">';
  s += `<path d="${outline([[18, 58, 's'], [12, 30], [14, 8], [24, 4], [32, 26], [34, 58, 's']])}" fill="#ffffff" ${ink(2.6)}/><path d="${outline([[20, 54, 's'], [17, 30], [19, 14], [24, 12], [28, 28], [29, 54, 's']])}" fill="#ffc2d4"/>`;
  s += `<path d="${outline([[38, 58, 's'], [42, 28], [52, 8], [62, 6], [60, 28], [52, 58, 's']])}" fill="#ffffff" ${ink(2.6)}/><path d="${outline([[42, 54, 's'], [46, 30], [53, 14], [57, 14], [55, 30], [48, 54, 's']])}" fill="#ffc2d4"/>`;
  return svg(100, 60, `${s}</g>`);
}

function eggPicture(k) {
  return svg(40, 52, egg(20, 26, 23, EGG_COLORS[k], k), lin('eggshade', [[0, '#fff', 0.15], [0.5, '#fff', 0], [1, '#3a2a5a', 0.2]], 0, 0, 1, 1));
}

function chickPicture() {
  // The chick from art.mjs's group, on its own.
  const g = groupSvg();
  const m = g.match(/<g transform="translate\(462 282\) scale\(1 1\)">.*?<\/g>/);
  return svg(60, 64, m[0].replace('translate(462 282) scale(1 1)', 'translate(28 58) scale(1 1)'), rad('chick', [[0, '#fff3a6'], [1, '#f6cf3a']], 0.4, 0.35, 0.7));
}

// ---------------------------------------------------------------- write

save('scene-day.svg', scene('day'));
save('scene-night.svg', scene('night'));
save('bunny.svg', bunnySmall('#ffffff', '#ece4f2'));
save('bunny-brown.svg', bunnySmall('#d9b08c', '#c49a74'));
save('cloud.svg', cloud());
save('sun.svg', sun());
save('moon.svg', moon());
save('balloon.svg', balloon());
save('butterfly-pink.svg', butterfly('#ff8fb1', '#ffd166'));
save('butterfly-blue.svg', butterfly('#7cc8ff', '#c4a2ff'));
save('ears.svg', ears());
[0, 1, 2, 4].forEach((k, i) => save(`egg-${i + 1}.svg`, eggPicture(k)));
save('chick.svg', chickPicture());
if (!process.argv.includes('--no-bake')) {
  const webp = bake();
  save('group-day.svg', group('day', webp.day));
  save('group-night.svg', group('night', webp.night));
}
