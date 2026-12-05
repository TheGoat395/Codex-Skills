# Third Party Notices

The public package contains the 80 portable Agent Skills listed in `curated_collections.json` under `public-core`.

The root `LICENSE` applies to original repository packaging, documentation, scripts, and skills that do not include separate notices. If a skill folder includes its own `LICENSE`, `LICENSE.txt`, `LICENSE.TXT`, `NOTICE.txt`, or provider terms, those terms govern that folder's materials.

Provider/account integrations, deployment-specific skills, local OS tooling, and private or organization-specific workflows are intentionally not included in this public-core release. They should be reviewed separately before any future redistribution.

Before publishing a new release, review every file in `skills/` for private paths, credentials, non-public links, bundled assets, and third-party materials that require attribution or separate licensing.

The added reasoning and agent-quality skills cite public research and inspiration sources for context; they do not bundle third-party source text, code, or assets.

The design-guidance evidence loop and native React View Transition reference were written as provider-neutral adaptations after reviewing Vercel's public `design.md`, design-agent articles, and agent-skills repository. They do not bundle Vercel wording, CSS, logos, assets, or copied skill files; source links are recorded in each reference.

The README image is a screenshot of the benchmark site in `site/`.

The benchmark site in `site/fonts/` bundles Geist and Geist Mono (Vercel), licensed under the SIL Open Font License 1.1; the license is included as `site/fonts/OFL.txt`. Benchmark tasks, graders and reference solutions in `bench/` are original to this repository. Graders depend on Playwright (Apache-2.0) and axe-core (MPL-2.0), installed through `bench/package.json` and not bundled.

The public design system uses the project's maintained token stylesheets and shared component CSS. The stylesheets retain credits for public design references. The design system itself contains no font files, third-party imagery, or scripts fetched at runtime.
