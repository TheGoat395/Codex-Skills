'use strict';

const planGroup = document.getElementById('plan-group');
const summaryPlan = document.getElementById('summary-plan');
const summaryTotal = document.getElementById('summary-total');
const payAmount = document.getElementById('pay-amount');
const planStatus = document.getElementById('plan-status');

function updatePlan(plan) {
  const price = '$' + plan.dataset.price;
  summaryPlan.textContent = plan.value;
  summaryTotal.textContent = price;
  payAmount.textContent = price;
}

planGroup.addEventListener('change', (event) => {
  updatePlan(event.target);
  planStatus.textContent = event.target.value + ' selected. ' + summaryTotal.textContent + ' due today.';
});

const terms = document.getElementById('terms');
const openTerms = document.getElementById('open-terms');
const closeTerms = terms.querySelector('.close');
const acknowledgeTerms = terms.querySelector('.sheet-ok');

openTerms.addEventListener('click', () => terms.showModal());
closeTerms.addEventListener('click', () => terms.close());
acknowledgeTerms.addEventListener('click', () => terms.close());
terms.addEventListener('close', () => openTerms.focus());
terms.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;

  if (event.shiftKey && document.activeElement === closeTerms) {
    event.preventDefault();
    acknowledgeTerms.focus();
  } else if (!event.shiftKey && document.activeElement === acknowledgeTerms) {
    event.preventDefault();
    closeTerms.focus();
  }
});

function isValidCard(value) {
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(digits) || /^(\d)\1+$/.test(digits)) return false;

  let total = 0;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if ((digits.length - 1 - i) % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    total += digit;
  }

  return total % 10 === 0;
}

function expirationError(value) {
  const match = /^(0[1-9]|1[0-2])\s*\/?\s*(\d{2}|\d{4})$/.exec(value.trim());
  if (!match) return 'Enter an expiration date in MM / YY format.';

  const month = Number(match[1]);
  const year = Number(match[2]) + (match[2].length === 2 ? 2000 : 0);
  const today = new Date();
  if (year * 12 + month < today.getFullYear() * 12 + today.getMonth() + 1) {
    return 'Enter an expiration date that has not passed.';
  }
  return '';
}

const form = document.getElementById('checkout');
const formStatus = document.getElementById('form-status');
const paymentFields = document.getElementById('payment-fields');
const email = document.getElementById('email');
const validators = {
  email: (input) => input.validity.valid ? '' : 'Enter a valid work email.',
  card: (input) => isValidCard(input.value) ? '' : 'Enter a valid card number.',
  exp: (input) => expirationError(input.value),
  cvc: (input) => /^\d{3,4}$/.test(input.value.trim()) ? '' : 'Enter the 3- or 4-digit security code.',
  agree: (input) => input.checked ? '' : 'Accept the terms of service to continue.',
};

const fields = Object.entries(validators).map(([id, validate]) => {
  const input = document.getElementById(id);
  const error = document.getElementById(id + '-error');
  const hint = input.getAttribute('aria-describedby');

  function showError() {
    const message = validate(input);
    error.textContent = message;
    error.hidden = !message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', hint ? hint + ' ' + error.id : error.id);
    } else {
      input.removeAttribute('aria-invalid');
      if (hint) input.setAttribute('aria-describedby', hint);
      else input.removeAttribute('aria-describedby');
    }
    return message;
  }

  input.addEventListener('input', () => {
    formStatus.textContent = '';
    if (!error.hidden) showError();
  });

  return { input, showError };
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (form.hidden) return;

  const errors = fields.map(({ input, showError }) => ({ input, message: showError() }));
  const firstError = errors.find(({ message }) => message);
  if (firstError) {
    formStatus.textContent = document.activeElement === firstError.input ? firstError.message : '';
    firstError.input.focus();
    return;
  }

  document.getElementById('receipt-email').textContent = email.value;
  form.reset();
  form.hidden = true;
  planGroup.disabled = true;
  document.getElementById('success').hidden = false;
  document.getElementById('success-heading').focus();
});

updatePlan(planGroup.querySelector(':checked'));
planGroup.disabled = false;
paymentFields.disabled = false;
