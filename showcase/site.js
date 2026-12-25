// Small helpers. Every page works without this file.
const menu = document.querySelector(".menu");
document.addEventListener("click", (event) => {
  // The address does not change when it already ends in #apps, so open the list here too.
  if (event.target.closest('a[href$="#apps"]'))
    document.querySelector("#apps details")?.setAttribute("open", "");
  if (!menu?.open) return;
  if (!menu.contains(event.target) || event.target.closest("a")) menu.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu?.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
// Tabbing past the last link closes the menu, so it does not stay open over the page.
menu?.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
});

function followHash() {
  // Older bookmarks used #client-work.
  if (location.hash === "#client-work" && document.querySelector("#projects")) {
    history.replaceState(null, "", "#projects");
    document.querySelector("#projects").scrollIntoView();
  }
  // A link to the apps should show them.
  if (location.hash === "#apps")
    document.querySelector("#apps details")?.setAttribute("open", "");
}
addEventListener("hashchange", followHash);
followHash();

// Wide code can be scrolled with the keyboard.
for (const block of document.querySelectorAll("pre"))
  if (block.scrollWidth > block.clientWidth) block.tabIndex = 0;

// Mark the current section in the contents list.
const contents = [...document.querySelectorAll(".toc > ul > li > a")];
if (contents.length) {
  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries)
        if (isIntersecting) visible.add(target.id);
        else visible.delete(target.id);
      for (const link of contents)
        if (visible.has(link.hash.slice(1))) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
    },
    { rootMargin: "-20% 0px -75% 0px" },
  );
  for (const link of contents) observer.observe(document.querySelector(link.hash));
}
