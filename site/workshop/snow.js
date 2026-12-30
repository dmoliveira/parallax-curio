import { clamp, gridSurface, path, white, brass } from "./common.js";
const cache=new Map();
// Four-face flux limiter bounds outgoing mass in each deterministic relaxation step.
export function snowRun(k, b, c, flux) {
  const key = [k, b, c].join("/");
  if(cache.has(key))return cache.get(key);
  const nx = 32,
    nz = 18,
    N = nx * nz,
    bed = new Float64Array(N),
    stock = new Float64Array(N),
    frames = [],
    dt = new Float64Array(N);
  const at = (i, j) => i + nx * j;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      let x = i / (nx - 1),
        z = j / (nz - 1) - 0.5,
        channel = Math.exp(
          -(((z - (b - 0.5) * 0.68) / (0.065 + 0.1 * k)) ** 2),
        );
      bed[at(i, j)] =
        1.73 * (1 - x) +
        0.25 * z * z +
        0.07 * Math.sin(x * 13 + z * 5) -
        0.36 * k * channel * clamp((x - 0.17) * 9);
      stock[at(i, j)] =
        0.68 *
        Math.exp(-(((x - 0.16) / 0.103) ** 2 + ((z + 0.05) / 0.23) ** 2));
    }
  let mass0 = stock.reduce((a, b) => a + b, 0);
  for (let frame = 0; frame <= 48; frame++) {
    frames.push(Float32Array.from(stock));
    for (let step = 0; step < 3; step++) {
      dt.fill(0);
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const a = at(i, j);
          if (stock[a] < 0.00001) continue;
          for (const [di, dj] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]) {
            let I = i + di,
              J = j + dj;
            if (I < 0 || I >= nx || J < 0 || J >= nz) continue;
            let d = at(I, J),
              f = flux(
                bed[a] + stock[a] - bed[d] - stock[d],
                stock[a],
                0.016 + 0.025 * c,
                0.43,
              );
            dt[a] -= f;
            dt[d] += f;
          }
        }
      for (let n = 0; n < N; n++) stock[n] += dt[n];
    }
  }
  const sim={key,nx,nz,bed,frames,mass0};if(cache.size>=2)cache.delete(cache.keys().next().value);cache.set(key,sim);return sim;
}
export function avalanche(s, t, k) {
  const q = s.controls,
    sim = snowRun(k, q.b, q.c, s.flux),
    step = Math.round(48 * t),
    snow = sim.frames[step],
    v = [],
    faces = [],
    blank = [];
  for (let j = 0; j < sim.nz; j++)
    for (let i = 0; i < sim.nx; i++) {
      let n = j * sim.nx + i,
        x = (i / (sim.nx - 1) - 0.5) * 3.8,
        z = (j / (sim.nz - 1) - 0.5) * 2.15,
        h = sim.bed[n];
      v.push([x, 0.1 + h, z]);
      blank.push([x, 0.11 + h + snow[n], z]);
      if (i < sim.nx - 1 && j < sim.nz - 1) {
        let a = n;
        faces.push(a, a + sim.nx, a + 1, a + 1, a + sim.nx, a + sim.nx + 1);
      }
    }
  s.skin(0, 0, 0, v, faces, 0x8e8c7f);
  // Join the slope to its base with exposed strata along the four cut faces.
  const edge=[...Array.from({length:sim.nx},(_,i)=>i),...Array.from({length:sim.nz-1},(_,i)=>(i+2)*sim.nx-1),...Array.from({length:sim.nx-1},(_,i)=>v.length-2-i),...Array.from({length:sim.nz-2},(_,i)=>(sim.nz-2-i)*sim.nx)];
  for (const [lo,hi,color] of [[0,.39,0x675540],[.39,.47,0xb7966e],[.47,1,0x88735c]]){
    const wall=[],indices=[];
    for(const n of edge){const [x,y,z]=v[n];wall.push([x,y*lo,z],[x,y*hi,z]);}
    for(let i=0;i<edge.length;i++){const a=i*2,b=(a+2)%wall.length;indices.push(a,b,a+1,a+1,b,b+1)}
    s.skin(0,0,0,wall,indices,color);
  }
  const snowy = [];
  for (let n = 0; n < faces.length; n += 3)
    if (faces.slice(n, n + 3).some((i) => snow[i] > 0.018))
      snowy.push(...faces.slice(n, n + 3));
  if (snowy.length) s.skin(0, 0, 0, blank, snowy, white);
  let leading = 0;
  for (let n = 0; n < snow.length; n++)
    if (snow[n] > 0.045) leading = Math.max(leading, n % sim.nx);
  if (q.mode) {
    let ref = snowRun(0, q.b, q.c, s.flux),
      track = ref.frames[step];
    for (let j = 0; j < sim.nz; j++) {
      let i = sim.nx - 1;
      while (i > 0 && track[j * sim.nx + i] < 0.045) i--;
      if (i > 0) {
        const p = blank[j * sim.nx + i];
        s.ball(p[0], p[1] + 0.035, p[2], 0.025, 0.025, 0.025, brass);
      }
    }
  }
  return (
    "Slide front " +
    ((leading * 3.8) / (sim.nx - 1)).toFixed(2) +
    " · mass retained " +
    ((100 * snow.reduce((a, b) => a + b, 0)) / sim.mass0).toFixed(2) +
    "%"
  );
}
