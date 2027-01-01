import * as T from "../assets/three.module.min.js";
const key = {
  wood: new Set([0x83563d, 0x614436, 0x805b3b, 0x875039, 0x795345]),
  metal: new Set([
    0xc1975d, 0xb78b54, 0xc9a668, 0xc59a53, 0xa28052, 0xab8561, 0x393e42,
    0x373636,
  ]),
  textile: new Set([0x77927b, 0x91a588]),
  stone: new Set([0xd1be9f, 0x85846d, 0x9a876b, 0x8e8c7f, 0xc9b898]),
};
const maps = new Map();
function texture(type) {
  if (maps.has(type)) return maps.get(type);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d"),
    img = ctx.createImageData(256, 256);
  let seed = 41711;
  for (let y = 0; y < 256; y++)
    for (let x = 0; x < 256; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 4294967296;
      const a = (x * Math.PI) / 128,
        b = (y * Math.PI) / 128;
      const grain = Math.sin(
        18 * b +
          2 * Math.sin(a) +
          0.7 * Math.sin(3 * a) +
          1.3 * Math.sin(2 * b + a),
      );
      let value;
      if (type === "wood")
        value =
          204 +
          26 * grain +
          9 * Math.sin(57 * b + 3 * Math.sin(a)) +
          (noise - 0.5) * 24;
      else if (type === "metal")
        value =
          225 + 10 * Math.sin(75 * b + 0.13 * Math.sin(a)) + (noise - 0.5) * 16;
      else if (type === "textile")
        value =
          208 +
          12 * Math.sin(64 * a) +
          14 * Math.cos(64 * b) +
          (noise - 0.5) * 13;
      else
        value =
          217 +
          12 * Math.sin(4 * a + Math.sin(2 * b)) +
          7 * Math.cos(7 * b + Math.sin(3 * a)) +
          (noise - 0.5) * 35;
      const n = 4 * (y * 256 + x);
      img.data[n] = img.data[n + 1] = img.data[n + 2] = value;
      img.data[n + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 2;
  maps.set(type, map);
  return map;
}
export function finishMaterial(m, color, finish, uv = true) {
  const type =
    finish === "brass"
      ? "metal"
      : Object.keys(key).find((t) => key[t].has(color));
  if (!type || finish === "glaze" || finish === "glass") return;
  if (type === "metal") {
    m.metalness = 0.65;
    m.roughness = 0.33;
  }
  if (uv) {
    m.map = texture(type);
    m.bumpMap = m.map;
    m.bumpScale = type === "wood" ? 0.018 : 0.007;
  }
}
const stages = {
  harbor: { floor:0x516465,back:0x889899,base:0x394d4f,lip:0xb59963 },
  bench: { floor: 0xa39b88, back: 0xb6b1a4, base: 0x77573d, lip: 0xb09366 },
  coast: { floor: 0x81948f, back: 0xafc3bf, base: 0x526b68, lip: 0xc6ac7d },
  earth: { floor: 0x919380, back: 0xb2b59c, base: 0x7c6651, lip: 0x9a876b },
  theatre: { floor: 0x70716a, back: 0x9a998b, base: 0x4f3833, lip: 0xb58f52 },
  optical: { floor: 0x909495, back: 0xaeb5b4, base: 0x424d50, lip: 0xb19363 },
};
export function stageStyle(id) {
  if(id===2)return stages.harbor;
  return stages[
    [2, 5, 19, 22, 25, 28, 39, 49, 50].includes(id)
      ? "coast"
      : [6, 8, 21, 23, 26, 27, 30, 41, 47].includes(id)
        ? "earth"
        : [7, 35, 42, 44, 48].includes(id)
          ? "theatre"
          : [9, 11, 31, 32, 33, 34, 36, 38, 40].includes(id)
            ? "optical"
            : "bench"
  ];
}
