import { polishMesh } from "./smoothing.js";
// Emit only exposed faces of the intersection. The inspection view retains voxel edges.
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
      stride = 32,
      code = (x, y, z) =>
        (y + 2) * stride * stride + (x + 12) * stride + z + 12;
    for (let y = 0; y < 20; y++)
      for (let x = -8; x <= 8; x++)
        for (let z = -8; z <= 9; z++) {
          const sampleZ = y === 13 && z > 3 ? 3 + (z - 3) / (0.45 + q.b) : z;
          if (
            s.carve(x, y, sampleZ, k) &&
            !(z > 3 + q.b * 10 && y === 13) &&
            !(x < 0 && y < 3 && x < -3 - q.c * 3)
          ) {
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
              (x + u - 0.5) * 0.155,
              0.18 + (y + v) * 0.155,
              (z + w - 0.5) * 0.155,
            ]);
          indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
        }
    cached = { key, cells, ...polishMesh(points, indices) };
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
  if (q.mode) {
    const outline = new Set();
    for (const [x, y, z] of cached.cells)
      outline.add(Math.round((x + z) * 0.7) + "," + y);
    for (const cell of outline) {
      const [u, y] = cell.split(",").map(Number);
      s.box(u * 0.115, 0.2 + y * 0.115, -1.45, 0.116, 0.116, 0.025, 0x4b5550);
    }
  }
  s.root.rotation.y = t * Math.PI * 2;
  return (
    cached.cells.length +
    " occupied cells · " +
    cached.indices.length / 3 +
    " exposed triangles"
  );
}
