# Homepage motion

## Changes

- Section content reveals once as it enters view. The three feature cards use 80 ms stagger steps and lift slightly when hovered with a mouse or trackpad.
- The setup figure counts up to 12 over 850 ms. Assistive technology receives the steady text “12 minutes,” and the visible figure shows 12 with reduced motion or JavaScript disabled.
- The page uses its existing local CSS and JavaScript files and keeps its original copy and links.

## Verification

- Checked JavaScript syntax and simulated viewport entry, one-time reveals, keyboard focus, count progression, reduced motion, and a missing Intersection Observer in Node.
- Compared the HTML before and after to confirm the original visible text, links, and resource URLs match.
- Headless Chrome exited in the sandbox, and the request to run it outside the sandbox failed. Visual timing, hover rendering, and screen-reader output remain unverified in a browser.
