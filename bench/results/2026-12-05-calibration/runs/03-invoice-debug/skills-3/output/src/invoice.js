// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  });
  const digits = formatter.resolvedOptions().maximumFractionDigits;
  const amount = BigInt(minor);
  if (digits === 0) return formatter.format(amount);

  const minorUnitsPerMajor = 10n ** BigInt(digits);
  const absoluteAmount = amount < 0n ? -amount : amount;
  const whole = absoluteAmount / minorUnitsPerMajor;
  const fraction = String(absoluteAmount % minorUnitsPerMajor).padStart(digits, '0');
  const signedWhole = amount < 0n ? (whole === 0n ? -0 : -whole) : whole;
  return formatter.formatToParts(signedWhole)
    .map((part) => part.type === 'fraction' ? fraction : part.value)
    .join('');
}

function multiplyAndRound(amount, multiplier, divisor = 1n) {
  // Use the input's decimal digits so a binary approximation cannot shift a tie.
  const [mantissa, exponent = '0'] = String(multiplier).split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  const scale = Number(exponent) - fraction.length;
  let numerator = amount * BigInt(whole + fraction);
  if (scale < 0) {
    divisor *= 10n ** BigInt(-scale);
  } else {
    numerator *= 10n ** BigInt(scale);
  }
  const half = divisor / 2n;
  return numerator < 0n ? (numerator - half) / divisor : (numerator + half) / divisor;
}

function lineAmount({ quantity, unitAmount }) {
  if (quantity < 0 || unitAmount < 0) {
    throw new RangeError('Line quantity and unit amount must be nonnegative');
  }
  if (quantity === 0) return 0n;
  return multiplyAndRound(BigInt(unitAmount), quantity);
}

function toInvoiceNumber(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value) || BigInt(value) !== amount) {
    throw new RangeError('Invoice amount cannot be represented exactly as a number');
  }
  return value;
}

export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;

  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0n);
  const discount = multiplyAndRound(subtotal, discountPct, 100n);
  const taxableSubtotal = subtotal - discount;
  const tax = multiplyAndRound(taxableSubtotal, taxRatePct, 100n);
  const total = taxableSubtotal + tax;

  return {
    subtotal: toInvoiceNumber(subtotal),
    discount: toInvoiceNumber(discount),
    tax: toInvoiceNumber(tax),
    total: toInvoiceNumber(total),
    dueDate: addDays(issuedAt, termsDays),
    display: {
      subtotal: formatMoney(subtotal, currency),
      discount: formatMoney(discount, currency),
      tax: formatMoney(tax, currency),
      total: formatMoney(total, currency),
    },
  };
}
