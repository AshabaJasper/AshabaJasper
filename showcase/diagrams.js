// Draws the Mermaid diagrams with the copy of Mermaid in this site.
// The library is large, so it loads when a diagram comes near the screen.
// If it fails, the text of the diagram and the link to GitHub stay on the page.
const figures = [...document.querySelectorAll(".diagram")];
const library = new URL("mermaid/mermaid.min.js", document.currentScript.src).href;
let loading;

function load() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = library;
    script.onload = resolve;
    script.onerror = () => reject(Error("Mermaid did not load"));
    document.head.append(script);
  }).then(() =>
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      fontFamily: '"Schibsted Grotesk", system-ui, sans-serif',
      flowchart: { useMaxWidth: false },
      sequence: { useMaxWidth: false },
      themeVariables: {
        darkMode: true,
        fontSize: "16px",
        background: "#0c1a15",
        primaryColor: "#1e3b31",
        primaryTextColor: "#f3f6ef",
        primaryBorderColor: "#6f9484",
        secondaryColor: "#2a4a3e",
        tertiaryColor: "#16302a",
        lineColor: "#f6d55c",
        textColor: "#f3f6ef",
        edgeLabelBackground: "#0c1a15",
        noteBkgColor: "#2a4a3e",
        noteTextColor: "#f3f6ef",
      },
    }),
  );
  return loading;
}

async function draw(figure) {
  const source = figure.querySelector("pre");
  const text = source.textContent;
  // A left-to-right chart that is too wide for the page is drawn from top to bottom.
  const upright = text.replace(/^(\s*(?:flowchart|graph)\s+)LR\b/m, "$1TB");
  try {
    await Promise.all([load(), document.fonts.ready]);
    const id = "diagram-" + figures.indexOf(figure);
    const box = document.createElement("div");
    box.className = "drawn";
    box.tabIndex = 0;
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Diagram");
    box.innerHTML = (await window.mermaid.render(id, text)).svg;
    source.replaceWith(box);
    if (box.scrollWidth > box.clientWidth && upright !== text)
      box.innerHTML = (await window.mermaid.render(id + "-upright", upright)).svg;
  } catch (error) {
    console.warn("A diagram could not be drawn.", error);
  }
}

const near = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries)
      if (isIntersecting) {
        near.unobserve(target);
        draw(target);
      }
  },
  { rootMargin: "800px" },
);
for (const figure of figures) near.observe(figure);
