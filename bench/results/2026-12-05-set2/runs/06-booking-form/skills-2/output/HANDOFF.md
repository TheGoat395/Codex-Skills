# Halden Clay Studio booking

Open `index.html` to preview. Serve it alongside `styles.css` and `script.js` on a static host. The page uses local assets and vanilla JavaScript.

- Built the four-step flow with Tuesday–Saturday date validation, both sessions, and a running total at €65 per person, payable at the studio.
- Added contact and delivery details, billing that defaults to the delivery address, a full review, and an on-page confirmation with the date and session. Date checks use the visitor’s local calendar. Both addresses offer the same four countries.
- Drafts resume in the same browser when browser storage is available. Confirmation clears the contact and address draft and keeps the selected date and session for the current tab. The studio still takes reservations by email.

## Verification

- Passed `node --check script.js`, HTML structure and label checks, and a source audit for external assets and requests.
- Passed simulated DOM checks for validation, all four prices, both billing paths, Back, draft recovery, review, and confirmation. Also exercised expired drafts and unavailable storage.
- Browser launches were blocked in this environment, and the request to run Chrome outside the sandbox failed. Rendered layout, native date controls, keyboard and screen-reader behavior, and physical devices remain unverified.
