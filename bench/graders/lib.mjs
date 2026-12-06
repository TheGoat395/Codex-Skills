// Shared helpers for the browser graders: a static server, a browser launcher and probes.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

export function serve(root) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(root, url);
    if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

export function launch() {
  const executablePath = process.env.CHROMIUM_PATH || undefined;
  return chromium.launch({ executablePath });
}

// Opens a page and records console errors, page errors, failed and off-origin requests.
export async function open(browser, url, { width = 1280, height = 900, reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, deviceScaleFactor: 1 });
  context.setDefaultTimeout(8000);
  const page = await context.newPage();
  const log = { consoleErrors: [], pageErrors: [], failed: [], external: [], bytes: 0 };
  const origin = new URL(url).origin;
  page.on('console', (m) => { if (m.type() === 'error') log.consoleErrors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => log.pageErrors.push(String(e.message).slice(0, 200)));
  page.on('requestfailed', (r) => log.failed.push(r.url()));
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:')) log.external.push(u); });
  page.on('response', async (r) => {
    if (r.status() >= 400) log.failed.push(`${r.status()} ${r.url()}`);
    try { const b = await r.body(); log.bytes += b.length; } catch {}
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(400);
  return { context, page, log };
}

export async function axe(page) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
}

export async function overflowX(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

// Running animations that never end, excluding ones the page paused.
export async function infiniteAnimations(page) {
  return page.evaluate(() => document.getAnimations()
    .filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations === Infinity)
    .map((a) => (a.effect.target && (a.effect.target.className || a.effect.target.tagName)) + ''));
}

// Presses Tab up to `max` times and returns what received focus, in order.
export async function tabSequence(page, max = 60) {
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
  await page.mouse.click(1, 1);
  const seen = [];
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      if (!el.dataset.fieldtestId) el.dataset.fieldtestId = Math.random().toString(36).slice(2);
      const name = (el.getAttribute('aria-label') || el.innerText || el.value || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 80);
      return { id: el.dataset.fieldtestId, tag: el.tagName.toLowerCase(), name, role: el.getAttribute('role') };
    });
    if (!info) continue;
    if (seen.length && info.id === seen[0].id) break;
    seen.push(info);
  }
  return seen;
}

// Whether the focused element draws a visible focus indicator.
export async function focusVisible(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return false;
    const s = getComputedStyle(el);
    const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
    const ring = s.boxShadow && s.boxShadow !== 'none';
    return Boolean(outline || ring);
  });
}

export function check(id, name, pass, detail) {
  return { id, name, pass: Boolean(pass), ...(detail !== undefined ? { detail } : {}) };
}

export async function safe(id, name, fn) {
  try { return await fn(); }
  catch (e) { return check(id, name, false, `grader error: ${String(e.message || e).slice(0, 160)}`); }
}
