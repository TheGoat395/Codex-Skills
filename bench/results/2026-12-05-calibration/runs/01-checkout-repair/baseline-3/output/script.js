'use strict';

const checkout = document.getElementById('checkout');
const statusMessage = document.getElementById('checkout-status');
const summaryPlan = document.getElementById('summary-plan');
const summaryTotal = document.getElementById('summary-total');
const payAmount = document.getElementById('pay-amount');
const terms = document.getElementById('terms');
const openTerms = document.getElementById('open-terms');
const email = document.getElementById('email');
const card = document.getElementById('card');
const expiration = document.getElementById('exp');
const cvc = document.getElementById('cvc');
const agree = document.getElementById('agree');

function updatePlan(announce = false) {
  const { name, price } = checkout.querySelector('input[name="plan"]:checked').dataset;
  summaryPlan.textContent = name;
  summaryTotal.textContent = '$' + price;
  payAmount.textContent = '$' + price;

  if (announce) {
    statusMessage.textContent = `Due today: $${price}.`;
  }
}

function cardError(value) {
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d{12,19}$/.test(digits) || /^0+$/.test(digits)) {
    return 'Enter a valid card number.';
  }

  // The checksum catches typos in this demo. No card details leave the page.
  let total = 0;
  for (let index = digits.length - 1; index >= 0; index--) {
    let digit = Number(digits[index]);
    if ((digits.length - index) % 2 === 0) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    total += digit;
  }
  return total % 10 === 0 ? '' : 'Enter a valid card number.';
}

function expirationError(value) {
  const parts = /^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/.exec(value)
    || /^(\d{2})(\d{2}|\d{4})$/.exec(value);
  if (!parts || Number(parts[1]) < 1 || Number(parts[1]) > 12) {
    return 'Enter a valid expiration date in MM/YY or MMYY format.';
  }

  const month = Number(parts[1]);
  const year = parts[2].length === 2 ? 2000 + Number(parts[2]) : Number(parts[2]);
  const today = new Date();
  if (year * 12 + month < today.getFullYear() * 12 + today.getMonth() + 1) {
    return 'Enter an expiration date that has not passed.';
  }
  return '';
}

const fields = [
  { input: email, validate: () => email.validity.valid ? '' : 'Enter a valid work email.' },
  { input: card, validate: () => cardError(card.value) },
  { input: expiration, hint: 'exp-hint', validate: () => expirationError(expiration.value.trim()) },
  { input: cvc, validate: () => /^\d{3,4}$/.test(cvc.value.trim()) ? '' : 'Enter a 3- or 4-digit security code.' },
  { input: agree, validate: () => agree.checked ? '' : 'Please accept the terms of service.' }
];

function showError({ input, hint }, message) {
  const error = document.getElementById(input.id + '-error');
  error.textContent = message;
  error.hidden = !message;

  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }

  const description = [hint, message && error.id].filter(Boolean).join(' ');
  if (description) {
    input.setAttribute('aria-describedby', description);
  } else {
    input.removeAttribute('aria-describedby');
  }
}

checkout.addEventListener('change', (event) => {
  if (event.target.name === 'plan') updatePlan(true);
});

for (const field of fields) {
  field.input.addEventListener('input', () => {
    if (field.input.hasAttribute('aria-invalid') && !field.validate()) {
      showError(field, '');
      statusMessage.textContent = '';
    }
  });
}

openTerms.addEventListener('click', () => terms.showModal());
terms.addEventListener('close', () => openTerms.focus());

checkout.addEventListener('submit', (event) => {
  event.preventDefault();

  let firstInvalid;
  for (const field of fields) {
    const message = field.validate();
    showError(field, message);
    if (message && !firstInvalid) firstInvalid = { input: field.input, message };
  }

  statusMessage.textContent = '';
  if (firstInvalid) {
    if (document.activeElement === firstInvalid.input) {
      statusMessage.textContent = firstInvalid.message;
    } else {
      firstInvalid.input.focus();
    }
    return;
  }

  document.getElementById('receipt-email').textContent = email.value.trim();
  card.value = expiration.value = cvc.value = '';
  checkout.hidden = true;
  document.getElementById('success').hidden = false;
  document.getElementById('success-title').focus();
});

updatePlan();
window.addEventListener('pageshow', () => updatePlan());
document.getElementById('pay').disabled = false;
