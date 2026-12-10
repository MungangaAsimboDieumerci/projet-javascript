export function initSliders() {
  document.querySelectorAll("[data-prev]").forEach((btn) => {
    const targetId = btn.getAttribute("data-prev");
    const row = document.getElementById(targetId);
    if (!row) return;

    btn.addEventListener("click", () => {
      const step = row.clientWidth
        ? Math.max(260, row.clientWidth * 0.75)
        : 480;
      if (row.scrollLeft <= 2) {
        row.scrollTo({ left: row.scrollWidth, behavior: "smooth" });
      } else {
        row.scrollBy({ left: -step, behavior: "smooth" });
      }
    });
  });

  document.querySelectorAll("[data-next]").forEach((btn) => {
    const targetId = btn.getAttribute("data-next");
    const row = document.getElementById(targetId);
    if (!row) return;

    btn.addEventListener("click", () => {
      const step = row.clientWidth
        ? Math.max(260, row.clientWidth * 0.75)
        : 480;
      const maxScroll = row.scrollWidth - row.clientWidth - 2;
      if (row.scrollLeft >= maxScroll) {
        row.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        row.scrollBy({ left: step, behavior: "smooth" });
      }
    });
  });
}
