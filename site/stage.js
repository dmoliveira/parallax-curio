import * as T from "./assets/three.module.min.js";
import {lightTent} from "./workshop/studio.js";
import { studioTools } from "./workshop/geometry.js";
import { vesselRadius } from "./workshop/ceramics.js";
import { exhibit } from "./scenes.js";
export async function stage(canvas) {
  const { instance } = await WebAssembly.instantiate(
    await (await fetch("./assets/curio.wasm")).arrayBuffer(),
  );
  const { radius, pose, carve } = instance.exports;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.PerspectiveCamera(34, 1, 0.02, 80);
  scene.background = new T.Color(0xe9e4d9);
  scene.add(root);
  lightTent(renderer,scene);
  const studio=studioTools(root);
  let currentId=0, controls={k:.48,b:.5,c:.5,mode:false};
  const rimLight=new T.DirectionalLight(0xffdfae,1.65);rimLight.position.set(-3,4,-3);scene.add(rimLight);
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  lightSetup();
  function lightSetup(){renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;}

  scene.add(new T.HemisphereLight(0xfff6df, 0x6f6962, 1.55));
  const light = new T.DirectionalLight(0xffe5c1, 3);
  scene.add(light);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = 0.025;
  const floor = new T.Mesh(
    new T.PlaneGeometry(100, 100),
    new T.MeshStandardMaterial({ color: 0xe1daca }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const geos = {
    box: new T.BoxGeometry(),
    ball: new T.SphereGeometry(1, 20, 14),
    rod: new T.CylinderGeometry(1, 1, 1, 20),
    cone: new T.ConeGeometry(1, 1, 32),
  };
  const batches = new Map(),
    obj = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    v = new T.Vector3(),
    material = new T.MeshStandardMaterial({ roughness: 0.5 });
  let pending = null,
    wire = false,
    angle = 0.46,
    height = 0.26,
    zoom = 6.5;
  function flush() {
    if (!pending) return;
    obj.updateMatrix();
    pending.matrices.push(obj.matrix.clone());
    pending = null;
  }
  function emit(key, x, y, z, w, h, d, c) {
    flush();
    let group = batches.get(key + ":" + c);
    if (!group) {
      group = { geometry: geos[key], material: material.clone(), matrices: [] };
      group.material.color.setHex(c);
      if([0xc1975d,0xa28052,0xc59a53,0xb78b54].includes(c)){group.material.metalness=.63;group.material.roughness=.29}
      if([0x393e42,0x373636].includes(c)){group.material.metalness=.45;group.material.roughness=.39}

      batches.set(key + ":" + c, group);
    }
    obj.position.set(x, y, z);
    obj.rotation.set(0, 0, 0);
    obj.scale.set(w, h, d);
    obj.material = group.material;
    pending = group;
    return obj;
  }
  const box = (x, y, z, w, h, d, c) => emit("box", x, y, z, w, h, d, c);
  const ball = (x, y, z, w, h, d, c) => emit("ball", x, y, z, w, h, d, c);
  function rod(a, b, r, c) {
    v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m = emit(
      "rod",
      (a[0] + b[0]) / 2,
      (a[1] + b[1]) / 2,
      (a[2] + b[2]) / 2,
      r,
      v.length(),
      r,
      c,
    );
    m.quaternion.setFromUnitVectors(up, v.normalize());
    return m;
  }
  function ring(x, y, z, r, tube, c, flat) {
    const q = Math.round((tube / r) * 100) / 100,
      key = "ring" + q;
    if (!geos[key]) geos[key] = new T.TorusGeometry(1, q, 7, 40);
    let m = emit(key, x, y, z, r, r, r, c);
    if (flat) m.rotation.x = Math.PI / 2;
    return m;
  }
  const vessels = [];
  function lathe(x,z,k,c,scale=1,distort) {
    const pot=currentId===3,params=x<0?controls:{k,b:.5,c:.5};
    const profile=h=>pot?vesselRadius(radius,h,params):radius(h,k);
    flush();
    const pts = [];
    for (let j = 0; j <= 40; j++) {
      let h = j / 40;
      pts.push(new T.Vector2(profile(h), h * 2.3));
    }
    pts.push(new T.Vector2(profile(1) - 0.055, 2.3));
    for (let i = 40; i >= 0; i--)
      pts.push(new T.Vector2(pts[i].x - 0.055, 0.06 + (i / 40) * 2.2));
    let g = new T.LatheGeometry(pts, 64);
    if (distort) {
      let pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let X = pos.getX(i),
          Z = pos.getZ(i),
          f = distort(pos.getY(i) / 2.3, Math.atan2(X, Z));
        pos.setXYZ(i, X * f, pos.getY(i), Z * f);
      }
      g.computeVertexNormals();
    }
    if(pot){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,Math.min(1,g.attributes.position.getY(i)/2.3))}
    let m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: pot&&x<0?0xffffff:c,
        map:pot&&x<0?studio.glaze:null,
        roughness: 0.24,
        wireframe: wire,
      }),
    );
    m.position.set(x, 0, z);
    m.scale.setScalar(scale);
    m.castShadow = true;
    root.add(m);
    vessels.push(m);
  }
  function clear() {
    flush();
    for (let b of batches.values()) {
      if (b.mesh) {
        root.remove(b.mesh);
        b.mesh.dispose();
      }
      b.material.dispose();
    }
    batches.clear();
    root.rotation.set(0, 0, 0);
  }
  let reflection;
  let width = 0, heightPixels = 0;
  function draw(id,t,k,extra={}) {
    currentId=id;controls={k,b:.5,c:.5,mode:false,...extra};studio.clear(wire);
    while (vessels.length) {
      let m = vessels.pop();
      root.remove(m);
      m.material.dispose();
      m.geometry.dispose();
    }
    const sheet = document.getElementById("study");
    sheet.hidden = ![3,35,40].includes(id);
    if (!sheet.hidden) {
      const ctx = sheet.getContext("2d");
      ctx.clearRect(0,0,270,110);
      ctx.fillStyle="#244c42";ctx.strokeStyle="#244c42";ctx.lineWidth=3;
      if(id===40){
        for(let x=-8;x<=8;x++)for(let y=0;y<19;y++)for(let z=-8;z<=8;z++)
          if(carve(x,y,z,k)){ctx.fillRect(63+4*x,78-4*y,4,4);ctx.fillRect(192+4*z,78-4*y,4,4)}
      } else if(id===3){
        for(const [cx,param] of [[66,k],[198,.34]]){
          ctx.beginPath();
          for(let i=0;i<=80;i++){let h=i/80;ctx.lineTo(cx+vesselRadius(radius,h,cx===66?controls:{k:param,b:.5,c:.5})*24,83-76*h)}
          for(let i=80;i>=0;i--){let h=i/80;ctx.lineTo(cx-vesselRadius(radius,h,cx===66?controls:{k:param,b:.5,c:.5})*24,83-76*h)}
          ctx.closePath();ctx.stroke()
        }
      } else {
        for(let j=0;j<3;j++){
          const phase=(Math.floor(t*12)+j)%12/12*2*Math.PI, x=48+j*86;
          const dx=Math.sin(phase)*(7+18*k), y=60-Math.abs(dx)*.34;
          ctx.beginPath();ctx.arc(x,y-24,7,0,2*Math.PI);ctx.fill();
          ctx.beginPath();ctx.moveTo(x,y-17);ctx.lineTo(x,y);ctx.lineTo(x+dx,77);
          ctx.moveTo(x,y);ctx.lineTo(x-dx,77);ctx.stroke()
        }
      }
      ctx.font="bold 13px system-ui";ctx.textAlign="center";
      ctx.fillText(id===40?"HARE                        HERON":id===3?"EDITED                   REFERENCE":"THREE SUCCESSIVE POSES",135,102)
    }
    light.position.set(3, 6, 4);
    root.rotation.set(0, 0, 0);
    let shot;const observation=exhibit(id, t, k, {
      view:(eye,target)=>{shot={eye,target}},
      ...studio,controls,radius,
      box,
      ball,
      rod,
      ring,
      lathe,
      pose,
      carve,
      root,
      light,
      wedge: (x, y, z, r, h, c, cyl) =>
        emit(cyl ? "rod" : "cone", x, y, z, r, h, r, c),
    });
    flush();
    for (const b of batches.values()) {
      const n = b.matrices.length;
      if (!b.mesh || b.mesh.instanceMatrix.count < n) {
        if (b.mesh) {
          root.remove(b.mesh);
          b.mesh.dispose();
        }
        b.mesh = new T.InstancedMesh(
          b.geometry,
          b.material,
          Math.max(16, n * 2),
        );
        b.mesh.castShadow = true;
        b.mesh.frustumCulled = false;
        root.add(b.mesh);
      }
      b.mesh.count = n;
      b.matrices.forEach((m, i) => b.mesh.setMatrixAt(i, m));
      b.matrices.length = 0;
      b.mesh.instanceMatrix.needsUpdate = true;
      b.material.wireframe = wire;
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w && h) {
      if (w !== width || h !== heightPixels) {
        renderer.setSize(w, h, false);
        width = w;
        heightPixels = h;
      }
      if (id === 36 && vessels.length) {
        reflection ??= new T.CubeCamera(.05, 20, new T.WebGLCubeRenderTarget(128));
        reflection.position.set(0, 1, 0);
        const vessel = vessels[0];
        vessel.visible = false;
        reflection.update(renderer, scene);
        vessel.visible = true;
        vessel.material.envMap = reflection.renderTarget.texture;
        vessel.material.metalness = 1;
        vessel.material.roughness = .09;
      }
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      let dist = zoom * Math.max(1, 1.15 / camera.aspect);
      camera.position.set(
        dist * Math.sin(angle) * Math.cos(height),
        1.1 + dist * Math.sin(height),
        dist * Math.cos(angle) * Math.cos(height),
      );
      camera.lookAt(0, 1.15, 0);
      if(shot){camera.position.fromArray(shot.eye);camera.lookAt(...shot.target)}
      renderer.render(scene, camera);
    }
    return observation
  }
  let previous;
  canvas.onpointerdown = (e) => {
    previous = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (previous) {
      angle -= (e.clientX - previous[0]) * 0.012;
      height = Math.max(
        -0.06,
        Math.min(1.45, height + (e.clientY - previous[1]) * 0.009),
      );
      previous = [e.clientX, e.clientY];
      canvas.dispatchEvent(new Event("orbit"));
    }
  };
  canvas.onpointerup = canvas.onpointercancel = () => (previous = null);
  return {
    metrics() {
      return {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        geometries: renderer.info.memory.geometries,
        wasmBytes: instance.exports.memory.buffer.byteLength,
      };
    },
    draw,
    clear,
    wire(v) {
      wire = v;
    },
    rotate(v) {
      angle += v;
    },
    reset() {
      height = 0.26;
      angle = 0.46;
      zoom = 6.5;
    },
  };
}
