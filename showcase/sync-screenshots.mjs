// Copies docs/demo.png of each demo to ../assets/<slug>.png for the profile README.
// Uses the pinned commits, or the folders in SHOWCASE_LOCAL when it is set.
import { copyFile } from "node:fs/promises";
import { getSource, pngSize, readProjects } from "./sources.mjs";

// Paths below are relative to this folder, wherever the script is started from.
process.chdir(import.meta.dirname);

for (const project of await readProjects()) {
  const from = (await getSource(project)) + "/docs/demo.png";
  const size = await pngSize(from);
  if (!size) throw Error(project.slug + ": docs/demo.png is missing or is not a PNG");
  await copyFile(from, `../assets/${project.slug}.png`);
  console.log(`${project.slug}: ${size.width} x ${size.height}`);
}
