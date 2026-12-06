// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const value = minor / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function lineAmount(line) {
  return line.quantity * line.unitAmount;
}

export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;

  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0);
  const tax = subtotal * (taxRatePct / 100);
  const discount = (subtotal + tax) * (discountPct / 100);
  const total = subtotal - discount + tax;

  return {
    subtotal,
    discount,
    tax,
    total,
    dueDate: addDays(issuedAt, termsDays),
    display: {
      subtotal: formatMoney(subtotal, currency),
      discount: formatMoney(discount, currency),
      tax: formatMoney(tax, currency),
      total: formatMoney(total, currency),
    },
  };
}
