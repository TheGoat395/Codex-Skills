# Homepage motion

- The hero moves gently on entry. The feature heading, cards, setup content, and trial section reveal once as they enter the viewport. The cards are staggered by 90 ms and lift with a soft shadow on hover.
- The setup figure counts from 0 to 12 once. Assistive technology gets the fixed phrase “12 minutes.” The page uses its existing local CSS and JavaScript, with no dependencies or external requests.
- Content is visible with JavaScript disabled, without IntersectionObserver, and with reduced motion enabled. Keyboard focus brings a waiting card into view immediately.

## Verification

- Passed `node --check script.js` and simulated observer and animation-frame checks for the one-time reveals, count-up, and reduced-motion behavior. Static checks covered navigation targets, asset references, and the CSS for stagger, hover, and keyboard focus.
- Headless Chrome stopped at launch in the sandbox, and the approval request for an unrestricted run was rejected. Visual timing, pointer and keyboard behavior, and screen-reader output remain unverified in a browser.
