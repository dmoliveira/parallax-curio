export const tau = 2 * Math.PI,
  brass = 0xc1975d,
  white = 0xeee1c5,
  wood = 0x83563d,
  red = 0xb04d38,
  blue = 0x366b79,
  green = 0x77927b,
  iron = 0x393e42;
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
  mix = (a, b, u) => a + (b - a) * u;
export function path(s, points, r, color) {
  for (let i = 1; i < points.length; i++)
    s.rod(points[i - 1], points[i], r, color);
}
export function wave(u) {
  return 0.5 - 0.5 * Math.cos(tau * u);
}
export function gear(s, x, y, z, r, teeth, angle, color = brass, e = 0) {
  const outline = [];
  for (let i = 0; i < teeth; i++)
    for (const [f, m] of [
      [0, 0.91],
      [0.17, 1],
      [0.65, 1],
      [0.85, 0.91],
    ]) {
      const a = ((i + f) * tau) / teeth;
      outline.push([
        r * m * (1 + e) * Math.cos(a),
        r * m * (1 - e) * Math.sin(a),
      ]);
    }
  s.plaque(x, y, z, outline, 0.1, color, "brass").rotation.z = angle;
  s.ring(x, y, z + 0.12, r * 0.23, 0.033, iron);
  for (let i = 0; i < 5; i++) {
    const b = angle + (i * tau) / 5;
    s.ball(
      x + r * 0.6 * Math.cos(b),
      y + r * 0.6 * Math.sin(b),
      z + 0.13,
      0.035,
      0.035,
      0.022,
      white,
    );
  }
}
export function building(s, x, y, z, w, h, roof = red) {
  const d = w * 0.85;
  s.box(x, y + h / 2, z, w, h, d, white);
  const section = [
    [-w * 0.57, 0],
    [0, w * 0.42],
    [w * 0.57, 0],
  ];
  s.plaque(x, y + h, z - d * 0.57, section, d * 1.14, roof);
  for (let j = 1; j < 4; j++)
    for (const side of [-1, 1]) {
      let u = j / 4;
      s.rod(
        [
          x + side * w * 0.57 * u,
          y + h + w * 0.42 * (1 - u) + 0.012,
          z - d * 0.59,
        ],
        [
          x + side * w * 0.57 * u,
          y + h + w * 0.42 * (1 - u) + 0.012,
          z + d * 0.59,
        ],
        w * 0.014,
        wood,
      );
    }
  for (const side of [-1, 1]) {
    s.box(
      x + side * w * 0.28,
      y + h * 0.58,
      z + d * 0.51,
      w * 0.21,
      h * 0.32,
      0.025,
      wood,
    );
    s.box(
      x + side * w * 0.28,
      y + h * 0.58,
      z + d * 0.54,
      w * 0.155,
      h * 0.262,
      0.018,
      blue,
    );
    s.box(
      x + side * w * 0.28,
      y + h * 0.58,
      z + d * 0.57,
      w * 0.19,
      0.022,
      0.028,
      white,
    );
    s.box(
      x + side * w * 0.28,
      y + h * 0.58,
      z + d * 0.57,
      0.018,
      h * 0.265,
      0.028,
      white,
    );
    s.box(
      x + side * w * 0.28,
      y + h * 0.405,
      z + d * 0.55,
      w * 0.25,
      0.034,
      0.07,
      wood,
    );
  }
  s.box(x, y + h * 0.26, z + d * 0.51, w * 0.18, h * 0.5, 0.035, wood);
  s.box(x + w * 0.3, y + h + w * 0.22, z, w * 0.12, w * 0.4, w * 0.16, wood);
  s.box(x + w * 0.3, y + h + w * 0.43, z, w * 0.16, 0.05, w * 0.19, iron);
}
export function disc(s, x, y, z, r, h, c) {
  return s.turned(
    x,
    y,
    z,
    [
      [0, 0],
      [r * 0.97, 0],
      [r, 0.018],
      [r, h],
      [r * 0.96, h + 0.015],
      [0, h + 0.015],
    ],
    c,
    "brass",
    40,
  );
}
export function leaf(s, x, y, z, span, angle, color) {
  const m = s.plaque(
    x,
    y,
    z,
    [
      [0, 0],
      [-span * 0.34, span * 0.4],
      [-span * 0.19, span * 0.77],
      [0, span],
      [span * 0.26, span * 0.6],
      [span * 0.19, span * 0.24],
    ],
    0.014,
    color,
  );
  m.rotation.z = angle;
  return m;
}
export function gridSurface(s, n, m, pos, col, finish) {
  const v = [],
    f = [];
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) v.push(pos(i / n, j / m));
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      let a = j * (n + 1) + i;
      f.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
    }
  return s.skin(0, 0, 0, v, f, col, finish);
}
export function boat(s, x, y, z, size = 1) {
  const S = size;
  s.plaque(
    x,
    y,
    z,
    [
      [-0.67 * S, 0.12 * S],
      [-0.44 * S, -0.14 * S],
      [0.42 * S, -0.16 * S],
      [0.71 * S, 0.16 * S],
    ],
    0.31 * S,
    blue,
  );
  s.rod([x, y, z + 0.15 * S], [x, y + 0.92 * S, z + 0.15 * S], 0.026 * S, wood);
  s.plaque(
    x,
    y + 0.22 * S,
    z + 0.14 * S,
    [
      [0, 0],
      [0, 0.64 * S],
      [0.46 * S, 0.02 * S],
    ],
    0.018,
    white,
  );
}
