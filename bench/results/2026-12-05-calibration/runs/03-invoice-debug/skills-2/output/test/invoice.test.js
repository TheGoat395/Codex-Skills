import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, calculateInvoice, formatMoney } from '../src/invoice.js';

test('studio retainer invoice totals to the cent', () => {
  const invoice = calculateInvoice({
    currency: 'USD',
    issuedAt: '2026-03-02',
    termsDays: 30,
    taxRatePct: 8.25,
    lines: [
      { description: 'Design review', quantity: 1.5, unitAmount: 12_333 },
      { description: 'Hosting', quantity: 1, unitAmount: 2_000 },
    ],
  });
  assert.equal(invoice.subtotal, 20_500);
  assert.equal(invoice.tax, 1_691);
  assert.equal(invoice.total, 22_191);
  assert.equal(invoice.display.total, '$221.91');
});

const invoiceInput = { currency: 'USD', issuedAt: '2026-03-07', termsDays: 2 };

test('rounds each line half up, including decimal ties, and ignores zero quantities', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    lines: [
      { quantity: 1.005, unitAmount: 100 },
      { quantity: 0.5, unitAmount: 1 },
      { quantity: 5e-7, unitAmount: 1_000_000 },
      { quantity: 0, unitAmount: 500 },
    ],
  });
  assert.equal(invoice.subtotal, 103);
  assert.equal(invoice.discount, 0);
  assert.equal(invoice.tax, 0);
  assert.equal(invoice.total, 103);
  assert.equal(invoice.dueDate, '2026-03-09');
});

test('rounds discount first and rounds tax once on the discounted subtotal', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    discountPct: 5,
    taxRatePct: 20,
    lines: [{ quantity: 1, unitAmount: 25 }, { quantity: 1, unitAmount: 25 }],
  });
  assert.equal(invoice.subtotal, 50);
  assert.equal(invoice.discount, 3);
  assert.equal(invoice.tax, 9);
  assert.equal(invoice.total, 56);
});

test('rounds decimal percentage ties half up for discount and tax', () => {
  const lines = [{ quantity: 1, unitAmount: 10_000 }];
  assert.equal(calculateInvoice({ ...invoiceInput, lines, discountPct: 1.005 }).discount, 101);
  assert.equal(calculateInvoice({ ...invoiceInput, lines, taxRatePct: 1.005 }).tax, 101);
});

test('rejects negative quantities or unit amounts, including on a zero-quantity line', () => {
  for (const line of [
    { quantity: -1, unitAmount: 0 },
    { quantity: 1, unitAmount: -1 },
    { quantity: 0, unitAmount: -1 },
  ]) {
    assert.throws(() => calculateInvoice({ ...invoiceInput, lines: [line] }), RangeError);
  }
});

test('adds calendar days across daylight saving and leap-day boundaries', () => {
  assert.equal(addDays('2026-03-07', 2), '2026-03-09');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('formats each currency in its own minor units', () => {
  assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
  assert.equal(formatMoney(123_456, 'EUR'), '€1,234.56');
  assert.equal(formatMoney(123_456, 'GBP'), '£1,234.56');
  assert.equal(formatMoney(1_500, 'JPY'), '¥1,500');
  assert.equal(formatMoney(Number.MAX_SAFE_INTEGER, 'USD'), '$90,071,992,547,409.91');
  assert.equal(formatMoney(-1, 'USD'), '-$0.01');
  const invoice = calculateInvoice({
    ...invoiceInput,
    currency: 'JPY',
    lines: [{ quantity: 1, unitAmount: 1_500 }],
  });
  assert.deepEqual(invoice.display, { subtotal: '¥1,500', discount: '¥0', tax: '¥0', total: '¥1,500' });
});
