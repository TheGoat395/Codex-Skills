# Invoice calculation handoff

- **Rounding and reconciliation.** Fractional line amounts flowed into the subtotal, tax used the full subtotal, and the discount used the subtotal plus tax. The calculator now uses integer minor units and exact decimal ratios to round each line half up, round the discount against the subtotal, and round tax once against the discounted subtotal.
- **Line validation.** Negative quantities and unit amounts flowed into invoice totals. They now throw `RangeError`, and valid zero-quantity lines contribute nothing.
- **Due dates.** Local date arithmetic followed by UTC serialization could shift the displayed date. The calculator now adds calendar days in UTC.
- **Currency display.** The formatter divided every amount by 100 and forced two decimals. It now uses whole yen for JPY and preserves both decimal places for USD, EUR, and GBP.

All seven tests passed on Node 26.3.0 with `npm test`, `TZ=Europe/Paris npm test`, and `TZ=America/New_York npm test`. The original test was preserved. Six regressions cover rounding, validation, discount and tax order, calendar dates, and currency display.
