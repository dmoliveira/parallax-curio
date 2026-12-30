// Track one active work interval in this checkout. Pause by stopping the interval.
import fs from "node:fs";
import { exhibits } from "../site/catalog.js";
const [cmd, rawId, ...words] = process.argv.slice(2);
const active = ".curio-work-clock.json",
  path = "metrics/work.jsonl";
if (cmd === "start") {
  const id = Number(rawId),
    summary = words.join(" ");
  if (!exhibits.some((e) => e.id === id) || !summary)
    throw Error("Use start DRAWER_NUMBER short-description");
  fs.writeFileSync(
    active,
    JSON.stringify({ id, summary, started: new Date().toISOString() }),
    { flag: "wx" },
  );
} else if (cmd === "stop") {
  const entry = JSON.parse(fs.readFileSync(active));
  const ended = new Date(),
    seconds = (ended - Date.parse(entry.started)) / 1000;
  if (seconds < 0) throw Error("System clock moved backwards");
  fs.mkdirSync("metrics", { recursive: true });
  const previous = fs.existsSync(path)
    ? fs.readFileSync(path, "utf8").split("\n").filter(Boolean).map(JSON.parse)
    : [];
  if (
    !previous.some(
      (row) => row.started === entry.started && row.id === entry.id,
    )
  ) {
    fs.appendFileSync(
      path,
      JSON.stringify({
        ...entry,
        ended: ended.toISOString(),
        elapsedSeconds: seconds,
      }) + "\n",
    );
  }
  fs.unlinkSync(active);
  console.log(entry.id, seconds, "seconds");
} else throw Error("Use start or stop");
