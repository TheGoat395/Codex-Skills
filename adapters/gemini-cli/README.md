# Gemini CLI Setup and Optional Context Summary

Gemini CLI supports native skill folders as well as project context files such as `GEMINI.md`. Install the full selected skills for their procedures, references, scripts, and assets. The context file in this folder remains an optional compact summary.

## Native Install

From the source repository, install a focused collection for local Gemini CLI projects:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.gemini/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.gemini/skills
```

For one project, use its absolute destination instead:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest /absolute/path/to/project/.gemini/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest /absolute/path/to/project/.gemini/skills
```

Replace the example project path with your target. Existing folders are skipped by default. Omit `--collection` to install the full 80-skill public core. Gemini CLI also recognizes `.agents/skills/` and `~/.agents/skills/` aliases.

## Discovery and Activation

In the target project, use `/skills reload` to discover new folders and `/skills list` to check their names. Ask Gemini to use the relevant skill and follow the CLI's activation consent prompt. Its native `gemini skills install` and `gemini skills link` commands are alternative management paths; the commands above use this repository's installer.

## Optional Context Summary

From a target project:

```bash
cp path/to/Codex-Skills/adapters/gemini-cli/GEMINI.md ./GEMINI.md
```

If the project already has a `GEMINI.md`, merge the adapter content into the existing file instead of overwriting it.

## Context Filename Settings

Gemini CLI can be configured to use context filenames such as `GEMINI.md` or `AGENTS.md`. If your project uses `AGENTS.md`, copy the adapter content there instead.

## Summary Coverage

Use this adapter for:

- website planning
- premium frontend direction
- non-generic UI review
- responsive and accessibility checks
- motion discipline
- evidence-led reasoning and completion verification
- final handoff summaries

## What This Adapter Is

- A compact Gemini project context file.
- A summary of the repo's strongest public-core standards.
- A practical bridge for teams that use Gemini CLI instead of Codex.

## What This Adapter Is Not

- Not a full install of all 80 `SKILL.md` folders.
- Not a replacement for the generated inventory or curated collections.
- Not an endorsement by Google.

For full skill behavior, use the native folders rather than this summary. See [portability boundaries](../../COMPATIBILITY.md#portability-boundaries) for tool and helper-path requirements.

Platform documentation checked on 2026-09-30: [official Gemini CLI skills management documentation](https://geminicli.com/docs/cli/using-agent-skills/).
