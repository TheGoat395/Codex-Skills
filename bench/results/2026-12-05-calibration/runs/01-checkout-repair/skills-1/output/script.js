'use strict';

const checkout = document.getElementById('checkout');
const pay = document.getElementById('pay');
const terms = document.getElementById('terms');
const termsButton = document.getElementById('open-terms');
const email = document.getElementById('email');
const card = document.getElementById('card');
const exp = document.getElementById('exp');
const cvc = document.getElementById('cvc');
const agree = document.getElementById('agree');
const validationStatus = document.getElementById('validation-status');

function updateSummary(announce = false) {
  const selected = checkout.querySelector('input[name="plan"]:checked');
  if (!selected) return;

  const name = selected.labels[0].querySelector('.plan-name').textContent;
  const price = '$' + selected.dataset.price;
  document.getElementById('summary-plan').textContent = name;
  document.getElementById('summary-total').textContent = price;
  document.getElementById('pay-amount').textContent = price;

  if (announce) {
    document.getElementById('summary-status').textContent =
      name + ' selected. ' + price + ' due today.';
  }
}

function cardError() {
  const number = card.value.replace(/[\s-]/g, '');
  if (!number) return 'Enter a card number.';
  if (!/^\d{12,19}$/.test(number) || /^(\d)\1+$/.test(number)) {
    return 'Enter a valid card number with 12 to 19 digits.';
  }

  let sum = 0;
  let doubleDigit = false;
  for (let index = number.length - 1; index >= 0; index--) {
    let digit = Number(number[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }

  return sum % 10 === 0 ? '' : 'Check the card number and try again.';
}

function expiryError() {
  const value = exp.value.trim();
  if (!value) return 'Enter a future expiry date.';

  const parts = value.match(/^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/)
    || value.match(/^(\d{2})(\d{2}|\d{4})$/);
  if (!parts) return 'Enter an expiry date in MM/YY format.';

  const month = Number(parts[1]);
  const year = Number(parts[2]) + (parts[2].length === 2 ? 2000 : 0);
  if (month < 1 || month > 12) return 'Enter a month from 01 to 12.';

  const now = new Date();
  if (year * 12 + month < now.getFullYear() * 12 + now.getMonth() + 1) {
    return 'Enter an expiry date that has not passed.';
  }
  return '';
}

const fields = [
  [email, () => {
    if (!email.value) return 'Enter your work email.';
    return email.validity.typeMismatch ? 'Enter a valid email address, such as you@example.com.' : '';
  }],
  [card, cardError],
  [exp, expiryError],
  [cvc, () => {
    const value = cvc.value.trim();
    if (!value) return 'Enter the security code.';
    return /^\d{3,4}$/.test(value) ? '' : 'Enter a 3- or 4-digit security code.';
  }],
  [agree, () => agree.checked ? '' : 'Accept the terms of service to continue.']
];

function setError(input, message) {
  const error = document.getElementById(input.id + '-error');
  const hint = document.getElementById(input.id + '-hint');
  const descriptions = [hint?.id, message && error.id].filter(Boolean).join(' ');

  error.textContent = message;
  error.hidden = !message;

  if (descriptions) input.setAttribute('aria-describedby', descriptions);
  else input.removeAttribute('aria-describedby');

  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function submitCheckout(event) {
  event.preventDefault();
  if (checkout.hidden) return;

  validationStatus.textContent = '';
  let firstInvalid;
  for (const [input, validate] of fields) {
    const message = validate();
    setError(input, message);
    if (message && !firstInvalid) firstInvalid = { input, message };
  }

  if (firstInvalid) {
    if (document.activeElement === firstInvalid.input) {
      validationStatus.textContent = firstInvalid.message;
    } else {
      firstInvalid.input.focus();
    }
    return;
  }

  document.getElementById('receipt-email').textContent = email.value;
  for (const input of [card, exp, cvc]) input.value = '';
  checkout.hidden = true;
  document.getElementById('success').hidden = false;
  document.getElementById('success-title').focus();
}

checkout.addEventListener('submit', submitCheckout);
checkout.addEventListener('change', (event) => {
  if (event.target.name === 'plan') updateSummary(true);
});

for (const [input, validate] of fields) {
  const eventName = input.type === 'checkbox' ? 'change' : 'input';
  input.addEventListener(eventName, () => {
    validationStatus.textContent = '';
    if (input.hasAttribute('aria-invalid')) setError(input, validate());
  });
}

termsButton.addEventListener('click', () => terms.showModal());
for (const button of terms.querySelectorAll('button')) {
  button.addEventListener('click', () => terms.close());
}
terms.addEventListener('close', () => termsButton.focus());

updateSummary();
window.addEventListener('pageshow', () => updateSummary());
termsButton.disabled = false;
pay.disabled = false;
