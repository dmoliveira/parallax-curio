import * as T from "../assets/three.module.min.js";
// Softbox reflections give glazed clay and brass a legible highlight at every angle.
export function lightTent(renderer, scene) {
  const shade = new T.Scene();
  shade.background = new T.Color(0x636463);
  for (const [x, y, z, w, h, intensity, color] of [
    [-3, 3, 2, 3, 4, 3.8, 0xffedca],
    [3, 2, -2, 2, 5, 3.4, 0xe7f1fc],
    [0, 5, 1, 4, 3, 2.1, 0xffffff],
  ]) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(intensity),
        side: T.DoubleSide,
      }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    shade.add(m);
  }
  const pmrem = new T.PMREMGenerator(renderer),
    map = pmrem.fromScene(shade, 0.04, 0.1, 25, { size: 64 });
  scene.environment = map.texture;
  scene.environmentIntensity = 0.69;
  pmrem.dispose();
  for (const mesh of shade.children) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  return map;
}
