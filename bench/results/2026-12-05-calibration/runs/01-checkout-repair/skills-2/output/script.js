const planPicker = document.getElementById('plan-picker');
const form = document.getElementById('checkout');
const paymentFields = document.getElementById('payment-fields');
const formError = document.getElementById('form-error');
const terms = document.getElementById('terms');
const openTerms = document.getElementById('open-terms');
const email = document.getElementById('email');
const card = document.getElementById('card');
const expiration = document.getElementById('exp');
const cvc = document.getElementById('cvc');
const agree = document.getElementById('agree');

function updatePlan(announce = false) {
  const plan = planPicker.querySelector('input:checked');
  const amount = '$' + plan.dataset.price;
  document.getElementById('summary-plan').textContent = plan.value;
  document.getElementById('summary-total').textContent = amount;
  document.getElementById('pay-amount').textContent = amount;

  if (announce) {
    document.getElementById('summary-status').textContent = `${plan.value} plan. ${amount} due today, billed monthly.`;
  }
}

function validCardNumber(value) {
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(digits) || /^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  for (let index = digits.length - 1; index >= 0; index--) {
    let digit = Number(digits[index]);
    if ((digits.length - index) % 2 === 0) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

function expirationError(value) {
  const match = /^(0[1-9]|1[0-2])(?:\s*\/\s*(\d{2}|\d{4})|(\d{2}))$/.exec(value);
  if (!match) return 'Enter a valid expiration date as MM/YY or MMYY.';

  const month = Number(match[1]);
  const yearText = match[2] || match[3];
  const year = Number(yearText) + (yearText.length === 2 ? 2000 : 0);
  const today = new Date();
  if (year * 12 + month < today.getFullYear() * 12 + today.getMonth() + 1) {
    return 'Enter a current or future expiration date.';
  }
  return '';
}

const validators = new Map([
  [email, () => email.validity.valid ? '' : 'Enter a valid work email address.'],
  [card, () => validCardNumber(card.value) ? '' : 'Enter a valid test card number.'],
  [expiration, () => expirationError(expiration.value.trim())],
  [cvc, () => /^\d{3,4}$/.test(cvc.value.trim()) ? '' : 'Enter a 3- or 4-digit security code.'],
  [agree, () => agree.checked ? '' : 'Accept the terms of service to continue.'],
]);

function validateField(field) {
  const message = validators.get(field)();
  const error = document.getElementById(field.id + '-error');
  if (error.textContent !== message) error.textContent = message;
  error.hidden = !message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
  } else {
    field.removeAttribute('aria-invalid');
  }
  return !message;
}

function submitCheckout(event) {
  event.preventDefault();
  if (form.hidden) return;

  const invalidFields = [...validators.keys()].filter(field => !validateField(field));
  if (invalidFields.length) {
    formError.textContent = 'Check the marked fields and try again.';
    invalidFields[0].focus();
    return;
  }

  document.getElementById('receipt-email').textContent = email.value.trim();
  form.reset();
  form.hidden = true;
  planPicker.disabled = true;
  document.getElementById('success').hidden = false;
  document.getElementById('success-title').focus();
}

planPicker.addEventListener('change', () => updatePlan(true));
openTerms.addEventListener('click', () => terms.showModal());
terms.querySelectorAll('button').forEach(button => {
  button.addEventListener('click', () => terms.close());
});
terms.addEventListener('close', () => openTerms.focus());
form.addEventListener('submit', submitCheckout);

for (const field of validators.keys()) {
  field.addEventListener(field === agree ? 'change' : 'input', () => {
    if (!field.hasAttribute('aria-invalid')) return;
    validateField(field);
    if (!form.querySelector('[aria-invalid="true"]')) formError.textContent = '';
  });
}

updatePlan();
planPicker.disabled = false;
paymentFields.disabled = false;
