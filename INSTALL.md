# Install and Preview

## Install the skill library

Choose a skill collection and the destination your agent supports. Clone the repository and inspect the installer before running it:

```bash
git clone https://github.com/TheGoat395/Agent-Skills.git
cd Agent-Skills
python3 scripts/install_skills.py --list-collections
```

## Codex destination

Preview the default `public-core` collection:

```bash
python3 scripts/install_skills.py --dry-run
```

Install the default `public-core` collection:

```bash
python3 scripts/install_skills.py
```

Install a focused collection:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates
```

After installing, start a new Codex conversation so skill discovery refreshes.

## Select a destination for your agent

From this repository, select a destination for a focused install:

```bash
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.claude/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.cursor/skills --dry-run
python3 scripts/install_skills.py --collection taste-and-build-gates --dest ~/.gemini/skills --dry-run
```

Choose the command for your target agent, review its output, then rerun it without `--dry-run`. Claude Code, Cursor, and Gemini CLI use `.claude/skills`, `.cursor/skills`, and `.gemini/skills` in a project. When running the installer from this repository, pass an absolute destination path for a different project.

See [COMPATIBILITY.md](COMPATIBILITY.md) for support levels and portability boundaries, and [the setup guides](adapters/README.md) for discovery checks and optional Cursor/Gemini summaries. The summary adapters are not required for native skills.

## Install from a release archive

If you prefer not to clone the repository, download the latest packaged archive from:

```text
https://github.com/TheGoat395/Agent-Skills/releases/latest
```

Extract the archive, open a terminal in the extracted folder, then run the same dry-run and install commands:

```bash
python3 scripts/install_skills.py --dry-run
python3 scripts/install_skills.py
```

## Check the benchmark yourself

The [`bench/`](bench/) folder runs the same three tasks with and without the skills and grades them with hidden checks. Results are published at the [project site](https://thegoat395.github.io/Agent-Skills/).

```bash
cd bench && npm install
python3 run.py --out results/mine --trials 3
python3 grade.py results/mine
```
