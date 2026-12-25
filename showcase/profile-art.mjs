// Draws the cards used in the profile README into ../assets.
// Text becomes outlines, so each card looks the same on every device and needs no web font.
// Run it from this folder with: node profile-art.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as fontkit from "fontkit";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const fonts = {
  title: fontkit.openSync(here("node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2")),
  body: fontkit.openSync(here("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")),
};
const faces = {};
const face = (font, weight) => (faces[font + weight] ??= fonts[font].getVariation({ wght: weight }));

const C = {
  bg: "#0D1117",
  panel: "#161B22",
  line: "#30363D",
  ink: "#F0F6FC",
  body: "#C9D1D9",
  muted: "#8B949E",
  cyan: "#58D5FF",
  purple: "#B49AFF",
  coral: "#FF8F80",
  green: "#70E1B2",
  yellow: "#F2CC60",
  red: "#FF7B72",
  slate: "#6E7F94",
};
const n = (value) => String(Math.round(value * 100) / 100);
const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** One drawing. Glyph outlines are stored once and reused, which keeps the files small. */
function sheet() {
  const glyphs = new Map();
  const defs = [];

  function advance(string, { size, font = "body", weight = 400, tracking = 0 }) {
    const f = face(font, weight);
    const run = f.layout(string);
    const units = run.positions.reduce((sum, p) => sum + p.xAdvance, 0) + tracking * f.unitsPerEm * Math.max(0, run.glyphs.length - 1);
    return (units * size) / f.unitsPerEm;
  }

  function text(string, { x, y, size, font = "body", weight = 400, fill = C.body, tracking = 0, anchor = "start", cls = "" }) {
    const f = face(font, weight);
    const run = f.layout(string);
    const scale = size / f.unitsPerEm;
    let at = 0;
    const uses = [];
    run.glyphs.forEach((glyph, i) => {
      if (glyph.id === 0) throw new Error(`The ${font} font has no glyph for a character in "${string}"`);
      const position = run.positions[i];
      const d = glyph.path.toSVG();
      if (d) {
        const key = `${font}${weight}-${glyph.id}`;
        if (!glyphs.has(key)) {
          glyphs.set(key, "g" + glyphs.size.toString(36));
          defs.push(`<path id="${glyphs.get(key)}" d="${d.replace(/-?\d+\.\d+/g, (v) => n(Number(v)))}"/>`);
        }
        uses.push(`<use href="#${glyphs.get(key)}" x="${n(at + position.xOffset)}"/>`);
      }
      at += position.xAdvance + tracking * f.unitsPerEm;
    });
    const width = advance(string, { size, font, weight, tracking });
    const left = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x;
    return `<g${cls ? ` class="${cls}"` : ""} fill="${fill}" transform="translate(${n(left)} ${n(y)}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})">${uses.join("")}</g>`;
  }

  /** Pieces of one line, each with its own colour or weight. */
  function pieces(parts, { x, y, anchor = "start", ...base }) {
    const widths = parts.map((part) => advance(part.t, { ...base, ...part }));
    const total = widths.reduce((a, b) => a + b, 0);
    let at = anchor === "end" ? x - total : anchor === "middle" ? x - total / 2 : x;
    return parts
      .map((part, i) => {
        const out = text(part.t, { ...base, ...part, x: at, y });
        at += widths[i];
        return out;
      })
      .join("");
  }

  /** Fills each line to the column width before it starts the next one. */
  function wrap(string, { maxWidth, ...style }) {
    const lines = [];
    let line = "";
    for (const word of string.split(" ")) {
      const next = line ? line + " " + word : word;
      if (line && advance(next, style) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }

  function paragraph(string, { x, y, lineHeight, maxWidth, ...style }) {
    const lines = wrap(string, { maxWidth, ...style });
    return {
      svg: lines.map((line, i) => text(line, { ...style, x, y: y + i * lineHeight })).join(""),
      bottom: y + (lines.length - 1) * lineHeight,
      lines: lines.length,
    };
  }

  function finish({ width, height, accent, title, body, css = "" }) {
    const style = css ? `<style>${css}</style>` : "";
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t"><title id="t">${escapeXml(title)}</title>${style}<defs>${defs.join("")}</defs>` +
      `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="18" fill="${C.bg}" stroke="${C.line}"/><path d="M24 1H${width - 24}" stroke="${accent}" stroke-width="2"/>${body}</svg>\n`
    );
  }

  return { advance, text, pieces, wrap, paragraph, finish };
}

const eyebrow = (s, label, x, y, fill, size = 11.5) => s.text(label.toUpperCase(), { x, y, size, weight: 600, fill, tracking: 0.14 });
const arrow = (x, y, stroke, size = 1) =>
  `<path transform="translate(${n(x)} ${n(y)}) scale(${size})" d="M0 0H15M9 -6L15 0L9 6" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const motion = (rules) => `@media (prefers-reduced-motion:no-preference){${rules}}`;

// ---------------------------------------------------------------------------------------------
// The four project charts. Each draws inside a box 320 wide and 208 high, from real result files.
// ---------------------------------------------------------------------------------------------

function quorumChart(s) {
  const pitch = 8, cell = 6.4, columns = 40;
  const waffle = (top, right, wrong, rightFill) => {
    let out = "";
    for (let i = 0; i < 240; i++) {
      const x = (i % columns) * pitch, y = top + Math.floor(i / columns) * pitch;
      if (i < right) out += `<rect x="${n(x)}" y="${n(y)}" width="${cell}" height="${cell}" rx="1.4" fill="${rightFill}"/>`;
      else if (i < right + wrong) out += `<rect x="${n(x)}" y="${n(y)}" width="${cell}" height="${cell}" rx="1.4" fill="${C.red}"/>`;
      else out += `<rect x="${n(x + 0.5)}" y="${n(y + 0.5)}" width="${cell - 1}" height="${cell - 1}" rx="1.2" fill="none" stroke="${C.yellow}"/>`;
    }
    return out;
  };
  const tally = (right, wrong, fill, y) =>
    s.pieces(
      [
        { t: `${right} right`, fill },
        { t: "  ·  ", fill: C.muted },
        { t: `${wrong} wrong`, fill: C.red },
        { t: "  ·  ", fill: C.muted },
        { t: "20 to a person", fill: C.yellow },
      ],
      { x: 320, y, size: 11, weight: 500, anchor: "end" },
    );
  return [
    s.text("Committee of three", { x: 0, y: 12, size: 12.5, weight: 600, fill: C.ink }),
    tally(211, 9, C.purple, 12),
    waffle(22, 211, 9, C.purple),
    s.text("One model", { x: 0, y: 96, size: 12.5, weight: 600, fill: C.ink }),
    tally(212, 8, C.body, 96),
    waffle(106, 212, 8, C.slate),
    `<path d="M0 168H320" stroke="${C.line}"/>`,
    s.text("No measurable gain", { x: 0, y: 190, size: 13, weight: 600, fill: C.ink }),
    s.text("95% interval for the gap: −4 to +3 answers", { x: 0, y: 207, size: 11, fill: C.muted }),
    s.text("240 held-back questions", { x: 320, y: 190, size: 11, fill: C.muted, anchor: "end" }),
  ].join("");
}

function shelfChart(s) {
  // Change in the average weekly miss against "same as last week", from shelfcast/src/report.json.
  const rows = [
    ["Mugs", -38.1], ["Bags", -27.2], ["Clocks", -21.6], ["Candles", -3.3],
    ["Hearts", 6.5], ["Lights", 7.1], ["Boxes", 7.8], ["Jars", 10.2],
  ];
  const axis = 212, perPoint = 3.6, top = 30, pitch = 18.6;
  let out = s.text("model missed by less", { x: axis - 8, y: 12, size: 11, weight: 500, fill: C.green, anchor: "end" });
  out += s.text("rule missed by less", { x: axis + 8, y: 12, size: 11, weight: 500, fill: C.muted });
  out += `<path d="M${axis} 22V${n(top + rows.length * pitch - 4)}" stroke="${C.line}"/>`;
  rows.forEach(([name, change], i) => {
    const y = top + i * pitch;
    const length = Math.max(2, Math.abs(change) * perPoint);
    const wins = change < 0;
    out += s.text(name, { x: 0, y: y + 9, size: 11.5, fill: C.body });
    out += `<rect x="${n(wins ? axis - length : axis)}" y="${n(y)}" width="${n(length)}" height="10" rx="3" fill="${wins ? C.green : C.slate}"/>`;
    const label = `${wins ? "−" : "+"}${Math.abs(change).toFixed(0)}%`;
    out += s.text(label, { x: wins ? axis - length - 6 : axis + length + 6, y: y + 9, size: 11, weight: 500, fill: wins ? C.green : C.muted, anchor: wins ? "end" : "start" });
    if (name === "Bags") {
      out += `<circle cx="${axis + 12}" cy="${n(y + 5)}" r="3" fill="${C.green}"/>`;
      out += s.text("beyond chance", { x: axis + 20, y: y + 9, size: 10.5, weight: 600, fill: C.green });
    }
  });
  out += `<path d="M0 182H320" stroke="${C.line}"/>`;
  out += s.text("Change in the average weekly miss, over 24 weeks", { x: 0, y: 202, size: 10.5, fill: C.muted });
  return out;
}

function spanChart(s) {
  // Step timings of the two requests the demo shows, in milliseconds, from spanrelay/src/run.json.
  const normal = [[22.7], [47], [141.2, true], [30.9], [31.4]];
  const failed = [[36.3], [62.4], [1015.3, true]];
  const longest = 1114.6, width = 320, gap = 1.5;
  const lane = (steps, top, cls) => {
    let x = 0, out = `<rect x="0" y="${top}" width="${width}" height="24" rx="5" fill="${C.bg}"/><g class="${cls}">`;
    steps.forEach(([ms, hot], i) => {
      const w = (ms / longest) * width - (i < steps.length - 1 ? gap : 0);
      out += `<rect x="${n(x)}" y="${top}" width="${n(w)}" height="24" rx="3" fill="${hot ? C.coral : C.slate}"/>`;
      x += w + gap;
    });
    return out + "</g>";
  };
  return [
    s.text("A normal request", { x: 0, y: 12, size: 12.5, weight: 600, fill: C.ink }),
    s.text("274 ms, then answered", { x: 320, y: 12, size: 11, fill: C.muted, anchor: "end" }),
    lane(normal, 22, "lane-a"),
    s.text("A failed request", { x: 0, y: 74, size: 12.5, weight: 600, fill: C.ink }),
    s.pieces([{ t: "1.11 s, " }, { t: "then failed", fill: C.coral }], { x: 320, y: 74, size: 11, fill: C.muted, anchor: "end" }),
    lane(failed, 84, "lane-b"),
    s.pieces([{ t: "recognise text  ", weight: 500 }, { t: "1.02 s", weight: 700 }], { x: 40, y: 100.5, size: 11.5, fill: C.bg, cls: "lane-label" }),
    `<path d="M0 128H320" stroke="${C.line}"/>`,
    s.text("124 ms", { x: 0, y: 160, size: 21, font: "title", weight: 700, fill: C.ink }),
    arrow(77, 153, C.coral),
    s.text("1.01 s", { x: 101, y: 160, size: 21, font: "title", weight: 700, fill: C.coral }),
    s.text("that step: ordinary requests,", { x: 0, y: 180, size: 11, fill: C.muted }),
    s.text("then the slowest 5%", { x: 0, y: 195, size: 11, fill: C.muted }),
    `<path d="M180 140V198" stroke="${C.line}"/>`,
    s.text("240 of 3,212", { x: 196, y: 160, size: 21, font: "title", weight: 700, fill: C.ink }),
    s.text("requests failed at the", { x: 196, y: 180, size: 11, fill: C.muted }),
    s.text("1 second limit", { x: 196, y: 195, size: 11, fill: C.muted }),
  ].join("");
}

function tillChart(s) {
  // One sale from the demo: the bars start at 40,000 so that a gap of 1,500 can be seen.
  const from = 40000, to = 49500, width = 320;
  const reach = (amount) => ((amount - from) / (to - from)) * width;
  const cut = (y) => `<path d="M10 ${y + 17}L15 ${y - 3}M16 ${y + 17}L21 ${y - 3}" stroke="${C.panel}" stroke-width="2.4"/>`;
  let cells = "";
  for (let i = 0; i < 64; i++) {
    const x = (i % 32) * 10, y = 158 + Math.floor(i / 32) * 10;
    cells += i < 58
      ? `<rect x="${x}" y="${y}" width="8" height="8" rx="2" fill="${C.yellow}" opacity=".85"/>`
      : `<rect class="open" x="${x + 0.6}" y="${y + 0.6}" width="6.8" height="6.8" rx="1.8" fill="none" stroke="${C.red}" stroke-width="1.2"/>`;
  }
  return [
    s.text("Should arrive", { x: 0, y: 12, size: 11.5, fill: C.body }),
    s.text("49,500", { x: 320, y: 12, size: 12.5, weight: 600, fill: C.ink, anchor: "end" }),
    `<rect x=".5" y="20.5" width="${width - 1}" height="13" rx="3" fill="${C.yellow}" fill-opacity=".12" stroke="${C.yellow}"/>`,
    cut(20),
    s.text("Did arrive", { x: 0, y: 58, size: 11.5, fill: C.body }),
    s.text("48,000", { x: 320, y: 58, size: 12.5, weight: 600, fill: C.ink, anchor: "end" }),
    `<rect x="0" y="66" width="${n(reach(48000))}" height="14" rx="3" fill="${C.yellow}"/>`,
    `<rect class="gap" x="${n(reach(48000) + 2)}" y="66.5" width="${n(width - reach(48000) - 2.5)}" height="13" rx="3" fill="${C.red}" fill-opacity=".16" stroke="${C.red}" stroke-dasharray="3 3"/>`,
    cut(66),
    `<rect x=".5" y="92.5" width="319" height="27" rx="7" fill="${C.red}" fill-opacity=".08" stroke="${C.red}" stroke-opacity=".7"/>`,
    s.text("Missing, and nothing explains it", { x: 12, y: 110.5, size: 11.5, weight: 600, fill: C.red }),
    s.text("1,500", { x: 308, y: 110.5, size: 13, weight: 700, fill: C.red, anchor: "end" }),
    s.text("Uganda shillings. Bars start at 40,000 so the gap is visible.", { x: 0, y: 137, size: 10.5, fill: C.muted }),
    `<path d="M0 147H320" stroke="${C.line}"/>`,
    cells,
    s.pieces(
      [{ t: "58 of 64 references cleared by rules", fill: C.yellow }, { t: "  ·  ", fill: C.muted }, { t: "6 left for a person", fill: C.red }],
      { x: 0, y: 198, size: 11, weight: 500 },
    ),
  ].join("");
}

const projects = [
  {
    slug: "quorumbench", name: "QuorumBench", kind: "Model evaluation", accent: C.purple, chart: quorumChart,
    question: "Does a committee of models beat one model that is allowed to say “not sure”?",
    answer: "No. The committee gets 211 right and the best single model gets 212.",
    tags: ["Python", "scikit-learn", "TypeScript", "React"],
    css: "",
  },
  {
    slug: "shelfcast", name: "Shelfcast", kind: "Forecasting", accent: C.green, chart: shelfChart,
    question: "Would a smarter forecast have beaten “same as last week”?",
    answer: "In 4 of 8 product groups. Only the bags result is beyond chance.",
    tags: ["Python", "scikit-learn", "TypeScript", "React"],
    css: "",
  },
  {
    slug: "spanrelay", name: "SpanRelay", kind: "Observability", accent: C.coral, chart: spanChart,
    question: "Which step made the service slow?",
    answer: "“Recognise text”. It took 124 ms in ordinary requests and 1.01 s in the slowest 5%.",
    tags: ["Python", "FastAPI", "OpenTelemetry", "React"],
    // The bars replay at the real speed of each request: 0.27 s and 1.11 s inside an 8 s loop.
    // The loop starts on the finished chart, so a still frame of the card is never empty.
    css: motion(
      ".lane-a,.lane-b{transform-origin:0 0;animation:8s linear infinite}.lane-a{animation-name:a}.lane-b{animation-name:b}.lane-label{animation:l 8s linear infinite}" +
        "@keyframes a{0%,62.49%{transform:scaleX(1)}62.5%,66%{transform:scaleX(0)}69.43%,100%{transform:scaleX(1)}}" +
        "@keyframes b{0%,62.49%{transform:scaleX(1)}62.5%,66%{transform:scaleX(0)}79.93%,100%{transform:scaleX(1)}}" +
        "@keyframes l{0%,62.49%{opacity:1}62.5%,79.5%{opacity:0}83%,100%{opacity:1}}",
    ),
  },
  {
    slug: "tillmatch", name: "TillMatch", kind: "Reconciliation", accent: C.yellow, chart: tillChart,
    question: "Why is the payout UGX 1,500 short?",
    answer: "The till recorded 50,000. After the 500 fee, 49,500 was due and 48,000 arrived.",
    tags: ["TypeScript", "React", "SQLite"],
    css: motion(".gap{animation:g 2.6s ease-in-out infinite}@keyframes g{0%,100%{fill-opacity:.1}50%{fill-opacity:.34}}"),
  },
];

function projectCard(project, wide) {
  const s = sheet();
  const { accent } = project;
  let body = "";
  if (wide) {
    const width = 820, height = 300;
    body += eyebrow(s, project.kind, 32, 54, accent);
    body += s.text(project.name, { x: 32, y: 97, size: 33, font: "title", weight: 700, fill: C.ink });
    const question = s.paragraph(project.question, { x: 32, y: 131, size: 17, lineHeight: 25, maxWidth: 372, fill: C.body });
    const answer = s.paragraph(project.answer, { x: 32, y: question.bottom + 33, size: 14, lineHeight: 21, maxWidth: 372, weight: 600, fill: accent });
    body += question.svg + answer.svg;
    body += `<path d="M32 244H408" stroke="${C.line}"/>`;
    let x = 32;
    for (const tag of project.tags) {
      body += s.text(tag, { x, y: 271, size: 12.5, weight: 500, fill: accent });
      x += s.advance(tag, { size: 12.5, weight: 500 }) + 18;
    }
    body += arrow(393, 266.5, accent);
    body += `<rect x="436.5" y="28.5" width="355" height="243" rx="14" fill="${C.panel}" stroke="${C.line}"/>`;
    body += `<g transform="translate(454 46)">${project.chart(s)}</g>`;
    return s.finish({ width, height, accent, title: `${project.name}. ${project.question} ${project.answer}`, body, css: project.css });
  }
  const width = 360;
  body += eyebrow(s, project.kind, 24, 46, accent, 11);
  body += s.text(project.name, { x: 24, y: 82, size: 28, font: "title", weight: 700, fill: C.ink });
  const question = s.paragraph(project.question, { x: 24, y: 112, size: 15.5, lineHeight: 23, maxWidth: 312, fill: C.body });
  const answer = s.paragraph(project.answer, { x: 24, y: question.bottom + 30, size: 13.5, lineHeight: 20, maxWidth: 312, weight: 600, fill: accent });
  body += question.svg + answer.svg;
  const top = answer.bottom + 22;
  body += `<rect x="12.5" y="${top + 0.5}" width="335" height="232" rx="14" fill="${C.panel}" stroke="${C.line}"/>`;
  body += `<g transform="translate(24 ${top + 14}) scale(.975)">${project.chart(s)}</g>`;
  let x = 24;
  const tagsY = top + 232 + 30;
  for (const tag of project.tags) {
    body += s.text(tag, { x, y: tagsY, size: 12, weight: 500, fill: accent });
    x += s.advance(tag, { size: 12, weight: 500 }) + 14;
  }
  body += arrow(321, tagsY - 4.5, accent);
  return s.finish({ width, height: tagsY + 24, accent, title: `${project.name}. ${project.question} ${project.answer}`, body, css: project.css });
}

// ---------------------------------------------------------------------------------------------
// Pearl AI: the five fixed stages of the answer pipeline, with a signal travelling through them.
// ---------------------------------------------------------------------------------------------

const stages = [
  ["Guard", "screens the question", "M12 3L19 6V11C19 15.5 16 19.2 12 20.5C8 19.2 5 15.5 5 11V6ZM12 9V13"],
  ["Router", "picks the data", "M3 12H9M9 12L14 6H21M9 12H21M9 12L14 18H21"],
  ["Retrieval", "fetches the rows", "M5 6C5 4.3 8.1 3 12 3S19 4.3 19 6S15.9 9 12 9S5 7.7 5 6ZM5 6V18C5 19.7 8.1 21 12 21S19 19.7 19 18V6M5 12C5 13.7 8.1 15 12 15S19 13.7 19 12"],
  ["Model", "one call, fixed format", "M11 3L13 9L19 11L13 13L11 19L9 13L3 11L9 9ZM18.5 15.5L19.4 17.6L21.5 18.5L19.4 19.4L18.5 21.5L17.6 19.4L15.5 18.5L17.6 17.6Z"],
  ["Judge", "checks every figure", "M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3ZM8 12.4L11 15.4L16.2 9"],
];

function pipeline(s, { left, right, y, tile, captions }) {
  const step = (right - left) / (stages.length - 1);
  let out = `<path d="M${left} ${y}H${right}" stroke="${C.line}" stroke-width="1.5"/>`;
  out += `<path class="flow" d="M${left} ${y}H${right}" stroke="${C.cyan}" stroke-width="1.5" stroke-dasharray="2 10" stroke-linecap="round" opacity=".55"/>`;
  out += `<g class="dot" opacity="0"><circle cx="${left}" cy="${y}" r="10" fill="${C.cyan}" opacity=".2"/><circle cx="${left}" cy="${y}" r="4" fill="${C.cyan}"/></g>`;
  stages.forEach(([name, caption, icon], i) => {
    const cx = left + i * step, half = tile / 2;
    out += `<rect class="tile t${i}" x="${n(cx - half)}" y="${n(y - half)}" width="${tile}" height="${tile}" rx="${n(tile / 4)}" fill="${C.panel}" stroke="${C.cyan}"/>`;
    out += `<path transform="translate(${n(cx - tile * 0.25)} ${n(y - tile * 0.25)}) scale(${n(tile / 48)})" d="${icon}" fill="none" stroke="${C.cyan}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += s.text(name, { x: cx, y: y + half + 22, size: captions ? 13 : 11.5, weight: 600, fill: C.ink, anchor: "middle" });
    if (captions) out += s.text(caption, { x: cx, y: y + half + 39, size: 11.5, fill: C.muted, anchor: "middle" });
  });
  return out;
}

function pipelineCss(distance) {
  const tiles = stages.map((_, i) => `.t${i}{animation-delay:${(i * 1.25).toFixed(2)}s}`).join("");
  return motion(
    `.flow{animation:f 1.2s linear infinite}@keyframes f{to{stroke-dashoffset:-12}}` +
      `.dot{animation:d 6.5s linear infinite}@keyframes d{0%{transform:translateX(0);opacity:0}3%{opacity:1}76.9%{transform:translateX(${distance}px);opacity:1}82%,100%{transform:translateX(${distance}px);opacity:0}}` +
      `.tile{animation:t 6.5s linear infinite}@keyframes t{0%{fill:#16465a;stroke-width:2}16%,100%{fill:${C.panel};stroke-width:1}}` +
      tiles,
  );
}

const pearlStats = [
  ["56 of 56", "golden questions", "pass offline"],
  ["46 of 46", "answers with invented figures", "refused by the judge"],
  ["UGX 115", "gap to the official total", "across 27,658 budget lines"],
];
const pearlLine = "Ask a question about any district in Uganda. Code checks every figure in the answer against the data before the answer is shown.";

function pearlCard(wide) {
  const s = sheet();
  let body = "";
  if (wide) {
    body += eyebrow(s, "Live at pearl-insights.org/ai", 32, 54, C.cyan);
    body += s.text("Pearl AI", { x: 32, y: 102, size: 40, font: "title", weight: 700, fill: C.ink });
    body += s.paragraph(pearlLine, { x: 32, y: 137, size: 17, lineHeight: 25, maxWidth: 372, fill: C.body }).svg;
    pearlStats.forEach(([value, first, second], i) => {
      const y = 62 + i * 54;
      body += s.text(value, { x: 454, y: y + 20, size: 25, font: "title", weight: 700, fill: C.ink });
      body += s.text(first, { x: 588, y: y + 9, size: 12.5, weight: 500, fill: C.body });
      body += s.text(second, { x: 588, y: y + 26, size: 12, fill: C.muted });
      if (i) body += `<path d="M454 ${y - 13}H788" stroke="${C.line}"/>`;
    });
    body += `<path d="M32 226H788" stroke="${C.line}"/>`;
    body += pipeline(s, { left: 108, right: 712, y: 276, tile: 48, captions: true });
    return s.finish({ width: 820, height: 372, accent: C.cyan, title: `Pearl AI. ${pearlLine} Stages: guard, router, retrieval, model, judge.`, body, css: pipelineCss(604) });
  }
  body += eyebrow(s, "Live at pearl-insights.org/ai", 24, 46, C.cyan, 11);
  body += s.text("Pearl AI", { x: 24, y: 88, size: 34, font: "title", weight: 700, fill: C.ink });
  const line = s.paragraph(pearlLine, { x: 24, y: 120, size: 15.5, lineHeight: 23, maxWidth: 312, fill: C.body });
  body += line.svg;
  let y = line.bottom + 24;
  pearlStats.forEach(([value, first, second]) => {
    body += `<path d="M24 ${y}H336" stroke="${C.line}"/>`;
    body += s.text(value, { x: 24, y: y + 33, size: 22, font: "title", weight: 700, fill: C.ink });
    body += s.text(first, { x: 140, y: y + 22, size: 12.5, weight: 500, fill: C.body });
    body += s.text(second, { x: 140, y: y + 39, size: 12, fill: C.muted });
    y += 54;
  });
  body += `<path d="M24 ${y}H336" stroke="${C.line}"/>`;
  body += pipeline(s, { left: 52, right: 308, y: y + 48, tile: 40, captions: false });
  return s.finish({ width: 360, height: y + 48 + 20 + 22 + 24, accent: C.cyan, title: `Pearl AI. ${pearlLine} Stages: guard, router, retrieval, model, judge.`, body, css: pipelineCss(256) });
}

// ---------------------------------------------------------------------------------------------
// Teaching and study.
// ---------------------------------------------------------------------------------------------

const teaching = [
  [C.cyan, "200+", "learners reached with Learnnovate", "M9 11A3.2 3.2 0 1 0 9 4.6A3.2 3.2 0 1 0 9 11ZM3 20C3 16.4 5.7 14 9 14S15 16.4 15 20M16 4.9A3.2 3.2 0 0 1 16 10.9M17.5 14.3C19.6 15 21 17 21 20"],
  [C.purple, "100+", "students led as Google Developer Student Club Lead", "M3 4H21M5 4V15H19V4M12 15V19M8 21L12 19L16 21M8.5 11.5L11 9L13 10.8L15.8 7.5"],
  [C.coral, "Top 100", "in Africa, Google Developer Community for ML and Cloud", "M7 4H17V9A5 5 0 0 1 7 9ZM7 6H4C4 8.6 5.2 10 7.2 10.4M17 6H20C20 8.6 18.8 10 16.8 10.4M12 14V18M8 20H16"],
  [C.green, "First Class", "BSc Computer Science, GPA 4.62 of 5.0, Uganda Christian University", "M2 9L12 4L22 9L12 14ZM6 11.2V16C7.6 17.8 9.7 18.6 12 18.6S16.4 17.8 18 16V11.2M22 9V15"],
];

function teachingCard(wide) {
  const s = sheet();
  let body = eyebrow(s, "In numbers", wide ? 32 : 24, wide ? 52 : 46, C.coral, wide ? 11.5 : 11);
  const item = ([accent, value, label, icon], x, y, textWidth) => {
    let out = `<rect x="${x + 0.5}" y="${y + 0.5}" width="39" height="39" rx="10" fill="${C.panel}" stroke="${accent}"/>`;
    out += `<path transform="translate(${x + 8} ${y + 8})" d="${icon}" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    out += s.text(value, { x: x + 52, y: y + 18, size: 21, font: "title", weight: 700, fill: C.ink });
    const text = s.paragraph(label, { x: x + 52, y: y + 38, size: 11.5, lineHeight: 16, maxWidth: textWidth, fill: C.muted });
    return { svg: out + text.svg, bottom: text.bottom };
  };
  if (wide) {
    let bottom = 0;
    teaching.forEach((entry, i) => {
      const drawn = item(entry, 32 + i * 192, 76, 132);
      body += drawn.svg;
      bottom = Math.max(bottom, drawn.bottom);
    });
    return s.finish({ width: 820, height: bottom + 34, accent: C.coral, title: "Teaching and study. " + teaching.map((t) => `${t[1]} ${t[2]}`).join(". "), body });
  }
  let y = 68;
  for (const entry of teaching) {
    const drawn = item(entry, 24, y, 256);
    body += drawn.svg;
    y = Math.max(drawn.bottom, y + 44) + 26;
  }
  return s.finish({ width: 360, height: y + 2, accent: C.coral, title: "Teaching and study. " + teaching.map((t) => `${t[1]} ${t[2]}`).join(". "), body });
}

// ---------------------------------------------------------------------------------------------
// The cover keeps the drawing already in the repository. This only adds motion to it.
// ---------------------------------------------------------------------------------------------

function swap(source, find, replacement) {
  if (!source.includes(find)) throw new Error("The cover no longer contains: " + find.slice(0, 60));
  return source.replace(find, replacement);
}

function animatedCover(file, ruleEnd) {
  // Always start from the untouched drawing kept in cover/, so running this twice gives the same file.
  // Reading it from disk, not from git history, means the script also runs in a shallow clone.
  let svg = readFileSync(here("cover/" + file), "utf8").replace(/\r\n/g, "\n");
  const length = ruleEnd - 24;
  const rule = `<path d="M24 1H${ruleEnd}" stroke="#58D5FF" stroke-width="2"/>`;
  svg = swap(svg, rule, rule + `<path class="glint" d="M24 1H${ruleEnd}" stroke="#F0F6FC" stroke-width="2" stroke-dasharray="80 ${length + 100}" stroke-dashoffset="80"/>`);
  let css = `.glint{animation:gl 7s ease-in-out infinite}@keyframes gl{0%,35%{stroke-dashoffset:80}75%,100%{stroke-dashoffset:${-length}}}`;
  if (file === "hero.svg") {
    svg = swap(svg, `<path d="M17 69H56" opacity=".25"/>`, `<path class="scan" d="M17 69H56" opacity=".25"/>`);
    svg = swap(svg, `<circle cx="36" cy="10" r="8"/><circle cx="9" cy="43" r="8"/><circle cx="60" cy="43" r="8"/><circle cx="36" cy="74" r="8" fill="#B49AFF"/>`,
      `<circle class="nd n1" cx="36" cy="10" r="8"/><circle class="nd n2" cx="9" cy="43" r="8"/><circle class="nd n2" cx="60" cy="43" r="8"/><circle class="out" cx="36" cy="74" r="8" fill="#B49AFF"/>`);
    svg = swap(svg, `<path d="M49 20L62 17L73 70L60 73Z" stroke-linejoin="round"/>`, `<path class="book" d="M49 20L62 17L73 70L60 73Z" stroke-linejoin="round"/>`);
    svg = swap(svg, `<rect x="8" y="45" width="13" height="31" rx="4" opacity=".45"/><rect x="29" y="27" width="13" height="49" rx="4" opacity=".7"/><rect x="50" y="9" width="13" height="67" rx="4"/><path d="M7 21L24 10L41 16L63 1"`,
      `<rect class="bar b1" x="8" y="45" width="13" height="31" rx="4" opacity=".45"/><rect class="bar b2" x="29" y="27" width="13" height="49" rx="4" opacity=".7"/><rect class="bar b3" x="50" y="9" width="13" height="67" rx="4"/><path class="trend" stroke-dasharray="70" d="M7 21L24 10L41 16L63 1"`);
    css +=
      `.scan{animation:sc 3.6s ease-in-out infinite}@keyframes sc{0%,100%{transform:translateY(0);opacity:.25}50%{transform:translateY(-54px);opacity:.95}}` +
      `.nd{animation:nd 4s linear infinite}.n2{animation-delay:.5s}@keyframes nd{0%,30%,100%{fill:#161B22}10%{fill:#B49AFF}}` +
      `.out{transform-box:fill-box;transform-origin:center;animation:ou 4s ease-in-out infinite}@keyframes ou{0%,22%,48%,100%{transform:scale(1)}32%{transform:scale(1.28)}}` +
      `.book{transform-box:fill-box;transform-origin:50% 100%;animation:bk 5s ease-in-out infinite}@keyframes bk{0%,60%,100%{transform:rotate(0)}75%{transform:rotate(-7deg)}88%{transform:rotate(2deg)}}` +
      `.bar{transform-box:fill-box;transform-origin:50% 100%;animation:br 4.5s ease-in-out infinite}.b2{animation-delay:.18s}.b3{animation-delay:.36s}@keyframes br{0%,70%,100%{transform:scaleY(1)}80%{transform:scaleY(.35)}}` +
      `.trend{animation:tr 4.5s ease-in-out infinite}@keyframes tr{0%,70%{stroke-dashoffset:0}80%{stroke-dashoffset:70}100%{stroke-dashoffset:0}}`;
  }
  return swap(svg, "</title>", `</title><style>${motion(css)}</style>`);
}

const out = (name, svg) => {
  writeFileSync(here("../assets/" + name), svg);
  console.log(`${name.padEnd(28)} ${(svg.length / 1024).toFixed(1)} KB`);
};
out("hero.svg", animatedCover("hero.svg", 796));
out("hero-mobile.svg", animatedCover("hero-mobile.svg", 336));
out("pearl-ai.svg", pearlCard(true));
out("pearl-ai-mobile.svg", pearlCard(false));
for (const project of projects) {
  out(`card-${project.slug}.svg`, projectCard(project, true));
  out(`card-${project.slug}-mobile.svg`, projectCard(project, false));
}
out("teaching.svg", teachingCard(true));
out("teaching-mobile.svg", teachingCard(false));
