// Build the static report from the preserved benchmark samples.
import fs from "node:fs";
import { exhibits } from "../site/catalog.js";
const dir = "site/metrics/runs/display-v5/";
const rows = (name) =>
  fs
    .readFileSync(dir + name + ".jsonl", "utf8")
    .trim()
    .split("\n")
    .map(JSON.parse);
const metal = rows("metal"),
  host = rows("software"),
  sweep = rows("playback");
const pct = (v, q) => [...v].sort((a, b) => a - b)[Math.ceil(v.length * q) - 1];
const fmt = (v) => v.toFixed(2);
const frame = (r) =>
  pct(
    r.samples.map((a) => a[1]),
    0.5,
  );
const high = (id, variant) =>
  host.find((r) => r.id === id && r.variant === variant && r.preset === "High");
const catalog = [...exhibits].sort((a, b) => a.id - b.id);
const link = (id) =>
  '<a href="../#' + id + '">' + catalog[id - 1].title + "</a>";
const streak = (v) =>
  v.reduce(
    ([max, run], n) => {
      const len = n > 1000 / 60 ? run + 1 : 0;
      return [Math.max(max, len), len];
    },
    [0, 0],
  )[0];
const table = (headers, items) =>
  '<div class="scroll"><table><thead><tr>' +
  headers.map((v) => "<th>" + v + "</th>").join("") +
  "</tr></thead><tbody>" +
  items
    .map(
      (cols) =>
        "<tr>" + cols.map((v) => "<td>" + v + "</td>").join("") + "</tr>",
    )
    .join("") +
  "</tbody></table></div>";
if (
  sweep.length !== 50 ||
  !catalog.every((e) => high(e.id, "current") && high(e.id, "reference"))
)
  throw Error("Incomplete coverage");
const all = sweep.flatMap((r) => r.frames);
const native = table(
  [
    "Workshop",
    "Version",
    "Preset",
    "Submit ms¹",
    "Work + sync ms¹",
    "Pose p50",
    "p95",
    "p99",
    "Worst ms",
    "Longest run >16.67 ms",
  ],
  metal.map((r) => {
    const samples = r.playback.frames;
    return [
      link(r.id),
      r.variant === "reference" ? "v0.4" : "v0.5",
      r.preset,
      fmt(
        pct(
          r.samples.map((a) => a[0]),
          0.5,
        ),
      ),
      fmt(frame(r)),
      ...[0.5, 0.95, 0.99, 1].map((q) => fmt(pct(samples, q))),
      streak(samples),
    ];
  }),
);
const faster=catalog.filter(e=>frame(high(e.id,"current"))<frame(high(e.id,"reference"))).length;
const lighthouseBefore=frame(high(2,"reference")), lighthouseAfter=frame(high(2,"current"));
const collection = table(
  [
    "Workshop",
    "v0.4 sync ms",
    "v0.5 sync ms",
    "Difference",
    "Metal pose p50",
    "p95",
    "p99",
    "Worst ms",
    "Longest run >16.67 ms",
  ],
  catalog.map((e) => {
    const a = frame(high(e.id, "reference")),
      b = frame(high(e.id, "current")),
      v = sweep.find((r) => r.id === e.id).frames;
    return [
      link(e.id),
      fmt(a),
      fmt(b),
      (b > a ? "+" : "") + fmt(b - a),
      ...[0.5, 0.95, 0.99, 1].map((q) => fmt(pct(v, q))),
      streak(v),
    ];
  }),
);
const clock = metal
  .filter((r) => r.clockReplay)
  .map((r) => r.clockReplay.at(-1));
const approach = fs.existsSync(dir + "desktop.jsonl")
  ? table(
      ["Workshop", "Preset", "Canvas pixels", "p50", "p95", "p99", "Worst ms", "JS heap MiB"],
      rows("desktop").map((r) => [
        link(r.id),
        r.preset,
        r.width + " × " + r.height,
        ...[0.5, 0.95, 0.99, 1].map((q) => fmt(pct(r.frames, q))),
        fmt(r.heap.usedSize/1048576),
      ]),
    )
  : "";
fs.writeFileSync(
  "site/metrics/index.html",
  `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Studio playback · Parallax Curio</title><link rel="stylesheet" href="../style.css"><link rel="stylesheet" href="report.css"><style>.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.pair figure{margin:0}.pair img{display:block;width:100%;height:auto}.pair figcaption{padding:.45rem 0}.scroll{max-height:62vh}main>h2{margin-top:2rem}@media(max-width:560px){.pair{grid-template-columns:1fr}}</style></head>
<body><header><a href="../">Parallax Curio</a><nav><a href="perspective.html">Perspective &amp; porcelain</a><a href="details.html">Detail timings</a><a href="../#collection">Workshops</a><a href="v0.4.html">Previous notebook</a></nav></header><main>
<h1>Studio playback</h1><p>All 50 workshops on an Apple M5 Pro. Across the warmed 480 × 360 High playback samples, the median interval between changed poses was <strong>${fmt(pct(all, 0.5))} ms</strong>. The 95th percentile was ${fmt(pct(all, 0.95))} ms and the worst interval was ${fmt(pct(all, 1))} ms.</p>
<h2>The lighthouse at the same pose</h2><div class="pair"><figure><img src="runs/display-v5/reference-2.png" alt="Earlier lighthouse with flat triangular beams"><figcaption>v0.4</figcaption></figure><figure><img src="runs/display-v5/current-2.png" alt="Revised coastal lighthouse with a jetty, lens supports and fading light"><figcaption>v0.5 · <a href="../#2">Open the lighthouse</a></figcaption></figure></div>
<h2>Playback under load</h2><p>We replayed 40 callbacks spaced 200 ms apart from the start of the pottery timeline. After eight seconds the old player reached ${(clock[0] / 10).toFixed(1)}%. The revised player completed the loop and returned to ${(clock[1] / 10).toFixed(1)}%.</p>
<h2>Three matched hardware replays</h2><p>Apple M5 Pro, headless Chromium using ANGLE Metal. High renders 480 × 360 pixels, Low renders 336 × 251. The fixed route warms eight frames, then records 90 poses. A separate Play-button pass measures intervals between changed slider poses without forced GPU synchronization. ¹ Median milliseconds.</p>${native}
${approach ? "<h2>Desktop-size player</h2><p>1440 × 900 browser viewport, device pixel ratio 2. The canvas sizes reflect the actual gallery layout and the applied High or Low setting.</p>" + approach : ""}
<h2>All 50 workshops</h2><p>${faster} of 50 had a lower median synchronized software-render time. The revised lighthouse took ${fmt(lighthouseAfter)} ms versus ${fmt(lighthouseBefore)} ms in v0.4.</p><p>The first three timing columns compare the two versions using synchronized pixel reads on hosted Chromium with SwiftShader, five poses per drawer and 90 in the three detailed studies. The remaining columns measure real-time playback in v0.5 on Metal at 480 × 360. Each visit warms six changed poses before sampling up to 60. Times describe submitted poses. Display scanout and physical input latency require separate measurement.</p>${collection}
<h2>Inspection at phone width</h2><div class="pair"><figure><img loading="lazy" src="runs/display-v5/cue-38-Low.png" alt="Resolved pinhole portrait at Low"><figcaption>Pinhole registration · Low</figcaption></figure><figure><img loading="lazy" src="runs/display-v5/cue-38-High.png" alt="Resolved pinhole portrait at High"><figcaption>Pinhole registration · High</figcaption></figure></div><p><a href="runs/display-v5/display-mobile.png">Display controls at 390 CSS pixels</a> · <a href="runs/display-v5/cue-36-High.png">Inspect the spoon and its reflection</a></p>
<h2>Reading the frame budget</h2><p>At 60 Hz one refresh takes 16.67 ms. Browser timestamps round to fractions of a millisecond, so consecutive 16.7 ms samples can count as over budget even during regular 60 Hz playback. Inspect the percentiles and worst hitches alongside the run lengths. Cold navigation and initialization are recorded separately in the raw data.</p>
<p class="downloads"><a href="runs/display-v5/metal.jsonl">Matched Metal runs</a><a href="runs/display-v5/playback.jsonl">Hardware playback sweep</a><a href="runs/display-v5/desktop.jsonl">Desktop playback and heap</a><a href="runs/studio-v5/drawers.jsonl">Lighthouse and reflection scene measurements</a><a href="runs/display-v5/software.jsonl">Hosted software runs</a><a href="runs/display-v5/environment.json">Environment and source revisions</a><a href="v0.4.html">Compiler, memory and previous measurements</a></p></main></body></html>`,
);
