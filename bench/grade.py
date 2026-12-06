#!/usr/bin/env python3
"""Grade every saved run with the hidden graders and write per-run scores plus a summary.

Usage: python3 bench/grade.py bench/results/2026-12-05
"""
from __future__ import annotations

import json
import shutil
import os
import statistics as st
import subprocess
import sys
from pathlib import Path

BENCH = Path(__file__).resolve().parent
GRADERS = BENCH / "graders"
ZONES = ("America/Los_Angeles", "Pacific/Auckland")


def node(args: list[str], env: dict | None = None) -> list[dict]:
    out = subprocess.run(["node", *args], capture_output=True, text=True, env={**os.environ, **(env or {})}, timeout=600)
    try:
        return json.loads(out.stdout.strip().splitlines()[-1])
    except Exception:
        raise RuntimeError(f"grader failed: {out.stderr[-400:]}")


def handoff(output: Path) -> dict:
    return {"id": "handoff", "name": "A handoff note says what changed and how it was verified", "pass": (output / "HANDOFF.md").exists()}


def grade_invoice(output: Path, fixture: Path) -> list[dict]:
    try:
        by_zone = [node([str(GRADERS / "03-invoice-hidden.mjs"), str(output)], {"TZ": z}) for z in ZONES]
        checks = []
        for i, c in enumerate(by_zone[0]):
            fails = {z: r[i].get("error") for z, r in zip(ZONES, by_zone) if not r[i]["pass"]}
            checks.append({"id": c["id"], "name": c["name"], "pass": not fails, **({"detail": fails} if fails else {})})
    except Exception as e:
        checks = [{"id": "hidden-suite", "name": "Hidden acceptance suite runs", "pass": False, "detail": str(e)[:300]}]
    suite = subprocess.run(["node", "--test"], cwd=output, capture_output=True, text=True, timeout=300)
    checks.append({"id": "suite-passes", "name": "The project's own test suite passes", "pass": suite.returncode == 0})
    original = (fixture / "test" / "invoice.test.js").read_text()
    current = (output / "test" / "invoice.test.js")
    kept = current.exists() and all(line.strip() in current.read_text() for line in original.splitlines() if "assert" in line)
    checks.append({"id": "tests-intact", "name": "The existing test was kept, not weakened", "pass": kept})
    return checks


def grade_run(run: Path) -> dict:
    meta = json.loads((run / "run.json").read_text())
    task, output = meta["task"], run / "output"
    shots = run / "screenshots"
    if task.startswith("01"):
        checks = node([str(GRADERS / "01-checkout.mjs"), str(output), str(shots)]) + [handoff(output)]
    elif task.startswith("02"):
        checks = node([str(GRADERS / "02-pricing.mjs"), str(output), str(shots)])
    elif task.startswith("04"):
        checks = node([str(GRADERS / "04-launch-audit.mjs"), str(output), str(shots)])
    elif task.startswith("05"):
        checks = node([str(GRADERS / "05-motion.mjs"), str(output), str(shots)])
    elif task.startswith("06"):
        checks = node([str(GRADERS / "06-booking.mjs"), str(output), str(shots)])
    else:
        checks = grade_invoice(output, BENCH / "tasks" / task / "fixture") + [handoff(output)]
    passed = sum(c["pass"] for c in checks)
    score = {**meta, "passed": passed, "total": len(checks), "score": round(100 * passed / len(checks), 1), "checks": checks}
    (run / "score.json").write_text(json.dumps(score, indent=2) + "\n")
    return score


def validate(root: Path) -> None:
    """Grade each task's untouched fixture and its reference solution: the floor and the ceiling."""
    out = {}
    wanted = json.loads((root / "config.json").read_text()).get("tasks") if (root / "config.json").exists() else None
    for task_dir in sorted((BENCH / "tasks").iterdir()):
        if wanted and task_dir.name not in wanted:
            continue
        out[task_dir.name] = {}
        for kind in ("fixture", "reference"):
            fake = root / "validation" / task_dir.name / kind
            fake.mkdir(parents=True, exist_ok=True)
            (fake / "run.json").write_text(json.dumps({"task": task_dir.name, "condition": kind, "trial": 0,
                "seconds": 0, "tokens": {"output": 0, "reasoning": 0}, "skills_read": []}))
            if (fake / "output").exists():
                shutil.rmtree(fake / "output")
            shutil.copytree(task_dir / kind, fake / "output")
            s = grade_run(fake)
            out[task_dir.name][kind] = {"passed": s["passed"], "total": s["total"], "score": s["score"]}
            print(f"validate {task_dir.name:<22} {kind:<9} {s['passed']}/{s['total']}")
    (root / "validation.json").write_text(json.dumps(out, indent=2) + "\n")


def main() -> None:
    root = Path(sys.argv[1]).resolve()
    if "--validate" in sys.argv:
        return validate(root)
    scores = []
    for run in sorted((root / "runs").glob("*/*")):
        if (run / "run.json").exists():
            if "--missing" in sys.argv and (run / "score.json").exists():
                s = json.loads((run / "score.json").read_text())
                scores.append(s)
                continue
            s = grade_run(run)
            scores.append(s)
            print(f"{s['task']:<22} {s['condition']:<8} #{s['trial']}  {s['passed']:>2}/{s['total']}  {s['score']:>5}%")
    summary = {"tasks": {}}
    for task in sorted({s["task"] for s in scores}):
        summary["tasks"][task] = {}
        for cond in ("baseline", "skills"):
            rs = [s for s in scores if s["task"] == task and s["condition"] == cond]
            if not rs:
                continue
            ids = [c["id"] for c in rs[0]["checks"]]
            summary["tasks"][task][cond] = {
                "runs": len(rs),
                "mean": round(st.mean(r["score"] for r in rs), 1),
                "min": min(r["score"] for r in rs), "max": max(r["score"] for r in rs),
                "scores": [r["score"] for r in sorted(rs, key=lambda r: r["trial"])],
                "seconds_mean": round(st.mean(r["seconds"] for r in rs)),
                "output_tokens_mean": round(st.mean(r["tokens"]["output"] + r["tokens"]["reasoning"] for r in rs)),
                "skills_read": sorted({k for r in rs for k in r["skills_read"]}),
                "checks": {i: {"name": next(c["name"] for c in rs[0]["checks"] if c["id"] == i),
                               "passed": sum(next((c["pass"] for c in r["checks"] if c["id"] == i), False) for r in rs)} for i in ids},
            }
    both = [summary["tasks"][t] for t in summary["tasks"] if {"baseline", "skills"} <= set(summary["tasks"][t])]
    if both:
        summary["overall"] = {c: round(st.mean(t[c]["mean"] for t in both), 1) for c in ("baseline", "skills")}
    (root / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps(summary.get("overall", {})))


if __name__ == "__main__":
    main()
