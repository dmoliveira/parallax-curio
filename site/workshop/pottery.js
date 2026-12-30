import { vesselRadius } from "./ceramics.js";
export function pottery(s, t, k) {
  const { turned, ring, lathe } = s,
    ref = { k: 0.34, b: 0.5, c: 0.5, edit: s.profile_edit };
  const params = s.controls,
    overlay = params.mode;
  const samples = Array.from({ length: 41 }, (_, i) => i / 40);
  // The full vessel and its reference use the same radial function as the section.
  for (const [x, scale, c, p] of [
    [-0.95, 1, 0x246b87, params],
    [1.35, 0.72, 0xddd4b7, ref],
  ]) {
    lathe(x, 0, p.k, c, scale);
    turned(
      x,
      0,
      0,
      [
        [0, 0],
        [0.44 * scale, 0],
        [0.47 * scale, 0.045],
        [0.42 * scale, 0.09],
        [0.33 * scale, 0.11],
      ],
      0x805b3b,
      "brass",
    );
    for (const h of [0.04, 0.08, 0.924, 0.955, 0.988])
      ring(
        x,
        h * 2.3 * scale,
        0,
        vesselRadius(s.radius, h, p) * scale,
        0.012 * scale,
        0xa28052,
        true,
      );
    if (x < 0 && overlay)
      for (let j = 1; j < samples.length; j++) {
        const h = samples[j],
          prev = samples[j - 1];
        s.rod(
          [x + vesselRadius(s.radius, prev, ref), 2.3 * prev, 0.02],
          [x + vesselRadius(s.radius, h, ref), 2.3 * h, 0.02],
          0.016,
          0xe18340,
        );
      }
  }
  s.root.rotation.y = 0.2 * Math.sin(t * Math.PI * 2);
  const error = Math.sqrt(
    samples.reduce(
      (a, h) =>
        a +
        (vesselRadius(s.radius, h, params) - vesselRadius(s.radius, h, ref)) **
          2,
      0,
    ) / samples.length,
  );
  return "Profile deviation · " + (error * 100).toFixed(1) + " model cm RMS";
}
