# Usage Signals

This document explains which public actions help future users and reviewers understand whether the project is useful.

## Most Useful Public Signals

| Signal | Why It Matters |
|---|---|
| Clone the repository | Shows direct interest in inspecting or installing the project. |
| Download the latest release | Shows interest in the packaged public release artifact. |
| Open a Showcase issue | Adds visible proof that the skills were used on a real workflow. |
| Open a Skill Request issue | Shows demand for a specific capability or workflow gap. |
| Open a Bug Report issue | Helps improve installer, docs, safety, or skill behavior. |
| Submit a benchmark PR | Adds controlled evidence of value. |
| Submit a focused improvement PR | Shows community contribution beyond passive interest. |
| Submit an adapter improvement | Shows the library is useful beyond one agent environment. |

## Clone-Based Install

```bash
git clone https://github.com/TheGoat395/Agent-Skills.git
cd Agent-Skills
python3 scripts/install_skills.py --dry-run
python3 scripts/install_skills.py
```

## Release-Based Install

Download the latest release archive:

```text
https://github.com/TheGoat395/Agent-Skills/releases/latest
```

Extract it, then run:

```bash
python3 scripts/install_skills.py --dry-run
python3 scripts/install_skills.py
```

## Showcase Submission

Use the Showcase issue template when a workflow produces a useful result. Include:

- project type
- skills or collections used
- what changed
- screenshots, links, or local preview notes
- any limitations or follow-up work

## Benchmark Submission

For stronger evidence, add a task to the benchmark in [`bench/`](../bench/README.md): a fixture, a prompt, a hidden grader and a reference solution that scores 100%.

Useful benchmark submissions include:

- same prompt for baseline and skill-assisted runs
- saved baseline output
- saved skill-assisted output
- screenshots or recordings
- build/lint/test/browser QA notes
- scoring table from `BENCHMARKS.md`
- honest limitations

## GitHub Analytics Snapshot

This is an owner-only GitHub Insights snapshot recorded on 2026-07-10. It is a dated observation, not a lifetime guarantee.

### Public Repository Surface (2026-07-10 snapshot)

This snapshot predates the `agent-quality-core` expansion and records the 70-skill public core that existed on 2026-07-10. The current public core is 80 skills, as defined in `curated_collections.json`; the historical traffic and activity values below are intentionally preserved as recorded.

| Metric | Value |
|---|---:|
| Public skills | 70 |
| Curated collections | 8 |
| Showcase demos | 9 demos plus 9 demo archives |
| Stars | 104 |
| Public forks | 46 |
| Network count | 46 |
| Subscribers | 0 |
| Open issues | 0 |
| Pull requests | 1 total, merged |
| Contributors | 1 GitHub contributor |
| Commits | 61 |
| Releases | 3: `v0.1.0`, `v0.1.1`, `v0.1.2` |
| Release asset downloads | 7 total: 6, 1, and 0 |
| License | MIT |
| Topics | 15 |

### Traffic, June 26-July 9

| Metric | Value |
|---|---:|
| Clones | 796 |
| Unique cloners | 119 |
| Views | 111 |
| Unique visitors | 49 |

Daily clone events were `17, 17, 8, 7, 25, 182, 136, 77, 47, 32, 150, 6, 10, 82` across the 14-day window. Daily unique cloners were `4, 2, 3, 1, 5, 36, 31, 13, 14, 11, 11, 6, 7, 4`. Referrers were GitHub: 79 views / 37 unique, Yandex: 6 / 1, and Perplexity: 1 / 1.

The native dashboard does not expose lifetime traffic totals. The available snapshots support the following derived view:

| Derived launch-to-July-9 signal | Value | Confidence |
|---|---:|---|
| Clone events | Approximately 1,298 | High: 1,018 through July 4 plus 280 non-overlapping events from July 5-9 |
| Distinct cloner bound | 269-308 | High as a bound: 269 observed in the earlier window, plus at most 39 new daily unique observations from July 5-9 |
| Working distinct-cloner estimate | Approximately 280-300 | Moderate: modeled within the observed bound because daily and rolling-window uniques can repeat |

Clone events are not people. The working distinct-cloner estimate is not a GitHub lifetime metric and should always be presented as an estimate. The available evidence does not support a claim of more than 400 unique cloners.

### Activity and Automation

| Dashboard | Snapshot |
|---|---|
| Actions runs | 10 total, 10 successful, 0 failed |
| Actions usage | 10 minutes, 10 job runs, one job per run |
| Actions performance | 6s average runtime, 2s average queue, 0% failure rate |
| Pulse, July 3-July 10 | 1 commit, 1 release, 14 files changed, 486 additions, 2 deletions |
| Active work in Pulse window | 0 active PRs, 0 active issues, 0 new/closed issues |
| Contributors dashboard | 61 commits, 65,798 additions, 49,903 deletions |
| Weekly commit activity | 49 commits in week of June 21, 12 in week of June 28, 0 in week of July 5 |
| Code frequency | June 21: +64,367/-480; June 28: +1,431/-49,423; July 5: 0/0 |

### Security and Dependency Baseline

The pre-hardening snapshot showed the security policy, advisories, and dependency graph enabled, while Dependabot alerts, private vulnerability reporting, secret scanning, and code scanning still needed setup.

After the 2026-07-10 hardening pass:

- `main` is protected and changes are merged through pull requests.
- Private vulnerability reporting and Dependabot alerts are enabled.
- CodeQL scans Python and JavaScript/TypeScript; the benchmark pull request passed both analyses.
- Secret scanning and push protection are enabled for the public repository.
- The dependency graph remains enabled.
- Discussions remain intentionally disabled because issues and pull requests cover the current contribution workflow.

## Adapter Feedback

Users of Claude Code, Cursor, and Gemini CLI can help by opening issues or PRs with:

- which adapter they used
- what project type they tested it on
- what worked clearly
- what wording was confusing
- what tool-specific setup should be improved
