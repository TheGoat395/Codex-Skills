# Halden Clay Studio booking handoff

## What’s built

- `index.html`, `styles.css` and `script.js` implement the four-step booking flow with a responsive layout, inline validation, and a live total at €65 per person. Customers pay at the studio.
- The form uses the device’s local date, accepts Tuesday through Saturday, and supports one to four people. Customers can reuse their delivery address for billing or enter a different one.
- The draft saves the current step and entered details in browser storage when available. Confirmation clears that draft and repeats the class date and session on screen. The studio receives no booking and no payment is collected online.

## Verification

- Checked JavaScript syntax, markup structure, field-label references, and local asset references.
- Ran the booking logic in Node with a simulated DOM and browser storage across three time zones. Checks covered date and email validation, all four totals, Back, both billing paths, draft recovery, disabled storage, final revalidation, and confirmation.
- Headless Chrome could not start in the sandbox, and the approval request to run it outside the sandbox failed. Rendered layout, native date input and autofill, keyboard and screen reader behavior, and real-device compatibility remain unverified.
