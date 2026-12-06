(() => {
  if (!("IntersectionObserver" in window) || !window.matchMedia) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealTargets = document.querySelectorAll("[data-reveal]");
  const figure = document.querySelector(".figure");
  const number = figure.querySelector(".num");
  const finalText = number.textContent;
  const total = Number(finalText);
  const countDuration = 950;
  let countFrame;

  function finishCount() {
    cancelAnimationFrame(countFrame);
    countFrame = undefined;
    number.textContent = finalText;
  }

  function startCount() {
    const startedAt = performance.now();
    number.textContent = "0";
    let displayed = 0;

    function tick(now) {
      if (reducedMotion.matches || now - startedAt >= countDuration) {
        finishCount();
        return;
      }

      const progress = Math.max(0, now - startedAt) / countDuration;
      const value = Math.min(total - 1, Math.floor(total * (1 - (1 - progress) ** 2)));
      if (value !== displayed) {
        displayed = value;
        number.textContent = String(value);
      }
      countFrame = requestAnimationFrame(tick);
    }

    countFrame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      observer.unobserve(entry.target);
      if (reducedMotion.matches) continue;

      if (entry.target === figure) {
        startCount();
      } else {
        entry.target.classList.add("is-revealed");
      }
    }
  });

  for (const target of revealTargets) observer.observe(target);
  observer.observe(figure);

  reducedMotion.addEventListener?.("change", ({ matches }) => {
    if (!matches) return;

    if (countFrame !== undefined) finishCount();
    for (const target of revealTargets) target.classList.remove("is-revealed");
  });
})();
