import { details } from "./workshop/details.js";
import * as T from "./assets/three.module.min.js";
import { RoundedBoxGeometry } from "./assets/RoundedBoxGeometry.js";
import { finishMaterial, stageStyle } from "./workshop/finishes.js";
import { lightTent } from "./workshop/studio.js";
import { studioTools } from "./workshop/geometry.js";
import { vesselRadius } from "./workshop/ceramics.js";
import { openingViews } from "./workshop/views.js";
import { exhibit } from "./scenes.js";
export async function stage(canvas) {
  const { instance } = await WebAssembly.instantiate(
    await (await fetch("./assets/curio.wasm")).arrayBuffer(),
  );
  const { radius, pose, carve, profile_edit } = instance.exports;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  const scene = new T.Scene(),
    root = new T.Group(),
    camera = new T.PerspectiveCamera(34, 1, 0.02, 80),
    registrationCamera = new T.OrthographicCamera(-2,2,2,-2,.02,80);
  scene.background = new T.Color(0xe9e4d9);
  scene.add(root);
  lightTent(renderer, scene);
  const studio = studioTools(root);
  let currentId = 0,
    controls = { k: 0.48, b: 0.5, c: 0.5, mode: false };
  const rimLight = new T.DirectionalLight(0xffdfae, 1.65);
  rimLight.position.set(-3, 4, -3);
  scene.add(rimLight);
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  lightSetup();
  function lightSetup() {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
  }

  scene.add(new T.HemisphereLight(0xfff6df, 0x57524c, 1.1));
  const light = new T.DirectionalLight(0xffedd1, 2.7);
  scene.add(light);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = 0.025;
  const screenMaterial=new T.MeshStandardMaterial({color:0xf5eacc,roughness:.96,side:T.DoubleSide});
  const rearScreen=new T.Mesh(new T.PlaneGeometry(3.3,3.35),screenMaterial);
  rearScreen.position.set(0,1.67,-1.36);rearScreen.receiveShadow=true;
  const sideScreen=rearScreen.clone();sideScreen.rotation.y=Math.PI/2;sideScreen.position.set(-1.68,1.67,0);
  scene.add(rearScreen,sideScreen,light.target,rimLight.target);
  const secondProjector=new T.DirectionalLight(0xf6ece0,2.0);secondProjector.position.set(5,1.6,0);secondProjector.target.position.set(0,1.6,0);secondProjector.castShadow=true;secondProjector.shadow.mapSize.set(512,512);
  scene.add(secondProjector,secondProjector.target);
  const floor = new T.Mesh(
    new T.PlaneGeometry(100, 100),
    new T.MeshLambertMaterial({ color: 0xe1daca }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.position.y = -0.19;
  scene.add(floor);
  const baseGeometry = new RoundedBoxGeometry(4.85, 0.13, 3.25, 2, 0.055);
  const base = new T.Mesh(
    baseGeometry,
    new T.MeshLambertMaterial(),
  );
  base.position.y = -0.075;
  base.castShadow = base.receiveShadow = true;
  scene.add(base);
  const trim = new T.Mesh(
    new RoundedBoxGeometry(4.78, 0.045, 3.18, 2, 0.018),
    new T.MeshStandardMaterial({ metalness: 0.48, roughness: 0.39 }),
  );
  trim.position.y = -0.153;
  trim.castShadow = trim.receiveShadow = true;
  scene.add(trim);
  const geos = {
    sliver: new T.BoxGeometry(1,1,1),
    axle: new T.CylinderGeometry(1,1,1,10),
    bead: new T.SphereGeometry(1,10,8),
    box: new RoundedBoxGeometry(1, 1, 1, 1, 0.045),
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
    zoom = 6.5, aim = 1.15;
  let centerX=0,centerZ=0,wideView;
  function leaveDetail(){
    if(wideView){[angle,height,zoom,aim,centerX,centerZ]=wideView;wideView=undefined}
  }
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
      finishMaterial(group.material, c);
      if ([0xc1975d, 0xa28052, 0xc59a53, 0xb78b54].includes(c)) {
        group.material.metalness = 0.63;
        group.material.roughness = 0.29;
      }
      if ([0x393e42, 0x373636].includes(c)) {
        group.material.metalness = 0.45;
        group.material.roughness = 0.39;
      }

      batches.set(key + ":" + c, group);
    }
    obj.position.set(x, y, z);
    obj.rotation.set(0, 0, 0);
    obj.scale.set(w, h, d);
    obj.material = group.material;
    pending = group;
    return obj;
  }
  const box = (x, y, z, w, h, d, c) => emit(Math.min(w,h,d)<.055 ? "sliver" : "box", x,y,z,w,h,d,c);
  const ball = (x, y, z, w, h, d, c) => emit(Math.max(w,h,d)<.09 ? "bead" : "ball", x,y,z,w,h,d,c);
  function rod(a, b, r, c) {
    v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m = emit(
      r < .042 ? "axle" : "rod",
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
  const vessels = [], staticLathes = new Map();
  function lathe(x, z, k, c, scale = 1, distort) {
    const pot = currentId === 3,
      params = x < 0 ? controls : { k, b: 0.5, c: 0.5, edit: profile_edit };
    const profile = (h) =>
      pot ? vesselRadius(radius, h, params) : radius(h, k);
    flush();
    const reusable=pot || currentId===36;
    const signature=reusable ? [k,params.b,params.c,z,scale,c].join("/") : null;
    if(reusable){
      const retained=staticLathes.get(x);
      if(retained?.signature===signature){retained.mesh.material.wireframe=wire;retained.mesh.visible=true;return;}
      if(retained){root.remove(retained.mesh);retained.mesh.geometry.dispose();retained.mesh.material.dispose();}
    }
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
    if (currentId === 46) {
      const index = g.getIndex(),
        pos = g.attributes.position,
        kept = [];
      for (let j = 0; j < index.count; j += 3) {
        const i = index.getX(j),
          ang = Math.atan2(pos.getZ(i), pos.getX(i)),
          h = pos.getY(i);
        if (!(Math.abs(ang) < 0.48 && h > 2.0 + (0.28 * Math.abs(ang)) / 0.48))
          kept.push(i, index.getX(j + 1), index.getX(j + 2));
      }
      g.setIndex(kept);
      g.computeVertexNormals();
    }
    if (pot) {
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++)
        uv.setY(i, Math.min(1, g.attributes.position.getY(i) / 2.3));
    }
    let m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: pot && x < 0 ? 0xffffff : c,
        map: pot && x < 0 ? studio.glaze : null,
        roughness: 0.24,
        wireframe: wire,
      }),
    );
    m.position.set(x, 0, z);
    m.scale.setScalar(scale);
    m.castShadow = true;
    root.add(m);
    if(reusable)staticLathes.set(x,{signature,mesh:m});else vessels.push(m);
  }
  function clear() {
    flush();
    for(const {mesh} of staticLathes.values()){root.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
    staticLathes.clear();
    for (let b of batches.values()) {
      if (b.mesh) {
        root.remove(b.mesh);
        b.mesh.dispose();
      }
      b.material.dispose();
    }
    batches.clear();
    spoonFinish?.dispose();spoonFinish=undefined;
    reflectionKey = undefined;
    preparedKey = undefined;
    studio.reset();
    for (const key of Object.keys(geos))
      if (key.startsWith("ring")) {
        geos[key].dispose();
        delete geos[key];
      }
    root.rotation.set(0, 0, 0);
  }
  let quality={scale:1.7,shadow:1024,probe:128};
  let spoonFinish;
  let reflection, reflectionKey, preparedKey, shot, observation;
  let width = 0,
    heightPixels = 0;
  function draw(id, t, k, extra = {}) {
    const key = JSON.stringify([id, t, k, extra, wire]);
    if (key !== preparedKey) {
      if (currentId !== id) {
        const style = stageStyle(id);
        scene.background.setHex(style.back);
        scene.fog = new T.FogExp2(style.back, 0.053);
        floor.material.color.setHex(style.floor);
        base.material.color.setHex(style.base);
        trim.material.color.setHex(style.lip);
      }
      currentId = id;
      controls = {
        k,
        b: 0.5,
        c: 0.5,
        mode: false,
        edit: profile_edit,
        ...extra,
      };
      studio.clear(wire);
      for (const {mesh} of staticLathes.values()) mesh.visible=false;
      while (vessels.length) {
        let m = vessels.pop();
        root.remove(m);
        m.material.dispose();
        m.geometry.dispose();
      }
      const sheet = document.getElementById("study");
      sheet.hidden = ![3, 35, 40].includes(id);
      if (!sheet.hidden) {
        const ctx = sheet.getContext("2d");
        ctx.clearRect(0, 0, 270, 110);
        ctx.fillStyle = "#244c42";
        ctx.strokeStyle = "#244c42";
        ctx.lineWidth = 3;
        if (id === 40) {
          // The workshop draws the two projections from its actual edited voxel set.
        } else if (id === 3) {
          for (const [cx, param] of [
            [66, k],
            [198, 0.34],
          ]) {
            ctx.beginPath();
            for (let i = 0; i <= 80; i++) {
              let h = i / 80;
              ctx.lineTo(
                cx +
                  vesselRadius(
                    radius,
                    h,
                    cx === 66
                      ? controls
                      : { k: param, b: 0.5, c: 0.5, edit: profile_edit },
                  ) *
                    24,
                83 - 76 * h,
              );
            }
            for (let i = 80; i >= 0; i--) {
              let h = i / 80;
              ctx.lineTo(
                cx -
                  vesselRadius(
                    radius,
                    h,
                    cx === 66
                      ? controls
                      : { k: param, b: 0.5, c: 0.5, edit: profile_edit },
                  ) *
                    24,
                83 - 76 * h,
              );
            }
            ctx.closePath();
            ctx.stroke();
            if (cx === 66)
              for (const h of [0.5, 0.85, 0.12]) {
                ctx.fillStyle = "#ad4b30";
                ctx.beginPath();
                ctx.arc(
                  cx + vesselRadius(radius, h, controls) * 24,
                  83 - 76 * h,
                  4,
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
                ctx.fillStyle = "#244c42";
              }
          }
        } else {
          for (let j = 0; j < 3; j++) {
            const phase = (((Math.floor(t * 12) + j) % 12) / 12) * 2 * Math.PI,
              x = 48 + j * 86;
            const dx = Math.sin(phase) * (7 + 18 * k),
              y = 60 - Math.abs(dx) * 0.34;
            ctx.beginPath();
            ctx.arc(x, y - 24, 7, 0, 2 * Math.PI);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(x, y - 17);
            ctx.lineTo(x, y);
            ctx.lineTo(x + dx, 77);
            ctx.moveTo(x, y);
            ctx.lineTo(x - dx, 77);
            ctx.stroke();
          }
        }
        ctx.font = "bold 13px system-ui";
        ctx.textAlign = "center";
        ctx.fillText(
          id === 40
            ? "HARE                        HERON"
            : id === 3
              ? "EDITED                   REFERENCE"
              : "THREE SUCCESSIVE POSES",
          135,
          102,
        );
      }
      const booth=id===40&&extra.mode;
      rearScreen.visible=sideScreen.visible=secondProjector.visible=booth;
      light.position.set(booth?0:3,booth?1.6:6,booth?5:4);
      light.target.position.set(0,booth?1.6:0,0);
      root.rotation.set(0, 0, 0);
      shot = undefined;
      observation = exhibit(id, t, k, {
        view: (eye, target) => {
          shot = { eye, target };
        },
        projections: (cells) => {
          const ctx = sheet.getContext("2d");
          for (const [x, y, z] of cells) {
            ctx.fillRect(63 + 4 * x, 78 - 4 * y, 4, 4);
            ctx.fillRect(192 + 4 * z, 78 - 4 * y, 4, 4);
          }
        },
        ...instance.exports,
        ...studio,
        controls,
        radius,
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
      renderer.shadowMap.needsUpdate = true;
      preparedKey = key;
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w && h) {
      if (w !== width || h !== heightPixels) {
        renderer.setSize(w, h, false);
        width = w;
        heightPixels = h;
      }
      if (id === 36) {
        reflection ??= new T.CubeCamera(
          0.05,
          20,
          new T.WebGLCubeRenderTarget(quality.probe),
        );
        reflection.position.set(0, 1, 0);
        const vessel = controls.mode ? studio.first() : staticLathes.get(0).mesh;
        if(controls.mode){
          spoonFinish ??= vessel.material.clone();
          spoonFinish.wireframe=wire;
          vessel.material=spoonFinish;
        }
        const key = [t, k, controls.b, controls.c, controls.mode, wire].join(
          "/",
        );
        if (key !== reflectionKey) {
          vessel.visible = false;
          reflection.update(renderer, scene);
          vessel.visible = true;
          renderer.shadowMap.needsUpdate=true;
          reflectionKey = key;
        }
        vessel.material.envMap = reflection.renderTarget.texture;
        vessel.material.metalness = 1;
        vessel.material.roughness = 0.09;
      }
      if(shot || (id===38 && controls.mode))leaveDetail();
      camera.zoom = shot ? openingViews[id][2]/zoom : 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      let dist = zoom * Math.max(1, 1.15 / camera.aspect);
      camera.position.set(
        centerX + dist * Math.sin(angle) * Math.cos(height),
        aim + dist * Math.sin(height),
        centerZ + dist * Math.cos(angle) * Math.cos(height),
      );
      camera.lookAt(centerX, aim, centerZ);
      if (shot) {
        camera.position.fromArray(shot.eye);
        camera.lookAt(...shot.target);
      }
      if(id===38 && controls.mode){
        const half=Math.max(1.48,1.6/camera.aspect);
        registrationCamera.zoom=openingViews[id][2]/zoom;
        registrationCamera.left=-half*camera.aspect;
        registrationCamera.right=half*camera.aspect;
        registrationCamera.top=half;
        registrationCamera.bottom=-half;
        registrationCamera.position.set(0,1.35,6);
        registrationCamera.updateProjectionMatrix();
        renderer.render(scene,registrationCamera);
      } else renderer.render(scene, camera);
    }
    return observation;
  }
  let previous;
  canvas.onpointerdown = (e) => {
    previous = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (previous && !shot && !(currentId===38 && controls.mode)) {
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
    setQuality(next) {
      const ratio = next.scale<1 ? Math.min(devicePixelRatio,1)*next.scale : Math.min(devicePixelRatio,next.scale);
      if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
      if(next.shadow!==quality.shadow){
        for(const [lamp,size] of [[light,next.shadow],[secondProjector,Math.max(512,next.shadow/2)]]){
          lamp.shadow.map?.dispose();lamp.shadow.map=null;
          lamp.shadow.mapSize.set(size,size);
        }
        renderer.shadowMap.needsUpdate=true;
      }
      if(next.probe!==quality.probe && reflection){
        reflection.renderTarget.dispose();reflection=undefined;reflectionKey=undefined;
      }
      quality=next;
    },
    detailActive:()=>Boolean(wideView),
    toggleDetail(id) {
      if(wideView){leaveDetail();return}
      wideView=[angle,height,zoom,aim,centerX,centerZ];
      [,centerX,aim,centerZ,angle,height,zoom]=details[id];
    },
    fixedView() { return Boolean(shot || (currentId===38 && controls.mode)); },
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
    magnify(factor) { zoom = Math.min(13,Math.max(wideView?1.6:3.1, zoom*factor)); },
    reset(id = currentId) {
      wideView=undefined;centerX=centerZ=0;
      [angle,height,zoom,aim] = openingViews[id];
    },
  };
}
