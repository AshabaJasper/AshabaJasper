import { readFile, writeFile, mkdir, copyFile, cp } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { build } from "vite";
import { catalog, escape } from "./catalog.mjs";

const projects = JSON.parse(await readFile("projects.json", "utf8"));
await mkdir("dist", { recursive: true });
const cards = [];
for (const { slug, name, summary, commit } of projects) {
  if (!/^[a-z]+$/.test(slug) || !/^[a-f0-9]{40}$/.test(commit))
    throw Error("Invalid source pin");
  const url = "https://github.com/AshabaJasper/" + slug;
  const root = ".sources/" + slug;
  await mkdir(root, { recursive: true });
  const git = (...args) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8" });
  git("init", "--quiet");
  if (git("log", "-1", "--all", "--format=%H").trim() !== commit) {
    git("fetch", "--depth=1", url + ".git", commit);
    git("checkout", "--detach", commit);
  }
  if (
    git("rev-parse", "HEAD").trim() !== commit ||
    git("status", "--porcelain").trim()
  )
    throw Error("Expected clean, pinned source");
  // The four React apps share one dependency lockfile here. Each repository also runs its own CI.
  await build({
    root,
    base: "./",
    configFile: false,
    build: { outDir: "../../dist/" + slug, emptyOutDir: true },
  });
  await copyFile(root + "/docs/demo.png", "dist/" + slug + ".png");
  await copyFile(root + "/LICENSE", "dist/" + slug + "/LICENSE.txt");
  cards.push(`<article id="${slug}">
    <a class="preview" href="./${slug}/" aria-label="Open ${escape(name)}"><img width="1080" height="680" loading="lazy" src="./${slug}.png" alt="${escape(name)} interface"></a>
    <h3><a href="./${slug}/">${escape(name)}</a></h3>
    <p>${escape(summary)}</p>
    <div class="links">
      <a class="primary" href="./${slug}/" aria-label="Run ${escape(name)} demo">Demo ↗</a>
      <a href="${url}" aria-label="${escape(name)} source code"><svg aria-hidden="true"><use href="#git"/></svg>Code</a>
      <a href="${url}/blob/${commit}/docs/design.md">Design notes</a>
    </div>
  </article>`);
}

const tools = {
  python: "Python",
  pytorch: "PyTorch",
  tensorflow: "TensorFlow",
  postgresql: "Postgres",
  typescript: "TypeScript",
  react: "React",
  flutter: "Flutter",
  docker: "Docker",
  git: "Git",
};
await cp("icons", "dist/icons", { recursive: true });
const icons = Object.entries(tools)
  .map(
    ([icon, name]) =>
      `<li><img src="./icons/${icon}.svg" width="34" height="34" alt="">${escape(name)}</li>`,
  )
  .join("\n");
const template = await readFile("template.html", "utf8");
await writeFile(
  "dist/index.html",
  template
    .replace("<!--TOOLS-->", icons)
    .replace("<!--COLLECTIONS-->", await catalog(cards)),
);
const font = "node_modules/@fontsource-variable/inter/";
await copyFile(
  font + "files/inter-latin-wght-normal.woff2",
  "dist/inter.woff2",
);
await copyFile(font + "LICENSE", "dist/OFL-Inter.txt");
for (const file of ["site.css", "avatar.webp", "knot.js", "browse.js"])
  await copyFile(file, "dist/" + file);
