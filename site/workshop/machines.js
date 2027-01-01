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
  gear,
  disc,
  boat,
  wave,
} from "./common.js";
export function type(s, t, k) {
  const q = s.controls;
  const strokes = [
    [-1.15, 0.45, -1.15, 1.4],
    [-1.15, 0.92, -0.58, 0.92],
    [-0.58, 0.45, -0.58, 1.4],
    [-0.24, 0.45, -0.24, 1.4],
    [-0.24, 1.4, 0.3, 1.4],
    [-0.24, 0.92, 0.22, 0.92],
    [-0.24, 0.45, 0.3, 0.45],
    [0.54, 1.4, 0.84, 0.96],
    [1.18, 1.4, 0.84, 0.96],
    [0.84, 0.96, 0.84, 0.45],
  ];
  const sx = (t - 0.5) * 3,
    sz = 0.7;
  let sum = 0;
  s.light.position.set(-sx * 3, 3, -sz * 3);
  for (let i = 0; i < strokes.length; i++) {
    let g = i < 3 ? 0 : i < 7 ? 1 : 2,
      offset = [k, q.b, q.c][g] - 0.5,
      h = 0.42 + (i % 3) * 0.15;
    let [x, z, X, Z] = strokes[i];
    let wire = [
      [x + offset, h, z - 0.9 - sz * h],
      [X + offset, h, Z - 0.9 - sz * h],
    ];
    path(s, wire, 0.027, brass);
    const shadow = wire.map(([x, y, z]) => [x + sx * y, 0.035, z + sz * y]);
    path(s, shadow, 0.029, iron);
    sum += Math.abs(offset + sx * h);
    if (q.mode)
      path(
        s,
        [
          [x, 0.04, z - 0.9],
          [X, 0.04, Z - 0.9],
        ],
        0.011,
        green,
      );
  }
  return (
    "Shadow alignment error " +
    ((sum / strokes.length) * 100).toFixed(1) +
    " cm · " +
    new Date(Date.UTC(2000, 0, 1, 14, 15 + Math.round(t * 240)))
      .toISOString()
      .slice(11, 16)
  );
}
export function gears(s, t, k) {
  const q = s.controls,
    e = 0.03 + 0.55 * k,
    D = 1.75,
    input = t * tau,
    offset = q.b * tau;
  // Conjugate pitch curves for fixed shaft spacing. Output angular speed is r1/r2.
  const ratio = (a) => (1 - e * e) / (1 + e * e - 2 * e * Math.cos(a)),
    out = (a) =>
      2 * Math.atan2((1 + e) * Math.sin(a / 2), (1 - e) * Math.cos(a / 2));
  s.box(0,.105,-.31,3.42,.21,.89,wood);
  for(const side of [-1,1]){
    const x=side*D/2;
    s.plaque(x,.19,-.61,[[-.26,0],[.26,0],[.17,.94],[.12,1.13],[-.12,1.13],[-.17,.94]],.16,0x3d5654);
    s.rod([x,1.20,-.65],[x,1.20,.13],.085,iron);
    s.ring(x,1.2,-.44,.13,.036,brass,false);
    for(const dx of [-.21,.21])s.ball(x+dx,.216,-.41,.042,.018,.042,brass);
  }
  const crankEnd=[-D/2+.42*Math.cos(input),1.20-.42*Math.sin(input),.24];
  s.rod([-D/2,1.2,.24],crankEnd,.034,iron);
  s.rod(crankEnd,[crankEnd[0],crankEnd[1],.43],.045,wood);
  for (const side of [-1, 1]) {
    let points = [];
    for (let i = 0; i < 144; i++) {
      let a = (i * tau) / 144,
        v = ratio(a),
        r = ((side < 0 ? v : 1) * D) / (1 + v),
        ph = side < 0 ? a : Math.PI - out(a),
        tooth = i % 6 === 2 || i % 6 === 3 ? 1.035 : 0.99;
      points.push([r * tooth * Math.cos(ph), r * tooth * Math.sin(ph)]);
    }
    s.plaque(
      (side * D) / 2,
      1.2,
      -0.12,
      points,
      0.19,
      side < 0 ? brass : blue,
      "brass",
      Array.from({ length: 5 }, (_, j) => {
        const a = (j * tau) / 5;
        return [0.31 * Math.cos(a), 0.31 * Math.sin(a), 0.096];
      }),
    ).rotation.z = side < 0 ? -input : out(input);
    s.ball((side * D) / 2, 1.2, 0.15, 0.12, 0.12, 0.07, iron);
  }
  const a = out(input) + offset,
    h = 0.24 + 0.17 * q.c;
  path(
    s,
    [
      [D / 2, 1.2, 0.23],
      [1.23, 1.71, 0.23],
      [1.55, 1.73 + h * Math.sin(a), 0.23],
    ],
    0.04,
    wood,
  );
  s.plaque(
    1.52,
    1.82 + h * Math.sin(a),
    0.16,
    [
      [-0.23, 0],
      [-0.09, 0.19],
      [0.13, 0.15],
      [0.37, 0.03],
      [0.12, 0.01],
      [0.02, -0.13],
    ],
    0.12,
    red,
  );
  s.ball(1.58,1.90+h*Math.sin(a),.294,.04,.04,.013,iron);
  if (q.mode)
    path(
      s,
      Array.from({ length: 51 }, (_, i) => [
        -1.75 + i * 0.07,
        0.12 + 0.15 * ratio((i * tau) / 50),
        0.45,
      ]),
      0.014,
      green,
    );
  return "Instantaneous speed ratio " + ratio(input).toFixed(2) + " : 1";
}
export function tram(s, t, k) {
  const q = s.controls,
    x = -2 + t * 4,
    open = 1 - clamp((t - q.b * 0.65) / 0.22),
    h = 0.9 + open * (0.3 + k * 0.72),
    arch = 1.34 + 0.4 * q.c;
  for (let d of [-1, 1]) {
    path(
      s,
      [
        [-2.3, 0.11, d * 0.34],
        [2.3, 0.11, d * 0.34],
      ],
      0.035,
      iron,
    );
    s.box(1.4, arch / 2, d * 0.7, 0.55, arch, 0.25, wood);
  }
  s.box(1.4, arch + 0.1, 0, 0.65, 0.2, 1.65, wood);
  for (let j = 0; j < 11; j++) {
    const a = ((j + 0.5) * Math.PI) / 11;
    let m = s.box(
      1.01,
      arch - 0.69 + 0.78 * Math.sin(a),
      0.78 * Math.cos(a),
      0.14,
      0.19,
      0.23,
      j % 2 ? white : 0xd1be9f,
    );
    m.rotation.x = -a;
  }
  for (let j = 0; j < 3; j++)
    s.box(x + (j - 1) * 0.29, 0.76, 0, 0.22, 0.1, 0.65, wood);
  s.ball(x + 0.515, 0.51, 0, 0.04, 0.09, 0.09, brass);
  s.box(x, 0.48, 0, 1.03, 0.46, 0.77, red);
  for (let d of [-1, 1]) {
    s.box(x, 0.66, d * 0.4, 0.98, 0.1, 0.055, brass);
    for (let f of [-1, 1]) {
      s.ring(x + f * 0.33, 0.23, d * 0.36, 0.12, 0.047, iron);
      s.rod(
        [x + f * 0.43, 0.66, d * 0.32],
        [x + f * 0.43, h, d * 0.32],
        0.023,
        brass,
      );
    }
  }
  s.plaque(
    x - 0.58,
    h,
    -0.47,
    [
      [0, 0],
      [0.12, 0.12],
      [1.04, 0.12],
      [1.16, 0],
    ],
    0.94,
    green,
  );
  if (q.mode) s.box(1.4, arch, 0, 0.95, 0.014, 1.5, red);
  const entry=(1.4-.325-.58+2)/4;
  const atEntry=.90+(1-clamp((entry-q.b*.65)/.22))*(.30+k*.72)+.12;
  const gap=arch-atEntry;
  return 'At tunnel entry · '+(gap<0?'first clip at '+(entry*100).toFixed(1)+'%':'clear')+' · minimum gap '+(100*gap).toFixed(1)+' cm';

}
export function sorter(s, t, k) {
  const q = s.controls;
  s.box(0, 0.41, 0, 4.3, 0.22, 1.3, wood);
  for (let j = -8; j <= 8; j++)
    s.rod([j * 0.24, 0.54, -0.59], [j * 0.24, 0.54, 0.59], 0.042, iron);
  const threshold = 0.1 + 0.5 * q.b,
    throwD = 0.18 + 0.62 * k;
  const camPhase = 7*t*tau + q.c*tau;
  gear(s, 0, 0.82, -0.72, 0.39, 14, camPhase, brass, q.c * 0.2);
  // The side lane catches the displaced cups beyond the original roller bed.
  s.box(1.04,.50,.83,2.22,.11,.61,wood);
  for (let i=0; i<10; i++) {
    const x=.04+.222*i;
    s.rod([x,.55,.58],[x,.55,1.11],.043,iron);
  }
  for (const x of [-1.72,1.72]) for (const z of [-.49,.49]) {
    s.box(x,.19,z,.12,.32,.12,green);
    s.box(x,.055,z,.24,.05,.20,iron);
  }
  for (const z of [-.65,.65])
    s.rod([-2.12,.52,z],[z<0?2.12:-.15,.52,z],.035,brass);
  s.rod([-.04,.60,1.16],[2.15,.60,1.16],.042,brass);
  const gateY=.6+threshold;
  const tip=[.4,gateY,.08+throwD*(.5+.5*Math.cos(camPhase))];
  const pin=[.22*Math.cos(camPhase),.82+.22*Math.sin(camPhase),-.59];
  s.box(0,.68,-.54,.16,.48,.13,green);
  s.rod([0,.82,-.78],[0,.82,-.42],.053,iron);
  s.rod(pin,[.16,gateY,mix(-.52,tip[2],.4)],.021,iron);
  s.ball(...pin,.05,.05,.04,brass);
  s.rod([0,.58,-.52],[0,1.26,-.52],.037,iron);
  s.ball(0,gateY,-.52,.081,.061,.081,brass);
  s.rod([0,gateY,-.52],tip,.044,brass);
  s.rod([tip[0],tip[1]-.02,tip[2]],[tip[0]+.28,tip[1]-.02,tip[2]],.045,green);
  let diverted = 0;
  for (let i = 0; i < 7; i++) {
    const u = (t + i / 7) % 1,
      x = -2 + 4 * u,
      h = i % 2 ? 0.2 : 0.48,
      contactPhase=(.46-i/7)*tau*7+q.c*tau,
      lift=(.5+.5*Math.cos(contactPhase))*throwD,
      z = h > threshold ? clamp((u - 0.46) / 0.25) * lift : 0;
    if (z > 0.2) diverted++;
    s.turned(
      x,
      0.61,
      z,
      [
        [0.03, 0],
        [0.12, 0],
        [0.15, 0.05],
        [i % 2 ? 0.27 : 0.17, h],
        [i % 2 ? 0.25 : 0.15, h + 0.015],
        [0.1, 0.04],
      ],
      i % 2 ? white : blue,
      "silk",
      24,
    );
    if (i % 2 === 0) s.ring(x + 0.17, 0.61 + h * 0.58, z, 0.085, 0.025, brass);
  }
  if (q.mode) s.box(0, 0.62 + threshold, 0, 1, 0.013, 0.96, green);
  return (
    "Gate height " +
    Math.round(threshold * 100) +
    " cm · " +
    diverted +
    " pieces in side lane"
  );
}
export function moon(s, t, k) {
  const q = s.controls,
    mass = 0.6 + 1.35 * q.b,
    r = 0.38 + 1.07 * k,
    torque = mass * r - 1.13,
    angle = clamp(torque, -0.8, 0.8) * wave(t) * 0.95,
    moonY = 1.81 - 1.35 * Math.sin(angle),
    target = 1.35 + q.c * 0.82;
  disc(s, 0, 0, 0, 0.42, 0.12, wood);
  s.turned(
    0,
    0.1,
    0,
    [
      [0.22, 0],
      [0.24, 0.06],
      [0.14, 0.13],
      [0.09, 0.34],
      [0.062, 1.63],
      [0.14, 1.76],
      [0.11, 1.86],
    ],
    brass,
    "brass",
  );
  const P = (d) => [d * Math.cos(angle), 1.99 + d * Math.sin(angle), 0];
  path(s, [P(-1.35), P(1.57)], 0.052, brass);
  path(s, [P(-1.35), [-1.35 * Math.cos(angle), moonY, 0]], 0.016, iron);
  s.ball(-1.35 * Math.cos(angle), moonY, 0, 0.29, 0.29, 0.29, white);
  const w = P(r);
  s.turned(
    w[0],
    w[1] - 0.23,
    0,
    [
      [0.15, 0],
      [0.17, 0.04],
      [0.15, 0.18 + mass * 0.05],
      [0.1, 0.25],
    ],
    wood,
    "brass",
  );
  s.ball(-1.35, target, -0.55, 0.34, 0.34, 0.08, brass);
  if (q.mode) s.view([0, 1.75, 6], [0, 1.75, 0]);
  return (
    "Eclipse vertical offset " +
    ((moonY - target) * 100).toFixed(1) +
    " cm · torque " +
    torque.toFixed(2)
  );
}
function racePath(u, d, k, b) {
  return [
    u * 4 - 2,
    1.65 - u * 1.3 + (d < 0 ? b : k) * 0.21 * Math.sin(u * Math.PI * 2),
    d * (0.53 + 0.65 * (d < 0 ? b : k) * Math.sin(Math.PI * u)),
  ];
}
export function race(s, t, k) {
  const q = s.controls,
    times = [];
  for (const d of [-1, 1]) {
    const pts = Array.from({ length: 65 }, (_, i) =>
        racePath(i / 64, d, k, q.b),
      ),
      clock = [0];
    for (let i = 1; i < pts.length; i++) {
      const length = Math.hypot(...pts[i].map((v, j) => v - pts[i - 1][j]));
      clock.push(
        clock.at(-1) +
          length /
            Math.sqrt(
              0.1 + 2 * (5 + q.c * 6) * Math.max(0, pts[0][1] - pts[i][1]),
            ),
      );
    }
    for (let side of [-1, 1])
      path(
        s,
        pts.map(([x, y, z]) => [x, y, z + side * 0.092]),
        0.026,
        brass,
      );
    for (let j = 0; j < 65; j += 8)
      s.rod([pts[j][0], 0.03, pts[j][2]], [...pts[j]], 0.033, wood);
    for(let j=0;j<65;j+=8){
      const [x,y,z]=pts[j];
      s.box(x,y-.042,z,.064,.058,.28,iron);
      s.box(x,.032,z,.12,.064,.19,wood);
    }
    const [fx,fy,fz]=pts.at(-1);
    s.rod([fx,fy-.02,fz-.23],[fx,fy+.52,fz-.23],.022,iron);
    for(let band=0;band<4;band++)s.box(fx-.095+band*.046,fy+.46,fz-.23,.046,.094,.016,band%2?iron:white);
    const elapsed = t * 4,
      j = clock.findIndex((v) => v >= elapsed);
    const pos =
      j <= 0
        ? pts[j === 0 ? 0 : 64]
        : pts[j - 1].map((v, n) =>
            mix(
              v,
              pts[j][n],
              (elapsed - clock[j - 1]) / (clock[j] - clock[j - 1]),
            ),
          );
    s.ball(pos[0], pos[1] + 0.12, pos[2], 0.14, 0.14, 0.14, d < 0 ? red : blue);
    times.push(clock.at(-1));
  }
  if (q.mode) s.view([2.05, 1.05, 5], [1.95, 0.55, 0]);
  return (
    "Finish gap " + (Math.abs(times[1] - times[0]) * 1000).toFixed(1) + " ms"
  );
}
export function chair(s, t, k) {
  const q = s.controls,
    L = 0.85 + 0.48 * k,
    ang = 0.06 + t * (0.78 + 0.22 * q.b),
    half = L * Math.sin(ang),
    top = 0.14 + 2 * L * Math.cos(ang),
    slot = 0.43 + 0.73 * q.c;
  for (let z of [-0.41, 0.41])
    for (let d of [-1, 1]) {
      const x = half * d;
      s.rod([x, 0.14, z], [-x, top, z], 0.065, wood);
      s.ball(x, 0.13, z, 0.1, 0.065, 0.1, iron);
      s.ball(0, (top + 0.14) / 2, z, 0.085, 0.085, 0.075, brass);
    }
  for (let j = 0; j < 7; j++)
    s.box(
      mix(-half, half, j / 6),
      top,
      0,
      Math.max(0.025, (2 * half) / 7),
      0.08,
      0.94,
      j % 2 ? green : 0x91a588,
    );
  if (q.mode)
    for (const d of [-1, 1])
      s.box((d * slot) / 2, 1, -0.68, 0.04, 2, 0.09, red);
  if(q.mode)for(let i=0;i<9;i++){const a=.06+i/8*t*(.78+.22*q.b);path(s,[[-L*Math.sin(a),.14,-.51],[L*Math.sin(a),.14+2*L*Math.cos(a),-.51]],.009,brass)}
  return (
    "Width " +
    (2 * half + 0.13).toFixed(2) +
    " · slot " +
    slot.toFixed(2) +
    " · " +
    (2 * half + 0.13 < slot ? "fits" : "too wide")
  );
}
export function knit(s, t, k) {
  const q = s.controls,
    drop = Math.round(k * 11),
    start = 2 + Math.round(q.b * 4),
    rows = Math.floor(t * 13),
    motif = Math.round(q.c * 4);
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i < 12; i++) {
      const gap = i === drop && j >= start && q.mode;
      const x = (i - 5.5) * 0.205,
        y = 0.25 + j * 0.15;
      if (gap) {
        path(
          s,
          [
            [x - 0.1, y, 0],
            [x + 0.1, y, 0.02],
          ],
          0.017,
          red,
        );
        continue;
      }
      const pts = Array.from({ length: 14 }, (_, n) => {
        const u = n / 13;
        return [
          x + 0.09 * Math.sin(u * tau) * (1 - 0.37 * Math.cos(u * tau)),
          y + 0.12 * (1 - Math.cos(u * tau)),
          0.045 * Math.sin(u * tau * 1.5),
        ];
      });
      path(s, pts, 0.022, (i + j + motif) % 6 < 3 ? blue : white);
    }
  s.rod(
    [-1.47, 0.44 + rows * 0.15, 0],
    [1.49, 0.44 + rows * 0.15, 0],
    0.033,
    brass,
  );
  gear(s, -1.67, 1.02, 0, 0.34, 16, t * tau, wood);
  return (
    "Course " +
    (rows + 1) +
    " · " +
    (q.mode ? Math.max(0, rows - start + 1) : 0) +
    " laddered stitches"
  );
}
export function ferry(s, t, k) {
  const q = s.controls,
    x = -1.68 + t * 2.98,
    slack = 0.3 + 2.55 * k,
    travel = t * 2.98,
    taut = travel > slack,
    gate = s.travel(travel, slack, 0.6 + 0.55 * q.b),
    clear = x > 0.46 + 0.45 * q.c;
  boat(s, x, 0.42, 0.63, 0.69);
  s.box(1.35, 0.22, 0, 1.55, 0.28, 1.2, wood);
  for(let j=0;j<12;j++)s.box(.65+j*.126,.375,0,.116,.034,1.18,j%3===0?0x795345:wood);
  for(const bx of [.72,1.96])for(const bz of [-.48,.48]){
    s.rod([bx,.035,bz],[bx,.49,bz],.072,wood);
    s.ring(bx,.45,bz,.077,.014,iron,true);
  }
  for (let d of [-1, 1]) {
    s.rod([1.5, 0.25, d * 0.45], [1.5, 1.8, d * 0.45], 0.055, wood);
    s.ring(1.5, 1.71, d * 0.45, 0.135, 0.035, brass);
  }
  path(
    s,
    [
      [x, 0.5, 0.75],
      [
        (x + 1.5) / 2,
        Math.max(0.18, 0.82 - (taut ? 0 : slack - travel) * 0.52),
        0.48,
      ],
      [1.5, 1.71, 0.45],
      [1.63, 1.43, 0.4],
    ],
    0.021,
    iron,
  );
  s.turned(
    1.65,
    1.3,
    0.4,
    [
      [0.2, 0],
      [0.21, 0.03],
      [0.13, 0.16],
      [0.05, 0.23],
    ],
    brass,
    "brass",
  ).rotation.z = taut ? 0.23 * Math.sin(gate * 19) : 0;
  s.box(0.88, 0.52 + 0.36 * gate, 0.3, 0.74, 0.09, 0.13, red).rotation.z =
    gate * 1.32;
  if (q.mode) s.box(0.46 + 0.45 * q.c, 0.12, 0, 0.035, 0.06, 1.6, green);
  return (
    (taut ? "Bell engaged" : "Cable slack") +
    " · " +
    (clear ? "ferry clear" : "ferry alongside")+" · bell onset "+((slack-1.68-(.46+.45*q.c))*100).toFixed(0)+" cm past marker"
  );
}
export function handoff(s, t, k) {
  const q = s.controls,
    ends = [];
  for (const d of [-1, 1]) {
    const p = clamp(t + (d > 0 ? q.b - 0.5 : 0)),
      b = 0.37 + wave(p) * 0.71,
      L = 0.78 + k * 1.0,
      base = [d * 1.67, 0.22, 0],
      el = [d * 1.37, 1.24 + 0.15 * Math.sin(b), 0],
      end = [el[0] - d * L * Math.sin(b), el[1] + 0.23 * Math.cos(b), 0];
    disc(s, base[0], 0, 0, 0.3, 0.2, wood);
    for (let z of [-0.09, 0.09])
      path(
        s,
        [base, el, end].map(([x, y]) => [x, y, z]),
        0.052,
        brass,
      );
    s.rod([base[0], 0.37, 0.12], [el[0], el[1] - 0.14, 0.12], 0.034, iron);
    s.ball(...el, 0.13, 0.13, 0.13, iron);
    for (let j of [-1, 1])
      path(
        s,
        [
          end,
          [end[0] - d * 0.16, end[1] + j * 0.1, 0],
          [end[0] - d * 0.18, end[1] + j * 0.055, 0.035],
        ],
        0.032,
        iron,
      );
    ends.push(end);
  }
  const reach = 0.78 + k,
    atCue = [-1, 1].map((d) => {
      const f = clamp(q.c + (d > 0 ? q.b - 0.5 : 0)),
        a = 0.37 + wave(f) * 0.71;
      return [
        d * 1.37 - d * reach * Math.sin(a),
        1.24 + 0.15 * Math.sin(a) + 0.23 * Math.cos(a),
      ];
    });
  const cueGap = Math.hypot(
      atCue[0][0] - atCue[1][0],
      atCue[0][1] - atCue[1][1],
    ),
    success = cueGap <= 0.43;
  let at = t < q.c ? ends[0] : ends[1],
    x = at[0] + (t < q.c ? 0.15 : -0.15),
    y = at[1];
  if (t >= q.c && !success) {
    x = atCue[0][0] + 0.15;
    y = Math.max(0.15, atCue[0][1] - 11 * (t - q.c) ** 2);
  }
  s.ball(x, y, 0.12, 0.125, 0.17, 0.125, white);
  if (q.mode) path(s, ends, 0.018, red);
  return (
    "Transfer gap " +
    (cueGap * 100).toFixed(1) +
    " cm · " +
    (t < q.c ? "approaching" : success ? "egg transferred" : "missed catch")
  );
}
