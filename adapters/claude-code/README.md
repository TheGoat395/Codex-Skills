# Claude Code Setup

Claude Code supports `SKILL.md` skill folders. That makes this repo's skill folders directly portable after review.

## Personal Install

From the source repository, install a focused collection for local Claude Code projects:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.claude/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.claude/skills
```

## Project Install

From the source repository, install into one target project's absolute skill path:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest /absolute/path/to/project/.claude/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest /absolute/path/to/project/.claude/skills
```

Replace the example project path with your target. Existing skill folders are skipped by default. The installer copies complete folders, including supporting files. Personal local skills are not automatically available in Cowork or cloud sessions; use the deployment options in the official documentation for those environments.

## Starter Skills

The focused collection includes skills such as:

| Skill | Purpose |
|---|---|
| `website-blueprint-first` | Plan website structure before building. |
| `web-style-director` | Decide visual direction from the brief. |
| `anti-generic-website-review` | Catch generic AI website patterns. |
| `responsive-visual-polish-qa` | Check desktop and mobile polish. |
| `browser-inspection-workflow` | Inspect rendered output. |
| `final-client-handoff` | Summarize delivery and verification. |

## Full Public Core

For a full local copy, use:

```bash
python3 scripts/install_skills.py --dest ~/.claude/skills --dry-run
python3 scripts/install_skills.py --dest ~/.claude/skills
```

Review the skills before installing the full public core. A focused starter set is usually easier to evaluate.

## Invocation

Claude Code exposes skills through slash commands based on skill directory names. For example:

```text
/anti-generic-website-review
/browser-inspection-workflow
```

Claude Code can also load relevant skills automatically based on descriptions.

## Notes

- This setup does not change the skill content.
- Keep the source repo as the reviewed copy.
- Review updates before using `--replace`; the installer backs up replaced folders.
- See [portability boundaries](../../COMPATIBILITY.md#portability-boundaries) for tool and helper-path requirements.
- Platform documentation checked on 2026-09-30: [official Claude Code skills documentation](https://code.claude.com/docs/en/skills).
- This project is unofficial and is not endorsed by Anthropic.
