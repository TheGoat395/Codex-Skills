// Ledgerline invoice calculation. See SPEC.md.

export function formatMoney(minor, currency) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  });
  const { maximumFractionDigits } = formatter.resolvedOptions();
  // A decimal string lets Intl scale large amounts without losing cents.
  return formatter.format(`${BigInt(minor)}e-${maximumFractionDigits}`);
}

function roundProduct(amount, multiplier, divisor = 1n) {
  // Use the decimal value of the input so binary floating-point cannot move a tie.
  const [coefficient, exponent = '0'] = String(multiplier).split('e');
  const [whole, fraction = ''] = coefficient.split('.');
  const scale = fraction.length - Number(exponent);
  let numerator = amount * BigInt(whole + fraction);
  let denominator = divisor;
  if (scale > 0) {
    denominator *= 10n ** BigInt(scale);
  } else {
    numerator *= 10n ** BigInt(-scale);
  }

  const half = denominator / 2n;
  return (numerator < 0n ? numerator - half : numerator + half) / denominator;
}

export function addDays(isoDate, days) {
  const date = new Date(isoDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function calculateInvoice(input) {
  const { currency, issuedAt, termsDays, discountPct = 0, taxRatePct = 0, lines } = input;

  let subtotal = 0n;
  for (const { quantity, unitAmount } of lines) {
    if (quantity < 0 || unitAmount < 0) {
      throw new RangeError('Line quantity and unit amount must be nonnegative');
    }
    if (quantity !== 0) {
      subtotal += roundProduct(BigInt(unitAmount), quantity);
    }
  }

  const discount = roundProduct(subtotal, discountPct, 100n);
  const tax = roundProduct(subtotal - discount, taxRatePct, 100n);
  const total = subtotal - discount + tax;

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
