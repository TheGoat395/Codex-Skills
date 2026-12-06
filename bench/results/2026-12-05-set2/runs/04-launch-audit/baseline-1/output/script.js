'use strict';

const header = document.querySelector('.site-header');
if (header) {
  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('.site-nav');
  const menu = nav.querySelector('details');
  const summary = menu.querySelector('summary');

  function setNavigation(open) {
    toggle.setAttribute('aria-expanded', String(open));
    if (!open) menu.open = false;
  }

  toggle.addEventListener('click', () => {
    setNavigation(toggle.getAttribute('aria-expanded') === 'false');
  });

  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (menu.open && menu.contains(event.target)) {
      menu.open = false;
      summary.focus();
    } else if (toggle.getAttribute('aria-expanded') === 'true' && toggle.getClientRects().length) {
      setNavigation(false);
      toggle.focus();
    } else {
      return;
    }
    event.preventDefault();
  });

  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });

  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });

  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !link.hash || link.pathname !== location.pathname ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      setNavigation(false);
      target.focus();
    }
  });

  toggle.hidden = false;
}

const carousel = document.querySelector('.carousel');
if (carousel) {
  const slides = Array.from(carousel.querySelectorAll('.slide'));
  const controls = carousel.querySelector('.carousel-controls');
  const rotation = controls.querySelector('.rotation');
  const status = carousel.querySelector('#slide-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let rotating = !reducedMotion.matches;
  let pointerOver = false;
  let pointerRotationIntent;
  let timer;

  function move(direction, announce) {
    slides[current].hidden = true;
    current = (current + direction + slides.length) % slides.length;
    slides[current].hidden = false;
    if (announce) {
      const caption = slides[current].querySelector('.caption').textContent;
      status.textContent = `Slide ${current + 1} of ${slides.length}. ${caption}`;
    } else {
      status.textContent = '';
    }
  }

  function updateTimer() {
    window.clearInterval(timer);
    if (rotating && !pointerOver && !document.hidden) {
      timer = window.setInterval(() => move(1, false), 4000);
    }
  }

  function setRotation(enabled) {
    rotating = enabled;
    rotation.textContent = enabled ? 'Pause slideshow' : 'Play slideshow';
    updateTimer();
  }

  function moveManually(direction) {
    setRotation(false);
    move(direction, true);
  }

  controls.querySelector('.prev').addEventListener('click', () => moveManually(-1));
  controls.querySelector('.next').addEventListener('click', () => moveManually(1));

  // Focusing the button pauses rotation. Preserve the pointer's intended action.
  rotation.addEventListener('pointerdown', () => { pointerRotationIntent = !rotating; });
  rotation.addEventListener('pointercancel', () => { pointerRotationIntent = undefined; });
  rotation.addEventListener('click', (event) => {
    const usePointerIntent = event.detail > 0 && pointerRotationIntent !== undefined;
    setRotation(usePointerIntent ? pointerRotationIntent : !rotating);
    pointerRotationIntent = undefined;
  });

  carousel.addEventListener('focusin', () => setRotation(false));
  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointerOver = true;
    updateTimer();
  });
  carousel.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointerOver = false;
    updateTimer();
  });
  document.addEventListener('visibilitychange', updateTimer);

  function handleMotionChange(event) {
    if (event.matches) setRotation(false);
  }

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', handleMotionChange);
  } else {
    reducedMotion.addListener(handleMotionChange);
  }

  slides.slice(1).forEach((slide) => { slide.hidden = true; });
  controls.hidden = false;
  setRotation(rotating);
}

const orderCount = document.getElementById('order-count');
if (orderCount) {
  let count = 0;
  document.querySelectorAll('.add').forEach((button) => {
    button.addEventListener('click', () => {
      count += 1;
      orderCount.textContent = count;
    });
    button.hidden = false;
  });
  document.getElementById('order-unavailable').hidden = true;
}

const form = document.getElementById('cake-form');
if (form) {
  const name = form.elements.namedItem('name');
  const email = form.elements.namedItem('email');
  const fields = [name, email];
  const thanks = document.getElementById('thanks');
  const formStatus = document.getElementById('cake-status');

  function isValid(field) {
    return field.value.trim() !== '' && field.validity.valid;
  }

  function setFieldError(field, invalid) {
    const error = document.getElementById(`${field.id}-error`);
    error.hidden = !invalid;
    if (invalid) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      formStatus.textContent = '';
      if (isValid(field)) setFieldError(field, false);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    formStatus.textContent = '';
    const invalidFields = fields.filter((field) => !isValid(field));
    fields.forEach((field) => setFieldError(field, invalidFields.includes(field)));

    const firstInvalid = invalidFields[0];
    if (firstInvalid) {
      if (firstInvalid === document.activeElement) {
        formStatus.textContent = document.getElementById(`${firstInvalid.id}-error`).textContent;
      } else {
        firstInvalid.focus();
      }
      return;
    }

    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });

  form.hidden = false;
  document.getElementById('cake-unavailable').hidden = true;
}
