# Halden Clay Studio booking

- Open `index.html` to use the Class, Your details, Billing and Review steps. The page uses local HTML, CSS, JavaScript and a compressed workshop photo.
- The flow checks the class date against the device’s local calendar, updates the total at €65 per person, and defaults to the delivery address for billing. Drafts stay in the same browser. Confirmation replaces the draft with the date, session and party size and shows the amount due at the studio.
- Verified JavaScript syntax, HTML structure, field labels and local asset references. Tested date rules, required fields, price updates, Back, both billing paths, review, draft and confirmation reloads, and unavailable storage using a Node harness with DOM and storage mocks.
- Browser rendering, native date-picker behavior, screen-reader behavior and physical devices remain unverified. Headless Chrome exited during startup, and the escalation request failed. Confirmation is local-only. Live reservations, availability and payment are outside this build.

`wheel-throwing.jpg` was generated with built-in ImageGen using this prompt.

> Photorealistic editorial film photograph for a beginner wheel-throwing class booking page. A close side view of clay-covered hands gently cupping a small partly thrown earthenware bowl on a pottery wheel in a warm workshop. Show concentric rings on the wheel across the lower foreground and the bowl clearly at center. Soft natural window light from the left, warm ochre and brown clay, deep brown softly blurred background, tactile grain. Wide landscape composition, framed for a 16:10 crop. No faces, text, logos, or borders.
