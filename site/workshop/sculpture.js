import { polishMesh } from "./smoothing.js";
// Emit only exposed faces of the intersection.
const faces = [
  [
    [1, 0, 0],
    [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1],
    ],
  ],
  [
    [-1, 0, 0],
    [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
      [0, 0, 0],
    ],
  ],
  [
    [0, 1, 0],
    [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  [
    [0, -1, 0],
    [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  ],
  [
    [0, 0, 1],
    [
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
      [0, 0, 1],
    ],
  ],
  [
    [0, 0, -1],
    [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0],
    ],
  ],
];
let cached;
export function sculpture(s, t, k) {
  const q = s.controls,
    key = [k, q.b, q.c].join("/");
  if (!cached || cached.key !== key) {
    const grid = new Set(),
      cells = [],
      points = [],
      indices = [],
      stride = 64,
      code = (x, y, z) =>
        (y + 2) * stride * stride + (x + 20) * stride + z + 20;
    for (let y = 0; y < 40; y++)
      for (let x = -16; x <= 16; x++)
        for (let z = -16; z <= 19; z++) {
          const X = x / 2,
            Y = y / 2,
            Z = z / 2;
          const sampleZ =
            Math.abs(Y - 15.2) < 1 && Z > 3.6
              ? 3.6 + (Z - 3.6) / (0.55 + q.b)
              : Z;
          if (s.carve(X, Y, sampleZ, k) && !(Y < 3 && X < -3 - q.c * 3)) {
            grid.add(code(x, y, z));
            cells.push([x, y, z]);
          }
        }
    for (const [x, y, z] of cells)
      for (const [[a, b, c], vertices] of faces)
        if (!grid.has(code(x + a, y + b, z + c))) {
          const n = points.length;
          for (const [u, v, w] of vertices)
            points.push([
              (x + u - 0.5) * 0.0775,
              0.18 + (y + v) * 0.0775,
              (z + w - 0.5) * 0.0775,
            ]);
          indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
        }
    cached = {
      key,
      cells: cells.map((cell) => cell.map((value) => value / 2)),
      ...polishMesh(points, indices),
    };
  }
  s.projections?.(cached.cells);
  s.skin(0, 0, 0, cached.points, cached.indices, 0xab8561, "brass");
  s.turned(
    0,
    0,
    0,
    [
      [0, 0],
      [1.25, 0],
      [1.31, 0.06],
      [1.25, 0.14],
      [1.1, 0.18],
      [0, 0.18],
    ],
    0x443e37,
    "brass",
  );
  s.root.rotation.y = t * Math.PI * 2;
  return (
    cached.cells.length +
    " occupied cells · " +
    cached.indices.length / 3 +
    " exposed triangles"
  );
}
