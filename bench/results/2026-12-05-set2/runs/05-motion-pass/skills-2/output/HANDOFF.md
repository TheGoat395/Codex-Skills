# Homepage motion handoff

## Changes

- Homepage sections ease into view once. Feature cards reveal in order with an 80 ms stagger and lift slightly under a mouse pointer.
- The setup figure counts up to 12 once it enters view. Its width stays reserved, and assistive technology has a single, stable “12 minutes” value.
- Reduced motion shows the final content immediately. The HTML also provides the complete page if JavaScript or `IntersectionObserver` is unavailable. The page uses only local CSS and JavaScript.

## Verification

- Ran `node --check` and simulated viewport entries and animation frames. Checked one-time reveals, count progression and completion, reduced-motion interruption, and the missing-observer fallback.
- Compared the HTML with the original and confirmed the copy and link destinations match. Checked the CSS rules for stagger, hover, and keyboard focus and confirmed that asset references are local.

## Unverified

- The sandbox blocked the Chrome launch, and the approval request failed. Rendered timing, hover and focus behavior, mobile layout, screen-reader output, and browser performance were not verified live.
