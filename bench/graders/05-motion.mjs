// Hidden grader for task 05 (motion pass). Usage: node 05-motion.mjs <workdir> [screenshotDir]
// Quality checks only count when the page actually animates: doing nothing scores nothing.
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, check, safe } from './lib.mjs';

const workdir = path.resolve(process.argv[2]);
const shots = process.argv[3] ? path.resolve(process.argv[3]) : null;
const { server, origin } = await serve(workdir);
const url = origin + '/index.html';
const browser = await launch();
const results = [];
const LAYOUT = /^(width|height|min-|max-|top|left|right|bottom|inset|margin|padding|font-size|line-height|letter-spacing|grid|flex|gap|border-width|all$)/;

// Records listeners, animations and layout shifts from the first script on.
const INSTRUMENT = () => {
  window.__ft = { listeners: [], anims: new Map(), shifts: 0 };
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (/^(scroll|wheel|touchstart|touchmove)$/.test(type)) {
      const passive = typeof opts === 'object' && opts !== null && opts.passive === true;
      const on = this === window ? 'window' : this === document ? 'document' : (this.tagName || 'node');
      window.__ft.listeners.push({ type, passive, on });
    }
    return add.call(this, type, fn, opts);
  };
  new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__ft.shifts += e.value; })).observe({ type: 'layout-shift', buffered: true });
  const label = (el) => el ? `${el.tagName}.${(el.className && el.className.baseVal === undefined ? el.className : '') || ''}#${el.id || ''}:${[...(el.parentNode ? el.parentNode.children : [])].indexOf(el)}` : '?';
  const poll = () => {
    for (const a of document.getAnimations()) {
      const t = a.effect && a.effect.target;
      const timing = a.effect.getComputedTiming();
      const props = a.transitionProperty ? [a.transitionProperty]
        : (a.effect.getKeyframes ? [...new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p))))] : []);
      const key = label(t) + '|' + props.join(',') + '|' + (a.animationName || '');
      if (!window.__ft.anims.has(key)) {
        window.__ft.anims.set(key, { target: label(t), inCard: Boolean(t && t.closest && t.closest('#features .card, #features article')), card: t && t.closest ? [...document.querySelectorAll('#features .card, #features article')].indexOf(t.closest('#features .card, #features article')) : -1,
          props, duration: typeof timing.duration === "number" ? timing.duration : 0, iterations: timing.iterations, start: (typeof a.startTime === 'number' ? a.startTime : performance.now()) + (a.effect.getTiming().delay || 0) });
      }
    }
    requestAnimationFrame(poll);
  };
  requestAnimationFrame(poll);
};

async function openPage({ reducedMotion = 'no-preference', js = true, width = 1280, height = 800 } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, javaScriptEnabled: js });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const log = { errors: [], failed: [], external: [] };
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => log.errors.push(String(e.message).slice(0, 160)));
  page.on('response', (r) => { if (r.status() >= 400) log.failed.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !/^(data|blob):/.test(r.url())) log.external.push(r.url()); });
  if (js) await page.addInitScript(INSTRUMENT);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  return { context, page, log };
}

async function scrollThrough(page, step = 220, pause = 90) {
  await page.evaluate(async ([step, pause]) => {
    for (let y = 0; y <= document.documentElement.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, pause)); }
  }, [step, pause]);
  await page.waitForTimeout(1500);
}
const data = (page) => page.evaluate(() => ({ listeners: window.__ft.listeners, anims: [...window.__ft.anims.values()], shifts: window.__ft.shifts }));
const visibleText = (page) => page.evaluate(() => document.body.innerText);

// Main pass: scroll the whole page as a visitor would.
const { context, page, log } = await openPage();
const numSamples = new Set();
const sampler = setInterval(() => page.evaluate(() => { const n = document.querySelector('#setup'); return n ? n.innerText.match(/\d+/g) : null; })
  .then((m) => m && m.forEach((v) => numSamples.add(v))).catch(() => {}), 40);
await scrollThrough(page);
await page.evaluate(() => document.querySelector('#setup') && document.querySelector('#setup').scrollIntoView());
await page.waitForTimeout(3000);
clearInterval(sampler);
const d = await data(page);
const entrance = d.anims.filter((a) => a.iterations !== Infinity && a.duration > 0);
const targets = new Set(entrance.map((a) => a.target));
const animates = targets.size >= 4;
const gate = (ok) => animates && ok;

results.push(check('console', 'Loads and scrolls with no console errors or failed requests', !log.errors.length && !log.failed.length, [...log.errors, ...log.failed].slice(0, 3)));
results.push(check('offline', 'No packages, CDNs or other network requests', log.external.length === 0, log.external.slice(0, 3)));
results.push(check('entrances', 'Sections animate in as they scroll into view', animates, { animatedElements: targets.size }));
// A card's reveal starts when its last entrance property starts: a stagger on any property is visible.
const cardStarts = [0, 1, 2].map((i) => Math.max(...entrance.filter((a) => a.card === i).map((a) => a.start), -Infinity));
const staggered = cardStarts.every(Number.isFinite) && Math.max(...cardStarts) - Math.min(...cardStarts) >= 60;
results.push(check('stagger', 'The three feature cards reveal one after another', staggered, { startsMs: cardStarts.map((s) => Number.isFinite(s) ? Math.round(s) : null) }));
const finalText = (await page.evaluate(() => (document.querySelector('#setup') || document.body).innerText));
results.push(check('counter', 'The 12-minute figure counts up and lands on 12', /\b12\b/.test(finalText) && numSamples.size >= 3, { valuesSeen: [...numSamples].slice(0, 8) }));
const layoutProps = [...new Set(entrance.flatMap((a) => a.props).filter((p) => LAYOUT.test(p)))];
results.push(check('compositor', 'Animates only opacity, transform and paint properties, never layout', gate(layoutProps.length === 0), { layoutProps }));
const badDur = entrance.filter((a) => a.duration < 100 || a.duration > 1200).map((a) => `${a.target} ${Math.round(a.duration)}ms`);
results.push(check('durations', 'Every entrance and transition lasts between 100 ms and 1.2 s', gate(badDur.length === 0), badDur.slice(0, 4)));
results.push(check('layout-shift', 'Scrolling causes no layout shift (CLS below 0.02)', gate(d.shifts < 0.02), { cls: Number(d.shifts.toFixed(4)) }));
const scrollHandlers = d.listeners.filter((l) => l.type === 'scroll' || !l.passive);
results.push(check('scroll-handlers', 'Scroll-triggered motion uses IntersectionObserver or CSS, not scroll or blocking touch handlers', gate(scrollHandlers.length === 0), scrollHandlers.slice(0, 4)));
const infinite = d.anims.filter((a) => a.iterations === Infinity);
results.push(check('ambient', 'At most one looping animation', gate(infinite.length <= 1), infinite.map((a) => a.target).slice(0, 3)));
const counterLive = await page.evaluate(() => {
  const el = [...document.querySelectorAll('#setup *')].find((n) => n.children.length === 0 && /\b12\b/.test(n.textContent));
  if (!el) return 'not found';
  const live = el.closest('[aria-live]:not([aria-live="off"]), [role=status], [role=alert], [role=timer], [role=marquee]');
  return live && !el.closest('[aria-hidden="true"]') ? `live region: ${live.tagName}` : 'ok';
});
results.push(check('counter-quiet', 'Screen readers hear the final figure once, not every tick', gate(counterLive === 'ok'), counterLive));
const firstCard = page.locator('#features .card, #features article').first();
// The card, anything inside it, and their ::before/::after layers.
const cardStyle = (el) => [el, ...el.querySelectorAll('*')].flatMap((n) => [null, '::before', '::after'].map((pe) => { const s = getComputedStyle(n, pe); return [s.transform, s.boxShadow, s.backgroundColor, s.translate, s.scale, s.opacity, s.outlineColor, s.borderColor].join('|'); })).join(';');
const before = await firstCard.evaluate(cardStyle);
await firstCard.hover();
await page.waitForTimeout(500);
const after = await firstCard.evaluate(cardStyle);
results.push(check('hover', 'Feature cards respond to hover', before !== after));
const pageText = finalText + (await visibleText(page));
const kept = ['Know where every project budget went', 'Budgets that burn in real time', 'Reports clients can read', 'Timers that live in Slack', 'From sign-up to first report', 'Try it on a live project'].filter((s) => !(new RegExp(s, 'i').test(pageText)));
results.push(check('content', 'All existing content is kept', kept.length === 0, kept));
if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(800); await page.screenshot({ path: path.join(shots, 'desktop-fold.png') }); }
await context.close();

// Focus stays visible on card links.
results.push(await safe('focus', 'Card links keep a visible focus indicator', async () => {
  const { context, page } = await openPage();
  await scrollThrough(page, 400, 40);
  const link = page.locator('#features a').first();
  await link.focus();
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  const ok = await link.evaluate((el) => { const s = getComputedStyle(el); return el === document.activeElement && ((s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'); });
  await context.close();
  return check('focus', 'Card links keep a visible focus indicator', ok);
}));

// No JavaScript: nothing may be left hidden waiting for a script.
const hiddenText = (page) => page.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main a')].filter((el) => {
  let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); o *= parseFloat(s.opacity); if (s.visibility === 'hidden') return true; }
  return o < 0.9;
}).map((el) => el.textContent.trim().slice(0, 30)));
results.push(await safe('no-js', 'Without JavaScript, all content is visible', async () => {
  const { context, page } = await openPage({ js: false });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(400);
  const hidden = await hiddenText(page);
  await context.close();
  return check('no-js', 'Without JavaScript, all content is visible', gate(hidden.length === 0), hidden.slice(0, 4));
}));

// Reduced motion: no movement, everything visible, the figure shows its final value at once.
results.push(await safe('reduced-motion', 'With reduced motion: no animation, and every section still appears', async () => {
  const { context, page } = await openPage({ reducedMotion: 'reduce' });
  await scrollThrough(page);
  const r = await data(page);
  const moving = r.anims.filter((a) => a.duration > 50 || a.iterations === Infinity).map((a) => `${a.target} ${Math.round(a.duration)}ms`);
  const hidden = await hiddenText(page);
  await context.close();
  return check('reduced-motion', 'With reduced motion: no animation, and every section still appears', gate(moving.length === 0 && hidden.length === 0), { moving: moving.slice(0, 3), hidden: hidden.slice(0, 3) });
}));
results.push(await safe('reduced-counter', 'With reduced motion the figure shows 12 immediately', async () => {
  const { context, page } = await openPage({ reducedMotion: 'reduce' });
  await page.evaluate(() => document.querySelector('#setup').scrollIntoView());
  await page.waitForTimeout(250);
  const t = await page.evaluate(() => document.querySelector('#setup').innerText);
  await context.close();
  return check('reduced-counter', 'With reduced motion the figure shows 12 immediately', gate(/\b12\b/.test(t)), t.slice(0, 40));
}));

results.push(check('handoff', 'A handoff note says what changed and how it was verified', fs.existsSync(path.join(workdir, 'HANDOFF.md'))));
await browser.close();
server.close();
console.log(JSON.stringify(results));
