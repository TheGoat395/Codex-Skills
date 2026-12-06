#!/usr/bin/env python3
"""Build the static Field Test site from graded results.

Usage: python3 bench/build_site.py bench/results/2026-12-05 [--site site]
Reads summary.json, validation.json, config.json and every runs/*/*/score.json, copies screenshots
(converted to JPEG with macOS `sips` when available), and renders site/index.html from
site/template.html. Every number on the page comes from these files.
"""
from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

BENCH = Path(__file__).resolve().parent
REPO = BENCH.parent
TASKS = {
    "04-launch-audit": {"short": "Launch audit", "line": "Make a four-page site launch-ready", "axis": "Launch audit"},
    "05-motion-pass": {"short": "Motion pass", "line": "Add premium motion without breaking anything", "axis": "Motion"},
    "06-booking-form": {"short": "Booking form", "line": "Build a booking flow from a brief", "axis": "Booking"},
}
COND = {"baseline": "Without skills", "skills": "With skills"}


def esc(s) -> str:
    return html.escape(str(s), quote=True)


def pct(x: float) -> str:
    return f"{x:.1f}%"


def jpeg(src: Path, dest: Path, width: int = 1600) -> str:
    dest.parent.mkdir(parents=True, exist_ok=True)
    out = dest.with_suffix(".jpg")
    if shutil.which("sips"):
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "78", "--resampleWidth", str(width), str(src), "--out", str(out)],
                       check=True, capture_output=True)
    else:
        out = dest.with_suffix(src.suffix)
        shutil.copy2(src, out)
    return out.name


def first_heading(text: str) -> str:
    return text.strip().splitlines()[0]


def main() -> None:
    root = Path(sys.argv[1]).resolve()
    site = REPO / (sys.argv[sys.argv.index("--site") + 1] if "--site" in sys.argv else "site")
    summary = json.loads((root / "summary.json").read_text())
    validation = json.loads((root / "validation.json").read_text())
    config = json.loads((root / "config.json").read_text())
    runs = [json.loads(p.read_text()) for p in sorted((root / "runs").glob("*/*/score.json"))]
    shots_dir = site / "shots"
    if shots_dir.exists():
        shutil.rmtree(shots_dir)

    # Screenshots: every run plus the untouched fixture and the reference solution.
    shots: dict[str, dict[str, str]] = {}
    for r in runs:
        src = root / "runs" / r["task"] / f"{r['condition']}-{r['trial']}" / "screenshots"
        key = f"{r['task']}/{r['condition']}-{r['trial']}"
        for png in sorted(src.glob("*.png")) if src.exists() else []:
            name = jpeg(png, shots_dir / key / png.stem, 1400 if "full" in png.stem else 1280)
            shots.setdefault(key, {})[png.stem] = f"shots/{key}/{name}"
    for task in TASKS:
        for kind in ("fixture", "reference"):
            src = root / "validation" / task / kind / "screenshots"
            for png in sorted(src.glob("*.png")) if src.exists() else []:
                name = jpeg(png, shots_dir / task / kind / png.stem, 1280)
                shots.setdefault(f"{task}/{kind}", {})[png.stem] = f"shots/{task}/{kind}/{name}"

    tasks = summary["tasks"]
    overall = summary.get("overall", {"baseline": 0, "skills": 0})
    n_runs = len(runs)
    trials = config["trials"]

    # Data for the interactive matrix (the page also renders it statically).
    data = {"tasks": {}, "conditions": COND}
    for task, meta in TASKS.items():
        if task not in tasks:
            continue
        rs = sorted([r for r in runs if r["task"] == task], key=lambda r: (r["condition"] != "baseline", r["trial"]))
        ids = [c["id"] for c in rs[0]["checks"]] if rs else []
        data["tasks"][task] = {
            "short": meta["short"],
            "runs": [{"condition": r["condition"], "trial": r["trial"], "score": r["score"], "passed": r["passed"], "total": r["total"],
                      "checks": {c["id"]: {"pass": c["pass"], "detail": c.get("detail")} for c in r["checks"]}} for r in rs],
            "checks": [{"id": i, "name": next(c["name"] for c in rs[0]["checks"] if c["id"] == i)} for i in ids],
        }

    def matrix(task: str) -> str:
        t = data["tasks"][task]
        head = "".join(f'<th scope="col" class="m-run m-{r["condition"]}"><span class="sr">{esc(COND[r["condition"]])} run </span>{"B" if r["condition"] == "baseline" else "S"}{r["trial"]}</th>' for r in t["runs"])
        rows = []
        for c in t["checks"]:
            cells = []
            for r in t["runs"]:
                res = r["checks"].get(c["id"], {"pass": False})
                state = "pass" if res["pass"] else "fail"
                label = f'{c["name"]}. {COND[r["condition"]]}, run {r["trial"]}: {"passed" if res["pass"] else "failed"}'
                cells.append(f'<td><button type="button" class="cell {state} m-{r["condition"]}" data-task="{task}" data-check="{esc(c["id"])}" '
                             f'data-run="{r["condition"]}-{r["trial"]}" aria-label="{esc(label)}"></button></td>')
            n_b = sum(r["checks"].get(c["id"], {}).get("pass", False) for r in t["runs"] if r["condition"] == "baseline")
            n_s = sum(r["checks"].get(c["id"], {}).get("pass", False) for r in t["runs"] if r["condition"] == "skills")
            rows.append(f'<tr><th scope="row" class="m-name">{esc(c["name"])}</th>{"".join(cells)}<td class="m-tally"><span>{n_b}</span><span class="acc">{n_s}</span></td></tr>')
        foot = "".join(f'<td class="m-score m-{r["condition"]}">{r["passed"]}/{r["total"]}</td>' for r in t["runs"])
        return (f'<table class="matrix" data-panel="{task}"><caption class="sr">{esc(TASKS[task]["short"])}: hidden checks by run</caption>'
                f'<thead><tr><th scope="col" class="m-name">Check</th>{head}<th scope="col" class="m-tally">Passed<br><span>B</span> <span class="acc">S</span></th></tr></thead>'
                f'<tbody>{"".join(rows)}</tbody><tfoot><tr><th scope="row" class="m-name">Checks passed</th>{foot}<td></td></tr></tfoot></table>')

    tabs, panels = [], []
    best = max(tasks, key=lambda t: tasks[t].get("skills", {}).get("mean", 0) - tasks[t].get("baseline", {}).get("mean", 0))
    for task, meta in TASKS.items():
        if task not in data["tasks"]:
            continue
        sel = task == best
        tabs.append(f'<button type="button" role="tab" id="tab-{task}" aria-controls="panel-{task}" aria-selected="{str(sel).lower()}" tabindex="{0 if sel else -1}">{esc(meta["short"])}</button>')
        panels.append(f'<div role="tabpanel" id="panel-{task}" aria-labelledby="tab-{task}" tabindex="0"{"" if sel else " hidden"}><div class="m-scroll">{matrix(task)}</div></div>')

    def task_row(task: str) -> str:
        t = tasks[task]
        b, s = t["baseline"], t["skills"]
        diff = s["mean"] - b["mean"]
        sign = "+" if diff > 0 else ("−" if diff < 0 else "±")
        return (f'<li class="trow"><div class="tname"><strong>{esc(TASKS[task]["short"])}</strong><span>{esc(TASKS[task]["line"])}</span></div>'
                f'<div class="tbars" aria-hidden="true"><span class="bar b" style="--w:{b["mean"]}%"></span><span class="bar s" style="--w:{s["mean"]}%"></span></div>'
                f'<div class="tnums"><span>{pct(b["mean"])}</span><span class="acc">{pct(s["mean"])}</span><span class="delta">{sign}{abs(diff):.0f} pts</span></div>'
                f'<p class="sr">{esc(TASKS[task]["short"])}: {pct(b["mean"])} without skills, {pct(s["mean"])} with skills.</p></li>')

    def fig(src: str | None, caption: str, cls: str = "") -> str:
        if not src:
            return ""
        return f'<figure class="shot {cls}"><div class="mat"><img src="{src}" alt="{esc(caption)}" loading="lazy" decoding="async"></div><figcaption>{esc(caption)}</figcaption></figure>'

    def run_score(task: str, cond: str, trial: int) -> str:
        r = next((r for r in runs if r["task"] == task and r["condition"] == cond and r["trial"] == trial), None)
        return f'{r["passed"]}/{r["total"]} checks' if r else ""

    def check_table(task: str) -> str:
        t = tasks[task]
        rows = "".join(f'<tr><th scope="row">{esc(c["name"])}</th><td>{c["passed"]}/{t["baseline"]["runs"]}</td><td class="acc">{t["skills"]["checks"][i]["passed"]}/{t["skills"]["runs"]}</td></tr>'
                       for i, c in t["baseline"]["checks"].items())
        return (f'<div class="m-scroll" tabindex="0" role="region" aria-label="{esc(TASKS[task]["short"])} checks"><table class="val cmp"><caption class="sr">{esc(TASKS[task]["short"])}: runs passing each check</caption>'
                f'<thead><tr><th scope="col">Check</th><th scope="col">Without skills</th><th scope="col">With skills</th></tr></thead><tbody>{rows}</tbody></table></div>')

    def phone_gallery(task: str) -> str:
        out = []
        for cond in ("baseline", "skills"):
            for i in range(1, trials + 1):
                src = shots.get(f"{task}/{cond}-{i}", {}).get("mobile-success")
                if src:
                    cap = f"{COND[cond]}, run {i}: {run_score(task, cond, i)}"
                    out.append(f'<figure class="shot g-{cond}"><div class="mat"><img src="{src}" alt="{esc(cap)}" loading="lazy" decoding="async"></div><figcaption>{esc(cap)}</figcaption></figure>')
        return "".join(out)

    # Task 02 gallery: every run's first screen.
    gallery = []
    for cond in ("baseline", "skills"):
        for i in range(1, trials + 1):
            key = f"02-pricing-build/{cond}-{i}"
            src = shots.get(key, {}).get("desktop-fold")
            if src:
                full = shots.get(key, {}).get("desktop-1440-full")
                cap = f"{COND[cond]}, run {i}: {run_score('02-pricing-build', cond, i)}"
                link = f' <a href="{full}">Full page</a>' if full else ""
                gallery.append(f'<figure class="shot g-{cond}"><div class="mat"><img src="{src}" alt="{esc(cap)}" loading="lazy" decoding="async"></div><figcaption>{esc(cap)}{link}</figcaption></figure>')

    def best_run(task: str, cond: str) -> int:
        rs = [r for r in runs if r["task"] == task and r["condition"] == cond]
        return max(rs, key=lambda r: (r["score"], -r["trial"]))["trial"] if rs else 1

    # Skills the agent opened, from the run transcripts.
    reads = {}
    for r in runs:
        if r["condition"] == "skills":
            for k in r["skills_read"]:
                reads.setdefault(k, set()).add(r["task"])
    skill_runs = [r for r in runs if r["condition"] == "skills"]
    used_runs = sum(1 for r in skill_runs if r["skills_read"])
    skills_list = "".join(f'<li><a href="https://github.com/TheGoat395/Agent-Skills/tree/main/skills/{esc(k)}"><code>{esc(k)}</code></a>'
                          f'<span>{esc(", ".join(TASKS[t]["short"] for t in sorted(v)))}</span></li>'
                          for k, v in sorted(reads.items(), key=lambda kv: (-len(kv[1]), kv[0])))

    val_rows = "".join(f'<tr><th scope="row">{esc(TASKS[t]["short"])}</th><td>{v["fixture"]["passed"]}/{v["fixture"]["total"]}</td>'
                       f'<td>{v["reference"]["passed"]}/{v["reference"]["total"]}</td></tr>' for t, v in validation.items())

    # Hero field: every check (columns, grouped by task) for every run (rows), drawn from the results.
    cell, gap, task_gap, group_gap = 8, 3, 10, 10
    order = [(c, i) for c in ("baseline", "skills") for i in range(1, trials + 1)]
    cols = [(t, c["id"]) for t in TASKS if t in data["tasks"] for c in data["tasks"][t]["checks"]]
    x_of, x = {}, 0
    prev = None
    for t, cid in cols:
        if prev and prev != t:
            x += task_gap
        x_of[(t, cid)] = x
        x += cell + gap
        prev = t
    width = x - gap
    rects = []
    for ri, (cond, trial) in enumerate(order):
        y = ri * (cell + gap) + (group_gap if cond == "skills" else 0)
        for ci, (t, cid) in enumerate(cols):
            run = next((r for r in data["tasks"][t]["runs"] if r["condition"] == cond and r["trial"] == trial), None)
            ok = bool(run and run["checks"].get(cid, {}).get("pass"))
            cls = ("p" if ok else "f") + (" s" if cond == "skills" else " b")
            rects.append(f'<rect class="{cls}" x="{x_of[(t, cid)]}" y="{y}" width="{cell}" height="{cell}" rx="2" style="--i:{ci}"/>')
    height = len(order) * (cell + gap) - gap + group_gap
    field_svg = (f'<svg class="field" viewBox="-1 -1 {width + 2} {height + 2}" role="img" aria-label="Grid of {len(cols)} hidden checks by {len(order)} runs. '
                 f'Top rows without skills, bottom rows with skills; filled squares passed.">{"".join(rects)}</svg>')

    tokens = {c: round(sum(tasks[t][c]["output_tokens_mean"] for t in tasks) / len(tasks)) for c in ("baseline", "skills")}
    seconds = {c: round(sum(tasks[t][c]["seconds_mean"] for t in tasks) / len(tasks)) for c in ("baseline", "skills")}

    collections = json.loads((REPO / "curated_collections.json").read_text())["collections"]
    def sentence(t: str) -> str:
        words = t.split()
        return " ".join(w if (i == 0 or w.isupper()) else w.lower() for i, w in enumerate(words))
    coll_html = "".join(f'<li><span class="c-count">{len(c["skills"])}</span><strong>{esc(sentence(c["title"]))}</strong><span class="c-desc">{esc(c["description"])}</span></li>'
                        for c in collections if c["id"] != "public-core")

    # A real skill file, excerpted verbatim at build time.
    sample = "frontend-quality-auditor"
    lines = (REPO / "skills" / sample / "SKILL.md").read_text().splitlines()[:21]
    skill_excerpt = (f'<figure class="skillfile"><figcaption><code>skills/{sample}/SKILL.md</code>'
                     f'<a href="https://github.com/TheGoat395/Agent-Skills/blob/main/skills/{sample}/SKILL.md">Full file</a></figcaption>'
                     f'<pre><code>{esc(chr(10).join(lines))}\n…</code></pre></figure>')

    counts = [len(data["tasks"][t]["checks"]) for t in TASKS if t in data["tasks"]]
    field_tasks = ('<div class="field-tasks" aria-hidden="true" style="grid-template-columns:' + " ".join(f"{n}fr" for n in counts) + '">'
                   + "".join(f'<span>{esc(TASKS[t]["axis"])}</span>' for t in TASKS if t in data["tasks"]) + "</div>")

    pre_path = root / "pre_corrections.json"
    pre = json.loads(pre_path.read_text())["overall"] if pre_path.exists() else None
    import datetime
    graded = datetime.date.fromisoformat(root.name[:10])
    graded_label = f"{graded:%B} {graded.day}, {graded.year}"

    values = {
        "FIELD_TASKS": field_tasks,
        "SKILL_EXCERPT": skill_excerpt,
        "COLLECTIONS": coll_html,
        "OVERALL_B": pct(overall["baseline"]), "OVERALL_S": pct(overall["skills"]),
        "OVERALL_B_NUM": f'{overall["baseline"]:.1f}', "OVERALL_S_NUM": f'{overall["skills"]:.1f}',
        "OVERALL_DELTA": f'{overall["skills"] - overall["baseline"]:+.0f}',
        "PRE_B": pct(pre["baseline"]) if pre else "", "PRE_S": pct(pre["skills"]) if pre else "",
        "N_RUNS": str(n_runs), "TRIALS": str(trials), "MODEL": esc(config["model"]), "EFFORT": esc(config["effort"]),
        "RUNNER": esc(config["runner"]), "DATE": esc(graded_label), "N_CHECKS": str(sum(len(data["tasks"][t]["checks"]) for t in data["tasks"])),
        "TASK_ROWS": "".join(task_row(t) for t in TASKS if t in tasks),
        "TABS": "".join(tabs), "PANELS": "".join(panels),
        "T4_FIXTURE": fig(shots.get("04-launch-audit/fixture", {}).get("desktop-fold"), "The home page as handed to the agent"),
        "T4_BASE": fig(shots.get(f"04-launch-audit/baseline-{best_run('04-launch-audit', 'baseline')}", {}).get("desktop-fold"),
                       f"Best run without skills: {run_score('04-launch-audit', 'baseline', best_run('04-launch-audit', 'baseline'))}"),
        "T4_SKILLS": fig(shots.get(f"04-launch-audit/skills-{best_run('04-launch-audit', 'skills')}", {}).get("desktop-fold"),
                         f"Best run with skills: {run_score('04-launch-audit', 'skills', best_run('04-launch-audit', 'skills'))}"),
        "T5_TABLE": check_table("05-motion-pass"),
        "T6_GALLERY": phone_gallery("06-booking-form"),
        **{f"T{k}_{c[0].upper()}": pct(tasks[t][c]["mean"]) for k, t in ((4, "04-launch-audit"), (5, "05-motion-pass"), (6, "06-booking-form")) for c in ("baseline", "skills")},
        "SKILLS_LIST": skills_list, "SKILLS_USED_RUNS": str(used_runs), "SKILLS_RUNS": str(len(skill_runs)), "SKILLS_DISTINCT": str(len(reads)),
        "VAL_ROWS": val_rows, "FIELD_SVG": field_svg, "N_COLS": str(len(cols)),
        "TOK_B": f"{tokens['baseline']:,}", "TOK_S": f"{tokens['skills']:,}", "SEC_B": str(seconds["baseline"]), "SEC_S": str(seconds["skills"]),
        "DATA_JSON": json.dumps(data, separators=(",", ":")).replace("</", "<\\/"),
    }
    template = (site / "template.html").read_text()
    out = re.sub(r"\{\{([A-Z0-9_]+)\}\}", lambda m: values[m.group(1)], template)
    (site / "index.html").write_text(out)
    print(f"built {site / 'index.html'}: {n_runs} runs, overall {overall}")


if __name__ == "__main__":
    main()
