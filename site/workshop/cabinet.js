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
  building,
  boat,
  leaf,
  wave,
} from "./common.js";
export function lamp(s, t, k) {
  const q = s.controls,
    angle = s.mechanicalPhase * 1.36 + 0.04,
    span = 0.92 + k * 0.86,
    hinge = [-1.35, 0.29, 0],
    elbow = [
      hinge[0] + span * Math.cos(angle),
      hinge[1] + span * Math.sin(angle),
      0,
    ],
    b = 3.1 - t * (1.65 + q.b * 0.7),
    end = [elbow[0] + 1.04 * Math.cos(b), elbow[1] + 1.04 * Math.sin(b), 0],
    lid = 0.58 + q.c * 0.48;
  s.box(0, 0.08, 0, 3.35, 0.16, 1.25, red);
  for (const d of [-1, 1]) {
    s.box(0, (lid + 0.08) / 2, d * 0.61, 3.35, lid - 0.08, 0.055, red);
    s.box(d * 1.65, (lid + 0.08) / 2, 0, 0.065, lid - 0.08, 1.25, red);
  }
  for(const d of [-1,1]){
    s.rod([-1.64,lid,d*.61],[1.64,lid,d*.61],.029,brass);
    s.rod([d*1.65,lid,-.60],[d*1.65,lid,.60],.029,brass);
    s.rod([d*1.08-.17,lid,-.62],[d*1.08+.17,lid,-.62],.055,iron);
    for(const x of [-1.50,1.50])s.ball(x,lid-.115,d*.644,.029,.029,.012,brass);
  }
  s.box(0,lid-.14,.649,.28,.21,.023,brass);
  s.box(0,lid-.13,.675,.14,.09,.022,iron);
  const cover = s.box(
    0,
    lid + 0.63 * Math.sin(t * 1.53),
    -0.62 + 0.63 * Math.cos(t * 1.53),
    3.35,
    0.06,
    1.26,
    0xa74232,
  );
  cover.rotation.x = -t * 1.53;
  for (const [a, b] of [
    [hinge, elbow],
    [elbow, end],
  ])
    for (const z of [-0.09, 0.09])
      s.rod([a[0], a[1], z], [b[0], b[1], z], 0.047, brass);
  for (const p of [hinge, elbow, end]) {
    s.ball(...p, 0.119, 0.119, 0.155, iron);
    s.ball(p[0], p[1], 0.16, 0.064, 0.064, 0.024, brass);
  }
  s.turned(
    end[0],
    end[1] - 0.14,
    0,
    [
      [0.3, 0],
      [0.31, 0.027],
      [0.23, 0.15],
      [0.1, 0.24],
      [0.06, 0.25],
    ],
    brass,
    "brass",
  );
  s.ring(end[0],end[1]-.14,0,.293,.019,brass,true);
  s.ball(end[0],end[1]-.086,0,.118,.082,.118,0xffedc4);
  const clearance = lid - Math.max(elbow[1] + 0.12, end[1] + 0.12);
  if (q.mode) s.box(0, lid, 0, 3.2, 0.013, 1.2, green);
  return (
    "Lid plane clearance " +
    (clearance * 100).toFixed(1) +
    " cm · " +
    (clearance >= 0 ? "below lid" : "above lid")
  );
}
export function lighthouse(s, t, k) {
  const q = s.controls,
    N = 2 + Math.round(q.b * 5),
    yaw = t * tau,
    beamWidth = 0.07 + q.c * 0.26;
  // The chart-like water relief is fixed in the plinth coordinate system.
  const water=[];
  const ix=[];
  for(let j=0;j<=14;j++)for(let i=0;i<=22;i++){
    const x=(i/22-.5)*4.52,z=(j/14-.5)*2.92;
    water.push([x,.095+.016*Math.sin(x*6+z*4)+.009*Math.sin(z*11-x*3),z]);
    if(j<14 && i<22){const n=j*23+i;ix.push(n,n+23,n+1,n+1,n+23,n+24);}
  }
  s.skin(0,0,0,water,ix,0x528c8c,"silk");
  for(let i=0;i<15;i++){
    const a=i*tau/15,r=.78+.09*Math.sin(i*4.35);
    s.ball(r*Math.cos(a),.109,.80*r*Math.sin(a),.17+.04*Math.sin(i),.073+.026*Math.cos(i),.14, i%2?0x7a7c70:0x5c6967);
  }
  for(let j=0;j<13;j++){
    const a=j*2.39996,r=1.12+.36*Math.sin(1.5*j);
    const x=r*Math.cos(a), z=.82*r*Math.sin(a);
    const curl=Array.from({length:6},(_,i)=>[x+i*.048,.126+.002*Math.cos(i),z+.024*Math.sin(i*.68+j)]);
    path(s,curl,.008,0xa6c6bb);
  }
  for(let j=0;j<10;j++)s.box(-1.52+j*.092,.21,.41,.084,.063,.32,wood);
  for(const x of [-1.49,-.73])for(const z of [.26,.56])
    s.rod([x,.03,z],[x,.32,z],.038,wood);
  const tower = [
    [0.68, 0],
    [0.7, 0.1],
    [0.62, 0.19],
    [0.43, 1.55],
    [0.53, 1.61],
    [0.56, 1.72],
    [0.44, 1.78],
  ];
  s.turned(0, 0.05, 0, tower, white);
  // Tidal rock shelf, entry stair and salt-darkened gallery brackets.
  const shelves = [[-.22,.05,-.08,.97,.10,.81],[-.67,.04,.39,.52,.08,.34],[.56,.025,.16,.48,.07,.38]];
  for(const [x,y,z,w,h,d] of shelves)s.ball(x,y,z,w,h,d,0x666e69);
  const door=[[-.115,0],[.115,0],[.115,.27],[.085,.34],[0,.37],[-.085,.34],[-.115,.27]];
  s.plaque(0,.20,.615,door,.047,0x3e5454);
  for(let j=0;j<3;j++)s.box(0,.09+j*.04,.94-j*.10,.39-j*.028,.11+j*.035,.16,0x998b75);
  for(let j=0;j<8;j++){
    const a=tau*j/8,c=Math.cos(a),v=Math.sin(a);
    s.rod([c*.445,1.45,v*.445],[c*.55,1.67,v*.55],.023,iron);
    s.rod([c*.396,1.79,v*.396],[c*.396,2.23,v*.396],.017,iron);
  }
  for(const [y,r] of [[.81,.55],[1.26,.49]]){
    s.box(0,y,r,.147,.198,.042,wood);
    s.box(0,y,r+.025,.099,.15,.026,0x4b7376);
    s.box(0,y-.112,r+.015,.18,.026,.077,white);
  }
  for (let j = 0; j < 3; j++)
    s.turned(
      0,
      0.42 + j * 0.36,
      0,
      [
        [0.62 - j * 0.042, 0],
        [0.598 - j * 0.042, 0.1],
      ],
      red,
    );
  for (let i = 0; i < 12; i++) {
    let a = (i * tau) / 12;
    path(
      s,
      [
        [0.57 * Math.cos(a), 1.6, 0.57 * Math.sin(a)],
        [0.57 * Math.cos(a), 1.89, 0.57 * Math.sin(a)],
      ],
      0.016,
      iron,
    );
  }
  s.ring(0, 1.88, 0, 0.57, 0.022, iron, true);
  for (let i = 0; i < 11; i++)
    s.ring(
      0,
      1.8 + i * (0.022 + 0.015 * k),
      0,
      0.38 + 0.035 * Math.sin((i * Math.PI) / 10),
      0.018,
      brass,
      true,
    );
  s.turned(
    0,
    2.22,
    0,
    [
      [0.52, 0],
      [0.54, 0.035],
      [0.16, 0.32],
      [0.04, 0.39],
    ],
    iron,
    "brass",
  );
  const lamp=s.ball(0, 2.0, 0, 0.13, 0.16, 0.13, 0xffe9a4);
  lamp.material.emissive?.setHex(0xffd382);
  lamp.material.emissiveIntensity=.9;
  s.ball(0,2.64,0,.048,.07,.048,brass);
  s.rod([0,2.66,0],[0,2.83,0],.012,brass);
  const boatAngle=Math.atan2(.75,1.65);
  const inBeam=Math.abs(Math.atan2(Math.sin((yaw-boatAngle)*N),Math.cos((yaw-boatAngle)*N)))/N <= beamWidth;
  for (let i = 0; i < N; i++) {
    let a = yaw + (i * tau) / N;
    const rays=[],alpha=[],faces=[];
    for(const [r,f] of [[.19,.31],[.52,.19],[1.32,.085],[2.32,0]]){
      for(let n=0;n<8;n++){
        const phi=n*tau/8,side=r*Math.tan(beamWidth)*Math.cos(phi);
        rays.push([r*Math.cos(a)-side*Math.sin(a),2.015+(.037+r*.048)*Math.sin(phi),r*Math.sin(a)+side*Math.cos(a)]);
        alpha.push(f);
      }
    }
    for(let band=0;band<3;band++)for(let n=0;n<8;n++){
      const i=band*8+n,j=band*8+(n+1)%8;
      faces.push(i,i+8,j,j,i+8,j+8);
    }
    s.skin(0,0,0,rays,faces,0xffe0a5,"beam",alpha);
  }
  boat(s, 1.65, 0.17, 0.75, 0.53);
  if (q.mode) s.view([1.75, 0.75, 1.35], [0, 1.95, 0]);
  return (
    N +
    " flashes per revolution · duty cycle " +
    Math.round(Math.min(1, (N * beamWidth) / Math.PI) * 100) +
    "%" + (q.mode ? (inBeam ? " · beam at boat" : " · between beams") : "")
  );
}
export function moth(s, t, k) {
  const q = s.controls,
    span = 0.82 + 0.62 * k,
    fold = q.mode ? 0 : 1 - t,
    verts = [],
    idx = [];
  for (const side of [-1, 1])
    for (let j = 0; j < 9; j++) {
      const u = j / 9,
        v = (j + 1) / 9;
      const P = (u, w) => {
        const silhouette =
          (1 - u * 0.54) * (0.48 + 0.35 * Math.sin(u * Math.PI));
        let a = fold * 1.35;
        return [
          side * u * span * 1.35 * Math.cos(a),
          0.82 +
            u * span * Math.sin(a) +
            (Math.round(u * 9) % 2) * fold * (0.14 + q.b * 0.25),
          w * silhouette + 0.32 * Math.sin(u * Math.PI * 1.6 + q.c * 0.7),
        ];
      };
      const p = [P(u, -1), P(v, -1), P(v, 1), P(u, 1)];
      s.skin(0, 0, 0, p, [0, 1, 2, 0, 2, 3], j % 2 ? 0xede0c3 : 0xd9c7a8);
      path(s, [p[0], p[3]], 0.009, brass);
      path(s, [p[0], p[2]], 0.006, 0x9c8a6d);
      // Ink follows the moving pleats, including the scalloped trailing border.
      for(const [a,b,ink] of [[.66,.84,0xad754c],[-.95,-.80,0x54463b]]){
        const band=[P(u,a),P(v,a),P(v,b),P(u,b)].map(([x,y,z])=>[x,y+.006,z]);
        s.skin(0,0,0,band,[0,1,2,0,2,3],ink);
      }
      if (j === 5 || j === 6) {
        const spot = P((u + v) / 2, 0.25);
        s.ball(spot[0], spot[1] + 0.012, spot[2], 0.077, 0.02, 0.092, 0x957549);
      }
    }
  s.ball(0, 0.81, 0, 0.1, 0.1, 0.49, wood);
  for (const d of [-1, 1])
    path(
      s,
      [
        [0, 0.84, 0.42],
        [d * 0.11, 0.96, 0.57],
        [d * 0.24, 1.01, 0.65],
      ],
      0.017,
      wood,
    );
  return "18 pleats · fold angle " + Math.round(fold * 77) + "°";
}
export function rain(s, t, k) {
  const q = s.controls,
    settings = [k, q.b, q.c],
    branch = settings.map((x) => (x > 0.5 ? 1 : -1)),
    nodes = [[0, 2.45, -0.65]];
  let x = 0;
  branch.forEach((d, i) => {
    x += d * 0.42;
    nodes.push([x, 1.85 - i * 0.62, -0.3 + i * 0.4]);
  });
  for (let j = 0; j < 3; j++) {
    const h = 1.5 - j * 0.58;
    s.box(
      0,
      h / 2,
      -0.78 + j * 0.4,
      (j + 1) * 0.89,
      h,
      0.58,
      j % 2 ? 0xa59377 : 0x958569,
    );
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i <= j; i++) {
      const x = (i - j / 2) * 0.88;
      building(
        s,
        x,
        1.5 - j * 0.58,
        -0.78 + j * 0.4,
        0.55,
        0.38,
        i % 2 ? wood : red,
      );
    }
  for (let i = 1; i < nodes.length; i++)
    path(s, [nodes[i - 1], nodes[i]], 0.047, brass);
  for (let i = -3; i <= 3; i += 2) {
    disc(s, i * 0.42, 0.04, 0.54, 0.24, 0.12, wood);
    s.ball(i * 0.42, 0.18, 0.54, 0.21, 0.035, 0.21, blue);
  }
  for (let i = 0; i < 16; i++) {
    const u = ((t + i / 16) % 1) * 3,
      j = Math.floor(u),
      f = u - j,
      p = nodes[j].map((v, d) => mix(v, nodes[j + 1][d], f));
    s.ball(...p, 0.043, 0.068, 0.043, blue);
  }
  if (q.mode) path(s, nodes, 0.022, white);
  return (
    "Water reaches courtyard " +
    (2.5 + branch.reduce((a, b) => a + b, 0) / 2) +
    " of 4"
  );
}
export function fossil(s, t, k) {
  const q = s.controls,
    n = 92,
    cut = (t * 2 - 1) * 0.53,
    segments = 18,
    P = (i, j) => {
      const u = i / n,
        a = u * (12 + q.b * 3),
        r = 0.14 + (1.18 + k * 0.35) * u * u,
        w = 0.065 + 0.28 * u,
        theta = (j / segments) * tau;
      return [
        (r + w * Math.cos(theta)) * Math.cos(a),
        1.55 + (r + w * Math.cos(theta)) * Math.sin(a),
        w * 0.98 * Math.sin(theta),
      ];
    };
  const pts = [],
    ix = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= segments; j++) pts.push(P(i, j));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < segments; j++) {
      let a = i * (segments + 1) + j;
      if (pts[a][2] <= cut)
        ix.push(
          a,
          a + 1,
          a + segments + 1,
          a + 1,
          a + segments + 2,
          a + segments + 1,
        );
    }
  s.skin(0, 0, 0, pts, ix, 0xb48657, "silk");
  let chambers = 0;
  for (let i = 3; i < n; i += 3 + Math.round(q.c * 3)) {
    let rim = [];
    for (let j = 0; j <= segments; j++) {
      let p = P(i, j);
      if (p[2] <= cut) rim.push(p);
    }
    if (rim.length > 2) {
      path(s, rim, 0.013, white);
      chambers++;
      s.skin(
        0,
        0,
        0,
        rim,
        rim.slice(2).flatMap((_, j) => [0, j + 1, j + 2]),
        q.mode ? 0xc8bb94 : 0xa89972,
        "silk",
      );
    }
  }
  return (
    chambers + " visible chamber boundaries · polishing plane " + cut.toFixed(2)
  );
}
export function theater(s, t, k) {
  const q = s.controls;
  for (let d of [-1, 1]) {
    s.box(d * 1.84, 1.37, -0.15, 0.21, 2.7, 0.65, red);
    for (let i = 0; i < 5; i++)
      s.ball(
        d * (1.73 - i * 0.046),
        2.23,
        -0.05,
        0.08,
        0.46 - i * 0.065,
        0.14,
        red,
      );
  }
  s.box(0, 2.68, 0, 3.8, 0.18, 0.7, brass);
  s.box(0, 0.15, 0, 3.7, 0.2, 0.78, wood);
  s.rod([-1.78, 0.53, -0.5], [1.78, 0.53, -0.5], 0.055, brass);
  for (let i = 0; i < 8; i++) {
    let x = (i - 3.5) * 0.43,
      b = t * tau + i * 0.64 + (i === Math.round(q.b * 7) ? k * tau : 0),
      Y = 1.1 + 0.19 * Math.sin(b);
    s.ball(x, 0.5 + 0.14 * Math.sin(b), -0.5, 0.18, 0.18, 0.065, brass);
    path(
      s,
      [
        [x, 0.53 + 0.14 * Math.sin(b), -0.48],
        [x, Y, -0.48],
        [x, Y, 0],
      ],
      0.028,
      wood,
    );
    s.plaque(
      x - 0.25,
      Y,
      0,
      [
        [0, 0],
        [0.14, 0.12],
        [0.27, 0.14],
        [0.2, 0.06],
        [0.43, 0.04],
        [0.51, -0.12],
        [0, -0.13],
      ],
      0.09,
      blue,
    );
  }
  const follower = Math.round(q.c * 7),
    phase = follower * 0.64 + (follower === Math.round(q.b * 7) ? k * tau : 0);
  boat(
    s,
    (follower - 3.5) * 0.3,
    1.47 + 0.19 * Math.sin(t * tau + phase),
    0.14,
    0.86,
  );
  if (q.mode) s.view([2.3, 2.4, -5.9], [0, 1.2, 0]);
  return (
    "Selected cam " +
    (Math.round(q.b * 7) + 1) +
    " · phase " +
    Math.round(k * 360) +
    "°"
  );
}
export function vine(s, t, k) {
  const q = s.controls,
    target = [(k - 0.5) * 3, 2.7, 0],
    obstacle = [(q.b - 0.5) * 1.6, 1.4, 0],
    steps = Math.round(5 + t * 68);
  const R = 0.34 + 0.16 * q.c;
  function grow(X, col, ghost) {
    let p = [-0.62, 0.14, ghost ? -0.12 : 0],
      vx = 0.012,
      vy = 0.06;
    for (let i = 0; i < steps; i++) {
      let dx = target[0] + X - p[0],
        dy = target[1] - p[1],
        dist = Math.max(0.01, Math.hypot(dx, dy));
      if (dist < 0.04) break;
      vx = 0.77 * vx + (0.23 * 0.051 * dx) / dist;
      vy = 0.77 * vy + (0.23 * 0.051 * dy) / dist;
      let x = p[0] + vx,
        y = p[1] + vy,
        z = 0.1 * Math.sin(i * 0.13) + (ghost ? -0.12 : 0);
      const dxr = x - obstacle[0],
        rad = Math.max(0.0001, Math.hypot(dxr, z)),
        cx = obstacle[0] + (R * dxr) / rad,
        cz = (R * z) / rad;
      const ax = x - cx,
        ay = y - obstacle[1],
        az = z - cz,
        clear = Math.hypot(ax, ay, az);
      if (clear < 0.11) {
        x = cx + (0.112 * ax) / Math.max(0.001, clear);
        y = obstacle[1] + (0.112 * ay) / Math.max(0.001, clear);
        z = cz + (0.112 * az) / Math.max(0.001, clear);
        vx += 0.014 * Math.sign(target[0] + X - cx);
      }
      let next = [x, y, z];
      s.rod(p, next, 0.041 * (1 - i / 125), col);
      if (i % 6 === 4) leaf(s, x, y, z, 0.22, i % 12 < 6 ? 0.95 : -0.98, col);
      p = next;
    }
    return p;
  }
  s.turned(
    -0.62,
    0.01,
    0,
    [
      [0.19, 0],
      [0.24, 0.02],
      [0.31, 0.28],
      [0.34, 0.29],
      [0.34, 0.34],
      [0.28, 0.34],
      [0.21, 0.08],
    ],
    0x9e624b,
  );
  s.ring(obstacle[0], obstacle[1], 0, R, 0.075, white, true);
  path(
    s,
    [
      [obstacle[0] + R, 0.09, 0],
      [obstacle[0] + R, obstacle[1], 0],
    ],
    0.032,
    brass,
  );
  if (q.mode) grow(0.8, brass, true);
  const tip = grow(0, green, false);
  // Adjustable reading lamp and a weighted stand give the light a visible source.
  const pole=1.59;
  s.turned(pole,.01,-.35,[[0,0],[.27,0],[.30,.05],[.23,.11],[.08,.15]],iron);
  s.rod([pole,.15,-.35],[pole,2.92,-.35],.049,brass);
  s.rod([pole,2.92,-.35],[target[0],2.92,0],.046,brass);
  s.turned(target[0],2.65,0,[[.25,0],[.25,.04],[.11,.20],[.075,.26]],green);
  s.ball(...target, .14,.14,.14,0xffdfa0);
  return (
    "Day " +
    Math.round(t * 30) +
    " · tip to light " +
    Math.hypot(tip[0] - target[0], tip[1] - target[1]).toFixed(2)
  );
}
export function mask(s, t, k) {
  const q = s.controls,
    rows = 38,
    cols = 56,
    pts = [],
    faces = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      let v = j / rows,
        u = (i / cols - 0.5) * Math.PI * 1.38,
        theta = v * Math.PI,
        y = 1.53 + 1.14 * Math.cos(theta),
        x = 0.86 * Math.sin(theta) * Math.sin(u) * (1 - 0.18 * v),
        z = 0.6 * Math.sin(theta) * Math.cos(u);
      const gauss = (cx, cy, w, h) =>
        Math.exp(-(((x - cx) / w) ** 2) - ((y - cy) / h) ** 2);
      z +=
        0.34 * gauss(0, 1.46, 0.14, 0.23) +
        0.105 * gauss(0, 1.62, 0.1, 0.34) -
        0.13 * (gauss(0.29, 1.79, 0.21, 0.13) + gauss(-0.29, 1.79, 0.21, 0.13));
      pts.push([x, y, z]);
      if (i < cols && j < rows) {
        let a = j * (cols + 1) + i;
        faces.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
      }
    }
  s.skin(0, 0, 0, pts, faces, 0xc9a27e, "silk");
  for (const d of [-1, 1]) {
    s.ball(d * 0.78, 1.52, -0.04, 0.12, 0.215, 0.1, 0xc19b77);
    s.ring(d * 0.8, 1.5, 0.045, 0.073, 0.022, wood);
    let rim = Array.from({ length: 23 }, (_, i) => {
      let a = (i / 22) * tau;
      return [
        d * 0.28 + 0.185 * Math.cos(a),
        1.76 + (0.042 + 0.054 * q.b) * Math.sin(a),
        0.477 - 0.028 * Math.cos(a * 2),
      ];
    });
    path(s, rim, 0.018, 0xb69576);
    s.ball(d * 0.085, 1.4, 0.676, 0.047, 0.023, 0.021, 0x8a6c55);
  }
  for (let d of [-1, 1]) {
    const eyeY = 1.76;
    s.ball(d * 0.28, eyeY, 0.46, 0.164, 0.024 + 0.048 * q.b, 0.09, iron);
    path(
      s,
      Array.from({ length: 10 }, (_, i) => [
        d * (0.12 + i * 0.042),
        1.94 + (d > 0 ? k - 0.5 : 0.5 - k) * i * 0.035,
        0.53 - i * 0.014,
      ]),
      0.031,
      wood,
    );
  }
  path(
    s,
    Array.from({ length: 19 }, (_, i) => {
      let x = (i - 9) / 32;
      return [
        x,
        1.17 + (q.c - 0.5) * x * 1.0 + 0.07 * x * x,
        0.54 - 0.5 * x * x,
      ];
    }),
    0.021,
    wood,
  );
  s.root.rotation.y = q.mode ? Math.PI * 0.49 : Math.sin(t * tau) * 0.27;
  return (
    "Brow " +
    Math.round((k - 0.5) * 58) +
    "° · lid aperture " +
    Math.round(q.b * 100) +
    "%"
  );
}
