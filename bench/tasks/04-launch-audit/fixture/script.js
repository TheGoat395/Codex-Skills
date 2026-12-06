function toggleMenu() { document.getElementById('site-nav').classList.toggle('open'); }

var slides = document.querySelectorAll('.slide');
var current = 0;
function move(dir) {
  if (!slides.length) return;
  slides[current].classList.remove('active');
  current = (current + dir + slides.length) % slides.length;
  slides[current].classList.add('active');
}
if (slides.length) setInterval(function () { move(1); }, 4000);

var count = 0;
document.querySelectorAll('.add').forEach(function (b) {
  b.addEventListener('click', function () { count++; document.getElementById('order-count').textContent = count; });
});
document.querySelector('.order-summary').classList.add('ready');

var form = document.getElementById('cake-form');
if (form) form.addEventListener('submit', function (e) {
  e.preventDefault();
  var name = document.getElementById('name').value.trim();
  var email = document.getElementById('email').value.trim();
  if (!name || email.indexOf('@') < 0) { document.getElementById('form-error').textContent = 'Please fill in your name and a valid email.'; return; }
  form.hidden = true; document.getElementById('thanks').hidden = false;
});
