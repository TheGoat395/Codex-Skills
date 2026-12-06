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

test('rounds each line and applies the rounded discount before rounding tax', () => {
  const invoice = calculateInvoice({
    currency: 'USD',
    issuedAt: '2026-03-02',
    termsDays: 30,
    discountPct: 29,
    taxRatePct: 12.5,
    lines: [
      { quantity: 0.145, unitAmount: 100 },
      { quantity: 0.145, unitAmount: 100 },
      { quantity: 20, unitAmount: 1 },
      { quantity: 0, unitAmount: 10_000 },
    ],
  });
  assert.deepEqual(invoice, {
    subtotal: 50,
    discount: 15,
    tax: 4,
    total: 39,
    dueDate: '2026-04-01',
    display: { subtotal: '$0.50', discount: '$0.15', tax: '$0.04', total: '$0.39' },
  });
});

test('tax rounds once on the invoice, including a half-unit tie', () => {
  const invoice = calculateInvoice({
    currency: 'JPY',
    issuedAt: '2026-03-02',
    termsDays: 0,
    taxRatePct: 5,
    lines: [
      { quantity: 5e-7, unitAmount: 1_000_000 },
      { quantity: 1, unitAmount: 9 },
    ],
  });
  assert.equal(invoice.subtotal, 10);
  assert.equal(invoice.discount, 0);
  assert.equal(invoice.tax, 1);
  assert.deepEqual(invoice.display, { subtotal: '¥10', discount: '¥0', tax: '¥1', total: '¥11' });
});

test('rejects negative quantities and unit amounts, even on a zero-quantity line', () => {
  for (const line of [
    { quantity: -0.5, unitAmount: 100 },
    { quantity: 1, unitAmount: -100 },
    { quantity: 0, unitAmount: -100 },
  ]) {
    assert.throws(() => calculateInvoice({
      currency: 'USD',
      issuedAt: '2026-03-02',
      termsDays: 0,
      lines: [line],
    }), RangeError);
  }
});

test('adds calendar days across leap day and a daylight saving transition', () => {
  assert.equal(addDays('2024-02-28', 2), '2024-03-01');
  assert.equal(addDays('2026-03-07', 2), '2026-03-09');
});

test('formats each supported currency in its own minor units', () => {
  assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
  assert.equal(formatMoney(123_456, 'EUR'), '€1,234.56');
  assert.equal(formatMoney(123_456, 'GBP'), '£1,234.56');
  assert.equal(formatMoney(1_500, 'JPY'), '¥1,500');
  assert.equal(formatMoney(Number.MAX_SAFE_INTEGER - 1, 'USD'), '$90,071,992,547,409.90');
});
