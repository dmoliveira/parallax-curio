import { exhibits } from "../catalog.js";
const $ = (id) => document.getElementById(id),
  median = (values) =>
    values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
async function load(path) {
  const r = await fetch("./runs/" + path);
  if (!r.ok) throw Error(path + " is unavailable");
  return new Map(
    (await r.text())
      .trim()
      .split("\n")
      .map(JSON.parse)
      .map((d) => [d.id, d]),
  );
}
const edition=document.documentElement.dataset.edition || "3";
const columns = {
  render: [
    ["frame", "Frame + sync ms", 1],
    ["old", edition==="4" ? "v0.3 ms" : "v0.2 ms", 1],
    ["change", "Difference ms", 1],
    ["submit", "Submission ms", 2],
    ["tri", "Triangles", 0],
    ["calls", "Draw calls", 0],
    ["heap", "JS heap MiB", 2],
  ],
  logic: [
    ["time", "Scene µs", 1],
    ["first", "First scene ms", 2],
    ["cpu", "CPU µs", 0],
    ["rss", "Peak RSS MiB", 1],
    ["js", "JS heap MiB", 2],
    ["init", "WASM init ms", 2],
    ["blood", "Blood calls", 0],
    ["shapes", "Geometry requests", 0],
  ],
  checks: [
    ["seconds", "Browser check s", 2],
    ["captures", "Measured frames", 0],
    ["image", "Preview KiB", 1],
  ],
};
const descriptions = {
  render:
    "Fresh Chromium contexts with SwiftShader. Frame and submission times are medians across five fixed poses. Geometry counts use the middle pose.",
  logic:
    "Each worker constructs the scene with the shipped Blood kernel and a counting graphics adapter. Three poses follow the first evaluation. Blood calls and geometry requests use the middle pose.",
  checks: edition==="4" ? "Each browser check exercises the three edits, inspection view, wireframe, pinned measurement, named example, zoom and reset before capturing the preview." :
    "Checks include each drawer’s editable controls, inspection mode, wireframe, pin, reset, and a capture from its opening pose.",
};
try {
  const [current, reference, local] = await Promise.all(
    [
      `render-v${edition}/current.jsonl`,
      `render-v${edition}/reference.jsonl`,
      `workshop-v${edition}/drawers.jsonl`,
    ].map(load),
  );
  const data = exhibits.map((e) => {
    const d = current.get(e.id),
      r = reference.get(e.id),
      s = local.get(e.id),
      middle = d.samples[2],
      frame = median(d.samples.map((v) => v.syncedMs)),
      old = median(r.samples.map((v) => v.syncedMs));
    return {
      ...e,
      frame,
      old,
      change: frame - old,
      submit: median(d.samples.map((v) => v.submitMs)),
      tri: middle.triangles,
      calls: middle.drawCalls,
      heap: d.heap.usedSize / 1048576,
      time: median(s.samples.map((v) => v.wallMs)) * 1000,
      first: s.firstEvaluation.wallMs,
      cpu: median(s.samples.map((v) => v.cpuUs)),
      rss: s.peakProcessRssKiB / 1024,
      js: s.heapUsedBytes / 1048576,
      init: s.initMs,
      blood: Object.values(s.samples[1].calls).reduce((a, b) => a + b, 0),
      shapes: s.samples[1].shapes,
      seconds: d.verificationMs / 1000,
      captures: d.samples.length,
      image: d.previewBytes / 1024,
    };
  });
  $("capacity").textContent =
    local.get(3).wasmMemoryBytes.toLocaleString() + " B linear memory";
  function rows() {
    const q = $("search").value.toLowerCase().trim(),
      which = $("order").value,
      matched = data.filter(
        (d) => !q || d.title.toLowerCase().includes(q) || String(d.id) === q,
      );
    $("count").textContent = matched.length + " of " + data.length + " drawers";
    $("rows").replaceChildren();
    for (const d of matched.toSorted((a, b) =>
      which === "id" ? a.id - b.id : b[which] - a[which],
    )) {
      const row = $("rows").insertRow(),
        a = document.createElement("a"),
        img = document.createElement("img");
      img.src = "../thumbs/" + d.id + ".webp";
      img.alt = "";
      img.loading = "lazy";
      img.className = "mini";
      a.href = "../#" + d.id;
      a.append(img, d.id + " · " + d.title);
      row.insertCell().append(a);
      for (const [key, , places] of columns[$("view").value]) {
        const td = row.insertCell(),
          n = d[key];
        td.textContent =
          (key === "change" && n > 0 ? "+" : "") +
          n.toLocaleString(undefined, {
            minimumFractionDigits: places,
            maximumFractionDigits: places,
          });
        if (key === "change") td.className = n > 0 ? "increase" : "decrease";
      }
    }
  }
  function view() {
    const name = $("view").value;
    $("method").textContent = descriptions[name];
    $("head").innerHTML = ["Drawer", ...columns[name].map((c) => c[1])]
      .map((s) => "<th>" + s + "</th>")
      .join("");
    $("order").replaceChildren(
      new Option("Drawer number", "id"),
      ...columns[name].map(([k, s]) => new Option(s, k)),
    );
    rows();
  }
  $("view").onchange = view;
  $("search").oninput = $("order").onchange = rows;
  view();
} catch (err) {
  $("method").textContent =
    "Measurement data could not be loaded. " + err.message;
}
