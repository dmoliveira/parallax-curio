export const profiles = {
  Low: { scale: 0.7, shadow: 512, probe: 64 },
  Medium: { scale: 1, shadow: 512, probe: 96 },
  High: { scale: 1.7, shadow: 1024, probe: 128 },
  Ultra: { scale: 2, shadow: 2048, probe: 256 },
};
const key = "parallax-curio-display-v1";
const defaults = () => ({ preset: "High", ...profiles.High, largeType: false });
function validate(raw) {
  if (!raw || typeof raw !== "object") return defaults();
  const preset = Object.hasOwn(profiles, raw.preset) ? raw.preset : "Custom";
  const source = profiles[preset] || raw;
  return Object.fromEntries([
    ["preset", preset],
    ["largeType", raw.largeType === true],
    ...Object.keys(profiles.High).map((name) => [
      name,
      Object.values(profiles).some((p) => p[name] === source[name])
        ? source[name]
        : profiles.High[name],
    ]),
  ]);
}
export function setupQuality(apply, pause) {
  let saved = defaults(),
    lastCustom = { ...profiles.High },
    draftCustom;
  try {
    const raw = JSON.parse(localStorage.getItem(key));
    saved = validate(raw);
    lastCustom = validate({ ...raw?.custom, preset: "Custom" });
    if (saved.preset === "Custom") lastCustom = { ...saved };
  } catch {}
  const el = (id) => document.getElementById(id),
    dialog = el("quality-panel");
  function display(state) {
    el("preset").value = state.preset;
    for (const name of ["scale", "shadow", "probe"])
      el(name).value = String(state[name]);
    el("large-type").checked = state.largeType;
  }
  function activate() {
    document.documentElement.classList.toggle("large-type", saved.largeType);
    apply(saved);
  }
  el("quality-open").onclick = () => {
    pause();
    draftCustom = { ...lastCustom };
    display(saved);
    dialog.showModal();
  };
  el("preset").onchange = () => {
    const p = el("preset").value;
    display({
      ...(profiles[p] || draftCustom),
      preset: p,
      largeType: el("large-type").checked,
    });
  };
  for (const name of ["scale", "shadow", "probe"])
    el(name).onchange = () => {
      el("preset").value = "Custom";
      draftCustom = Object.fromEntries(
        ["scale", "shadow", "probe"].map((n) => [n, +el(n).value]),
      );
    };
  el("quality-default").onclick = () =>
    display({ ...defaults(), largeType: el("large-type").checked });
  el("quality-cancel").onclick = () => dialog.close();
  el("quality-form").onsubmit = (e) => {
    e.preventDefault();
    saved = validate({
      preset: el("preset").value,
      scale: +el("scale").value,
      shadow: +el("shadow").value,
      probe: +el("probe").value,
      largeType: el("large-type").checked,
    });
    lastCustom = saved.preset === "Custom" ? { ...saved } : { ...draftCustom };
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ ...saved, custom: lastCustom }),
      );
    } catch {}
    dialog.close();
    activate();
  };
  activate();
}
