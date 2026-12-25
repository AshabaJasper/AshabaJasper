// One small line drawing per demo. They show how each project works, and carry no data.
// Used on the home page, and by art.mjs in the share image.
const C = { chalk: "#f3f6ef", yellow: "#f6d55c", blue: "#9ed2ea", pink: "#f2a79b" };
const line = (d, colour = "chalk", extra = "") =>
  `<path d="${d}" stroke="${C[colour]}" ${extra}/>`;
const dashed = 'stroke-dasharray="2 7"';

const shapes = {
  // Three votes meet. Two agree and pass, one points to a person.
  quorumbench: [
    line("M20 14a6 6 0 1 0 .1 0zM20 34a6 6 0 1 0 .1 0zM20 54a6 6 0 1 0 .1 0z"),
    line("M30 21C46 23 50 32 62 33M30 40H62"),
    line("M30 60C46 60 56 60 78 60", "pink", dashed),
    line("M62 37a10 10 0 1 0 20 0a10 10 0 1 0-20 0M67 37l4 4 7-8", "yellow"),
    line("M92 54a5 5 0 1 0 .1 0zM82 74c1-11 20-11 21 0", "pink"),
  ],
  // Known sales, then a forecast with a widening range.
  shelfcast: [
    line("M10 8V72H112"),
    line("M18 54L28 44 38 52 48 32 58 40 68 28"),
    line("M68 28L108 10M68 28L108 52", "blue", dashed),
    line("M68 28L82 32 95 24 108 30", "yellow"),
  ],
  // A trace: one step takes most of the time.
  spanrelay: [
    line("M10 12H110M10 28H34M34 44H48"),
    line("M34 60H100", "yellow", 'stroke-width="9"'),
    line("M100 76H110"),
    line("M34 28V44M100 60V76", "blue", dashed),
  ],
  // Two ledgers, row by row. One payout is short.
  tillmatch: [
    line("M10 14H50M10 34H50M10 54H50M10 74H50"),
    line("M70 14H110M70 34H110M70 74H110"),
    line("M70 54H92"),
    line("M98 54H112", "yellow", 'stroke-width="7"'),
    line("M56 14h8M56 34h8M56 74h8", "blue"),
  ],
};

export const shape = (slug) => (shapes[slug] ?? []).join("");

export const drawing = (slug) =>
  `<svg class="drawing" viewBox="0 0 120 84" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape(slug)}</svg>`;
