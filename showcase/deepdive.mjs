// Builds how/<slug>/index.html from the demo's own README, docs and source files.
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Marked } from "marked";
import { createHighlighter } from "shiki";
import { tagList } from "./catalog.mjs";
import { escape } from "./page.mjs";
import { repository, warn } from "./sources.mjs";

const colour = (foreground, ...scope) => ({ scope, settings: { foreground } });
const chalk = {
  name: "chalk",
  type: "dark",
  colors: { "editor.background": "#0c1a15", "editor.foreground": "#e6ece4" },
  tokenColors: [
    colour("#93ab9e", "comment", "punctuation.definition.comment", "string.quoted.docstring"),
    colour("#f2b8a6", "string"),
    colour("#f2a79b", "constant.numeric", "constant.language", "support.constant"),
    colour("#9ed2ea", "keyword", "storage"),
    colour("#b7c8bd", "keyword.operator", "punctuation"),
    colour("#f6d55c", "entity.name.function", "support.function", "meta.function-call.generic"),
    colour("#b9e3c0", "entity.name.type", "support.type", "support.class", "entity.name.class"),
  ],
};
const LANGUAGES = ["python", "typescript", "tsx", "javascript", "json", "bash", "sql"];
const ALIASES = { py: "python", ts: "typescript", js: "javascript", sh: "bash", shell: "bash", console: "bash" };
const highlighter = await createHighlighter({ themes: [chalk], langs: LANGUAGES });

function highlight(code, language) {
  const lang = ALIASES[language] ?? language;
  return highlighter
    .codeToHtml(code, { lang: LANGUAGES.includes(lang) ? lang : "text", theme: "chalk" })
    .replace(/<pre [^>]*>/, '<pre role="region" aria-label="Code">');
}

const plain = (html) => html.replace(/<[^>]*>/g, "");

/** The same ids that GitHub gives to headings, so links between sections keep working. */
const slugify = (html) =>
  plain(html)
    .replace(/&[a-z#0-9]+;/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

function makeRenderer(project, state) {
  const blob = `${repository(project.slug)}/blob/${project.commit}/`;
  return new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const name = slugify(html) || "section";
        let id = name;
        for (let n = 1; state.ids.has(id); n++) id = `${name}-${n}`;
        state.ids.add(id);
        if (!state.anchors.has(name)) state.anchors.set(name, id);
        const level = Math.min(6, Math.max(3, depth + state.shift));
        if (level === 3) state.headings.push({ id, html: plain(html) });
        return `<h${level} id="${id}">${html}</h${level}>\n`;
      },
      code({ text, lang }) {
        const language = (lang || "").trim().split(/\s/)[0].toLowerCase();
        if (language !== "mermaid") return highlight(text, language);
        state.diagrams++;
        return `<figure class="diagram"><pre role="region" aria-label="Diagram source">${escape(text)}</pre><figcaption><a href="${blob}${state.file}">See this diagram on GitHub</a></figcaption></figure>`;
      },
      table({ header, rows }) {
        const row = (cells, tag) =>
          `<tr>${cells.map((c) => `<${tag}${c.align ? ` class="${c.align}"` : ""}>${this.parser.parseInline(c.tokens)}</${tag}>`).join("")}</tr>`;
        return `<div class="table" role="region" aria-label="Table" tabindex="0"><table><thead>${row(header, "th")}</thead><tbody>${rows.map((r) => row(r, "td")).join("")}</tbody></table></div>\n`;
      },
      blockquote({ tokens }) {
        // GitHub alerts such as [!NOTE] become a plain labelled note.
        const html = this.parser
          .parse(tokens)
          .replace(
            /^<p>\[!(\w+)\]\s*(<br>)?\s*/,
            (_, kind) => `<p><strong>${kind[0] + kind.slice(1).toLowerCase()}.</strong> `,
          );
        return `<blockquote>${html}</blockquote>\n`;
      },
    },
  });
}

/** Point relative links at the pinned commit on GitHub, and copy relative images next to the page. */
async function localise(html, project, root, state) {
  const base = `${repository(project.slug)}/blob/${project.commit}/`;
  const out = `dist/how/${project.slug}/files`;
  const jobs = [];
  const result = html.replace(
    // Code samples are matched first, so a link shown inside one stays as it is.
    /<pre[\s\S]*?<\/pre>|\b(src|srcset|href)="([^"]*)"/g,
    (whole, attribute, value) => {
      if (!attribute) return whole;
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return whole;
      if (value.startsWith("#")) {
        const target = decodeURIComponent(value.slice(1));
        return `href="#${state.anchors.get(target) ?? escape(target)}"`;
      }
      const [, file, hash = ""] = value.match(/^([^#?]*)(?:\?[^#]*)?(#.*)?$/);
      const resolved = path.posix.normalize(
        path.posix.join(path.posix.dirname(state.file), decodeURI(file)),
      );
      if (resolved.startsWith("..")) return whole;
      if (attribute === "href") {
        if (resolved === "docs/how-it-works.md") return `href="${hash || "#how-it-works"}"`;
        if (!existsSync(path.join(root, resolved)))
          warn(`${project.slug}: ${state.file} links to ${resolved}, which does not exist`);
        return `href="${base}${encodeURI(resolved)}${hash}"`;
      }
      const from = path.join(root, resolved);
      if (!existsSync(from)) {
        warn(`${project.slug}: image ${resolved} is missing (used in ${state.file})`);
        return whole;
      }
      const name = resolved.replaceAll("/", "-");
      jobs.push([from, path.join(out, name)]);
      return `${attribute}="./files/${encodeURIComponent(name)}"`;
    },
  );
  if (jobs.length) await mkdir(out, { recursive: true });
  for (const [from, to] of jobs) await copyFile(from, to);
  return result.replace(/<img /g, '<img loading="lazy" ');
}

/** Split a README into its level 2 sections. Headings inside code blocks are not touched. */
function sections(markdown) {
  const parts = [{ title: "", text: "" }];
  for (const token of new Marked({ gfm: true }).lexer(markdown))
    if (token.type === "heading" && token.depth === 2)
      parts.push({ title: token.text, text: "" });
    else parts.at(-1).text += token.raw;
  return parts;
}

function find(parts, ...patterns) {
  for (const pattern of patterns) {
    const part = parts.find((p) => pattern.test(p.title) && p.text.trim());
    if (part) return part.text;
  }
  return "";
}

/**
 * Cut one function out of a file. It starts at the line that holds `needle`, plus any comment above it.
 * It ends where the indentation returns to the level of the first line.
 */
export function excerpt(source, needle, limit = 60) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const at = lines.findIndex((line) => line.includes(needle));
  if (at < 0) return null;
  const indent = (line) => line.match(/^\s*/)[0].length;
  const level = indent(lines[at]);
  let end = at;
  for (let i = at + 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    if (indent(lines[i]) <= level) {
      if (!/^\s*[)\]}>]/.test(lines[i])) break;
      end = i;
      if (!/[:{(<]\s*((#|\/\/).*)?$/.test(lines[i])) break; // "): Result {" ends a signature, not the function
      continue;
    }
    end = i;
  }
  let start = at;
  while (start > 0 && /^\s*(\/\/|\/\*|\*|#|@)/.test(lines[start - 1])) start--;
  const cut = end - start + 1 > limit;
  if (cut) end = start + limit - 1;
  return { code: lines.slice(start, end + 1).join("\n"), start: start + 1, end: end + 1, cut };
}

/** A string or block that opens but does not close means the excerpt stopped too early. */
export function unfinished(code) {
  const count = (text) => code.split(text).length - 1;
  return count('"""') % 2 === 1 || count("`") % 2 === 1 || count("{") !== count("}");
}

async function codeSection(project, root) {
  const base = `${repository(project.slug)}/blob/${project.commit}/`;
  const blocks = [];
  for (const { file, find: needle, title, caption } of project.excerpts ?? []) {
    const full = path.join(root, file);
    const found = existsSync(full) ? excerpt(await readFile(full, "utf8"), needle) : null;
    if (!found) {
      warn(`${project.slug}: excerpt "${needle}" was not found in ${file}, so it is left out`);
      continue;
    }
    if (found.cut) warn(`${project.slug}: excerpt "${needle}" is long and was cut at line ${found.end}`);
    else if (unfinished(found.code)) warn(`${project.slug}: excerpt "${needle}" may stop too early, at line ${found.end}`);
    blocks.push(`<figure class="excerpt"><figcaption><h3>${escape(title)}</h3><p>${escape(caption)}</p><p><a href="${base}${file}#L${found.start}-L${found.end}">${escape(file)}, lines ${found.start} to ${found.end}</a></p></figcaption>${highlight(found.code, path.extname(file).slice(1))}</figure>`);
  }
  return blocks.join("\n");
}

export async function deepDive(project, root, next) {
  const { slug, name, question, summary, result, tags, shot } = project;
  const text = async (file) =>
    existsSync(path.join(root, file)) ? readFile(path.join(root, file), "utf8") : "";
  const readme = sections(await text("README.md"));
  const state = {
    ids: new Set(["top", "main", "answer", "how-it-works", "code", "data", "limits", "run"]),
    anchors: new Map(),
    headings: [],
    diagrams: 0,
    file: "",
    shift: 0,
  };
  const marked = makeRenderer(project, state);
  const render = async (markdown, file, shift = 0) => {
    if (!markdown.trim()) return "";
    Object.assign(state, { file, shift, headings: [] });
    return localise(marked.parse(markdown), project, root, state);
  };
  const pick = (title, ...patterns) => {
    const found = find(readme, ...patterns);
    if (!found) warn(`${slug}: README.md has no section for "${title}"`);
    return found;
  };

  let guideFile = "docs/how-it-works.md";
  if (!existsSync(path.join(root, guideFile))) {
    warn(`${slug}: ${guideFile} is missing, so docs/design.md is used`);
    guideFile = "docs/design.md";
  }
  const guide = (await text(guideFile)).replace(/^\s*# .*\r?\n/, "");

  const answer = await render(pick("The answer", /\banswer\b/i, /\bresults?\b/i), "README.md");
  // The overview diagram usually lives in the README. Show it first when the walkthrough has none.
  const overview = /^```mermaid/m.test(guide)
    ? ""
    : (find(readme, /\bhow it works\b/i).match(/^```mermaid[\s\S]*?^```/m)?.[0] ?? "");
  if (!overview && !/^```mermaid/m.test(guide)) warn(`${slug}: there is no Mermaid diagram for "How it works"`);
  const diagram = await render(overview, "README.md");
  const how = await render(guide, guideFile, /^## /m.test(guide) ? 1 : 0);
  const steps = state.headings;
  const parts = [
    ["answer", "The answer", answer],
    ["how-it-works", "How it works", diagram + how, steps],
    ["code", "The code that matters", await codeSection(project, root)],
    ["data", "What is real and what is simulated", await render(pick("What is real and what is simulated", /\breal\b.*\bsimulated\b/i), "README.md")],
    ["limits", "Limits", await render(pick("Limits", /\blimit/i, /\bscope\b/i), "README.md")],
    ["run", "Run it yourself", await render(pick("Run it yourself", /\brun (it|locally)\b/i, /\brun\b/i, /\breproduce\b/i), "README.md")],
  ].filter(([, , html]) => html);

  const toc = parts
    .map(
      ([id, title, , inner = []]) =>
        `<li><a href="#${id}">${title}</a>${inner.length ? `<ul>${inner.map((h) => `<li><a href="#${h.id}">${h.html}</a></li>`).join("")}</ul>` : ""}</li>`,
    )
    .join("");

  const body = `<section class="wrap opening">
<div>
<h1>${escape(question)}</h1>
<p class="lead"><strong>${escape(name)}.</strong> ${escape(summary)}</p>
${result?.trim() ? `<p class="result">${escape(result)}</p>` : ""}
${tagList(tags)}
<p class="actions"><a class="button" href="../../${slug}/">Open the demo</a><a href="${repository(slug)}">Code on GitHub</a></p>
</div>
<a class="shot" href="../../${slug}/" tabindex="-1" aria-hidden="true">${shot ? `<img src="../../${slug}.png" width="${shot.width}" height="${shot.height}" alt="">` : ""}</a>
</section>
<div class="wrap reading">
<nav class="toc" aria-label="On this page"><ul>${toc}</ul></nav>
<div class="prose">
${parts.map(([id, title, html]) => `<section id="${id}"><h2>${title}</h2>\n${html}</section>`).join("\n")}
</div>
</div>
<section class="wrap next">
<p class="actions"><a class="button" href="../../${slug}/">Open the ${escape(name)} demo</a><a href="${repository(slug)}">${escape(name)} on GitHub</a><a href="../../#demos">All projects</a></p>
<h2>Next project</h2>
<p class="lead"><a href="../${next.slug}/">${escape(next.question)}</a></p>
<p>${escape(next.name)}. ${escape(next.summary)}</p>
</section>`;
  return { body, diagrams: state.diagrams };
}
