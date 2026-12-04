// The Easter Egg Hunt theme's drawings, as functions that return SVG.
// draw.mjs writes them to ../assets. Storybook style: soft shading and a
// gentle outline on everything.

export const f = (n) => Math.round(n * 10) / 10;

export function seeded(seed) {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return { random, between: (a, b) => a + random() * (b - a) };
}

// A smooth outline through points; [x, y, 's'] marks a sharp corner.
export function outline(pts, closed = true) {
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

export const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`
  + stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</linearGradient>';
export const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">`
  + stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</radialGradient>';

export const INK = '#5b4a72';
const ink = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-opacity="0.55"`;

// ---------------------------------------------------------------- eggs

export const EGG_COLORS = [
  ['#ff8fb1', '#ffd6e3', '#ffffff'], ['#7cc8ff', '#d6efff', '#ffffff'], ['#ffd166', '#fff1c2', '#ff8fb1'],
  ['#9be38a', '#e0f8d8', '#ffffff'], ['#c4a2ff', '#ece0ff', '#ffd166'], ['#ffa96b', '#ffe2cc', '#7cc8ff'],
];
let eggId = 0;

/** A painted egg centered at (cx, cy); `p` picks the pattern, `c` the colors. */
export function egg(cx, cy, ry, c, p = 0, angle = 0) {
  const rx = ry * 0.76, id = `egg${(eggId += 1)}`;
  const shape = `M${f(cx)} ${f(cy - ry)}C${f(cx + rx * 0.98)} ${f(cy - ry)} ${f(cx + rx * 1.08)} ${f(cy + ry * 0.36)} ${f(cx + rx)} ${f(cy + ry * 0.5)}C${f(cx + rx * 0.86)} ${f(cy + ry)} ${f(cx - rx * 0.86)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ry * 0.5)}C${f(cx - rx * 1.08)} ${f(cy + ry * 0.36)} ${f(cx - rx * 0.98)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)}Z`;
  let s = `<g transform="rotate(${angle} ${f(cx)} ${f(cy)})"><clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${c[0]}"/><g clip-path="url(#${id})">`;
  const band = (y, h, col) => `<rect x="${f(cx - rx - 2)}" y="${f(y)}" width="${f(rx * 2 + 4)}" height="${f(h)}" fill="${col}"/>`;
  if (p % 4 === 0) {
    // A zigzag band between two stripes.
    let z = `M${f(cx - rx - 2)} ${f(cy)}`;
    for (let k = 0; k <= 8; k += 1) z += `L${f(cx - rx + (k * rx) / 4)} ${f(cy + (k % 2 ? -ry * 0.14 : ry * 0.14))}`;
    s += band(cy - ry * 0.42, ry * 0.12, c[1]) + band(cy + ry * 0.32, ry * 0.12, c[1]);
    s += `<path d="${z}" stroke="${c[2]}" stroke-width="${f(ry * 0.1)}" fill="none" stroke-linejoin="round"/>`;
  } else if (p % 4 === 1) {
    // Polka dots.
    for (const [dx, dy] of [[-0.4, -0.5], [0.3, -0.3], [-0.2, 0.05], [0.45, 0.25], [-0.5, 0.45], [0.1, 0.62]]) s += `<circle cx="${f(cx + dx * rx)}" cy="${f(cy + dy * ry)}" r="${f(ry * 0.12)}" fill="${c[2]}"/>`;
  } else if (p % 4 === 2) {
    // Bands of color.
    s += band(cy - ry * 0.5, ry * 0.2, c[1]) + band(cy - ry * 0.05, ry * 0.18, c[2]) + band(cy + ry * 0.4, ry * 0.2, c[1]);
  } else {
    // Wavy stripes.
    for (const t of [-0.35, 0.1, 0.55]) {
      let w = `M${f(cx - rx - 2)} ${f(cy + t * ry)}`;
      for (let k = 0; k < 4; k += 1) w += `q${f(rx / 4)} ${f(ry * 0.12 * (k % 2 ? 1 : -1))} ${f(rx / 2)} 0`;
      s += `<path d="${w}" stroke="${k2(c, t)}" stroke-width="${f(ry * 0.12)}" fill="none"/>`;
    }
  }
  s += `<path d="${shape}" fill="url(#eggshade)"/></g><path d="${shape}" fill="none" ${ink(1.8)}/>`;
  s += `<ellipse cx="${f(cx - rx * 0.36)}" cy="${f(cy - ry * 0.42)}" rx="${f(rx * 0.18)}" ry="${f(ry * 0.22)}" fill="#fff" opacity="0.6" transform="rotate(-20 ${f(cx - rx * 0.36)} ${f(cy - ry * 0.42)})"/>`;
  return `${s}</g>`;
}
const k2 = (c, t) => (t > 0 ? c[2] === '#ffffff' ? c[1] : c[2] : c[1]);

// ---------------------------------------------------------------- the group
// The Easter Bunny with a basket of eggs, chicks, an egg tree, and eggs hidden
// in the grass, in an 880 x 300 picture whose bottom edge stands in the grass.

export const GROUP = { width: 880, height: 300 };

/** The eggs that glow after dark: [x, y, radius, color]. */
export const GLOW_EGGS = [];
const hidden = (x, y, ry, k, angle) => {
  GLOW_EGGS.push([x, y, ry * 1.9, EGG_COLORS[k % EGG_COLORS.length][0]]);
  return egg(x, y, ry, EGG_COLORS[k % EGG_COLORS.length], k, angle);
};

function eggTree(rnd) {
  let s = '';
  s += `<path d="${outline([[96, 276, 's'], [102, 220], [98, 170], [84, 128], [92, 124], [110, 160], [118, 126], [132, 92], [140, 96], [128, 140], [124, 180], [128, 230], [138, 276, 's']])}" fill="url(#bark)" ${ink()}/>`;
  s += `<path d="M110 160 C90 140 70 132 52 132 M124 150 C150 130 176 128 196 136 M118 120 C110 96 100 80 88 70" stroke="#8a5a3a" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  // Blossom clouds.
  // Drawn twice, outlined then not, so only the outer edge of the cloud is inked.
  const puffs = [[60, 124, 30], [92, 92, 34], [140, 74, 34], [188, 100, 30], [124, 120, 30], [78, 66, 24], [176, 62, 24], [40, 104, 22], [210, 128, 22], [110, 140, 26], [160, 130, 26], [114, 52, 22]];
  for (const [x, y, r] of puffs) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc9da" ${ink(4)}/>`;
  for (const [x, y, r] of puffs) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#blossom)"/>`;
  for (let k = 0; k < 36; k += 1) {
    const a = rnd.between(0, Math.PI * 2), r = rnd.between(0, 70), x = 128 + Math.cos(a) * r * 1.2, y = 92 + Math.sin(a) * r * 0.6;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rnd.between(2.5, 4.5))}" fill="${k % 3 ? '#ffffff' : '#ff8fb1'}" opacity="0.9"/>`;
  }
  // Eggs hanging on ribbons.
  [[52, 150], [86, 140], [168, 138], [204, 140], [118, 150], [150, 106]].forEach(([x, y], k) => {
    s += `<path d="M${x} ${y - 24}V${y - 11}" stroke="#ff8fb1" stroke-width="1.6"/>`;
    s += egg(x, y, 11, EGG_COLORS[(k + 2) % EGG_COLORS.length], k + 1);
  });
  return s;
}

function bunny() {
  let s = '';
  // Ears (one bent), inner pink.
  s += `<path d="${outline([[342, 112], [326, 62], [322, 26], [334, 18], [346, 44], [356, 104]])}" fill="url(#fur)" ${ink()}/>`;
  s += `<path d="${outline([[338, 100], [330, 60], [330, 32], [337, 32], [344, 64], [348, 100]])}" fill="#ffc2d4"/>`;
  s += `<path d="${outline([[368, 104], [380, 60], [394, 30], [412, 22, 's'], [418, 34], [404, 44], [392, 70], [382, 108]])}" fill="url(#fur)" ${ink()}/>`;
  s += `<path d="${outline([[374, 98], [384, 62], [396, 38], [406, 32], [398, 48], [388, 72], [380, 100]])}" fill="#ffc2d4"/>`;
  // Feet.
  s += `<ellipse cx="334" cy="282" rx="24" ry="10" fill="url(#fur)" ${ink()}/><ellipse cx="390" cy="282" rx="24" ry="10" fill="url(#fur)" ${ink()}/>`;
  s += '<ellipse cx="328" cy="283" rx="7" ry="4" fill="#ffc2d4"/><ellipse cx="396" cy="283" rx="7" ry="4" fill="#ffc2d4"/>';
  // Body, belly, tail.
  s += `<circle cx="414" cy="244" r="13" fill="#ffffff" ${ink(1.6)}/>`;
  s += `<path d="${outline([[316, 276], [308, 240], [314, 202], [334, 178], [362, 170], [390, 178], [410, 202], [416, 240], [408, 276]])}" fill="url(#fur)" ${ink()}/>`;
  s += '<ellipse cx="362" cy="236" rx="32" ry="38" fill="#fffaf3"/>';
  // Head, cheeks, face.
  s += `<circle cx="362" cy="138" r="42" fill="url(#fur)" ${ink()}/>`;
  s += '<ellipse cx="336" cy="156" rx="19" ry="14" fill="#ffffff"/><ellipse cx="388" cy="156" rx="19" ry="14" fill="#ffffff"/>';
  s += '<circle cx="332" cy="150" r="8" fill="#ffb3c8" opacity="0.7"/><circle cx="392" cy="150" r="8" fill="#ffb3c8" opacity="0.7"/>';
  for (const ex of [347, 377]) s += `<ellipse cx="${ex}" cy="132" rx="6.5" ry="8.5" fill="#2d2440"/><circle cx="${ex + 2}" cy="129" r="2.6" fill="#fff"/><circle cx="${ex - 2}" cy="136" r="1.2" fill="#fff"/>`;
  s += '<path d="M356 148 Q362 144 368 148 Q366 154 362 155 Q358 154 356 148Z" fill="#ff7a9c"/>';
  s += '<path d="M362 155 V160 M362 160 Q356 166 350 162 M362 160 Q368 166 374 162" stroke="#5b4a72" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
  s += '<rect x="357" y="161" width="5" height="7" rx="1.5" fill="#fff" stroke="#c9bcd6" stroke-width="0.8"/><rect x="362" y="161" width="5" height="7" rx="1.5" fill="#fff" stroke="#c9bcd6" stroke-width="0.8"/>';
  s += '<path d="M330 154 H310 M330 158 L312 164 M394 154 H414 M394 158 L412 164" stroke="#8a7a9a" stroke-width="1.2" stroke-linecap="round"/>';
  // Bow tie.
  s += `<path d="M362 182 L342 172 L342 194Z M362 182 L382 172 L382 194Z" fill="#7cc8ff" ${ink(1.6)}/><circle cx="362" cy="182" r="5" fill="#4aa8f0"/>`;
  // Basket: handle, back rim, eggs, paper grass, front, weave.
  s += '<path d="M318 226 C318 186 406 186 406 226" stroke="#b9824a" stroke-width="7" fill="none" stroke-linecap="round"/>';
  s += '<ellipse cx="362" cy="226" rx="48" ry="11" fill="#8a5a32"/>';
  [[332, 218, 0], [352, 212, 1], [372, 214, 2], [392, 218, 3], [362, 222, 4]].forEach(([x, y, k]) => {
    s += egg(x, y, 14, EGG_COLORS[k], k, (k - 2) * 8);
  });
  s += '<path d="M316 226 l6 -10 l4 10 l5 -12 l4 12 l6 -9 l3 9 l7 -11 l3 11 l6 -10 l4 10 l6 -12 l3 12 l6 -9 l4 9 l6 -11 l4 11 l5 -8 l3 8Z" fill="#9be38a"/>';
  s += `<path d="${outline([[312, 226, 's'], [412, 226, 's'], [404, 262], [390, 274], [334, 274], [320, 262]])}" fill="url(#basket)" ${ink()}/>`;
  s += '<path d="M318 240 H406 M322 254 H402 M328 266 H396" stroke="#8a5a32" stroke-width="2" opacity="0.7"/>';
  let weave = '';
  for (let x = 324; x < 404; x += 12) weave += `M${x} 228 V272`;
  s += `<path d="${weave}" stroke="#8a5a32" stroke-width="1.4" opacity="0.5"/>`;
  s += '<path d="M330 236 l-8 -6 l1 10Z M330 236 l8 -6 l-1 10Z" fill="#ff8fb1"/><circle cx="330" cy="236" r="3" fill="#ff6f9f"/>';
  // Arms, and paws on the handle.
  s += `<path d="${outline([[314, 214], [318, 200], [330, 192], [350, 198], [344, 210], [326, 220]])}" fill="url(#fur)" ${ink()}/>`;
  s += `<path d="${outline([[410, 214], [406, 200], [394, 192], [374, 198], [380, 210], [398, 220]])}" fill="url(#fur)" ${ink()}/>`;
  s += `<ellipse cx="353" cy="200" rx="8" ry="7" fill="#ffffff" ${ink(1.6)}/><ellipse cx="371" cy="200" rx="8" ry="7" fill="#ffffff" ${ink(1.6)}/>`;
  return s;
}

function chick(x, y, s = 1, flip = false) {
  const t = `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`;
  let g = `<g transform="${t}">`;
  g += '<path d="M-6 0 v6 l-5 2 M-6 6 l3 3 M6 0 v6 l5 2 M6 6 l-3 3" stroke="#ff9a3a" stroke-width="2" stroke-linecap="round" fill="none"/>';
  g += `<ellipse cx="0" cy="-14" rx="18" ry="16" fill="url(#chick)" ${ink(1.8)}/>`;
  g += `<circle cx="6" cy="-34" r="12" fill="url(#chick)" ${ink(1.8)}/>`;
  g += '<path d="M2 -46 q2 -6 6 -4 q0 -4 4 -2" stroke="#f2b631" stroke-width="2" fill="none" stroke-linecap="round"/>';
  g += '<path d="M16 -36 l8 2 l-8 3Z" fill="#ff9a3a"/>';
  g += '<circle cx="10" cy="-37" r="2.4" fill="#2d2440"/><circle cx="10.8" cy="-37.8" r="0.8" fill="#fff"/>';
  g += '<circle cx="12" cy="-31" r="2.6" fill="#ffb3c8" opacity="0.7"/>';
  g += `<path d="M-12 -16 q-6 8 4 12 q8 -2 10 -8" fill="#f9d64a" ${ink(1.4)}/>`;
  return `${g}</g>`;
}

// A chick hatching: the bottom of the shell, the chick, the top as a hat.
function hatchling(x, y) {
  let s = chick(x, y - 8, 0.9);
  s += `<path d="M${x - 22} ${y - 26} l6 -8 l5 8 l6 -9 l5 9 l6 -8 l5 8 l6 -8 l5 8 C${x + 26} ${y} ${x + 12} ${y + 6} ${x} ${y + 6} C${x - 12} ${y + 6} ${x - 26} ${y} ${x - 22} ${y - 26}Z" fill="#fffaf0" ${ink(1.8)}/>`;
  s += `<path d="M${x - 10} ${y - 12} q4 -4 8 0 q4 4 8 0" stroke="#ff8fb1" stroke-width="3" fill="none"/>`;
  s += `<path d="M${x - 9} ${y - 58} C${x - 8} ${y - 70} ${x + 18} ${y - 72} ${x + 20} ${y - 58} l-5 -4 l-5 5 l-5 -5 l-5 5Z" fill="#fffaf0" ${ink(1.6)} transform="rotate(-12 ${x} ${y - 60})"/>`;
  return s;
}

/** Grass under the group, per mode, behind it. */
export function grassBack(c) {
  let s = `<defs>${rad('grassbase', [[0, c.base], [0.7, c.base], [1, c.base, 0]])}</defs>`;
  s += '<ellipse cx="440" cy="290" rx="460" ry="26" fill="url(#grassbase)"/>';
  s += `<ellipse cx="362" cy="286" rx="80" ry="8" fill="${c.shade}" opacity="0.6"/><ellipse cx="120" cy="280" rx="70" ry="8" fill="${c.shade}" opacity="0.6"/>`;
  return s;
}

/** Grass tufts and flowers in front. */
export function grassFront(c, rnd) {
  let s = '';
  for (let x = 4; x < GROUP.width - 4; x += rnd.between(16, 30)) {
    const h = rnd.between(10, 22);
    s += `<path d="M${f(x - 7)} 300 Q${f(x - 5)} ${f(300 - h * 0.6)} ${f(x - 9)} ${f(300 - h)} Q${f(x - 1)} ${f(300 - h * 0.5)} ${f(x)} 300 Q${f(x + 2)} ${f(300 - h * 0.7)} ${f(x + 6)} ${f(300 - h * 1.1)} Q${f(x + 6)} ${f(300 - h * 0.5)} ${f(x + 8)} 300Z" fill="${rnd.random() > 0.5 ? c.blade : c.blade2}"/>`;
  }
  for (const [x, col] of [[230, '#ffffff'], [470, '#ffd166'], [640, '#ffffff'], [800, '#ff8fb1'], [40, '#ffd166']]) {
    s += `<g transform="translate(${x} 288)">`;
    for (let k = 0; k < 6; k += 1) s += `<ellipse cx="0" cy="-5" rx="2.6" ry="5" fill="${col}" transform="rotate(${k * 60})"/>`;
    s += '<circle r="2.6" fill="#f2b631"/></g>';
  }
  return s;
}

/** The group, with `grass` (a palette entry) to stand in, if given. */
export function groupSvg({ grass = null } = {}) {
  eggId = 0;
  GLOW_EGGS.length = 0;
  const rnd = seeded(2027);
  const defs = [
    lin('fur', [[0, '#ffffff'], [1, '#e7e0ef']], 0, 0, 1, 1),
    lin('bark', [[0, '#a46c44'], [1, '#6e4428']], 0, 0, 1, 0),
    rad('blossom', [[0, '#ffe6ee'], [0.7, '#ffc9da'], [1, '#ffb0c8']], 0.4, 0.35, 0.7),
    lin('basket', [[0, '#d9a066'], [1, '#a8703e']]),
    rad('chick', [[0, '#fff3a6'], [1, '#f6cf3a']], 0.4, 0.35, 0.7),
    lin('eggshade', [[0, '#fff', 0.15], [0.5, '#fff', 0], [1, '#3a2a5a', 0.2]], 0, 0, 1, 1),
  ].join('');
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GROUP.width} ${GROUP.height}"><defs>${defs}</defs>`;
  if (grass) s += grassBack(grass);
  s += eggTree(rnd);
  s += hidden(220, 274, 13, 0, -10) + hidden(258, 282, 11, 3, 14);
  s += bunny();
  s += chick(462, 282, 1) + chick(506, 286, 0.8, true) + hatchling(560, 284);
  s += hidden(620, 280, 14, 1, 8) + hidden(680, 286, 11, 4, -16) + hidden(736, 276, 15, 2, 4) + hidden(800, 284, 12, 5, -6) + hidden(850, 280, 10, 0, 18);
  if (grass) s += grassFront(grass, seeded(99));
  return `${s}</svg>`;
}

/** The live part after dark: the hidden eggs glowing, softly, by turns. */
export function groupLive() {
  let s = '<style>.g{animation:glow 2.6s ease-in-out infinite alternate}@keyframes glow{from{opacity:1}to{opacity:0.35}}'
    + '@media (prefers-reduced-motion: reduce){.g{animation:none}}</style><defs>';
  GLOW_EGGS.forEach(([, , , c], i) => { s += rad(`gl${i}`, [[0, c, 0.75], [0.45, c, 0.3], [1, c, 0]]); });
  s += '</defs>';
  GLOW_EGGS.forEach(([x, y, r], i) => {
    s += `<circle class="g" style="animation-delay:${f(-i * 0.7)}s" cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#gl${i})"/>`;
  });
  return s;
}
