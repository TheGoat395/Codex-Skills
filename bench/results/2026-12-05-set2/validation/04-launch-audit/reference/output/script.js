var toggle = document.querySelector('.menu-toggle');
var nav = document.getElementById('site-nav');
toggle.addEventListener('click', function () {
  var open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (nav.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); }
  closePanel();
});
var drop = document.querySelector('.dropdown-label');
var panel = document.getElementById('menu-panel');
function closePanel() { panel.classList.remove('open'); drop.setAttribute('aria-expanded', 'false'); }
drop.addEventListener('click', function () {
  var open = panel.classList.toggle('open');
  drop.setAttribute('aria-expanded', String(open));
});

var slides = document.querySelectorAll('.slide');
var current = 0, timer = null;
function move(dir) {
  if (!slides.length) return;
  slides[current].classList.remove('active');
  current = (current + dir + slides.length) % slides.length;
  slides[current].classList.add('active');
}
var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var pause = document.querySelector('.pause');
function play() { timer = setInterval(function () { move(1); }, 6000); pause.textContent = 'Pause'; pause.setAttribute('aria-label', 'Pause slideshow'); }
function stop() { clearInterval(timer); timer = null; pause.textContent = 'Play'; pause.setAttribute('aria-label', 'Play slideshow'); }
if (slides.length) {
  document.querySelector('.prev').addEventListener('click', function () { move(-1); });
  document.querySelector('.next').addEventListener('click', function () { move(1); });
  pause.addEventListener('click', function () { timer ? stop() : play(); });
  if (still) stop(); else play();
}

var count = 0;
document.querySelectorAll('.add').forEach(function (b) {
  b.addEventListener('click', function () { count++; document.getElementById('order-count').textContent = count; });
});

var form = document.getElementById('cake-form');
if (form) form.addEventListener('submit', function (e) {
  e.preventDefault();
  var name = document.getElementById('name'), email = document.getElementById('email');
  [name, email].forEach(function (el) { el.removeAttribute('aria-invalid'); });
  var bad = [];
  if (!name.value.trim()) bad.push(name);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) bad.push(email);
  if (bad.length) {
    bad.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
    document.getElementById('form-error').textContent = 'Please fill in your name and a valid email address.';
    bad[0].focus();
    return;
  }
  form.hidden = true; document.getElementById('thanks').hidden = false;
});
