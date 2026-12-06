# Invoice handoff

## Root causes and fixes

- Fractional line amounts flowed into the subtotal, and binary floating-point multiplication could shift decimal ties below the half-unit boundary. The calculation now rounds each line, the discount, and the invoice-level tax half up using exact integer arithmetic. It skips zero quantities and rejects negative quantities or unit amounts.
- The old calculation taxed the full subtotal and applied the discount to the taxed amount. It now rounds and subtracts the discount before calculating tax once on the remaining subtotal.
- Due dates mixed local calendar arithmetic with UTC output. The calculation now uses UTC throughout, so the date is independent of the server time zone.
- Currency formatting treated every minor unit as a hundredth. It now displays whole yen for JPY and preserves exact cents for USD, EUR, and GBP.

## Verification

The original test reproduced a subtotal of `20499.5` where `20500` was expected. The date regression reproduced March 8 where March 9 was expected under `Asia/Tokyo`. After the fix, all seven tests passed with `npm test`, `TZ=Asia/Tokyo npm test`, and `TZ=America/New_York npm test` on Node 26.3.0. The suite covers rounding ties, validation, discount and tax order, calendar boundaries, and all four currencies.

Returned amounts use JavaScript numbers. Exact numeric results are guaranteed within the safe-integer range. Verification used local test invoices.
