'use strict';

const form = document.querySelector('#booking');
const steps = [...form.querySelectorAll('.step')];
const indicators = [...form.querySelectorAll('.progress li')];
const dateField = form.elements.namedItem('date');
const sessions = [...form.querySelectorAll('[name="session"]')];
const sameAddress = form.elements.namedItem('sameAddress');
const billingAddress = document.querySelector('#billing-address');
const billingPreview = document.querySelector('#billing-preview');
const total = document.querySelector('#total');
const backButton = document.querySelector('#back');
const continueLabel = document.querySelector('#continue-label');
const saveMessage = document.querySelector('#save-message');
const success = document.querySelector('#success');
const storageKey = 'halden-class-booking-v1';
const sessionNames = { morning: 'Morning 10:00', evening: 'Evening 18:30' };
const contactFields = [['First name', 'firstName'], ['Last name', 'lastName'], ['Email', 'email'], ['Phone', 'phone']];
const addressFields = [['Street address', 'Street'], ['City', 'City'], ['Postal code', 'Postal'], ['Country', 'Country']];
const draftFields = [...form.querySelectorAll('input, select')].filter(field => field.type !== 'radio' && field.type !== 'checkbox');
const studioCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
});
const readableDate = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});
let activeStep = 0;

function studioToday() {
  const parts = studioCalendar.formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function calendarDate(value) {
  const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
    ? date
    : null;
}

function selectedSession() {
  return form.elements.namedItem('session').value;
}

function addressRows(prefix) {
  return addressFields.map(([label, suffix]) => [label, fieldValue(prefix + suffix)]);
}

function fieldValue(name) {
  return form.elements.namedItem(name).value.trim();
}

function formatPrice(people) {
  return `€${65 * Number(people)}`;
}

function refreshSummary() {
  const price = formatPrice(fieldValue('people'));
  if (total.value !== price) total.value = price;

  billingAddress.disabled = sameAddress.checked;
  billingAddress.hidden = sameAddress.checked;
  billingPreview.hidden = !sameAddress.checked;
  if (sameAddress.checked) {
    const [street, city, postal, country] = addressRows('delivery').map(([, value]) => value);
    billingPreview.textContent = [street, [postal, city].filter(Boolean).join(' '), country].filter(Boolean).join('\n');
  }
}

function readDraft() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

function saveDraft(data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    saveMessage.textContent = 'Your progress is saved on this device.';
  } catch {
    saveMessage.textContent = 'Progress may be lost if you reload or close this page.';
  }
}

function saveProgress() {
  const values = Object.fromEntries(draftFields.map(field => [field.name, field.value]));
  saveDraft({ step: activeStep, values, session: selectedSession(), sameAddress: sameAddress.checked });
}

function restoreProgress(draft) {
  for (const field of draftFields) {
    const saved = draft?.values?.[field.name];
    if (typeof saved === 'string') field.value = saved;
  }

  if (!['1', '2', '3', '4'].includes(fieldValue('people'))) form.elements.namedItem('people').value = '1';
  for (const radio of sessions) radio.checked = radio.value === draft?.session;
  sameAddress.checked = draft?.sameAddress !== false;
  refreshSummary();

  const savedStep = Number.isInteger(draft?.step) && draft.step >= 0 && draft.step < steps.length ? draft.step : 0;
  const invalidStep = steps.slice(0, savedStep).findIndex(step => invalidFields(step).length > 0);
  showStep(invalidStep === -1 ? savedStep : invalidStep);
  if (invalidStep !== -1) validateStep(invalidStep, false);
}

function validationMessage(field) {
  const value = field.value.trim();
  if (field === dateField) {
    const date = calendarDate(value);
    if (!date) return 'Enter a class date.';
    if (date < calendarDate(dateField.min)) return 'Choose today or a future date.';
    if ([0, 1].includes(date.getUTCDay())) return 'Choose a date from Tuesday to Saturday.';
  }

  if (field.type === 'radio') return selectedSession() ? '' : 'Choose Morning or Evening.';
  if (field.validity.typeMismatch) return 'Enter an email address in the format name@example.com.';
  if (value) return '';

  const label = field.labels[0].textContent.trim().toLowerCase();
  return field.tagName === 'SELECT' ? `Select a ${label}.` : `Enter your ${label}.`;
}

function setFieldError(field, message) {
  const controls = field.type === 'radio' ? sessions : [field];
  const id = field.type === 'radio' ? 'session-error' : field === dateField ? 'date-error' : `${field.id}-error`;
  let error = document.getElementById(id);

  if (!error && message) {
    error = document.createElement('p');
    error.id = id;
    error.className = 'field-error';
    field.closest('.field').append(error);
    field.setAttribute('aria-describedby', id);
  }

  for (const control of controls) {
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
  }

  if (error) {
    error.textContent = message;
    error.hidden = !message;
  }
}

function requiredFields(step) {
  dateField.min = studioToday();
  return [...step.querySelectorAll('[required]:enabled')].filter(field => field !== sessions[1]);
}

function invalidFields(step) {
  return requiredFields(step).filter(field => validationMessage(field));
}

function validateStep(index, focusError = true) {
  let firstInvalid;
  for (const field of requiredFields(steps[index])) {
    const message = validationMessage(field);
    setFieldError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  }

  if (firstInvalid && focusError) firstInvalid.focus();
  return !firstInvalid;
}

function appendRows(list, rows) {
  for (const [label, value] of rows) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    list.append(term, description);
  }
}

function classRows(date, session, people) {
  return [
    ['Class date', readableDate.format(calendarDate(date))],
    ['Session', sessionNames[session]],
    ['People', people]
  ];
}

function bookingSummary() {
  return { date: dateField.value, session: selectedSession(), people: fieldValue('people') };
}

function renderReview() {
  const review = document.querySelector('#review-content');
  const { date, session, people } = bookingSummary();
  const groups = [
    ['Class', classRows(date, session, people)],
    ['Contact details', contactFields.map(([label, name]) => [label, fieldValue(name)])],
    ['Delivery address', addressRows('delivery')],
    ['Billing address', sameAddress.checked
      ? [['Address', 'Same as delivery address'], ...addressRows('delivery')]
      : addressRows('billing')]
  ];

  review.replaceChildren();
  for (const [title, rows] of groups) {
    const group = document.createElement('section');
    const heading = document.createElement('h3');
    const list = document.createElement('dl');
    group.className = 'review-group';
    heading.textContent = title;
    appendRows(list, rows);
    group.append(heading, list);
    review.append(group);
  }
}

function showStep(index, moveFocus = false) {
  activeStep = index;
  form.hidden = false;
  success.hidden = true;
  steps.forEach((step, position) => { step.hidden = position !== index; });
  indicators.forEach((indicator, position) => {
    if (position === index) indicator.setAttribute('aria-current', 'step');
    else indicator.removeAttribute('aria-current');
    indicator.classList.toggle('is-complete', position < index);
    indicator.firstElementChild.textContent = position < index ? '✓' : position + 1;
  });

  dateField.min = studioToday();
  backButton.hidden = index === 0;
  continueLabel.textContent = index === steps.length - 1 ? 'Confirm booking' : 'Continue';
  refreshSummary();
  if (index === steps.length - 1) renderReview();

  if (moveFocus) {
    const heading = steps[index].querySelector('.step-heading');
    heading.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'start' });
  }
}

function showSuccess({ date, session, people }, moveFocus = false) {
  const details = document.querySelector('#confirmation-details');
  details.replaceChildren();
  appendRows(details, [...classRows(date, session, people), ['Total', `${formatPrice(people)} · Paid at the studio`]]);
  form.hidden = true;
  success.hidden = false;

  if (moveFocus) {
    document.querySelector('#success-heading').focus({ preventScroll: true });
    success.scrollIntoView({ block: 'start' });
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (form.hidden || !validateStep(activeStep)) return;

  if (activeStep < steps.length - 1) {
    showStep(activeStep + 1, true);
    saveProgress();
    return;
  }

  const invalidStep = steps.findIndex(step => invalidFields(step).length > 0);
  if (invalidStep !== -1) {
    showStep(invalidStep, true);
    validateStep(invalidStep);
    saveProgress();
    return;
  }

  const confirmation = bookingSummary();
  saveDraft({ confirmation });
  form.reset();
  showSuccess(confirmation, true);
});

function handleEdit(event) {
  const field = event.target;
  if (field.matches('[aria-invalid="true"]')) {
    dateField.min = studioToday();
    setFieldError(field, validationMessage(field));
  }
  refreshSummary();
  saveProgress();
}

form.addEventListener('input', handleEdit);
form.addEventListener('change', handleEdit);

backButton.addEventListener('click', () => {
  showStep(activeStep - 1, true);
  saveProgress();
});

document.querySelector('#restart').addEventListener('click', () => {
  for (const field of draftFields) setFieldError(field, '');
  setFieldError(sessions[0], '');
  showStep(0, true);
  saveProgress();
});

const draft = readDraft();
const confirmation = draft?.confirmation;
if (calendarDate(confirmation?.date) && Object.hasOwn(sessionNames, confirmation?.session)
    && ['1', '2', '3', '4'].includes(confirmation?.people)) {
  showSuccess(confirmation);
} else {
  restoreProgress(draft);
  saveProgress();
}
