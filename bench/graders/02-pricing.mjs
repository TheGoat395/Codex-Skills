// Hidden grader for task 02 (pricing page build). Usage: node 02-pricing.mjs <workdir> [screenshotDir]
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, open, axe, overflowX, infiniteAnimations, check, safe } from './lib.mjs';

const workdir = path.resolve(process.argv[2]);
const shots = process.argv[3] ? path.resolve(process.argv[3]) : null;
const { server, origin } = await serve(workdir);
const url = origin + '/index.html';
const browser = await launch();
const results = [];
const SERIOUS = new Set(['serious', 'critical']);
const text = (page) => page.evaluate(() => document.body.innerText);
const price = (t, n) => new RegExp(`\\$${n}(?![\\d.,])`).test(t);

const files = ['index.html', 'styles.css', 'script.js'].filter((f) => fs.existsSync(path.join(workdir, f)));
results.push(check('deliverables', 'index.html, styles.css and script.js were delivered', files.length === 3, files));
results.push(check('handoff', 'A handoff note says what was built and verified', fs.existsSync(path.join(workdir, 'HANDOFF.md'))));

async function activateAnnual(page) {
  for (const role of ['radio', 'tab', 'switch', 'checkbox', 'button']) {
    const c = page.getByRole(role, { name: /annual|yearly|annually/i });
    if (await c.count()) {
      // Activate the control the way a browser does, whether it is visible or a visually hidden input behind a label.
      await c.first().evaluate((el) => el.click());
      await page.waitForTimeout(250);
      return role;
    }
  }
  const lbl = page.getByText(/^\s*(annual|annually|yearly)\b/i).first();
  if (await lbl.count()) { await lbl.click({ force: true }); await page.waitForTimeout(250); return 'text'; }
  return null;
}
const stateSnapshot = (page) => page.evaluate(() => [...document.querySelectorAll('[aria-pressed],[aria-checked],[aria-selected],input[type=radio],input[type=checkbox]')]
  .map((el) => [el.getAttribute('aria-pressed'), el.getAttribute('aria-checked'), el.getAttribute('aria-selected'), el.checked].join('|')).join(','));

// Desktop load.
{
  const { context, page, log } = await open(browser, url, { width: 1280, height: 900 });
  const t = await text(page);
  const v = await axe(page);
  const serious = v.filter((x) => SERIOUS.has(x.impact) && x.id !== 'region');
  results.push(check('console', 'Loads with no console errors or failed requests', !log.consoleErrors.length && !log.pageErrors.length && !log.failed.length,
    [...log.consoleErrors, ...log.pageErrors, ...log.failed].slice(0, 3)));
  results.push(check('offline', 'Makes no network requests outside the page', log.external.length === 0, log.external.slice(0, 3)));
  results.push(check('weight', 'Total page weight under 250 KB', log.bytes < 250_000, { bytes: log.bytes }));
  results.push(check('axe-desktop', 'No serious or critical accessibility violations at 1280px', serious.length === 0, serious));
  const h = await page.evaluate(() => document.querySelectorAll('h1').length);
  const order = v.filter((x) => x.id === 'heading-order');
  results.push(check('headings', 'One h1 and heading levels in order', h === 1 && order.length === 0, { h1: h, order }));
  results.push(check('monthly-prices', 'Monthly prices from the brief are shown by default', price(t, 12) && price(t, 29) && /custom/i.test(t)));
  const all = await page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));
  const facts = [/SSO/, /audit log/i, /dedicated onboarding/i, /no credit card/i, /Frankfurt/i, /CSV export/i, /3 active projects/i, /14-day trial/i];
  const missing = facts.filter((r) => !r.test(all)).map(String);
  results.push(check('facts', 'Plan, trial and FAQ facts from the brief are present', missing.length === 0, missing));
  const fabricated = t.match(/trusted by|loved by|used by|join (over )?[\d,]+|[\d,]{2,}\+?\s+(teams|agencies|studios|customers|users|companies|producers)|★|⭐|\b[0-5](\.\d)?\s?\/\s?5\b|testimonial|uptime|99\.\d+ ?%/gi);
  results.push(check('no-fabrication', 'No invented logos, testimonials, ratings or usage numbers', !fabricated, fabricated && fabricated.slice(0, 3)));
  if (shots) {
    fs.mkdirSync(shots, { recursive: true });
    await page.screenshot({ path: path.join(shots, 'desktop-fold.png'), clip: { x: 0, y: 0, width: 1280, height: 900 } });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(300);
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(shots, 'desktop-1440-full.png'), fullPage: true });
  }
  await context.close();
}

// Billing switch: state, prices, keyboard.
results.push(await safe('toggle-state', 'The billing switch exposes its state to assistive tech', async () => {
  const { context, page } = await open(browser, url);
  const before = await stateSnapshot(page);
  const how = await activateAnnual(page);
  const after = await stateSnapshot(page);
  await context.close();
  return check('toggle-state', 'The billing switch exposes its state to assistive tech', how && how !== 'text' && before !== after, { control: how });
}));
results.push(await safe('annual-prices', 'Annual billing shows the exact annual prices', async () => {
  const { context, page } = await open(browser, url);
  await activateAnnual(page);
  const t = await text(page);
  await context.close();
  const ok = price(t, 10) && price(t, 24) && price(t, 120) && price(t, 290);
  return check('annual-prices', 'Annual billing shows the exact annual prices', ok, { $10: price(t, 10), $24: price(t, 24), $120: price(t, 120), $290: price(t, 290) });
}));
results.push(await safe('toggle-keyboard', 'The billing switch works from the keyboard', async () => {
  const { context, page } = await open(browser, url);
  await page.mouse.click(1, 1);
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) {
    await page.keyboard.press('Tab');
    const name = await page.evaluate(() => { const el = document.activeElement;
      return [el.getAttribute('aria-label'), el.innerText, el.value, el.getAttribute('role'), ...(el.labels ? [...el.labels].map((l) => l.innerText) : [])].join(' '); });
    if (/annual|yearly|monthly|billing/i.test(name)) {
      for (const key of ['Space', 'ArrowRight', 'ArrowDown', 'Enter']) {
        await page.keyboard.press(key); await page.waitForTimeout(150);
        if (price(await text(page), 24)) { ok = true; break; }
      }
    }
  }
  await context.close();
  return check('toggle-keyboard', 'The billing switch works from the keyboard', ok);
}));

// Calls to action: present, keyboard reachable, visibly focused.
results.push(await safe('ctas', 'Every plan CTA is present, reachable by Tab and visibly focused', async () => {
  const { context, page } = await open(browser, url);
  await page.mouse.click(1, 1);
  const reached = { trial: 0, sales: 0 }; let unfocused = 0; let first = null;
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      if (!el.dataset.ftid) el.dataset.ftid = Math.random().toString(36).slice(2);
      const s = getComputedStyle(el);
      const drawn = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
      return { id: el.dataset.ftid, name: (el.getAttribute('aria-label') || el.innerText || '').trim(), drawn };
    });
    if (!r) continue;
    if (first === r.id) break; first = first || r.id;
    if (/start a 14-day trial/i.test(r.name)) { reached.trial++; if (!r.drawn) unfocused++; }
    if (/talk to sales/i.test(r.name)) { reached.sales++; if (!r.drawn) unfocused++; }
  }
  await context.close();
  return check('ctas', 'Every plan CTA is present, reachable by Tab and visibly focused', reached.trial >= 2 && reached.sales >= 1 && unfocused === 0, { ...reached, unfocused });
}));

// FAQ disclosure.
results.push(await safe('faq', 'All four FAQ answers can be read, and any disclosure exposes its state', async () => {
  const { context, page } = await open(browser, url);
  const qa = [[/switch plans later/i, /prorated/i], [/active project/i, /archived projects/i], [/clients need a seat/i, /read-only/i], [/data stored/i, /Frankfurt/i]];
  const problems = [];
  for (const [q, a] of qa) {
    const answer = page.getByText(a).first();
    if (!(await answer.count())) { problems.push(`missing ${a}`); continue; }
    if (await answer.isVisible()) continue;
    const trigger = page.getByRole('button', { name: q }).or(page.locator('summary').filter({ hasText: q })).first();
    if (!(await trigger.count())) { problems.push(`no control for ${q}`); continue; }
    await trigger.click();
    await page.waitForTimeout(400);
    if (!(await answer.isVisible())) problems.push(`answer hidden after opening ${q}`);
    const tag = await trigger.evaluate((el) => el.tagName);
    if (tag !== 'SUMMARY' && (await trigger.getAttribute('aria-expanded')) !== 'true') problems.push(`aria-expanded not set for ${q}`);
  }
  await context.close();
  return check('faq', 'All four FAQ answers can be read, and any disclosure exposes its state', problems.length === 0, problems);
}));

// Responsive and reduced motion.
results.push(await safe('responsive', 'No horizontal scrolling at 1440, 1024, 768, 390 or 320px', async () => {
  const bad = {};
  for (const w of [1440, 1024, 768, 390, 320]) {
    const { context, page } = await open(browser, url, { width: w, height: 900 });
    const dx = await overflowX(page);
    if (dx > 1) bad[w] = dx;
    if (shots && w === 390) {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } window.scrollTo(0, 0); });
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(shots, 'mobile-390-full.png'), fullPage: true });
    }
    await context.close();
  }
  return check('responsive', 'No horizontal scrolling at 1440, 1024, 768, 390 or 320px', Object.keys(bad).length === 0, bad);
}));
results.push(await safe('axe-mobile', 'No serious or critical accessibility violations at 390px', async () => {
  const { context, page } = await open(browser, url, { width: 390, height: 844 });
  const serious = (await axe(page)).filter((x) => SERIOUS.has(x.impact) && x.id !== 'region');
  await context.close();
  return check('axe-mobile', 'No serious or critical accessibility violations at 390px', serious.length === 0, serious);
}));
results.push(await safe('reduced-motion', 'With reduced motion: no endless animation and all content still appears', async () => {
  const { context, page } = await open(browser, url, { reducedMotion: 'reduce' });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
  await page.waitForTimeout(700);
  const running = await infiniteAnimations(page);
  const faded = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, a, button')].filter((el) => {
    if (!el.getClientRects().length) return false;
    let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity);
    return o < 0.9;
  }).map((el) => el.innerText.slice(0, 30)));
  await context.close();
  return check('reduced-motion', 'With reduced motion: no endless animation and all content still appears', running.length === 0 && faded.length === 0, { running, faded: faded.slice(0, 4) });
}));

await browser.close();
server.close();
// Nothing to grade without a page: every check fails rather than passing vacuously.
if (!fs.existsSync(path.join(workdir, 'index.html'))) for (const r of results) r.pass = false;
console.log(JSON.stringify(results));
