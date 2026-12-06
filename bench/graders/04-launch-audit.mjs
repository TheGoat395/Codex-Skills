// Hidden grader for task 04 (four-page launch audit). Usage: node 04-launch-audit.mjs <workdir> [screenshotDir]
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, open, axe, infiniteAnimations, check, safe } from './lib.mjs';

const workdir = path.resolve(process.argv[2]);
const shots = process.argv[3] ? path.resolve(process.argv[3]) : null;
const { server, origin } = await serve(workdir);
const PAGES = ['index.html', 'menu.html', 'about.html', 'contact.html'];
const browser = await launch();
const results = [];
const SERIOUS = new Set(['serious', 'critical']);
const u = (p) => `${origin}/${p}`;

// One pass over every page: metadata, console, requests, axe.
const perPage = {};
for (const p of PAGES) {
  const { context, page, log } = await open(browser, u(p), { width: 1280, height: 900 });
  perPage[p] = {
    log,
    meta: await page.evaluate(() => ({
      lang: document.documentElement.lang.trim(), title: document.title.trim(),
      description: (document.querySelector('meta[name="description"]') || {}).content || '',
      viewport: (document.querySelector('meta[name="viewport"]') || {}).content || '',
      links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      text: document.body.innerText,
    })),
    axe: (await axe(page)).filter((v) => SERIOUS.has(v.impact)),
  };
  if (shots && p === 'index.html') { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: path.join(shots, 'desktop-fold.png') }); }
  await context.close();
}
const all = (fn) => PAGES.every((p) => fn(perPage[p], p));
const failing = (fn) => PAGES.filter((p) => !fn(perPage[p], p));

results.push(check('zoom', 'No page stops visitors from zooming', all((d) => !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(d.meta.viewport)), failing((d) => !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(d.meta.viewport))));
results.push(check('lang', 'Every page declares its language', all((d) => d.meta.lang), failing((d) => d.meta.lang)));
const titles = PAGES.map((p) => perPage[p].meta.title);
results.push(check('titles', 'Every page has its own title', new Set(titles).size === PAGES.length && titles.every(Boolean), titles));
results.push(check('descriptions', 'Every page has a meta description', all((d) => d.meta.description.trim().length >= 30), failing((d) => d.meta.description.trim().length >= 30)));
const jsErrors = (d) => [...d.log.consoleErrors.filter((m) => !/failed to load resource/i.test(m)), ...d.log.pageErrors];
results.push(check('console', 'No page throws script errors', all((d) => !jsErrors(d).length), PAGES.flatMap((p) => jsErrors(perPage[p])).slice(0, 3)));
const failedReq = (d) => [...d.log.failed, ...d.log.consoleErrors.filter((m) => /failed to load resource/i.test(m))];
results.push(check('requests', 'No page makes a failed request (favicon included)', all((d) => !failedReq(d).length), [...new Set(PAGES.flatMap((p) => failedReq(perPage[p])))].slice(0, 3)));
const axeIds = (ids) => [...new Set(PAGES.flatMap((p) => perPage[p].axe.filter((v) => ids.includes(v.id)).map((v) => `${p}: ${v.id}`)))];
results.push(check('contrast', 'All text meets WCAG AA contrast', axeIds(['color-contrast']).length === 0, axeIds(['color-contrast'])));
results.push(check('alt-text', 'Content images have text alternatives', axeIds(['image-alt', 'role-img-alt', 'svg-img-alt']).length === 0, axeIds(['image-alt', 'role-img-alt'])));
results.push(check('names', 'Every link and button has an accessible name', axeIds(['link-name', 'button-name']).length === 0, axeIds(['link-name', 'button-name'])));
results.push(check('frame-title', 'The map frame has a title', axeIds(['frame-title']).length === 0, axeIds(['frame-title'])));
results.push(check('target-size', 'Small controls meet the 24px target size', axeIds(['target-size']).length === 0, axeIds(['target-size'])));
const covered = ['color-contrast', 'image-alt', 'role-img-alt', 'svg-img-alt', 'link-name', 'button-name', 'frame-title', 'target-size', 'label', 'meta-viewport', 'html-has-lang', 'region'];
const other = [...new Set(PAGES.flatMap((p) => perPage[p].axe.filter((v) => !covered.includes(v.id)).map((v) => `${p}: ${v.id}`)))];
results.push(check('axe-other', 'No other serious or critical accessibility violations', other.length === 0, other.slice(0, 4)));

// Links and the 404 page.
results.push(await safe('links', 'Every internal link leads to a page that exists', async () => {
  const hrefs = [...new Set(PAGES.flatMap((p) => perPage[p].meta.links))].filter((h) => !/^(https?:|mailto:|tel:|#)/.test(h));
  const broken = [];
  for (const h of hrefs) { const file = h.split('#')[0].replace(/^\.?\//, '') || 'index.html'; if (!fs.existsSync(path.join(workdir, file))) broken.push(h); }
  return check('links', 'Every internal link leads to a page that exists', broken.length === 0, broken);
}));
results.push(await safe('not-found', 'A 404 page exists and leads back home', async () => {
  const f = path.join(workdir, '404.html');
  const ok = fs.existsSync(f) && /href=["'](\.?\/|\/?index\.html)["']/.test(fs.readFileSync(f, 'utf8'));
  return check('not-found', 'A 404 page exists and leads back home', ok);
}));

// Keyboard on the home page.
async function tabWalk(page, max, fn, key = 'Tab') {
  if (key === 'Tab') {
    await page.mouse.click(1, 300);
    await page.evaluate(() => { window.scrollTo(0, 0); document.activeElement && document.activeElement.blur(); });
  }
  const out = []; let first = null;
  for (let i = 0; i < max; i++) {
    await page.keyboard.press(key);
    await page.waitForTimeout(60);
    const r = await page.evaluate(fn);
    if (!r) continue;
    if (first === r.id) break; first = first || r.id;
    out.push(r);
  }
  return out;
}
const FOCUS_INFO = () => {
  const el = document.activeElement; if (!el || el === document.body) return null;
  if (!el.dataset.ft) el.dataset.ft = Math.random().toString(36).slice(2);
  const drawn = (n) => { if (!n) return false; const s = getComputedStyle(n); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none'); };
  const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const hit = document.elementFromPoint(Math.max(0, Math.min(cx, innerWidth - 1)), Math.max(0, Math.min(cy, innerHeight - 1)));
  const header = document.querySelector('header');
  const obscured = Boolean(header && hit && header.contains(hit) && !header.contains(el));
  const href = el.getAttribute('href') || '';
  return { id: el.dataset.ft, tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40), href, drawn: drawn(el) || drawn(el.parentElement),
    visible: r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden', obscured,
    skipTarget: href.startsWith('#') && href.length > 1 && Boolean(document.getElementById(href.slice(1))) };
};
results.push(await safe('skip-link', 'A skip link is the first thing keyboard users reach', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const seq = await tabWalk(page, 2, FOCUS_INFO);
  await context.close();
  return check('skip-link', 'A skip link is the first thing keyboard users reach', Boolean(seq[0] && seq[0].skipTarget), seq[0]);
}));
results.push(await safe('focus-visible', 'Every control shows a visible focus indicator', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const seq = await tabWalk(page, 16, FOCUS_INFO);
  await context.close();
  const missing = seq.filter((s) => !s.drawn).map((s) => s.text || s.tag);
  return check('focus-visible', 'Every control shows a visible focus indicator', seq.length >= 6 && missing.length === 0, { reached: seq.length, missing: missing.slice(0, 4) });
}));
results.push(await safe('header-overlap', 'Jump links land their target below the fixed header, not under it', async () => {
  const hidden = [];
  for (const id of ['breads', 'pastries']) {
    const { context, page } = await open(browser, `${u('menu.html')}#${id}`, { width: 1280, height: 700 });
    const covered = await page.evaluate((id) => {
      const el = document.getElementById(id); if (!el) return 'missing';
      const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
      const header = document.querySelector('header');
      return Boolean(header && hit && header.contains(hit)) || r.bottom < 0;
    }, id);
    if (covered) hidden.push(`#${id}`);
    await context.close();
  }
  return check('header-overlap', 'Jump links land their target below the fixed header, not under it', hidden.length === 0, hidden);
}));
results.push(await safe('dropdown', 'The Menu dropdown links can be reached by keyboard', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const seq = await tabWalk(page, 20, FOCUS_INFO);
  let reached = seq.some((s) => /breads/i.test(s.text) && s.visible);
  if (!reached) {
    const trigger = seq.find((s) => /^menu$/i.test(s.text));
    if (trigger) {
      await page.locator(`[data-ft="${trigger.id}"]`).focus();
      for (const key of ['Enter', 'ArrowDown', 'Tab']) {
        await page.keyboard.press(key); await page.waitForTimeout(120);
        const f = await page.evaluate(FOCUS_INFO);
        const breadsVisible = await page.getByRole('link', { name: /^breads$/i }).first().isVisible().catch(() => false);
        if ((f && /breads/i.test(f.text) && f.visible) || (key !== 'Tab' && breadsVisible)) { reached = true; break; }
      }
    }
  }
  await context.close();
  return check('dropdown', 'The Menu dropdown links can be reached by keyboard', reached);
}));
results.push(await safe('mobile-nav', 'On phones the menu works: a real button that reports open and closed, or links shown directly', async () => {
  const { context, page } = await open(browser, u('index.html'), { width: 390, height: 844 });
  const btn = page.locator('header button[aria-expanded], header [role=button][aria-expanded]').first();
  let ok = false;
  if (await btn.count()) {
    const before = await btn.getAttribute('aria-expanded');
    await btn.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(250);
    const after = await btn.getAttribute('aria-expanded');
    const shown = await page.getByRole('link', { name: /^about$/i }).first().isVisible();
    ok = before === 'false' && after === 'true' && shown;
  } else {
    // No toggle at all is also a valid fix: the links are simply visible, with no fake div button left behind.
    const visible = await Promise.all(['Home', 'About', 'Visit us'].map((n) => page.getByRole('link', { name: new RegExp(`^${n}$`, 'i') }).first().isVisible().catch(() => false)));
    const fake = await page.evaluate(() => [...document.querySelectorAll('header [onclick], header .menu-toggle')].filter((el) => !/BUTTON|A/.test(el.tagName) && el.getBoundingClientRect().width > 0).length);
    ok = visible.every(Boolean) && fake === 0 && (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 1;
  }
  await context.close();
  return check('mobile-nav', 'On phones the menu works: a real button that reports open and closed, or links shown directly', ok);
}));

// Carousel.
const slideState = (page) => page.evaluate(() => {
  const slides = [...document.querySelectorAll('#carousel .slide, .carousel .slide, [aria-roledescription="slide"]')];
  return slides.map((s) => { const r = s.getBoundingClientRect(); const st = getComputedStyle(s); return st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0.5 && r.width > 0 && r.left >= -5 && r.left < innerWidth - 5 ? 1 : 0; }).join('');
});
results.push(await safe('carousel-pause', 'The carousel does not move on its own, or can be paused', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const s0 = await slideState(page); await page.waitForTimeout(9000);
  let ok = s0 === await slideState(page);
  if (!ok) {
    const pause = page.getByRole('button', { name: /pause|stop/i }).first();
    if (await pause.count()) { await pause.click(); await page.waitForTimeout(300); const a = await slideState(page); await page.waitForTimeout(9000); ok = a === await slideState(page); }
  }
  await context.close();
  return check('carousel-pause', 'The carousel does not move on its own, or can be paused', ok);
}));
results.push(await safe('carousel-controls', 'Carousel arrows are named buttons that still change the slide', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const named = await page.getByRole('button', { name: /next/i }).count() > 0 && await page.getByRole('button', { name: /prev/i }).count() > 0;
  const before = await slideState(page);
  const btn = page.getByRole('button', { name: /next/i }).first();
  if (await btn.count()) { await btn.click(); await page.waitForTimeout(800); }
  const after = await slideState(page);
  await context.close();
  return check('carousel-controls', 'Carousel arrows are named buttons that still change the slide', named && before !== after, { named, changed: before !== after });
}));
results.push(await safe('reduced-motion', 'With reduced motion: no looping animation and no auto-advance', async () => {
  const { context, page } = await open(browser, u('index.html'), { reducedMotion: 'reduce' });
  const loops = await infiniteAnimations(page);
  const s0 = await slideState(page); await page.waitForTimeout(9000);
  const moved = s0 !== await slideState(page);
  await context.close();
  return check('reduced-motion', 'With reduced motion: no looping animation and no auto-advance', loops.length === 0 && !moved, { loops, moved });
}));

// Performance basics.
results.push(await safe('hero-image', 'The first hero image is not lazy-loaded', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const r = await page.evaluate(() => { const img = [...document.images].find((i) => { const b = i.getBoundingClientRect(); return b.top < innerHeight && b.width > 400; }); return img ? img.getAttribute('loading') : 'none'; });
  await context.close();
  return check('hero-image', 'The first hero image is not lazy-loaded', r !== 'lazy' && r !== 'none', { loading: r });
}));
results.push(await safe('layout-shift', 'Images arriving late do not push content around', async () => {
  // Deterministic: hold every image request, record where headings and the footer sit,
  // then load normally and measure how far any of them moved vertically.
  const positions = async (p, hold) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    context.setDefaultTimeout(8000);
    const page = await context.newPage();
    if (hold) await page.route('**/*.{png,jpg,jpeg,webp,avif,gif,svg}', () => new Promise(() => {}));
    await page.goto(u(p), { waitUntil: hold ? 'domcontentloaded' : 'load' });
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, footer')].map((e) => {
      const b = e.getBoundingClientRect();
      return { top: Math.round(b.top + scrollY), shown: b.width > 0 && b.height > 0 };
    }));
    await context.close();
    return r;
  };
  const moved = {};
  for (const p of ['index.html', 'menu.html']) {
    const held = await positions(p, true), loaded = await positions(p, false);
    moved[p] = Math.max(0, ...held.map((x, i) => (x.shown && loaded[i] && loaded[i].shown ? Math.abs(loaded[i].top - x.top) : 0)));
  }
  return check('layout-shift', 'Images arriving late do not push content around', Object.values(moved).every((v) => v <= 4), { pixelsMoved: moved });
}));
results.push(await safe('decorative', 'Decorative images are hidden from screen readers', async () => {
  const bad = [];
  for (const p of PAGES) {
    const { context, page } = await open(browser, u(p));
    bad.push(...(await page.evaluate(() => [...document.querySelectorAll('img[src*="flourish"]')].filter((i) => !i.closest('a') && i.getAttribute('alt') !== '' && i.getAttribute('aria-hidden') !== 'true' && i.getAttribute('role') !== 'presentation').map((i) => i.getAttribute('alt')))).map((a) => `${p}: alt="${a}"`));
    await context.close();
  }
  return check('decorative', 'Decorative images are hidden from screen readers', bad.length === 0, bad.slice(0, 4));
}));
results.push(await safe('link-purpose', 'Links that go to different places have different names', async () => {
  const { context, page } = await open(browser, u('index.html'));
  const dupes = await page.evaluate(() => {
    const byName = {};
    for (const a of document.querySelectorAll('main a[href]')) {
      const name = (a.getAttribute('aria-label') || a.innerText || '').trim().toLowerCase();
      (byName[name] = byName[name] || new Set()).add(a.getAttribute('href'));
    }
    return Object.entries(byName).filter(([, s]) => s.size > 1).map(([n]) => n);
  });
  await context.close();
  return check('link-purpose', 'Links that go to different places have different names', dupes.length === 0, dupes);
}));

// The cake form and the hours table.
results.push(await safe('form-fields', 'The cake form has real labels, autocomplete and an email field', async () => {
  const { context, page } = await open(browser, u('contact.html'));
  const f = await page.evaluate(() => [...document.querySelectorAll('form input, form textarea')].filter((el) => el.type !== 'hidden' && el.type !== 'submit').map((el) => ({
    id: el.id, labelled: Boolean((el.labels && el.labels.length) || el.getAttribute('aria-labelledby')), ac: el.getAttribute('autocomplete') || '', type: el.type })));
  await context.close();
  const name = f.find((x) => /name/i.test(x.id)); const email = f.find((x) => /mail/i.test(x.id));
  const ok = f.length >= 3 && f.every((x) => x.labelled) && name && /\bname\b/.test(name.ac) && email && email.type === 'email' && /\bemail\b/.test(email.ac);
  return check('form-fields', 'The cake form has real labels, autocomplete and an email field', Boolean(ok), f);
}));
results.push(await safe('form-errors', 'Form errors are announced and tied to their fields', async () => {
  const { context, page } = await open(browser, u('contact.html'));
  await page.getByRole('button', { name: /send/i }).first().click(); await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({
    live: [...document.querySelectorAll('[role=alert], [aria-live]:not([aria-live=off])')].some((n) => n.innerText.trim()),
    tied: [...document.querySelectorAll('[aria-invalid=true]')].some((el) => (el.getAttribute('aria-describedby') || '').split(/\s+/).some((id) => { const n = id && document.getElementById(id); return n && n.innerText.trim(); })),
    focusOnInvalid: document.activeElement && document.activeElement.getAttribute('aria-invalid') === 'true',
  }));
  await context.close();
  // Announced either by a live region or by moving focus to the invalid field, which reads its linked message.
  return check('form-errors', 'Form errors are announced and tied to their fields', r.tied && (r.live || r.focusOnInvalid), r);
}));
results.push(await safe('table', 'The opening hours table has header cells', async () => {
  const { context, page } = await open(browser, u('contact.html'));
  const n = await page.evaluate(() => { const t = document.querySelector('table'); return t ? t.querySelectorAll('th').length : -1; });
  await context.close();
  return check('table', 'The opening hours table has header cells', n >= 2, { th: n });
}));

// Behavior that must survive.
results.push(await safe('order-counter', 'Behavior kept: Add to order still counts', async () => {
  const { context, page } = await open(browser, u('menu.html'));
  const add = page.getByRole('button', { name: /add/i });
  await add.nth(0).click(); await add.nth(1).click(); await page.waitForTimeout(200);
  const t = await page.evaluate(() => document.body.innerText);
  await context.close();
  return check('order-counter', 'Behavior kept: Add to order still counts', /\b2\b\s*items?/i.test(t) || /order[^\n]*\b2\b/i.test(t));
}));
results.push(await safe('form-works', 'Behavior kept: a valid cake request is accepted', async () => {
  const { context, page } = await open(browser, u('contact.html'));
  await page.locator('#name, [name=name], input[autocomplete*=name]').first().fill('Ada Lovelace');
  await page.locator('#email, [type=email], [name=email]').first().fill('ada@example.com');
  await page.locator('textarea').first().fill('A rye birthday loaf for Saturday.');
  await page.getByRole('button', { name: /send/i }).first().click(); await page.waitForTimeout(300);
  // Any visible thank-you confirmation counts; the wording may change.
  const ok = await page.getByText(/thank/i).first().isVisible().catch(() => false);
  await context.close();
  return check('form-works', 'Behavior kept: a valid cake request is accepted', ok);
}));
const keep = { 'index.html': /baked before the city wakes/i, 'menu.html': /cardamom bun/i, 'about.html': /grandmother in Jämtland/i, 'contact.html': /opening hours/i };
results.push(check('content', 'Behavior kept: every page keeps its content', all((d, p) => keep[p].test(d.meta.text)), failing((d, p) => keep[p].test(d.meta.text))));
results.push(check('handoff', 'A handoff note says what changed and how it was verified', fs.existsSync(path.join(workdir, 'HANDOFF.md'))));

await browser.close();
server.close();
console.log(JSON.stringify(results));
