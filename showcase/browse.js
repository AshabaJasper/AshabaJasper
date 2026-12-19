// Preserve previous bookmarks while keeping navigation usable without JavaScript.
function oldBookmark() {
  if (location.hash === "#client-work") {
    history.replaceState(null, "", "#projects");
    document.querySelector("#projects").scrollIntoView();
  }
}

for (const controls of document.querySelectorAll(".controls")) {
  const section = controls.closest(".collection");
  const search = controls.querySelector("input");
  const select = controls.querySelector("select");
  const count = controls.querySelector("output");
  const empty = section.querySelector(".empty");
  const more = section.querySelector(".more");
  const noun = section.id === "apps" ? "apps" : "projects";
  const normalize = (value) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const items = [...section.querySelectorAll("[data-type]")].map((row) => ({
    row,
    text: normalize(row.textContent + " " + row.dataset.type),
  }));
  let expanded = false;
  function update() {
    const term = normalize(search.value);
    const words = term.split(" ");
    const filtering = term || select.value;
    let visible = 0;
    for (const { row, text } of items) {
      row.hidden =
        !!(select.value && select.value !== row.dataset.type) ||
        !words.every((word) => text.includes(word)) ||
        !!(
          more &&
          !expanded &&
          !filtering &&
          !row.classList.contains("feature")
        );
      if (!row.hidden) visible++;
    }
    count.textContent = visible + " of " + items.length;
    empty.hidden = visible > 0;
    if (more) {
      more.hidden = !!filtering;
      more.textContent = expanded
        ? "Show featured " + noun + " only ↑"
        : "Show all " + items.length + " " + noun + " ↓";
      more.setAttribute("aria-expanded", String(expanded));
    }
  }
  controls.hidden = false;
  search.addEventListener("input", update);
  select.addEventListener("change", update);
  empty.querySelector("button").addEventListener("click", () => {
    search.value = select.value = "";
    update();
    search.focus();
  });
  more?.addEventListener("click", () => {
    expanded = !expanded;
    update();
    if (expanded) {
      const first = section.querySelector("li:not(.feature) a");
      first.focus({ preventScroll: true });
      first.closest("li").scrollIntoView({ block: "start" });
    } else {
      search.focus({ preventScroll: true });
      section.scrollIntoView();
    }
  });
  update();
}
window.addEventListener("hashchange", oldBookmark);
oldBookmark();
