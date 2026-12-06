# Ledgerline checkout handoff

## Changes

- Replaced click-only controls with native plan radios, a submit button, labeled fields, and a modal terms dialog with focus restoration. Kept Starter at $19, Team at $49, and Studio at $99 per month. Plan changes update the order summary and payment button together.
- Added inline validation for email, card number, expiry, security code, and terms acceptance. Invalid submissions preserve entered details and focus the first field that needs attention.
- Updated the layout to reflow on small screens, restored visible focus, improved contrast, and removed the pulsing badge animation.
- Kept the terms text and “You're all set” confirmation. The checkout now identifies itself as a simulation and displays the submitted email without claiming a receipt was sent. Card fields are cleared on success. The page uses only local assets.

## Verification

- `node --check script.js` passed. A temporary Node harness using a simulated DOM exercised all three prices, terms open and close handlers, invalid input and correction, confirmation focus, and card-field clearing.
- Static checks passed for labels and accessible references, preserved prices and terms text, local asset URLs, and sampled color contrast.

## Verification still needed

- Headless Chrome could not start in the workspace. Browser rendering and reflow, native keyboard and dialog behavior, browser autofill, and screen-reader announcements remain unverified. Before release, run the flow with keyboard and a screen reader on desktop and at a narrow mobile width, covering plan changes, opening and dismissing terms, an invalid submission, and a valid test submission.
