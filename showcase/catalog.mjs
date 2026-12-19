import { readFile, mkdir, copyFile } from "node:fs/promises";

const kinds = {
  system: "Systems",
  website: "Websites",
  mobile: "Mobile apps",
  ecommerce: "E-commerce",
};
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escape = (text) => text.replace(/[&<>"]/g, (c) => entities[c]);
const read = async (file) => JSON.parse(await readFile(file, "utf8"));
const arrow = '<span aria-hidden="true">↗</span>';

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

function tools(groups, label) {
  return `<div class="controls" hidden>
 <label class="query"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
 <input type="search" aria-label="Search ${label}" placeholder="Search projects or technologies" autocomplete="off"></label>
 <select aria-label="Filter ${label} by type"><option value="">All types</option>
 ${groups.map((g) => `<option>${escape(g)}</option>`).join("")}
 </select>
 <output aria-live="polite"></output>
 </div>
 <div class="empty" hidden><p>No matching projects.</p><button type="button">Clear filters</button></div>`;
}

function repository({ repo, name, group, summary, stack }) {
  return `<li class="repo" data-type="${escape(group)}">
 <p class="meta">${escape(group)}</p>
 <h3><a href="https://github.com/AshabaJasper/${repo}">${escape(name)} ${arrow}</a></h3>
 <p>${escape(summary)}</p><p class="stack">${escape(stack)}</p></li>`;
}

function project({ slug, name, kind, sector, year, summary, stack, featured }) {
  const href = "https://ashabajasper.dev/work" + (featured ? "/" : "#") + slug;
  return `<li class="project${slug === "pearl-insights" ? " pearl" : ""}${featured ? " feature" : ""}" data-type="${kinds[kind]}">
 ${featured ? `<a class="preview" href="${href}" aria-label="Read the ${escape(name)} case study"><img loading="lazy" width="640" height="400" alt="" src="./screenshots/${slug}-640.webp"></a>` : ""}
 <div><p class="meta">${escape(sector)}${year ? " · " + year : ""}</p>
 <h3><a href="${href}">${escape(name)} ${arrow}</a></h3>
 <p>${escape(summary)}</p>
 ${stack.length ? `<p class="stack">${escape(stack.join(" · "))}</p>` : ""}
 ${featured ? `<a class="study" href="${href}" aria-label="Case study for ${escape(name)}">Read case study ${arrow}</a>` : ""}
 </div></li>`;
}

function app({ slug, name, group, summary, stack, featured }) {
  const href = "https://" + slug + "-ashaba.vercel.app/";
  return `<li class="project${featured ? " feature" : ""}" data-type="${escape(group)}">
  ${featured ? `<a class="preview" href="${href}" aria-label="Open ${escape(name)}"><img loading="lazy" width="1440" height="960" alt="" src="./screenshots/${slug}.webp"></a>` : ""}
  <p class="meta">${escape(group)}</p>
  <h3><a href="${href}">${escape(name)} ${arrow}</a></h3>
  <p>${escape(summary)}</p><p class="stack">${escape(stack)}</p></li>`;
}

export async function catalog(demos) {
  const repos = await read("repositories.json"),
    apps = await read("apps.json"),
    projects = await read("selected.json");
  verify(apps, "slug", /^[a-z0-9-]+$/);
  verify(repos, "repo", /^[a-zA-Z0-9._-]+$/);
  verify(projects, "slug", /^[a-z0-9-]+$/);
  await mkdir("dist/screenshots", { recursive: true });
  for (const row of apps.filter((item) => item.featured)) {
    const file = "screenshots/" + row.slug + ".webp";
    await copyFile(file, "dist/" + file);
  }
  for (const row of projects) {
    if (!Object.hasOwn(kinds, row.kind))
      throw Error("Unknown project type: " + row.kind);
    if (row.featured) {
      const file = "screenshots/" + row.slug + "-640.webp";
      await copyFile(file, "dist/" + file);
    }
  }
  return `<section class="collection" id="demos">
    <div class="heading"><h2>Open source</h2>
    <a href="https://github.com/AshabaJasper"><svg aria-hidden="true"><use href="#git"/></svg>View on GitHub ${arrow}</a></div>
    <div class="grid">${demos.join("\n")}</div>
  </section>
  <section class="collection" id="apps">
    <div class="heading"><h2>Apps and games</h2>
    <a href="https://practical-web-apps-ashaba.vercel.app/">View gallery ${arrow}</a></div>
    ${tools([...new Set(apps.map((p) => p.group))], "apps")}
    <ul class="projects grid" id="app-list">${apps.map(app).join("\n")}</ul>
    <button class="more" hidden aria-controls="app-list" aria-expanded="false">Show all apps</button>
  </section>
  <section class="collection" id="projects">
    <h2>Selected projects</h2>
    ${tools(Object.values(kinds), "projects")}
    <ul class="projects grid" id="project-list">${projects.map(project).join("\n")}</ul>
    <button class="more" hidden aria-controls="project-list" aria-expanded="false">Show more projects</button>
  </section>
  <section class="collection" id="repositories">
    <h2>Repositories</h2>
    ${tools([...new Set(repos.map((p) => p.group))], "repositories")}
    <ul class="repos grid">${repos.map(repository).join("\n")}</ul>
    <a class="study" href="https://github.com/AshabaJasper?tab=repositories">All GitHub repositories ${arrow}</a>
  </section>`;
}
