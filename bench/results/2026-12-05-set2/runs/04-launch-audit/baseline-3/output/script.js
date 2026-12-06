function onMediaChange(query, callback) {
  if (query.addEventListener) {
    query.addEventListener('change', callback);
  } else {
    query.addListener(callback);
  }
}

function setupNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const dropdown = nav.querySelector('.dropdown');
  const summary = dropdown.querySelector('summary');
  const narrow = window.matchMedia('(max-width: 47.5em)');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    nav.hidden = narrow.matches && !expanded;
    if (nav.hidden) dropdown.open = false;
  }

  function updateLayout() {
    const focusWasInNav = nav.contains(document.activeElement);
    const toggleHadFocus = document.activeElement === toggle;
    toggle.hidden = !narrow.matches;
    setExpanded(narrow.matches && focusWasInNav);
    if (toggleHadFocus && toggle.hidden) nav.querySelector('a').focus();
  }

  toggle.addEventListener('click', function () {
    setExpanded(nav.hidden);
  });

  nav.addEventListener('focusout', function (event) {
    if (event.relatedTarget && !dropdown.contains(event.relatedTarget)) {
      dropdown.open = false;
    }
  });

  document.addEventListener('click', function (event) {
    if (!dropdown.contains(event.target)) dropdown.open = false;
  });

  document.querySelector('.site-header').addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;

    if (dropdown.open && dropdown.contains(event.target)) {
      dropdown.open = false;
      summary.focus();
    } else if (narrow.matches && !nav.hidden) {
      setExpanded(false);
      toggle.focus();
    } else {
      return;
    }
    event.preventDefault();
  });

  dropdown.querySelectorAll('a[href*="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.pathname !== window.location.pathname) return;

      const heading = document.getElementById(link.hash.slice(1));
      if (heading) {
        setExpanded(false);
        dropdown.open = false;
        heading.focus();
      }
    });
  });

  onMediaChange(narrow, updateLayout);
  updateLayout();
}

function setupCarousel() {
  const carousel = document.getElementById('carousel');
  if (!carousel) return;

  const slides = carousel.querySelectorAll('.slide');
  const controls = carousel.querySelector('.carousel-controls');
  const rotation = carousel.querySelector('.rotation');
  const status = carousel.querySelector('[role="status"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !reducedMotion.matches;
  let hovering = false;
  let playOnPointerClick;
  let timer;

  slides.forEach(function (slide, index) {
    slide.hidden = index !== current;
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', (index + 1) + ' of ' + slides.length);
  });

  function advance(direction, announce) {
    slides[current].hidden = true;
    current = (current + direction + slides.length) % slides.length;
    slides[current].hidden = false;
    if (announce) {
      const caption = slides[current].querySelector('.caption').textContent;
      status.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length + '. ' + caption;
    } else {
      status.textContent = '';
    }
  }

  function updateRotation() {
    window.clearInterval(timer);
    rotation.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    if (playing && !hovering && !document.hidden) {
      timer = window.setInterval(function () { advance(1, false); }, 4000);
    }
  }

  function pause() {
    playing = false;
    updateRotation();
  }

  carousel.addEventListener('focusin', pause);
  carousel.addEventListener('pointerenter', function (event) {
    if (event.pointerType === 'touch') return;
    hovering = true;
    updateRotation();
  });
  carousel.addEventListener('pointerleave', function () {
    hovering = false;
    updateRotation();
  });

  rotation.addEventListener('pointerdown', function () {
    // Keep the action chosen before pointer focus pauses playback.
    playOnPointerClick = !playing;
  });
  rotation.addEventListener('click', function (event) {
    playing = event.detail && playOnPointerClick !== undefined ? playOnPointerClick : !playing;
    playOnPointerClick = undefined;
    updateRotation();
  });

  carousel.querySelector('.prev').addEventListener('click', function () {
    pause();
    advance(-1, true);
  });
  carousel.querySelector('.next').addEventListener('click', function () {
    pause();
    advance(1, true);
  });

  onMediaChange(reducedMotion, function () {
    if (reducedMotion.matches) pause();
  });
  document.addEventListener('visibilitychange', updateRotation);

  controls.hidden = false;
  updateRotation();
}

function setupOrder() {
  const summary = document.getElementById('order-summary');
  if (!summary) return;

  const countLabel = document.getElementById('order-count');
  const unitLabel = document.getElementById('order-unit');
  let count = 0;
  document.querySelectorAll('.add').forEach(function (button) {
    button.addEventListener('click', function () {
      count += 1;
      countLabel.textContent = count;
      unitLabel.textContent = count === 1 ? 'item' : 'items';
    });
    button.hidden = false;
  });
  summary.hidden = false;
}

function setupCakeForm() {
  const form = document.getElementById('cake-form');
  if (!form) return;

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const status = document.getElementById('cake-status');
  const thanks = document.getElementById('thanks');

  function updateError(field, message) {
    const error = document.getElementById(field.getAttribute('aria-describedby'));
    error.textContent = message;
    error.hidden = !message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  }

  function nameError() {
    return name.value.trim() ? '' : 'Enter your name.';
  }

  function emailError() {
    if (email.validity.valueMissing) return 'Enter your email address.';
    return email.validity.typeMismatch ? 'Enter an email address such as name@example.com.' : '';
  }

  name.addEventListener('input', function () {
    if (name.hasAttribute('aria-invalid') && !nameError()) updateError(name, '');
  });
  email.addEventListener('input', function () {
    if (email.hasAttribute('aria-invalid') && !emailError()) updateError(email, '');
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    const nameMessage = nameError();
    const emailMessage = emailError();
    updateError(name, nameMessage);
    updateError(email, emailMessage);
    if (nameMessage || emailMessage) {
      const firstInvalid = nameMessage ? name : email;
      if (document.activeElement === firstInvalid) {
        status.textContent = nameMessage || emailMessage;
      } else {
        status.textContent = '';
        firstInvalid.focus();
      }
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
