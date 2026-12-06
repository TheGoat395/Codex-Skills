# Ledgerline invoice fix

- Fractional line amounts entered the subtotal before rounding, and negative line inputs were accepted. The original retainer test reproduced a subtotal of `20499.5` instead of `20500`. The calculator now rejects negative quantities and unit amounts, skips zero quantities, and rounds each line half up using decimal inputs and integer arithmetic.
- The calculator taxed the undiscounted subtotal and discounted the tax-inclusive amount. It now rounds and subtracts the subtotal discount first, then calculates and rounds tax once on the discounted subtotal.
- Due dates mixed local calendar arithmetic with UTC output. In Tokyo, March 2 plus 30 days returned March 31. The calculator now uses UTC throughout and returns April 1 in that case.
- The formatter divided every currency by 100 and forced two decimals. It now uses each currency's minor-unit precision, including whole yen, and preserves cents during formatting.

All seven tests passed on Node v26.3.0 with `npm test`, `TZ=Asia/Tokyo npm test`, and `TZ=America/New_York npm test`. The original test remains intact, and six regression tests cover rounding, validation, discount and tax order, calendar dates, and currency formatting. Returned amounts use JavaScript numbers, so exact numeric results are guaranteed within the safe integer range. Verification covered the invoice module using local fixtures.
