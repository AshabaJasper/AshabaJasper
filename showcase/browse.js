const sections = [...document.querySelectorAll(".collection")];
const navigation = document.querySelector(".categories");

// Collections are ordinary anchors. Back, forward and old links to an individual demo still work.
function reveal() {
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest(".collection") || sections[0];
  for (const group of sections) group.hidden = group !== section;
  for (const link of navigation.querySelectorAll("a")) {
    if (link.hash === "#" + section.id)
      link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  if (target)
    requestAnimationFrame(() =>
      (target === section ? navigation : target).scrollIntoView({
        block: "start",
      }),
    );
}
window.addEventListener("hashchange", reveal);
reveal();

for (const controls of document.querySelectorAll(".controls")) {
  const panel = controls.closest(".collection");
  const search = controls.querySelector("input");
  const select = controls.querySelector("select");
  const count = controls.querySelector("output");
  const empty = panel.querySelector(".empty");
  const normalize = (value) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const items = [...panel.querySelectorAll("[data-type]")].map((row) => ({
    row,
    text: normalize(row.textContent + " " + row.dataset.type),
  }));
  function update() {
    const words = normalize(search.value).split(" ");
    let visible = 0;
    for (const { row, text } of items) {
      row.hidden =
        Boolean(select.value && select.value !== row.dataset.type) ||
        !words.every((word) => text.includes(word));
      if (!row.hidden) visible++;
    }
    count.textContent = visible + " of " + items.length;
    empty.hidden = visible > 0;
  }
  controls.hidden = false;
  search.addEventListener("input", update);
  select.addEventListener("change", update);
  empty.querySelector("button").addEventListener("click", () => {
    search.value = select.value = "";
    update();
    search.focus();
  });
  update();
}
