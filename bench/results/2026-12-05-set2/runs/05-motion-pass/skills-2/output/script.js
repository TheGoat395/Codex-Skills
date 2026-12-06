(() => {
  if (!('IntersectionObserver' in window) || !('matchMedia' in window)) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motion.matches) return;

  const figure = document.querySelector('.figure');
  const number = figure.querySelector('.num');
  const finalValue = Number(number.textContent);
  let countFrame = null;

  function countUp() {
    const duration = 640;
    let startedAt;
    let displayedValue = 0;
    number.textContent = displayedValue;

    function tick(now) {
      startedAt ??= now;
      const progress = Math.min((now - startedAt) / duration, 1);
      const value = Math.floor(finalValue * (1 - (1 - progress) ** 2));

      if (!motion.matches || progress === 1) {
        number.textContent = finalValue;
        countFrame = null;
        return;
      }

      if (value !== displayedValue) {
        number.textContent = value;
        displayedValue = value;
      }
      countFrame = requestAnimationFrame(tick);
    }

    countFrame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    if (!motion.matches) return;

    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < 0.15) continue;

      observer.unobserve(target);
      if (target === figure) {
        countUp();
      } else {
        target.classList.add('is-revealing');
      }
    }
  }, { threshold: 0.15 });

  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
  observer.observe(figure);

  motion.addEventListener?.('change', () => {
    if (motion.matches) return;

    observer.disconnect();
    if (countFrame !== null) {
      cancelAnimationFrame(countFrame);
      countFrame = null;
      number.textContent = finalValue;
    }
    document.querySelectorAll('.is-revealing').forEach((element) => {
      element.classList.remove('is-revealing');
    });
  });
})();
