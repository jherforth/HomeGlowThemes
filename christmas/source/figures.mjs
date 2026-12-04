// The Christmas scene's figures, drawn as papercut silhouettes: one outline
// each, with thin cut lines inside for veils, hoods, sleeves, belts and robe
// folds, so a figure reads as a person and not a shape.
//
// Local coordinates: feet on y = 0, up is negative. Mary faces right; the
// others face left, toward the manger from the right of the scene, and are
// mirrored when they stand on its left.

export const f = (n) => Math.round(n * 10) / 10;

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

export const at = (x, y, s = 1, flip = false) => `translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`;

// Mary, kneeling, sitting back on her heels, veiled, head bowed toward the
// child, hands together in prayer.
export const MARY = {
  head: [4, -106],
  pts: [
    [48, 0, 's'], [-48, 0, 's'], [-50, -6], [-44, -24], [-36, -48], [-30, -70], [-25, -88],
    [-20, -104], [-12, -118], [-2, -124], [9, -122], [15, -116], [18, -111, 's'],
    [17, -108], [19, -104], [22, -99, 's'], [19.2, -97.6], [19.6, -95.6], [18.4, -94, 's'], [18.6, -92.4],
    [17.6, -90.6], [14, -89], [12, -86, 's'], [15, -82], [17, -77],
    [22, -79], [27, -84], [31, -88, 's'], [32, -82], [29, -75], [24, -70], [18, -64], [13, -60],
    [14, -48], [18, -34], [30, -29], [42, -24], [48, -17], [49, -7],
  ],
  cuts: [
    'M15 -114 C9 -106 8 -96 10 -88 C10 -83 7 -79 2 -75 C-6 -64 -12 -44 -16 -22 C-17 -12 -18 -5 -18 0',
    'M13 -61 C17 -66 21 -70 25 -73',
    'M10 -36 C22 -32 34 -26 44 -18',
    'M14 -27 C24 -22 32 -12 34 -2',
    'M-20 -108 C-26 -86 -32 -56 -36 -28',
  ],
  // Painted in color (paint()): regions in order, each clipped to the outline.
  paint: {
    light: 'right',
    regions: [
      { fill: '#2f5ea8', d: 'M-70 10 V-140 H70 V10 Z' },
      { fill: '#b34a5c', d: 'M10 -88 C10 -83 7 -79 2 -75 C-4 -66 -8 -52 -9 -40 L10 -36 C22 -32 34 -26 44 -18 L70 -18 L70 -88 Z' },
      { fill: '#eebf98', d: 'M15 -116 C9 -106 8 -96 10 -88 L12 -85 L40 -85 L40 -116 Z' },
      { fill: '#eebf98', d: 'M20 -80 L30 -93 L40 -88 L36 -70 L26 -66 Z' },
    ],
    lines: [
      { color: '#f4efe6', width: 2.6, d: 'M16 -115 C10 -106 9 -97 11 -89 C11 -86 10 -84 8 -82' },
      { color: '#1b3a6e', d: 'M10 -86 C10 -83 7 -79 2 -75 C-6 -64 -12 -44 -16 -22 C-17 -12 -18 -5 -18 0' },
      { color: '#1b3a6e', d: 'M10 -36 C22 -32 34 -26 44 -18' },
      { color: '#1b3a6e', d: 'M14 -27 C24 -22 32 -12 34 -2' },
      { color: '#1b3a6e', d: 'M-20 -108 C-26 -86 -32 -56 -36 -28' },
      { color: '#7a2a38', d: 'M13 -61 C17 -66 21 -70 24 -72' },
      { color: '#b98463', width: 1, d: 'M24 -79 L30 -86' },
    ],
    edge: '#1a1424',
  },
};

// Joseph, standing, hooded and bearded, his hand on his staff.
export const JOSEPH = {
  head: [-2, -174],
  pts: [
    [-34, 0, 's'], [-14, 0, 's'], [-12, -6, 's'], [14, -6, 's'], [16, 0, 's'], [34, 0, 's'], [34, -6], [32, -9, 's'],
    [33, -30], [31, -60], [29, -94], [31, -100, 's'], [28, -104, 's'], [27, -126], [25, -146],
    [27, -152], [26, -164], [22, -176], [14, -186], [2, -192], [-9, -189], [-14, -183], [-16, -178, 's'],
    [-15, -175], [-16, -171], [-18, -168], [-21, -164, 's'], [-18, -162.5],
    [-19, -160], [-20, -156], [-21, -151], [-19, -146], [-15, -141, 's'], [-12, -144],
    [-14, -140], [-22, -137], [-32, -135], [-40, -136], [-45, -137, 's'], [-49, -134], [-49, -127, 's'], [-44, -125],
    [-38, -122], [-32, -116], [-26, -112], [-20, -111],
    [-18, -104], [-21, -100, 's'], [-19, -96, 's'], [-21, -70], [-24, -40], [-26, -14], [-28, -8, 's'],
  ],
  cuts: [
    'M-13 -185 C-7 -178 -6 -166 -9 -156 C-11 -150 -10 -146 -6 -142',
    'M8 -152 C14 -130 18 -112 21 -102',
    'M-20 -101 C-5 -103 15 -103 29 -100',
    'M-19 -96 C-5 -98 15 -98 30 -95',
    'M-10 -141 C-14 -130 -18 -120 -20 -112',
    'M-8 -93 C-10 -60 -12 -30 -10 -8',
    'M10 -93 C12 -60 14 -30 16 -8',
  ],
  staff: 'M-47 4 C-47 -80 -45 -150 -48 -214',
  paint: {
    light: 'left',
    staff: '#6b4524',
    regions: [
      { fill: '#5f7046', d: 'M-70 10 V-200 H70 V10 Z' },
      { fill: '#a06a32', d: 'M-13 -200 L-13 -185 C-7 -178 -6 -166 -9 -156 C-11 -150 -10 -146 -6 -142 L4 -146 L8 -152 C14 -130 18 -112 21 -102 C22 -70 24 -40 26 -8 L40 0 L40 -200 Z' },
      { fill: '#e2b48c', d: 'M-13 -185 C-7 -178 -6 -166 -8 -161 L-30 -161 L-30 -190 Z' },
      { fill: '#6a5038', d: 'M-8 -161 C-10 -152 -10 -146 -6 -142 L-14 -139 L-30 -139 L-30 -161 Z' },
      { fill: '#e2b48c', d: 'M-40 -141 L-54 -141 L-54 -121 L-40 -121 Z' },
      { fill: '#4a3020', d: 'M-30 -101 C-5 -103 15 -103 23 -101.5 L23 -95.5 C15 -97 -5 -97 -30 -95 Z' },
      { fill: '#3a281a', d: 'M-40 -6 H40 V6 H-40 Z' },
    ],
    lines: [
      { color: '#6e4518', d: 'M-13 -185 C-7 -178 -6 -166 -9 -156 C-11 -150 -10 -146 -6 -142' },
      { color: '#6e4518', d: 'M8 -152 C14 -130 18 -112 21 -102 C22 -70 24 -40 26 -8' },
      { color: '#3d4a2c', d: 'M-10 -141 C-14 -130 -18 -120 -20 -112' },
      { color: '#3d4a2c', d: 'M-8 -93 C-10 -60 -12 -30 -10 -8' },
      { color: '#3d4a2c', d: 'M8 -93 C10 -60 12 -30 14 -8' },
      { color: '#4a3726', width: 1, d: 'M-15 -156 C-14 -151 -13 -147 -11 -143' },
    ],
    edge: '#1a1424',
  },
};

// A shepherd, in a short tunic, cloak and headcloth, face turned up to the
// star, his crook in his hand.
export const SHEPHERD = {
  pts: [
    [-28, 0, 's'], [-10, 0, 's'], [-9, -5], [-8, -36, 's'], [3, -36, 's'], [5, -5], [6, 0, 's'], [26, 0, 's'], [25, -5], [18, -9],
    [15, -36, 's'], [24, -42, 's'], [27, -64], [27, -100], [25, -128], [21, -146],
    [25, -151], [24, -160], [18, -171], [8, -179], [-3, -181], [-10, -178],
    [-14, -175], [-17, -172], [-19, -169], [-23, -167, 's'], [-20, -164.5], [-20, -161], [-21, -157], [-18, -151, 's'], [-14, -153],
    [-14, -147], [-22, -141], [-32, -136], [-38, -136], [-43, -138, 's'], [-46, -134], [-46, -127, 's'], [-41, -125],
    [-34, -124], [-26, -120], [-18, -114],
    [-16, -100], [-17, -92, 's'], [-15, -88, 's'], [-17, -66], [-22, -40, 's'], [-14, -38], [-13, -5],
  ],
  cuts: [
    'M-12 -176 C-4 -173 8 -172 19 -169',
    'M-11 -175 C-7 -168 -7 -160 -10 -152',
    'M6 -148 C10 -120 14 -80 17 -44',
    'M-16 -91 C-2 -93 14 -93 26 -90',
    'M-12 -146 C-15 -136 -17 -124 -18 -114',
  ],
  crook: 'M-44 4 L-44 -196 C-44 -224 -72 -226 -73 -205 C-73 -197 -67 -193 -62 -196',
};

// A shepherd on one knee, hands raised in wonder.
export const KNEELER = {
  pts: [
    [-48, 0, 's'], [-28, 0, 's'], [-27, -6], [-27, -36], [-18, -38], [-8, -32], [2, -14], [6, -4], [8, 0, 's'], [40, 0, 's'], [43, -3], [40, -7],
    [26, -9], [18, -16], [16, -30], [20, -50], [20, -72], [17, -90], [15, -98],
    [19, -104], [17, -114], [10, -122], [0, -126], [-7, -124],
    [-11, -121], [-14, -118], [-15, -115], [-19, -113, 's'], [-16, -110.5], [-16, -107], [-17, -103], [-14, -98, 's'], [-10, -100],
    [-12, -96], [-18, -102], [-24, -112], [-26, -121], [-27, -128], [-30, -134], [-34, -134], [-37, -129], [-38, -121], [-35, -113],
    [-30, -104], [-24, -94], [-18, -86],
    [-16, -70], [-18, -58], [-26, -56], [-36, -55], [-44, -52], [-48, -44], [-46, -8],
  ],
  cuts: [
    'M-9 -122 C-2 -120 8 -118 17 -114',
    'M-8 -121 C-4 -114 -5 -106 -8 -99',
    'M-10 -97 C-14 -90 -16 -80 -17 -70',
    'M-17 -62 C-4 -64 10 -64 20 -60',
    'M6 -96 C10 -76 14 -52 16 -32',
    'M-20 -54 C-12 -44 -6 -32 0 -16',
  ],
};

// A shepherd boy pointing up at the star, a bag slung across him.
export const BOY = {
  pts: [
    [-20, 0, 's'], [-6, 0, 's'], [-6, -5], [-4, -30, 's'], [4, -30, 's'], [6, -5], [6, 0, 's'], [20, 0, 's'], [19, -4], [13, -7], [12, -30], [18, -34, 's'],
    [19, -60], [18, -80], [16, -92], [17, -100], [16, -110], [10, -119], [0, -122], [-7, -118],
    [-10, -114], [-11, -110], [-14, -107, 's'], [-11, -105], [-11, -102], [-9, -98], [-6, -99],
    [-9, -96], [-15, -108], [-22, -120], [-28, -131], [-32, -138], [-36, -147, 's'], [-34, -149], [-30, -144], [-27, -141], [-24, -134], [-17, -122], [-10, -108], [-5, -94],
    [-6, -80], [-9, -60], [-14, -34, 's'], [-9, -31], [-9, -5],
  ],
  cuts: [
    'M-8 -115 C-2 -116 8 -116 15 -112',
    'M-4 -92 C2 -78 10 -64 17 -54',
    'M-10 -62 C0 -63 10 -63 19 -61',
    'M2 -88 C3 -70 5 -50 6 -34',
  ],
  bag: 'M14 -60 C22 -60 24 -48 20 -42 C16 -38 10 -40 9 -46 C8 -54 10 -60 14 -60 Z',
};

// The ox, lying down, head low, horns up.
export const OX = {
  pts: [
    [-70, 0, 's'], [54, 0, 's'], [60, -4], [58, -14], [64, -22],
    [72, -26], [84, -24], [94, -28], [98, -34, 's'], [96, -40], [90, -46], [84, -52],
    [88, -56], [97, -58, 's'], [86, -62], [80, -61],
    [82, -67], [86, -77], [84, -86, 's'], [80, -75], [74, -65],
    [70, -66], [67, -75, 's'], [65, -64],
    [56, -62], [40, -65], [20, -63], [0, -60], [-24, -58], [-46, -52], [-62, -44],
    [-72, -30], [-74, -18], [-79, -10, 's'], [-74, -6],
  ],
  cuts: ['M38 -2 C44 -10 50 -15 58 -15', 'M-52 -4 C-48 -16 -44 -26 -36 -32'],
};

// The donkey, standing, long ears up, tail hanging.
export const DONKEY = {
  pts: [
    [-41, 0, 's'], [-32, 0, 's'], [-33, -8], [-32, -28], [-29, -40], [-27, -28], [-26, -8], [-27, 0, 's'], [-19, 0, 's'],
    [-20, -8], [-20, -30], [-16, -44], [-4, -48], [16, -48], [27, -45],
    [30, -30], [29, -8], [28, 0, 's'], [35, 0, 's'], [36, -8], [38, -26], [40, -32],
    [41, -24], [42, -8], [41, 0, 's'], [49, 0, 's'], [49, -8], [50, -26], [53, -42], [54, -58],
    [52, -72], [40, -80], [10, -80], [-18, -84],
    [-30, -94], [-42, -108], [-48, -116],
    [-46, -130], [-44, -146, 's'], [-50, -132], [-52, -121], [-55, -134], [-57, -148, 's'], [-59, -132], [-60, -118],
    [-66, -112], [-76, -100], [-84, -90], [-87, -84, 's'], [-84, -79], [-76, -78], [-66, -82], [-58, -80],
    [-48, -70], [-44, -56], [-41, -46], [-40, -30], [-41, -8],
  ],
  cuts: [
    'M-20 -84 C-32 -92 -42 -104 -48 -114',
    'M-58 -114 C-62 -104 -62 -92 -58 -82',
    'M-40 -56 C-34 -62 -26 -66 -16 -66',
    'M26 -46 C28 -58 36 -68 46 -72',
  ],
  tail: 'M53 -66 C58 -58 60 -46 60 -36',
};

// A camel with a crowned rider: one of the Magi.
export const CAMEL = {
  pts: [
    [-36, 0, 's'], [-30, 0, 's'], [-28, -38], [-10, -44], [18, -44], [24, -36], [24, 0, 's'], [30, 0, 's'],
    [34, -40], [36, -56], [26, -66], [16, -78], [14, -92], [12, -100], [10, -108], [8, -118, 's'],
    [4, -112, 's'], [2, -120, 's'], [-2, -112, 's'], [-4, -118, 's'], [-6, -108], [-8, -102], [-8, -94],
    [-18, -86], [-20, -82, 's'], [-10, -80], [-14, -74], [-26, -66], [-42, -76], [-52, -88],
    [-50, -95, 's'], [-57, -90], [-70, -84], [-70, -78, 's'], [-56, -76], [-40, -60], [-36, -46],
    [-38, -30],
  ],
  cuts: [],
};

/** A figure: its outline in `color`, its cut lines in `cut`, extras (staff, crook, bag) in `color`. */
export function figure(fig, x, y, { color, cut, scale = 1, flip = false, cutWidth = 1.6 }) {
  let g = `<g transform="${at(x, y, scale, flip)}">`;
  if (fig.staff) g += `<path d="${fig.staff}" stroke="${color}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
  if (fig.tail) g += `<path d="${fig.tail}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="60" cy="-33" rx="2.5" ry="5" fill="${color}"/>`;
  if (fig.crook) g += `<path d="${fig.crook}" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  g += `<path d="${outline(fig.pts)}" fill="${color}"/>`;
  if (fig.bag) g += `<path d="${fig.bag}" fill="${color}"/>`;
  if (fig.cuts.length && cut) g += `<path d="${fig.cuts.join('')}" stroke="${cut}" stroke-width="${cutWidth}" stroke-linecap="round" fill="none"/>`;
  if (fig.bag && cut) g += `<path d="${fig.bag}" stroke="${cut}" stroke-width="${cutWidth}" fill="none"/>`;
  return `${g}</g>`;
}

/** A sheep: woolly body, a long face with ears, thin legs; grazing or looking up. */
export function sheep(x, y, { color, cut, scale = 1, flip = false, grazing = false, random }) {
  let g = `<g transform="${at(x, y, scale, flip)}" fill="${color}">`;
  for (const [lx, top] of [[-17, -22], [-10, -22], [11, -22], [18, -22]]) {
    g += `<path d="M${lx} ${top} L${lx + 3.4} ${top} L${lx + 3} -8 L${lx + 3.2} 0 L${lx + 0.2} 0 L${lx + 0.4} -8 Z"/>`;
  }
  g += '<ellipse cx="0" cy="-30" rx="25" ry="12.5"/>';
  for (let k = 0; k <= 18; k += 1) {
    const a = Math.PI * 0.95 + (k / 18) * Math.PI * 1.1;
    g += `<circle cx="${f(25 * Math.cos(a))}" cy="${f(-30 + 12.5 * Math.sin(a))}" r="${f(4 + random() * 1.6)}"/>`;
  }
  for (let k = 1; k < 8; k += 1) {
    const a = (k / 8) * Math.PI;
    g += `<circle cx="${f(24 * Math.cos(a))}" cy="${f(-30 + 11 * Math.sin(a))}" r="${f(3 + random())}"/>`;
  }
  g += '<circle cx="-27" cy="-31" r="4"/>';
  g += grazing
    ? `<path d="${outline([[18, -36], [27, -31], [34, -21], [39, -11], [39, -6, 's'], [34, -5], [30, -12], [24, -20], [16, -28]])}"/>`
      + '<path d="M29 -27 L37 -32 L31 -24 Z"/>'
    : `<path d="${outline([[18, -38], [25, -44], [32, -48], [40, -47], [47, -42], [49, -38, 's'], [45, -35], [37, -36], [28, -32], [20, -30]])}"/>`
      + '<path d="M29 -45 L21 -52 L26 -42 Z"/>';
  if (cut) g += `<path d="M14 -40 C18 -32 18 -24 14 -18" stroke="${cut}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  return `${g}</g>`;
}

/**
 * A figure in color: its paint regions clipped to its outline, lit from
 * paint.light (the side facing the light), its lines drawn over, and a thin
 * dark edge so it holds against the lamplight. `id` must be unique in the
 * picture.
 */
export function paint(fig, x, y, { id, scale = 1, flip = false }) {
  const p = fig.paint;
  const lit = (p.light === 'right') !== flip;
  let g = `<g transform="${at(x, y, scale, flip)}">`;
  g += `<clipPath id="${id}"><path d="${outline(fig.pts)}"/></clipPath>`;
  g += `<linearGradient id="${id}-light" x1="${lit ? 1 : 0}" x2="${lit ? 0 : 1}" y1="0" y2="0">`
    + '<stop offset="0" stop-color="#fff3d6" stop-opacity="0.3"/><stop offset="0.45" stop-color="#fff3d6" stop-opacity="0"/>'
    + '<stop offset="0.6" stop-color="#140a04" stop-opacity="0"/><stop offset="1" stop-color="#140a04" stop-opacity="0.45"/></linearGradient>';
  if (fig.staff) g += `<path d="${fig.staff}" stroke="${p.staff}" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="${fig.staff}" stroke="#2a1a0e" stroke-width="5.5" stroke-linecap="round" fill="none" opacity="0.35" transform="translate(1.6 0)"/>`;
  g += `<g clip-path="url(#${id})">`;
  for (const region of p.regions) g += `<path d="${region.d}" fill="${region.fill}"/>`;
  for (const line of p.lines) g += `<path d="${line.d}" stroke="${line.color}" stroke-width="${line.width ?? 1.5}" stroke-linecap="round" fill="none"/>`;
  g += `<rect x="-80" y="-230" width="160" height="240" fill="url(#${id}-light)"/></g>`;
  g += `<path d="${outline(fig.pts)}" fill="none" stroke="${p.edge}" stroke-width="1.2" stroke-linejoin="round"/>`;
  return `${g}</g>`;
}
