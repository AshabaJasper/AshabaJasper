import { readFile, mkdir, copyFile } from "node:fs/promises";

const kinds = {
  system: "Systems",
  website: "Websites",
  mobile: "Mobile apps",
  ecommerce: "E-commerce",
};
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text) => text.replace(/[&<>"]/g, (c) => entities[c]);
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

function client({ slug, name, kind, sector, year, summary, stack, featured }) {
  const href = "https://ashabajasper.dev/work" + (featured ? "/" : "#") + slug;
  return `<li class="client${featured ? " feature" : ""}" data-type="${kinds[kind]}">
 ${featured ? `<a href="${href}" aria-label="Read the ${escape(name)} case study"><img loading="lazy" width="640" height="400" alt="" src="./screenshots/${slug}-640.webp"></a>` : ""}
 <div><p class="meta">${escape(sector)}${year ? " · " + year : ""}</p>
 <h3><a href="${href}">${escape(name)} ${arrow}</a></h3>
 <p>${escape(summary)}</p>
 ${stack.length ? `<p class="stack">${escape(stack.join(" · "))}</p>` : ""}
 ${featured ? `<a class="study" href="${href}" aria-label="Case study for ${escape(name)}">Read case study ${arrow}</a>` : ""}
 </div></li>`;
}

export async function catalog(demos) {
  const repos = await read("repositories.json"),
    clients = await read("client-work.json");
  verify(repos, "repo", /^[a-zA-Z0-9._-]+$/);
  verify(clients, "slug", /^[a-z0-9-]+$/);
  await mkdir("dist/screenshots", { recursive: true });
  for (const row of clients) {
    if (!Object.hasOwn(kinds, row.kind))
      throw Error("Unknown project type: " + row.kind);
    if (row.featured) {
      const file = "screenshots/" + row.slug + "-640.webp";
      await copyFile(file, "dist/" + file);
    }
  }
  await copyFile("browse.js", "dist/browse.js");
  return `<nav class="categories" aria-label="Project collections">
 <a href="#demos">Demos <span>${demos.length}</span></a>
 <a href="#repositories"><span class="category-long">GitHub projects</span><span class="category-short">Repos</span> <span>${repos.length}</span></a>
 <a href="#client-work">Client work <span>${clients.length}</span></a>
 </nav>
 <div class="collection" id="demos" aria-label="Interactive demos" role="region">${demos.join("\n")}</div>
 <div class="collection" id="repositories">
 <h2>GitHub projects</h2>
 <p>Explore the code behind my mobile apps, machine learning experiments and engineering tools.</p>
 ${tools([...new Set(repos.map((p) => p.group))], "GitHub projects")}
 <ul class="repos">${repos.map(repository).join("\n")}</ul>
 <a class="study" href="https://github.com/AshabaJasper?tab=repositories">View all repositories ${arrow}</a>
 </div>
 <div class="collection" id="client-work">
 <h2>Client work</h2>
 <p>Projects I worked on at <a href="https://persmontechnologies.com">Persmon Technologies</a> for businesses, co-operatives and non-profits. Open a project to see its entry on my portfolio.</p>
 ${tools(Object.values(kinds), "client work")}
 <ul class="clients">${clients.map(client).join("\n")}</ul>
 </div>`;
}
