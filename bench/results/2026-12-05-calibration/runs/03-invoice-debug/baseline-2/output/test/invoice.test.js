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

const invoiceInput = {
  currency: 'USD',
  issuedAt: '2026-03-02',
  termsDays: 30,
};

test('rounds each line half up before summing and skips zero quantities', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    lines: [
      { quantity: 1.005, unitAmount: 100 },
      { quantity: 5e-7, unitAmount: 1_000_000 },
      { quantity: 0, unitAmount: 500 },
    ],
  });
  assert.equal(invoice.subtotal, 102);
  assert.equal(invoice.discount, 0);
  assert.equal(invoice.tax, 0);
  assert.equal(invoice.total, 102);
  assert.equal(invoice.dueDate, '2026-04-01');
});

test('rejects negative quantities and unit amounts, even on zero-quantity lines', () => {
  for (const line of [
    { quantity: -1, unitAmount: 100 },
    { quantity: 1, unitAmount: -100 },
    { quantity: 0, unitAmount: -100 },
  ]) {
    assert.throws(() => calculateInvoice({ ...invoiceInput, lines: [line] }), RangeError);
  }
});

test('rounds the discount before applying tax to the discounted subtotal', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    discountPct: 50,
    taxRatePct: 5,
    lines: [{ quantity: 1, unitAmount: 101 }],
  });
  assert.equal(invoice.discount, 51);
  assert.equal(invoice.tax, 3);
  assert.equal(invoice.total, 53);
});

test('rounds tax once on the invoice and handles decimal percentage ties', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    taxRatePct: 1.005,
    lines: [
      { quantity: 1, unitAmount: 5_000 },
      { quantity: 1, unitAmount: 5_000 },
    ],
  });
  assert.equal(invoice.tax, 101);
  assert.equal(invoice.total, 10_101);
});

test('adds calendar days across leap day and daylight saving transitions', () => {
  assert.equal(addDays('2024-02-28', 2), '2024-03-01');
  assert.equal(addDays('2026-10-31', 2), '2026-11-02');
});

test('formats minor units at the currency precision', () => {
  assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
  assert.equal(formatMoney(123_456, 'EUR'), '€1,234.56');
  assert.equal(formatMoney(123_456, 'GBP'), '£1,234.56');
  assert.equal(formatMoney(Number.MAX_SAFE_INTEGER, 'USD'), '$90,071,992,547,409.91');

  const invoice = calculateInvoice({
    ...invoiceInput,
    currency: 'JPY',
    discountPct: 10,
    taxRatePct: 10,
    lines: [{ quantity: 1, unitAmount: 1_500 }],
  });
  assert.deepEqual(invoice.display, {
    subtotal: '¥1,500',
    discount: '¥150',
    tax: '¥135',
    total: '¥1,485',
  });
});
