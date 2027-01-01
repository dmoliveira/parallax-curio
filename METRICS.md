# 📐 Performance notebook

[Open the searchable drawer report](https://dmoliveira.github.io/parallax-curio/metrics/). The downloadable records retain the individual observations. A drawer number links each observation to its exhibit.

## v0.7.0 perspective and porcelain

[Compare the room and sorter](https://dmoliveira.github.io/parallax-curio/metrics/perspective.html). The matched wide-view tests use the same five poses at 480 × 360 on SwiftShader. The short Metal runs measure successive timeline changes during normal-speed close-up playback. Raw observations include Node process memory, Blood linear memory and thermal state.

## v0.6.0 detail studies

[Compare all fifty close-ups with their wide views and the previous release](https://dmoliveira.github.io/parallax-curio/metrics/details.html). The page reports median synchronized input times, JavaScript heap and elapsed verification time per drawer. Raw samples retain the five individual observations. Nine changed model builders also have [process CPU, memory, Blood calls and thermal measurements](site/metrics/runs/detail-v6/drawers.jsonl). The edit intervals in [the work log](metrics/work.jsonl) measure observed file edits. Per-drawer authoring duration is unknown.

## v0.5.0 display and playback

The [live frame-pacing report](https://dmoliveira.github.io/parallax-curio/metrics/) includes Apple M5 Pro playback, matched software-rendering work, before-and-after lighthouse captures and the exact benchmark inputs. The Blood binary and the three bundled library versions match v0.4. The [previous notebook](https://dmoliveira.github.io/parallax-curio/metrics/v0.4.html) preserves their compiler, memory and startup measurements.

The matched hardware run replays pottery, reflections and the two-shadow sculpture on Chromium with ANGLE Metal at 480 × 360 CSS pixels. High uses native resolution at DPR 1. Low uses 336 × 251 internal pixels. Eight warm-up frames precede 90 measured slider poses. CPU-side submission ends after the input handler returns. The synchronized sample ends after reading a WebGL pixel. A separate Play-button pass counts the animation callbacks at which a new pose is observable. GPU timestamps, display scanout and physical button-to-photon latency were unmeasured.

The full hardware sweep visits all fifty scenes in one browser session and pauses between drawers. Each visit measures 60 changed poses after six warm-up intervals, unless its six-second deadline expires. Desktop-size replays use the natural player layout at 1440 × 900 and DPR 2. Heap observations in the desktop replays come from Chromium’s Runtime domain and exclude GPU memory.

Reproduce the regression with the pottery timeline at zero and forty animation callbacks spaced 200 ms apart. Compare the elapsed-time trace with the prior release. To reproduce the render comparison, serve the v0.4 and current `site/` directories, set `CURIO_REFERENCE` and `CURIO_CURRENT` to their URLs and run `node scripts/check-display.cjs` with Playwright available. The [hosted runs](https://github.com/dmoliveira/parallax-curio/actions/runs/53081135686) cover all fifty, followed by matched reruns for [pottery and the reflection workshop](https://github.com/dmoliveira/parallax-curio/actions/runs/53081381511), the [final spoon inspection](https://github.com/dmoliveira/parallax-curio/actions/runs/53082218388) and the [final lighthouse](https://github.com/dmoliveira/parallax-curio/actions/runs/53081617624). Raw samples, including startup durations, are in [display-v5](site/metrics/runs/display-v5).

For a local rollback, serve a clean checkout of tag `v0.4.0`. Display preferences use a separate versioned local-storage key, `parallax-curio-display-v1`. The older build ignores it.

## v0.4.0 workshop review

Across 50 drawers, the median synchronized frame was 186.8 ms, compared with 295.3 ms in the matched v0.3 run. 48 drawers were faster. The Orchard Calendar took 25.8 ms longer, and the coral study took 2.6 ms longer. Portrait in Pinholes measured 177.7 ms versus 1459.7 ms. Each edition has 250 measured frames. A second matched run covers the three drawers revised after visual inspection.

Drawers 8, 27 and 28 were remeasured beside their v0.3 counterparts after a final visual pass. [Three-drawer rerun](https://github.com/dmoliveira/parallax-curio/actions/runs/52700300584). Each final browser check exercised the three edits, inspection, wireframe, pinning, the named example, zoom, and reset. The candidate’s verification clock includes these additional interactions. The camera and geometry changes are both included in the frame comparison. Kernel, compiler and library startup values are carried forward from v0.3 because the deployed binary and dependencies are identical. [Frame observations](site/metrics/runs/render-v4) · [Local scene workers](site/metrics/runs/workshop-v4) · [Hosted browser check](https://github.com/dmoliveira/parallax-curio/actions/runs/52699422049)

The [mobile inspection test](https://github.com/dmoliveira/parallax-curio/actions/runs/52700907358) checked a 390-pixel viewport, pinned result text, registration camera and reset. [Captured projection](docs/pinhole-registration.png)

## v0.3.0 workshop measurements

The published Blood 0.0.27 module came from the measured Linux build. Its first compile took **14.18 s** at **1,286,184 KiB peak RSS**. Repeating the unchanged build took **0.05 s** at **68,264 KiB peak RSS**. The resulting file occupies **5,620 bytes**. Compiler RSS covers the build process, including standard-library work. The toolchain does not break that cost down by library. [Build environment and raw logs](site/metrics/runs/build-52695890644)

The [interactive notebook](https://dmoliveira.github.io/parallax-curio/metrics/) compares five synchronized Chromium frames per workshop against five frames from v0.2 on the same runner. It also provides measured verification duration and preview bytes. [Render samples and environment](site/metrics/runs/render-v3) · [Local scene and seven WASM export measurements](site/metrics/runs/workshop-v3) · [Partial editing intervals](metrics/work.jsonl)

Each drawer’s verification clock starts before navigation and stops after interaction checks and preview capture. Original authoring time is unknown. Local Node samples use one low-priority process per drawer. Thermal observations are macOS pressure categories. CPU temperature in degrees was not sampled.

The [intermediate workshop samples](site/metrics/runs/workshop-preview-cd56a45) preserve the measurements from the visual review before final geometry changes. [Intermediate browser run](https://github.com/dmoliveira/parallax-curio/actions/runs/52694857873)

### Reproducing a run

On macOS, run `nice -n 15 node scripts/measure.mjs my-run` to record all drawers in priority order. Rerunning the same command resumes a compatible partial dataset. Run `node scripts/measure-kernel.mjs` and `node scripts/measure-imports.mjs` separately to print their JSON observations. The [compiler workflow](.github/workflows/blood-metrics.yml) and [browser workflow](.github/workflows/render-metrics.yml) run on GitHub-hosted Linux.



The median of the 50 drawer frame times rose from 30.6 ms in v0.2 to 204.6 ms in v0.3. All 50 drawers took longer. The largest increase was Portrait in Pinholes (+971.2 ms). The browser checks took 4.70 minutes in total. Local scene workers peaked at 44.8–67.4 MiB RSS.

Each module was loaded in five fresh Node processes on an Apple M5 Pro. Times and memory changes are medians. Blood includes reading and instantiating the WASM file. Three.js includes its core module. These startup costs exclude scene construction, graphics drivers and GPU allocations. A negative heap change can occur when Node collects garbage between samples.

| Module | File bytes | gzip bytes | Load ms | Heap change MiB | RSS change MiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Blood WASM | 5,620 | 2,374 | 32.69 | -0.27 | 0.94 |
| Three.js | 720,032 | 179,887 | 900.46 | 2.12 | 6.34 |
| Matter.js | 83,517 | 25,943 | 34.23 | 0.57 | 1.47 |

## Archived v0.2 measurements

### Blood compiler and runtime

| Measurement | First build | Unchanged repeat |
| --- | ---: | ---: |
| Wall time | 15.25 s | 0.06 s |
| User + system CPU time | 26.49 s | 0.06 s |
| Peak resident memory | 1,300,324 KiB | 67,980 KiB |
| Major page faults | 1,232 | 1 |
| Minor page faults | 422,289 | 6,425 |

The first build used a fresh workspace. The second reused the same package and compiler cache. Both ran on the same four-vCPU Linux runner. CPU time can exceed elapsed time when work runs on multiple cores. These are two observations of this small kernel. They do not estimate compilation speed for a larger Blood application. The two Linux outputs matched byte for byte at 4,632 bytes. The release serves the original 4,425-byte macOS-built WASM. [Hosted run](https://github.com/dmoliveira/parallax-curio/actions/runs/52689731484) · [Raw logs and environment](site/metrics/runs/blood-build-52689731484)

| Shipped asset | On disk | gzip locally |
| --- | ---: | ---: |
| Blood geometry and motion kernel | 4,425 B | 1,921 B |
| Three.js core | 381,124 B | 100,875 B |
| Three.js module | 338,908 B | 79,012 B |

The compressed sizes are local gzip sizes. Network transfers depend on the server and the browser cache. Bloodshot is not part of the running application. The standard library and compiler execute on the build machine. Compiler RSS includes their contribution and cannot separate the standard library's memory.

## Fifty independent drawer measurements

Each worker launches a fresh Node process and instantiates the shipped Blood module. Mesh-construction calls go to a counting adapter. The adapter exercises the actual scene rules and Blood exports, including the lathe radius samples. It omits Three.js mesh creation, the construction-detail canvas, and rendering. After one warm-up pose, the worker samples timeline positions 0.05, 0.45 and 0.95 with parameter 0.48. The median describes those three poses. With this sample size a p95 or p99 would suggest more precision than the observations support.

Each record includes wall time, CPU time, primitive requests, calls to pose/radius/carve, WASM initialization time, linear memory capacity, end-of-run JS heap, process peak RSS and thumbnail bytes. Node's peak RSS includes the runtime. JS heap, RSS and WASM capacity overlap and must not be added. The export microbenchmark separately measures short batches of JS-to-WASM calls, including loop, argument preparation and boundary overhead. Its numbers describe this harness, not isolated instruction latency.

[Raw drawer observations](site/metrics/runs/baseline-v1/drawers.jsonl) · [Environment](site/metrics/runs/baseline-v1/environment.json) · [Export samples](site/metrics/runs/baseline-v1/kernel.json)

For real rendering, open **Frame metrics** inside a drawer. Changing a parameter or turning the model updates the inspector from the existing draw. It reports CPU-side submission time, main-view draw calls and triangles, renderer geometry count, and WASM capacity. Rendering is asynchronous. Submission time cannot measure GPU completion or FPS. The main-view counters omit auxiliary reflection views. No extra render loop or continuous background profiler runs.

### Baseline highlights

The 50 Node worker processes peaked between 42.1 and 46.2 MiB RSS. Every instance exposed 17 WASM pages (1,114,112 bytes). The Two-Faced Sculpture took a median 1.19 ms to evaluate its scene rules with 5,492 Blood calls in the middle pose. Across five short batches, median call costs were 56.7 ns for pose, 44.1 ns for radius and 26.3 ns for carve. One pose batch reached 5,722 ns per call. The raw data retain that outlier. macOS reported fair thermal pressure at all 50 pre-worker checks.

## Original work and future timing

The first production pass did not record an authoring start and stop for each drawer. Those fields remain null. We recovered preview completion timestamps from the original workspace using the successful browser-check order, verified the files against the release and computed the 49 consecutive intervals. They include navigation, rotation checks, WebGL rendering, encoding, disk writes and host scheduling. The first-to-last span was 129.45 seconds and the median interval was 2.10 seconds. They exclude work before the first preview. [Original capture intervals](site/metrics/runs/original-capture.jsonl)

For future work, run these from the checkout. Stop the clock during interruptions. Multiple intervals can belong to one drawer. The log records UTC times, task descriptions and elapsed wall time. Review and commit the log with the work.

```sh
node scripts/work-time.mjs start 35 refine stride animation
node scripts/work-time.mjs stop
```

## Reproduction and thermal limits

- Run `node scripts/measure.mjs NEW_RUN_NAME` on macOS for the 50-worker baseline. It starts only one low-priority worker at a time. It checks the operating system's live thermal pressure before each worker and waits longer at fair pressure. Serious, critical or unknown pressure stops the run. Reuse the same name to resume an interrupted baseline. Thermal pressure is an OS signal and does not provide a Celsius reading.
- Run `nice -n 15 node scripts/measure-kernel.mjs` for the three Blood exports. Save stdout under a new run directory.
- Dispatch **Blood build metrics** on GitHub Actions to measure the compiler away from the workstation. Download and preserve the raw job artifact for comparisons.
- For comparisons, hold the machine, Node/Blood versions, worker implementation, input parameters and power conditions constant. Preserve old runs. A change in host load can dominate microsecond measurements.

## Browser render pass

The **Browser rendering** table uses isolated Chromium contexts on a hosted Linux runner with SwiftShader. Each context opens the real exhibit, inspects the default view and runs one warm-up plus five timed slider changes. Each timed observation waits for a one-pixel WebGL readback. This includes CPU submission, completion in the software graphics stack, readback and synchronization. It does not predict frame rates on a visitor’s GPU. The render detail panel was enabled. JS heap is the observed CDP usedSize after the samples, without forced garbage collection. The raw data retain canvas dimensions, all five poses and resource counters. [Run and exact harness revision](https://github.com/dmoliveira/parallax-curio/actions/runs/52690239560) · [Raw browser measurements](site/metrics/runs/render-52690239560/render.jsonl)

Across the 50 drawer medians, the middle value was 30.9 ms. The Reflection Tailor took 172.3 ms and generates six additional reflection views per draw. That makes it the first candidate for a matched test of reusing the reflection map when the scene is unchanged.
