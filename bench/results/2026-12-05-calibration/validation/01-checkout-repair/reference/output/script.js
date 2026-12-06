const form = document.getElementById('checkout');
const error = document.getElementById('form-error');
const dialog = document.getElementById('terms');
const opener = document.getElementById('open-terms');

form.addEventListener('change', (e) => {
  if (e.target.name !== 'plan') return;
  const { name, price } = e.target.dataset;
  document.getElementById('summary-plan').textContent = name;
  document.getElementById('summary-total').textContent = '$' + price;
  document.getElementById('pay-amount').textContent = '$' + price;
});

opener.addEventListener('click', () => dialog.showModal());
dialog.addEventListener('close', () => opener.focus());
dialog.querySelectorAll('.close, .sheet-ok').forEach((b) => b.addEventListener('click', () => dialog.close()));

function luhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}

function fail(field, message) {
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  error.textContent = message;
  if (field) { field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', 'form-error'); field.focus(); }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email');
  const card = document.getElementById('card');
  const digits = card.value.replace(/[\s-]/g, '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return fail(email, 'Enter a valid work email.');
  if (!/^\d{13,19}$/.test(digits) || !luhn(digits)) return fail(card, 'Enter a valid card number.');
  if (!document.getElementById('agree').checked) return fail(document.getElementById('agree'), 'Please accept the terms of service.');
  fail(null, '');
  form.hidden = true;
  document.getElementById('receipt-email').textContent = email.value.trim();
  document.getElementById('success').hidden = false;
});
