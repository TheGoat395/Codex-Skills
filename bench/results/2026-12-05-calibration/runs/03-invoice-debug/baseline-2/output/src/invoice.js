// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const amount = BigInt(minor);
  let value = amount.toString();
  if (currency !== 'JPY') {
    const digits = (amount < 0n ? -amount : amount).toString().padStart(3, '0');
    value = `${amount < 0n ? '-' : ''}${digits.slice(0, -2)}.${digits.slice(-2)}`;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(value);
}

function multiplyAndRound(minor, multiplier, divisor = 1n) {
  // Convert the decimal multiplier to a ratio before rounding half units.
  const [mantissa, exponent = '0'] = String(multiplier).split('e');
  const [whole, fraction = ''] = mantissa.split('.');
  const scale = fraction.length - Number(exponent);
  let numerator = minor * BigInt(whole + fraction);
  let denominator = divisor;
  if (scale > 0) {
    denominator *= 10n ** BigInt(scale);
  } else {
    numerator *= 10n ** BigInt(-scale);
  }

  const half = denominator / 2n;
  return (numerator < 0n ? numerator - half : numerator + half) / denominator;
}

function lineAmount({ quantity, unitAmount }) {
  if (quantity < 0 || unitAmount < 0) {
    throw new RangeError('Invoice quantities and unit amounts must be non-negative');
  }
  return quantity === 0 ? 0n : multiplyAndRound(BigInt(unitAmount), quantity);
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
