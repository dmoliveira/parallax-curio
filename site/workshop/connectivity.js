// Label the submerged components on the same heightfield used to draw the reef.
export function poolCount(height, level, centers) {
  const nx = 65,
    nz = 33,
    visited = new Uint8Array(nx * nz),
    labels = new Uint16Array(nx * nz);
  let label = 0;
  for (const cx of centers) {
    const seed = (nz >> 1) * nx + Math.round((cx / 4.04 + 0.5) * (nx - 1));
    if (visited[seed]) continue;
    const stack = [seed];
    label++;
    while (stack.length) {
      const n = stack.pop();
      if (visited[n]) continue;
      visited[n] = 1;
      const i = n % nx,
        j = Math.floor(n / nx),
        x = (i / (nx - 1) - 0.5) * 4.04,
        z = (j / (nz - 1) - 0.5) * 2.1;
      if (height(x, z) > level) continue;
      labels[n] = label;
      if (i) stack.push(n - 1);
      if (i + 1 < nx) stack.push(n + 1);
      if (j) stack.push(n - nx);
      if (j + 1 < nz) stack.push(n + nx);
    }
  }
  return new Set(
    centers
      .map(
        (x) => labels[(nz >> 1) * nx + Math.round((x / 4.04 + 0.5) * (nx - 1))],
      )
      .filter(Boolean),
  ).size;
}
