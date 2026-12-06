# Halden Clay Studio booking

- Built a responsive four-step flow in `index.html`, `styles.css`, and `script.js` using local assets and vanilla JavaScript. It checks class dates, updates the total at €65 per person, reuses the delivery address by default, and shows all booking details before confirmation.
- The date cutoff uses the customer’s local calendar date. The draft, including contact and address details, stays in this browser until confirmation or until browser storage is cleared. Confirmation repeats the date and session and clears the draft. The success state is local to the tab. The studio receives no reservation or payment.
- Verified JavaScript syntax and HTML structure, label references, and local resource references. Ran the booking logic in a Node DOM simulation covering date rules, pricing, validation, Back, both billing paths, draft and confirmation recovery, and blocked storage.
- Live browser verification remains open. Headless Chrome exited in the sandbox, and the approval system rejected the request to retry outside it. Responsive rendering, native date controls, keyboard interaction, and screen reader behavior remain unverified on real browsers and devices.
