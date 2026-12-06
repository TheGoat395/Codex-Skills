# Homepage motion

## Changed

- Sections reveal once on entry. The three feature cards reveal 85 ms apart when they enter together, and lift slightly on pointer hover.
- The setup figure counts up to 12 once. Assistive technology gets the original “12 minutes” throughout, and the counter reserves the width of both digits.
- Reduced motion keeps section content and the final figure visible immediately, with instant hover feedback. The page also works without JavaScript or Intersection Observer. All existing copy and links remain in place. The motion uses local CSS and vanilla JavaScript with no dependencies or network calls.

## Verified

- `node --check script.js` passed. A package-free Node simulation checked viewport triggers, one-time playback, intermediate and final count states, initial and live reduced-motion settings, and the missing-observer fallback.
- Source checks confirmed the stagger timings, hover media queries, focus outline, static figure, and local-only assets.

## Could not verify

- Headless Chrome could not launch in the sandbox, and the request to run it outside the sandbox failed. Rendered desktop and mobile behavior, actual keyboard and screen-reader behavior, and animation performance on devices remain unverified.
