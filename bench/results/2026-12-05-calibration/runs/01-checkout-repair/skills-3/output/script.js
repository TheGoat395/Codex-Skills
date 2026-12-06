const planOptions = document.getElementById('plan-options');
const form = document.getElementById('checkout');
const pay = document.getElementById('pay');
const formStatus = document.getElementById('form-status');
const success = document.getElementById('success');

function updatePlan(plan, announce) {
  const amount = '$' + plan.dataset.price;
  document.getElementById('summary-plan').textContent = plan.value;
  document.getElementById('summary-total').textContent = amount;
  document.getElementById('pay-amount').textContent = amount;

  if (announce) {
    document.getElementById('plan-status').textContent = amount + ' due today.';
  }
}

planOptions.addEventListener('change', (event) => updatePlan(event.target, true));
updatePlan(planOptions.querySelector(':checked'), false);

const terms = document.getElementById('terms');
const openTerms = document.getElementById('open-terms');
const closeTerms = terms.querySelector('.close');
const confirmTerms = terms.querySelector('.sheet-ok');

openTerms.addEventListener('click', () => terms.showModal());
closeTerms.addEventListener('click', () => terms.close());
confirmTerms.addEventListener('click', () => terms.close());
terms.addEventListener('close', () => openTerms.focus());

terms.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;

  if (event.shiftKey && document.activeElement === closeTerms) {
    event.preventDefault();
    confirmTerms.focus();
  } else if (!event.shiftKey && document.activeElement === confirmTerms) {
    event.preventDefault();
    closeTerms.focus();
  }
});

function validCardNumber(value) {
  const digits = value.replace(/[\s-]/g, '');
  if (!/^\d{12,19}$/.test(digits) || /^0+$/.test(digits)) return false;

  // Double every second digit from the right and check the resulting sum.
  let sum = 0;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if ((digits.length - 1 - index) % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

function expirationError(value) {
  const parts = /^(0[1-9]|1[0-2])\s*\/?\s*(\d{4}|\d{2})$/.exec(value.trim());
  if (!parts) return 'Enter a valid expiration date in MM/YY format.';

  const month = Number(parts[1]);
  const year = Number(parts[2]) + (parts[2].length === 2 ? 2000 : 0);
  const today = new Date();
  if (year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth() + 1)) {
    return 'Enter an expiration date in the current month or later.';
  }
  return '';
}

const validators = {
  email: (field) => field.validity.valid ? '' : 'Enter a valid work email, such as name@example.com.',
  card: (field) => validCardNumber(field.value) ? '' : 'Enter a valid card number. Spaces and hyphens are allowed.',
  exp: (field) => expirationError(field.value),
  cvc: (field) => /^\d{3,4}$/.test(field.value.trim()) ? '' : 'Enter a 3- or 4-digit security code.',
  agree: (field) => field.checked ? '' : 'Accept the terms of service to continue.',
};

const fields = Object.entries(validators).map(([id, validate]) => {
  const input = document.getElementById(id);
  const error = document.getElementById(id + '-error');
  const description = input.getAttribute('aria-describedby');

  function showError(message) {
    error.textContent = message;
    error.hidden = !message;

    if (message) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }

    const describedBy = [description, message && error.id].filter(Boolean).join(' ');
    if (describedBy) {
      input.setAttribute('aria-describedby', describedBy);
    } else {
      input.removeAttribute('aria-describedby');
    }
  }

  input.addEventListener(input.type === 'checkbox' ? 'change' : 'input', () => {
    if (error.hidden) return;
    showError(validate(input));
    if (!form.querySelector('[aria-invalid="true"]')) formStatus.textContent = '';
  });

  return { input, error, validate, showError };
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (form.hidden) return;

  fields.forEach(({ input, validate, showError }) => showError(validate(input)));
  const firstInvalid = fields.find(({ error }) => !error.hidden);
  if (firstInvalid) {
    formStatus.textContent = 'Check the fields with errors and try again.';
    firstInvalid.input.focus();
    return;
  }

  document.getElementById('receipt-email').textContent = document.getElementById('email').value.trim();
  form.reset();
  form.hidden = true;
  planOptions.disabled = true;
  success.hidden = false;
  success.focus();
});

pay.disabled = false;
