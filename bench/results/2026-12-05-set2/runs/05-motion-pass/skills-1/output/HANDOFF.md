# Homepage motion handoff

## What changed

- Section content fades in and rises once as it enters the viewport. The three feature cards reveal in order with 90 ms offsets and lift slightly on mouse hover. Keyboard focus highlights the card and keeps its link visible.
- The setup figure counts from 0 to 12 once. Its accessible text stays at “12 minutes,” and the final value is present in the HTML for visitors with JavaScript disabled.
- Reduced-motion visitors see content immediately and get a static card highlight. The implementation uses vanilla CSS and JavaScript, one intersection observer, and a frame loop that runs only during the count. It adds no dependencies or network requests.

## Verification

- Ran the JavaScript syntax check and tested the observer and counter logic in Node with simulated viewport entries and animation frames. The checks covered progression to 12, one-time triggers, reduced motion at load and mid-count, and missing observer support.
- Compared the HTML against the original and checked that the page copy, links, and local assets were preserved. Checked the CSS stagger and motion preference rules in source.
- The environment blocked headless Chrome, and the approval request failed. Rendered desktop and mobile behavior, actual assistive technology output, and browser performance remain unverified.
