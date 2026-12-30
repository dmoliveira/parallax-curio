import { poolCount } from "./connectivity.js";
import {
  tau,
  brass,
  white,
  wood,
  red,
  blue,
  green,
  iron,
  clamp,
  mix,
  path,
  disc,
  building,
  leaf,
  wave,
  gridSurface,
} from "./common.js";
const sq = (x) => x * x,
  bell = (x, w) => Math.exp(-sq(x / w)),
  noise = (x, z) =>
    Math.sin(2.1 * x + z) * Math.cos(z * 3 - x * 0.6) * 0.5 + 0.5;
function ground(s, f, color = green, dx = 4, dz = 2.5) {
  gridSurface(
    s,
    32,
    21,
    (u, v) => {
      const x = (u - 0.5) * dx,
        z = (v - 0.5) * dz;
      return [x, f(x, z), z];
    },
    color,
  );
  for (const [x0, z0, x1, z1, n] of [
    [-dx / 2, -dz / 2, dx / 2, -dz / 2, 32],
    [dx / 2, -dz / 2, dx / 2, dz / 2, 21],
    [dx / 2, dz / 2, -dx / 2, dz / 2, 32],
    [-dx / 2, dz / 2, -dx / 2, -dz / 2, 21],
  ]) {
    gridSurface(
      s,
      n,
      1,
      (u, v) => {
        const x = x0 + (x1 - x0) * u,
          z = z0 + (z1 - z0) * u;
        return [x, 0.012 + v * (f(x, z) - 0.012), z];
      },
      0x695241,
    );
  }
}
export function winters(s, t, k) {
  const q = s.controls,
    xwind = (k - 0.5) * 2.2,
    dir = q.b * tau,
    fall = (x, z, age) => {
      const down = (x - xwind) * Math.cos(dir) + z * Math.sin(dir);
      return (
        0.06 +
        0.025 * noise(x, z) +
        age *
          (0.04 +
            0.26 *
              bell(down - 0.48, 0.7) *
              bell(-(x - xwind) * Math.sin(dir) + z * Math.cos(dir), 0.82)) *
          (0.5 + q.c)
      );
    };
  ground(s, (x, z) => fall(x, z, t), 0xe5e4d7);
  building(s, -0.82, 0.05, -0.34, 1.18, 1.1, 0x795345);
  for (let i = 0; i < 13; i++) {
    const a = (i - 6) * 0.105;
    s.box(
      xwind - a * Math.sin(dir),
      0.43,
      a * Math.cos(dir),
      0.075,
      0.79,
      0.083,
      wood,
    );
  }
  for (let i = 0; i < 23 * t; i++) {
    const x = -1.31 + (i % 7) * 0.14,
      y = 0.18 + Math.floor(i / 7) * 0.18;
    s.box(x, y, 0.172, 0.09 + 0.03 * noise(i, 1), 0.024, 0.024, wood);
  }
  if (q.mode)
    path(
      s,
      Array.from({ length: 27 }, (_, i) => {
        let x = -1.88 + i * 0.145;
        return [x, fall(x, 0.71, 0) + 0.03, 0.71];
      }),
      0.014,
      red,
    );
  return (
    "Winter " +
    Math.round(t * 100) +
    " · lee drift " +
    ((fall(xwind + 0.4, 0, t) - fall(xwind + 0.4, 0, 0)) * 100).toFixed(1) +
    " cm"
  );
}
function riverPath(x, age, k, b, c) {
  const rock = (k - 0.5) * 2.9,
    base = 0.43 * Math.sin(2 * x + b * 1.6),
    bend =
      age * (0.4 + 0.9 * c) * bell(x - rock - 0.22, 0.66) * (base > 0 ? 1 : -1);
  return base + bend * (1 - clamp((age - 0.7) * 5) * 0.79);
}
export function river(s, t, k) {
  const q = s.controls,
    N = 80,
    P = (x, age) => riverPath(x, age, k, q.b, q.c);
  ground(s, (x, z) => 0.08 + 0.06 * noise(x, z), 0x91a081, 4.3, 3.2);
  for (const age of q.mode ? [0, 0.25, 0.5, 0.75, t] : [t]) {
    const layer = age === t,
      pts = [],
      ix = [];
    for (let i = 0; i <= N; i++) {
      const x = -2.1 + (i / N) * 4.2,
        y = layer ? 0.185 : 0.158;
      for (const d of [-1, 1])
        pts.push([x, y, P(x, age) + d * (layer ? 0.14 : 0.018)]);
      if (i < N) {
        let a = i * 2;
        ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    s.skin(0, 0, 0, pts, ix, layer ? blue : brass, "silk");
  }
  const x = (k - 0.5) * 2.9;
  s.ball(x, 0.28, P(x, 0), 0.25, 0.24, 0.23, iron);
  return (
    "Flood season " +
    Math.round(t * 40) +
    " · " +
    (t > 0.78 ? "cutoff channel" : "outer bank migrating")
  );
}
export function glacier(s, t, k) {
  const q = s.controls,
    n = 3 + Math.round(k * 9),
    front = -1.7 + t * 3.4;
  const f = (x, z) => {
    let cut = 0;
    for (let i = 0; i < n; i++) {
      const zz = mix(-0.77, 0.77, i / (n - 1)) + 0.045 * Math.sin(x * 2 + i);
      cut += bell(z - zz, 0.045 + 0.035 * q.b);
    }
    return (
      0.35 +
      0.12 * z * z -
      0.17 * clamp(cut) * clamp((front - x) * 7) * (0.45 + q.c)
    );
  };
  ground(s, f, 0x9a876b, 4, 2.3);
  if (!q.mode) {
    s.box(front, 0.68, 0, 0.55, 0.61, 1.9, 0xb3d1d2);
    for (let i = 0; i < n; i++)
      s.wedge(
        front,
        0.4,
        mix(-0.77, 0.77, i / (n - 1)),
        0.095,
        0.24,
        0x92afb2,
      ).rotation.z = Math.PI;
  }
  return (
    n +
    " teeth · ice travelled " +
    (t * 3.4).toFixed(2) +
    " · " +
    (q.mode ? "valley exposed" : "ice sheet present")
  );
}
export function paint(s, t, k) {
  const q = s.controls,
    cx = (q.b - 0.5) * 2.2,
    cy = 0.46 + q.c * 1.25,
    rad = 0.14 + 1.55 * t;
  let exposed = [0, 0, 0, 0];
  const sign = [
    "111011101110111",
    "100010101000100",
    "111011101110110",
    "001010101000100",
    "111010101110111",
  ];
  for (let j = 0; j < 12; j++)
    for (let i = 0; i < 19; i++) {
      let x = (i - 9) * 0.17,
        y = 0.15 + j * 0.16,
        d = Math.hypot(x - cx, y - cy),
        layer = clamp(Math.floor((rad - d) * 3.6 + k * 1.4), 0, 3);
      exposed[layer]++;
      let doorway = Math.abs(x + 0.62) < 0.31 && y < 1.34,
        c =
          layer === 0
            ? 0x879f88
            : layer === 1
              ? sign[8 - j]?.[i - 2] === "1"
                ? white
                : blue
              : layer === 2
                ? doorway
                  ? wood
                  : 0xc9b898
                : (i + Math.floor(j / 2)) % 3 === 0
                  ? 0xa05c45
                  : 0xb57857;
      s.box(x, y, -layer * 0.016, 0.165, 0.153, 0.11, c);
    }
  if (q.mode) s.ring(cx, cy, 0.1, rad, 0.015, brass);
  return (
    "Coverage · plaster " +
    exposed[0] +
    " tiles · sign " +
    exposed[1] +
    " · doorway layer " +
    exposed[2] +
    " · brick " +
    exposed[3]
  );
}
export function tide(s, t, k) {
  const q = s.controls,
    level = 0.2 + 0.22 * (1 + Math.sin(t * tau - 0.9)),
    saddles = [0.23 + 0.39 * k, 0.23 + 0.38 * q.b],
    centers = [-1.13, 0, 1.13];
  function height(x, z) {
    let basin = Math.min(
      ...centers.map((c) => sq((x - c) / 0.62) + sq(z / 0.75)),
    );
    let h = 0.1 + 0.55 * clamp(basin);
    for (let j = 0; j < 2; j++) {
      let cx = centers[j] + 0.565;
      h -= Math.max(0, 0.65 - saddles[j]) * bell(x - cx, 0.22) * bell(z, 0.36);
    }
    return h + 0.025 * noise(x, z);
  }
  ground(s, height, 0x85846d, 4.04, 2.1);
  const water = Math.max(0.12, level + (0.5 - q.c) * 0.1);
  gridSurface(
    s,
    36,
    16,
    (u, v) => {
      let x = (u - 0.5) * 3.46,
        z = (v - 0.5) * 1.49;
      return [x, water + 0.006 * Math.sin(x * 7 + t * 8) * Math.cos(z * 8), z];
    },
    0x639b9d,
    "glass",
  );
  if (q.mode)
    for (let j = 0; j < 2; j++)
      s.ball(
        centers[j] + 0.565,
        saddles[j] + 0.04,
        0,
        0.065,
        0.065,
        0.065,
        water > saddles[j] ? green : red,
      );
  return (
    "Minute " +
    Math.round(t * 60) +
    " · " +
    poolCount(height, water, centers) +
    " connected water bodies"
  );
}
export { avalanche } from "./snow.js";
function tree(s, x, y, z, length, angle, depth, q, coral, seed) {
  const end = [
      x + length * Math.sin(angle),
      y + length * Math.cos(angle),
      z + length * 0.13 * Math.sin(seed * 3),
    ],
    r = 0.016 + 0.021 * depth;
  s.rod([x, y, z], end, r, coral ? (depth % 2 ? 0xa7594a : 0xb46a56) : wood);
  if (depth === 0) {
    if (coral) s.ball(...end, 0.052, 0.076, 0.048, 0xe5aa88);
    else {
      leaf(s, ...end, 0.2, 0.6, green);
      leaf(s, ...end, 0.17, -0.7, 0x91a96d);
    }
    return [end];
  }
  const leaves = [];
  for (let d of [-1, 1]) {
    if (!coral && depth === 2 && d > 0 && seed % 3 === Math.round(q.b * 2))
      continue;
    leaves.push(
      ...tree(
        s,
        ...end,
        length * (0.67 + 0.07 * Math.sin(seed)),
        angle * 0.59 +
          d * (0.29 + 0.34 * q.k) +
          (coral
            ? (q.b - 0.5) * 0.65 * Math.sin(seed * 0.2 + q.c * tau)
            : 0.04),
        depth - 1,
        q,
        coral,
        seed * 2 + (d > 0 ? 1 : 0),
      ),
    );
  }
  return leaves;
}
export function orchard(s, t, k) {
  const q = s.controls,
    L = 0.39 + t * 0.47,
    bench = (q.c - 0.5) * 2;
  const tips = tree(s, -0.45, 0.1, 0, L, 0, 4, q, false, 1);
  s.box(bench, 0.31, 0.52, 0.86, 0.1, 0.38, wood);
  for (let d of [-1, 1])
    s.box(bench + 0.32 * d, 0.15, 0.52, 0.06, 0.3, 0.25, iron);
  // A deciduous canopy changes the shadow footprint across the year.
  const leafOut = clamp(Math.sin((t-.16)*Math.PI*1.38)*1.48);
  const blossom = Math.max(0,1-Math.abs(t-.29)*7);
  const ripe = Math.max(0,1-Math.abs(t-.73)*5);
  for (const [i,tip] of tips.entries()) {
    const [x,y,z]=tip;
    for(let j=0;j<5;j++){
      const az=i*2.4+j*2.04,r=.11+(j%2)*.06;
      const px=x+r*Math.cos(az), pz=z+r*Math.sin(az), py=y+.04*j;
      s.rod(tip,[px,py,pz],.011,wood);
      if(leafOut>.06) {
        const m=leaf(s,px,py,pz,(.19+.02*(i%3))*leafOut,Math.sin(az)*1.12,t>.75?0xaf8149:j%2?0x587d51:0x789256);
        m.rotation.y=az;
      }
      if(blossom>.12 && j%2===0)s.ball(px,py,pz,.061*blossom,.048*blossom,.056*blossom,0xf1c5b7);
      if(ripe>.1 && (i+j)%4===0)s.ball(px,py-.046,pz,.058*ripe,.065*ripe,.058*ripe,0xae513b);
    }
  }
  const shade = leafOut *
    tips.filter(([x, y]) => Math.abs(x + 0.24 * y - bench) < 0.48).length /
    tips.length;
  if (q.mode)
    for (let tip of tips)
      s.ball(tip[0] + tip[1] * 0.24, 0.06, 0.52, 0.12, 0.025, 0.1, green);
  return (
    "Month " +
    (1 + Math.round(t * 11)) +
    " · canopy tips shading bench " +
    Math.round(shade * 100) +
    "%"
  );
}
export function coral(s, t, k) {
  const q = s.controls,
    years = Math.round(18 * t),
    current = (year) => k * Math.sin(year * (0.22 + 0.38 * q.c) + q.b * tau);
  let tips = [
    { x: 0, y: 0.11, z: 0, a: 0, seed: 2 },
    { x: -0.43, y: 0.12, z: -0.07, a: -0.33, seed: 8 },
    { x: 0.43, y: 0.12, z: 0.1, a: 0.33, seed: 20 },
  ];
  for (let year = 0; year <= years; year++) {
    const next = [],
      flow = current(year);
    for (const tip of tips) {
      let a = 0.77 * tip.a + 0.18 * flow + 0.057 * Math.sin(tip.seed + year),
        length = 0.115 + 0.025 * Math.sin(tip.seed),
        end = {
          x: tip.x + length * Math.sin(a),
          y: tip.y + length * Math.cos(a),
          z: tip.z + 0.021 * Math.sin(tip.seed * 0.5 + year * 0.3),
          a,
          seed: tip.seed,
        };
      s.rod(
        [tip.x, tip.y, tip.z],
        [end.x, end.y, end.z],
        0.022 + (18 - year) * 0.0033,
        year % 5 === 0 ? 0xd99c79 : 0xa95d52,
      );
      next.push(end);
      if (year % 5 === 3) {
        next.push({ ...end, a: a + 0.67, seed: end.seed + 13 });
        end.a -= 0.55;
      }
    }
    tips = next;
  }
  for (const tip of tips) {
    s.ball(tip.x, tip.y, tip.z, 0.036, 0.06, 0.036, 0xe5ae8a);
    for(let j=0;j<5;j++){
      const a=j*tau/5+tip.seed;
      s.ball(tip.x+.033*Math.cos(a),tip.y+.026,tip.z+.033*Math.sin(a),.014,.023,.014,0xeabe9d);
    }
  }
  for(let i=0;i<17;i++){
    const a=i*2.4,r=.23+.075*(i%6);
    s.ball(Math.cos(a)*r,.036,Math.sin(a)*r*.68,.11+(i%4)*.026,.055+(i%3)*.024,.10,i%2?0x9a876b:0x85846d);
  }
  if (q.mode)
    path(
      s,
      Array.from({ length: 19 }, (_, i) => [
        -1.5 + i / 6,
        0.19 + 0.15 * current(i),
        0.75,
      ]),
      0.024,
      blue,
    );
  return (
    "Accretion year " +
    years +
    " · " +
    tips.length +
    " growing tips · current " +
    current(years).toFixed(2)
  );
}
export function kiln(s, t, k) {
  const q = s.controls,
    heat = t * k,
    shrink = 1 - 0.18 * heat,
    warp = heat * (0.02 + 0.19 * q.b),
    markH = 0.4 + q.c * 0.9;
  s.lathe(0, 0, 0.38, 0x995c43, shrink, (h, a) => {
    const angle = Math.atan2(Math.cos(a), Math.sin(a)),
      line = markH + 0.22 * Math.abs(angle / 0.52);
    const notch =
      Math.abs(angle) < 0.26
        ? 0.035 * Math.exp(-(((h * 2.3 * shrink - line) / 0.038) ** 2))
        : 0;
    return 1 + warp * h * Math.sin(a * 3 + 0.4) - notch;
  });
  const r = (h, a) =>
    s.radius(h, 0.38) * shrink * (1 + warp * h * Math.sin(a * 3 + 0.4));
  let pts = [];
  for (let i = 0; i < 33; i++) {
    let u = i / 32,
      a = (u - 0.5) * 0.52,
      h = (markH + Math.abs(u - 0.5) * 0.22) / (2.3 * shrink);
    pts.push([
      (r(h, a) + 0.012) * Math.sin(a),
      2.3 * h * shrink,
      (r(h, a) + 0.012) * Math.cos(a),
    ]);
  }
  path(s, pts, 0.019, brass);
  if (q.mode) s.ring(0, 2.3, 0, s.radius(1, 0.38), 0.015, green, true);
  return (
    "Firing progress " +
    Math.round(t * 100) +
    "% · linear shrinkage " +
    ((1 - shrink) * 100).toFixed(1) +
    "%"
  );
}
export function ice(s, t, k) {
  const q = s.controls,
    eruption = Math.round(k * 39),
    second = Math.round(q.b * 39),
    depth = Math.round(t * 39);
  gridSurface(
    s,
    36,
    16,
    (u, v) => {
      const a = u * tau,
        r = v * (0.93 + 0.13 * Math.sin(a * 3 + 0.5) + 0.08 * Math.sin(a * 5)),
        h =
          0.08 +
          Math.pow(1 - v, 1.35) * 1.32 -
          0.31 * Math.exp((-v * v) / 0.013);
      return [-0.95 + Math.cos(a) * r, h, -0.2 + Math.sin(a) * r];
    },
    wood,
  );
  s.ring(-0.95, 1.07, -0.2, 0.115, 0.035, iron, true);
  if (depth === eruption || depth === second)
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4;
      s.ball(
        -0.95 + 0.12 * Math.cos(a),
        1.22 + i * 0.075,
        -0.2 + 0.1 * Math.sin(a),
        0.07 + i * 0.009,
        0.09,
        0.08,
        iron,
      );
    }
  const heights = Array.from(
      { length: 40 },
      (_, i) => 0.05 + 0.011 * Math.sin(i * (0.3 + q.c)) + 0.008,
    ),
    levels = [0.1];
  for (const h of heights) levels.push(levels.at(-1) + h);
  for (let i = 0; i <= depth; i++) {
    const ash = i === eruption || i === second;
    const h = 0.05 + 0.011 * Math.sin(i * (0.3 + q.c));
    s.turned(
      0.77,
      levels[i],
      0,
      [
        [0.28, 0],
        [0.3, 0.013],
        [0.3, h],
        [0.29, h + 0.008],
      ],
      ash ? iron : i % 3 ? 0xb2cdcb : white,
      "silk",
      24,
    );
  }
  if (q.mode)
    for (const i of [eruption, second])
      if (i <= depth)
        s.ring(0.77, levels[i] + 0.03, 0, 0.318, 0.014, brass, true);
  return (
    "Core through year " +
    (1980 + depth) +
    " · visible ash horizons " +
    new Set([eruption, second].filter((i) => i <= depth)).size +
    (q.mode
      ? " · dated events " +
        [...new Set([eruption, second].filter((i) => i <= depth))]
          .map((i) => 1980 + i)
          .join(", ")
      : "")
  );
}
