# Benchmarks

The question is not how many skills the library has. It is whether installing them changes what an agent ships. The benchmark answers that with the same agent, prompt, model and starting files, with and without the skills, graded by checks the agent never sees.

- **Results:** [thegoat395.github.io/Agent-Skills](https://thegoat395.github.io/Agent-Skills/), with every check from every run.
- **Harness, tasks and graders:** [`bench/`](bench/README.md).
- **Raw scores:** `bench/results/<date>/` (`summary.json`, `validation.json`, and a `score.json` plus the agent's output for each run).

## Rules every run follows

1. **Same everything except the skills.** Model, reasoning effort, sandbox, prompt and fixture are identical. Each run starts in a fresh agent home with no personal instructions, memory or MCP servers.
2. **Discovery, not hand-feeding.** The skills condition installs the public core with `scripts/install_skills.py`. Prompts never mention skills; the agent decides what to open, and the runner records which `SKILL.md` files it read.
3. **Hidden, automatic grading.** Graders live outside the agent's folder and use Playwright, axe-core and Node tests. No score depends on human judgement.
4. **Graders are tested in both directions.** Each task's untouched fixture must score low and its reference solution must score 100%, and an empty folder scores zero.
5. **Publish everything.** Scores, per-check results, the agent's output and screenshots are committed. Failures stay in.

## What the graders do not measure

Visual taste. The site shows every pricing page the agent built so readers can judge that themselves, but no score depends on it.

## Adding evidence

A new task needs a `PROMPT.md`, a `fixture/`, a `reference/` that passes every check, and a grader in `bench/graders/` that prints JSON checks. A new runner (Claude Code, Gemini CLI, Grok Build) only needs to replace the command in `bench/run.py`. Pull requests with both are welcome.

Earlier single-run comparisons from July 2026 were retired in December 2026 in favour of this harness; they remain in the git history.
