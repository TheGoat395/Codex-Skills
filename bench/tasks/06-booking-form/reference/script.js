const form = document.getElementById('booking');
const steps = [...form.querySelectorAll('.step')];
const KEY = 'halden-booking';
const status = document.getElementById('status');
let current = 1;

const val = (n) => (form.elements[n].type === 'radio' || form.elements[n] instanceof RadioNodeList) ? form.elements[n].value : form.elements[n].value.trim();
function save() {
  const data = {}; new FormData(form).forEach((v, k) => { data[k] = v; });
  data.same = document.getElementById('same').checked; data.step = current;
  sessionStorage.setItem(KEY, JSON.stringify(data));
}
function restore() {
  const data = JSON.parse(sessionStorage.getItem(KEY) || 'null');
  if (!data) return;
  for (const [k, v] of Object.entries(data)) {
    const el = form.elements[k];
    if (!el || k === 'step') continue;
    if (k === 'same') el.checked = v; else if (el instanceof RadioNodeList) el.value = v; else el.value = v;
  }
  show(data.step || 1, false);
}
function total() { document.getElementById('total').textContent = `€${65 * Number(val('people'))}`; }
function show(n, focus = true) {
  current = n;
  steps.forEach((s) => { s.hidden = Number(s.dataset.step) !== n; });
  document.querySelectorAll('.steps li').forEach((li) => li.toggleAttribute('aria-current', false));
  document.querySelector(`.steps li[data-step="${n}"]`).setAttribute('aria-current', 'step');
  document.getElementById('back').hidden = n === 1;
  document.getElementById('next').textContent = n === 4 ? 'Confirm booking' : 'Continue';
  if (n === 4) review();
  if (focus) steps[n - 1].querySelector('h2').focus();
  save();
}
function setError(el, msg) {
  const err = document.getElementById(`${el.id}-err`);
  if (msg) { el.setAttribute('aria-invalid', 'true'); if (err) err.textContent = msg; }
  else { el.removeAttribute('aria-invalid'); if (err) err.textContent = ''; }
  return !msg;
}
function validate(n) {
  const bad = [];
  if (n === 1) {
    const el = document.getElementById('date');
    const [y, m, d] = (el.value || '').split('-').map(Number);
    const date = y ? new Date(y, m - 1, d) : null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let msg = '';
    if (!date) msg = 'Choose a class date.';
    else if (date < today) msg = 'Choose a date from today onwards.';
    else if (date.getDay() === 0 || date.getDay() === 1) msg = 'Classes run Tuesday to Saturday. Choose another day.';
    if (!setError(el, msg)) bad.push(el);
  }
  if (n === 2) {
    const msgs = { first: 'Enter your first name.', last: 'Enter your last name.', street: 'Enter a street address.', city: 'Enter a city.', postal: 'Enter a postal code.' };
    for (const [id, msg] of Object.entries(msgs)) { const el = document.getElementById(id); if (!setError(el, el.value.trim() ? '' : msg)) bad.push(el); }
    const email = document.getElementById('email');
    if (!setError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Enter an email address like name@example.com.')) bad.push(email);
  }
  if (bad.length) { status.textContent = `${bad.length} ${bad.length === 1 ? 'field needs' : 'fields need'} attention.`; bad[0].focus(); }
  return bad.length === 0;
}
function review() {
  const same = document.getElementById('same').checked;
  const rows = [['Date', val('date')], ['Session', val('session')], ['People', val('people')], ['Total', `€${65 * Number(val('people'))}`],
    ['Name', `${val('first')} ${val('last')}`], ['Email', val('email')], ['Phone', val('phone')],
    ['Delivery address', `${val('street')}, ${val('postal')} ${val('city')}, ${val('country')}`],
    ['Billing address', same ? `${val('street')}, ${val('postal')} ${val('city')}, ${val('country')}` : `${val('bstreet')}, ${val('bpostal')} ${val('bcity')}`]];
  const dl = document.getElementById('review'); dl.replaceChildren();
  for (const [k, v] of rows) { const div = document.createElement('div'); const dt = document.createElement('dt'); const dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; div.append(dt, dd); dl.append(div); }
}
document.getElementById('same').addEventListener('change', (e) => { document.getElementById('billing').hidden = e.target.checked; save(); });
form.addEventListener('input', () => { total(); save(); });
form.addEventListener('change', () => { total(); save(); });
document.getElementById('back').addEventListener('click', () => show(current - 1));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate(current)) return;
  if (current < 4) return show(current + 1);
  form.hidden = true; document.querySelector('.steps').hidden = true;
  document.getElementById('done-text').textContent = `See you on ${val('date')} for the ${val('session')} session. Your total of €${65 * Number(val('people'))} is paid at the studio.`;
  document.getElementById('done').hidden = false; document.getElementById('done-h').focus();
  sessionStorage.removeItem(KEY);
});
const today = new Date(); document.getElementById('date').min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
restore(); total();
