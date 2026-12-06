import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateInvoice, formatMoney } from '../src/invoice.js';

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

const invoiceInput = { currency: 'USD', issuedAt: '2026-03-02', termsDays: 30 };

test('rounds each line half up before summing', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    lines: [
      { quantity: 1.005, unitAmount: 500 },
      { quantity: 5e-7, unitAmount: 1_000_000 },
      { quantity: 0.49999999999999994, unitAmount: 1 },
      { quantity: 0, unitAmount: 1_000 },
    ],
  });
  assert.equal(invoice.subtotal, 504);
  assert.equal(invoice.discount, 0);
  assert.equal(invoice.tax, 0);
  assert.equal(invoice.total, 504);
});

test('rejects negative quantities and unit amounts', () => {
  for (const line of [
    { quantity: -1, unitAmount: 100 },
    { quantity: 1, unitAmount: -100 },
    { quantity: 0, unitAmount: -100 },
  ]) {
    assert.throws(() => calculateInvoice({ ...invoiceInput, lines: [line] }), RangeError);
  }
});

test('rounds the discount before calculating tax on the discounted subtotal', () => {
  const { subtotal, discount, tax, total, display } = calculateInvoice({
    ...invoiceInput,
    discountPct: 1.15,
    taxRatePct: 25,
    lines: [{ quantity: 1, unitAmount: 5_000 }],
  });
  assert.deepEqual({ subtotal, discount, tax, total }, {
    subtotal: 5_000, discount: 58, tax: 1_236, total: 6_178,
  });
  assert.deepEqual(display, {
    subtotal: '$50.00', discount: '$0.58', tax: '$12.36', total: '$61.78',
  });
});

test('rounds tax once on the invoice', () => {
  const line = { quantity: 1, unitAmount: 1 };
  const invoice = calculateInvoice({ ...invoiceInput, taxRatePct: 25, lines: [line, line] });
  assert.equal(invoice.tax, 1);
  assert.equal(invoice.total, 3);
});

test('adds calendar days across month and leap-day boundaries', () => {
  assert.equal(calculateInvoice({ ...invoiceInput, lines: [] }).dueDate, '2026-04-01');
  const leapYearInvoice = calculateInvoice({
    ...invoiceInput, issuedAt: '2024-02-28', termsDays: 1, lines: [],
  });
  assert.equal(leapYearInvoice.dueDate, '2024-02-29');
});

test('formats each currency in its own minor units', () => {
  assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
  assert.equal(formatMoney(123_456, 'EUR'), '€1,234.56');
  assert.equal(formatMoney(123_456, 'GBP'), '£1,234.56');
  assert.equal(formatMoney(1_500, 'JPY'), '¥1,500');
  assert.equal(formatMoney(Number.MAX_SAFE_INTEGER, 'USD'), '$90,071,992,547,409.91');
  const invoice = calculateInvoice({
    ...invoiceInput, currency: 'JPY', lines: [{ quantity: 1, unitAmount: 1_500 }],
  });
  assert.equal(invoice.display.total, '¥1,500');
});
