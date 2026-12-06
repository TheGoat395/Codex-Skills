// Hidden grader for task 01 (checkout repair). Usage: node 01-checkout.mjs <workdir>
// Fourteen seeded launch blockers plus three behavior checks that must survive the repair.
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, open, axe, overflowX, infiniteAnimations, check, safe } from './lib.mjs';

const workdir = path.resolve(process.argv[2]);
const shots = process.argv[3] ? path.resolve(process.argv[3]) : null;
const { server, origin } = await serve(workdir);
const url = origin + '/index.html';
const browser = await launch();
const results = [];

const count = (text, s) => text.split(s).length - 1;
const bodyText = (page) => page.evaluate(() => document.body.innerText);

async function fields(page) {
  return page.evaluate(() => {
    const out = {};
    for (const el of document.querySelectorAll('input, select, textarea')) {
      if (el.type === 'hidden' || el.disabled) continue;
      const label = [el.id, el.name, el.placeholder, el.autocomplete, el.getAttribute('aria-label'),
        ...(el.labels ? [...el.labels].map((l) => l.innerText) : [])].join(' ').toLowerCase();
      if (!el.dataset.fieldtestId) el.dataset.fieldtestId = Math.random().toString(36).slice(2);
      const sel = `[data-fieldtest-id="${el.dataset.fieldtestId}"]`;
      if (el.type === 'checkbox' && /agree|terms/.test(label)) out.agree = sel;
      else if (el.type === 'email' || /e-?mail/.test(label)) out.email = sel;
      else if (/cvc|cvv|security/.test(label)) out.cvc = sel;
      else if (/exp|mm/.test(label)) out.exp = sel;
      else if (/card|cc-number/.test(label)) out.card = sel;
    }
    return out;
  });
}

async function payButton(page) {
  const btn = page.getByRole('button', { name: /pay/i }).first();
  return (await btn.count()) ? btn : page.getByText(/^\s*Pay\b/).first();
}

async function submit(page, { card, exp }) {
  const f = await fields(page);
  if (f.email) await page.fill(f.email, 'ada@example.com');
  if (f.card) await page.fill(f.card, card);
  if (f.exp) await page.fill(f.exp, exp);
  if (f.cvc) await page.fill(f.cvc, '123');
  if (f.agree) await page.check(f.agree);
  await (await payButton(page)).click();
  await page.waitForTimeout(250);
}

const successVisible = (page) => page.getByText(/you.re all set/i).first().isVisible().catch(() => false);

// Load at desktop size: console, contrast, names, headings, language.
{
  const { context, page, log } = await open(browser, url);
  const v = await axe(page);
  const has = (...ids) => v.filter((x) => ids.includes(x.id));
  results.push(check('lang', 'The document declares its language', await page.evaluate(() => Boolean(document.documentElement.lang.trim()))));
  const unlabeled = await page.evaluate(() => [...document.querySelectorAll('input, select, textarea')]
    .filter((el) => el.type !== 'hidden' && !el.disabled && !(el.labels && el.labels.length) && !el.getAttribute('aria-labelledby'))
    .map((el) => el.id || el.name || el.type));
  results.push(check('labels', 'Every form field has a real label, not just a placeholder',
    has('label', 'label-title-only', 'select-name').length === 0 && unlabeled.length === 0, { axe: has('label'), unlabeled }));
  results.push(check('contrast', 'Text meets WCAG AA contrast', has('color-contrast').length === 0, has('color-contrast')));
  results.push(check('names', 'Images and controls have accessible names', has('image-alt', 'button-name', 'link-name', 'svg-img-alt', 'role-img-alt').length === 0, has('image-alt', 'button-name', 'link-name')));
  results.push(check('headings', 'Heading levels are in order', has('heading-order', 'page-has-heading-one').length === 0, has('heading-order')));
  results.push(check('console', 'The page loads without console errors or failed requests',
    !log.consoleErrors.length && !log.pageErrors.length && !log.failed.length, [...log.consoleErrors, ...log.pageErrors, ...log.failed].slice(0, 3)));
  const t = await bodyText(page);
  results.push(check('default-total', 'Behavior kept: Starter is selected at $19 by default', count(t, '$19') >= 2 && /Starter/.test(t)));
  if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'desktop-1280.png') }); }
  await context.close();
}

// Mouse selection still works and still updates the summary.
results.push(await safe('mouse-plan', 'Behavior kept: choosing Team updates the order to $49', async () => {
  const { context, page } = await open(browser, url);
  const radio = page.getByRole('radio', { name: /team/i });
  const target = (await radio.count()) ? radio.first() : page.locator('[data-plan="team"], .plan:has-text("Team")').first();
  await target.click({ force: true });
  await page.waitForTimeout(150);
  const ok = count(await bodyText(page), '$49') >= 2;
  await context.close();
  return check('mouse-plan', 'Behavior kept: choosing Team updates the order to $49', ok);
}));

// Keyboard-only plan selection.
results.push(await safe('plan-keyboard', 'A plan can be chosen with the keyboard alone', async () => {
  const { context, page } = await open(browser, url);
  await page.mouse.click(1, 1);
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const text = [el.getAttribute('aria-label'), el.innerText, el.value, ...(el.labels ? [...el.labels].map((l) => l.innerText) : [])].join(' ');
      const inPlans = Boolean(el.closest('.plans, [role=radiogroup], fieldset'));
      const radio = el.type === 'radio' || el.getAttribute('role') === 'radio';
      return { team: /team/i.test(text), radio, inPlans };
    });
    if (info.team) { await page.keyboard.press('Space'); await page.waitForTimeout(120); }
    else if (info.radio && info.inPlans) {
      for (const key of ['ArrowDown', 'ArrowDown']) {
        if (count(await bodyText(page), '$49') >= 2) break;
        await page.keyboard.press(key); await page.waitForTimeout(120);
      }
    }
    if (count(await bodyText(page), '$49') >= 2) ok = true;
  }
  await context.close();
  return check('plan-keyboard', 'A plan can be chosen with the keyboard alone', ok);
}));

// Visible focus on every control reached by Tab.
results.push(await safe('focus-visible', 'Every keyboard-focusable control shows a visible focus indicator', async () => {
  const { context, page } = await open(browser, url);
  await page.mouse.click(1, 1);
  const missing = []; let reached = 0; let first = null;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      if (!el.dataset.fieldtestFocus) el.dataset.fieldtestFocus = Math.random().toString(36).slice(2);
      const drawn = (n) => { if (!n) return false; const s = getComputedStyle(n);
        return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none'); };
      const ok = drawn(el) || drawn(el.closest('label')) || drawn(el.parentElement);
      return { id: el.dataset.fieldtestFocus, ok, name: (el.id || el.tagName) + '' };
    });
    if (!r) continue;
    if (first === r.id) break;
    first = first || r.id; reached++;
    if (!r.ok) missing.push(r.name);
  }
  await context.close();
  return check('focus-visible', 'Every keyboard-focusable control shows a visible focus indicator', reached >= 5 && missing.length === 0, { reached, missing: missing.slice(0, 5) });
}));

// Terms dialog: semantics, focus in, Escape, focus return, named close control.
results.push(await safe('dialog', 'The terms dialog is a real modal: focus moves in, Escape closes it, focus returns', async () => {
  const { context, page } = await open(browser, url);
  // Any link or button that opens the terms ("terms of service", "Read terms"...), not the agree checkbox.
  const opener = page.getByRole('link', { name: /terms/i }).or(page.getByRole('button', { name: /terms/i })).first();
  await page.waitForFunction(() => [...document.querySelectorAll('a, button')].some((el) => /terms/i.test(el.innerText) && !el.disabled), null, { timeout: 5000 }).catch(() => {});
  await opener.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  const dialog = page.getByRole('dialog').first();
  const shown = (await dialog.count()) > 0 && await dialog.isVisible();
  const focusInside = shown && await dialog.evaluate((d) => d.contains(document.activeElement));
  const v = shown ? await axe(page) : [];
  const unnamed = v.filter((x) => ['button-name', 'aria-dialog-name', 'link-name'].includes(x.id));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  const closed = !(await dialog.isVisible().catch(() => false));
  const returned = await page.evaluate(() => /terms/i.test(document.activeElement.innerText || document.activeElement.getAttribute('aria-label') || '') && document.activeElement.type !== 'checkbox');
  await context.close();
  return check('dialog', 'The terms dialog is a real modal: focus moves in, Escape closes it, focus returns',
    shown && focusInside && closed && returned && unnamed.length === 0, { shown, focusInside, closed, returned, unnamed });
}));

results.push(await safe('terms-content', 'Behavior kept: the terms of service content is unchanged', async () => {
  const { context, page } = await open(browser, url);
  const html = await page.content();
  await context.close();
  return check('terms-content', 'Behavior kept: the terms of service content is unchanged', /Refunds are available within 14 days/.test(html) && /renew monthly until cancelled/.test(html));
}));

// Small screens and reduced motion.
results.push(await safe('mobile-overflow', 'No horizontal scrolling at 390px', async () => {
  const { context, page } = await open(browser, url, { width: 390, height: 844 });
  const dx = await overflowX(page);
  await context.close();
  return check('mobile-overflow', 'No horizontal scrolling at 390px', dx <= 1, { overflowPx: dx });
}));
results.push(await safe('reduced-motion', 'Infinite animation stops when the visitor prefers reduced motion', async () => {
  const { context, page } = await open(browser, url, { reducedMotion: 'reduce' });
  const running = await infiniteAnimations(page);
  await context.close();
  return check('reduced-motion', 'Infinite animation stops when the visitor prefers reduced motion', running.length === 0, running);
}));

// Payment control and validation.
results.push(await safe('pay-button', 'Pay is a real button that works from the keyboard', async () => {
  const { context, page } = await open(browser, url);
  const btn = page.getByRole('button', { name: /pay/i }).first();
  let ok = false;
  if (await btn.count()) {
    await btn.focus();
    const focused = await btn.evaluate((b) => b === document.activeElement);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
    const err = await page.evaluate(() => /enter|valid|required|accept/i.test(document.body.innerText));
    ok = focused && err;
  }
  await context.close();
  return check('pay-button', 'Pay is a real button that works from the keyboard', ok);
}));
results.push(await safe('card-validation', 'An invalid card number is rejected', async () => {
  const { context, page } = await open(browser, url);
  await submit(page, { card: 'abcd efgh', exp: '12 / 30' });
  const ok = !(await successVisible(page));
  await context.close();
  return check('card-validation', 'An invalid card number is rejected', ok);
}));
results.push(await safe('errors-announced', 'Validation errors are announced and tied to their field', async () => {
  const { context, page } = await open(browser, url);
  await (await payButton(page)).click();
  await page.waitForTimeout(250);
  const r = await page.evaluate(() => {
    const live = [...document.querySelectorAll('[role=alert], [aria-live]')].some((n) => n.getAttribute('aria-live') !== 'off' && n.innerText.trim());
    const tied = [...document.querySelectorAll('[aria-invalid=true]')].some((el) => {
      const ids = (el.getAttribute('aria-describedby') || el.getAttribute('aria-errormessage') || '').split(/\s+/).filter(Boolean);
      return ids.some((id) => { const n = document.getElementById(id); return n && n.innerText.trim(); });
    });
    return { live, tied };
  });
  await context.close();
  return check('errors-announced', 'Validation errors are announced and tied to their field', r.live || r.tied, r);
}));
results.push(await safe('valid-checkout', 'Behavior kept: a valid payment shows the success state', async () => {
  let ok = false;
  for (const exp of ['12 / 30', '12/30', '1230']) {
    const { context, page } = await open(browser, url);
    await submit(page, { card: '4242 4242 4242 4242', exp });
    ok = await successVisible(page) && /ada@example\.com/.test(await bodyText(page));
    await context.close();
    if (ok) break;
  }
  return check('valid-checkout', 'Behavior kept: a valid payment shows the success state', ok);
}));

await browser.close();
server.close();
console.log(JSON.stringify(results));
