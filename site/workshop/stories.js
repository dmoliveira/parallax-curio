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
} from "./common.js";
function person(s, x, y, z, size, color, heading = 0) {
  const h = size;
  for (const d of [-1, 1])
    s.rod(
      [x + d * 0.09 * h, y, z],
      [x + d * 0.065 * h, y + 0.36 * h, z],
      0.047 * h,
      iron,
    );
  s.turned(
    x,
    y + 0.31 * h,
    z,
    [
      [0.14 * h, 0],
      [0.13 * h, 0.1 * h],
      [0.17 * h, 0.32 * h],
      [0.1 * h, 0.39 * h],
    ],
    color,
  );
  const right=[Math.cos(heading),-Math.sin(heading)],front=[Math.sin(heading),Math.cos(heading)];
  const point=(side,up,forward)=>[x+h*(side*right[0]+forward*front[0]),y+h*up,z+h*(side*right[1]+forward*front[1])];
  for(const side of [-1,1]){
    const shoulder=point(side*.122,.625,0),elbow=point(side*.192,.486,-side*.035),hand=point(side*.18,.392,.055);
    s.rod(shoulder,elbow,.046*h,color);s.rod(elbow,hand,.039*h,color);
    s.ball(...hand,.041*h,.048*h,.043*h,0xc6a080);
    const boot=s.ball(...point(side*.09,.029,.043),.059*h,.044*h,.103*h,iron);
    boot.rotation.y=heading;
  }
  s.ring(x,y+.64*h,z,.104*h,.022*h,white,true);
  s.ball(...point(0,.82,.108),.027*h,.031*h,.028*h,0xc6a080);
  s.ball(x, y + 0.82 * h, z, 0.105 * h, 0.129 * h, 0.11 * h, 0xc6a080);
  s.ball(
    x + 0.032 * h * Math.sin(heading),
    y + 0.91 * h,
    z,
    0.13 * h,
    0.047 * h,
    0.14 * h,
    wood,
  );
}
function bench(s, x, y, z) {
  for (let i = 0; i < 4; i++)
    s.box(x, y + 0.28, z + (i - 1.5) * 0.089, 0.83, 0.063, 0.076, wood);
  for (let d of [-1, 1])
    s.box(x + d * 0.32, y + 0.13, z, 0.065, 0.26, 0.24, iron);
  s.box(x, y + 0.49, z - 0.16, 0.83, 0.18, 0.045, wood);
}
export function steps(s, t, k) {
  const q = s.controls,
    ob = (q.b - 0.5) * 1.85,
    meeting = 0.25 + 0.5 * k;
  bench(s, ob, 0.08, -0.1);
  const P = (d, u) => {
    let f = clamp(u + (d === 1 ? (q.c - 0.5) * 0.36 : 0));
    let x = d * (1.8 - 3.6 * f),
      z =
        0.36 +
        0.22 * d * Math.sin((f - meeting) * Math.PI) +
        0.22 * Math.exp(-((x - ob) ** 2) / 0.24);
    return [x, z];
  };
  for (let d of [-1, 1]) {
    for (let j = 0; j <= 34 * t; j++) {
      let u = j / 34,
        [x, z] = P(d, u),
        age = t - u;
      let m = s.ball(
        x,
        0.047,
        z + (j % 2 ? 0.035 : -0.035),
        0.065 * (1 - age * 0.65),
        0.018,
        0.105 * (1 - age * 0.65),
        d > 0 ? wood : iron,
      );
      m.rotation.y = d * 0.6;
    }
    let [x, z] = P(d, t);
    person(s, x, 0.06, z, 0.84, d > 0 ? blue : red,d>0?-Math.PI/2:Math.PI/2);
  }
  const [a, b] = [-1, 1].map((d) => P(d, meeting)),
    ok = Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.37,
    carrier = ok && t > meeting ? 1 : -1,
    [x, z] = P(carrier, t);
  s.box(x + 0.15, 0.42, z, 0.23, 0.19, 0.13, wood);
  s.ring(x + 0.15, 0.54, z, 0.044, 0.011, brass);
  if (q.mode) s.view([0, 5.3, 1.8], [0, 0, 0]);
  return (
    "At exchange · separation " +
    Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2) +
    " · " +
    (ok ? "suitcase changes hands" : "missed meeting")
  );
}
export function magician(s, t, k) {
  const q = s.controls,
    swap = 0.28 + 0.44 * q.c,
    screenX = (t - k) * 4,
    cam = [(t - 0.5) * 2.9 + (q.b - 0.5) * 1.2, 1.22, 3.4],
    rabbit = [0.21, 1.06, 0],
    cross = cam[0] + ((rabbit[0] - cam[0]) * (cam[2] - 0.61)) / cam[2],
    hidden = Math.abs(cross - screenX) < 0.47;
  disc(s, 0, 0.25, 0, 1.38, 0.22, wood);
  s.turned(
    0.21,
    0.46,
    0,
    [
      [0.41, 0],
      [0.42, 0.05],
      [0.26, 0.08],
      [0.26, 0.4],
      [0.29, 0.43],
    ],
    iron,
    "silk",
  );
  s.ring(.21,.81,0,.27,.027,red,true);
  if (t >= swap) {
    s.ball(.21,.96,0,.166,.21,.136,white);
    s.ball(.21,1.14,.045,.137,.137,.126,white);
    for(const side of [-1,1]){
      s.ball(.21+side*.061,1.34,.038,.043,.153,.039,white).rotation.z=-side*.14;
      s.ball(.21+side*.066,1.35,.071,.019,.108,.012,0xd5a295).rotation.z=-side*.14;
      s.ball(.21+side*.075,1.157,.145,.022,.024,.017,iron);
      s.ball(.21+side*.113,.93,.123,.055,.043,.067,white);
    }
    s.ball(.21,1.11,.17,.026,.019,.016,0xb87e71);
  }
  s.plaque(
    screenX,
    1,
    0.6,
    [
      [-0.48, -0.57],
      [0.48, -0.57],
      [0.48, 0.51],
      [0.28, 0.65],
      [-0.28, 0.65],
      [-0.48, 0.51],
    ],
    0.05,
    red,
  );
  if (q.mode) s.view(cam, rabbit);
  else s.rod(cam, rabbit, 0.012, brass);
  const covered = [-0.035, 0, 0.035].every((dt) => {
    const u = swap + dt,
      eyeX = (u - 0.5) * 2.9 + (q.b - 0.5) * 1.2,
      rayX = eyeX + ((rabbit[0] - eyeX) * (3.4 - 0.61)) / 3.4;
    return Math.abs(rayX - (u - k) * 4) + 0.17 < 0.48;
  });
  return (
    "Swap " +
    (covered ? "concealed throughout" : "visible during change") +
    " · sightline " +
    (hidden ? "occluded" : "open")
  );
}
export function elevator(s, t, k) {
  const q = s.controls,
    H = 0.63 + k * 0.18,
    shaft = -0.48 + q.b * 0.23,
    n = Math.min(3, Math.floor(4 * t));
  for (let i = 0; i < 4; i++) {
    const y = 0.1 + i * H;
    s.box(-0.13, y, -0.05, 2.22, 0.12, 1.14, wood);
    if (!q.mode)
      s.box(
        -0.16,
        y + H / 2,
        -0.58,
        2.12,
        H,
        0.09,
        [wood, red, green, white][i],
      );
    for (let j = 0; j < 6; j++) {
      s.box(
        shaft + ((j % 2) - 0.5) * 0.19,
        y + 0.08 + (Math.floor(j / 2) * H) / 3,
        -0.28,
        0.18,
        H / 3 - 0.012,
        0.27,
        i === 3 ? iron : red,
      );
    }
    if (i === 0)
      s.plaque(
        shaft,
        y + 0.1,
        -0.07,
        [
          [-0.16, 0],
          [0.16, 0],
          [0.13, 0.2],
          [0, 0.29],
          [-0.13, 0.2],
        ],
        0.06,
        iron,
      );
    if (i === 3)
      for (let d of [-1, 1])
        path(
          s,
          [
            [shaft + d * 0.045, y, -0.07],
            [shaft + d * 0.045, y + H, -0.07],
          ],
          0.017,
          brass,
        );
  }
  for (let d of [-1, 1])
    s.rod([1.35, 0.06, d * 0.34], [1.35, 3.05, d * 0.34], 0.035, brass);
  let y = 0.17 + t * 3 * H;
  s.box(1.34, y, 0, 0.62, 0.11, 0.72, wood);
  s.box(1.34, y + 0.36, -0.32, 0.62, 0.65, 0.03, 0x8baba7);
  s.box(1.34, y + 0.69, 0, 0.67, 0.075, 0.75, brass);
  if (q.c > 0.7) s.view([2.5, y + 0.53, 2.1], [shaft, y + 0.34, 0]);
  return [
    "Hearth and flue",
    "Brick chimney",
    "Sealed service shaft",
    "Cable conduit",
  ][n];
}
export function market(s, t, k) {
  const q = s.controls,
    caseW = 2.6 + q.b * 0.72,
    H = 0.16 + 1.42 * t,
    awning = (0.23 + 0.62 * k) * t;
  s.box(0, 0.08, 0, caseW, 0.16, 1.05, wood);
  for (const d of [-1, 1]) {
    s.box(d * (caseW / 2 - 0.04), 0.22, 0, 0.08, 0.28, 1.05, red);
    s.box(0, 0.21, d * 0.49, caseW, 0.25, 0.065, red);
  }
  for (let d of [-1, 1]) {
    s.rod([d * 1.12, 0.18, 0], [d * 1.12, H + 0.2, 0], 0.039, brass);
    s.ring(d * 0.73, 0.26, 0.55, 0.045, 0.018, brass);
  }
  for (let i = 0; i < 10; i++) {
    let x = (i - 4.5) * 0.255;
    s.plaque(
      x,
      H + 0.18,
      -0.4,
      [
        [0, 0],
        [0.255, 0],
        [0.255, 0.03],
        [0, 0.03],
      ],
      0.27 + awning,
      i % 2 ? white : red,
    );
    s.ball(
      x + 0.128,
      H + 0.17,
      0.27 + awning - 0.4,
      0.128,
      0.055,
      0.034,
      i % 2 ? white : red,
    );
  }
  for (let i = 0; i < 6; i++) {
    let x = (i - 2.5) * (0.27 + t * 0.15),
      y = 0.17 + 0.54 * t,
      z = 0.05 + 0.18 * q.c;
    s.turned(
      x,
      y,
      z,
      [
        [0.06, 0],
        [0.1, 0.02],
        [0.13, 0.16],
        [0.115, 0.17],
        [0.063, 0.03],
      ],
      i % 2 ? blue : white,
      "silk",
      24,
    );
    s.ring(x + 0.13, y + 0.1, z, 0.045, 0.013, brass);
  }
  if (q.mode) s.box(0, 0.415, 0, caseW, 0.012, 1.01, green);
  return (
    "Case width " +
    caseW.toFixed(2) +
    " · overhead clearance " +
    (0.41 - H - 0.21).toFixed(2)
  );
}
export function train(s, t, k) {
  const q = s.controls,
    period = 4.6,
    phase = [1, 2, 4],
    speeds = [1, 1, 0.8 + 0.4 * k];
  for (let d = 0; d < 3; d++)
    for (let i = 0; i < 7; i++) {
      const x =
          (((i / 7) * period + t * phase[d] * period * speeds[d] + q.b * 0.28) %
            period) -
          period / 2,
        z = (d - 1) * 0.8;
      if (d === 0) {
        s.wedge(x, 0.47, z, 0.56, 0.94, green);
        s.wedge(x, 0.85, z, 0.16, 0.27, white);
      } else if (d === 1)
        building(s, x, 0, z, 0.47, 0.43 + (i % 3) * 0.12, i % 2 ? wood : red);
      else {
        s.box(x, 0.27, z, 0.095, 0.54, 0.095, wood);
        s.box(x + 0.23, 0.32, z, 0.53, 0.073, 0.064, wood);
      }
    }
  const seam = Math.abs(phase[2] * (speeds[2] - 1)) * period;
  if (q.mode) s.view([0, 0.89, 3.06], [0, 0.68, -0.3]);
  s.light.position.x = -2 + q.c * 4;
  return "Ten-second loop · foreground seam offset " + seam.toFixed(2);
}
export function handles(s, t, k) {
  const q = s.controls,
    type = Math.round(q.b * 2),
    bodyK = [0.21, 0.5, 0.79][type];
  s.lathe(-0.3, 0, bodyK, type === 1 ? red : blue, 0.79);
  const height = 0.91 + q.c * 0.86,
    lo = 0.42,
    rx = (h) => -0.3 + 0.79 * s.radius(h / (2.3 * 0.79), bodyK),
    R = 0.18 + k * 0.47,
    pts = [];
  for (let j = 0; j < 35; j++) {
    const u = j / 34,
      y = mix(lo, height, u);
    pts.push([rx(y) + R * Math.sin(u * Math.PI), y, 0]);
  }
  path(s, pts, 0.076, brass);
  for (let p of [pts[0], pts.at(-1)]) s.ball(...p, 0.11, 0.09, 0.1, wood);
  s.root.rotation.z = 0.73 * wave(t);
  if (q.mode)
    s.ball(
      rx((height + lo) / 2) + R / 2,
      (height + lo) / 2,
      0,
      R * 0.42,
      (height - lo) * 0.31,
      0.15,
      white,
    );
  return (
    "Grip opening " +
    Math.max(0, R - 0.15).toFixed(2) +
    " · upper attachment " +
    (height < 2 * .79 ? "below repair line" : "crosses repaired rim")
  );
}
export function street(s, t, k) {
  const q = s.controls,
    curb = 0.16 + 0.35 * k;
  for (let j = 0; j < 13; j++) {
    s.box((j - 6) * 0.31, curb / 2, -0.26, 0.3, curb, 0.62, white);
    s.box(
      (j - 6) * 0.31,
      0.055,
      0.51,
      0.3,
      0.09,
      0.77,
      j % 2 ? wood : 0xa8896c,
    );
  }
  for (let j = 0; j < 3; j++)
    building(
      s,
      (j - 1) * 1.13,
      curb,
      -0.73,
      0.82,
      0.82 + 0.24 * (j % 2),
      j % 2 ? wood : red,
    );
  const bridgeX = (q.b - 0.5) * 2.7;
  s.rod(
    [bridgeX, 0.12, 0.62],
    [bridgeX + 0.25, curb + 0.07, -0.02],
    0.095,
    iron,
  );
  const x = -1.75 + 3.5 * t,
    z = 0.58 - clamp((x - bridgeX) * 3.4) * 0.69,
    y = z > 0.1 ? 0.13 : curb + 0.1;
  person(s, -0.96 + 0.28 * t, curb, -0.22, 0.97, blue);
  s.ball(x, y, z, 0.083, 0.046, 0.057, iron);
  for (let d of [-1, 1])
    for (let j = -1; j <= 1; j++)
      s.rod(
        [x + j * 0.03, y, z],
        [x + j * 0.046, y - 0.04, z + d * 0.074],
        0.009,
        wood,
      );
  if (q.mode) s.view([x - 0.55, y + 0.14, z + 0.22], [x + 0.27, y + 0.045, z]);
  else if (q.c > 0.74) s.view([-0.5, 1.8, 1.8], [0, 0.5, -0.5]);
  return (
    "Curb in beetle body heights " +
    (curb / 0.082).toFixed(1) +
    " · " +
    (z > 0.1 ? "roadway" : "upper pavement")
  );
}
export function apartment(s, t, k) {
  const q = s.controls,
    swaps = [0.2, 0.51, 0.79],
    positions = swaps.map((u, i) => {
      const phase = u + ([k, q.b, q.c][i] - 0.5) * 0.27;
      return (t - phase) * 15;
    });
  s.box(0, 0.06, 0, 3.6, 0.12, 1.9, wood);
  s.box(0, 1.08, -0.81, 3.56, 2.02, 0.1, green);
  s.box(-1.12, 1.14, -0.73, 0.72, 0.65, 0.08, white);
  s.box(-1.12, 1.14, -0.67, 0.56, 0.53, 0.05, blue);
  s.box(0.09, 0.67, 0, 1.28, 0.09, 0.72, wood);
  for (const x of [-0.45, 0.58])
    for (const z of [-0.26, 0.26])
      s.rod([x, 0.08, z], [x, 0.64, z], 0.045, wood);
  if (t >= swaps[0]) s.box(0.09, 0.74, 0, 1.32, 0.05, 0.76, white);
  if (t >= swaps[1]) {
    disc(s, 0.08, 0.78, 0, 0.28, 0.23, red);
    for (let j = 0; j < 5; j++) {
      let a = (j * tau) / 5;
      s.rod(
        [0.08 + 0.17 * Math.cos(a), 1, 0.15 * Math.sin(a)],
        [0.08 + 0.17 * Math.cos(a), 1.16, 0.15 * Math.sin(a)],
        0.016,
        brass,
      );
    }
  }
  if (t >= swaps[2])
    for (let j = 0; j < 7; j++) {
      let x = (j - 3) * 0.38;
      s.ball(
        x,
        1.76 + 0.16 * Math.sin(j),
        -0.48,
        0.12,
        0.16,
        0.11,
        j % 2 ? red : brass,
      );
      s.rod([x, 1.62, -0.48], [x - 0.05, 1.3, -0.46], 0.009, white);
    }
  positions.forEach((x) => {
    if (Math.abs(x) < 2.5) s.box(x, 1.1, 0.75, 1.73, 2.25, 0.09, red);
  });
  if (q.mode) s.view([0, 1.15, 4.8], [0, 1.1, 0]);
  let hidden = [k, q.b, q.c].filter(
    (v) => Math.abs(v - 0.5) * 0.27 * 15 < 0.72,
  ).length;
  return hidden + " of 3 set changes covered at their cue";
}
export function bridge(s, t, k) {
  const q = s.controls,
    L = 1.48 + 0.56 * k,
    b = t * 1.26,
    A = [-1.18, 0.61, 0],
    B = [A[0] + L * Math.cos(b), A[1] + L * Math.sin(b), 0],
    pivot = [1.08, 1.02, -0.13],
    link = 0.62 + 0.54 * q.b;
  function pencil(angle) {
    const x = A[0] + L * Math.cos(angle),
      y = A[1] + L * Math.sin(angle),
      a = Math.atan2(y - pivot[1], x - pivot[0]);
    return [pivot[0] + link * Math.cos(a), pivot[1] + link * Math.sin(a), 0.13];
  }
  const deck = s.box(
    (A[0] + B[0]) / 2,
    (A[1] + B[1]) / 2,
    0,
    L,
    0.105,
    0.62,
    wood,
  );
  deck.rotation.z = b;
  // The target on the drawing board is the same curved railing carried by the deck.
  const rail=u=>.13+(.18+.20*q.c)*Math.sin(Math.PI*u);
  for(const z of [-.3,.3]){const pts=[];for(let j=0;j<=20;j++){const u=j/20,h=rail(u),x=A[0]+L*u*Math.cos(b)-h*Math.sin(b),y=A[1]+L*u*Math.sin(b)+h*Math.cos(b);pts.push([x,y,z]);if(j%4===0)path(s,[[A[0]+L*u*Math.cos(b),A[1]+L*u*Math.sin(b),z],[x,y,z]],.021,brass)}path(s,pts,.028,brass)}
  for (let d of [-1, 1]) s.box(d * 1.5, 0.31, 0, 0.68, 0.6, 0.93, white);
  for(const z of [-.36,.36]){
    s.ring(A[0],A[1],z,.15,.034,iron,false);
    s.ball(A[0],A[1],z,.073,.073,.038,brass);
  }
  for(let j=1;j<13;j++){
    const u=j/13;
    s.rod([A[0]+L*u*Math.cos(b)-.057*Math.sin(b),A[1]+L*u*Math.sin(b)+.057*Math.cos(b),-.29],
          [A[0]+L*u*Math.cos(b)-.057*Math.sin(b),A[1]+L*u*Math.sin(b)+.057*Math.cos(b),.29],.009,0x674839);
  }
  const end = pencil(b);
  path(s, [B, pivot, end], 0.028, brass);
  s.ball(...end, 0.046, 0.046, 0.046, iron);
  const trace = Array.from({ length: 46 }, (_, i) => pencil((b * i) / 45));
  path(s, trace, 0.018, blue);
  let err = 0;
  for (let i = 0; i < 46; i++) {
    const u=t*i/45,first=pencil(0),last=pencil(1.26),goal=[mix(first[0],last[0],u),mix(first[1],last[1],u)+(rail(u)-rail(0))*.55,.13];
    err += Math.hypot(trace[i][0] - goal[0], trace[i][1] - goal[1]);
    if (q.mode) s.ball(...goal, 0.024, 0.024, 0.018, red);
  }
  return (
    "Trace mean offset " + (err / 46).toFixed(2) + " · span " + L.toFixed(2)
  );
}
export function noon(s, t, k) {
  const q = s.controls,
    guess = [(k - 0.5) * 2.5, (q.b - 0.5) * 1.6],
    T = q.anchor ? [(q.anchor.k - 0.5) * 2.5, (q.anchor.b - 0.5) * 1.6] : guess,
    speed = 1.3 + 0.8 * q.c,
    elapsed = t * 3,
    rad = elapsed * speed;
  let heard = 0;
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      let x = (i - 1.5) * 0.88,
        z = (j - 1) * 0.69,
        y = j * 0.13;
      building(s, x, y, z, 0.44, 0.42 + (i % 2) * 0.08);
      const px = x + 0.32,
        pz = z + 0.18,
        d = Math.hypot(px - T[0], pz - T[1]),
        yes = d <= rad;
      heard += Number(yes);
      person(s, px, y, pz, 0.48, yes ? brass : blue);
      let a = yes ? Math.atan2(T[1] - pz, T[0] - px) : Math.PI / 2;
      s.rod(
        [px, y + 0.39, pz],
        [px + 0.09 * Math.cos(a), y + 0.39, pz + 0.09 * Math.sin(a)],
        0.018,
        wood,
      );
    }
  if (!q.mode) {
    building(s, T[0], 0, T[1], 0.49, 1.38);
    s.ring(T[0], 1.13, T[1] + 0.23, 0.09, 0.019, brass);
    s.ring(T[0], 0.09, T[1], Math.max(0.03, rad), 0.012, brass, true);
  }
  if (q.mode) {
    s.ring(guess[0], 0.19, guess[1], 0.14, 0.025, red, true);
    return (
      "Witnesses turned " + heard + " / 12 · estimated source marked in red"
    );
  }
  const miss = q.anchor
    ? Math.hypot(
        guess[0] - (q.anchor.k - 0.5) * 2.5,
        guess[1] - (q.anchor.b - 0.5) * 1.6,
      )
    : null;
  return (
    "Witnesses turned " +
    heard +
    " / 12" +
    (miss === null
      ? " · elapsed " + elapsed.toFixed(2) + " s"
      : " · last guess error " + miss.toFixed(2))
  );
}
