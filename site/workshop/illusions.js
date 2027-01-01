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
  gridSurface,
} from "./common.js";
export function alley(s, t, k) {
  const q = s.controls,
    eye = [(k - 0.5) * 2, 0.92 + q.b * 0.8, 4.8],
    plane = 0.12;
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.3,
      z = (i % 3) * (0.18 + 0.44 * q.c);
    s.box(x, 1.05, z, 0.296, 1.94, 0.16, i % 3 ? white : 0xd9bda3);
    s.box(x, 1.97, z + 0.02, 0.33, 0.075, 0.23, wood);
  }
  // Back-project each painted mosaic sample onto the front of the wall it hits.
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 54; i++) {
      let u = (i - 26.5) / 18,
        v = (j - 8.5) / 12;
      const body = (u / 0.97) ** 2 + (v / 0.51) ** 2 < 1,
        tail = u < -0.7 && u > -1.4 && Math.abs(v) < (-u - 0.69) * 0.78;
      if (!body && !tail) continue;
      let X = u,
        Y = 1.03 + v,
        z = 0.08;
      for (let n = 0; n < 3; n++) {
        let f = (eye[2] - z) / (eye[2] - plane),
          x = eye[0] + (X - eye[0]) * f;
        const tile = clamp(Math.round(x / 0.3) + 5, 0, 10);
        z = (tile % 3) * (0.18 + 0.44 * q.c) + 0.081;
      }
      const f = (eye[2] - z) / (eye[2] - plane),
        x = s.project(X, eye[0], eye[2], plane, z),
        y = s.project(Y, eye[1], eye[2], plane, z);
      s.box(
        x,
        y,
        z + 0.019,
        0.058 * f,
        0.084 * f,
        0.021,
        u > 0.42 && Math.abs(v - 0.14) < 0.1
          ? iron
          : Math.sin(7 * u + 3 * v) > -0.2
            ? red
            : brass,
      );
    }
  if (q.mode) s.view(eye, [0, 1, 0]);
  else s.root.rotation.y = 0.48 * Math.sin(t * tau);
  return (
    "Projection eye x " +
    eye[0].toFixed(2) +
    " · " +
    (q.mode ? "registered view" : "walkaround")
  );
}
export function room(s, t, k) {
  const q = s.controls,
    eye = [0, 1.22, 4.6],
    far = 1 + k * 1.6,
    near = 0.4 + q.b * 0.7;
  // Displace a regular room along rays from the peephole. Its projected
  // corners stay fixed as the visitor moves either physical back corner.
  const vertex = (u, v, height) => {
    const z = .65 - mix(near, far, u) * v;
    const referenceZ = .65 - 1.75 * v;
    const scale = (eye[2] - z) / (eye[2] - referenceZ);
    return [(u - .5) * 2.65 * scale,
      eye[1] + (mix(.29, 2.05, height) - eye[1]) * scale, z];
  };
  const panel = (points, color) => s.skin(0, 0, 0, points, [0,1,2,0,2,3], color);
  // Group tiles by color so the entire checkerboard takes two draws.
  for (const parity of [0,1]) {
    const points = [], triangles = [];
    for (let row=0; row<6; row++) for (let col=0; col<8; col++) {
      if ((row+col)%2 !== parity) continue;
      const start=points.length;
      for (const [dx,dy] of [[0,0],[1,0],[1,1],[0,1]])
        points.push(vertex((col+dx)/8,(row+dy)/6,0));
      triangles.push(start,start+1,start+2,start,start+2,start+3);
    }
    s.skin(0,0,0,points,triangles,parity ? 0x537570 : 0xe4cda2);
  }
  for (const side of [0,1]) {
    panel([vertex(side,0,0),vertex(side,1,0),vertex(side,1,1),vertex(side,0,1)],side ? 0xa7baa2 : 0xc7a888);
    for (const height of [.04,.34,.96])
      path(s,[vertex(side,0,height),vertex(side,1,height)],.023,wood);
  }
  // Give each window a real opening. The asymmetric wall twists as its
  // corners move, so glass laid over a single quad would intersect the wall.
  const bays=[0,.09,.41,.59,.91,1];
  const levels=[0,.42,.84,1];
  for (let i=0;i<bays.length-1;i++) for(let j=0;j<levels.length-1;j++){
    const [left,right]=bays.slice(i,i+2), [bottom,top]=levels.slice(j,j+2);
    const glazed=(i===1 || i===3) && j===1;
    panel([vertex(left,1,bottom),vertex(right,1,bottom),vertex(right,1,top),vertex(left,1,top)],
      glazed ? 0x779fa7 : 0xc5b797);
  }
  const windowPoint=(u,h)=>vertex(u,.965,h);
  for (const left of [.09,.59]) {
    const right=left+.32, bottom=.42, top=.84;
    const corners=[windowPoint(left,bottom),windowPoint(right,bottom),windowPoint(right,top),windowPoint(left,top)];
    path(s,[...corners,corners[0]],.026,wood);
    path(s,[windowPoint(left+.16,bottom),windowPoint(left+.16,top)],.013,white);
    path(s,[windowPoint(left,.64),windowPoint(right,.64)],.013,white);
  }
  for (const height of [.04,.34,.96])
    path(s,[vertex(0,.99,height),vertex(1,.99,height)],.022,wood);
  if (q.mode) gridSurface(s, 8, 6, (u, v) => vertex(u, v, 1), white);
  for (let d of [0, 1]) {
    let [x, y, z] = vertex(0.19 + 0.62 * d, 0.88, false);
    s.turned(
      x,
      y,
      z,
      [
        [0.14, 0],
        [0.18, 0.05],
        [0.105, 0.15],
        [0.16, 0.58],
        [0.09, 0.64],
      ],
      d ? blue : red,
    );
    s.ball(x, y + 0.75, z, 0.125, 0.145, 0.13, white);
  }
  if (q.mode) s.view(eye, [0, 1.22, 0.65]);
  else s.root.rotation.y = (t - 0.5) * 0.8 + (q.c - 0.5) * 0.7;
  return (
    "Back-corner distance ratio " +
    ((3.95 + far) / (3.95 + near)).toFixed(2) +
    " · figures share one height"
  );
}
function cross(x, k, b, c) {
  return [
    0.12 +
      0.49 * Math.exp(-((x + 0.17) * (x + 0.17)) * 1.6) * (0.8 + 0.5 * k) +
      0.18 * Math.exp(-((x - 1.2) ** 2) * 9),
    1.01 + 0.19 * Math.sin(x * (2 + b)) + 0.14 * c * x,
  ];
}
export function slices(s, t, k) {
  const q = s.controls,
    trueParams = [0.68, 0.37, 0.59];
  let err = 0;
  for (let j = 0; j < 6; j++) {
    let x = -1.5 + j * 0.6,
      [r, y] = cross(x, ...trueParams);
    s.ring(x, y, 0, r, 0.027, brass).rotation.y = Math.PI / 2;
  }
  gridSurface(
    s,
    45,
    24,
    (u, v) => {
      let x = -1.6 + 3.2 * u,
        [r, y] = cross(x, k, q.b, q.c),
        a = v * tau;
      return [x, y + r * Math.cos(a), r * Math.sin(a)];
    },
    green,
  );
  for (const x of [-1.21, 0.04, 0.88]) {
    let [r, y] = cross(x, ...trueParams),
      [R, Y] = cross(x, k, q.b, q.c);
    err += Math.hypot(r - R, y - Y);
    if (q.mode) s.ring(x, y, 0, r, 0.034, red).rotation.y = Math.PI / 2;
  }
  s.root.rotation.y = 0.22 * Math.sin(t * tau);
  return (
    "Three held-out sections · mean fit error " +
    ((err / 3) * 100).toFixed(1) +
    " cm"
  );
}
export function material(s, t, k) {
  const q = s.controls,
    P = (u, v) => [
      (u - 0.5) * 3.05,
      0.72 +
        0.32 * Math.sin(u * tau * 1.2 + v * 0.7) +
        0.24 * v * v +
        (q.mode ? 0.065 * q.b * Math.sin(u * 70) : 0),
      (v - 0.5) * 1.8,
    ];
  gridSurface(s, 66, 22, P, 0xa4724c, "silk").material.roughness = k;
  for (let i = 0; i < 66; i++) {
    const u = i / 66;
    for (let v of [0.03, 0.97]) {
      const a = P(u, v),
        b = P((i + 0.58) / 66, v);
      a[1] += 0.018;
      b[1] += 0.018;
      path(s, [a, b], 0.01, white);
    }
  }
  for (let j = 0; j < 29; j++) {
    let v = (j + 0.5) / 30;
    path(
      s,
      Array.from({ length: 36 }, (_, i) => {
        let u = i / 35,
          [x, y, z] = P(u, clamp(v + 0.024 * Math.sin(u * 9 + v * 6)));
        return [x, y + 0.009, z];
      }),
      0.005 + 0.005 * q.c,
      j % 4 ? wood : brass,
    );
  }
  s.light.position.set(
    Math.cos(t * tau) * 4,
    1.5 + q.b * 3,
    Math.sin(t * tau) * 4,
  );
  return (
    "Glancing light " +
    Math.round(t * 360) +
    "° · " +
    (q.mode ? "carved relief" : "surface pigment")
  );
}
export function mirror(s, t, k) {
  const q = s.controls;
  if (!q.mode) {
    s.lathe(0, 0, 0.45, white, 0.78);
    path(
      s,
      Array.from({ length: 24 }, (_, i) => {
        const u = i / 23;
        return [0.48 + 0.65 * Math.sin(u * Math.PI), 0.39 + u * 0.97, 0];
      }),
      0.073,
      brass,
    );
    s.turned(
      0,
      1.8,
      0,
      [
        [0, 0],
        [0.41, 0],
        [0.42, 0.05],
        [0.15, 0.13],
        [0.06, 0.16],
      ],
      brass,
      "brass",
    );
    s.ball(0, 2.02, 0, 0.075, 0.075, 0.075, wood);
    for (let i = 0; i < 6; i++) {
      let u = i / 5;
      s.turned(
        -0.43 - u * 0.57,
        0.69 + u * 0.65,
        0,
        [
          [0.22 - u * 0.1, 0],
          [0.21 - u * 0.1, 0.14],
        ],
        white,
        "silk",
      ).rotation.z = 0.48;
    }
  } else {
    // A dished eating surface, rolled rim and continuous tang. The bowl is the probe receiver.
    const points=[], faces=[], rings=9, sectors=40;
    for(let side=0;side<2;side++)for(let j=0;j<=rings;j++)for(let i=0;i<sectors;i++){
      const r=Math.max(.0001,j/rings),a=i*tau/sectors,sy=Math.sin(a);
      points.push([.41*r*Math.cos(a)*(1-.16*r*sy),.86+.58*r*sy,.21*r*r-.12+.056*r*sy-side*.036]);
    }
    const layer=(rings+1)*sectors;
    for(let j=0;j<rings;j++)for(let i=0;i<sectors;i++){
      const n=j*sectors+i,k=j*sectors+(i+1)%sectors;
      faces.push(n,n+sectors,k+sectors,n,k+sectors,k);
      faces.push(layer+n,layer+k+sectors,layer+n+sectors,layer+n,layer+k,layer+k+sectors);
    }
    for(let i=0;i<sectors;i++){
      const n=rings*sectors+i,k=rings*sectors+(i+1)%sectors;
      faces.push(n,layer+n,k,k,layer+n,layer+k);
    }
    s.skin(0,0,0,points,faces,white,"brass");
    const grip=[], seam=[];
    const sections=[[1.37,.090,.144],[1.45,.064,.138],[1.59,.049,.106],[1.73,.053,.084],[1.97,.069,.059],[2.28,.084,.051],[2.52,.098,.062],[2.61,.073,.068],[2.65,.006,.071]];
    for(const [y,w,z] of sections)for(let i=0;i<12;i++){
      const a=i*tau/12;grip.push([w*Math.cos(a),y,z+.030*Math.sin(a)]);
    }
    for(let j=0;j<sections.length-1;j++)for(let i=0;i<12;i++){
      const n=j*12+i,k=j*12+(i+1)%12;
      seam.push(n,n+12,k,k,n+12,k+12);
    }
    s.skin(0,0,0,grip,seam,0x795345);
    for(const y of [1.54,2.49])s.ball(0,y,y<2?.15:.099,.027,.027,.008,brass);
    s.turned(0,0,-.075,[[0,0],[.24,0],[.25,.04],[.16,.08],[.052,.10],[.04,.30],[0,.32]],iron);
  }
  for (let i = 0; i < 12; i++) {
    let a = (i * tau) / 12 + t * tau,
      p = a + q.b * tau,
      R = 0.93 + k * 0.78;
    const v = s.plaque(
      Math.cos(a) * R,
      0.68 + 0.39 * Math.sin(p * 3),
      Math.sin(a) * R,
      [
        [0, -0.22],
        [-0.13, 0],
        [-0.09, 0.22],
        [0, 0.3],
        [0.13, 0.13],
        [0.12, -0.1],
      ],
      0.025,
      i % 3 === Math.round(q.c * 2) ? white : red,
    );
    v.rotation.y = -a + Math.PI / 2;
  }
  return (
    "12 enamel petals · " + (q.mode ? "spoon curvature" : "vessel curvature")
  );
}
export function map(s, t, k) {
  const q = s.controls,
    n = 10,
    w = 0.36,
    coords = [[-1.65, 0.5]],
    landmarks = [];
  for (let i = 0; i < n; i++) {
    let b =
      (i % 2 ? 1 : -1) *
      (t * k * 1.44 + (i === Math.round(q.b * 9) ? (q.c - 0.5) * 0.9 : 0));
    let [x, y] = coords[i];
    coords.push([x + w * Math.cos(b), y + w * Math.sin(b)]);
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = coords[i],
      [X, Y] = coords[i + 1],
      v = [
        [x, y, -0.8],
        [X, Y, -0.8],
        [X, Y, 0.8],
        [x, y, 0.8],
      ];
    s.skin(0, 0, 0, v, [0, 1, 2, 0, 2, 3], i % 2 ? 0xcdc49d : 0xb6ba91);
    for (let j = 0; j < 3; j++) {
      let z = (j - 1) * 0.43 + 0.09 * Math.sin(i * 0.76);
      path(
        s,
        [
          [x, y + 0.012, z],
          [X, Y + 0.012, (j - 1) * 0.43 + 0.09 * Math.sin((i + 1) * 0.76)],
        ],
        j === 0 ? 0.022 : 0.011,
        j === 0 ? blue : white,
      );
    }
    if ([0, 4, 9].includes(i)) {
      let m = [(x + X) / 2, (y + Y) / 2 + 0.04, 0];
      landmarks.push(m);
      s.ball(...m, 0.07, 0.09, 0.07, red);
    }
  }
  if (q.mode) path(s, landmarks, 0.015, red);
  return (
    "Landmark separation " +
    Math.hypot(...landmarks[0].map((v, i) => v - landmarks[2][i])).toFixed(2)
  );
}
export function plates(s, t, k) {
  const q = s.controls,
    spacing = 0.1 + q.c * 0.22,
    N = 20,
    scale = 0.108;
  let revealed = 0;
  const mask = (i, j) => {
    const x = (i - 9.5) / 8,
      y = (j - 9.5) / 9;
    return (
      x * x + y * y < 0.89 &&
      !(Math.abs(y - 0.2) < 0.12 && Math.abs(Math.abs(x) - 0.33) < 0.22) &&
      !(
        y < -0.3 &&
        Math.abs(y + 0.45 + 0.22 * x * x) < 0.08 &&
        Math.abs(x) < 0.45
      )
    );
  };
  const holesAt = (i, j, layer) =>
    mask(i, j) || (i * 17 + j * 13 + i * j) % 3 !== layer;
  let offsets = [0, Math.round((k - 0.5) * 8), Math.round((q.b - 0.5) * 8)];
  for (let z = 0; z < 3; z++) {
    const holes = [];
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++)
        if (holesAt(i, j, z))
          holes.push([(i - 9.5) * scale, (j - 9.5) * scale, 0.042]);
    const plateX=offsets[z]*scale;
    if(s.maskPlate) s.maskPlate(plateX,1.36,z*spacing,2.34,2.32,.028,z===1?iron:brass,holes,z);
    else s.plaque(
      offsets[z] * scale,
      1.36,
      z * spacing,
      [
        [-1.17, -1.16],
        [1.17, -1.16],
        [1.17, 1.16],
        [-1.17, 1.16],
      ],
      0.028,
      z === 1 ? iron : brass,
      "brass",
      holes,
    );
  }
  for(const sign of [-1,1]){
    s.box(0,.12,spacing+sign*.47,3.0,.15,.105,iron);
    s.rod([sign*1.30,.17,-.4],[sign*1.30,.17,.92],.045,brass);
    s.box(sign*1.30,.12,.27,.13,.21,1.37,wood);
  }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      if (
        offsets.every(
          (off, z) => i - off >= 0 && i - off < N && holesAt(i - off, j, z),
        )
      )
        revealed++;
    }
  s.box(0, 1.36, -0.09, 2.26, 2.26, 0.02, white);
  s.root.rotation.y = q.mode ? 0 : 0.22 * Math.sin(t * tau);
  return (
    "Transmitted pixels " +
    revealed +
    " / 400 · plate shifts " +
    offsets.slice(1).join(", ")
  );
}
export function glass(s, t, k) {
  const q = s.controls,
    az = (t - 0.5) * 2.2,
    alt = 0.62 + 0.45 * k,
    offset = (q.b - 0.5) * 0.75;
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 7; i++) {
      let x = (i - 3) * 0.39,
        y = 1.15 + j * 0.36;
      const col = [red, brass, blue, green][
        (i * 3 + j + Math.round(q.c * 3)) % 4
      ];
      s.plaque(
        x,
        y,
        0,
        [
          [-0.18, 0],
          [0, 0.165],
          [0.18, 0],
          [0, -0.165],
        ],
        0.048,
        col,
        "glass",
      );
      const X = x + (y * Math.sin(az)) / alt + offset,
        Z = (y * 0.48) / alt;
      s.plaque(
        X,
        0.05,
        Z,
        [
          [-0.18, 0],
          [0, 0.17],
          [0.18, 0],
          [0, -0.17],
        ],
        0.012,
        col,
      ).rotation.x = -Math.PI / 2;
      if (q.mode) s.ring(x, 0.052, (y * 0.48) / 0.85, 0.12, 0.012, brass, true);
    }
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i - 3) * 0.39,
        y = 1.15 + j * 0.36;
      path(
        s,
        [
          [x - 0.18, y, 0],
          [x, y + 0.165, 0],
          [x + 0.18, y, 0],
          [x, y - 0.165, 0],
          [x - 0.18, y, 0],
        ],
        0.017,
        iron,
      );
    }
  for (let d of [-1, 1]) s.box(d * 1.48, 1.7, 0, 0.1, 1.68, 0.16, wood);
  s.box(0, 2.55, 0, 3.0, 0.12, 0.16, wood);
  return (
    "Solar time " +
    (8 + t * 8).toFixed(1) +
    " h · mean horizontal miss " +
    Math.abs((1.66 * Math.sin(az)) / alt + offset).toFixed(2)
  );
}
