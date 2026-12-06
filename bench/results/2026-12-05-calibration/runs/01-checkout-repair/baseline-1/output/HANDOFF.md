# Ledgerline checkout handoff

## Changes

- Made plan selection, payment, and terms usable from the keyboard. Added visible focus, persistent field labels, and announcements for plan totals and validation errors.
- Made the layout reflow on narrow screens, increased contrast and control sizes, and removed the animated badge.
- Added local validation for email, card number, expiration date, security code, and consent. A valid submission clears the payment inputs, keeps the selected plan in the order summary, and focuses the original success message.
- Identified the checkout as a simulation and supplied a test card number. The original plan prices, summary, and terms are still present. The page uses local assets and sends no payment data.

## Verification

- Ran `node --check script.js` and an offline Node harness against the checkout script with a simulated DOM. It passed all three plan totals, dialog close controls and focus handlers, rejected input and error recovery, and the success state.
- Checked local asset paths, unique IDs, label and description references, and text and control contrast ratios. HTML Tidy reported only warnings for the standard `inputmode` attribute.

## Verification limits

- Headless Chrome could not start in the sandbox, and the run outside the sandbox was rejected at the approval step. Browser rendering and reflow, native keyboard behavior, autofill, and screen-reader announcements remain unverified.
