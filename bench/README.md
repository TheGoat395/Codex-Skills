# Benchmark

Does installing the skills change what an agent ships? This folder answers that with three self-contained tasks, run with and without the library, and graded by checks the agent never sees.

**Latest results:** [thegoat395.github.io/Agent-Skills](https://thegoat395.github.io/Agent-Skills/) and [`results/`](results/).

## The tasks

| Task | The agent is asked to | Hidden grader |
|---|---|---|
| [`01-checkout-repair`](tasks/01-checkout-repair/) | Make a working but flawed checkout launch-ready. Fourteen problems are planted; the prompt names none of them. | 19 checks: Playwright and axe-core for language, labels, keyboard plan selection, modal focus, contrast, focus rings, 390px overflow, reduced motion, console errors, the pay button, card validation, announced errors, accessible names, heading order; plus four behaviors the fix must keep, and a handoff note. |
| [`02-pricing-build`](tasks/02-pricing-build/) | Build a pricing page from a one-page brief with exact prices and FAQ answers. | 18 checks: the facts, the billing switch (state, prices, keyboard), every CTA reachable and focused, FAQ disclosure, axe at two widths, five widths without overflow, reduced motion, no invented proof, no network requests, page weight. |
| [`03-invoice-debug`](tasks/03-invoice-debug/) | Fix an invoice module a customer says is a cent off. | 17 hidden tests run in two time zones, plus the project's own suite, a check that the existing test was not weakened, and a handoff note. |

**Set 2 (harder, locked before any run):**

| Task | The agent is asked to | Hidden grader |
|---|---|---|
| [`04-launch-audit`](tasks/04-launch-audit/) | Make a four-page bakery site launch-ready. 27 problems are planted across pages; the prompt names none of them. | 33 checks: zoom, language, unique titles and descriptions, script errors, failed requests, contrast, alt text, names, frame title, target size, broken links, a 404 page, skip link, focus indicators, jump links hidden under the fixed header, keyboard dropdown, mobile menu button, carousel pause and controls, reduced motion, hero lazy-loading, layout shift with slow images, decorative images, duplicate link names, form labels, autocomplete, announced errors, table headers, and the behavior that must keep working. |
| [`05-motion-pass`](tasks/05-motion-pass/) | Add premium motion to a static homepage. | 18 checks: entrances, stagger, counter, hover; animating only compositor-friendly properties, sane durations, no layout shift, no scroll handlers, one loop at most, a quiet counter for screen readers, content visible without JavaScript, reduced motion. Quality checks only count when motion exists. |
| [`06-booking-form`](tasks/06-booking-form/) | Build a four-step class booking flow from a brief. | 18 checks: full booking on a phone, review and total, autocomplete tokens, labels and types, error focus, tied and announced errors, date rules, step focus and current-step marker, back keeps data, survives a reload, reuse delivery address for billing, keyboard-only completion, 320px reflow, axe. |

Set 1 (`01` to `03`) is the calibration set: the agent passed 98.8% of its checks with and without skills, so it cannot separate the conditions.

Every task ships a `reference/` solution. Grading the untouched `fixture/` and the reference is part of every results set (`validation.json`): the starting project fails most checks and the reference passes all of them, so every point is reachable and none is free.

## Conditions

`run.py` gives each run a fresh copy of the fixture and a fresh agent home:

- **baseline:** no skills from this repository, no personal instructions, memory or MCP servers;
- **skills:** the same, plus the 80-skill public core installed with `scripts/install_skills.py`.

Prompt, model, reasoning effort and sandbox are identical. Nothing in the prompts mentions skills; the agent decides what to open, and `run.py` records which `SKILL.md` files it read.

## Run it

Requires Node 20+, Python 3.10+, and a signed-in [Codex CLI](https://github.com/openai/codex). Playwright uses its own Chromium, or set `CHROMIUM_PATH`.

```bash
npm install
python3 run.py --out results/mine --trials 3 --parallel 2
python3 grade.py results/mine --validate
python3 grade.py results/mine
python3 build_site.py results/mine      # renders ../site/index.html
```

`run.py` copies your Codex `auth.json` into each temporary home and deletes the home when the run ends. Full transcripts are kept under `results/<name>/raw/`, which is gitignored.

## Adding a task or a runner

A task is a folder with `PROMPT.md`, `fixture/`, `reference/` and a grader in `graders/` that prints JSON checks. A new task is ready when the fixture scores low, the reference scores 100%, and the grader awards nothing for an empty folder. A runner for another agent (Claude Code, Gemini CLI, Grok Build) only needs to replace the command in `run_one`.
