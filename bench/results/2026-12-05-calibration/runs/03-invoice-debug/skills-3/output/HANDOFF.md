# Invoice fixes

## Root causes and changes

- Line amounts carried fractional cents into the subtotal, and negative inputs passed validation. Lines now round half up individually, zero quantities are skipped, and negative quantities or unit amounts throw a `RangeError`.
- Tax was calculated on the full subtotal, and the discount was calculated on the taxed amount. The calculation now rounds the discount first, then rounds tax once on the discounted subtotal. It uses exact integer arithmetic internally and throws a `RangeError` if an amount cannot be returned exactly as a JavaScript number.
- Due dates mixed local calendar arithmetic with UTC output. Adding days in UTC now gives the same calendar date regardless of the server's time zone.
- Currency formatting divided every amount by 100 and forced two decimal places. It now uses the currency's minor-unit scale and preserves every digit, including whole yen and cents on large amounts.

## Verification

The original test reproduced a subtotal of 20,499.5 minor units where the spec required 20,500. The date regression reproduced March 31 where April 1 was due in `Pacific/Auckland`.

`npm test` and `TZ=Pacific/Auckland npm test` both passed all seven tests on Node v26.3.0. The original test assertions remain intact. Added tests cover decimal rounding ties, discount and tax order, negative inputs, currency formatting, numeric precision, and March and leap-day dates in UTC, New York, and Auckland. Verification used local invoice fixtures.
