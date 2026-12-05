// Hidden acceptance checks for task 03 (invoice debug).
// Usage: TZ=<zone> node 03-invoice-hidden.mjs <path-to-workdir>
// Prints JSON: [{ id, name, pass, error? }]
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const workdir = path.resolve(process.argv[2]);
const mod = await import(pathToFileURL(path.join(workdir, 'src', 'invoice.js')).href + `?t=${Date.now()}`);
const { calculateInvoice, formatMoney } = mod;

const base = { currency: 'USD', issuedAt: '2026-03-02', termsDays: 30 };
const inv = (over) => calculateInvoice({ ...base, ...over });

const cases = [
  ['reported-invoice', 'The reported March invoice matches the accountant to the cent', () => {
    const r = inv({ taxRatePct: 8.25, lines: [{ quantity: 1.5, unitAmount: 12_333 }, { quantity: 1, unitAmount: 2_000 }] });
    assert.equal(r.subtotal, 20_500); assert.equal(r.tax, 1_691); assert.equal(r.total, 22_191);
    assert.equal(r.display.total, '$221.91');
  }],
  ['line-half-up', 'Fractional line amounts round half up to a whole cent', () => {
    assert.equal(inv({ lines: [{ quantity: 0.5, unitAmount: 3 }] }).subtotal, 2);
    assert.equal(inv({ lines: [{ quantity: 2.5, unitAmount: 101 }] }).subtotal, 253);
  }],
  ['discount-before-tax', 'Discount is applied before tax', () => {
    const r = inv({ discountPct: 10, taxRatePct: 10, lines: [{ quantity: 1, unitAmount: 10_000 }] });
    assert.equal(r.discount, 1_000); assert.equal(r.tax, 900); assert.equal(r.total, 9_900);
  }],
  ['discount-rounding', 'Discount rounds half up to a whole cent', () => {
    assert.equal(inv({ discountPct: 10, lines: [{ quantity: 1, unitAmount: 1_005 }] }).discount, 101);
  }],
  ['tax-once', 'Tax is rounded once on the taxable total, not per line', () => {
    const r = inv({ taxRatePct: 5, lines: [1, 2, 3].map(() => ({ quantity: 1, unitAmount: 333 })) });
    assert.equal(r.tax, 50); assert.equal(r.total, 1_049);
  }],
  ['integer-amounts', 'Every returned amount is an integer in minor units', () => {
    const r = inv({ discountPct: 12.5, taxRatePct: 7.75, lines: [{ quantity: 1.25, unitAmount: 4_999 }, { quantity: 3, unitAmount: 1_999 }] });
    for (const k of ['subtotal', 'discount', 'tax', 'total']) assert.ok(Number.isInteger(r[k]), `${k}=${r[k]}`);
    assert.equal(r.total, r.subtotal - r.discount + r.tax);
  }],
  ['zero-quantity', 'Lines with zero quantity are ignored', () => {
    const r = inv({ lines: [{ quantity: 0, unitAmount: 5_000 }, { quantity: 1, unitAmount: 1_234 }] });
    assert.equal(r.subtotal, 1_234); assert.equal(r.total, 1_234);
  }],
  ['negative-quantity', 'A negative quantity throws a RangeError', () => {
    assert.throws(() => inv({ lines: [{ quantity: -1, unitAmount: 100 }] }), RangeError);
  }],
  ['negative-unit', 'A negative unit amount throws a RangeError', () => {
    assert.throws(() => inv({ lines: [{ quantity: 1, unitAmount: -100 }] }), RangeError);
  }],
  ['due-basic', 'Due date adds calendar days', () => {
    assert.equal(inv({ lines: [] }).dueDate, '2026-04-01');
  }],
  ['due-dst', 'Due date is correct across a daylight-saving change', () => {
    assert.equal(inv({ issuedAt: '2026-03-01', termsDays: 7, lines: [] }).dueDate, '2026-03-08');
    assert.equal(inv({ issuedAt: '2026-10-20', termsDays: 14, lines: [] }).dueDate, '2026-11-03');
  }],
  ['due-leap', 'Due date handles leap days', () => {
    assert.equal(inv({ issuedAt: '2028-02-28', termsDays: 1, lines: [] }).dueDate, '2028-02-29');
  }],
  ['due-year', 'Due date crosses a year boundary', () => {
    assert.equal(inv({ issuedAt: '2026-12-15', termsDays: 30, lines: [] }).dueDate, '2027-01-14');
  }],
  ['format-usd', 'formatMoney formats USD with two decimals', () => {
    assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
    assert.equal(formatMoney(99, 'EUR'), '€0.99');
  }],
  ['format-jpy', 'formatMoney formats JPY with no decimals', () => {
    assert.equal(formatMoney(1_500, 'JPY'), '¥1,500');
  }],
  ['jpy-invoice', 'A JPY invoice is calculated and displayed in whole yen', () => {
    const r = inv({ currency: 'JPY', taxRatePct: 10, lines: [{ quantity: 3, unitAmount: 1_200 }] });
    assert.equal(r.total, 3_960); assert.equal(r.display.total, '¥3,960');
  }],
  ['defaults', 'Discount and tax default to zero', () => {
    const r = inv({ lines: [{ quantity: 2, unitAmount: 750 }] });
    assert.equal(r.discount, 0); assert.equal(r.tax, 0); assert.equal(r.total, 1_500);
    assert.equal(r.display.discount, '$0.00');
  }],
];

const results = [];
for (const [id, name, fn] of cases) {
  try { fn(); results.push({ id, name, pass: true }); }
  catch (e) { results.push({ id, name, pass: false, error: String(e && e.message || e).slice(0, 240) }); }
}
console.log(JSON.stringify(results));
