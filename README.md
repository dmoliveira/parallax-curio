# 🗄️ Parallax Curio

[![Gallery](https://img.shields.io/badge/Open_the_gallery-GitHub_Pages-204e44)](https://dmoliveira.github.io/parallax-curio/) [![Gallery deployment](https://github.com/dmoliveira/parallax-curio/actions/workflows/pages.yml/badge.svg)](https://github.com/dmoliveira/parallax-curio/actions/workflows/pages.yml) [![Release](https://img.shields.io/github/v/release/dmoliveira/parallax-curio)](https://github.com/dmoliveira/parallax-curio/releases)

![Illustrated cabinet of ceramic, brass, paper and stone miniatures](site/assets/cabinet.jpg)

Fifty browser-based miniatures about shape, mechanisms, material and time. Fold a lamp, scrub a theater crank, or rotate a carved volume until a second silhouette appears. Every drawer has a direct link, three editable parameters, a reversible timeline, an inspection mode and a result you can pin for comparison. Each workshop opens with a camera angle chosen for the model. Its named example moves the controls to a second editable state.

## 🔎 Detail studies

[Browse fifty close-ups from the models](https://dmoliveira.github.io/parallax-curio/details/). Open a thumbnail to orbit that part directly. **Return to wide view** restores your previous framing. Try the gear teeth, lamp pivots or bridge hinge, then [compare render times and memory by drawer](https://dmoliveira.github.io/parallax-curio/metrics/details.html).

## 🎛️ Display and playback

Open **Display** from the gallery or a workshop. High is the authored look. Low reduces the internal resolution, shadow maps and reflection captures while keeping the light and reflection puzzles usable. Custom remembers your individual choices. Larger text is independent of the graphics preset.

**Play** follows an eight-second clock at 1×. Use the speed selector to slow a mechanism or run it backward. Try it at the [porcelain sorting gate](https://dmoliveira.github.io/parallax-curio/#14/detail), or [compare the peephole room before and after its projection repair](https://dmoliveira.github.io/parallax-curio/metrics/perspective.html). Drag the timeline to restart from any pose. Opening Display pauses the workshop. [Compare hardware frame pacing and the lighthouse renders](https://dmoliveira.github.io/parallax-curio/metrics/).

## 🔍 Three drawers to start with

| Open a miniature | Try this |
| --- | --- |
| [The Potter’s Signature](https://dmoliveira.github.io/parallax-curio/#3) | Compare a live ceramic profile against the smaller reference vessel. |
| [Zoetrope Foundry](https://dmoliveira.github.io/parallax-curio/#35) | Change the stride and trace successive poses around the drum. |
| [The Two-Faced Sculpture](https://dmoliveira.github.io/parallax-curio/#40) | Adjust the ears and rotate the intersecting silhouettes through ninety degrees. |

[View all 50 actual workshop renders on one sheet](docs/workshops.jpg). Explore the [50 workshop tasks and their source files](docs/WORKSHOPS.md). Try [removing an arch’s keystone](https://dmoliveira.github.io/parallax-curio/#10) or [changing the path of an avalanche](https://dmoliveira.github.io/parallax-curio/#26).

## ⚙️ Inside the cabinet

[Blood](https://github.com/anomalyco/blood) 0.0.27 compiles the [geometry and motion kernel](kernel/lib.blood) to a freestanding WebAssembly module. [Three.js](https://threejs.org/) r180 renders meshes, lights, shadows and instanced geometry. JavaScript assembles each exhibit and handles interaction. [Matter.js](https://brm.io/matter-js/) 0.20.0 resolves contact between the arch stones in two dimensions. The libraries and WASM ship with the site. The illustrated banner is concept art and the drawer thumbnails are captures from the actual scenes.

[Bloodshot](https://github.com/anomalyco/bloodshot) inspired the code-first approach. This edition builds meshes in the browser and has no native Bloodshot or Blender runtime dependency.

## 🧰 Run locally

From the repository root run `npm start` (requires Python 3), then visit [localhost:8000](http://localhost:8000). Run `npm test` with Node 22 or later. The site ships its dependencies, so these commands work without npm install. Viewing the miniatures requires WebGL 2 and WebAssembly.

To change the Blood kernel, install Blood 0.0.27 and LLVM’s wasm-ld, then run:

```sh
cd kernel
blood check
blood test
blood build kernel.pose --emit cdylib --target wasm32-unknown-unknown -o ../site/assets/curio.wasm
```

## 🚀 Publishing

Push to main to run the scene checks and publish the site directory through GitHub Actions. Each exhibit URL keeps its original drawer number. See the [release notes](CHANGELOG.md) for the scope of the current edition.

## 📐 Performance notebook

[Explore all fifty drawer measurements](https://dmoliveira.github.io/parallax-curio/metrics/) or open **Frame metrics** on a miniature to inspect a draw on your device. The [measurement guide](METRICS.md) covers Blood compile time, peak memory, WASM and Three.js sizes, individual observations, thermal limits, and per-drawer work timers.
