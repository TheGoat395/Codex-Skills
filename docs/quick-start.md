# Quick Start

Install a public skill collection and give your agent a practical first task.

## Install

Clone the repository:

```bash
git clone https://github.com/TheGoat395/Agent-Skills.git
cd Agent-Skills
```

Preview the default install:

```bash
python3 scripts/install_skills.py --dry-run
```

Install the default public core:

```bash
python3 scripts/install_skills.py
```

These commands use the default Codex skill directory. For another agent, add `--dest` with its skill directory and follow its discovery instructions. See the [agent setup guides](../adapters/README.md).

## First Prompt

Use the installed skills on a real frontend project:

```text
Use the website skills to review my homepage before launch. Check the mobile layout, keyboard navigation, and primary call to action. Show the highest-impact improvements and how you would verify each one.
```

## Smaller First Install

Install a focused collection if you want to start with the planning and review workflow:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates
```

Use `curated_collections.json` or `CURATED_COLLECTIONS.md` to inspect the available collections before installing.
