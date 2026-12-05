# Use Codex-Skills in Grok Build

Install the original skill folders from this repository with the existing Python installer. Start with `agent-quality-core` for research, reasoning, debugging, and verification. For website implementation and review, use `taste-and-build-gates`.

## Install a collection

From the root of a reviewed Codex-Skills checkout, preview the Terminal UI installation:

```bash
python3 scripts/install_skills.py --collection agent-quality-core --dest ~/.grok/skills --dry-run
```

Review the selected collection and destination, then rerun without `--dry-run`. To use both local Grok Build surfaces, choose `~/.agents/skills` instead. Other agents may also discover skills installed in that shared directory.

| Scope | Terminal UI | Agents Window |
|---|---|---|
| Personal, Terminal UI only | `~/.grok/skills/` | |
| Personal, shared | `~/.agents/skills/` | `~/.agents/skills/` |
| Project | `.grok/skills/` | `.agents/skills/` or `.cursor/skills/` |

For a project install, pass the absolute path to the indicated directory in the target project. Keep one copy per discovery scope to avoid duplicate commands. The installer skips existing skills by default. See [installer behavior and recovery](../../SECURITY.md).

## Check discovery and run a bounded task

- **Terminal UI.** Open the target project in Grok and approve folder trust only after reviewing the project. Run `grok inspect` from that project to check skill names and sources, then open the slash menu in Grok. Project skills are skipped before the folder is trusted.
- **Agents Window.** Open the target project and check **Customize → Skills**.

Invoke `critical-thinking` to evaluate a public claim or `verification-before-completion` to review a change in a sample repository. Inspect the result against the task and the skill's acceptance rules. Discovery confirms that Grok can find a skill. Execution also depends on the available tools, permissions, and bundled references.

This guide covers local use. Follow the host's separate distribution instructions for managed and cloud environments. The installation procedure copies the reviewed collection without configuring providers or installing dependencies.

Validation used Grok Terminal UI 1.0.104 with a temporary project and an isolated user-skill directory. `grok inspect` found all 80 project skills and all 10 skills from the focused user install. This checked installation and discovery. Model execution and Agents Window discovery still need separate tests.

[Terminal UI skills documentation](https://docs.grok.com/build/features/skills-plugins-marketplaces) · [Agents Window skills documentation](https://docs.grok.com/build/agents-window/skills) · [Terminal UI inspection command](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/08-skills.md)
