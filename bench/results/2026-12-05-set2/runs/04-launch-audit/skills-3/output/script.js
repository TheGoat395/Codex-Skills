'use strict';

function watchMedia(query, onChange) {
  if (query.addEventListener) {
    query.addEventListener('change', onChange);
  } else {
    query.addListener(onChange);
  }
}

function setupNavigation() {
  const nav = document.getElementById('site-nav');
  if (!nav) return;

  const toggle = document.querySelector('.menu-toggle');
  const dropdown = nav.querySelector('.dropdown');
  const summary = dropdown.querySelector('summary');
  const compact = window.matchMedia('(max-width: 44rem)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = compact.matches && !open;
    if (nav.hidden) dropdown.open = false;
  }

  function syncLayout() {
    const toggleHadFocus = document.activeElement === toggle;
    const navHadFocus = nav.contains(document.activeElement);
    toggle.hidden = !compact.matches;
    setOpen(compact.matches && navHadFocus);
    if (toggleHadFocus && !compact.matches) nav.querySelector('a').focus();
  }

  toggle.addEventListener('click', function () {
    setOpen(nav.hidden);
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;

    if (dropdown.open && dropdown.contains(document.activeElement)) {
      dropdown.open = false;
      summary.focus();
    } else if (compact.matches && !nav.hidden && (nav.contains(document.activeElement) || document.activeElement === toggle)) {
      setOpen(false);
      toggle.focus();
    }
  });

  dropdown.addEventListener('focusout', function (event) {
    if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) dropdown.open = false;
  });

  document.addEventListener('click', function (event) {
    if (dropdown.open && !dropdown.contains(event.target)) {
      if (dropdown.contains(document.activeElement)) summary.focus();
      dropdown.open = false;
    }
  });

  nav.addEventListener('click', function (event) {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = link.hash;
    if (hash && link.pathname === window.location.pathname) {
      const destination = document.getElementById(hash.slice(1));
      if (destination) {
        destination.focus();
        if (compact.matches) setOpen(false);
        dropdown.open = false;
      }
    }
  });

  syncLayout();
  watchMedia(compact, syncLayout);
}

function setupCarousel() {
  const carousel = document.querySelector('.carousel');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('.slide'));
  const controls = carousel.querySelector('.carousel-controls');
  const status = document.getElementById('carousel-status');
  const rotation = document.getElementById('carousel-rotation');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer;
  let playing = !reducedMotion.matches;
  let hovered = false;
  let wasPlayingOnPress;

  function showSlide(index, announce) {
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, position) {
      const inactive = position !== current;
      slide.classList.toggle('is-inactive', inactive);
      slide.setAttribute('aria-hidden', String(inactive));
    });
    if (announce) {
      status.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length + '. ' +
        slides[current].querySelector('.caption').textContent;
    }
  }

  function syncRotation() {
    window.clearInterval(timer);
    rotation.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    if (playing && !hovered && !document.hidden) {
      timer = window.setInterval(function () { showSlide(current + 1, false); }, 4000);
    }
  }

  function stopRotation() {
    playing = false;
    syncRotation();
  }

  function step(direction) {
    stopRotation();
    showSlide(current + direction, true);
  }

  rotation.addEventListener('pointerdown', function () {
    wasPlayingOnPress = playing;
  });
  rotation.addEventListener('pointercancel', function () {
    wasPlayingOnPress = undefined;
  });
  rotation.addEventListener('click', function (event) {
    const wasPlaying = event.detail > 0 && wasPlayingOnPress !== undefined ? wasPlayingOnPress : playing;
    wasPlayingOnPress = undefined;
    playing = !wasPlaying;
    if (playing) status.textContent = '';
    syncRotation();
  });
  document.getElementById('carousel-prev').addEventListener('click', function () { step(-1); });
  document.getElementById('carousel-next').addEventListener('click', function () { step(1); });
  carousel.addEventListener('focusin', function (event) {
    if (playing && !carousel.contains(event.relatedTarget)) stopRotation();
  });
  carousel.addEventListener('pointerenter', function (event) {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    syncRotation();
  });
  carousel.addEventListener('pointerleave', function (event) {
    if (event.pointerType !== 'mouse') return;
    hovered = false;
    syncRotation();
  });
  document.addEventListener('visibilitychange', syncRotation);
  watchMedia(reducedMotion, function (event) {
    if (event.matches) stopRotation();
  });

  showSlide(0, false);
  carousel.classList.add('is-ready');
  controls.hidden = false;
  syncRotation();
}

function setupOrder() {
  const countLabel = document.getElementById('order-count');
  if (!countLabel) return;

  let count = 0;
  document.querySelectorAll('.add').forEach(function (button) {
    button.addEventListener('click', function () {
      count += 1;
      countLabel.textContent = count + (count === 1 ? ' item' : ' items');
    });
    button.hidden = false;
  });
  countLabel.closest('.order').hidden = false;
}

function setupCakeForm() {
  const form = document.getElementById('cake-form');
  if (!form) return;

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const thanks = document.getElementById('thanks');

  function validate(field) {
    const error = document.getElementById(field.id + '-error');
    const valid = field === name ? Boolean(name.value.trim()) : email.validity.valid;
    if (valid) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
      error.hidden = true;
      error.textContent = '';
    } else {
      error.textContent = field === name ? 'Enter your name.' : 'Enter a valid email address.';
      error.hidden = false;
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    }
    return valid;
  }

  [name, email].forEach(function (field) {
    field.addEventListener('input', function () {
      if (field.hasAttribute('aria-invalid')) validate(field);
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const validName = validate(name);
    const validEmail = validate(email);
    if (!validName || !validEmail) {
      (validName ? email : name).focus();
      return;
    }

    form.hidden = true;
    thanks.hidden = false;
    thanks.focus();
  });

  form.hidden = false;
}

setupNavigation();
setupCarousel();
setupOrder();
setupCakeForm();
