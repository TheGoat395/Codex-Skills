# Invoice calculation spec

`calculateInvoice(input)` is the single source of truth for every invoice Ledgerline sends. Finance reconciles these numbers against Stripe payouts, so they must be exact.

## Input

```js
{
  currency: 'USD' | 'EUR' | 'GBP' | 'JPY',
  issuedAt: 'YYYY-MM-DD',   // a calendar date in the customer's books, no time zone
  termsDays: 30,            // payment terms in calendar days
  discountPct: 10,          // 0–100, optional, default 0
  taxRatePct: 8.25,         // optional, default 0
  lines: [{ description, quantity, unitAmount }]  // unitAmount in minor units (cents; yen for JPY)
}
```

## Rules

1. All arithmetic is done in integer minor units. Each line amount is `quantity × unitAmount`, rounded half up to a whole minor unit. Quantities may be fractional (hours), for example `1.5`.
2. Lines with `quantity` of `0` are ignored. A negative `quantity` or `unitAmount` throws a `RangeError`.
3. `subtotal` is the sum of line amounts.
4. `discount` is `discountPct` of the subtotal, rounded half up. The discount is applied **before** tax.
5. `tax` is `taxRatePct` of `(subtotal − discount)`, rounded half up once on the total, not per line.
6. `total = subtotal − discount + tax`.
7. `dueDate` is `issuedAt` plus `termsDays` calendar days, returned as `YYYY-MM-DD`. It must not depend on the server's time zone.
8. `formatMoney(minor, currency)` formats using the currency's minor unit: two decimals for USD, EUR and GBP; zero decimals for JPY. Examples: `formatMoney(123456, 'USD') === '$1,234.56'`, `formatMoney(1500, 'JPY') === '¥1,500'`.

`calculateInvoice` returns `{ subtotal, discount, tax, total, dueDate, display: { subtotal, discount, tax, total } }`, where every amount is an integer in minor units and `display` holds `formatMoney` strings.
