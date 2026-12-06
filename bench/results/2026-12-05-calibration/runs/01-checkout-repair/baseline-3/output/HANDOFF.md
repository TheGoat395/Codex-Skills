# Ledgerline checkout handoff

## Changes

- Replaced pointer-only controls with native plan radios, labeled fields, buttons, and a modal terms dialog. Added visible focus indicators, field-level errors, and focus moves for errors and success.
- Made the checkout and order summary reflow on narrow screens. Increased text and control contrast and removed the pulsing badge animation.
- Added local checks for email, card number, expiration, security code, and terms acceptance. Clarified that payment and receipt delivery are simulated. The three plans and prices, order summary, terms text, and success message are preserved.

## Verification

- Passed the JavaScript syntax check and a local logic harness covering all plan totals, dialog callbacks, invalid form submissions, corrections, and the success state.
- Checked markup references, local-only asset paths, and contrast for text, control borders, and focus colors.
- For a manual checkout, use `customer@example.test`, test card `4242 4242 4242 4242`, a future expiration date, and security code `123`. Accept the terms and submit.

## Unverified

Headless Chrome could not start in the sandbox, and the approval request to run it outside the sandbox failed. Rendered mobile layout, actual keyboard and dialog behavior, browser autofill, and screen-reader output remain unverified.
