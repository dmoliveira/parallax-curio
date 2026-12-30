# 🗄️ Parallax Curio

[![Gallery](https://img.shields.io/badge/Open_the_gallery-GitHub_Pages-204e44)](https://dmoliveira.github.io/parallax-curio/) [![Gallery deployment](https://github.com/dmoliveira/parallax-curio/actions/workflows/pages.yml/badge.svg)](https://github.com/dmoliveira/parallax-curio/actions/workflows/pages.yml) [![Release](https://img.shields.io/github/v/release/dmoliveira/parallax-curio)](https://github.com/dmoliveira/parallax-curio/releases)

![Illustrated cabinet of ceramic, brass, paper and stone miniatures](site/assets/cabinet.jpg)

Fifty browser-based miniatures about shape, mechanisms, material and time. Fold a lamp, scrub a theater crank, or rotate a carved volume until a second silhouette appears. Every drawer has a direct link, an editable parameter, a reversible timeline and a wireframe view.

## 🔍 Three drawers to start with

| Open a miniature | Try this |
| --- | --- |
| [The Potter’s Signature](https://dmoliveira.github.io/parallax-curio/#3) | Compare a live ceramic profile against the smaller reference vessel. |
| [Zoetrope Foundry](https://dmoliveira.github.io/parallax-curio/#35) | Change the stride and trace successive poses around the drum. |
| [The Two-Faced Sculpture](https://dmoliveira.github.io/parallax-curio/#40) | Adjust the ears and rotate the intersecting silhouettes through ninety degrees. |

## ⚙️ Inside the cabinet

[Blood](https://github.com/anomalyco/blood) 0.0.27 compiles the [geometry and motion kernel](kernel/lib.blood) to a freestanding WebAssembly module. [Three.js](https://threejs.org/) r180 renders meshes, lights, shadows and instanced geometry. JavaScript assembles each exhibit and handles interaction. Both the renderer and WASM ship locally. The illustrated banner is concept art and the drawer thumbnails are captures from the actual scenes.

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
