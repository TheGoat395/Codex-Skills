function initHomepageMotion() {
  if (typeof IntersectionObserver !== 'function' || typeof matchMedia !== 'function') return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const headings = document.querySelectorAll('main section > h1, main section > h2');
  const cards = document.querySelectorAll('.cards > .card');
  const figure = document.querySelector('.figure');

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches) continue;

      if (target === figure) {
        countUp(figure.querySelector('.num'), reducedMotion);
      } else if (target.classList.contains('card')) {
        target.classList.add('card-reveal');
      } else {
        target.parentElement.classList.add('section-reveal');
      }
    }
  });

  for (const target of [...headings, ...cards, figure]) observer.observe(target);
}

function countUp(number, reducedMotion) {
  const finalValue = Number(number.firstElementChild.textContent);
  const display = number.querySelector('.num-animation');
  const duration = 720;
  const startedAt = performance.now();

  display.textContent = '0';
  number.classList.add('is-counting');

  function update(now) {
    const progress = Math.min(1, (now - startedAt) / duration);
    if (progress === 1 || reducedMotion.matches) {
      number.classList.remove('is-counting');
      display.textContent = '';
      return;
    }

    const nextValue = String(Math.floor(finalValue * (1 - (1 - progress) ** 2)));
    if (display.textContent !== nextValue) display.textContent = nextValue;
    requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

initHomepageMotion();
