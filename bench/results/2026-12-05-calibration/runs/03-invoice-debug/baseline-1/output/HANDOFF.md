# Invoice calculation handoff

- Fractional line amounts flowed into the subtotal, and discounts and tax were left unrounded. Tax was calculated on the full subtotal, then the discount was taken from the taxed amount. The calculation now rounds each line, the subtotal discount, and the invoice tax half up using integer arithmetic. It calculates tax once on the discounted subtotal.
- Negative line values could reduce invoice totals. The calculation now throws a `RangeError` for a negative quantity or unit amount and skips valid zero-quantity lines.
- Due dates used the server’s local midnight before converting to UTC, which could shift the date. Date addition now uses UTC throughout.
- The formatter treated yen as hundredths and used floating-point division for other currencies. It now formats whole yen and preserves the exact cents for USD, EUR, and GBP.

All six tests passed on Node 26.3.0 with `npm test`, `TZ=America/New_York npm test`, and `TZ=Pacific/Auckland npm test`. The original regression test remains intact. Added coverage checks decimal ties, discount and tax order, invalid line values, month and leap-day rollovers, and currency display.
