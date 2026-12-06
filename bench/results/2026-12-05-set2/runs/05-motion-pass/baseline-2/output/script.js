(() => {
  if (!('IntersectionObserver' in window) || !('matchMedia' in window)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || typeof reducedMotion.addEventListener !== 'function') return;

  const reveals = document.querySelectorAll('[data-reveal]');
  const figure = document.querySelector('.figure');
  const number = figure.querySelector('.num');
  const finalValue = Number(number.textContent);
  const duration = 850;
  let countFrame;

  function startCount() {
    let startTime;
    number.textContent = '0';

    function tick(now) {
      startTime ??= now;
      const progress = Math.min((now - startTime) / duration, 1);
      const value = String(Math.floor(finalValue * (1 - (1 - progress) ** 2)));

      if (number.textContent !== value) number.textContent = value;
      countFrame = progress < 1 ? requestAnimationFrame(tick) : undefined;
    }

    countFrame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    if (reducedMotion.matches) return;

    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;

      observer.unobserve(target);
      if (target === figure) {
        startCount();
      } else {
        target.classList.replace('is-awaiting-reveal', 'is-revealing');
      }
    }
  });

  observer.observe(figure);
  for (const element of reveals) observer.observe(element);
  for (const element of reveals) element.classList.add('is-awaiting-reveal');

  document.querySelector('main').addEventListener('animationend', ({ target, animationName }) => {
    if (animationName === 'reveal') target.classList.remove('is-revealing');
  });

  reducedMotion.addEventListener('change', (event) => {
    if (!event.matches) return;

    observer.disconnect();
    if (countFrame !== undefined) {
      cancelAnimationFrame(countFrame);
      number.textContent = finalValue;
    }
    for (const element of reveals) {
      element.classList.remove('is-awaiting-reveal', 'is-revealing');
    }
  });
})();
