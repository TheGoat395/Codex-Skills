# Install and Preview

## Install the skill library

Choose a skill collection and the destination your agent supports. Clone the repository and inspect the installer before running it:

```bash
git clone https://github.com/TheGoat395/Codex-Skills.git
cd Codex-Skills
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
https://github.com/TheGoat395/Codex-Skills/releases/latest
```

Extract the archive, open a terminal in the extracted folder, then run the same dry-run and install commands:

```bash
python3 scripts/install_skills.py --dry-run
python3 scripts/install_skills.py
```

## Preview the showcase demos

Open the gallery directly in a browser:

```text
examples/premium-website-showcase/gallery/index.html
```

Or open a demo directly, for example:

```text
examples/premium-website-showcase/demos/michael-smith-portfolio/preview.html
```

No build step is required for the checked-in preview files.

See `DEMOS.md` and `examples/premium-website-showcase/README.md` for the complete proof-of-output gallery.

## Create local ZIPs of every demo

```bash
python3 examples/premium-website-showcase/scripts/package_demos.py
```

ZIP files are written to:

```text
examples/premium-website-showcase/demo-zips/
```
