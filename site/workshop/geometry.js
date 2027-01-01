import * as T from "../assets/three.module.min.js";
import { finishMaterial } from "./finishes.js";
import { glazeCanvas } from "./ceramics.js";
export function studioTools(root) {
  let wireframe = false, turnedSlot = 0;
  const turnedParts=[];
  const temporary = [],
    materials = new Map(),
    shapes = new Map(), masks = new Map();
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
    const m = finish === "beam" ? new T.MeshBasicMaterial({
      color,vertexColors:true,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,side:T.FrontSide,toneMapped:false
    }) : new T.MeshStandardMaterial(spec);
    m.wireframe = wireframe;
    finishMaterial(m, color, finish);
    materials.set(key, m);
    return m;
  }
  function add(g, x, y, z, color, finish, disposable = true) {
    const m = new T.Mesh(g, material(color, finish));
    m.position.set(x, y, z);
    m.castShadow = finish !== "glass" && finish !== "beam";
    m.receiveShadow = true;
    root.add(m);
    temporary.push([m, disposable]);
    return m;
  }
  function turned(x, y, z, profile, color, finish, segments = 56) {
    const slot=turnedSlot++, key=JSON.stringify([segments,profile]);
    let part=turnedParts[slot];
    if(part?.key!==key){
      part?.geometry.dispose();
      const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(Math.max(.0001,r),h)),segments);
      part=turnedParts[slot]={key,geometry};
    }
    return add(part.geometry,x,y,z,color,finish,false);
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
  // Alpha-tested front and back faces share the same punched pattern and cast matching shadows.
  function maskPlate(x,y,z,w,h,depth,color,holes,index) {
    if(wireframe) return plaque(x,y,z,[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],depth,color,"brass",holes);
    if(!masks.has(index)){
      const canvas=document.createElement("canvas"); canvas.width=canvas.height=512;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="white";ctx.fillRect(0,0,512,512);
      ctx.fillStyle="black";ctx.beginPath();
      for(const [u,v,r] of holes){
        const cx=(u/w+.5)*512,cy=(.5-v/h)*512,rx=r*512/w,ry=r*512/h;
        ctx.moveTo(cx+rx,cy);ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);
      }
      ctx.fill();
      const mask=new T.CanvasTexture(canvas);
      const m=new T.MeshPhongMaterial({color,alphaMap:mask,alphaTest:.5,side:T.DoubleSide,shininess:47,specular:0x8b744c});
      masks.set(index,{g:new T.PlaneGeometry(w,h),m,mask});
    }
    const {g,m}=masks.get(index);
    for(const offset of [0,depth]){
      const face=new T.Mesh(g,m);
      face.position.set(x,y,z+offset);face.castShadow=true;
      root.add(face); temporary.push([face,false]);
    }
  }
  function skin(x, y, z, points, indices, color, finish, opacity) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(points.flat(), 3));
    g.setIndex(indices);
    if(opacity)g.setAttribute("color",new T.Float32BufferAttribute(opacity.flatMap(a=>[1,1,1,a]),4));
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
    turnedSlot=0;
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
    maskPlate,
    skin,
    clear,
    glaze,
    reset() {
      clear(false);
      for(const part of turnedParts)part.geometry.dispose();
      turnedParts.length=0;
      for (const g of shapes.values()) g.dispose();
      shapes.clear();
      for(const {g,m,mask} of masks.values()){g.dispose();m.dispose();mask.dispose()}
      masks.clear();
    },
    first: () => temporary[0]?.[0],
  };
}
