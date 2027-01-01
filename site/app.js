import { details } from "./workshop/details.js";
import { setupQuality } from "./quality.js";
import { examples } from "./workshop/examples.js";
import { openingPose } from "./workshop/views.js";
import { exhibits } from "./catalog.js";
import { briefs } from "./workshop/briefs.js";
import { drawers } from "./workshop/drawers.js";

const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
let engine,
  ready,
  active,
  playing = false,
  wire = false,
  playbackStart = 0,
  initialPhase = 0,
  playbackRate = 1,
  timer = 0;
function cards() {
  const q = $("search").value.toLowerCase();
  const section=$("section").value;
  const matches = exhibits.filter((e) => (section===""||Math.floor((e.id-1)/10)===Number(section)) &&
    (e.title + " " + e.description).toLowerCase().includes(q),
  );
  $("cards").innerHTML =
    matches
      .map(
        (e) =>
          `<a class="card" href="#${e.id}"><img loading="lazy" src="./thumbs/${e.id}.webp" alt=""><small>DRAWER ${String(e.id).padStart(2, "0")}</small><h3>${e.title}</h3></a>`,
      )
      .join("") || "No matching exhibits.";
}
let lastSubmitMs = 0;
const editStates = new Map();
let anchor;
function reportFrame() {
  if (!engine || !active || !$("metrics").open) return;
  const m = engine.metrics();
  Object.assign($("reading").dataset, m, { submitMs: lastSubmitMs });
  $("reading").textContent =
    lastSubmitMs.toFixed(2) +
    " ms CPU-side draw submission · " +
    m.calls +
    " main-view draw calls · " +
    m.triangles.toLocaleString() +
    " submitted triangles · " +
    m.geometries +
    " renderer geometries · " +
    m.wasmBytes / 1024 +
    " KiB WASM linear memory";
}
$("metrics").ontoggle = reportFrame;
function draw() {
  if (!engine || !active) return;
  const start = performance.now();
  for(const id of ["value","edit-b","edit-c","time"])
    $(id+"-read").textContent=(id==="time"?Math.round(+$(id).value/10):$(id).value)+"%";
  const observation = engine.draw(
    active.id,
    +$("time").value / 1000,
    +$("value").value / 100,
    {
      b: +$("edit-b").value / 100,
      c: +$("edit-c").value / 100,
      anchor,
      mode: $("inspect").getAttribute("aria-pressed") === "true",
    },
  );
  $("left").disabled=$("right").disabled=engine.fixedView();
  const close=$("detail-view");
  close.disabled=engine.fixedView();
  close.setAttribute("aria-pressed",String(engine.detailActive()));
  close.textContent=engine.detailActive()?"Return to wide view":"Close-up · "+details[active.id][0];
  $("observation").textContent = observation;
  lastSubmitMs = performance.now() - start;
  reportFrame();
}
async function route() {
  const routeMatch=location.hash.match(/^#(\d+)(\/detail)?$/);
  const e=routeMatch && exhibits.find(entry=>entry.id===Number(routeMatch[1]));
  if (active) {
    editStates.set(active.id, {
      values: ["value", "edit-b", "edit-c", "time"].map((id) => $(id).value),
      mode: $("inspect").getAttribute("aria-pressed"),
      anchor,
    });
  }
  active = e;
  $("status").textContent = "";
  $("pinned").hidden = true;
  $("pinned").querySelector("img").removeAttribute("src");
  anchor = undefined;
  playing = false;
  $("play").textContent = "Play";
  $("home").hidden = !!e;
  $("detail").hidden = !e;
  if (!e) {
    if (location.hash === "#collection")
      requestAnimationFrame(() => $("collection").scrollIntoView());
    return;
  }
  window.scrollTo(0, 0);
  let i = exhibits.indexOf(e);
  $("study").classList.toggle("editable", e.id === 3);
  $("title").textContent = e.title;
  $("desc").textContent = e.description;
  $("brief").textContent = briefs[e.id - 1];
  $("number").textContent = "DRAWER " + String(e.id).padStart(2, "0") + " / 50";
  $("knob").textContent = e.parameter;
  $("example").textContent=examples[e.id].label+" →";
  const spec = drawers[e.id];
  $("b-name").textContent = spec.b;
  $("c-name").textContent = spec.c;
  $("edit-b").value = $("edit-c").value = 50;
  $("inspect").textContent = spec.mode;
  $("inspect").setAttribute("aria-pressed", "false");
  $("prev").href = "#" + exhibits[(i + 49) % 50].id;
  $("next").href = "#" + exhibits[(i + 1) % 50].id;
  $("prev").textContent="← "+exhibits[(i+49)%50].title;
  $("next").textContent=exhibits[(i+1)%50].title+" →";
  $("time").value = Math.round(openingPose[e.id] * 1000);
  $("value").value = 48;
  const remembered = editStates.get(e.id);
  if (remembered) {
    ["value", "edit-b", "edit-c", "time"].forEach(
      (id, i) => ($(id).value = remembered.values[i]),
    );
    $("inspect").setAttribute("aria-pressed", remembered.mode);
    anchor = remembered.anchor;
  }
  try {
    engine = await (ready ??= import("./stage.js").then(m=>m.stage(canvas)));
    if (active !== e) return;
    engine.setQuality(displaySettings);
    engine.clear();
    engine.reset(e.id);
    engine.wire((wire = false));
    $("wire").setAttribute("aria-pressed", "false");
    if(routeMatch[2]){
      $("inspect").setAttribute("aria-pressed","false");
      engine.toggleDetail(e.id);
    }
    draw();
    canvas.dataset.exhibit = e.id;
  } catch (err) {
    ready=undefined;
    $("status").textContent =
      "The miniature needs WebGL 2 and WebAssembly. " + err.message;
    console.error(err);
  }
}
$("detail-view").onclick=()=>{if(engine && active && !engine.fixedView()){engine.toggleDetail(active.id);draw()}};
$("pin").onclick = () => {
  if (!engine) return;
  $("pinned").querySelector("img").src = canvas.toDataURL("image/webp", 0.88);
  $("pin-note").textContent = $("observation").textContent;
  $("pinned").hidden = false;
};
$("dismiss").onclick = () => {
  $("pinned").hidden = true;
  $("pinned").querySelector("img").removeAttribute("src");
};
$("reset").onclick = () => {
  if (!engine) return;
  anchor = undefined;
  $("value").value = 48;
  $("edit-b").value = $("edit-c").value = 50;
  $("time").value = Math.round(openingPose[active.id] * 1000);
  playing = false;
  $("play").textContent = "Play";
  $("inspect").setAttribute("aria-pressed", "false");
  engine.reset(active.id);
  engine.wire((wire = false));
  $("wire").setAttribute("aria-pressed","false");
  draw();
};
$("example").onclick = () => {
  if(!active || !engine) return;
  const sample=examples[active.id];
  playing=false;
  cancelAnimationFrame(timer);
  $("play").textContent="Play";
  $("time").value=sample.time;
  $("value").value=sample.k;
  $("edit-b").value=sample.b;
  $("edit-c").value=sample.c;
  anchor={k:sample.k/100,b:sample.b/100};
  $("inspect").setAttribute("aria-pressed",String(sample.mode));
  engine.reset(active.id);
  draw();
};
$("inspect").onclick = () => {
  if ($("inspect").getAttribute("aria-pressed") === "false") {
    anchor = { k: +$("value").value / 100, b: +$("edit-b").value / 100 };
  }
  $("inspect").setAttribute(
    "aria-pressed",
    $("inspect").getAttribute("aria-pressed") !== "true",
  );
  draw();
};
$("edit-b").oninput = $("edit-c").oninput = draw;
$("section").onchange=cards;
$("search").oninput = cards;
$("value").oninput = draw;
$("time").oninput = () => { initialPhase=+$("time").value; playbackStart=performance.now(); draw(); };
canvas.addEventListener("orbit", draw);
for(const [id,factor] of [["closer",.84],["farther",1/.84]]) $(id).onclick=()=>{if(engine){engine.magnify(factor);draw()}};

$("left").onclick = () => {
  if(!engine)return;engine.rotate(-Math.PI / 4);
  draw();
};
$("right").onclick = () => {
  if(!engine)return;engine.rotate(Math.PI / 4);
  draw();
};
$("wire").onclick = () => {
  if(!engine)return;engine.wire((wire = !wire));
  $("wire").setAttribute("aria-pressed", wire);
  draw();
};
$("play").onclick = () => {
  playing = !playing;
  $("play").textContent = playing ? "Pause" : "Play";
  playbackStart = performance.now();
  initialPhase = +$("time").value;
  cancelAnimationFrame(timer);
  if (playing) timer = requestAnimationFrame(tick);
};
function phaseAt(now) {
  const offset = Math.max(0,now-playbackStart)*playbackRate/8;
  return ((initialPhase+offset)%1000+1000)%1000;
}
$("play-rate").onchange = () => {
  const now = performance.now();
  initialPhase = playing ? phaseAt(now) : Number($("time").value);
  playbackStart = now;
  playbackRate = Number($("play-rate").value);
  if (playing) {
    $("time").value = initialPhase;
    draw();
  }
};
function tick(now) {
  if (active && playing) {
    $("time").value = phaseAt(now);
    draw();
  }
  if (playing && active) timer = requestAnimationFrame(tick);
}
let displaySettings;
setupQuality(state=>{displaySettings=state;if(engine){engine.setQuality(state);draw()}},()=>{
  playing=false; cancelAnimationFrame(timer); $("play").textContent="Play";
});
cards();
route();
onhashchange = route;
onresize = draw;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    playing = false;
    cancelAnimationFrame(timer);
    $("play").textContent = "Play";
  }
});

// Drag one of the three profile handles. The corresponding range is also keyboard accessible.
let handle;
$("study").onpointerdown = (e) => {
  if (active?.id !== 3) return;
  const r = e.target.getBoundingClientRect(),
    x = ((e.clientX - r.left) * 270) / r.width,
    y = ((e.clientY - r.top) * 110) / r.height;
  if (x > 124 || y > 90) return;
  const nearest = [
    [0.5, "value"],
    [0.85, "edit-b"],
    [0.12, "edit-c"],
  ].sort(
    (a, b) => Math.abs(y - (83 - 76 * a[0])) - Math.abs(y - (83 - 76 * b[0])),
  )[0];
  handle = { id: nearest[1], x: e.clientX, value: +$(nearest[1]).value };
  e.target.setPointerCapture(e.pointerId);
};
$("study").onpointermove = (e) => {
  if (handle) {
    $(handle.id).value = handle.value + (e.clientX - handle.x) * 1.7;
    draw();
  }
};
$("study").onpointerup = $("study").onpointercancel = () =>
  (handle = undefined);
