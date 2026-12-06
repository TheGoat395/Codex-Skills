function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  if (!toggle) return;

  const nav = document.getElementById('site-nav');
  const dropdown = nav.querySelector('.dropdown');
  const summary = dropdown.querySelector('summary');
  const narrow = window.matchMedia('(max-width: 42rem)');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    if (!expanded) dropdown.open = false;
  }

  toggle.addEventListener('click', function () {
    setExpanded(toggle.getAttribute('aria-expanded') === 'false');
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;

    if (dropdown.open) {
      dropdown.open = false;
      if (dropdown.contains(document.activeElement)) summary.focus();
    } else if (narrow.matches && toggle.getAttribute('aria-expanded') === 'true' &&
        (nav.contains(document.activeElement) || document.activeElement === toggle)) {
      setExpanded(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', function (event) {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });

  nav.addEventListener('click', function (event) {
    const link = event.target.closest('a');
    if (!link || link.pathname !== location.pathname || !link.hash) return;

    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      if (narrow.matches) setExpanded(false);
      dropdown.open = false;
      target.focus({ preventScroll: true });
    }
  });

  function handleLayoutChange() {
    if (narrow.matches && nav.contains(document.activeElement)) setExpanded(true);
    if (!narrow.matches && document.activeElement === toggle) nav.querySelector('a').focus();
  }
  if (narrow.addEventListener) narrow.addEventListener('change', handleLayoutChange);
  else narrow.addListener(handleLayoutChange);

  toggle.hidden = false;
}

function initCarousel() {
  const carousel = document.getElementById('carousel');
  if (!carousel) return;

  const slides = carousel.querySelectorAll('.slide');
  const controls = carousel.querySelector('.carousel-controls');
  const rotation = carousel.querySelector('.rotation');
  const status = carousel.querySelector('[role="status"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !motion.matches;
  let hovered = false;
  let timer;

  function move(direction, announce) {
    slides[current].hidden = true;
    current = (current + direction + slides.length) % slides.length;
    slides[current].hidden = false;
    if (announce) {
      const heading = slides[current].querySelector('h2').textContent;
      status.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length + '. ' + heading;
    }
  }

  function updateRotation() {
    window.clearInterval(timer);
    rotation.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    if (playing && !hovered && !document.hidden) {
      timer = window.setInterval(function () { move(1, false); }, 4000);
    }
  }

  function pause() {
    playing = false;
    updateRotation();
  }

  function manualMove(direction) {
    pause();
    move(direction, true);
  }

  rotation.addEventListener('click', function () {
    playing = !playing;
    updateRotation();
  });
  carousel.querySelector('.prev').addEventListener('click', function () { manualMove(-1); });
  carousel.querySelector('.next').addEventListener('click', function () { manualMove(1); });

  carousel.addEventListener('pointerenter', function (event) {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    updateRotation();
  });
  carousel.addEventListener('pointerleave', function (event) {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    updateRotation();
  });
  carousel.addEventListener('focusin', function (event) {
    if (!window.CSS || !CSS.supports('selector(:focus-visible)') ||
        event.target.matches(':focus-visible')) pause();
  });
  document.addEventListener('visibilitychange', updateRotation);
  function handleMotionChange() {
    if (motion.matches) pause();
  }
  if (motion.addEventListener) motion.addEventListener('change', handleMotionChange);
  else motion.addListener(handleMotionChange);

  slides.forEach(function (slide, index) { slide.hidden = index !== current; });
  carousel.classList.add('is-ready');
  controls.hidden = false;
  updateRotation();
}

function initOrderCounter() {
  const counter = document.getElementById('order-count');
  if (!counter) return;

  const unit = document.getElementById('order-unit');
  let count = 0;
  document.querySelectorAll('.add').forEach(function (button) {
    button.addEventListener('click', function () {
      count += 1;
      counter.textContent = count;
      unit.textContent = count === 1 ? 'item' : 'items';
    });
    button.disabled = false;
  });
}

function initCakeForm() {
  const form = document.getElementById('cake-form');
  if (!form) return;

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const summary = document.getElementById('form-error');
  const thanks = document.getElementById('thanks');

  function setError(field, invalid) {
    const error = document.getElementById(field.id + '-error');
    error.hidden = !invalid;
    if (invalid) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  name.addEventListener('input', function () {
    if (name.value.trim()) setError(name, false);
    summary.textContent = '';
  });
  email.addEventListener('input', function () {
    if (email.validity.valid) setError(email, false);
    summary.textContent = '';
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const invalidName = !name.value.trim();
    const invalidEmail = !email.validity.valid;
    setError(name, invalidName);
    setError(email, invalidEmail);

    if (invalidName || invalidEmail) {
      summary.textContent = 'Check the highlighted fields and try again.';
      (invalidName ? name : email).focus();
      return;
    }

    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });

  form.querySelector('fieldset').disabled = false;
}

initNavigation();
initCarousel();
initOrderCounter();
initCakeForm();
