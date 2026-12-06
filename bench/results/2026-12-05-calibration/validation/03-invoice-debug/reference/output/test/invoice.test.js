import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateInvoice } from '../src/invoice.js';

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
