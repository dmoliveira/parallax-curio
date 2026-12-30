# 📐 Performance notebook

[Open the searchable drawer report](https://dmoliveira.github.io/parallax-curio/metrics/). The downloadable records retain the individual observations. A drawer number links each observation to its exhibit.

## Blood compiler and runtime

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
