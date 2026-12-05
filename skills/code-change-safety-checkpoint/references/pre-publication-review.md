# Repository Release Security

## Inspect before changing

Read applicable repository instructions and security policy. Identify package managers, generated artifacts, CI workflows, deployment paths, secret-handling patterns, external actions, and existing user changes. Preserve unrelated work.

## Run focused checks

Prefer checked-in project commands and run checks for surfaces actually in scope. Available options include Gitleaks for potential committed secrets, OSV-Scanner for dependency vulnerabilities, actionlint for GitHub Actions and ShellCheck for shell scripts. Skip irrelevant tools and report unavailable relevant checks; do not install merely to satisfy a list. Treat scanner output as candidates that require validation; do not claim a clean scan proves a secure system.

Check pinned actions/dependencies, least privilege, input validation, error handling, logging, rollback, and production configuration ownership. Never print or commit secrets while investigating.

## Release decision

Deliver executed commands, findings with evidence and severity rationale, remediation status, unresolved risk, test/build evidence, and rollback path. Route agent-specific test coverage to `agent-evaluation-operations` skill and frontend tool adoption to `frontend-tooling-trust-gate` skill. For other tools, apply the project trust and dependency-review rules without importing unrelated frontend requirements.
