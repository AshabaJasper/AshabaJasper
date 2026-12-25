// Draws the share image for the showcase site (og.png).
// The README cover and cards are drawn by profile-art.mjs. This file must not write to ../assets.
// Text becomes outlines, so it looks the same on every device. Run it with: npm run art
import { writeFile } from "node:fs/promises";
import * as fontkit from "fontkit";
import { Resvg } from "@resvg/resvg-js";
import { shape } from "./drawings.mjs";

const file =
  "node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2";
const font = fontkit.openSync(file);
const weights = {};

function text(string, { x, y, size, weight = 500, fill = "#f3f6ef", tracking = 0 }) {
  const face = (weights[weight] ??= font.getVariation({ wght: weight }));
  const scale = size / face.unitsPerEm;
  const run = face.layout(string);
  let at = 0;
  const glyphs = run.glyphs.map((glyph, i) => {
    const { xAdvance, xOffset, yOffset } = run.positions[i];
    const d = glyph.path.toSVG();
    const placed = d ? `<path transform="translate(${Math.round(at + xOffset)} ${yOffset})" d="${d}"/>` : "";
    at += xAdvance + tracking * face.unitsPerEm;
    return placed;
  });
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})">${glyphs.join("")}</g>`;
}

const order = ["quorumbench", "shelfcast", "spanrelay", "tillmatch"];
const art = (slug, x, y, width) =>
  `<g transform="translate(${x} ${y}) scale(${width / 120})" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${shape(slug)}</g>`;
const underline = (x, y, width) =>
  `<path d="M${x} ${y}c${width * 0.3} -7 ${width * 0.62} -9 ${width} -3" fill="none" stroke="#f6d55c" stroke-width="7" stroke-linecap="round"/>`;

function svg(width, height, radius, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="t"><title id="t">Ashaba Joshua Jasper. Data scientist and ML engineer. Kampala, Uganda.</title><rect width="${width}" height="${height}" rx="${radius}" fill="#12261f"/>${body}</svg>\n`;
}
const bold = { weight: 780, tracking: -0.03 };

const share = svg(1200, 630, 0, [
  text("Ashaba Joshua Jasper", { x: 72, y: 158, size: 98, ...bold }),
  underline(76, 196, 420),
  text("Data scientist and ML engineer", { x: 74, y: 270, size: 44 }),
  text("Kampala, Uganda", { x: 74, y: 324, size: 34, fill: "#bccdc2" }),
  ...order.map((slug, i) => art(slug, 78 + i * 276, 412, 210)),
].join(""));
await writeFile("og.png", new Resvg(share).render().asPng());
console.log("Wrote og.png");
