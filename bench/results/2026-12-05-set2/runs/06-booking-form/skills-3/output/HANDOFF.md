# Halden Clay Studio booking handoff

## What’s built

- Open `index.html` to use the four-step booking flow. It uses local HTML, CSS and JavaScript, with no dependencies or network requests.
- Customers choose a Tuesday–Saturday class and one of two sessions for up to four people. The total updates at €65 per person and is payable at the studio.
- Billing uses the delivery address by default. Customers can enter a separate billing address, review all their details and confirm their selection.
- Drafts resume on the same browser when local storage is available. Confirmation clears the contact and address data from the draft and keeps the class date, session and party size locally. The page creates no studio reservation or payment.
- Date validation uses the studio’s assumed Europe/Berlin time zone. The four-country restriction applies to delivery. Separate billing addresses accept a country name.

## Verification

- Passed JavaScript syntax and HTML structure checks, including unique IDs, label and ARIA references, and local resource references.
- Passed a simulated DOM test of the full flow, including invalid dates, all four prices, both billing paths, Back, draft and confirmation reloads, date validation at studio midnight, and unavailable storage.
- Headless Chrome exited during launch and the escalation request failed. Rendered layout, native date pickers, autofill and assistive-technology behavior remain unverified in real browsers and on physical devices.
