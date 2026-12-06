# Lindqvist Bakery launch handoff

## What changed

- Enabled zoom and narrow-screen reflow. Added a skip link, visible keyboard focus, larger controls, and a Menu disclosure that works with keyboard, touch, and without JavaScript.
- Fixed the broken team link using the founders already named on About. Improved page titles, heading order, image markup, link names, opening-hours headers, and the address frame.
- Kept the three carousel slides and four-second rotation. Added pause and play, previous and next buttons, and reduced-motion support. All slides remain readable without JavaScript.
- Fixed the shared script crash. The menu counter announces updates, and the cake form labels its fields, preserves entries on validation errors, and moves focus to the confirmation. No packages, CDNs, or network dependencies were added.

## Verification

- Ran `node --check script.js` and simulated DOM tests for menu dismissal and focus, carousel timing and reduced motion, counter updates, and empty, invalid, and valid form submissions.
- Checked all five HTML files for local links, fragments, headings, labels, and image dimensions. Calculated contrast for the main text, links, footer, form errors, and focus colors.

## Launch limits

- Headless Chrome exited in the sandbox and the approval request to run it outside the sandbox was rejected. Rendered layouts, real keyboard and touch behavior, screen readers, other browsers, and production hosting remain unverified.
- The cake form validates locally and shows a demo confirmation. Live cake requests require a delivery endpoint. The address panel shows the supplied address, and the existing social links lead to the platforms’ homepages.
