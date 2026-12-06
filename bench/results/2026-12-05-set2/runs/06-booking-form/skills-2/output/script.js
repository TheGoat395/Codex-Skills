'use strict';

const booking = document.querySelector('#booking');
const form = document.querySelector('#booking-form');
const panels = Array.from(form.querySelectorAll('.panel'));
const steps = Array.from(booking.querySelectorAll('.steps li'));
const progress = booking.querySelector('.steps');
const back = document.querySelector('#back');
const next = document.querySelector('#next');
const total = document.querySelector('#total');
const review = document.querySelector('#review');
const success = document.querySelector('#success');
const draftNote = document.querySelector('#draft-note');
const fields = Array.from(form.querySelectorAll('input, select'));
const radios = fields.filter(field => field.name === 'session');
const dateField = form.elements.classDate;
const sameAddress = form.elements.sameAddress;
const billingAddress = document.querySelector('#billing-address');

const draftKey = 'halden-clay-booking-draft';
const confirmationKey = 'halden-clay-booking-confirmation';
const sessions = new Map([
  ['morning', 'Morning · 10:00'],
  ['evening', 'Evening · 18:30']
]);
const pricePerPerson = 65;
const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'full' });
const euroFormat = new Intl.NumberFormat('en', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
});
let currentStep = 0;

function readStorage(area, key) {
  try {
    return JSON.parse(window[area].getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(area, key, value) {
  try {
    if (value === null) window[area].removeItem(key);
    else window[area].setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T12:00:00');
  if (Number.isNaN(date.getTime()) || localDate(date) !== value) return null;
  return date;
}

function localDate(date = new Date()) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return [year, month, day].join('-');
}

function sessionValue() {
  return form.elements.session.value;
}

function fieldValue(name) {
  return form.elements[name].value.trim();
}

function saveDraft() {
  const values = Object.fromEntries(new FormData(form));
  values.sameAddress = sameAddress.checked;
  if (sameAddress.checked) {
    for (const field of billingAddress.elements) values[field.name] = field.value;
  }
  const saved = writeStorage('localStorage', draftKey, { step: currentStep, values });
  draftNote.textContent = saved
    ? 'Your unfinished booking is saved in this browser.'
    : 'Keep this page open to retain your progress.';
}

function restoreFields(values) {
  if (!values || typeof values !== 'object') return;

  for (const field of fields) {
    const value = values[field.name];
    if (field.type === 'checkbox') {
      if (typeof value === 'boolean') field.checked = value;
    } else if (field.type === 'radio') {
      field.checked = field.value === value;
    } else if (typeof value === 'string') {
      if (field.tagName !== 'SELECT' || Array.from(field.options).some(option => option.value === value)) {
        field.value = value;
      }
    }
  }
}

function updateTotal() {
  total.textContent = euroFormat.format(Number(fieldValue('people')) * pricePerPerson);
}

function updateBilling() {
  billingAddress.hidden = billingAddress.disabled = sameAddress.checked;
  if (sameAddress.checked) {
    for (const field of billingAddress.elements) setError(field, '');
  }
}

function validationMessage(field) {
  if (field.type === 'radio') return sessions.has(sessionValue()) ? '' : 'Choose Morning or Evening.';
  if (field === dateField) {
    const date = parseDate(field.value);
    if (!date) return 'Enter a class date.';
    if (field.value < localDate()) return 'Choose today or a future date.';
    if (date.getDay() === 0 || date.getDay() === 1) return 'Choose a date from Tuesday to Saturday.';
    return '';
  }

  const label = field.labels[0].textContent.trim().toLowerCase();
  if (!field.value.trim()) {
    return field.tagName === 'SELECT' ? 'Select a ' + label + '.' : 'Enter your ' + label + '.';
  }
  if (field.validity.typeMismatch) return 'Enter an email address in the format name@example.com.';
  if (field.type === 'tel' && !/\d/.test(field.value)) return 'Enter a phone number with digits.';
  return '';
}

function setError(field, message) {
  const isSession = field.type === 'radio';
  const controls = isSession ? radios : [field];
  const container = field.closest('.field');
  const id = (isSession ? 'session' : field.id) + '-error';
  let error = document.getElementById(id);
  if (message && !error) {
    error = document.createElement('p');
    error.id = id;
    error.className = 'error';
    container.append(error);
  }
  if (message) error.textContent = message;
  else if (error) error.remove();

  for (const control of controls) {
    const descriptions = (control.getAttribute('aria-describedby') || '').split(/\s+/)
      .filter(description => description && description !== id);
    if (message) {
      descriptions.push(id);
      control.setAttribute('aria-invalid', 'true');
    } else {
      control.removeAttribute('aria-invalid');
    }
    if (descriptions.length) control.setAttribute('aria-describedby', descriptions.join(' '));
    else control.removeAttribute('aria-describedby');
  }
}

function stepFields(index) {
  return Array.from(panels[index].querySelectorAll('input, select')).filter(field =>
    !field.matches(':disabled, [type="checkbox"]') && (field.type !== 'radio' || field === radios[0])
  );
}

function firstInvalidBefore(index) {
  for (let step = 0; step < index; step += 1) {
    if (stepFields(step).some(field => validationMessage(field))) return step;
  }
  return index;
}

function validateStep(index) {
  let firstInvalid = null;
  for (const field of stepFields(index)) {
    const message = validationMessage(field);
    setError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function selectedCountry(name) {
  return form.elements[name].selectedOptions[0]?.textContent || '';
}

function addressRows(prefix) {
  return [
    ['Street address', fieldValue(prefix + 'Street')],
    ['City', fieldValue(prefix + 'City')],
    ['Postal code', fieldValue(prefix + 'Postal')],
    ['Country', selectedCountry(prefix + 'Country')]
  ];
}

function renderReview() {
  const people = form.elements.people;
  const groups = [
    ['Class', [
      ['Class date', dateFormat.format(parseDate(dateField.value))],
      ['Session', sessions.get(sessionValue())],
      ['People', people.selectedOptions[0].textContent]
    ]],
    ['Your details', [
      ['First name', fieldValue('firstName')],
      ['Last name', fieldValue('lastName')],
      ['Email', fieldValue('email')],
      ['Phone', fieldValue('phone')]
    ]],
    ['Delivery address', addressRows('delivery')],
    ['Billing address', sameAddress.checked ? [] : addressRows('billing')]
  ];

  review.replaceChildren();
  for (const [title, rows] of groups) {
    const group = document.createElement('section');
    group.className = 'review-group';
    const heading = document.createElement('h3');
    heading.textContent = title;
    group.append(heading);

    if (rows.length) {
      const list = document.createElement('dl');
      for (const [label, value] of rows) {
        const row = document.createElement('div');
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        row.append(term, detail);
        list.append(row);
      }
      group.append(list);
    } else {
      const note = document.createElement('p');
      note.className = 'hint';
      note.textContent = 'Same as delivery address';
      group.append(note);
    }
    review.append(group);
  }
}

function showStep(index, moveFocus = true) {
  currentStep = index;
  dateField.min = localDate();
  form.hidden = progress.hidden = false;
  draftNote.hidden = false;
  success.hidden = true;

  for (const [number, panel] of panels.entries()) {
    panel.hidden = number !== index;
    steps[number].classList.toggle('complete', number < index);
    if (number === index) steps[number].setAttribute('aria-current', 'step');
    else steps[number].removeAttribute('aria-current');
  }

  back.hidden = index === 0;
  const isReview = index === panels.length - 1;
  next.textContent = isReview ? 'Confirm booking' : 'Continue';
  if (isReview) renderReview();
  if (moveFocus) panels[index].querySelector('h2').focus();
}

function showSuccess(confirmation, moveFocus) {
  const date = dateFormat.format(parseDate(confirmation.date));
  document.querySelector('#success-message').textContent =
    'Your class is on ' + date + ' · ' + sessions.get(confirmation.session) + '.';
  form.hidden = progress.hidden = draftNote.hidden = true;
  success.hidden = false;
  if (moveFocus) document.querySelector('#success-heading').focus();
}

function syncField(event) {
  const field = event.target;
  if (!fields.includes(field)) return;
  if (field === sameAddress) updateBilling();
  if (field.name === 'people') updateTotal();
  if (field.hasAttribute('aria-invalid')) setError(field, validationMessage(field));
  saveDraft();
}

form.addEventListener('input', syncField);
form.addEventListener('change', syncField);

back.addEventListener('click', () => {
  showStep(currentStep - 1);
  saveDraft();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (form.hidden) return;

  const firstInvalid = firstInvalidBefore(currentStep);
  if (firstInvalid < currentStep) {
    showStep(firstInvalid);
    validateStep(firstInvalid);
    saveDraft();
    return;
  }
  if (!validateStep(currentStep)) {
    saveDraft();
    return;
  }

  if (currentStep < panels.length - 1) {
    showStep(currentStep + 1);
    saveDraft();
    return;
  }

  const confirmation = { date: dateField.value, session: sessionValue() };
  writeStorage('sessionStorage', confirmationKey, confirmation);
  writeStorage('localStorage', draftKey, null);
  review.replaceChildren();
  form.reset();
  updateBilling();
  updateTotal();
  showSuccess(confirmation, true);
});

document.querySelector('#restart').addEventListener('click', () => {
  writeStorage('sessionStorage', confirmationKey, null);
  form.reset();
  updateBilling();
  updateTotal();
  showStep(0);
  saveDraft();
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) dateField.min = localDate();
});

const draft = readStorage('localStorage', draftKey);
const confirmation = readStorage('sessionStorage', confirmationKey);
restoreFields(draft?.values);
updateBilling();
updateTotal();
booking.hidden = false;

if (parseDate(confirmation?.date) && sessions.has(confirmation.session)) {
  showSuccess(confirmation, false);
} else {
  const requestedStep = Number.isInteger(draft?.step) && draft.step >= 0 && draft.step < panels.length
    ? draft.step
    : 0;
  showStep(firstInvalidBefore(requestedStep), false);
  saveDraft();
}
