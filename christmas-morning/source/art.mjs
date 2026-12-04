// The Christmas Morning theme's drawings, as functions that return SVG.
// draw.mjs writes them to ../assets.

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

const lin = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`
  + stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</linearGradient>';
const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">`
  + stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</radialGradient>';

// ---------------------------------------------------------------- the group
// The tree with its gifts, Santa and Rudolph, in a 820 x 300 picture whose
// bottom edge stands in the snow. Light comes from the upper left.

export const GROUP = { width: 1180, height: 300 };
const TREE = { x: 170, top: 22, base: 262 };
const TIERS = [[24, 96, 66], [70, 150, 100], [124, 206, 132], [178, 262, 158]];

// Where a point inside the tree is, so lights and ornaments land on it.
const treeHalfWidth = (y) => {
  for (const [top, bottom, w] of TIERS.slice().reverse()) if (y >= top && y <= bottom) return w * ((y - top) / (bottom - top)) * 0.92;
  return 0;
};

function tree(rnd) {
  let s = '';
  // Trunk.
  s += `<rect x="${TREE.x - 14}" y="230" width="28" height="44" fill="url(#trunk)"/>`;
  // Tiers, bottom first, each with drooping scallops and a shadow under the one above.
  for (let i = TIERS.length - 1; i >= 0; i -= 1) {
    const [top, bottom, w] = TIERS[i];
    const n = 5 + i;
    let d = `M${TREE.x} ${top} C${TREE.x - w * 0.3} ${top + (bottom - top) * 0.45} ${TREE.x - w * 0.8} ${bottom - 14} ${TREE.x - w} ${bottom}`;
    for (let k = 0; k < n; k += 1) {
      const x0 = TREE.x - w + (2 * w * k) / n, x1 = TREE.x - w + (2 * w * (k + 1)) / n;
      d += `Q${f((x0 + x1) / 2)} ${f(bottom + 9)} ${f(x1)} ${bottom}`;
    }
    d += `C${TREE.x + w * 0.8} ${bottom - 14} ${TREE.x + w * 0.3} ${top + (bottom - top) * 0.45} ${TREE.x} ${top}Z`;
    s += `<clipPath id="tier${i}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#needles)"/>`;
    // Needle texture: short strokes along the scallops.
    let tex = '';
    for (let k = 0; k < n * 6; k += 1) {
      const x = TREE.x - w + rnd.random() * 2 * w, y = bottom - rnd.random() * (bottom - top) * 0.55;
      if (Math.abs(x - TREE.x) > treeHalfWidth(y) + 4) continue;
      tex += `M${f(x)} ${f(y)}l${f(rnd.between(-4, 4))} ${f(rnd.between(4, 8))}`;
    }
    s += `<path d="${tex}" stroke="#1b5a35" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>`;
    // Snow on the upper left of each tier.
    s += `<path d="M${TREE.x - 4} ${top + 6} C${TREE.x - w * 0.25} ${top + (bottom - top) * 0.4} ${TREE.x - w * 0.6} ${bottom - 22} ${TREE.x - w * 0.86} ${bottom - 6} C${TREE.x - w * 0.6} ${bottom - 16} ${TREE.x - w * 0.3} ${top + (bottom - top) * 0.5} ${TREE.x - 4} ${top + 16}Z" fill="#ffffff" opacity="0.8"/>`;
    if (i > 0) { const [, pb, pw] = TIERS[i - 1]; s += `<path clip-path="url(#tier${i})" d="M${TREE.x - pw} ${pb} Q${TREE.x} ${pb + 16} ${TREE.x + pw} ${pb}" stroke="#0f3a22" stroke-width="12" fill="none" opacity="0.3"/>`; }
  }
  // Gold bead garlands draped across.
  for (const [y, w, sag] of [[78, 44, 12], [126, 74, 16], [178, 104, 18], [228, 132, 20]]) {
    s += `<path d="M${TREE.x - w} ${y - sag * 0.6} Q${TREE.x} ${y + sag} ${TREE.x + w} ${y - sag * 0.2}" stroke="#f3c64a" stroke-width="3.6" stroke-dasharray="0.1 6" stroke-linecap="round" fill="none"/>`;
  }
  // Ornaments.
  const COLORS = [['#d6263a', '#ff8a8f'], ['#f2b631', '#fff0b0'], ['#2f6fd6', '#9cc4ff'], ['#cfd6e0', '#ffffff'], ['#8e3fb5', '#e0b0ff']];
  const placed = [];
  for (let tries = 0; placed.length < 22 && tries < 600; tries += 1) {
    const y = rnd.between(50, 250), hw = treeHalfWidth(y) - 10;
    if (hw < 8) continue;
    const x = TREE.x + rnd.between(-hw, hw), r = rnd.between(6, 9);
    if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + 14)) continue;
    placed.push({ x, y, r, c: COLORS[placed.length % COLORS.length] });
  }
  for (const o of placed) {
    s += `<path d="M${f(o.x)} ${f(o.y - o.r - 6)}V${f(o.y - o.r)}" stroke="#b08a3a" stroke-width="1"/>`;
    s += `<circle cx="${f(o.x)}" cy="${f(o.y)}" r="${f(o.r)}" fill="${o.c[0]}"/>`;
    s += `<circle cx="${f(o.x + o.r * 0.25)}" cy="${f(o.y + o.r * 0.25)}" r="${f(o.r * 0.75)}" fill="#000" opacity="0.15"/>`;
    s += `<circle cx="${f(o.x - o.r * 0.35)}" cy="${f(o.y - o.r * 0.35)}" r="${f(o.r * 0.3)}" fill="${o.c[1]}" opacity="0.9"/>`;
    s += `<rect x="${f(o.x - 2.5)}" y="${f(o.y - o.r - 2.5)}" width="5" height="3.5" rx="1" fill="#c9a04a"/>`;
  }
  // The light strings' wire.
  for (const [y, w, sag] of [[60, 30, 8], [104, 60, 14], [154, 90, 16], [204, 120, 18], [250, 146, 16]]) {
    s += `<path d="M${TREE.x - w} ${y - sag * 0.4} Q${TREE.x} ${y + sag} ${TREE.x + w} ${y - sag * 0.4}" stroke="#163d22" stroke-width="1.2" fill="none" opacity="0.8"/>`;
  }
  return s;
}

/** The tree's lights: [x, y, color], along the strings. */
const LIGHT_COLORS = ['#ffd75e', '#ff5a5a', '#62d26f', '#5aa8ff', '#fff4d6'];
export function treeLights() {
  const COLORS = LIGHT_COLORS;
  const lights = [];
  let k = 0;
  for (const [y, w, sag] of [[60, 30, 8], [104, 60, 14], [154, 90, 16], [204, 120, 18], [250, 146, 16]]) {
    const n = Math.round(w / 12) + 2;
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const x = (1 - t) ** 2 * (TREE.x - w) + 2 * (1 - t) * t * TREE.x + t * t * (TREE.x + w);
      const yy = (1 - t) ** 2 * (y - sag * 0.4) + 2 * (1 - t) * t * (y + sag) + t * t * (y - sag * 0.4);
      lights.push([f(x), f(yy + 2.5), COLORS[k % COLORS.length]]);
      k += 1;
    }
  }
  return lights;
}

function star(x, y, r) {
  let d = '';
  for (let k = 0; k < 10; k += 1) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r;
    d += `${k ? 'L' : 'M'}${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr)}`;
  }
  return `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="url(#starglow)"/><path d="${d}Z" fill="url(#gold)" stroke="#c48a14" stroke-width="1.2" stroke-linejoin="round"/>`;
}

// A wrapped gift: a box, a ribbon both ways, a bow. `w`, `h`: front face;
// `depth` shows the lid's top.
export function gift(x, y, w, h, { box, ribbon, stripe = null, depth = 8, bow = true }) {
  let s = `<g>`;
  s += `<path d="M${x} ${y - h} l${depth * 0.6} ${-depth} h${w} l${-depth * 0.6} ${depth}Z" fill="${box}"/>`;
  s += `<path d="M${x} ${y - h} l${depth * 0.6} ${-depth} h${w} l${-depth * 0.6} ${depth}Z" fill="#fff" opacity="0.25"/>`;
  s += `<path d="M${x + w} ${y - h} l${depth * 0.6} ${-depth} v${h} l${-depth * 0.6} ${depth}Z" fill="${box}"/>`;
  s += `<path d="M${x + w} ${y - h} l${depth * 0.6} ${-depth} v${h} l${-depth * 0.6} ${depth}Z" fill="#000" opacity="0.22"/>`;
  s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${box}"/>`;
  if (stripe) {
    let st = '';
    for (let k = -h; k < w; k += 9) st += `M${f(x + Math.max(0, k))} ${f(y - Math.max(0, -k))}L${f(x + Math.min(w, k + h))} ${f(y - h + Math.max(0, k + h - w))}`;
    s += `<path d="${st}" stroke="${stripe}" stroke-width="3.5" opacity="0.9"/>`;
  }
  s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="url(#boxshade)"/>`;
  const rw = Math.max(5, w * 0.14);
  s += `<rect x="${f(x + w / 2 - rw / 2)}" y="${y - h}" width="${f(rw)}" height="${h}" fill="${ribbon}"/>`;
  s += `<rect x="${x}" y="${f(y - h / 2 - rw / 2)}" width="${w}" height="${f(rw)}" fill="${ribbon}"/>`;
  s += `<path d="M${f(x + w / 2 - rw / 2)} ${y - h} l${depth * 0.6} ${-depth} h${f(rw)} l${-depth * 0.6} ${depth}Z" fill="${ribbon}"/>`;
  if (bow) {
    const bx = x + w / 2 + depth * 0.3, by = y - h - depth / 2, r = Math.min(16, w * 0.24);
    s += `<path d="M${f(bx)} ${f(by)} C${f(bx - r * 1.4)} ${f(by - r * 1.3)} ${f(bx - r * 1.6)} ${f(by + r * 0.1)} ${f(bx)} ${f(by)}Z" fill="${ribbon}" stroke="#000" stroke-opacity="0.15"/>`;
    s += `<path d="M${f(bx)} ${f(by)} C${f(bx + r * 1.4)} ${f(by - r * 1.3)} ${f(bx + r * 1.6)} ${f(by + r * 0.1)} ${f(bx)} ${f(by)}Z" fill="${ribbon}" stroke="#000" stroke-opacity="0.15"/>`;
    s += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(r * 0.28)}" fill="${ribbon}" stroke="#000" stroke-opacity="0.2"/>`;
  }
  s += `<rect x="${x}" y="${y - 3}" width="${w}" height="3" fill="#000" opacity="0.12"/>`;
  return `${s}</g>`;
}

function gifts() {
  const G = [
    [40, 266, 70, 52, { box: '#2f6fd6', ribbon: '#e9eef6', stripe: '#3f82ea' }],
    [250, 264, 74, 60, { box: '#d6263a', ribbon: '#f3c64a' }],
    [104, 270, 58, 40, { box: '#f2b631', ribbon: '#d6263a' }],
    [196, 274, 60, 34, { box: '#1f8a4c', ribbon: '#d6263a' }],
    [6, 280, 52, 30, { box: '#ffffff', ribbon: '#d6263a', stripe: '#e0434f' }],
    [150, 282, 52, 28, { box: '#8e3fb5', ribbon: '#f3c64a' }],
    [300, 282, 48, 30, { box: '#ffffff', ribbon: '#1f8a4c', stripe: '#2fa463' }],
    [62, 286, 44, 22, { box: '#d6263a', ribbon: '#ffffff' }],
  ];
  return G.map(([x, y, w, h, o]) => gift(x, y, w, h, o)).join('');
}

function santa() {
  let s = '';
  // The sack over his shoulder, behind him, with gifts peeking out.
  s += `<path d="${outline([[500, 120], [512, 70], [540, 46], [572, 52], [590, 84], [588, 140], [570, 176], [530, 182], [506, 160]])}" fill="url(#sack)"/>`;
  s += gift(536, 60, 22, 16, { box: '#2f6fd6', ribbon: '#f3c64a', depth: 4, bow: false });
  s += gift(556, 62, 18, 14, { box: '#d6263a', ribbon: '#ffffff', depth: 4, bow: false });
  s += '<path d="M528 64 C544 70 566 70 584 62" stroke="#6b4022" stroke-width="5" fill="none" stroke-linecap="round"/>';
  s += '<path d="M540 90 C550 120 556 150 552 176" stroke="#6b4022" stroke-width="1.5" fill="none" opacity="0.5"/>';
  // Boots and legs.
  s += '<path d="M440 248 H468 V272 H440Z M476 248 H504 V272 H476Z" fill="#c4232b"/>';
  s += `<path d="${outline([[432, 286, 's'], [430, 276], [438, 266], [470, 266], [474, 276], [474, 286, 's']])}" fill="#1d1a1f"/>`;
  s += `<path d="${outline([[474, 286, 's'], [474, 276], [480, 266], [510, 266], [518, 276], [518, 286, 's']])}" fill="#1d1a1f"/>`;
  s += '<path d="M436 272 Q450 268 462 272 M482 272 Q494 268 506 272" stroke="#4a4550" stroke-width="2" fill="none"/>';
  // The coat: a round belly, flaring to a fur hem.
  s += `<path d="${outline([[428, 132], [452, 116], [490, 116], [512, 132], [524, 172], [526, 214], [520, 246], [472, 252], [420, 246], [414, 214], [416, 172]])}" fill="url(#suit)"/>`;
  s += '<rect x="414" y="232" width="114" height="22" rx="11" fill="url(#fur)"/>';
  s += '<rect x="462" y="122" width="16" height="114" rx="6" fill="url(#fur)"/>';
  // Belt and buckle.
  s += '<path d="M416 186 Q470 194 524 186 V204 Q470 212 416 204Z" fill="#1d1a1f"/>';
  s += '<rect x="456" y="186" width="28" height="24" rx="3" fill="none" stroke="#f3c64a" stroke-width="4"/>';
  // His left arm, up to the sack.
  s += `<path d="${outline([[492, 124], [512, 112], [526, 100], [540, 96], [546, 106], [534, 120], [516, 138], [500, 146]])}" fill="url(#suit)"/>`;
  s += '<ellipse cx="540" cy="100" rx="10" ry="12" fill="url(#fur)" transform="rotate(-30 540 100)"/>';
  s += '<circle cx="548" cy="92" r="9" fill="#f4f1ea"/>';
  // His right arm, holding out a gift toward the tree.
  s += `<path d="${outline([[440, 128], [420, 140], [400, 154], [386, 160], [384, 174], [396, 176], [416, 166], [440, 154], [450, 140]])}" fill="url(#suit)"/>`;
  s += '<ellipse cx="388" cy="168" rx="9" ry="12" fill="url(#fur)" transform="rotate(30 388 168)"/>';
  s += gift(352, 182, 30, 26, { box: '#1f8a4c', ribbon: '#d6263a', depth: 6 });
  s += '<ellipse cx="378" cy="166" rx="8" ry="9" fill="#f4f1ea"/><ellipse cx="370" cy="170" rx="5" ry="7" fill="#e6e1d6"/>';
  // Head: face, cheeks, eyes, nose, brows; beard and moustache; hat.
  s += '<circle cx="470" cy="94" r="27" fill="url(#skin)"/>';
  s += '<circle cx="452" cy="102" r="7" fill="#f08c8c" opacity="0.55"/><circle cx="488" cy="102" r="7" fill="#f08c8c" opacity="0.55"/>';
  s += '<path d="M456 92 Q461 87 466 92 M474 92 Q479 87 484 92" stroke="#3a2a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  s += `<path d="${outline([[440, 98], [448, 118], [446, 136], [456, 152], [470, 160], [484, 152], [494, 136], [492, 118], [500, 98], [490, 108], [470, 112], [450, 108]])}" fill="url(#beard)"/>`;
  s += '<path d="M470 108 C460 104 448 106 444 114 C452 118 464 116 470 110 C476 116 488 118 496 114 C492 106 480 104 470 108Z" fill="#ffffff"/>';
  s += '<circle cx="470" cy="102" r="6" fill="#ef9f8a"/><circle cx="468" cy="100" r="1.8" fill="#fff" opacity="0.7"/>';
  s += '<path d="M450 82 Q460 76 468 82 M472 82 Q480 76 490 82" stroke="#ffffff" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
  s += `<path d="${outline([[500, 78], [500, 54], [486, 40], [462, 36], [438, 44], [420, 58], [410, 76, 's'], [426, 66], [440, 64], [442, 78]])}" fill="url(#suit)"/>`;
  s += '<rect x="436" y="68" width="68" height="16" rx="8" fill="url(#fur)"/>';
  s += '<circle cx="410" cy="78" r="9" fill="url(#fur)"/>';
  return s;
}

// A deer's leg: a thick haunch tapering to a slim shank.
const legPath = (x0, y0, x1, y1, w, c) => `<path d="${outline([[x0 - w, y0], [x0 + w, y0], [x0 + w * 0.5, y0 + (y1 - y0) * 0.45], [x1 + 3.5, y1 - 14], [x1 + 3.5, y1, 's'], [x1 - 3.5, y1, 's'], [x1 - 3.5, y1 - 14], [x0 - w * 0.4, y0 + (y1 - y0) * 0.45]])}" fill="${c}"/>`;

function rudolph() {
  let s = '';
  // Far legs.
  s += legPath(650, 214, 648, 276, 13, '#6e4426') + legPath(728, 212, 734, 276, 14, '#6e4426');
  s += '<path d="M643 280 h11 v-6 h-11Z M729 280 h11 v-6 h-11Z" fill="#2a1d16"/>';
  // Body, belly, tail.
  s += '<ellipse cx="694" cy="204" rx="62" ry="32" fill="url(#fur-brown)"/>';
  s += '<ellipse cx="690" cy="222" rx="40" ry="12" fill="#e9d5b8"/>';
  s += '<ellipse cx="756" cy="190" rx="9" ry="7" fill="#f4ede0"/>';
  // Near legs.
  s += legPath(664, 212, 662, 278, 14, '#8a5632') + legPath(742, 208, 748, 278, 15, '#8a5632');
  s += '<path d="M656 284 h13 v-7 h-13Z M742 284 h13 v-7 h-13Z" fill="#2a1d16"/>';
  // Neck and head, turned toward Santa.
  s += `<path d="${outline([[652, 196], [640, 168], [632, 140], [640, 128], [658, 134], [670, 160], [676, 186]])}" fill="url(#fur-brown)"/>`;
  s += `<path d="${outline([[620, 132], [628, 116], [646, 112], [660, 122], [660, 140], [646, 150], [624, 154], [606, 154], [598, 146], [604, 138]])}" fill="url(#fur-brown)"/>`;
  s += '<path d="M604 150 Q614 156 626 152" stroke="#5a361e" stroke-width="1.5" fill="none"/>';
  // Ears.
  s += '<ellipse cx="660" cy="118" rx="12" ry="5" fill="#8a5632" transform="rotate(-25 660 118)"/><ellipse cx="660" cy="118" rx="7" ry="2.5" fill="#e9c3a0" transform="rotate(-25 660 118)"/>';
  // Antlers.
  s += '<path d="M640 114 C636 96 628 82 616 70 M630 90 L612 88 M622 78 L616 62 M650 114 C656 96 666 84 680 76 M662 92 L680 92 M672 82 L684 68" stroke="#c9a27a" stroke-width="5.5" stroke-linecap="round" fill="none"/>';
  // Eye.
  s += '<circle cx="634" cy="128" r="4.2" fill="#1d1a1f"/><circle cx="635.5" cy="126.5" r="1.4" fill="#fff"/>';
  // Collar with a bell.
  s += '<path d="M640 168 Q656 178 672 168" stroke="#c4232b" stroke-width="8" fill="none" stroke-linecap="round"/>';
  s += '<circle cx="656" cy="182" r="7" fill="url(#gold)"/><path d="M651 184 h10" stroke="#9a6a10" stroke-width="1.4"/>';
  // The red nose (its glow is live, drawn over the picture).
  s += '<circle cx="600" cy="146" r="8.5" fill="#e3242b"/><circle cx="597" cy="143" r="2.6" fill="#ff9a9a"/>';
  return s;
}

// ---------------------------------------------------------------- the bus
// A retro split-window bus, two-tone, facing left behind Rudolph, who pulls
// it in harness. We see its left side: the driver's side, where a row of
// flag stickers from the countries Santa has been to sits under the windows.

const BUS = 808; // the nose's x; the bus is 352 long.

// Flag stickers, each drawn in a 20 x 13 box.
const FLAGS = {
  usa: () => {
    let s = '<rect width="20" height="13" fill="#c8102e"/>';
    for (const k of [1, 3, 5]) s += `<rect y="${f((k * 13) / 7)}" width="20" height="${f(13 / 7)}" fill="#fff"/>`;
    s += '<rect width="9" height="7" fill="#1f3f8a"/>';
    for (const [x, y] of [[2, 2], [4.5, 2], [7, 2], [3.2, 4], [5.8, 4], [2, 5.6], [4.5, 5.6], [7, 5.6]]) s += `<circle cx="${x}" cy="${y}" r="0.55" fill="#fff"/>`;
    return s;
  },
  canada: () => '<rect width="20" height="13" fill="#fff"/><rect width="5" height="13" fill="#d52b1e"/><rect x="15" width="5" height="13" fill="#d52b1e"/>'
    + '<path d="M10 2.4L11 4.4L12.6 3.9L12 6.4L13.5 6.1L12.7 7.6L10.4 8.6V10.6H9.6V8.6L7.3 7.6L6.5 6.1L8 6.4L7.4 3.9L9 4.4Z" fill="#d52b1e"/>',
  mexico: () => '<rect width="6.7" height="13" fill="#006847"/><rect x="6.7" width="6.6" height="13" fill="#fff"/><rect x="13.3" width="6.7" height="13" fill="#ce1126"/><circle cx="10" cy="6.5" r="1.9" fill="#8a6a2a"/>',
  uk: () => '<rect width="20" height="13" fill="#1f3f8a"/><path d="M0 0L20 13M20 0L0 13" stroke="#fff" stroke-width="2.6"/>'
    + '<path d="M0 0L20 13M20 0L0 13" stroke="#c8102e" stroke-width="0.9"/><path d="M10 0V13M0 6.5H20" stroke="#fff" stroke-width="4.2"/><path d="M10 0V13M0 6.5H20" stroke="#c8102e" stroke-width="2.4"/>',
  france: () => '<rect width="6.7" height="13" fill="#2a4fa0"/><rect x="6.7" width="6.6" height="13" fill="#fff"/><rect x="13.3" width="6.7" height="13" fill="#e1323c"/>',
  germany: () => '<rect width="20" height="4.4" fill="#1d1a1f"/><rect y="4.3" width="20" height="4.4" fill="#dd0000"/><rect y="8.6" width="20" height="4.4" fill="#ffce00"/>',
  japan: () => '<rect width="20" height="13" fill="#fff"/><circle cx="10" cy="6.5" r="3.8" fill="#bc002d"/>',
  brazil: () => '<rect width="20" height="13" fill="#229e45"/><path d="M10 1.4L18.6 6.5L10 11.6L1.4 6.5Z" fill="#f8d21c"/><circle cx="10" cy="6.5" r="3.3" fill="#2a3f8a"/><path d="M6.9 5.8Q10 5 13.1 6.6" stroke="#fff" stroke-width="0.7" fill="none"/>',
};

function stickers() {
  const order = ['usa', 'canada', 'mexico', 'uk', 'france', 'germany', 'japan', 'brazil'];
  const tilt = [-4, 3, -2, 5, -5, 2, -3, 4];
  let s = '<clipPath id="flagclip"><rect width="20" height="13" rx="1"/></clipPath>';
  order.forEach((name, k) => {
    const x = BUS + 46 + k * 39.4, y = 169 + (k % 2) * 1.5;
    s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${tilt[k]} 10 6.5)">`
      + '<rect x="-1.8" y="-1.8" width="23.6" height="16.6" rx="2" fill="#000" opacity="0.18" transform="translate(0.8 1)"/>'
      + '<rect x="-1.8" y="-1.8" width="23.6" height="16.6" rx="2" fill="#ffffff"/>'
      + `<g clip-path="url(#flagclip)">${FLAGS[name]()}</g>`
      + '<path d="M1 1.5L19 1.5" stroke="#fff" stroke-width="1.2" opacity="0.35"/></g>';
  });
  return s;
}

function bus() {
  const X = BUS, wheels = [X + 64, X + 284];
  const body = outline([[X + 8, 256, 's'], [X + 2, 236], [X, 200], [X + 4, 150], [X + 16, 112], [X + 42, 92], [X + 90, 88], [X + 300, 88], [X + 336, 96], [X + 350, 124], [X + 352, 236], [X + 346, 256, 's']]);
  let s = `<clipPath id="busbody"><path d="${body}"/></clipPath>`;
  // Roof rack with presents, behind the roof's edge.
  s += gift(X + 84, 82, 50, 36, { box: '#d6263a', ribbon: '#f3c64a' });
  s += gift(X + 146, 82, 64, 46, { box: '#ffffff', ribbon: '#d6263a', stripe: '#e0434f' });
  s += gift(X + 222, 82, 44, 30, { box: '#2f6fd6', ribbon: '#ffffff' });
  s += gift(X + 274, 82, 38, 24, { box: '#f2b631', ribbon: '#1f8a4c' });
  s += `<rect x="${X + 64}" y="80" width="264" height="4" rx="2" fill="#5a5f6a"/>`;
  for (let px = X + 70; px < X + 330; px += 42) s += `<rect x="${px}" y="82" width="3" height="8" fill="#5a5f6a"/>`;
  // Two-tone paint: green below the belt, cream above.
  s += `<g clip-path="url(#busbody)"><rect x="${X - 10}" y="60" width="380" height="130" fill="url(#buscream)"/><rect x="${X - 10}" y="188" width="380" height="80" fill="url(#busgreen)"/>`;
  s += `<rect x="${X - 10}" y="60" width="380" height="220" fill="url(#busshade)"/></g>`;
  s += `<path d="${body}" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="1.5"/>`;
  s += `<path d="M${X + 1} 188H${X + 352}" stroke="#d9dee6" stroke-width="3"/><path d="M${X + 1} 189.5H${X + 352}" stroke="#8a929e" stroke-width="0.8"/>`;
  // Skylights along the roof's edge.
  for (let k = 0; k < 8; k += 1) s += `<rect x="${X + 64 + k * 33}" y="95" width="22" height="9" rx="3" fill="url(#glass)" stroke="#d9d2bc" stroke-width="1"/>`;
  // Windscreen edge, the driver's window, and the side windows.
  s += `<path d="${outline([[X + 12, 160, 's'], [X + 8, 142], [X + 20, 116], [X + 34, 112, 's'], [X + 34, 160, 's']])}" fill="url(#glass)" stroke="#d9d2bc" stroke-width="2"/>`;
  for (const [x0, x1] of [[X + 44, X + 98], [X + 116, X + 176], [X + 190, X + 250], [X + 264, X + 324]]) {
    s += `<rect x="${x0}" y="114" width="${x1 - x0}" height="48" rx="8" fill="url(#glass)" stroke="#d9d2bc" stroke-width="2.5"/>`;
    s += `<path d="M${x0 + 10} 158L${x0 + 30} 118M${x0 + 20} 158L${x0 + 36} 126" stroke="#fff" stroke-width="3" opacity="0.35"/>`;
  }
  // Door seams, handles, vents.
  s += `<path d="M${X + 38} 108V254M${X + 106} 106V254M${X + 184} 106V254" stroke="#000" stroke-opacity="0.22" stroke-width="1.4" fill="none"/>`;
  s += `<rect x="${X + 88}" y="196" width="12" height="3.5" rx="1.5" fill="#d9dee6"/><rect x="${X + 172}" y="196" width="12" height="3.5" rx="1.5" fill="#d9dee6"/>`;
  for (let k = 0; k < 5; k += 1) s += `<path d="M${X + 330} ${204 + k * 6}h14" stroke="#1f5c42" stroke-width="2.2" stroke-linecap="round"/>`;
  s += stickers();
  // Lights, mirror, bumpers.
  s += `<ellipse cx="${X + 3}" cy="206" rx="7" ry="11" fill="#d9dee6"/><ellipse cx="${X + 1}" cy="206" rx="4.5" ry="8" fill="#fff6d0"/>`;
  s += `<ellipse cx="${X + 6}" cy="172" rx="3" ry="4" fill="#f29a3a"/>`;
  s += `<path d="M${X + 30} 152L${X + 20} 140" stroke="#8a929e" stroke-width="2"/><ellipse cx="${X + 18}" cy="136" rx="4" ry="7" fill="#d9dee6" stroke="#8a929e"/>`;
  s += `<rect x="${X - 8}" y="240" width="26" height="10" rx="5" fill="#d9dee6" stroke="#8a929e"/><rect x="${X + 338}" y="240" width="24" height="10" rx="5" fill="#d9dee6" stroke="#8a929e"/>`;
  // Wheels in their arches.
  for (const cx of wheels) {
    s += `<path d="M${cx - 33} 257A33 33 0 0 1 ${cx + 33} 257Z" fill="#1d1a1f" opacity="0.85"/>`;
    s += `<circle cx="${cx}" cy="262" r="26" fill="#1d1a1f"/><circle cx="${cx}" cy="262" r="17" fill="none" stroke="#f4f1ea" stroke-width="5"/>`;
    s += `<circle cx="${cx}" cy="262" r="12" fill="url(#chrome)"/><circle cx="${cx}" cy="262" r="3" fill="#8a929e"/>`;
  }
  return s;
}

// Rudolph's harness: a breast collar, a girth with a buckle, and a trace with
// sleigh bells back to the bus's bumper.
function harness() {
  let s = '<path d="M647 178C628 196 630 220 650 232" stroke="#a8161f" stroke-width="6.5" fill="none" stroke-linecap="round"/>';
  s += '<path d="M712 173C706 196 708 218 716 235" stroke="#a8161f" stroke-width="7" fill="none" stroke-linecap="round"/>';
  s += '<rect x="704" y="199" width="12" height="11" rx="2" fill="none" stroke="#f3c64a" stroke-width="2.4"/>';
  const P = [[636, 208], [690, 220], [752, 212], [BUS - 6, 240]];
  s += `<path d="M${P[0]}C${P[1]} ${P[2]} ${P[3]}" stroke="#8e141c" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  for (const t of [0.22, 0.42, 0.62, 0.82]) {
    const b = (i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i];
    s += `<circle cx="${f(b(0))}" cy="${f(b(1) + 3.5)}" r="3.8" fill="url(#gold)"/><path d="M${f(b(0) - 2.4)} ${f(b(1) + 4.6)}h4.8" stroke="#9a6a10" stroke-width="1"/>`;
  }
  s += `<circle cx="${BUS - 6}" cy="240" r="4" fill="none" stroke="#d9dee6" stroke-width="2.4"/>`;
  return s;
}

// The snow the group stands in, per mode: the scene's middle hill, where it stands.
export const SNOW = {
  day: { base: '#e6eef7', shade: '#c4d4e6', drift: '#f4f8fc' },
  night: { base: '#6c79a0', shade: '#4a5680', drift: '#7d8ab0' },
};

/** Snow under the group, drawn behind it, with soft shadows at the feet. */
export function snowBack(c) {
  let s = `<defs>${rad('snowbase', [[0, c.base], [0.7, c.base], [1, c.base, 0]])}</defs>`;
  s += '<ellipse cx="590" cy="292" rx="610" ry="26" fill="url(#snowbase)"/>';
  s += `<ellipse cx="190" cy="288" rx="200" ry="14" fill="${c.shade}" opacity="0.6"/>`;
  s += `<ellipse cx="474" cy="288" rx="70" ry="8" fill="${c.shade}" opacity="0.7"/><ellipse cx="696" cy="286" rx="70" ry="8" fill="${c.shade}" opacity="0.7"/><ellipse cx="${BUS + 176}" cy="289" rx="190" ry="10" fill="${c.shade}" opacity="0.7"/>`;
  return s;
}

/** Snow drifts in front of the gifts and feet. */
export function snowFront(c) {
  return [[40, 50], [140, 60], [250, 56], [330, 40], [470, 60], [690, 70], [BUS + 60, 46], [BUS + 176, 60], [BUS + 290, 50]].map(([x, rx]) => `<ellipse cx="${x}" cy="296" rx="${rx}" ry="8" fill="${c.drift}"/>`).join('');
}

/** The group: tree, gifts, Santa, Rudolph and the bus; with `snow` (a SNOW entry), standing in it. */
export function groupSvg({ snow = null } = {}) {
  const rnd = seeded(20261225);
  const defs = [
    lin('needles', [[0, '#3f9a5c'], [0.5, '#2a7a47'], [1, '#1b5a35']], 0, 0, 1, 0),
    lin('trunk', [[0, '#7a4a26'], [1, '#4a2a14']], 0, 0, 1, 0),
    lin('gold', [[0, '#fff1a8'], [0.5, '#f3c64a'], [1, '#d99a1c']], 0, 0, 1, 1),
    rad('starglow', [[0, '#fff3b0', 0.8], [1, '#fff3b0', 0]]),
    lin('boxshade', [[0, '#fff', 0.12], [0.5, '#fff', 0], [1, '#000', 0.18]], 0, 0, 1, 1),
    lin('suit', [[0, '#e5373c'], [0.6, '#c4232b'], [1, '#9a1820']], 0, 0, 1, 1),
    lin('fur', [[0, '#ffffff'], [1, '#dfe3ea']], 0, 0, 0, 1),
    lin('beard', [[0, '#ffffff'], [1, '#e1e5ec']], 0, 0, 0, 1),
    rad('skin', [[0, '#fbd8bd'], [1, '#eeb592']], 0.4, 0.4, 0.7),
    lin('sack', [[0, '#a8744a'], [1, '#7a4c2a']], 0, 0, 1, 1),
    lin('fur-brown', [[0, '#a56b3f'], [1, '#7a4a2a']], 0, 0, 1, 1),
    lin('busgreen', [[0, '#56b892'], [1, '#2f8a62']]),
    lin('buscream', [[0, '#fffaec'], [1, '#eee5cc']]),
    lin('busshade', [[0, '#fff', 0.18], [0.3, '#fff', 0], [0.85, '#000', 0], [1, '#000', 0.2]], 0, 0, 1, 0),
    lin('glass', [[0, '#bfe0f2'], [1, '#7fa8c8']], 0, 0, 1, 1),
    rad('chrome', [[0, '#ffffff'], [1, '#aab2be']], 0.4, 0.35, 0.7),
  ].join('');
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GROUP.width} ${GROUP.height}"><defs>${defs}</defs>`;
  if (snow) s += snowBack(snow);
  s += tree(rnd) + star(TREE.x, TREE.top, 18);
  s += gifts();
  s += bus() + rudolph() + harness() + santa();
  if (snow) s += snowFront(snow);
  return `${s}</svg>`;
}

/** The live parts over the baked group: twinkling tree lights, Rudolph's nose, and at night the bus's headlight. */
export function groupLive({ night }) {
  const glow = night ? 11 : 7;
  const halos = LIGHT_COLORS.map((c, i) => rad(`h${i}`, [[0, c, night ? 0.85 : 0.6], [0.35, c, night ? 0.35 : 0.2], [1, c, 0]])).join('');
  let s = `<defs>${rad('nose', [[0, '#ff5a5a', night ? 0.75 : 0.5], [1, '#ff5a5a', 0]])}${halos}</defs>`;
  s += '<style>.l{animation:tw 2.4s ease-in-out infinite alternate}.n{animation:nose 1.8s ease-in-out infinite alternate}'
    + '@keyframes tw{from{opacity:1}to{opacity:0.3}}@keyframes nose{from{opacity:1}to{opacity:0.45}}'
    + '@media (prefers-reduced-motion: reduce){.l,.n{animation:none}}</style>';
  treeLights().forEach(([x, y, c], i) => {
    const d = (1.6 + ((i * 7) % 9) * 0.2).toFixed(1), delay = (-((i * 13) % 17) * 0.17).toFixed(2);
    s += `<g class="l" style="animation-duration:${d}s;animation-delay:${delay}s"><circle cx="${x}" cy="${y}" r="${glow}" fill="url(#h${LIGHT_COLORS.indexOf(c)})"/><circle cx="${x}" cy="${y}" r="3" fill="${c}"/><circle cx="${x - 0.8}" cy="${y - 0.8}" r="1.1" fill="#fff" opacity="0.85"/></g>`;
  });
  s += `<circle class="n" cx="600" cy="146" r="${night ? 26 : 18}" fill="url(#nose)"/>`;
  if (night) s += `<defs>${rad('beam', [[0, '#fff3c4', 0.7], [1, '#fff3c4', 0]])}</defs><ellipse cx="${BUS - 6}" cy="206" rx="30" ry="20" fill="url(#beam)"/>`;
  return s;
}
