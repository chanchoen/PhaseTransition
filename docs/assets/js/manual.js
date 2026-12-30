// The manual's contents list: marks the section being read, and folds on a narrow screen.
(() => {
  const list = document.querySelector(".toc");
  const links = new Map([...list.querySelectorAll("a")].map((link) => [link.hash.slice(1), link]));
  const chapters = [...document.querySelectorAll(".chapter")];
  const narrow = window.matchMedia("(max-width: 960px)");
  let current = null;

  function markCurrent() {
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 40;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const read = chapters.filter((chapter) => chapter.getBoundingClientRect().top <= line);
    const link = links.get((atEnd ? chapters.at(-1) : read.at(-1))?.id);
    if (link === current) return;
    current?.removeAttribute("aria-current");
    link?.setAttribute("aria-current", "true");
    current = link;
    if (!link) list.scrollTop = 0;
    else if (!narrow.matches) {
      const row = link.getBoundingClientRect(), view = list.getBoundingClientRect();
      if (row.top < view.top + 40 || row.bottom > view.bottom - 40) list.scrollTop += row.top - view.top - view.height / 2;
    }
  }

  const fold = () => { list.open = !narrow.matches; };
  fold();
  narrow.addEventListener("change", fold);
  list.addEventListener("click", (event) => { if (narrow.matches && event.target.closest("a")) list.open = false; });
  window.addEventListener("scroll", markCurrent, { passive: true });
  window.addEventListener("resize", markCurrent);
  markCurrent();
})();
