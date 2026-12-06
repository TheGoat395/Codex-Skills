#!/usr/bin/env python3
"""Run the Field Test: each task, with and without the skill library, in isolated agent homes.

Each run gets a fresh copy of the task fixture and a fresh agent home. The baseline home has no
skills from this repository; the skills home has the full public-core collection installed with
the repository's own installer, exactly as a user would install it. Prompts, model, reasoning
effort and sandbox are identical across conditions. Graders live outside the agent's workdir.

Usage:
  python3 bench/run.py --out bench/results/2026-12-05 --trials 3 --parallel 6
Requires: Codex CLI signed in (its auth.json is copied into each temporary home and deleted after).
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

BENCH = Path(__file__).resolve().parent
REPO = BENCH.parent
TASKS = sorted(p.name for p in (BENCH / "tasks").iterdir() if p.is_dir())
CONDITIONS = ("baseline", "skills")
SKIP = {"node_modules", ".git"}


def codex_binary() -> str:
    for c in (os.environ.get("CODEX_BIN"), shutil.which("codex"), "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"):
        if c and Path(c).exists():
            return c
    sys.exit("Codex CLI not found; set CODEX_BIN")


def prepare_home(root: Path, condition: str) -> Path:
    home = root / "home"
    home.mkdir(parents=True)
    auth = Path(os.environ.get("CODEX_AUTH", Path.home() / ".codex" / "auth.json"))
    shutil.copy2(auth, home / "auth.json")
    os.chmod(home / "auth.json", 0o600)
    if condition == "skills":
        subprocess.run([sys.executable, str(REPO / "scripts" / "install_skills.py"), "--dest", str(home / "skills")],
                       check=True, stdout=subprocess.DEVNULL)
    return home


def summarize(events_path: Path) -> dict:
    tokens = {"input": 0, "cached_input": 0, "output": 0, "reasoning": 0}
    skills_read: set[str] = set()
    commands = 0
    for line in events_path.read_text(errors="replace").splitlines():
        try:
            e = json.loads(line)
        except json.JSONDecodeError:
            continue
        usage = e.get("usage") if isinstance(e, dict) else None
        if e.get("type") == "turn.completed" and usage:
            tokens["input"] += usage.get("input_tokens", 0)
            tokens["cached_input"] += usage.get("cached_input_tokens", 0)
            tokens["output"] += usage.get("output_tokens", 0)
            tokens["reasoning"] += usage.get("reasoning_output_tokens", 0)
        item = e.get("item") or {}
        if e.get("type") == "item.completed" and item.get("type") == "command_execution":
            commands += 1
        for m in re.finditer(r"skills/([a-z0-9-]+)/SKILL\.md", line):
            skills_read.add(m.group(1))
    return {"tokens": tokens, "commands": commands, "skills_read": sorted(skills_read)}


def run_one(task: str, condition: str, trial: int, args, codex: str) -> dict:
    run_id = f"{task}/{condition}-{trial}"
    dest = args.out / "runs" / task / f"{condition}-{trial}"
    if (dest / "run.json").exists() and not args.force:
        return json.loads((dest / "run.json").read_text())
    if dest.exists():
        shutil.rmtree(dest)
    tmp = Path(tempfile.mkdtemp(prefix="fieldtest-"))
    try:
        home = prepare_home(tmp, condition)
        work = tmp / "work"
        shutil.copytree(BENCH / "tasks" / task / "fixture", work)
        prompt = (BENCH / "tasks" / task / "PROMPT.md").read_text()
        env = {**os.environ, "CODEX_HOME": str(home)}
        cmd = [codex, "exec", "--json", "--skip-git-repo-check", "--ephemeral", "-s", "workspace-write",
               "-C", str(work), "-m", args.model, "-c", f'model_reasoning_effort="{args.effort}"', prompt]
        dest.mkdir(parents=True)
        events = tmp / "events.jsonl"
        start = time.time()
        with open(events, "w") as out:
            try:
                proc = subprocess.run(cmd, stdin=subprocess.DEVNULL, stdout=out, stderr=subprocess.STDOUT, env=env, timeout=args.timeout)
                code = proc.returncode
            except subprocess.TimeoutExpired:
                code = "timeout"
        seconds = round(time.time() - start, 1)
        shutil.copytree(work, dest / "output", ignore=shutil.ignore_patterns(*SKIP))
        raw = args.out / "raw" / task  # full agent transcripts stay local (gitignored)
        raw.mkdir(parents=True, exist_ok=True)
        shutil.copy2(events, raw / f"{condition}-{trial}.jsonl")
        meta = {"task": task, "condition": condition, "trial": trial, "model": args.model, "effort": args.effort,
                "exit": code, "seconds": seconds, **summarize(events)}
        (dest / "run.json").write_text(json.dumps(meta, indent=2) + "\n")
        print(f"done {run_id}: exit={code} {seconds}s skills_read={len(meta['skills_read'])}", flush=True)
        return meta
    finally:
        shutil.rmtree(tmp, ignore_errors=True)  # removes the copied credential with everything else


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--tasks", nargs="*", default=TASKS)
    ap.add_argument("--conditions", nargs="*", default=list(CONDITIONS))
    ap.add_argument("--trials", type=int, default=3)
    ap.add_argument("--model", default="gpt-6.2-sol")
    ap.add_argument("--effort", default="medium")
    ap.add_argument("--parallel", type=int, default=6)
    ap.add_argument("--timeout", type=int, default=1800)
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    args.out = args.out.resolve()
    codex = codex_binary()
    version = subprocess.run([codex, "--version"], capture_output=True, text=True).stdout.strip()
    jobs = [(t, c, i) for i in range(1, args.trials + 1) for t in args.tasks for c in args.conditions]
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "config.json").write_text(json.dumps({"runner": version, "model": args.model, "effort": args.effort,
        "sandbox": "workspace-write", "trials": args.trials, "tasks": args.tasks, "conditions": args.conditions}, indent=2) + "\n")
    with cf.ThreadPoolExecutor(args.parallel) as pool:
        futures = [pool.submit(run_one, *j, args, codex) for j in jobs]
        for f in cf.as_completed(futures):
            try:
                f.result()
            except Exception as e:  # keep the rest of the batch going
                print(f"run failed: {e}", flush=True)


if __name__ == "__main__":
    main()
