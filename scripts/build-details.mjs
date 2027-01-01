import fs from "node:fs";
import {exhibits} from "../site/catalog.js";
import {details} from "../site/workshop/details.js";

const groups = ["Original cabinet", "Machines", "Natural history", "Optical studies", "Places and stories"];
const escape = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const sections = groups.map((group, index) => {
  const cards = exhibits.filter(e => Math.floor((e.id-1)/10) === index).sort((a,b)=>a.id-b.id).map(e => {
    const focus = escape(details[e.id][0]);
    return `<article><a href="../#${e.id}/detail"><img src="previews/${e.id}.webp" width="480" height="360" loading="${e.id<=3?"eager":"lazy"}" alt=""><div><small>Drawer ${String(e.id).padStart(2,"0")} · ${escape(e.title)}</small><h3>${focus}</h3></div></a><p>${escape(e.description)}</p></article>`;
  });
  return `<section id="group-${index+1}"><h2>${group}</h2><div class="grid">${cards.join("\n")}</div></section>`;
});
fs.writeFileSync(new URL("../site/details/index.html",import.meta.url), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Detail studies · Parallax Curio</title><link rel="stylesheet" href="details.css">
<header><a href="../">Parallax Curio</a><a href="../metrics/details.html">Performance notebook ↗</a></header>
<main><h1>Detail studies</h1><p class="intro">Fifty close-ups from the working models. Open a study to orbit its subject, change its shape or scrub its motion.</p>
<nav aria-label="Study groups">${groups.map((g,i)=>`<a href="#group-${i+1}">${g}</a>`).join("")}</nav>${sections.join("\n")}</main>
<footer><a href="../#collection">Return to the cabinet ↑</a></footer></html>\n`);
