# Cursor Setup and Optional Rules Summary

Cursor supports native `SKILL.md` folders. Install the full selected skills when you need their procedures, references, scripts, and assets. The rules file in this folder is an optional compact summary, not a requirement for native skills.

## Native Install

From the source repository, install a focused collection for local Cursor projects:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.cursor/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.cursor/skills
```

For one project, use its absolute destination instead:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest /absolute/path/to/project/.cursor/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest /absolute/path/to/project/.cursor/skills
```

Replace the example project path with your target. Existing folders are skipped by default. Omit `--collection` to install the full 80-skill public core.

Cursor also discovers skills in shared `.agents/skills/` locations and recognizes Claude/Codex skill directories for compatibility. On a machine with existing Codex skills, check discovery before making duplicate copies. Local user skills are not automatically copied into cloud or remote workers.

## Discovery and Invocation

Open the target project in a Cursor version with Agent Skills support. Check that the installed skill names appear in the `/` menu, then invoke one such as `/anti-generic-website-review`. Relevant skills can also be selected automatically from their descriptions.

## Optional Rules Summary

From a target project:

```bash
mkdir -p .cursor/rules
cp path/to/Codex-Skills/adapters/cursor/codex-premium-website-skills.mdc .cursor/rules/
```

Then open the project in Cursor and use the rule while working on frontend, website, motion, QA, agent reasoning, or handoff tasks.

## Summary Coverage

Use this adapter when you want Cursor to apply the repo's standards without installing all 80 skills:

- infer the brief before building
- avoid generic AI website patterns
- use stronger typography, layout, and visual assets
- inspect responsive behavior
- respect accessibility and reduced motion
- distinguish evidence, inference, assumptions, and unknowns
- verify failures and completion claims with fresh checks
- summarize verification before handoff

## What This Adapter Is

- A compact rules file for Cursor.
- A practical summary of the public core.
- A good starting point for website, frontend, and agent-workflow projects.

## What This Adapter Is Not

- Not a full replacement for every `SKILL.md`.
- Not a tested one-to-one install of all 80 skills into Cursor.
- Not an endorsement by Cursor.

For full skill behavior, use the native folders rather than this summary. See [portability boundaries](../../COMPATIBILITY.md#portability-boundaries) for tool and helper-path requirements.

Platform documentation checked on 2026-09-30: [official Cursor skills documentation](https://cursor.com/docs/skills).
