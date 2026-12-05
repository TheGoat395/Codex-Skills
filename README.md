# Codex-Skills

[![Validate Skills](https://github.com/TheGoat395/Codex-Skills/actions/workflows/validate.yml/badge.svg)](https://github.com/TheGoat395/Codex-Skills/actions/workflows/validate.yml)
[![Latest Release](https://img.shields.io/github/v/release/TheGoat395/Codex-Skills?label=release)](https://github.com/TheGoat395/Codex-Skills/releases/latest)

An open-source library of 80 individually tailored Agent Skills for agency, SaaS, and frontend work. Use the same skill folders in Codex, Claude Code, Gemini CLI, and other compatible agents.

Each skill is crafted around a professional specialty. The library captures the decisions experienced practitioners make in design, frontend engineering, accessibility, and quality assurance, with concrete procedures, references, and checks you can use on a real project.

![Portable Agent Skills crafted for professional workflows, shown as a modular SKILL.md package](assets/codex_skills_modular_capabilities_visualized.png)

## Works With

The library uses the open Agent Skills format. Choose an install path for your agent.

| Tool | Support Level | Path |
|---|---|---|
| Codex | Native supported | `scripts/install_skills.py` |
| Claude Code | Native-compatible `SKILL.md` folders | `adapters/claude-code/` |
| Cursor | Native-compatible `SKILL.md` folders; optional rules summary | `adapters/cursor/` |
| Gemini CLI | Native-compatible `SKILL.md` folders; optional context summary | `adapters/gemini-cli/` |

Installation paths, tool requirements, and runtime behavior vary by host. See [COMPATIBILITY.md](COMPATIBILITY.md).

## Quick Start

Clone the repository and preview a focused collection:

```bash
git clone https://github.com/TheGoat395/Codex-Skills.git
cd Codex-Skills
python3 scripts/install_skills.py --collection taste-and-build-gates --dry-run
```

Rerun without `--dry-run` for the default Codex destination. For another agent, add `--dest` with its skill directory from [the setup guides](adapters/README.md). Once your agent discovers the skills, give it a task with a real outcome:

```text
Review our SaaS landing page for launch. Check the mobile layout, keyboard access, and primary call to action. Prioritize the changes that would make the page more usable, and show how you would verify them.
```

For the newest reviewed skill changes, use the current `main` branch. Published release archives are versioned snapshots and may predate later fixes. To use a specific published snapshot, download it from [GitHub Releases](https://github.com/TheGoat395/Codex-Skills/releases/latest), extract it, then run the same install commands from the extracted folder.

## Design System

Use five interchangeable foundations and a shared component layer for agency, SaaS, and frontend work. Open `design-system/index.html` from a checkout to try the themes, fields, buttons, and dialog. See the [design system guide](design-system/README.md).

## Premium Website Showcase

Explore nine local previews, including SaaS landing pages, creative studio sites, and portfolios:

```text
examples/premium-website-showcase/gallery/index.html
```

Inspect the source and try the pages locally. See the [demo index](DEMOS.md), [evidence summary](EVIDENCE.md), and [preview instructions](INSTALL.md#preview-the-showcase-demos).

## Measured Benchmarks

Two paired baseline-vs-skill-assisted runs are checked in with fixed prompts, saved source, explicit limitations, and scoring against `BENCHMARKS.md`.

| Run | Baseline | Skill-assisted | Change | Evidence |
|---|---:|---:|---:|---|
| [Atlas](examples/benchmarks/measured-premium-website-template/runs/2026-07-10-atlas/) | 19/30 | 23/30 | +4 | Source and structural checks |
| [Signal / Matter](examples/benchmarks/measured-premium-website-template/runs/2026-07-10-signal-matter/) | 23/30 | 28/30 | +5 | Desktop/mobile screenshots and automated Chromium QA |

The Signal / Matter run used the same prompt, model, and three-file constraint in isolated directories. Both conditions were capable; the assisted workflow produced stronger visual differentiation, implementation detail, accessible state language, and first-viewport behavior. These are repository rubric scores, not an OpenAI evaluation, endorsement, or universal causal claim.

## Share Your Work

Used these skills on a real project? [Open a Showcase issue](https://github.com/TheGoat395/Codex-Skills/issues/new?template=showcase.yml) with the skills used, what changed, and any screenshots, links, or workflow notes that would help others evaluate the library.

For stronger evidence, submit a measured benchmark using `examples/benchmarks/measured-premium-website-template/`.

## Repository Contents

- `skills/` contains individual Agent Skills with their supporting files.
- `COMPATIBILITY.md` documents discovery, setup, and portability for supported Agent Skills hosts.
- `CATALOG.md` gives a cleaner audience-facing map of collections and high-value skills.
- `adapters/` contains native setup guidance and optional Cursor/Gemini summary adapters.
- `curated_collections.json` defines the default 80-skill public core and smaller installable subcollections.
- `scripts/install_skills.py` installs `public-core` by default or selected collections with `--collection`.
- `THIRD_PARTY_NOTICES.md` records license and notice expectations for the public core.
- `EVIDENCE.md`, `BENCHMARKS.md`, `SKILL_QUALITY_STANDARD.md`, and `SECURITY.md` define how this repo should be evaluated and maintained.
- `manifest.json` and `SKILL_INVENTORY.md` are generated inventory files and should be regenerated before a public release.
- `examples/premium-website-showcase/` contains the local proof-of-output gallery and demo preview files.
- `DEMOS.md` documents the confirmed demo set and local preview paths.
- `INSTALL.md` gives a compact install and demo-preview flow.
- `MAINTAINERS.md`, `docs/maintainer-workflow.md`, and `docs/usage-signals.md` document release checks, evidence levels, and public usage signals.

## Installation and Recovery

Inspect the installer, then list the available collections:

```bash
python3 scripts/install_skills.py --list-collections
```

The installer skips existing skills by default. Preview any replacement before using `--replace`. It stages the incoming skill and saves the existing folder to a timestamped backup. See [install and preview](INSTALL.md) and [recovery details](SECURITY.md#replacement-recovery).

## Public Core Collections

- `public-core`: the full 80-skill public release.
- `taste-and-build-gates`: design direction, build gates, anti-generic review, browser inspection, handoff.
- `visual-direction`: references, art direction, typography, color, layout, imagery.
- `frontend-implementation`: React, Next.js, Tailwind, primitives, states, forms, accessibility.
- `qa-production-core`: accessibility, performance, responsive, cross-browser, visual regression, SEO.
- `motion-core`: motion language, React motion, easing, jank prevention, reduced motion, GSAP performance.
- `content-conversion-core`: copy, IA, CTA language, conversion polish, proof.
- `maintainer-safety-core`: checkpoint, undo/revert, install-safety review.
- `agent-quality-core`: critical and logical thinking, creativity, research, evidence reconciliation, debugging, agent architecture, memory provenance, evaluation, and completion verification.

See `CATALOG.md` for the audience-facing catalog and `CURATED_COLLECTIONS.md` for the full map.

## The Craft Behind Each Skill

Professional guidance is specific. A motion skill should explain timing, interaction, and reduced-motion behavior. An accessibility skill should guide the agent through a keyboard check and show what evidence to report. A handoff skill should make ownership and outstanding verification clear.

The public quality audit reviewed all 80 skills, including their instructions, metadata, references, and executable helpers. See the [audit findings and checks](docs/public-quality-audit-2026-09-08.md).

We review each skill against the same quality standard:

- a narrow trigger and clear description
- concrete actions rather than vague taste language
- explicit boundaries for when it should not run
- no hidden network, filesystem, or dependency side effects
- project-local dependency guidance
- verification steps when it changes code, frontend output, or agent workflow state

Before shipping client or production work, review the actual experience and run the checks relevant to your project. See the [skill quality standard](SKILL_QUALITY_STANDARD.md).

The [public catalog review](docs/public-catalog-review.md) records how the 80 skills map to the maintained library and how the package was checked.

## Licensing

TheGoat395 and contributors maintain this independent library. The root [MIT license](LICENSE) covers original repository packaging, docs, scripts, and skills that do not carry separate notices. See [Third Party Notices](THIRD_PARTY_NOTICES.md) for attribution and exceptions.

## Benchmarking

The goal is not to claim that more skills automatically make better output. The goal is to show measurable workflow improvement. Benchmarks should compare the same task with and without selected skill collections, including screenshots, build logs, accessibility checks, browser QA notes, and final code links.

Use `BENCHMARKS.md`, `examples/README.md`, and `examples/benchmarks/measured-premium-website-template/` as the reporting protocol. Atlas is the first source-checked comparison; Signal / Matter adds rendered desktop/mobile evidence and automated Chromium QA. Future runs should preserve the same controls and disclose operator corrections and browser limitations.

## How We Maintain the Library

We review skills for clear scope, practical guidance, and checks developers can reproduce. Reports about unclear instructions, compatibility issues, and real project results help us improve the library. See the [skill quality standard](SKILL_QUALITY_STANDARD.md) and [contribution guide](CONTRIBUTING.md).
