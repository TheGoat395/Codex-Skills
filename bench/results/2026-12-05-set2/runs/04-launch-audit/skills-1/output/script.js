function setupCarousel(carousel) {
  var slides = carousel.querySelectorAll('.slide');
  var controls = carousel.querySelector('.carousel-controls');
  var rotation = carousel.querySelector('.rotation');
  var status = carousel.querySelector('[role="status"]');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var current = 0;
  var rotating = !reducedMotion.matches;
  var hovering = false;
  var timer;
  var pointerWasRotating;

  function showSlide(index, announce) {
    slides[current].hidden = true;
    current = (index + slides.length) % slides.length;
    slides[current].hidden = false;

    if (announce) {
      status.textContent = 'Slide ' + (current + 1) + ' of ' + slides.length + '. ' +
        slides[current].querySelector('h2').textContent;
    }
  }

  function updateRotation() {
    window.clearInterval(timer);
    rotation.textContent = rotating ? 'Pause slideshow' : 'Play slideshow';
    if (rotating && !hovering && !document.hidden) {
      timer = window.setInterval(function () { showSlide(current + 1, false); }, 4000);
    }
  }

  function pause() {
    rotating = false;
    updateRotation();
  }

  function move(direction) {
    pause();
    showSlide(current + direction, true);
  }

  // Pointer focus can pause rotation between pressing and clicking the button.
  rotation.addEventListener('pointerdown', function () { pointerWasRotating = rotating; });
  rotation.addEventListener('pointercancel', function () { pointerWasRotating = undefined; });
  rotation.addEventListener('click', function (event) {
    var wasRotating = event.detail && pointerWasRotating !== undefined ? pointerWasRotating : rotating;
    pointerWasRotating = undefined;
    rotating = !wasRotating;
    updateRotation();
  });

  carousel.querySelector('.prev').addEventListener('click', function () { move(-1); });
  carousel.querySelector('.next').addEventListener('click', function () { move(1); });
  carousel.addEventListener('focusin', pause);
  carousel.addEventListener('pointerenter', function (event) {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    updateRotation();
  });
  carousel.addEventListener('pointerleave', function (event) {
    if (event.pointerType !== 'mouse') return;
    hovering = false;
    updateRotation();
  });
  document.addEventListener('visibilitychange', updateRotation);

  function respectMotionPreference(event) {
    if (event.matches) pause();
  }

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', respectMotionPreference);
  } else if (reducedMotion.addListener) {
    reducedMotion.addListener(respectMotionPreference);
  }

  for (var i = 1; i < slides.length; i++) {
    slides[i].hidden = true;
  }
  carousel.querySelector('.slides').classList.add('is-enhanced');
  controls.hidden = false;
  updateRotation();
}

function setupOrderCounter(orderCount) {
  var count = 0;
  var buttons = document.querySelectorAll('.add');
  var unit = document.getElementById('order-unit');

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      count++;
      orderCount.textContent = count;
      unit.textContent = count === 1 ? 'item' : 'items';
    });
    buttons[i].hidden = false;
  }

  orderCount.parentElement.hidden = false;
  document.getElementById('order-unavailable').hidden = true;
}

function setupCakeForm(form) {
  var name = document.getElementById('name');
  var email = document.getElementById('email');
  var thanks = document.getElementById('thanks');
  var status = form.querySelector('[role="status"]');

  function showError(field, message) {
    var error = document.getElementById(field.id + '-error');
    error.textContent = message;
    error.hidden = !message;

    if (message) {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', error.id);
    } else {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  function validateName() {
    var message = name.value.trim() ? '' : 'Enter your name.';
    showError(name, message);
    return !message;
  }

  function validateEmail() {
    var message = '';
    if (!email.value.trim()) {
      message = 'Enter your email address.';
    } else if (!email.validity.valid) {
      message = 'Enter a valid email address, such as name@example.com.';
    }
    showError(email, message);
    return !message;
  }

  name.addEventListener('input', function () {
    status.textContent = '';
    if (name.hasAttribute('aria-invalid')) validateName();
  });
  email.addEventListener('input', function () {
    status.textContent = '';
    if (email.hasAttribute('aria-invalid')) validateEmail();
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var nameValid = validateName();
    var emailValid = validateEmail();

    var firstInvalid = !nameValid ? name : !emailValid ? email : null;

    if (firstInvalid === document.activeElement) {
      status.textContent = document.getElementById(firstInvalid.id + '-error').textContent;
    } else if (firstInvalid) {
      status.textContent = '';
      firstInvalid.focus();
    } else {
      form.hidden = true;
      thanks.hidden = false;
      thanks.focus();
    }
  });

  form.hidden = false;
  document.getElementById('form-unavailable').hidden = true;
}

var carousel = document.getElementById('carousel');
if (carousel) setupCarousel(carousel);

var orderCount = document.getElementById('order-count');
if (orderCount) setupOrderCounter(orderCount);

var cakeForm = document.getElementById('cake-form');
if (cakeForm) setupCakeForm(cakeForm);
