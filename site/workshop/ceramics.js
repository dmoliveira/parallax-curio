// Periodic underglaze brushwork. Shared UV texture is independent of the vessel dimensions.
export function glazeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext("2d"),
    W = canvas.width,
    H = canvas.height;
  c.fillStyle = "#e6dcc3";
  c.fillRect(0, 0, W, H);
  let seed = 987;
  const random = () =>
    (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 26000; i++) {
    c.fillStyle =
      random() > 0.55 ? "rgba(79,61,36,.065)" : "rgba(255,249,216,.16)";
    c.fillRect(random() * W, random() * H, 1 + random() * 2, 1);
  }
  const navy = "#163959",
    blue = "#356482";
  function band(y, h, color) {
    c.fillStyle = color;
    c.fillRect(0, y, W, h);
  }
  for (const y of [28, 63, 97, 384, 424, 467]) {
    band(y, 4, navy);
    band(y + 7, 1, blue);
  }
  for (let i = -1; i <= 16; i++) {
    const x = i * 64;
    c.strokeStyle = navy;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x, 65);
    c.quadraticCurveTo(x + 32, 110, x + 64, 65);
    c.stroke();
    c.beginPath();
    c.moveTo(x, 423);
    c.lineTo(x + 32, 392);
    c.lineTo(x + 64, 423);
    c.stroke();
  }
  for (let i = -1; i <= 8; i++) {
    const x = i * 128,
      y = 246 + 20 * Math.cos(i * Math.PI);
    c.strokeStyle = blue;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - 64, 318);
    c.bezierCurveTo(x - 56, 210, x + 40, 330, x + 64, 174);
    c.stroke();
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = j % 2 ? navy : blue;
      c.beginPath();
      c.moveTo(0, -4);
      c.bezierCurveTo(-22, -25, -15, -51, 0, -53);
      c.bezierCurveTo(18, -45, 20, -21, 0, -4);
      c.fill();
      c.restore();
    }
    c.fillStyle = "#be955a";
    c.beginPath();
    c.arc(x, y, 7, 0, Math.PI * 2);
    c.fill();
    for (const d of [-1, 1]) {
      c.fillStyle = blue;
      c.beginPath();
      c.moveTo(x + d * 36, 182);
      c.quadraticCurveTo(x + d * 65, 168, x + d * 52, 146);
      c.quadraticCurveTo(x + d * 30, 158, x + d * 36, 182);
      c.fill();
    }
  }
  return canvas;
}
export function vesselRadius(radius, h, controls) {
  const { k, b, c } = controls;
  return (
    radius(h, k) *
    (1 +
      controls.edit(h, 0.85, 0.23, (b - 0.5) * 0.95) +
      controls.edit(h, 0.12, 0.21, (c - 0.5) * 0.85))
  );
}
