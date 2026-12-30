import * as T from "../assets/three.module.min.js";
import { finishMaterial } from "./finishes.js";
import { glazeCanvas } from "./ceramics.js";
export function studioTools(root) {
  let wireframe = false;
  const temporary = [],
    materials = new Map(),
    shapes = new Map();
  const glaze = new T.CanvasTexture(glazeCanvas());
  glaze.colorSpace = T.SRGBColorSpace;
  glaze.wrapS = T.RepeatWrapping;
  function material(color, finish) {
    const key = color + ":" + finish;
    if (materials.has(key)) return materials.get(key);
    const spec = { color, roughness: 0.65, side: T.DoubleSide };
    if (finish === "brass") {
      spec.metalness = 0.64;
      spec.roughness = 0.27;
    }
    if (finish === "glaze") {
      spec.color = 0xffffff;
      spec.map = glaze;
      spec.roughness = 0.18;
    }
    if (finish === "glass") {
      spec.transparent = true;
      spec.opacity = 0.42;
      spec.roughness = 0.15;
      spec.depthWrite = false;
    }
    if (finish === "silk") spec.roughness = 0.32;
    const m = new T.MeshStandardMaterial(spec);
    m.wireframe = wireframe;
    finishMaterial(m, color, finish);
    materials.set(key, m);
    return m;
  }
  function add(g, x, y, z, color, finish, disposable = true) {
    const m = new T.Mesh(g, material(color, finish));
    m.position.set(x, y, z);
    m.castShadow = finish !== "glass";
    m.receiveShadow = true;
    root.add(m);
    temporary.push([m, disposable]);
    return m;
  }
  function turned(x, y, z, profile, color, finish, segments = 56) {
    return add(
      new T.LatheGeometry(
        profile.map(([r, h]) => new T.Vector2(Math.max(0.0001, r), h)),
        segments,
      ),
      x,
      y,
      z,
      color,
      finish,
    );
  }
  function plaque(x, y, z, outline, depth, color, finish, holes = []) {
    const key = JSON.stringify([outline, depth, holes]);
    let g = shapes.get(key),
      shared = true;
    if (!g) {
      const shape = new T.Shape();
      outline.forEach(([u, v], i) =>
        i ? shape.lineTo(u, v) : shape.moveTo(u, v),
      );
      shape.closePath();
      for (const [u, v, r] of holes) {
        const circle = new T.Path();
        circle.absarc(u, v, r, 0, Math.PI * 2, true);
        shape.holes.push(circle);
      }
      g = new T.ExtrudeGeometry(shape, {
        depth,
        curveSegments: 4,
        bevelEnabled: holes.length === 0,
        bevelSize: Math.min(0.025, depth * 0.18),
        bevelThickness: Math.min(0.018, depth * 0.15),
        bevelSegments: 2,
        steps: 1,
      });
      if (shapes.size < 180) shapes.set(key, g);
      else shared = false;
    }
    return add(g, x, y, z, color, finish, !shared);
  }
  function skin(x, y, z, points, indices, color, finish) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
    g.setIndex(indices);
    g.setAttribute(
      "uv",
      new T.Float32BufferAttribute(
        points.flatMap(([x, y, z]) => [x * 0.6 + z * 0.35, y * 0.7 + z * 0.27]),
        2,
      ),
    );
    g.computeVertexNormals();
    return add(g, x, y, z, color, finish);
  }
  function clear(wire) {
    wireframe = wire;
    for (const [m, disposable] of temporary) {
      root.remove(m);
      if (disposable) m.geometry.dispose();
    }
    temporary.length = 0;
    for (const m of materials.values()) m.wireframe = wire;
  }
  return {
    turned,
    plaque,
    skin,
    clear,
    glaze,
    reset() {
      clear(false);
      for (const g of shapes.values()) g.dispose();
      shapes.clear();
    },
    first: () => temporary[0]?.[0],
  };
}
