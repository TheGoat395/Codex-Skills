"use strict";

const storageKey = "halden-clay-booking-v1";
const pricePerPerson = 65;
const sessions = { morning: "Morning 10:00", evening: "Evening 18:30" };
const peopleOptions = ["1", "2", "3", "4"];
const deliveryCountries = ["Germany", "Austria", "Netherlands", "Denmark"];

const booking = document.querySelector("#booking");
const form = document.querySelector("#booking-form");
const fields = form.elements;
const steps = [...form.querySelectorAll(".step")];
const progress = [...booking.querySelectorAll(".progress li")];
const back = document.querySelector("#back");
const next = document.querySelector("#continue");
const billing = document.querySelector("#billing-address");
const draftStatus = document.querySelector("#draft-status");
const success = document.querySelector("#success");

const deliveryFields = [
  ["deliveryStreet", "Street address"],
  ["deliveryCity", "City"],
  ["deliveryPostal", "Postal code"],
  ["deliveryCountry", "Country"]
];
const billingFields = [
  ["billingStreet", "Street address"],
  ["billingCity", "City"],
  ["billingPostal", "Postal code"],
  ["billingCountry", "Country"]
];
const contactFields = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["email", "Email"],
  ["phone", "Phone"]
];
const stepFields = [
  [["classDate", "Class date"], ["session", "Session"], ["people", "People"]],
  [...contactFields, ...deliveryFields],
  billingFields
];
const savedFields = stepFields.flat();
const studioDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit"
});
const displayDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric"
});
const euroFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency", currency: "EUR", maximumFractionDigits: 0
});

let currentStep = 0;
let confirmed = null;

function todayAtStudio() {
  const parts = Object.fromEntries(studioDateFormatter.formatToParts().map(({ type, value }) => [type, value]));
  return parts.year + "-" + parts.month + "-" + parts.day;
}

function calendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

function valueOf(name) {
  return fields[name].value.trim();
}

function totalFor(people) {
  return euroFormatter.format(Number(people) * pricePerPerson);
}

function updatePrice() {
  const total = document.querySelector("#total");
  const formatted = totalFor(valueOf("people"));
  if (total.textContent !== formatted) total.textContent = formatted;
}

function syncBilling() {
  const sameAddress = fields.sameAddress.checked;
  billing.hidden = sameAddress;
  billing.disabled = sameAddress;
}

function saveState() {
  const snapshot = confirmed ? { confirmed } : {
    step: currentStep,
    sameAddress: fields.sameAddress.checked,
    values: Object.fromEntries(savedFields.map(([name]) => [name, fields[name].value]))
  };

  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot));
    draftStatus.hidden = true;
    return true;
  } catch {
    if (confirmed) {
      try { localStorage.removeItem(storageKey); } catch { /* Storage is unavailable. */ }
    } else {
      draftStatus.hidden = false;
      draftStatus.textContent = "Keep this page open to keep your progress. Draft saving is unavailable.";
    }
    return false;
  }
}

function restoreState() {
  let snapshot;
  try {
    snapshot = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    return;
  }
  if (!snapshot || typeof snapshot !== "object") return;

  const receipt = snapshot.confirmed;
  if (receipt && typeof receipt.classDate === "string" && calendarDate(receipt.classDate)
    && Object.hasOwn(sessions, receipt.session) && peopleOptions.includes(receipt.people)) {
    confirmed = receipt;
    return;
  }

  for (const [name] of savedFields) {
    const value = snapshot.values?.[name];
    if (typeof value !== "string") continue;
    if (name === "people" && !peopleOptions.includes(value)) continue;
    fields[name].value = value;
  }
  fields.sameAddress.checked = snapshot.sameAddress !== false;
  if (Number.isInteger(snapshot.step) && snapshot.step >= 0 && snapshot.step < steps.length) {
    currentStep = snapshot.step;
  }
}

function fieldProblem(name, label) {
  const value = valueOf(name);
  if (name === "classDate") {
    const today = todayAtStudio();
    fields.classDate.min = today;
    if (fields.classDate.validity.badInput) return "Enter a complete class date.";
    if (!value) return "Choose a class date.";
    const date = calendarDate(value);
    if (!date) return "Enter a valid class date.";
    if (value < today) return "Choose today or a future date.";
    if ([0, 1].includes(date.getUTCDay())) return "Choose a date from Tuesday to Saturday.";
  } else if (name === "session" && !Object.hasOwn(sessions, value)) {
    return "Choose a session.";
  } else if (name === "people" && !peopleOptions.includes(value)) {
    return "Choose 1 to 4 people.";
  } else if (name === "deliveryCountry" && !deliveryCountries.includes(value)) {
    return "Choose a delivery country.";
  } else if (!value) {
    return "Enter your " + label.toLowerCase() + ".";
  } else if (name === "email" && fields.email.validity.typeMismatch) {
    return "Enter an email address in the format name@example.com.";
  } else if (name === "phone" && value.replace(/\D/g, "").length < 6) {
    return "Enter a phone number with at least six digits.";
  }
  return "";
}

function showFieldProblem(name, message) {
  const controls = [...form.querySelectorAll('[name="' + name + '"]')];
  const errorId = name + "-error";
  let error = document.getElementById(errorId);
  if (message && !error) {
    error = document.createElement("p");
    error.className = "field-error";
    error.id = errorId;
    error.setAttribute("aria-live", "polite");
    controls[0].closest(".field").append(error);
  }
  if (error) {
    error.hidden = !message;
    if (error.textContent !== message) error.textContent = message;
  }
  for (const control of controls) {
    const descriptions = (control.getAttribute("aria-describedby") || "").split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (message) descriptions.push(errorId);
    if (descriptions.length) control.setAttribute("aria-describedby", descriptions.join(" "));
    else control.removeAttribute("aria-describedby");

    if (message) control.setAttribute("aria-invalid", "true");
    else control.removeAttribute("aria-invalid");
  }
  return controls[0];
}

function problemsFor(step) {
  if (step === 2 && fields.sameAddress.checked) return [];
  return stepFields[step].map(([name, label]) => [name, fieldProblem(name, label)]);
}

function validateStep(step, options = {}) {
  let firstInvalid;
  for (const [name, message] of problemsFor(step)) {
    const control = showFieldProblem(name, message);
    if (message && !firstInvalid) firstInvalid = control;
  }
  if (firstInvalid && options.focus !== false) firstInvalid.focus();
  return !firstInvalid;
}

function reviewSection(title, rows, note) {
  const section = document.createElement("section");
  section.className = "review-section";
  const heading = document.createElement("h3");
  heading.textContent = title;
  section.append(heading);
  if (note) {
    const description = document.createElement("p");
    description.className = "hint";
    description.textContent = note;
    section.append(description);
  }
  const list = document.createElement("dl");
  for (const [label, value] of rows) {
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value;
    list.append(term, detail);
  }
  section.append(list);
  return section;
}

function valuesForReview(entries) {
  return entries.map(([name, label]) => [label, valueOf(name)]);
}

function formattedDate(value) {
  const date = calendarDate(value);
  return date ? displayDateFormatter.format(date) : value;
}

function renderReview() {
  const useDelivery = fields.sameAddress.checked;
  document.querySelector("#review").replaceChildren(
    reviewSection("Class", [
      ["Class date", formattedDate(valueOf("classDate"))],
      ["Session", sessions[valueOf("session")] || ""],
      ["People", valueOf("people")]
    ]),
    reviewSection("Your details", valuesForReview(contactFields)),
    reviewSection("Delivery address", valuesForReview(deliveryFields)),
    reviewSection("Billing address", valuesForReview(useDelivery ? deliveryFields : billingFields),
      useDelivery ? "Same as delivery address" : "")
  );
}

function showStep(step, focus = true) {
  currentStep = step;
  for (const [index, panel] of steps.entries()) {
    panel.hidden = index !== step;
    progress[index].classList.toggle("visited", index < step);
    if (index === step) progress[index].setAttribute("aria-current", "step");
    else progress[index].removeAttribute("aria-current");
  }
  back.hidden = step === 0;
  next.textContent = step === 3 ? "Confirm booking" : "Continue";
  if (step === 3) renderReview();
  updatePrice();
  if (focus) steps[step].querySelector("h2").focus();
}

function showSuccess(focus = true, saved = true) {
  document.querySelector("#success-class").textContent =
    formattedDate(confirmed.classDate) + " · " + sessions[confirmed.session];
  const group = confirmed.people === "1" ? "1 person" : confirmed.people + " people";
  document.querySelector("#success-price").textContent =
    group + " · " + totalFor(confirmed.people) + " total · Paid at the studio";
  success.querySelector(".confirmation-note").textContent = saved
    ? "This confirmation is available on this device only."
    : "Keep this page open to keep your confirmation.";
  booking.hidden = true;
  success.hidden = false;
  if (focus) document.querySelector("#success-heading").focus();
}

function handleChange(event) {
  const name = event.target.name;
  if (name === "sameAddress") syncBilling();
  if (name === "people") updatePrice();
  const field = savedFields.find(([fieldName]) => fieldName === name);
  if (field && document.getElementById(name + "-error")) {
    showFieldProblem(name, fieldProblem(...field));
  }
  saveState();
}

fields.classDate.min = todayAtStudio();
if (fields.classDate.type !== "date") {
  fields.classDate.placeholder = "YYYY-MM-DD";
  document.querySelector("#date-hint").textContent = "Enter YYYY-MM-DD. Classes run Tuesday to Saturday.";
}
fields.classDate.addEventListener("focus", () => { fields.classDate.min = todayAtStudio(); });
form.addEventListener("input", handleChange);
form.addEventListener("change", handleChange);
back.addEventListener("click", () => {
  showStep(currentStep - 1);
  saveState();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (currentStep < 3) {
    if (validateStep(currentStep)) showStep(currentStep + 1);
    saveState();
    return;
  }

  const invalidStep = [0, 1, 2].find((step) => problemsFor(step).some(([, message]) => message));
  if (invalidStep !== undefined) {
    showStep(invalidStep, false);
    validateStep(invalidStep);
    saveState();
    return;
  }

  confirmed = { classDate: valueOf("classDate"), session: valueOf("session"), people: valueOf("people") };
  const saved = saveState();
  showSuccess(true, saved);
  form.reset();
  syncBilling();
  document.querySelector("#review").replaceChildren();
  for (const [name] of savedFields) {
    if (document.getElementById(name + "-error")) showFieldProblem(name, "");
  }
});

document.querySelector("#new-booking").addEventListener("click", () => {
  confirmed = null;
  success.hidden = true;
  booking.hidden = false;
  showStep(0);
  saveState();
});

restoreState();
syncBilling();
if (confirmed) {
  showSuccess(false);
} else {
  booking.hidden = false;
  const invalidStep = [0, 1, 2].find((step) =>
    step < currentStep && problemsFor(step).some(([, message]) => message));
  showStep(invalidStep ?? currentStep, false);
  if (invalidStep !== undefined) validateStep(invalidStep, { focus: false });
}
