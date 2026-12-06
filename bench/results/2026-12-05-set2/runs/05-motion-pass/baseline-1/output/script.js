function initMotion() {
  if (!window.IntersectionObserver || !window.matchMedia) return;

  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const figure = document.querySelector('.figure');
  const number = figure.querySelector('.num');
  const finalText = number.textContent;
  const total = Number(finalText);
  const countThreshold = 0.35;

  function countUp() {
    let start;

    function tick(now) {
      if (!motion.matches) {
        number.textContent = finalText;
        return;
      }

      if (start === undefined) start = now;
      const progress = Math.min((now - start) / 850, 1);
      const value = Math.floor(total * (1 - (1 - progress) ** 2));
      const nextText = String(value);
      if (number.textContent !== nextText) number.textContent = nextText;
      if (progress < 1) window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting) continue;
      if (target === figure && intersectionRatio < countThreshold) continue;
      observer.unobserve(target);
      if (!motion.matches) continue;

      if (target === figure) {
        countUp();
      } else if (!target.matches(':focus-within')) {
        target.classList.add('is-revealing');
      }
    }
  }, { threshold: [0, countThreshold] });

  function clearReveal(event) {
    if (event.animationName === 'reveal') event.target.classList.remove('is-revealing');
  }

  document.addEventListener('animationend', clearReveal);
  document.addEventListener('animationcancel', clearReveal);
  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
  observer.observe(figure);
}

initMotion();
