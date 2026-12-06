'use strict';

const planPicker = document.getElementById('plan-picker');
const summaryPlan = document.getElementById('summary-plan');
const summaryTotal = document.getElementById('summary-total');
const payAmount = document.getElementById('pay-amount');
const planStatus = document.getElementById('plan-status');

function updatePlan(radio) {
  const amount = '$' + radio.dataset.price;
  summaryPlan.textContent = radio.value;
  summaryTotal.textContent = amount;
  payAmount.textContent = amount;
}

planPicker.addEventListener('change', (event) => {
  const radio = event.target;
  updatePlan(radio);
  planStatus.textContent = 'Due today: ' + summaryTotal.textContent + '.';
});

const terms = document.getElementById('terms');
const openTerms = document.getElementById('open-terms');

openTerms.addEventListener('click', () => {
  terms.showModal();
  document.getElementById('terms-heading').focus();
});

terms.querySelectorAll('[data-close-terms]').forEach((button) => {
  button.addEventListener('click', () => terms.close());
});

terms.addEventListener('close', () => openTerms.focus());
openTerms.disabled = false;

const form = document.getElementById('checkout');
const formStatus = document.getElementById('form-status');

function validCardNumber(value) {
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d{12,19}$/.test(digits) || /^(\d)\1+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if ((digits.length - 1 - i) % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

function expirationError(value) {
  const parts = /^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/.exec(value)
    || /^(\d{2})(\d{2}|\d{4})$/.exec(value);
  if (!parts || Number(parts[1]) < 1 || Number(parts[1]) > 12) {
    return 'Enter an expiration date in MM/YY format.';
  }

  const month = Number(parts[1]);
  const year = Number(parts[2]) + (parts[2].length === 2 ? 2000 : 0);
  const today = new Date();
  if (year * 12 + month < today.getFullYear() * 12 + today.getMonth() + 1) {
    return 'Enter an expiration date in the current month or later.';
  }
  return '';
}

const validators = {
  email: (field) => field.validity.valid ? '' : 'Enter a valid work email.',
  card: (field) => validCardNumber(field.value) ? '' : 'Enter a valid card number.',
  exp: (field) => expirationError(field.value.trim()),
  cvc: (field) => /^\d{3,4}$/.test(field.value.trim()) ? '' : 'Enter a 3- or 4-digit security code.',
  agree: (field) => field.checked ? '' : 'Accept the terms of service to continue.',
};

function validateField(field) {
  const message = validators[field.id](field);
  const error = document.getElementById(field.id + '-error');

  error.textContent = message;
  error.hidden = !message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
  return message;
}

form.addEventListener('input', (event) => {
  formStatus.textContent = '';
  if (event.target.hasAttribute('aria-invalid')) {
    validateField(event.target);
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = Object.keys(validators).map((id) => document.getElementById(id));
  const errors = fields.map(validateField);
  const firstError = errors.findIndex(Boolean);
  if (firstError !== -1) {
    const field = fields[firstError];
    if (field === document.activeElement) {
      formStatus.textContent = errors[firstError];
    } else {
      formStatus.textContent = '';
      field.focus();
    }
    return;
  }

  document.getElementById('receipt-email').textContent = form.elements.email.value.trim();
  form.reset();
  form.hidden = true;
  planPicker.disabled = true;
  document.getElementById('success').hidden = false;
  document.getElementById('success-heading').focus();
});

updatePlan(planPicker.querySelector(':checked'));
document.getElementById('pay').disabled = false;
