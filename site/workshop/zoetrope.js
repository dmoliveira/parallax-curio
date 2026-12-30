const tau = Math.PI * 2;
export function zoetrope(s, t, k) {
  const { ring, ball, rod, turned, box, controls: q } = s;
  const selected = Math.round(q.b * 11),
    phase = Math.min(11, Math.floor(t * 12)),
    a = (-phase * tau) / 12;
  turned(
    0,
    0.03,
    0,
    [
      [0, 0],
      [1.91, 0],
      [1.95, 0.06],
      [1.91, 0.15],
      [1.85, 0.18],
      [0, 0.18],
    ],
    0x614436,
    "brass",
  );
  ring(0, 0.17, 0, 1.9, 0.022, 0xc59a53, true);
  function figure(b, i) {
    const dx = Math.cos(b),
      dz = Math.sin(b),
      tx = -dz,
      tz = dx,
      step = (i / 12) * tau;
    const jump=Math.max(0,Math.sin(step)),lift=.42*jump,
      bend = (i === selected ? q.c - 0.5 : 0) * 1.3;
    const P = (u, y, r = 0) => [
      dx * (1.44 + r) + tx * u,
      y + 0.24 + lift,
      dz * (1.44 + r) + tz * u,
    ];
    const joint = (p, r, color) => ball(...p, r, r, r, color);
    const hip = P(0, 0.61),
      chest = P(0.11, 0.94),
      head = P(0.15, 1.14);
    rod(hip, chest, 0.13, 0x314c54);
    joint(head, 0.13, 0xb48760);
    for (const d of [-1, 1]) {
      const f = Math.sin(step) * d * (0.22 + 0.18 * k),
        knee = P(f+.14*jump, 0.33 + Math.max(0, f) * 0.4+.22*jump, d * 0.075),
        foot = P(
          f * 0.8 - 0.13,
          0.06 + .24*jump + Math.abs(f) * 0.35 + (d === 1 ? bend * 0.16 : 0),
          d * 0.075,
        );
      rod(hip, knee, 0.07, 0x995941);
      joint(knee, 0.076, 0xc9a668);
      rod(knee, foot, 0.058, 0x875039);
      joint(foot, 0.074, 0x373636);
      const elbow = P(0.1 - f, 0.8 + d * bend * 0.06, d * 0.14),
        hand = P(0.19 - f * 1.4, 0.94 + Math.abs(f) * 0.57, d * 0.18);
      rod(chest, elbow, 0.052, 0xa26c4d);
      rod(elbow, hand, 0.044, 0xc69a73);
    }
  }
  for (let i = 0; i < 12; i++) {
    const b = a + (i * tau) / 12;
    if (!q.mode || i === phase) figure(b, i);
    const x = 1.45 * Math.cos(b),
      z = 1.45 * Math.sin(b);
    if(i>0&&i<6){
    const hurdle = box(x, 0.5, z, 0.3, 0.045, 0.055, 0xb78b54);
    hurdle.rotation.y = -b;
    rod([x, 0.21, z], [x, 0.5, z], 0.025, 0x875c38);
    }
  }
  if(q.mode)s.view([3.8,1.68,1.0],[1.44,1.02,0]);
  return (
    "Shutter frame " + (phase + 1) + " / 12 · editing pose " + (selected + 1)
  );
}
