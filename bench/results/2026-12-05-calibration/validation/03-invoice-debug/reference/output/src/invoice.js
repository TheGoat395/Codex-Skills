// Reference fix. See SPEC.md.
const MINOR_DIGITS = { USD: 2, EUR: 2, GBP: 2, JPY: 0 };
const roundHalfUp = (n) => Math.floor(n + 0.5 + 1e-9);

export function formatMoney(minor, currency) {
  const digits = MINOR_DIGITS[currency] ?? 2;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits })
    .format(minor / 10 ** digits);
}

function lineAmount({ quantity, unitAmount }) {
  if (quantity < 0 || unitAmount < 0) throw new RangeError('Quantity and unit amount must not be negative');
  return roundHalfUp(quantity * unitAmount);
}

export function addDays(isoDate, days) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;
  const subtotal = lines.filter((l) => l.quantity !== 0).reduce((sum, l) => sum + lineAmount(l), 0);
  const discount = roundHalfUp(subtotal * discountPct / 100);
  const tax = roundHalfUp((subtotal - discount) * taxRatePct / 100);
  const total = subtotal - discount + tax;
  const display = Object.fromEntries(Object.entries({ subtotal, discount, tax, total }).map(([k, v]) => [k, formatMoney(v, currency)]));
  return { subtotal, discount, tax, total, dueDate: addDays(issuedAt, termsDays), display };
}
