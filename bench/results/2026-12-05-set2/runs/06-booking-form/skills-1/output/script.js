"use strict";

const form = document.querySelector("#booking-form");
const flow = document.querySelector("#booking-flow");
const steps = Array.from(form.querySelectorAll("[data-step]"));
const progress = Array.from(document.querySelectorAll(".steps li"));
const controls = Array.from(form.querySelectorAll("input, select"));
const dateField = form.elements.classDate;
const peopleField = form.elements.people;
const billingToggle = form.elements.sameAddress;
const billingFields = document.querySelector("#billing-address");
const back = document.querySelector("#back");
const forward = document.querySelector("#forward");
const validationStatus = document.querySelector("#validation-status");
const draftNote = document.querySelector("#draft-note");
const review = document.querySelector("#review-details");
const success = document.querySelector("#success");
const storageKey = "halden-booking-draft-v1";
const pricePerPerson = 65;
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "full" });
let currentStep = 0;

function today() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function updateDateMinimum() {
  const now = today();
  const parts = [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  dateField.min = parts.map(part => String(part).padStart(2, "0")).join("-");
}

function parseDate(value) {
  const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

function updatePrice() {
  const people = Number(peopleField.value);
  document.querySelector("#price-breakdown").textContent = `${people} ${people === 1 ? "person" : "people"} × €${pricePerPerson}`;
  document.querySelector("#total-price").value = `€${people * pricePerPerson}`;
}

function updateChoices() {
  form.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(control => {
    control.closest("label").classList.toggle("is-selected", control.checked);
  });
  billingFields.hidden = billingFields.disabled = billingToggle.checked;
}

function saveDraft() {
  const fields = Object.fromEntries(controls.map(control => [
    control.id,
    control.matches('[type="radio"], [type="checkbox"]') ? control.checked : control.value
  ]));
  try {
    localStorage.setItem(storageKey, JSON.stringify({ step: currentStep, fields }));
    draftNote.textContent = "Your progress is saved on this device.";
  } catch {
    draftNote.textContent = "Your progress can’t be saved on this device.";
  }
}

function restoreDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey));
    if (!draft?.fields) return 0;
    controls.forEach(control => {
      const value = draft.fields[control.id];
      if (control.matches('[type="radio"], [type="checkbox"]')) {
        if (typeof value === "boolean") control.checked = value;
      } else if (typeof value === "string") {
        if (control.tagName !== "SELECT" || Array.from(control.options).some(option => option.value === value)) {
          control.value = value;
        }
      }
    });
    draftNote.textContent = "Your progress is saved on this device.";
    return Number.isInteger(draft.step) && steps[draft.step] ? draft.step : 0;
  } catch {
    return 0;
  }
}

function fieldMessage(control) {
  if (control === dateField) {
    const date = parseDate(control.value);
    if (!date) {
      return control.value || control.validity.badInput ? "Enter a valid class date." : "Choose a class date.";
    }
    if (date < today()) return "Choose today or a future date.";
    if (date.getDay() === 0 || date.getDay() === 1) return "Choose a date from Tuesday to Saturday.";
    return "";
  }

  if (control.type === "radio") {
    return form.elements.session.value ? "" : "Choose a session.";
  }

  const label = control.labels[0].textContent.toLowerCase();
  if (!control.value.trim()) {
    return control.tagName === "SELECT" ? `Choose a ${label}.` : `Enter your ${label}.`;
  }
  if (control.validity.typeMismatch) return "Enter a valid email address.";
  return "";
}

function showError(control, message) {
  const group = control.type === "radio" ? document.querySelector("#session-field") : control.closest(".field");
  const relatedControls = control.type === "radio" ? Array.from(form.elements.session) : [control];
  const errorId = `${control.type === "radio" ? "session" : control.id}-error`;
  let error = document.getElementById(errorId);

  if (message && !error) {
    error = document.createElement("p");
    error.id = errorId;
    error.className = "field-error";
    group.append(error);
  }

  if (message) error.textContent = message;
  else error?.remove();

  relatedControls.forEach(field => {
    const references = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(id => id && id !== errorId);
    if (message) {
      field.setAttribute("aria-invalid", "true");
      references.push(errorId);
    } else {
      field.removeAttribute("aria-invalid");
    }
    if (references.length) field.setAttribute("aria-describedby", references.join(" "));
    else field.removeAttribute("aria-describedby");
  });
}

function validateStep(index, showErrors = false) {
  const required = Array.from(steps[index].querySelectorAll(":required:not(:disabled)"));
  let firstInvalid;
  required.forEach(control => {
    if (control.type === "radio" && control !== form.elements.session[0]) return;
    const message = fieldMessage(control);
    if (showErrors) showError(control, message);
    if (message && !firstInvalid) firstInvalid = control;
  });
  return firstInvalid;
}

function classDate() {
  return dateFormat.format(parseDate(dateField.value));
}

function sessionLabel() {
  return form.elements.session.value === "morning" ? "Morning · 10:00" : "Evening · 18:30";
}

function addressRows(kind) {
  const country = form.elements[`${kind}Country`];
  return [
    ["Street address", form.elements[`${kind}Street`].value.trim()],
    ["City", form.elements[`${kind}City`].value.trim()],
    ["Postal code", form.elements[`${kind}Postal`].value.trim()],
    ["Country", country.selectedOptions[0].textContent]
  ];
}

function renderReview() {
  const groups = [
    ["Class", [
      ["Class date", classDate()],
      ["Session", sessionLabel()],
      ["People", peopleField.value],
      ["Total", document.querySelector("#total-price").value]
    ]],
    ["Your details", [
      ["First name", form.elements.firstName.value.trim()],
      ["Last name", form.elements.lastName.value.trim()],
      ["Email", form.elements.email.value.trim()],
      ["Phone", form.elements.phone.value.trim()]
    ]],
    ["Delivery address", addressRows("delivery")],
    ["Billing address", addressRows(billingToggle.checked ? "delivery" : "billing")]
  ];

  review.replaceChildren();
  groups.forEach(([title, rows]) => {
    const section = document.createElement("section");
    section.className = "review-group";
    const heading = document.createElement("h3");
    heading.textContent = title;
    const list = document.createElement("dl");
    section.append(heading);

    if (title === "Billing address" && billingToggle.checked) {
      const note = document.createElement("p");
      note.className = "hint billing-review-note";
      note.textContent = "Same as delivery address";
      section.append(note);
    }

    section.append(list);
    rows.forEach(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      list.append(term, description);
    });
    review.append(section);
  });
}

function showStep(index, moveFocus = true) {
  currentStep = index;
  validationStatus.textContent = "";
  updateDateMinimum();
  updateChoices();
  updatePrice();
  steps.forEach((step, position) => {
    step.hidden = position !== index;
    if (position === index) progress[position].setAttribute("aria-current", "step");
    else progress[position].removeAttribute("aria-current");
    progress[position].classList.toggle("is-complete", position < index);
  });
  back.hidden = index === 0;
  forward.textContent = index === steps.length - 1 ? "Confirm booking" : "Continue";
  if (index === steps.length - 1) renderReview();
  if (moveFocus) steps[index].querySelector("h2").focus();
}

function handleEdit(event) {
  const control = event.target;
  if (!controls.includes(control)) return;
  validationStatus.textContent = "";
  updateChoices();
  if (control === peopleField) updatePrice();
  if (control.hasAttribute("aria-invalid")) showError(control, fieldMessage(control));
  saveDraft();
}

form.addEventListener("input", handleEdit);
form.addEventListener("change", handleEdit);
back.addEventListener("click", () => {
  showStep(currentStep - 1);
  saveDraft();
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (flow.hidden) return;

  for (let index = 0; index <= currentStep; index += 1) {
    const invalid = validateStep(index, true);
    if (invalid) {
      if (index !== currentStep) showStep(index, false);
      saveDraft();
      if (document.activeElement === invalid) {
        validationStatus.textContent = fieldMessage(invalid);
      } else {
        invalid.focus();
      }
      return;
    }
  }

  if (currentStep < steps.length - 1) {
    showStep(currentStep + 1);
    saveDraft();
    return;
  }

  document.querySelector("#success-details").textContent = `${classDate()} · ${sessionLabel()}`;
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // A browser that blocks storage can still complete the form.
  }
  form.reset();
  review.replaceChildren();
  draftNote.textContent = "";
  flow.hidden = true;
  success.hidden = false;
  document.querySelector("#success-heading").focus();
});

document.querySelector("#new-booking").addEventListener("click", () => {
  success.hidden = true;
  flow.hidden = false;
  showStep(0);
});

if (dateField.type !== "date") {
  dateField.placeholder = "YYYY-MM-DD";
  document.querySelector("#date-hint").textContent = "Use YYYY-MM-DD. Classes run Tuesday to Saturday.";
}

const savedStep = restoreDraft();
updateChoices();
const invalidStep = steps.slice(0, savedStep).findIndex((_, index) => validateStep(index));
showStep(invalidStep === -1 ? savedStep : invalidStep, false);
flow.hidden = false;
