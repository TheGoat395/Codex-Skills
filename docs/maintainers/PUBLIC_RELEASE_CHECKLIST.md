# Public Release Checklist

Use this checklist to verify the repository before a public release.

## Required Checks

- Confirm `skills/` contains exactly 80 public-core skill folders.
- Confirm `manifest.json` reports `"skill_count": 80`.
- Confirm `SKILL_INVENTORY.md` reports `Total skills: 80`.
- Run `python3 scripts/validate_skills.py`.
- Run `python3 scripts/install_skills.py --list-collections`.
- Run `python3 scripts/install_skills.py --dry-run` and confirm it installs `public-core` only.
- Run `python3 -m py_compile scripts/install_skills.py scripts/generate_inventory.py scripts/validate_skills.py`.
- Run `git diff --check`.
- Review `skills/` for private paths, secrets, credentials, private links, client-specific material, and bundled assets that require attribution.
- Confirm `README.md` presents the project clearly and does not promise guaranteed output quality.
- Confirm `SECURITY.md` documents installer behavior and replacement backups.
- Confirm `SKILL_QUALITY_STANDARD.md` defines contribution criteria.
- Confirm `CURATED_COLLECTIONS.md` and `curated_collections.json` define `public-core` as the default public release.
- Confirm `THIRD_PARTY_NOTICES.md` describes notice expectations and excluded integrations.
- Confirm `agent-quality-core` contains exactly the ten public reasoning and agent-quality skills.

## Design System Checks

- Confirm that the five stylesheets and shared component CSS are present and match the maintained design system outside sanitized comments.
- Confirm that the token and component stylesheets contain no private references or external asset requests.

## Benchmark and Site Checks

- Confirm the graders still award the starting projects few points and the reference solutions full marks:

```bash
python3 bench/grade.py bench/results/<date> --validate
```

- Rebuild the site from graded results with `python3 bench/build_site.py bench/results/<date>` and open `site/index.html` at 390px and 1440px.
- Confirm the Pages workflow deployed the new build.

## Recommended Polish

- Add a fourth benchmark task, or a second agent runner such as Grok Build.
- Add GitHub repository topics such as `agent-skills`, `codex`, `claude-code`, `grok`, `frontend`, `web-design`, `nextjs`, `accessibility`, and `webgl`.
- Publish from a clean repository state with no private/local export history exposed.
