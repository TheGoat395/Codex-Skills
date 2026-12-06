import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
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

const invoiceInput = {
  currency: 'USD',
  issuedAt: '2026-03-02',
  termsDays: 30,
};

test('rounds each line before summing and ignores zero quantities', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    lines: [
      { quantity: 1.005, unitAmount: 100 },
      { quantity: 0.5, unitAmount: 1 },
      { quantity: 5e-7, unitAmount: 1_000_000 },
      { quantity: 0, unitAmount: 9_999 },
    ],
  });
  assert.equal(invoice.subtotal, 103);
  assert.equal(invoice.discount, 0);
  assert.equal(invoice.tax, 0);
  assert.equal(invoice.total, 103);
});

test('rejects negative quantities and unit amounts, including on zero-quantity lines', () => {
  for (const line of [
    { quantity: -1, unitAmount: 100 },
    { quantity: 1, unitAmount: -100 },
    { quantity: 0, unitAmount: -100 },
  ]) {
    assert.throws(() => calculateInvoice({ ...invoiceInput, lines: [line] }), RangeError);
  }
});

test('rounds the discount first and taxes the discounted subtotal once', () => {
  const invoice = calculateInvoice({
    ...invoiceInput,
    discountPct: 50,
    taxRatePct: 1.005,
    lines: [
      { quantity: 1, unitAmount: 101 },
      { quantity: 1, unitAmount: 100 },
    ],
  });
  assert.equal(invoice.subtotal, 201);
  assert.equal(invoice.discount, 101);
  assert.equal(invoice.tax, 1);
  assert.equal(invoice.total, 101);
  assert.deepEqual(invoice.display, {
    subtotal: '$2.01',
    discount: '$1.01',
    tax: '$0.01',
    total: '$1.01',
  });

  const tie = calculateInvoice({
    ...invoiceInput,
    discountPct: 1,
    taxRatePct: 1.005,
    lines: [{ quantity: 1, unitAmount: 10_101 }],
  });
  assert.equal(tie.discount, 101);
  assert.equal(tie.tax, 101);

  const aggregateTax = calculateInvoice({
    ...invoiceInput,
    taxRatePct: 10,
    lines: [{ quantity: 1, unitAmount: 3 }, { quantity: 1, unitAmount: 2 }],
  });
  assert.equal(aggregateTax.tax, 1);
});

test('formats every supported currency in its own minor units', () => {
  assert.equal(formatMoney(123_456, 'USD'), '$1,234.56');
  assert.equal(formatMoney(123_456, 'EUR'), '€1,234.56');
  assert.equal(formatMoney(123_456, 'GBP'), '£1,234.56');
  assert.equal(formatMoney(1_500, 'JPY'), '¥1,500');
  assert.equal(formatMoney(Number.MAX_SAFE_INTEGER, 'USD'), '$90,071,992,547,409.91');
  assert.equal(formatMoney(-1, 'USD'), '-$0.01');
  const invoice = calculateInvoice({
    ...invoiceInput,
    currency: 'JPY',
    lines: [{ quantity: 1.5, unitAmount: 1_000 }],
  });
  assert.equal(invoice.display.total, '¥1,500');
});

test('rejects an invoice amount that would silently lose a minor unit as a number', () => {
  assert.throws(() => calculateInvoice({
    ...invoiceInput,
    lines: [
      { quantity: 1, unitAmount: Number.MAX_SAFE_INTEGER },
      { quantity: 1, unitAmount: 2 },
    ],
  }), RangeError);
});

test('adds calendar days across March and leap day in different time zones', () => {
  const moduleUrl = new URL('../src/invoice.js', import.meta.url).href;
  const script = `
    import { calculateInvoice, addDays } from ${JSON.stringify(moduleUrl)};
    console.log(calculateInvoice({
      currency: 'USD', issuedAt: '2026-03-02', termsDays: 30, lines: []
    }).dueDate);
    console.log(addDays('2024-02-28', 1));
  `;
  for (const TZ of ['UTC', 'America/New_York', 'Pacific/Auckland']) {
    const dates = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
      env: { ...process.env, TZ },
      encoding: 'utf8',
    });
    assert.equal(dates.trim(), '2026-04-01\n2024-02-29', TZ);
  }
});
