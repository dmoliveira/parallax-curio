// Weld touching voxel faces, then relax shared corners. Two alternating passes
// preserve volume better than a single positive Laplacian smoothing pass.
export function polishMesh(points, indices) {
  const verts = [],
    lookup = new Map(),
    neighbors = [],
    ids = points.map((p) => {
      const key = p.map((v) => Math.round(v * 10000)).join();
      let n = lookup.get(key);
      if (n === undefined) {
        n = verts.length;
        lookup.set(key, n);
        verts.push(p);
        neighbors.push(new Set());
      }
      return n;
    }),
    faces = indices.map((i) => ids[i]);
  for (let i = 0; i < faces.length; i += 3)
    for (let d = 0; d < 3; d++) {
      const a = faces[i + d],
        b = faces[i + ((d + 1) % 3)];
      neighbors[a].add(b);
      neighbors[b].add(a);
    }
  let v = verts;
  for (const weight of [0.6, -0.19, 0.58, -0.16, 0.54])
    v = v.map((p, i) => {
      const n = neighbors[i],
        sum = [0, 0, 0];
      for (const j of n) for (let a = 0; a < 3; a++) sum[a] += v[j][a];
      return p.map((x, a) => x + weight * (sum[a] / n.size - x));
    });
  return { points: v, indices: faces };
}
