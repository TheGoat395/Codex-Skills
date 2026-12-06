# Changelog

## Unreleased (December 2026)

- Renamed the project from Codex-Skills to Agent-Skills to reflect that the same skill folders work in Codex, Claude Code, Grok Build, Gemini CLI, Cursor and other compatible agents. GitHub redirects the old URLs.
- Added `bench/`: three tasks (checkout repair, pricing page build, invoice debugging), hidden Playwright, axe-core and Node graders, reference solutions that validate the graders, an isolated runner, and a scorer.
- Added the benchmark site in `site/`, deployed with GitHub Pages.
- Published set 2 (launch audit, motion pass, booking form): 18 runs graded by 69 hidden checks across the three tasks, locked before any run. Set 1 is kept as the calibration run. Seven post-result grader corrections are listed in `bench/results/2026-12-05-set2/CORRECTIONS.md`.
- Retired the July 2026 single-run comparisons, the workflow estimate, the cinematic benchmark and the nine-demo showcase; they remain in git history.
- Moved release maintenance documents to `docs/maintainers/`, and folded the evidence summary into `BENCHMARKS.md`.
- Added Grok Build to the compatibility matrix.

## Unreleased — skill portability and workflow guidance

- Refresh setup guidance for Claude Code, Cursor, and Gemini CLI.
- Resolve evaluation helpers from the loaded skill folder and make the collision-analysis scope explicit.
- Clarify when to use critical thinking and evidence reconciliation across hosts.
- Tie page blueprints to visitor questions and available proof, and confirm framework versions before version-sensitive changes.
- Refresh the README illustration and public guides to reflect the library's portable, professional workflows.
- Bring over public-ready planning, creative, and engineering guidance from the maintained Claude skill library. Preserve the public package's standalone workflows and safeguards.
- Add five public design foundations and the shared component CSS. Verify the provenance and selection of the 80-skill public catalog.

## Unreleased — public quality and portability

- Complete content review of all 80 public skills; repairs span 46 skill folders.
- Add bounded reference lookup with fingerprinted provenance and clarify optional/private-only dependencies.
- Remove duplicate guide preloads, contradictory design routing, edit quotas and overbroad verification wording.
- Correct motion example guidance, capture destination guards and settling metadata; test all executable helper families.
- Publish the [coverage and verification report](docs/public-quality-audit-2026-09-08.md).

- Preserve the September 7 optional-specialist and accessibility updates.
- Scope premium build preparation to missing decisions; preserve detailed guidance behind a conditional reference.
- Honor CODEX_HOME and reject symlinked package sources before installation.
- Harden required metadata parsing and add public-package privacy/portability checks.
- Document current Next.js route inputs and distinguish main from older release snapshots.

## Unreleased — instruction architecture refresh

- Refresh all 80 curated skills with concise descriptions, progressive disclosure and scoped execution.
- Carry forward routing, evidence-loop and native View Transition improvements.
- Preserve synthetic public cases and remove machine-specific provenance paths.
- Accept meaningful short descriptions; keep generated inventories free of compilation caches.
- Stage installer replacements, preserve older backups and restore failed activations.
- Keep prior benchmark results historical; no new model-performance percentage is claimed.

All notable changes to Codex Premium Website Skills are documented here.

## [Unreleased]

- Added a provider-neutral design-guidance evidence loop with decision records, matched baseline/treatment comparisons, holdouts, trigger testing, and production-feedback review.
- Added a native React View Transition reference covering activation, shared elements, Suspense, transition types, reduced motion, and fallback verification.
- Strengthened agent-evaluation guidance to separate skill retrieval from skill application and to preserve recurring corrections as evidence.

## [0.2.0] - 2026-08-30

- Added ten public `agent-quality-core` skills for critical and logical thinking, creativity, evidence-led research, debugging, agent architecture, memory provenance, evaluation, and completion verification.
- Added the `agent-quality-core` collection and expanded the default `public-core` from 70 to 80 skills.
- Sanitized copied skill content to remove personal, machine-specific, and unavailable cross-references before public packaging.
- Updated the catalog, compatibility notes, release checks, evidence summary, and generated inventories for the 80-skill release.

## [0.1.2] - 2026-07-03

- Added `COMPATIBILITY.md` with Codex, Claude Code, Cursor, Gemini CLI, and generic `SKILL.md` support levels.
- Added `CATALOG.md` as a cleaner audience-facing map of collections and high-value skills.
- Added `adapters/` documentation for Claude Code, Cursor project rules, and Gemini CLI context files.
- Added Cursor and Gemini CLI adapter files for project-level use.
- Updated README, evidence, docs, and usage-signal guidance for broader agent ecosystem adoption.

## [0.1.1] - 2026-07-02

- Added `EVIDENCE.md` to summarize proof-of-output, workflow estimates, benchmark readiness, and evidence status.
- Added maintainer workflow, usage-signal, and measured benchmark template documentation.
- Improved install documentation for clone-based and release-archive usage.
- Corrected stale benchmark skill references.
- Refined public attribution language in `design-motion-principles`.
- Added repository hygiene for release artifacts and GitHub language classification.

## [0.1.0] - 2026-07-02

- Initial public release of the curated 70-skill public core.
- Added eight installable collections for design direction, frontend implementation, QA, motion, content, and maintainer safety workflows.
- Added the local installer with dry-run, selected-collection, and replace-with-backup behavior.
- Added the premium website showcase gallery with nine local demo previews.
- Added public quality, security, benchmark, contribution, and community-health documentation.
- Added automated skill validation through GitHub Actions.
