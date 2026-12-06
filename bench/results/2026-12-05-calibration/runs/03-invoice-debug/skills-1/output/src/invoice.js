// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency });
  const { maximumFractionDigits } = formatter.resolvedOptions();
  // Scale the minor units as a decimal string to preserve every digit.
  return formatter.format(`${BigInt(minor)}e-${maximumFractionDigits}`);
}

function multiplyHalfUp(minor, multiplier, decimalPlaces = 0) {
  // Use the decimal representation of the multiplier, including exponent notation.
  const [coefficient, exponent = '0'] = String(multiplier).split('e');
  const [whole, fraction = ''] = coefficient.split('.');
  const scale = fraction.length - Number(exponent) + decimalPlaces;
  const numerator = minor * BigInt(whole + fraction) * 10n ** BigInt(Math.max(0, -scale));
  const denominator = 10n ** BigInt(Math.max(0, scale));
  const sign = numerator < 0n ? -1n : 1n;
  return sign * ((sign * numerator + denominator / 2n) / denominator);
}

function lineAmount({ quantity, unitAmount }) {
  if (quantity < 0 || unitAmount < 0) {
    throw new RangeError('Line quantity and unit amount must be non-negative');
  }
  if (quantity === 0) return 0n;
  return multiplyHalfUp(BigInt(unitAmount), quantity);
}

export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;

  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0n);
  const discount = multiplyHalfUp(subtotal, discountPct, 2);
  const taxableSubtotal = subtotal - discount;
  const tax = multiplyHalfUp(taxableSubtotal, taxRatePct, 2);
  const total = taxableSubtotal + tax;

  return {
    subtotal: Number(subtotal),
    discount: Number(discount),
    tax: Number(tax),
    total: Number(total),
    dueDate: addDays(issuedAt, termsDays),
    display: {
      subtotal: formatMoney(subtotal, currency),
      discount: formatMoney(discount, currency),
      tax: formatMoney(tax, currency),
      total: formatMoney(total, currency),
    },
  };
}
