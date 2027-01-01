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
    [44, 0, 's'], [-52, 0, 's'], [-56, -4], [-44, -20], [-41, -36], [-33, -55],
    [-30, -78], [-20, -109], [-10, -121], [3, -124], [14, -119], [19, -110],
    [18, -105], [19, -100], [21, -96, 's'], [17, -95], [14, -90], [10, -90],
    [11, -84], [16, -74], [22, -77], [31, -87], [33, -83], [31, -74],
    [25, -68], [9, -53], [6, -42], [23, -35], [38, -29], [43, -18],
  ],
  // Painted in color (paint()): regions in order, each clipped to the outline.
  paint: {
    light: 'right',
    regions: [
      { fill: '#2f5ea8', d: 'M-70 10 V-140 H70 V10 Z' },
      { fill: '#ae4056', d: 'M12 -91 Q10 -79 -1 -71 Q-12 -58 -13 -36 L46 -27 V-91 Z' },
      { fill: '#f4c298', d: 'M15 -115 Q3 -106 7 -94 L15 -87 H36 V-115 Z M19 -76 L25 -67 H40 V-92 Z' },
      { fill: '#214781', d: 'M-60 0 Q-28 -36 -24 -73 L-14 -105 L-48 -65 Z' },
    ],
    lines: [
      { color: '#fff0cb', width: 3, d: 'M16 -116 Q3 -106 7 -94 L11 -88 Q11 -81 3 -74' },
      { color: '#60342e', width: 1.4, d: 'M12 -103 Q13 -100 16 -100' },
      { color: '#17386c', d: 'M3 -74 Q-13 -60 -17 -34 L-26 0 M-13 -36 Q24 -30 34 -5 M-5 -28 Q14 -22 19 -8' },
      { color: '#762538', d: 'M-4 -62 Q-3 -47 10 -54 M5 -69 L19 -76 L24 -68' },
      { color: '#82a8de', d: 'M-23 -64 Q-22 -90 -9 -110' },
    ],
    edge: '#1a1424',
  },
};

// Joseph, standing, hooded and bearded, his hand on his staff.
export const JOSEPH = {
  head: [-2, -174],
  pts: [
    [-33, 0, 's'], [-10, 0, 's'], [-10, -6, 's'], [12, -6, 's'], [12, 0, 's'], [33, 0, 's'],
    [31, -9], [40, -12, 's'], [30, -63], [27, -106], [25, -136], [30, -132, 's'],
    [21, -166], [11, -184], [-3, -192], [-16, -189], [-24, -177], [-24, -169],
    [-29, -162, 's'], [-26, -160], [-26, -150], [-21, -141, 's'], [-14, -146],
    [-17, -135], [-29, -122], [-39, -122], [-47, -125], [-51, -122], [-50, -115],
    [-40, -112], [-25, -102], [-14, -103], [-18, -92], [-21, -52], [-29, -11, 's'], [-23, -9, 's'], [-31, -5],
  ],
  staff: 'M-47 4 C-47 -80 -45 -150 -48 -214',
  paint: {
    light: 'left',
    staff: '#6b4524',
    regions: [
      { fill: '#5f7046', d: 'M-70 10 V-200 H70 V10 Z' },
      { fill: '#a96730', d: 'M-40 -200 V-177 L-13 -146 Q5 -150 7 -134 Q24 -88 18 -7 L50 0 V-200 Z' },
      { fill: '#e2b48c', d: 'M-20 -184 Q-9 -181 -11 -165 L-33 -155 V-180 Z M-39 -130 H-54 V-110 H-39 Z' },
      { fill: '#553326', d: 'M-11 -171 Q-14 -160 -29 -160 V-139 Q-7 -141 -11 -171' },
      { fill: '#4a3020', d: 'M-28 -99 Q-4 -94 15 -101 L16 -94 Q0 -88 -28 -93 Z' },
      { fill: '#3a281a', d: 'M-40 -9 Q0 -5 40 -10 V6 H-40 Z' },
    ],
    lines: [
      { color: '#523528', d: 'M-23 -170 Q-21 -168 -18 -170 M-41 -120 L-47 -120 M-41 -117 L-47 -117' },
      { color: '#efbb6b', width: 2, d: 'M-22 -183 Q-8 -180 -10 -163 Q-10 -150 6 -140 Q16 -120 17 -86' },
      { color: '#6e4518', d: 'M0 -180 Q3 -154 21 -142 M17 -86 Q24 -55 18 -9' },
      { color: '#324529', d: 'M1 -139 Q-1 -112 -15 -103 M-38 -122 L-36 -110 M-9 -86 Q-10 -35 -22 -14 M3 -83 Q0 -30 9 -11' },
    ],
    edge: '#1a1424',
  },
};

// The sandals point toward the stable. Keep a gap between the legs even
// when the silhouettes are scaled down against the hillside.
export const SHEPHERD = {
  d: 'M-27 0 Q-29 -4 -21 -6 L-17 -9 Q-19 -25 -15 -36 L-26 -40 '
    + 'Q-16 -70 -18 -102 L-22 -116 Q-35 -118 -41 -125 C-51 -124 -51 -139 -43 -137 '
    + 'L-38 -134 Q-23 -135 -14 -147 L-14 -151 L-21 -149 Q-25 -153 -22 -162 '
    + 'L-26 -165 L-20 -170 C-15 -189 11 -187 17 -169 L25 -146 L20 -146 '
    + 'C36 -113 19 -85 33 -35 L18 -32 Q16 -22 21 -8 Q26 -4 23 0 H3 '
    + 'Q1 -4 10 -7 L4 -34 L-5 -35 Q-10 -20 -8 -6 L-9 0 Z',
  cuts: [
    'M-17 -176 Q0 -179 16 -170',
    'M-12 -176 Q-7 -161 -15 -148 L1 -137',
    'M9 -164 Q7 -143 19 -131',
    'M-37 -134 L-36 -124 M-5 -143 Q-10 -124 -21 -116',
    'M-17 -100 Q-7 -96 6 -98 M-17 -95 L5 -93',
    'M11 -137 Q1 -93 9 -41 M-6 -85 Q-7 -65 -16 -45',
  ],
  crook: 'M-44 4 L-44 -196 C-44 -224 -72 -226 -73 -205 C-73 -197 -67 -193 -62 -196',
};

// One knee on the ground, the other supporting a raised arm.
export const KNEELER = {
  d: 'M-58 0 Q-59 -4 -49 -7 L-44 -10 L-48 -42 Q-50 -55 -38 -57 L-18 -61 '
    + 'L-20 -78 Q-36 -85 -40 -105 L-45 -113 Q-47 -120 -43 -120 L-37 -114 '
    + 'L-36 -120 Q-32 -119 -33 -107 L-28 -101 L-15 -93 L-12 -98 L-19 -97 '
    + 'L-22 -106 L-25 -109 L-19 -114 C-13 -134 12 -129 16 -113 L22 -93 '
    + 'L17 -94 Q29 -73 18 -41 Q14 -26 25 -13 L39 -9 Q45 -5 42 0 H4 '
    + 'Q-6 -2 -12 -19 L-25 -34 L-29 -34 L-30 -7 L-31 0 Z',
  cuts: [
    'M-16 -118 Q-4 -123 13 -115 M-10 -119 Q-5 -102 -13 -96',
    'M-39 -105 L-32 -107 M-9 -94 Q-10 -83 -20 -78',
    'M5 -96 Q17 -68 8 -39 L16 -15',
    'M-18 -63 Q-3 -60 10 -64 M-43 -49 Q-24 -54 -6 -19 M-43 -26 L-30 -25',
  ],
};

// A boy pointing up at the star, a bag slung across him.
export const BOY = {
  d: 'M-25 0 Q-27 -4 -17 -6 L-14 -33 L-21 -35 Q-13 -58 -15 -84 '
    + 'L-33 -111 L-29 -115 L-42 -135 L-47 -140 L-51 -151 Q-50 -155 -47 -151 '
    + 'L-43 -145 Q-36 -146 -36 -136 L-21 -119 L-18 -121 L-9 -99 '
    + 'L-7 -101 L-14 -102 L-15 -109 L-19 -111 L-14 -116 '
    + 'C-11 -134 15 -131 17 -114 L21 -97 L15 -98 Q13 -64 23 -34 '
    + 'L15 -32 L19 -8 Q24 -4 21 0 H4 Q1 -4 10 -7 L3 -31 L-5 -32 '
    + 'Q-10 -16 -7 -5 L-8 0 Z',
  cuts: [
    'M-12 -119 Q1 -124 15 -117 M-6 -121 Q-2 -110 -8 -99',
    'M-29 -114 L-22 -119 M-9 -98 Q-5 -89 -14 -84',
    'M-11 -88 L14 -58 M-14 -63 Q-3 -60 17 -64 M-4 -55 L-9 -38',
  ],
  bag: 'M8 -59 L23 -63 Q32 -43 18 -43 Q9 -42 8 -59 Z',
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
    [-48, 0, 's'], [-39, 0, 's'], [-30, -22], [-28, -36], [-23, -23], [-19, -5], [-22, 0, 's'],
    [-13, 0, 's'], [-16, -24], [-17, -42], [9, -42], [15, -24], [6, -4], [3, 0, 's'], [12, 0, 's'],
    [22, -23], [21, -35], [30, -23], [34, -6], [31, 0, 's'], [40, 0, 's'], [38, -22],
    [34, -40], [36, -56], [26, -66], [16, -78], [14, -92], [12, -100], [10, -108], [8, -118, 's'],
    [4, -112, 's'], [2, -120, 's'], [-2, -112, 's'], [-4, -118, 's'], [-6, -108], [-8, -102], [-8, -94],
    [-18, -86], [-20, -82, 's'], [-10, -80], [-14, -74], [-26, -66], [-42, -76], [-52, -88],
    [-50, -95, 's'], [-57, -90], [-70, -84], [-70, -78, 's'], [-56, -76], [-40, -60], [-36, -46],
    [-37, -25], [-44, -6],
  ],
  cuts: [],
};

/** A figure: its outline in `color`, its cut lines in `cut`, extras (staff, crook, bag) in `color`. */
export function figure(fig, x, y, { color, cut, scale = 1, flip = false, cutWidth = 1.6 }) {
  let g = `<g transform="${at(x, y, scale, flip)}">`;
  if (fig.staff) g += `<path d="${fig.staff}" stroke="${color}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;
  if (fig.tail) g += `<path d="${fig.tail}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"/><ellipse cx="60" cy="-33" rx="2.5" ry="5" fill="${color}"/>`;
  if (fig.crook) g += `<path d="${fig.crook}" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  g += `<path d="${fig.d ?? outline(fig.pts)}" fill="${color}"/>`;
  if (fig.bag) g += `<path d="${fig.bag}" fill="${color}"/>`;
  if (fig.cuts.length && cut) g += `<path d="${fig.cuts.join('')}" stroke="${cut}" stroke-width="${cutWidth}" stroke-linecap="round" fill="none"/>`;
  if (fig.bag && cut) g += `<path d="${fig.bag}" stroke="${cut}" stroke-width="${cutWidth}" fill="none"/>`;
  return `${g}</g>`;
}

/** A sheep: woolly body, a long face with ears, thin legs; grazing or looking up. */
export function sheep(x, y, { color, cut, scale = 1, flip = false, grazing = false, random }) {
  let g = `<g transform="${at(x, y, scale, flip)}" fill="${color}">`;
  // Offset the far legs and bend the hocks under the fleece.
  g += '<path d="M-22 -28 L-18 -14 L-22 -3 L-21 0 H-15 L-16 -4 L-11 -16 L-10 -25 Z '
    + 'M-11 -25 L-10 -13 L-6 0 H0 L-3 -5 L-4 -16 L-2 -23 Z '
    + 'M5 -24 L9 -14 L6 0 H12 L11 -4 L16 -22 Z '
    + 'M15 -24 L17 -12 L20 0 H26 L23 -5 L22 -21 Z"/>';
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
