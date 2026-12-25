// Finds the source of each demo: the pinned commit on GitHub, or a local folder in preview mode.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, rm } from "node:fs/promises";
import path from "node:path";

// Made absolute here, against the folder the command was started in. Imports run before
// build.mjs and sync-screenshots.mjs change into this folder, so a relative path still
// means what the person typed.
export const LOCAL = process.env.SHOWCASE_LOCAL?.trim() ? path.resolve(process.env.SHOWCASE_LOCAL.trim()) : "";

export const warnings = [];
export function warn(message) {
  warnings.push(message);
  // GitHub shows a "::warning::" line on the summary page of the run.
  console.warn((process.env.GITHUB_ACTIONS ? "::warning::" : "WARNING ") + message);
}

export async function readProjects() {
  const projects = JSON.parse(await readFile("projects.json", "utf8"));
  for (const { slug, commit } of projects)
    if (!/^[a-z]+$/.test(slug) || !/^[a-f0-9]{40}$/.test(commit))
      throw Error("Invalid source pin: " + slug);
  return projects;
}

export const repository = (slug) => "https://github.com/AshabaJasper/" + slug;

/** Fetch exactly the pinned commit into .sources/<slug>. */
async function fetchPinned({ slug, commit }) {
  const root = ".sources/" + slug;
  await mkdir(root, { recursive: true });
  const git = (...args) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8" });
  git("init", "--quiet");
  if (git("log", "-1", "--all", "--format=%H").trim() !== commit) {
    git("fetch", "--depth=1", repository(slug) + ".git", commit);
    git("checkout", "--detach", commit);
  }
  if (
    git("rev-parse", "HEAD").trim() !== commit ||
    git("status", "--porcelain").trim()
  )
    throw Error("Expected clean, pinned source");
  return root;
}

/**
 * Copy the files of <SHOWCASE_LOCAL>/<slug> as they are on disk into .sources/local/<slug>.
 * The demo folder is only read. Ignored files and .env files are never copied.
 */
async function copyLocal({ slug }) {
  const from = path.join(LOCAL, slug);
  if (!existsSync(path.join(from, "index.html")))
    throw Error("SHOWCASE_LOCAL has no demo at " + from);
  const root = ".sources/local/" + slug;
  await rm(root, { recursive: true, force: true });
  const files = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd: from, encoding: "utf8" },
  )
    .split("\0")
    .filter((file) => file && !path.basename(file).startsWith(".env"));
  for (const file of new Set(files)) {
    if (!existsSync(path.join(from, file))) continue; // deleted, not committed yet
    await mkdir(path.join(root, path.dirname(file)), { recursive: true });
    await copyFile(path.join(from, file), path.join(root, file));
  }
  return root;
}

export const getSource = (project) =>
  LOCAL ? copyLocal(project) : fetchPinned(project);

/** Width and height from the header of a PNG file, or null when it is missing or not a PNG. */
export async function pngSize(file) {
  if (!existsSync(file)) return null;
  const data = await readFile(file);
  if (data.length < 24 || data.toString("latin1", 1, 4) !== "PNG") return null;
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}
