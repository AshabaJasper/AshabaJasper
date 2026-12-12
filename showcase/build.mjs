import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { build } from "vite";
import { catalog } from "./catalog.mjs";

const projects = JSON.parse(await readFile("projects.json", "utf8"));
await mkdir("dist", { recursive: true });
const cards = [];
for (const {
  slug,
  name,
  area,
  stack,
  title,
  copy,
  action,
  commit,
} of projects) {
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
 <a class="preview" href="./${slug}/" aria-label="Open ${name}"><img width="1280" height="900" loading="lazy" src="./${slug}.png" alt="${name} interface"></a>
 <div class="body"><p class="meta">${area}</p><h2>${name}</h2>
 <h3>${title}</h3><p>${copy}</p><p class="stack">${stack}</p>
 <div class="links"><a class="primary" href="./${slug}/">${action} <span aria-hidden="true">↗</span></a>
 <a href="${url}" aria-label="${name} on GitHub">GitHub</a>
 <a href="${url}/blob/${commit}/docs/design.md" aria-label="${name} design notes">Design notes</a></div></div>
 </article>`);
}
const template = await readFile("template.html", "utf8");
await writeFile(
  "dist/index.html",
  template.replace("<!--COLLECTIONS-->", await catalog(cards)),
);
for (const file of [
  "site.css",
  "avatar.webp",
  "Geist-Regular.ttf",
  "OFL-Geist.txt",
])
  await copyFile(file, "dist/" + file);
