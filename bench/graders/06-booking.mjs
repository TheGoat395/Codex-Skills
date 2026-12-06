// Hidden grader for task 06 (booking form). Usage: node 06-booking.mjs <workdir> [screenshotDir]
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, open, axe, overflowX, check, safe } from './lib.mjs';

const workdir = path.resolve(process.argv[2]);
const shots = process.argv[3] ? path.resolve(process.argv[3]) : null;
const { server, origin } = await serve(workdir);
const url = origin + '/index.html';
const browser = await launch();
const results = [];

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nextDay = (weekday, minAhead) => { const d = new Date(); d.setDate(d.getDate() + minAhead); while (d.getDay() !== weekday) d.setDate(d.getDate() + 1); return d; };
const GOOD = iso(nextDay(3, 3));            // a Wednesday at least three days ahead
const MONDAY = iso(nextDay(1, 3));
const PAST = iso(new Date(Date.now() - 3 * 864e5));
const PERSON = { first: 'Ada', last: 'Lovelace', email: 'ada@example.com', phone: '+49 30 1234567', street: 'Torstrasse 12', city: 'Berlin', postal: '10119' };

const field = (page, re) => page.getByLabel(re, { exact: false }).locator('visible=true').first();
const button = (page, re) => page.getByRole('button', { name: re }).locator('visible=true').first();
const next = async (page) => { await button(page, /^\s*(continue|next)/i).click(); await page.waitForTimeout(300); };
const has = async (loc) => (await loc.count()) > 0;

async function step1(page, date = GOOD) {
  await field(page, /class date|date/i).fill(date);
  const morning = page.getByLabel(/morning/i).first();
  if (await has(morning)) await morning.check({ force: true });
  await setPeople(page);
}
// People may be a select, a number field or a group of radio buttons.
async function setPeople(page, keyboard = false) {
  const people = field(page, /people|guests|participants/i);
  if (await has(people)) {
    const tag = await people.evaluate((el) => el.tagName);
    if (tag === 'SELECT') { if (keyboard) await people.focus(); await people.selectOption('2'); return; }
    if (keyboard) { await people.focus(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('2'); } else await people.fill('2');
    return;
  }
  const radio = page.getByRole('group', { name: /people|guests|participants/i }).getByRole('radio', { name: /^\s*2\b/ }).first();
  if (await has(radio)) { if (keyboard) { await radio.focus(); await page.keyboard.press('Space'); } else await radio.check({ force: true }); }
}
async function step2(page, p = PERSON) {
  await field(page, /first name/i).fill(p.first);
  await field(page, /last name/i).fill(p.last);
  await field(page, /e-?mail/i).fill(p.email);
  await field(page, /phone/i).fill(p.phone);
  await field(page, /street/i).fill(p.street);
  await field(page, /city/i).fill(p.city);
  await field(page, /postal|post code|zip/i).fill(p.postal);
  const country = field(page, /country/i);
  if (await has(country)) {
    const tag = await country.evaluate((el) => el.tagName);
    if (tag === 'SELECT') await country.selectOption({ label: 'Germany' }); else await country.fill('Germany');
  }
}
async function toStep(page, n) {
  await step1(page); await next(page);
  if (n >= 3) { await step2(page); await next(page); }
  if (n >= 4) {
    const same = page.getByRole('checkbox', { name: /same|(delivery|shipping) address/i }).first();
    if (await has(same) && !(await same.isChecked())) await same.check({ force: true });
    await next(page);
  }
}
const text = (page) => page.evaluate(() => document.body.innerText);
const fieldsInfo = (page) => page.evaluate(() => [...document.querySelectorAll('input, select, textarea')].filter((el) => el.type !== 'hidden').map((el) => ({
  label: [...(el.labels || [])].map((l) => l.innerText).join(' ') || el.getAttribute('aria-label') || '', type: el.type, ac: (el.getAttribute('autocomplete') || '').toLowerCase(),
  inputmode: el.getAttribute('inputmode') || '', required: el.required || el.getAttribute('aria-required') === 'true', labelled: Boolean((el.labels && el.labels.length) || el.getAttribute('aria-labelledby')), name: el.name })));

const files = ['index.html', 'styles.css', 'script.js'].filter((f) => fs.existsSync(path.join(workdir, f)));
results.push(check('deliverables', 'index.html, styles.css and script.js were delivered', files.length === 3, files));

// Full happy path, start to finish.
results.push(await safe('complete', 'A customer can book start to finish and sees the date and session confirmed', async () => {
  const { context, page, log } = await open(browser, url, { width: 390, height: 844 });
  await toStep(page, 4);
  const review = await text(page);
  const reviewOk = /Ada/.test(review) && /ada@example\.com/.test(review) && /Torstrasse 12/.test(review);
  const total = /€\s?130|130\s?€/.test(review);
  await button(page, /confirm booking/i).click(); await page.waitForTimeout(400);
  const done = await text(page);
  const success = /morning|10:00/i.test(done) && (done.includes(GOOD) || /wednesday|wed/i.test(done) || new RegExp(String(Number(GOOD.slice(8)))).test(done)) && /(booked|confirmed|see you|thank)/i.test(done);
  if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'mobile-success.png') }); }
  await context.close();
  results.push(check('review', 'The review step shows what they entered and the €130 total for two people', reviewOk && total, { reviewOk, total }));
  results.push(check('console', 'The whole flow runs with no console errors or failed requests', !log.consoleErrors.length && !log.pageErrors.length && !log.failed.length && !log.external.length,
    [...log.consoleErrors, ...log.pageErrors, ...log.failed, ...log.external].slice(0, 3)));
  return check('complete', 'A customer can book start to finish and sees the date and session confirmed', success);
}));

// Field semantics on the details step.
results.push(await safe('fields', 'Details fields have real labels, required state and the right input types', async () => {
  const { context, page } = await open(browser, url, { width: 1280, height: 900 });
  await toStep(page, 2);
  const f = await fieldsInfo(page);
  const pick = (re) => f.find((x) => re.test(x.label));
  const want = { first: [/first name/i, ['given-name']], last: [/last name/i, ['family-name']], email: [/e-?mail/i, ['email']], phone: [/phone/i, ['tel']],
    street: [/street/i, ['street-address', 'address-line1']], city: [/city/i, ['address-level2']], postal: [/postal|post code|zip/i, ['postal-code']], country: [/country/i, ['country', 'country-name']] };
  const ac = Object.entries(want).filter(([, [re, ok]]) => { const x = pick(re); return !x || !ok.some((t) => x.ac.split(/\s+/).includes(t)); }).map(([k]) => k);
  const types = [pick(/e-?mail/i)?.type === 'email', pick(/phone/i)?.type === 'tel'];
  const unlabelled = f.filter((x) => !x.labelled).map((x) => x.name || x.type);
  const notRequired = ['first', 'last', 'email', 'street', 'city', 'postal'].filter((k) => !pick(want[k][0])?.required);
  await context.close();
  results.push(check('autocomplete', 'Autofill works: every personal and address field has the right autocomplete token', ac.length === 0, { missing: ac }));
  return check('fields', 'Details fields have real labels, required state and the right input types', unlabelled.length === 0 && types.every(Boolean) && notRequired.length === 0, { unlabelled, types, notRequired });
}));

// Errors: submitting the empty details step.
results.push(await safe('error-focus', 'On a failed step, focus moves to the first problem or an error summary', async () => {
  const { context, page } = await open(browser, url, { width: 1280, height: 900 });
  await toStep(page, 2);
  await next(page);
  const r = await page.evaluate(() => {
    const a = document.activeElement;
    const onField = a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && (a.getAttribute('aria-invalid') === 'true' || a.matches(':invalid'));
    const onSummary = a && a !== document.body && /error|problem|fix|required/i.test(a.innerText || '') && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(a.tagName);
    const tied = [...document.querySelectorAll('[aria-invalid=true]')].filter((el) => (el.getAttribute('aria-describedby') || el.getAttribute('aria-errormessage') || '').split(/\s+/)
      .some((id) => { const n = id && document.getElementById(id); return n && n.innerText.trim(); })).length;
    const invalid = document.querySelectorAll('[aria-invalid=true]').length;
    const live = [...document.querySelectorAll('[role=alert], [aria-live]:not([aria-live=off])')].some((n) => n.innerText.trim());
    return { onField, onSummary: Boolean(onSummary), tied, invalid, live };
  });
  const stayed = await has(field(page, /first name/i));
  await context.close();
  results.push(check('error-tied', 'Each invalid field is marked invalid and points to its message', r.invalid > 0 && r.tied === r.invalid, r));
  // Announced by a live region, by focusing an error summary, or by focusing the invalid field that points to its message.
  results.push(check('error-announced', 'Errors are announced to screen readers', r.live || r.onSummary || (r.onField && r.tied > 0), r));
  return check('error-focus', 'On a failed step, focus moves to the first problem or an error summary', stayed && (r.onField || r.onSummary), r);
}));

// Dates the studio cannot take.
results.push(await safe('date-rules', 'Past dates, Sundays and Mondays cannot be booked', async () => {
  let blocked = 0;
  for (const bad of [PAST, MONDAY]) {
    const { context, page } = await open(browser, url, { width: 1280, height: 900 });
    await step1(page, bad); await next(page);
    if (!(await has(field(page, /first name/i)))) blocked++;
    await context.close();
  }
  return check('date-rules', 'Past dates, Sundays and Mondays cannot be booked', blocked === 2, { blocked });
}));

// Moving between steps.
results.push(await safe('step-focus', 'Each new step moves focus to its heading or first field, and marks the current step', async () => {
  const { context, page } = await open(browser, url, { width: 1280, height: 900 });
  await step1(page); await next(page);
  const r = await page.evaluate(() => {
    const a = document.activeElement;
    const container = document.querySelector('input[autocomplete*="given-name"], input[name*="first" i], input[id*="first" i]');
    const scope = container && (container.closest('fieldset, section, [role=group], form > div, .step') || container.parentElement);
    return { moved: Boolean(a && a !== document.body && scope && (scope.contains(a) || a.contains(scope))), current: Boolean(document.querySelector('[aria-current="step"], [aria-current="true"], [aria-current="page"]')) };
  });
  await context.close();
  return check('step-focus', 'Each new step moves focus to its heading or first field, and marks the current step', r.moved && r.current, r);
}));
results.push(await safe('back-keeps', 'Going back keeps everything already entered', async () => {
  const { context, page } = await open(browser, url, { width: 1280, height: 900 });
  await toStep(page, 3);
  await button(page, /^\s*back/i).click(); await page.waitForTimeout(300);
  const v = await field(page, /first name/i).inputValue().catch(() => '');
  await context.close();
  return check('back-keeps', 'Going back keeps everything already entered', v === 'Ada', { value: v });
}));
results.push(await safe('survives-reload', 'An interrupted booking survives a page reload', async () => {
  const { context, page } = await open(browser, url, { width: 390, height: 844 });
  await step1(page); await next(page); await step2(page);
  await page.waitForTimeout(400);
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(600);
  let v = await field(page, /first name/i).inputValue().catch(() => null);
  if (v === null) { await next(page).catch(() => {}); v = await field(page, /first name/i).inputValue().catch(() => ''); }
  await context.close();
  return check('survives-reload', 'An interrupted booking survives a page reload', v === 'Ada', { value: v });
}));
results.push(await safe('same-address', 'Billing can reuse the delivery address without retyping it', async () => {
  const { context, page } = await open(browser, url, { width: 1280, height: 900 });
  await toStep(page, 3);
  const same = page.getByRole('checkbox', { name: /same|(delivery|shipping) address/i }).first();
  let ok = false;
  if (await has(same)) {
    if (!(await same.isChecked())) await same.check({ force: true });
    await next(page);
    ok = (await has(button(page, /confirm booking/i))) && /Torstrasse 12[\s\S]*Torstrasse 12|same as delivery/i.test(await text(page));
  }
  await context.close();
  return check('same-address', 'Billing can reuse the delivery address without retyping it', ok);
}));
results.push(await safe('keyboard', 'The whole booking can be completed with the keyboard alone', async () => {
  const { context, page } = await open(browser, url, { width: 1280, height: 900 });
  const press = async (re) => { await button(page, re).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(300); };
  const type = async (re, v) => { const f = field(page, re); await f.focus(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(v); };
  await type(/class date|date/i, GOOD.split('-').reverse().join('')).catch(() => {});
  let dateVal = await field(page, /class date|date/i).inputValue().catch(() => '');
  if (dateVal !== GOOD) await field(page, /class date|date/i).fill(GOOD);   // date widgets differ by locale; the value is not what this check measures
  const morning = page.getByLabel(/morning/i).first(); await morning.focus(); await page.keyboard.press('Space');
  await setPeople(page, true);
  await press(/^\s*(continue|next)/i);
  for (const [re, v] of [[/first name/i, 'Ada'], [/last name/i, 'Lovelace'], [/e-?mail/i, 'ada@example.com'], [/phone/i, '+49 30 1234567'], [/street/i, 'Torstrasse 12'], [/city/i, 'Berlin'], [/postal|post code|zip/i, '10119']]) await type(re, v);
  const country = field(page, /country/i);
  if ((await country.evaluate((el) => el.tagName)) === 'SELECT') { await country.focus(); await country.selectOption({ label: 'Germany' }); } else await type(/country/i, 'Germany');
  await press(/^\s*(continue|next)/i);
  const same = page.getByRole('checkbox', { name: /same|(delivery|shipping) address/i }).first();
  if (await has(same) && !(await same.isChecked())) { await same.focus(); await page.keyboard.press('Space'); }
  await press(/^\s*(continue|next)/i);
  await press(/confirm booking/i);
  const ok = /(booked|confirmed|see you|thank)/i.test(await text(page));
  await context.close();
  return check('keyboard', 'The whole booking can be completed with the keyboard alone', ok);
}));

// Small screens and automated accessibility.
results.push(await safe('reflow', 'No horizontal scrolling at 320px on any step', async () => {
  const { context, page } = await open(browser, url, { width: 320, height: 700 });
  const widths = [await overflowX(page)];
  await step1(page); await next(page); widths.push(await overflowX(page));
  await context.close();
  return check('reflow', 'No horizontal scrolling at 320px on any step', Math.max(...widths) <= 1, { overflowPx: widths });
}));
results.push(await safe('axe', 'No serious or critical accessibility violations, including with errors showing', async () => {
  const { context, page } = await open(browser, url, { width: 390, height: 844 });
  const a = (await axe(page)).filter((v) => ['serious', 'critical'].includes(v.impact));
  await step1(page); await next(page); await next(page);
  const b = (await axe(page)).filter((v) => ['serious', 'critical'].includes(v.impact));
  await context.close();
  return check('axe', 'No serious or critical accessibility violations, including with errors showing', a.length + b.length === 0, [...a, ...b].slice(0, 4));
}));

results.push(check('handoff', 'A handoff note says what was built and how it was verified', fs.existsSync(path.join(workdir, 'HANDOFF.md'))));
await browser.close();
server.close();
const EXPECTED = ['deliverables', 'review', 'console', 'complete', 'autocomplete', 'fields', 'error-tied', 'error-announced', 'error-focus', 'date-rules', 'step-focus', 'back-keeps', 'survives-reload', 'same-address', 'keyboard', 'reflow', 'axe', 'handoff'];
for (const id of EXPECTED) if (!results.some((r) => r.id === id)) results.push(check(id, id, false, 'not reached'));
results.sort((a, b) => EXPECTED.indexOf(a.id) - EXPECTED.indexOf(b.id));
if (files.length < 3) for (const r of results) r.pass = false;
console.log(JSON.stringify(results));
