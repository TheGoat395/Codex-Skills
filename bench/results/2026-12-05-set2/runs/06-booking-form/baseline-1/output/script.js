"use strict";

const storageKey = "halden-booking-v1";
const pricePerPerson = 65;
const sessions = { morning: "Morning (10:00)", evening: "Evening (18:30)" };
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "full",
  timeZone: "UTC",
});
const form = document.querySelector("#booking-form");
const booking = document.querySelector("#booking");
const panels = [...form.querySelectorAll(".form-step")];
const indicators = [...document.querySelectorAll(".steps li")];
const back = document.querySelector("#back");
const buttonLabel = document.querySelector("#button-label");
const dateInput = form.elements.classDate;
const billingFields = document.querySelector("#billing-fields");
const success = document.querySelector("#success");
const draftMessage = document.querySelector("#draft-message");
const review = document.querySelector("#review");
const controls = [...form.querySelectorAll("input, select")];
let step = 0;
let errorField;

function localToday() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0"))
    .join("-");
}

function calendarDate(value) {
  // Calendar dates have no time of day or time zone.
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function dateError() {
  dateInput.min = localToday();
  if (dateInput.validity.badInput) return "Enter a complete class date.";
  if (!dateInput.value) return "Choose a class date.";

  const date = dateInput.valueAsDate;
  if (date < calendarDate(dateInput.min)) return "Choose today or a future date.";
  if ([0, 1].includes(date.getUTCDay())) return "Choose a date from Tuesday to Saturday.";
  return "";
}

function getClass() {
  return {
    classDate: dateInput.value,
    session: form.elements.session.value,
    people: form.elements.people.value,
  };
}

function totalFor(people) {
  return `€${pricePerPerson * Number(people)}`;
}

function updateTotal(people = form.elements.people.value) {
  const total = totalFor(people);
  document.querySelector("#total").value = total;
  document.querySelector("#mobile-total strong").textContent = total;
}

function updateBilling() {
  const same = form.elements.sameAddress.checked;
  billingFields.hidden = same;
  billingFields.querySelectorAll("input, select").forEach((control) => {
    control.disabled = same;
  });
}

function storageUnavailable() {
  draftMessage.textContent = "Draft saving is unavailable in this browser. Keep this page open to finish.";
}

function readSavedBooking() {
  try {
    return JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return null;
  }
}

function saveBooking(data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    storageUnavailable();
  }
}

function saveDraft() {
  const fields = {};
  for (const control of controls) {
    if (control.type === "radio" && !control.checked) continue;
    fields[control.name] = control.type === "checkbox" ? control.checked : control.value;
  }
  saveBooking({ step, fields });
}

function restoreDraft(fields) {
  for (const control of controls) {
    const value = fields[control.name];
    if (control.type === "checkbox" && typeof value === "boolean") {
      control.checked = value;
    } else if (control.type === "radio") {
      if (control.value === value) control.checked = true;
    } else if (typeof value === "string" && control.type !== "checkbox") {
      control.value = value;
    }
  }
}

function validationMessage(control) {
  if (!control.willValidate) return "";
  if (control === dateInput) return dateError();
  if (control.type === "email" && control.validity.typeMismatch) return "Enter a valid email address.";

  if (control.validity.valueMissing || (control.required && !control.value.trim())) {
    const label = control.labels[0]?.textContent.toLowerCase();
    return control.tagName === "SELECT" ? "Select a country." : `Enter your ${label}.`;
  }
  return "";
}

function firstError(panel) {
  for (const control of panel.querySelectorAll("input, select")) {
    const message = validationMessage(control);
    if (message) return { control, message };
  }
  return null;
}

function clearError() {
  if (!errorField) return;
  errorField.removeAttribute("aria-invalid");
  const descriptions = (errorField.getAttribute("aria-describedby") || "")
    .split(" ").filter((id) => id && id !== "field-error");
  if (descriptions.length) {
    errorField.setAttribute("aria-describedby", descriptions.join(" "));
  } else {
    errorField.removeAttribute("aria-describedby");
  }
  document.querySelector("#field-error").remove();
  errorField = null;
}

function showError({ control, message }) {
  clearError();
  const error = document.createElement("p");
  error.id = "field-error";
  error.className = "field-error";
  error.setAttribute("role", "alert");
  control.closest(".field").append(error);
  error.textContent = message;
  control.setAttribute("aria-invalid", "true");
  const description = control.getAttribute("aria-describedby");
  control.setAttribute("aria-describedby", description ? `${description} ${error.id}` : error.id);
  errorField = control;
  control.focus();
}

function addressRows(prefix) {
  const country = form.elements[`${prefix}Country`];
  return [
    ["Street address", form.elements[`${prefix}Street`].value.trim()],
    ["City", form.elements[`${prefix}City`].value.trim()],
    ["Postal code", form.elements[`${prefix}Postal`].value.trim()],
    ["Country", country.selectedOptions[0].text],
  ];
}

function renderReview() {
  const { classDate, session, people } = getClass();
  const delivery = addressRows("delivery");
  const same = form.elements.sameAddress.checked;
  const groups = [
    ["Class", [
      ["Class date", dateFormat.format(calendarDate(classDate))],
      ["Session", sessions[session]],
      ["People", people],
      ["Total", `${totalFor(people)} · Paid at the studio`],
    ]],
    ["Your details", [
      ["First name", form.elements.firstName.value.trim()],
      ["Last name", form.elements.lastName.value.trim()],
      ["Email", form.elements.email.value],
      ["Phone", form.elements.phone.value.trim()],
    ]],
    ["Delivery address", delivery],
    ["Billing address", same ? [["Address", "Same as delivery address"], ...delivery] : addressRows("billing")],
  ];
  review.replaceChildren();
  for (const [title, rows] of groups) {
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = title;
    const list = document.createElement("dl");
    for (const [label, value] of rows) {
      const term = document.createElement("dt");
      const detail = document.createElement("dd");
      term.textContent = label;
      detail.textContent = value;
      list.append(term, detail);
    }
    section.append(heading, list);
    review.append(section);
  }
}

function showStep(nextStep, moveFocus = false) {
  clearError();
  step = nextStep;
  if (step === panels.length - 1) renderReview();
  panels.forEach((panel, index) => { panel.hidden = index !== step; });
  indicators.forEach((indicator, index) => {
    if (step === index) {
      indicator.setAttribute("aria-current", "step");
    } else {
      indicator.removeAttribute("aria-current");
    }
    indicator.classList.toggle("complete", index < step);
    indicator.firstElementChild.textContent = index < step ? "✓" : index + 1;
  });
  back.hidden = step === 0;
  document.querySelector("#mobile-total").hidden = step !== 0;
  buttonLabel.textContent = step === panels.length - 1 ? "Confirm booking" : "Continue";
  if (moveFocus) {
    panels[step].querySelector("h2").focus({ preventScroll: true });
    booking.scrollIntoView({ block: "start" });
  }
}

function showSuccess(confirmed, moveFocus = false) {
  booking.hidden = true;
  form.reset();
  updateBilling();
  review.replaceChildren();
  document.querySelector("#success-session").textContent =
    `${dateFormat.format(calendarDate(confirmed.classDate))} · ${sessions[confirmed.session]}`;
  const people = Number(confirmed.people);
  document.querySelector("#success-total").textContent =
    `${people} ${people === 1 ? "person" : "people"} · ${totalFor(people)} to pay at the studio.`;
  updateTotal(people);
  success.hidden = false;
  if (moveFocus) {
    document.querySelector("#success-heading").focus({ preventScroll: true });
    success.scrollIntoView({ block: "nearest" });
  }
}

form.addEventListener("input", (event) => {
  if (event.target === errorField) clearError();
  if (event.target === form.elements.sameAddress) updateBilling();
  if (event.target.name === "people") updateTotal();
  saveDraft();
});

form.addEventListener("change", saveDraft);

back.addEventListener("click", () => {
  showStep(step - 1, true);
  saveDraft();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (booking.hidden) return;

  for (let index = 0; index <= step; index++) {
    const error = firstError(panels[index]);
    if (error) {
      if (index !== step) showStep(index, true);
      showError(error);
      saveDraft();
      return;
    }
  }

  if (step < panels.length - 1) {
    showStep(step + 1, true);
    saveDraft();
  } else {
    const confirmed = getClass();
    saveBooking({ confirmed });
    showSuccess(confirmed, true);
  }
});

document.querySelector("#new-booking").addEventListener("click", () => {
  success.hidden = true;
  booking.hidden = false;
  dateInput.min = localToday();
  updateTotal();
  showStep(0, true);
  saveDraft();
});

const saved = readSavedBooking();
if (saved?.confirmed && typeof saved.confirmed.classDate === "string" &&
    Number.isFinite(calendarDate(saved.confirmed.classDate).getTime()) &&
    Object.hasOwn(sessions, saved.confirmed.session) &&
    ["1", "2", "3", "4"].includes(saved.confirmed.people)) {
  showSuccess(saved.confirmed);
} else {
  dateInput.min = localToday();
  if (saved?.fields) restoreDraft(saved.fields);
  updateBilling();
  updateTotal();
  const requested = Number.isInteger(saved?.step) ? saved.step : 0;
  const incomplete = panels.findIndex(firstError);
  showStep(Math.max(0, Math.min(requested, incomplete < 0 ? panels.length - 1 : incomplete)));
  booking.hidden = false;
  saveDraft();
}
