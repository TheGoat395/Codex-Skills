"use strict";

const form = document.querySelector("#booking-form");
const steps = [...form.querySelectorAll(".step")];
const progress = [...document.querySelectorAll(".steps li")];
const back = document.querySelector("#back");
const forward = document.querySelector("#forward");
const sameAddress = document.querySelector("#same-address");
const billingFields = document.querySelector("#billing-fields");
const billingPreview = document.querySelector("#billing-preview");
const bookingLayout = document.querySelector("#booking-layout");
const success = document.querySelector("#success");
const announcement = document.querySelector("#announcement");

const price = 65;
const sessions = new Map([
  ["morning", "Morning · 10:00"],
  ["evening", "Evening · 18:30"],
]);
const addressFields = [
  ["Street", "Street address", "address-line1"],
  ["City", "City", "address-level2"],
  ["Postal", "Postal code", "postal-code"],
  ["Country", "Country", "country-name"],
];
const contactFields = [
  ["firstName", "First name"], ["lastName", "Last name"],
  ["email", "Email"], ["phone", "Phone"],
];
const draftKey = "halden-class-draft-v1";
const receiptKey = "halden-class-receipt-v1";
const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "full" });
const euros = new Intl.NumberFormat("en", {
  style: "currency", currency: "EUR", maximumFractionDigits: 0,
});

let currentStep = 0;
let completed = false;

for (const container of document.querySelectorAll("[data-address]")) {
  const type = container.dataset.address;
  const fields = document.querySelector("#address-template").content.cloneNode(true);
  for (const [key, , autocomplete] of addressFields) {
    const id = type + key;
    const control = fields.querySelector(`[data-field="${key}"]:is(input, select)`);
    fields.querySelector(`label[data-field="${key}"]`).htmlFor = id;
    control.id = id;
    control.name = id;
    control.autocomplete = `${type} ${autocomplete}`;
  }
  container.append(fields);
}

const dateInput = form.elements.classDate;
const sessionInputs = [...form.elements.session];
const valueControls = [...form.querySelectorAll("input[name]:not([type=radio]), select[name]")];

if (dateInput.type !== "date") {
  dateInput.placeholder = "YYYY-MM-DD";
  document.querySelector("#date-hint").append(" Use YYYY-MM-DD.");
}

function parseDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

function today() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function refreshMinimumDate() {
  const date = today();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  dateInput.min = `${date.getFullYear()}-${month}-${day}`;
}

function dateError() {
  const date = parseDate(dateInput.value);
  if (dateInput.validity.badInput) return "Enter a complete class date.";
  if (!dateInput.value) return "Choose a class date.";
  if (!date) return "Enter a valid date in YYYY-MM-DD format.";
  if (date < today()) return "Choose today or a future date.";
  if (date.getDay() < 2) return "Choose a date from Tuesday to Saturday.";
  return "";
}

function peopleLabel(count) {
  return count === 1 ? "1 person" : `${count} people`;
}

function readStorage(area, key) {
  try {
    return JSON.parse(window[area].getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(area, key, data) {
  try {
    if (data === null) window[area].removeItem(key);
    else window[area].setItem(key, JSON.stringify(data));
  } catch {
    // The form remains usable when browser storage is unavailable.
  }
}

function saveDraft() {
  if (completed) return;
  const fields = Object.fromEntries(valueControls.map(({ name, value }) => [name, value]));
  fields.session = form.elements.session.value;
  writeStorage("localStorage", draftKey, { fields, sameAddress: sameAddress.checked, step: currentStep });
}

function restoreDraft() {
  const draft = readStorage("localStorage", draftKey);
  if (!draft?.fields) {
    writeStorage("localStorage", draftKey, null);
    return 0;
  }
  for (const control of valueControls) {
    const value = draft.fields[control.name];
    if (typeof value !== "string") continue;
    if (control instanceof HTMLSelectElement && ![...control.options].some(option => option.value === value)) continue;
    control.value = value;
  }
  if (sessions.has(draft.fields.session)) form.elements.session.value = draft.fields.session;
  sameAddress.checked = draft.sameAddress !== false;
  updateBilling();
  const target = Number.isInteger(draft.step) && steps[draft.step] ? draft.step : 0;
  for (let index = 0; index < target; index++) {
    if (checksFor(index).some(check => check.message)) return index;
  }
  return target;
}

function showError(controls, id, message) {
  const wrapper = controls[0].closest("fieldset.choices, .field");
  let error = document.getElementById(id);
  if (message && !error) {
    error = document.createElement("p");
    error.id = id;
    error.className = "error";
    wrapper.append(error);
  }
  if (message) error.textContent = message;
  else error?.remove();

  for (const control of controls) {
    const descriptions = (control.getAttribute("aria-describedby") || "").split(/\s+/).filter(token => token && token !== id);
    if (message) {
      control.setAttribute("aria-invalid", "true");
      descriptions.push(id);
    } else {
      control.removeAttribute("aria-invalid");
    }
    if (descriptions.length) control.setAttribute("aria-describedby", descriptions.join(" "));
    else control.removeAttribute("aria-describedby");
  }
}

function checkField(control) {
  const label = control.labels[0].textContent;
  let message = "";
  if (control === dateInput) message = dateError();
  else if (!control.value.trim()) {
    message = control instanceof HTMLSelectElement ? `Choose a ${label.toLowerCase()}.` : `Enter your ${label.toLowerCase()}.`;
  } else if (control.validity.typeMismatch) {
    message = "Enter an email address in the format name@example.com.";
  }
  return { controls: [control], id: `${control.id}-error`, message };
}

function checkSession() {
  return {
    controls: sessionInputs,
    id: "session-error",
    message: sessions.has(form.elements.session.value) ? "" : "Choose a session.",
  };
}

function checksFor(index) {
  const controls = [...steps[index].querySelectorAll("input[required]:not([type=radio]), select[required]")]
    .filter(control => !control.matches(":disabled"));
  if (index === 0) return [checkField(dateInput), checkSession(), checkField(form.elements.people)];
  return controls.map(checkField);
}

function applyCheck(check) {
  showError(check.controls, check.id, check.message);
}

function getAddress(type) {
  return addressFields.map(([key, label]) => [label, form.elements[type + key].value.trim()]);
}

function updateBilling() {
  const useDelivery = sameAddress.checked;
  billingFields.disabled = useDelivery;
  billingFields.hidden = useDelivery;
  billingPreview.hidden = !useDelivery;
  const [street, city, postal, country] = getAddress("shipping").map(([, value]) => value);
  billingPreview.replaceChildren();
  for (const line of [street, `${postal} ${city}`.trim(), country]) {
    if (!line) continue;
    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    billingPreview.append(paragraph);
  }
}

function updateSummary() {
  const date = !dateError() && parseDate(dateInput.value);
  const count = Number(form.elements.people.value);
  document.querySelector("#summary-date").textContent = date ? dateFormatter.format(date) : "Choose a date";
  document.querySelector("#summary-session").textContent = sessions.get(form.elements.session.value) ?? "Choose a session";
  document.querySelector("#summary-people").textContent = peopleLabel(count);
  for (const total of document.querySelectorAll("[data-total]")) total.textContent = euros.format(count * price);
}

function reviewGroup(title, items) {
  const group = document.createElement("section");
  const heading = document.createElement("h3");
  heading.textContent = title;
  const list = document.createElement("dl");
  for (const [label, value] of items) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    list.append(row);
  }
  group.append(heading, list);
  return group;
}

function updateReview() {
  const count = Number(form.elements.people.value);
  const classGroup = reviewGroup("Class", [
    ["Class date", dateFormatter.format(parseDate(dateInput.value))],
    ["Session", sessions.get(form.elements.session.value)],
    ["People", peopleLabel(count)],
    ["Total", `${euros.format(count * price)} · Paid at the studio`],
  ]);
  const contactGroup = reviewGroup("Your details", contactFields.map(([key, label]) => [label, form.elements[key].value.trim()]));
  const deliveryGroup = reviewGroup("Delivery address", getAddress("shipping"));
  const billingAddress = getAddress(sameAddress.checked ? "shipping" : "billing");
  const billingGroup = reviewGroup("Billing address", billingAddress);
  if (sameAddress.checked) {
    const note = document.createElement("p");
    note.className = "hint";
    note.textContent = "Same as delivery address";
    billingGroup.append(note);
  }
  document.querySelector("#review").replaceChildren(classGroup, contactGroup, deliveryGroup, billingGroup);
}

function showStep(index, focus = true) {
  currentStep = index;
  steps.forEach((step, position) => { step.hidden = position !== index; });
  progress.forEach((item, position) => {
    if (position === index) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
    item.classList.toggle("completed", position < index);
  });
  back.hidden = index === 0;
  forward.textContent = index === 3 ? "Confirm booking" : "Continue";
  if (index === 2) updateBilling();
  if (index === 3) updateReview();
  if (focus) steps[index].querySelector("h2").focus();
}

function showSuccess(receipt, focus = true) {
  completed = true;
  bookingLayout.hidden = true;
  success.hidden = false;
  document.querySelector("#success-class").textContent =
    `${dateFormatter.format(parseDate(receipt.date))} · ${sessions.get(receipt.session)}`;
  document.querySelector("#success-payment").textContent =
    `${euros.format(receipt.count * price)} for ${peopleLabel(receipt.count)}, paid at the studio.`;
  if (focus) document.querySelector("#success-heading").focus();
}

form.addEventListener("input", event => {
  const control = event.target;
  if (control === sameAddress) updateBilling();
  if (control.matches("[name^=shipping]")) updateBilling();
  if (control.matches("[name=people], [name=session], [name=classDate]")) updateSummary();
  if (control.name === "people") announcement.textContent = `Total ${euros.format(Number(control.value) * price)}, paid at the studio.`;
  if (control.name === "session") applyCheck(checkSession());
  else if (control.getAttribute("aria-invalid") === "true") applyCheck(checkField(control));
  saveDraft();
});

form.addEventListener("change", event => {
  if (event.target === dateInput) {
    const check = checkField(dateInput);
    applyCheck(check);
    updateSummary();
    announcement.textContent = check.message;
  }
  saveDraft();
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (completed) return;
  refreshMinimumDate();
  const start = currentStep === 3 ? 0 : currentStep;
  for (let index = start; index <= currentStep; index++) {
    const checks = checksFor(index);
    checks.forEach(applyCheck);
    const firstError = checks.find(check => check.message);
    if (firstError) {
      if (currentStep !== index) showStep(index, false);
      firstError.controls[0].focus();
      announcement.textContent = firstError.message;
      updateSummary();
      saveDraft();
      return;
    }
  }

  announcement.textContent = "";
  if (currentStep < 3) {
    showStep(currentStep + 1);
    saveDraft();
    return;
  }

  const receipt = { date: dateInput.value, session: form.elements.session.value, count: Number(form.elements.people.value) };
  writeStorage("sessionStorage", receiptKey, receipt);
  writeStorage("localStorage", draftKey, null);
  showSuccess(receipt);
  form.reset();
  document.querySelector("#review").replaceChildren();
  billingPreview.replaceChildren();
});

back.addEventListener("click", () => {
  showStep(currentStep - 1);
  saveDraft();
});

document.querySelector("#restart").addEventListener("click", () => {
  writeStorage("sessionStorage", receiptKey, null);
  completed = false;
  success.hidden = true;
  bookingLayout.hidden = false;
  refreshMinimumDate();
  updateBilling();
  updateSummary();
  showStep(0);
});

refreshMinimumDate();
const receipt = readStorage("sessionStorage", receiptKey);
if (parseDate(receipt?.date) && sessions.has(receipt.session) && [1, 2, 3, 4].includes(receipt.count)) {
  showSuccess(receipt, false);
} else {
  showStep(restoreDraft(), false);
  updateSummary();
}
form.hidden = false;
