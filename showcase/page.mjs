// The parts every page shares: head tags, header and footer.
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const escape = (text) => text.replace(/[&<>"]/g, (c) => entities[c]);

export const SITE = "https://ashabajasper.github.io/AshabaJasper/";
export const links = {
  portfolio: "https://ashabajasper.dev",
  work: "https://ashabajasper.dev/work",
  github: "https://github.com/AshabaJasper",
  linkedin: "https://www.linkedin.com/in/ashaba-jasper-joshua/",
  email: "mailto:ashabajasper@gmail.com",
  // No `cv` entry until the public CV is live on ashabajasper.dev. Add `cv: "<url>"` here
  // and the header, the phone menu and the home page show "Download CV" again.
};

/** The "Download CV" link, or nothing while `links.cv` is not set. */
export const cvLink = (attributes = "") =>
  links.cv ? `<a${attributes} href="${links.cv}">Download CV</a>` : "";

/**
 * `up` is the relative path back to the site root, so pages work under any origin or folder.
 * `route` is the page's own path from the site root, used for the canonical URL.
 */
export function page({ title, description, route, up, image, body, scripts = [], indexed = true }) {
  const canonical = SITE + route;
  const nav = [
    ["demos", "ML and data"],
    ["projects", "Client work"],
    ["repositories", "More code"],
    ["apps", "Apps"],
  ]
    .map(([id, name]) => `<a href="${up}#${id}">${name}</a>`)
    .join("");
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
${indexed ? `<link rel="canonical" href="${canonical}">` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#12261f">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ashaba Joshua Jasper">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE + image.path}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(image.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(title)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${SITE + image.path}">
<link rel="preload" href="${up}fonts/schibsted.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${up}site.css">
<script defer src="${up}site.js"></script>
${scripts.map((src) => `<script defer src="${up}${src}"></script>`).join("\n")}
</head>
<body id="top">
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><div class="wrap">
<a class="brand" href="${up}"><img src="${up}avatar.webp" alt="" width="36" height="36">Ashaba Joshua Jasper</a>
<nav aria-label="Sections">${nav}</nav>
${cvLink(' class="cv"')}
<details class="menu"><summary>Menu</summary><div>${nav}${cvLink()}</div></details>
</div></header>
<main id="main">
${body}
</main>
<footer><div class="wrap">
<span>© 2026 Ashaba Joshua Jasper</span>
<a href="${links.portfolio}">Portfolio</a>
<a href="${links.github}">GitHub</a>
<a href="${links.linkedin}">LinkedIn</a>
<a href="${links.email}">Email</a>
<a href="#top">Back to top</a>
</div></footer>
</body>
</html>
`;
}
