import { exhibits } from "./catalog.js";
import {drawers} from "./workshop/drawers.js";
import { stage } from "./stage.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas");
let engine,
  ready,
  active,
  playing = false,
  wire = false,
  last = 0;
function cards() {
  const q = $("search").value.toLowerCase();
  const matches = exhibits.filter((e) =>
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
function reportFrame() {
  if (!engine || !active || !$("metrics").open) return;
  const m = engine.metrics();
  Object.assign($("reading").dataset, m, {submitMs:lastSubmitMs});
  $("reading").textContent = lastSubmitMs.toFixed(2) + " ms CPU-side draw submission · " +
    m.calls + " main-view draw calls · " + m.triangles.toLocaleString() + " submitted triangles · " +
    m.geometries + " renderer geometries · " + (m.wasmBytes / 1024) + " KiB WASM linear memory";
}
$("metrics").ontoggle = reportFrame;
function draw() {
  if (!engine || !active) return;
  const start = performance.now();
  const observation=engine.draw(active.id,+$("time").value/1000,+$("value").value/100,{
    b:+$("edit-b").value/100,c:+$("edit-c").value/100,mode:$("inspect").getAttribute("aria-pressed")==="true"
  });
  $("observation").textContent=observation;
  lastSubmitMs = performance.now() - start;
  reportFrame();
}
async function route() {
  const e = exhibits.find((e) => e.id === Number(location.hash.slice(1)));
  active = e;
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
  $("title").textContent = e.title;
  $("desc").textContent = e.description;
  $("number").textContent = "DRAWER " + String(e.id).padStart(2, "0") + " / 50";
  $("knob").textContent = e.parameter;
  const spec=drawers[e.id];$("b-name").textContent=spec.b;$("c-name").textContent=spec.c;
  $("edit-b").value=$("edit-c").value=50;$("inspect").textContent=spec.mode;
  $("inspect").setAttribute("aria-pressed","false");
  $("prev").href = "#" + exhibits[(i + 49) % 50].id;
  $("next").href = "#" + exhibits[(i + 1) % 50].id;
  $("time").value = 450;
  $("value").value = 48;
  try {
    engine = await (ready ??= stage(canvas));
    if (active !== e) return;
    engine.clear();
    engine.reset();
    engine.wire((wire = false));
    $("wire").setAttribute("aria-pressed", "false");
    draw();
    canvas.dataset.exhibit = e.id;
  } catch (err) {
    $("status").textContent =
      "The miniature needs WebGL 2 and WebAssembly. " + err.message;
    console.error(err);
  }
}
$("inspect").onclick=()=>{$("inspect").setAttribute("aria-pressed",$("inspect").getAttribute("aria-pressed")!=="true");draw()};
$("edit-b").oninput=$("edit-c").oninput=draw;
$("search").oninput = cards;
$("time").oninput = $("value").oninput = draw;
canvas.addEventListener("orbit", draw);
$("left").onclick = () => {
  engine.rotate(-Math.PI / 4);
  draw();
};
$("right").onclick = () => {
  engine.rotate(Math.PI / 4);
  draw();
};
$("wire").onclick = () => {
  engine.wire((wire = !wire));
  $("wire").setAttribute("aria-pressed", wire);
  draw();
};
$("play").onclick = () => {
  playing = !playing;
  $("play").textContent = playing ? "Pause" : "Play";
  last = performance.now();
};
function tick(now) {
  if (active && playing && now - last > 32) {
    $("time").value = (+$("time").value + Math.min(now - last, 100) / 8) % 1001;
    last = now;
    draw();
  }
  requestAnimationFrame(tick);
}
cards();
route();
onhashchange = route;
onresize = draw;
requestAnimationFrame(tick);
