import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "vite";
import { home } from "./catalog.mjs";
import { deepDive } from "./deepdive.mjs";
import { SITE, page } from "./page.mjs";
import { LOCAL, getSource, pngSize, readProjects, warn, warnings } from "./sources.mjs";

// Every path below is relative to this folder, so the build works (and only ever deletes
// this folder's dist) no matter where it is started from.
process.chdir(import.meta.dirname);

console.log(
  LOCAL
    ? `Local preview: reading the demos from ${LOCAL}. Links to code still use the pinned commits.`
    : "Reading the demos from their pinned commits.",
);
await rm("dist", { recursive: true, force: true });
await mkdir("dist/fonts", { recursive: true });

const projects = await readProjects();
const roots = {};
for (const project of projects) {
  const { slug } = project;
  const root = (roots[slug] = await getSource(project));
  // The four React apps share one dependency lockfile here. Each repository also runs its own CI.
  try {
    await build({
      root,
      base: "./",
      configFile: false,
      logLevel: "warn",
      build: { outDir: path.resolve("dist", slug), emptyOutDir: true },
    });
    console.log(`Built ${slug}`);
  } catch (error) {
    if (!LOCAL) throw error;
    warn(`${slug}: the demo does not build at the moment. ${error.message}`);
    await mkdir("dist/" + slug, { recursive: true });
  }
  project.shot = await pngSize(root + "/docs/demo.png");
  if (project.shot) await copyFile(root + "/docs/demo.png", `dist/${slug}.png`);
  else if (LOCAL) warn(`${slug}: docs/demo.png is missing`);
  else throw Error(slug + ": docs/demo.png is missing");
  await copyFile(root + "/LICENSE", `dist/${slug}/LICENSE.txt`);
}

const siteImage = {
  path: "og.png",
  alt: "Ashaba Joshua Jasper, data scientist and ML engineer in Kampala, Uganda",
};
await writeFile(
  "dist/index.html",
  page({
    title: "Ashaba Joshua Jasper: ML and data projects, with the working",
    description:
      "Machine learning and data projects by Ashaba Joshua Jasper, a data scientist and ML engineer in Kampala, Uganda, with live demos, explanations and code.",
    route: "",
    up: "./",
    image: siteImage,
    body: await home(projects),
  }),
);

let diagrams = 0;
for (const [i, project] of projects.entries()) {
  const { slug, name, question, summary } = project;
  await mkdir("dist/how/" + slug, { recursive: true });
  const result = await deepDive(project, roots[slug], projects[(i + 1) % projects.length]);
  diagrams += result.diagrams;
  const og = await pngSize(`dist/${slug}/og.png`);
  const ownImage = og?.width === 1200 && og?.height === 630;
  if (!ownImage) warn(`${slug}: no 1200x630 public/og.png, so the site image is used`);
  await writeFile(
    `dist/how/${slug}/index.html`,
    page({
      title: `${name}: ${question}`,
      description: summary,
      route: `how/${slug}/`,
      up: "../../",
      image: ownImage ? { path: slug + "/og.png", alt: `${name}: ${question}` } : siteImage,
      body: result.body,
      scripts: result.diagrams ? ["diagrams.js"] : [],
    }),
  );
}
if (diagrams) {
  await mkdir("dist/mermaid", { recursive: true });
  await copyFile("node_modules/mermaid/dist/mermaid.min.js", "dist/mermaid/mermaid.min.js");
  await copyFile("node_modules/mermaid/LICENSE", "dist/mermaid/LICENSE.txt");
}

// GitHub Pages serves 404.html for any missing address, so its links start from the site root.
// That root is /AshabaJasper/ on GitHub Pages and / on Vercel, which sets VERCEL while it builds.
const siteRoot = process.env.VERCEL ? "/" : new URL(SITE).pathname;
await writeFile(
  "dist/404.html",
  page({
    title: "Page not found: Ashaba Joshua Jasper",
    description: "This page does not exist. Go to the list of projects.",
    route: "",
    indexed: false,
    up: siteRoot,
    image: siteImage,
    body: `<section class="wrap missing"><h1>This page does not exist</h1><p class="lead">The address may be old or have a typing mistake.</p><p class="actions"><a class="button" href="${siteRoot}">See all projects</a></p></section>`,
  }),
);

const fonts = "node_modules/@fontsource-variable/";
await copyFile(fonts + "schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2", "dist/fonts/schibsted.woff2");
await copyFile(fonts + "jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", "dist/fonts/jetbrains-mono.woff2");
await copyFile(fonts + "schibsted-grotesk/LICENSE", "dist/fonts/OFL-Schibsted-Grotesk.txt");
await copyFile(fonts + "jetbrains-mono/LICENSE", "dist/fonts/OFL-JetBrains-Mono.txt");
for (const file of ["site.css", "site.js", "diagrams.js", "avatar.webp", "favicon.svg", "og.png"])
  await copyFile(file, "dist/" + file);

console.log(`Built ${projects.length} demos, ${projects.length} deep dives and the home page. Warnings: ${warnings.length}`);
for (const message of warnings) console.log("  - " + message);

// A published page with half a deep dive is worse than a failed build, so the build from
// pinned commits stops on any warning. A local preview carries on, because work in
// progress is expected to be incomplete.
if (warnings.length && !LOCAL && process.env.SHOWCASE_ALLOW_WARNINGS !== "1") {
  console.error("Stopped: fix the warnings above, or set SHOWCASE_ALLOW_WARNINGS=1 to build anyway.");
  process.exit(1);
}
