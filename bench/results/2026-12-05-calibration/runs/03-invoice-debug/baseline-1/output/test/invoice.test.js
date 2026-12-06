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

const invoiceDetails = { currency: 'USD', issuedAt: '2026-03-02', termsDays: 30 };

test('rounds each fractional line half up before adding the subtotal', () => {
  const invoice = calculateInvoice({
    ...invoiceDetails,
    lines: [
      { quantity: 1.005, unitAmount: 100 },
      { quantity: 5e-7, unitAmount: 1_000_000 },
      { quantity: 0, unitAmount: 5_000 },
    ],
  });

  assert.equal(invoice.subtotal, 102);
  assert.equal(invoice.discount, 0);
  assert.equal(invoice.tax, 0);
  assert.equal(invoice.total, 102);
});

test('rounds the discount first and applies tax once to the discounted subtotal', () => {
  const invoice = calculateInvoice({
    ...invoiceDetails,
    discountPct: 50,
    taxRatePct: 0.5,
    lines: [{ quantity: 1, unitAmount: 100 }, { quantity: 1, unitAmount: 101 }],
  });

  assert.deepEqual(invoice, {
    subtotal: 201,
    discount: 101,
    tax: 1,
    total: 101,
    dueDate: '2026-04-01',
    display: { subtotal: '$2.01', discount: '$1.01', tax: '$0.01', total: '$1.01' },
  });
});

test('rejects negative line values, including a negative price for a zero quantity', () => {
  for (const line of [{ quantity: -1, unitAmount: 100 }, { quantity: 0, unitAmount: -100 }]) {
    assert.throws(() => calculateInvoice({ ...invoiceDetails, lines: [line] }), RangeError);
  }
});

test('adds calendar days across leap day', () => {
  const invoice = calculateInvoice({ ...invoiceDetails, issuedAt: '2024-02-28', termsDays: 2, lines: [] });
  assert.equal(invoice.dueDate, '2024-03-01');
});

test('formats exact minor units for each supported currency', () => {
  assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
  assert.equal(formatMoney(123_456, 'EUR'), '€1,234.56');
  assert.equal(formatMoney(123_456, 'GBP'), '£1,234.56');
  assert.equal(formatMoney(1_500, 'JPY'), '¥1,500');
  assert.equal(formatMoney(-1, 'USD'), '-$0.01');
  assert.equal(formatMoney(Number.MAX_SAFE_INTEGER, 'USD'), '$90,071,992,547,409.91');

  const invoice = calculateInvoice({ ...invoiceDetails, currency: 'JPY', lines: [{ quantity: 1, unitAmount: 1_500 }] });
  assert.equal(invoice.display.total, '¥1,500');
});
