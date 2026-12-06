# Invoice calculation handoff

## Root causes and fixes

- Line products carried fractional minor units into the subtotal, and negative line inputs were accepted. The invoice now validates each line, skips zero quantities, and rounds each line half up before summing.
- Tax was calculated on the full subtotal, the discount was calculated on the tax-inclusive amount, and both could contain fractional minor units. The invoice now rounds the discount first and rounds tax once on the discounted subtotal. Scaled integer arithmetic keeps decimal inputs from drifting across rounding ties.
- Due dates used local midnight and were then serialized in UTC. The calculation now adds calendar days in UTC throughout.
- The formatter treated every currency as having two decimal places. It now uses the currency’s minor-unit precision and passes an exact decimal value to the formatter.

## Verification

The original test and five regression tests passed on Node 26.3.0 with `npm test`, `TZ=Pacific/Auckland npm test`, and `TZ=America/New_York npm test`. The tests cover rounding ties, discount and tax order, aggregate tax, negative lines, calendar boundaries, and all four currencies. The returned amounts retain the existing JavaScript `Number` type, with its usual safe-integer limit.
