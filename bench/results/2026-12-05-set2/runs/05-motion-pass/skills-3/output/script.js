(() => {
  if (typeof IntersectionObserver !== 'function') return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const figure = document.querySelector('.figure');
  const number = figure.querySelector('.num');
  const finalValue = Number(number.textContent);
  let frame = 0;
  let tick;

  function finishCount() {
    cancelAnimationFrame(frame);
    tick?.remove();
    number.classList.remove('is-counting');
  }

  function countUp() {
    tick = document.createElement('span');
    tick.className = 'num-tick';
    tick.setAttribute('aria-hidden', 'true');
    tick.hidden = true;
    tick.textContent = '0';
    number.append(tick);
    number.classList.add('is-counting');

    const start = performance.now();
    function update(now) {
      const progress = Math.min((now - start) / 850, 1);
      if (progress >= 1 || !motion.matches) {
        finishCount();
        return;
      }

      const value = String(Math.floor(finalValue * (1 - (1 - progress) ** 2)));
      if (tick.textContent !== value) tick.textContent = value;
      frame = requestAnimationFrame(update);
    }
    frame = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < 0.1) continue;
      observer.unobserve(target);
      if (!motion.matches) continue;

      if (target === figure) countUp();
      else target.classList.add('is-revealing');
    }
  }, { threshold: 0.1 });

  document.querySelectorAll('main section, .card, .figure').forEach((target) => {
    observer.observe(target);
  });

  motion.addEventListener?.('change', () => {
    if (motion.matches) return;
    finishCount();
    document.querySelectorAll('.is-revealing').forEach((target) => {
      target.classList.remove('is-revealing');
    });
  });
})();
