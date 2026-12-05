# Lane design systems

Open [the component preview](index.html) from a checkout to view the existing foundations and component layer. The CSS is framework independent. Install one foundation stylesheet and the shared component stylesheet, then apply the `ds-root` class to the document root.

These are five reusable, measured foundations for client and agency work. Choose by client type first: tech, SaaS, AI and agency work uses Paper, Ink, Gallery or Atmosphere; clients outside that use Linen (or Gallery when exceptional photography should carry the page). Each one is a complete token set with the same token names, so a single component layer (`core/components.css`, prefix `ds-`) works on all of them.

**Three token layers (v2, Dec 4 2026):** each lane's `tokens.css` opens with **Layer 1, foundations** (every raw colour, named once by hue family and CIE L* x 10, so `--neutral-944` is #EFEFEF and `--red-447` is #C2362F; `-a14` is 14% alpha), then **Layer 2, purpose tokens** (`--bg`, `--ink`, `--accent`, `--text-*`, `--radius-*`, `--backdrop` and the rest: the only names components use), and `core/components.css` is **Layer 3**, bound to purpose tokens only. A client's colours go in as new foundations, measured and named the same way; the purpose tokens are repointed at them.

| Lane | Default theme | Built from | Use for | Signature move |
|---|---|---|---|---|
| `paper/` | Light #EFEFEF / ink #232323 | Kargul Studio, Attio, AlignUI, Linear light | B2B SaaS, AI tools, agencies, and professional services with a product or technology angle | Work and product UI in white frames on a grey ground; ink CTAs; the accent marks only |
| `ink/` | Dark #08090A / #F7F8F8 | Linear, Vercel, Raycast, ruben.sh | Developer tools, technical SaaS, premium product launches | Hairline-framed product UI; light CTA on dark; low-chroma accent used rarely |
| `gallery/` | Light #F5F5F7, or the photograph | Apple, Kargul's Ostium and 43.io, @uisabor | Hospitality, real estate, wellness, consumer, anything where the image sells | Full-bleed photography or commissioned illustration with a scrim under any text; generous media radii |
| `linen/` | Light #F6F3EC / forest ink #18261F (dark mirror available) | lassie.ai, heidihealth.com, joyfulhealth.io, table22.com, daydream.dental, owner.com | Client sites outside tech, SaaS and agency work: dental, clinical and veterinary practices, restaurants and hospitality, schools and childcare, trades, local professional services | A light serif headline with one italic phrase, a real photograph with its caption underneath, a plain line with today's hours and phone; ink buttons with soft corners |
| `atmosphere/` | Dark #121318 / ivory #ECECF0 (light mirror available) | Mercury, @uisabor landing pages, Kargul's Folk/Sovlix/Neurox, Naty's Scribblit, MengTo ThreeUI | Fintech, AI tools, premium services, outdoor and property brands, any client with strong landscape imagery | Cinematic landscape (photo, procedural 3D or blur field) behind a centred stack, real product UI floating on it, one CTA colour sampled from the image |

Selected contrast ratios recorded in the original foundation review (October 2026):

| Lane | Contrast |
|---|---|
| paper | ink 13.7:1, ink-2 4.6:1, accent text 7.6:1 |
| ink | ink 18.7:1, ink-2 6.1:1, accent text 7.1:1 |
| gallery | ink 15.5:1, ink-2 4.7:1, link 5.1:1 |
| linen | light: ink 14.2:1, ink-2 5.7:1, accent text 5.7:1, button text 16.8:1; dark: ink 15.6:1, ink-2 8.3:1 |
| atmosphere | dark: ink 15.7:1, ink-2 7.6:1, accent text 7.3:1, white on CTA 5.3:1; light: ink 16.0:1, ink-2 5.7:1 |

## Building a client system (do this every time)
1. **Ground the subject.** Write down the client, the audience, the page's job, and the most characteristic thing in their world: their materials, their customers, their instruments.
2. **Pick a lane.** Choose from the subject and the available assets, not from taste. If the client has no photography, don't pick Gallery.
3. **Copy the lane** into the client project as `design-system/tokens.css`. Copy `core/components.css` beside it and rename the prefix if you want (`ds-` to client initials).
4. **Fill the client slots.** Each lane's tokens.css marks them `CLIENT SLOT`:
   - **Font:** one family chosen for this client. Rotate; don't default to the same family on consecutive clients.
   - **Accent:** derived from the client's brand or photography. Recompute `--accent-strong` to reach at least 4.5:1 on white or on dark. Add the client's colours as foundations (measured L*, family name), then point `--accent*` at them. If a light brand colour (yellow, lime, sky) cannot reach 4.5:1 with white text, the button gets darker or takes ink text; the rule never bends (Kargul, Nov 16 2026). For a client with a strong brand colour and many screens, add Kargul's middle **theme** layer: the one brand colour as a 12-step scale (`--brand-50` to `--brand-950` or Radix-style 1 to 12) between foundations and purpose tokens, so states, tints and charts all come from one ramp.
   - **Ground tint (optional).** Allowed only if it comes from the brand: a slight hue toward the accent. Never cream by default.
5. **Write the client's `DESIGN.md` and `design-system.md`**. `DESIGN.md` follows the Google DESIGN.md spec v0.4: YAML token front matter, then Overview, Colors (with computed contrast), Typography, Layout, Elevation & Depth, Shapes (the radius rule), Motion & Micro-interaction, Voice & Content Strategy, Components (deltas from core), Do's and Don'ts; imagery direction goes in Overview or as extension content after Do's and Don'ts. `design-system.md` holds the decisions: one sentence each, with reason and date, read at the start of every session.
   - Token layers: foundations (raw values named once) → purpose tokens (`--bg`, `--ink`, `--text-*`, `--radius-*`) → components. Pages and components never contain raw colours, sizes or radii;
6. **Decide the one memorable thing** and who produces it: a real product capture, a photo shoot or a commissioned illustration set, animated in Rive, GSAP or After Effects. A system never supplies this by itself. Plan the asset before any page is built.
7. **Verify.** Render the components at 375 and 1440 in both themes and compute contrast.

## Component layer
`core/components.css` (v1.6, Dec 4 2026) binds to purpose tokens only. v1.6 needs lane tokens v2, which name the sizes it used to hard-code: `--text-ui-lg` 16, `--text-ui` 15, `--text-ui-sm` 14, `--text-ui-xs` 13, `--text-ui-2xs` 12 (px), `--radius-popover` 12, `--radius-sm` 8, `--radius-dense` 10, `--radius-tag` 6, `--radius-check` 5, plus `--on-danger`, `--backdrop` (per theme) and `--shadow-knob`. It reads two optional lane tokens, `--font-display` and `--radius-btn`, and falls back to the single-family, pill defaults when a lane does not set them. v1.4 adds a motion layer measured on 15 reference sites: tokens `--dur-hover` 150 ms, `--dur-reveal` 700 ms, `--dur-scene` 1000 ms, `--ease-standard`, `--ease-out-quart`, `--stagger` 60 ms, `--reveal-y` 12px and `--ambient-period` 3600 ms; classes `.ds-hover`, `.ds-reveal`, `.ds-stagger` and `.ds-ambient`. Entrances hide content only when `html.ds-motion` is set (the observer snippet is in a comment in the file), and reduced motion turns every tier off. It adds `.ds-dense` for app density, `.ds-blurfield` and `.ds-footer-wordmark`.

## Using a lane in a project

Layouts come from the content. Use the [website blueprint skill](../skills/website-blueprint-first/SKILL.md) for page structure. The client’s font, accent, imagery, and signature moment shape the brand.

Use `data-theme="light"` or `data-theme="dark"` on the document root to set an appearance explicitly. Load one lane's `tokens.css` before `core/components.css`. The [local preview](index.html) demonstrates these options with semantic HTML and a small script for controls.

## Public preview checks

The published stylesheets preserve the source CSS declarations. Chromium rendered all five foundations in light and dark at 375px and 1440px. The lowest contrast across 780 sampled text pairs was 4.81:1. The preview's keyboard navigation, dialog, form, and disclosure checks passed. Token switching, the 375px layout, and dialog behavior passed smoke checks in Firefox and WebKit.
