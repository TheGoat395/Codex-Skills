// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency });
  if (currency === 'JPY') return formatter.format(minor);

  const amount = BigInt(minor);
  const whole = amount / 100n;
  const remainder = amount % 100n;
  const fraction = (remainder < 0n ? -remainder : remainder).toString().padStart(2, '0');
  // Format the whole amount separately to retain exact cents and the sign of -$0.xx.
  const signedWhole = amount < 0n && whole === 0n ? -0 : whole;
  return formatter.formatToParts(signedWhole)
    .map(part => part.type === 'fraction' ? fraction : part.value)
    .join('');
}

function roundedProduct(amount, factor, divisor = 1n) {
  // Read the decimal input, including scientific notation, before multiplying.
  const [coefficient, exponent = '0'] = String(factor).split('e');
  const [whole, fraction = ''] = coefficient.split('.');
  const scale = fraction.length - Number(exponent);
  const numerator = amount * BigInt(whole + fraction) * 10n ** BigInt(Math.max(0, -scale));
  const denominator = divisor * 10n ** BigInt(Math.max(0, scale));

  const magnitude = numerator < 0n ? -numerator : numerator;
  const rounded = (magnitude + denominator / 2n) / denominator;
  return numerator < 0n ? -rounded : rounded;
}

function lineAmount({ quantity, unitAmount }) {
  if (quantity < 0 || unitAmount < 0) {
    throw new RangeError('Line quantity and unit amount must be nonnegative');
  }
  if (quantity === 0) return 0n;

  return roundedProduct(BigInt(unitAmount), quantity);
}

export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;

  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0n);
  const discount = roundedProduct(subtotal, discountPct, 100n);
  const taxableSubtotal = subtotal - discount;
  const tax = roundedProduct(taxableSubtotal, taxRatePct, 100n);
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
