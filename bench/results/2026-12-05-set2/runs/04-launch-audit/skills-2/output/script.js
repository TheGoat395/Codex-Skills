const menu = document.querySelector('.dropdown');
if (menu) {
  const summary = menu.querySelector('summary');

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open && menu.contains(document.activeElement)) {
      menu.open = false;
      summary.focus();
    }
  });

  document.addEventListener('focusin', (event) => {
    if (!menu.contains(event.target)) menu.open = false;
  });

  document.addEventListener('click', (event) => {
    if (!menu.open) return;
    const link = event.target.closest('a');
    if (link && menu.contains(link)) {
      menu.open = false;
      if (link.hash && link.pathname === location.pathname) {
        const heading = document.getElementById(link.hash.slice(1));
        if (heading) {
          heading.tabIndex = -1;
          heading.focus();
        }
      }
    } else if (!menu.contains(event.target)) {
      if (menu.contains(document.activeElement)) summary.focus();
      menu.open = false;
    }
  });
}

const carousel = document.querySelector('.carousel');
if (carousel) {
  const slides = Array.from(carousel.querySelectorAll('.slide'));
  const controls = carousel.querySelector('.carousel-controls');
  const rotation = controls.querySelector('.rotation');
  const status = carousel.querySelector('.slide-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let playing = !reducedMotion.matches;
  let hovering = false;
  let focused = false;
  let timer;

  function showSlide(index, announce) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => { slide.hidden = position !== current; });
    if (announce) {
      const caption = slides[current].querySelector('.caption') || carousel.querySelector('h1');
      status.textContent = `Slide ${current + 1} of ${slides.length}. ${caption.textContent}`;
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    rotation.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
    if (playing && !hovering && !focused && !document.hidden) {
      timer = window.setTimeout(() => {
        showSlide(current + 1, false);
        schedule();
      }, 4000);
    }
  }

  function move(direction) {
    playing = false;
    showSlide(current + direction, true);
    schedule();
  }

  rotation.addEventListener('click', () => {
    playing = !playing;
    focused = false;
    schedule();
  });
  controls.querySelector('.prev').addEventListener('click', () => move(-1));
  controls.querySelector('.next').addEventListener('click', () => move(1));

  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      hovering = true;
      schedule();
    }
  });
  carousel.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });
  carousel.addEventListener('focusin', () => {
    focused = true;
    schedule();
  });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) {
      focused = false;
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);

  function stopForReducedMotion(event) {
    if (event.matches) {
      playing = false;
      schedule();
    }
  }
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', stopForReducedMotion);
  } else {
    reducedMotion.addListener(stopForReducedMotion);
  }

  showSlide(0, false);
  controls.hidden = false;
  schedule();
}

const orderCount = document.getElementById('order-count');
if (orderCount) {
  const orderUnit = document.getElementById('order-unit');
  let count = 0;
  document.querySelectorAll('.add').forEach((button) => {
    button.addEventListener('click', () => {
      count += 1;
      orderCount.textContent = count;
      orderUnit.textContent = count === 1 ? 'item' : 'items';
    });
    button.hidden = false;
  });
}

const form = document.getElementById('cake-form');
if (form) {
  const nameField = form.elements.namedItem('name');
  const emailField = form.elements.namedItem('email');
  const thanks = document.getElementById('thanks');

  function setError(field, message) {
    const error = document.getElementById(field.id + '-error');
    error.textContent = message;
    error.hidden = !message;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  }

  function validateName() {
    return nameField.value.trim() ? '' : 'Enter your name.';
  }

  function validateEmail() {
    if (!emailField.value.trim()) return 'Enter your email address.';
    return emailField.validity.typeMismatch ? 'Enter an email address like name@example.com.' : '';
  }

  nameField.addEventListener('input', () => {
    if (nameField.hasAttribute('aria-invalid')) setError(nameField, validateName());
  });
  emailField.addEventListener('input', () => {
    if (emailField.hasAttribute('aria-invalid')) setError(emailField, validateEmail());
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const nameError = validateName();
    const emailError = validateEmail();
    setError(nameField, nameError);
    setError(emailField, emailError);

    if (nameError || emailError) {
      (nameError ? nameField : emailField).focus();
      return;
    }

    thanks.hidden = false;
    thanks.focus();
    form.hidden = true;
  });

  form.hidden = false;
}
