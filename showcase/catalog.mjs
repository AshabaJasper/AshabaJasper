// Builds the home page from live.json, projects.json, selected.json, repositories.json and apps.json.
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { drawing } from "./drawings.mjs";
import { cvLink, escape, links } from "./page.mjs";
import { repository } from "./sources.mjs";

const read = async (file) => JSON.parse(await readFile(file, "utf8"));

function verify(rows, key, pattern) {
  const ids = new Set();
  for (const row of rows) {
    const id = row[key];
    if (
      !id ||
      !pattern.test(id) ||
      ids.has(id.toLowerCase()) ||
      !row.name?.trim() ||
      !row.summary?.trim()
    )
      throw Error("Invalid or repeated entry: " + id);
    ids.add(id.toLowerCase());
  }
}

export const tagList = (tags) =>
  `<ul class="tags" aria-label="Methods and tools">${tags.map((t) => `<li>${escape(t)}</li>`).join("")}</ul>`;

/** A live system with a private repository: no demo build, no deep dive and no code link. */
const live = ({ name, title, summary, links: targets, tags, steps, facts }) => `<article class="demo live">
<div class="about">
<h3>${escape(title)}</h3>
<p><strong>${escape(name)}.</strong> ${escape(summary)}</p>
${tagList(tags)}
<p class="actions">${targets.map(({ text, href, label }, i) => `<a${i ? "" : ' class="button"'} href="${href}" aria-label="${escape(label)}">${escape(text)}</a>`).join("")}</p>
</div>
<div class="working">
<h4>From question to answer</h4>
<ol>${steps.map(([step, text]) => `<li><strong>${escape(step)}.</strong> ${escape(text)}</li>`).join("")}</ol>
<dl>${facts.map(([term, text]) => `<div><dt>${escape(term)}</dt><dd>${escape(text)}</dd></div>`).join("")}</dl>
</div>
</article>`;

function demo({ slug, name, question, summary, result, tags, shot }) {
  return `<article class="demo" id="${slug}">
<a class="shot" href="./${slug}/" tabindex="-1" aria-hidden="true">${shot ? `<img src="./${slug}.png" width="${shot.width}" height="${shot.height}" alt="" loading="lazy">` : ""}</a>
<div class="about">
<h3>${escape(question)}</h3>
<p><strong>${escape(name)}.</strong> ${escape(summary)}</p>
${result?.trim() ? `<p class="result">${escape(result)}</p>` : ""}
${tagList(tags)}
<p class="actions"><a class="button" href="./${slug}/" aria-label="Open the demo of ${escape(name)}">Open the demo</a><a href="./how/${slug}/" aria-label="How it works: ${escape(name)}">How it works</a><a href="${repository(slug)}" aria-label="Code of ${escape(name)} on GitHub">Code</a></p>
</div>
</article>`;
}

function client({ slug, name, sector, year, summary, stack }) {
  const href = links.work + "/" + slug;
  return `<li>
<a class="shot" href="${href}" tabindex="-1" aria-hidden="true"><img src="./screenshots/${slug}-640.webp" width="640" height="400" alt="" loading="lazy"></a>
<div>
<h3><a href="${href}">${escape(name)}</a></h3>
<p>${escape(summary)}</p>
<p class="small">${escape([sector, year].filter(Boolean).join(", "))}. ${escape(stack.join(", "))}.</p>
</div></li>`;
}

const repo = ({ repo, name, summary, stack }) => `<li>
<h3><a href="${links.github}/${repo}">${escape(name)}</a></h3>
<p>${escape(summary)}</p>
<p class="small">${escape(stack.replaceAll(" · ", ", "))}</p></li>`;

const app = ({ slug, name, summary }) =>
  `<li><a href="https://${slug}-ashaba.vercel.app/">${escape(name)}</a><p class="small">${escape(summary)}</p></li>`;

export async function home(projects) {
  const repos = await read("repositories.json"),
    apps = await read("apps.json"),
    clients = await read("selected.json"),
    systems = await read("live.json");
  verify(projects, "slug", /^[a-z]+$/);
  verify(apps, "slug", /^[a-z0-9-]+$/);
  verify(repos, "repo", /^[a-zA-Z0-9._-]+$/);
  verify(clients, "slug", /^[a-z0-9-]+$/);
  await mkdir("dist/screenshots", { recursive: true });
  for (const { slug } of clients)
    await copyFile(
      `screenshots/${slug}-640.webp`,
      `dist/screenshots/${slug}-640.webp`,
    );
  const groups = [...new Set(apps.map((a) => a.group))];

  return `<section class="hero wrap">
<div>
<h1>Ashaba Joshua Jasper</h1>
<p class="lead">I am a data scientist and ML engineer in Kampala, Uganda. I build machine learning and data projects that each start with a question, and I show the working behind the answer.</p>
<p class="actions"><a class="button" href="${links.portfolio}">Portfolio</a><a href="${links.github}">GitHub</a><a href="${links.linkedin}">LinkedIn</a><a href="${links.email}">Email</a>${cvLink()}</p>
</div>
<ul class="questions" aria-label="Four open source projects">
${projects.map((p) => `<li><a href="#${p.slug}">${drawing(p.slug)}<span>${escape(p.question)}</span></a></li>`).join("\n")}
</ul>
</section>
<section class="facts wrap" aria-labelledby="facts-title">
<h2 id="facts-title">Education and teaching</h2>
<dl>
<div><dt>BSc Computer Science, First Class Honours</dt><dd>Uganda Christian University, 2024. GPA 4.62 out of 5.0.</dd></div>
<div><dt>Google Developer Student Club Lead, 2022 to 2023</dt><dd>Led 100+ students through workshops on ML, Python, TensorFlow and cloud. Top 100 in Africa, Google Developer Community for Machine Learning and Cloud.</dd></div>
<div><dt>Founder and Program Director, Learnnovate</dt><dd>A non-profit that teaches technology skills. It has reached 200+ learners across multiple schools.</dd></div>
</dl>
</section>
<section class="wrap" id="demos">
<h2>ML and data projects</h2>
${systems.map(live).join("\n")}
${projects.map(demo).join("\n")}
</section>
<section class="wrap" id="projects">
<div class="split"><div class="side">
<h2>Built for real organisations</h2>
<p>I am a co-founder of Persmon Technologies, a software company in Kampala with 47 shipped projects. These are five of them.</p>
<p><a href="${links.work}">All 47 projects on ashabajasper.dev</a></p>
</div>
<ul class="clients">${clients.map(client).join("\n")}</ul></div>
</section>
<section class="wrap" id="repositories">
<h2>More code</h2>
<ul class="repos">${repos.map(repo).join("\n")}</ul>
<p class="after"><a href="${links.github}?tab=repositories">All repositories on GitHub</a></p>
</section>
<section class="wrap" id="apps">
<h2>Apps and games</h2>
<details><summary>Show ${apps.length} browser apps and games</summary>
<div class="groups">${groups.map((g) => `<div><h3>${escape(g)}</h3><ul>${apps.filter((a) => a.group === g).map(app).join("")}</ul></div>`).join("\n")}</div>
<p class="after"><a href="https://practical-web-apps-ashaba.vercel.app/">Open the gallery</a></p>
</details>
</section>`;
}
