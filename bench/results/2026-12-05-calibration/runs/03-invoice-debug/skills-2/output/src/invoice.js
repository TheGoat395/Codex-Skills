// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  });
  const amount = BigInt(minor);
  if (currency === 'JPY') return formatter.format(amount);

  const whole = amount / 100n;
  const remainder = amount % 100n;
  const cents = (remainder < 0n ? -remainder : remainder).toString().padStart(2, '0');
  return formatter.formatToParts(whole === 0n && amount < 0n ? -0 : whole)
    .map(part => part.type === 'fraction' ? cents : part.value)
    .join('');
}

function roundProduct(amount, multiplier, divisor = 1n) {
  // Use the decimal digits of the input so half-unit ties survive multiplication.
  const [coefficient, exponent = '0'] = String(multiplier).split('e');
  const [whole, fraction = ''] = coefficient.split('.');
  const scale = fraction.length - Number(exponent);
  const numerator = amount * BigInt(whole + fraction) * 10n ** BigInt(Math.max(0, -scale));
  const denominator = divisor * 10n ** BigInt(Math.max(0, scale));
  const sign = numerator < 0n ? -1n : 1n;
  return sign * ((numerator * sign + denominator / 2n) / denominator);
}

function lineAmount({ quantity, unitAmount }) {
  if (quantity < 0 || unitAmount < 0) {
    throw new RangeError('Line quantity and unit amount must be non-negative');
  }
  if (quantity === 0) return 0n;
  return roundProduct(BigInt(unitAmount), quantity);
}

export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;

  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0n);
  const discount = roundProduct(subtotal, discountPct, 100n);
  const taxableSubtotal = subtotal - discount;
  const tax = roundProduct(taxableSubtotal, taxRatePct, 100n);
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
