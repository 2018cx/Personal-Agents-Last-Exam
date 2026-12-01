#!/usr/bin/env python3
"""Write a report page that shows each reference page next to its candidate page, with the layout scores.

    python3 layout_report.py REFERENCE.json CANDIDATE.json OUT_DIR [--title TITLE] [--threshold 0.70]
                             [--ceiling 0.97]

Both files are written by layout_facts.py, with --shots so that the page can show the two sides' pictures. OUT_DIR
gets index.html and a shots/ folder with copies of the pictures. Open index.html in a browser, or serve OUT_DIR with
any static file server; the page loads nothing from elsewhere.

From the top, the page shows:
  - the verdict: whether the control test passed, so whether the scores can be reported, and the run's 1 or 0;
  - every page between its floor and its ceiling, with the threshold;
  - one card per page: the reference and the candidate side by side, scrolling together; the 1 or 0; the structure
    facts of both sides with their agreement; and, folded, the colours and type sizes, which are not scored;
  - the control test: every candidate page against every reference page.

A file:// page is shown by its file name only, so local paths do not end up in the report.
"""
import argparse
import datetime
import html
import json
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from control_test import control  # noqa: E402
from layout_compare import CEILING, THRESHOLD, evaluate, load, show  # noqa: E402

E = html.escape

CSS = """
:root{--plane:#ebe9e4;--card:#fcfcfb;--ink:#0b0b0b;--ink2:#52514e;--muted:#898781;--grid:#e1e0d9;--track:#e9e8e3;
--series:#2a78d6;--good:#0a6b0a;--bad:#9c2020;--warn:#7a5200;
--shadow:0 1px 2px rgba(20,19,15,.05),0 10px 26px -16px rgba(20,19,15,.18)}
*{box-sizing:border-box}
body{margin:0;background:var(--plane);color:var(--ink);font:14.5px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",
system-ui,sans-serif}
a{color:inherit}
.wrap{max-width:1240px;margin:0 auto;padding:28px 24px 64px}
.micro{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);font-weight:650}
.head{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin:0 0 18px}
.head h1{font-size:17px;margin:2px 0 0;font-weight:700}
.head .meta{font-size:12.5px;color:var(--ink2);text-align:right}
.card{background:var(--card);border-radius:12px;box-shadow:var(--shadow);padding:20px 22px;margin:0 0 18px}
.hero{display:grid;grid-template-columns:1.55fr 1fr;gap:18px;margin:0 0 18px}
.hero .card{margin:0}
.big{font-size:60px;font-weight:750;letter-spacing:-.03em;line-height:1;margin:10px 0 10px}
.big.good{color:var(--good)}.big.bad{color:var(--bad)}.big.warn{color:var(--warn)}
.lede{font-size:16px;margin:0 0 6px;font-weight:600}
.note{font-size:12.5px;color:var(--ink2);margin:6px 0 0}
.kpis{display:grid;grid-template-columns:1fr 1fr;gap:16px 18px}
.kpi .num{font-size:32px;font-weight:720;letter-spacing:-.02em;line-height:1.1;margin-top:4px}
.kpi .sub{font-size:12.5px;color:var(--ink2)}
.chip{display:inline-flex;align-items:center;gap:5px;border-radius:999px;padding:2px 10px;font-size:12.5px;
font-weight:650;white-space:nowrap}
.chip.good{color:var(--good);background:color-mix(in srgb,var(--good) 14%,var(--card))}
.chip.bad{color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--card))}
.chip.warn{color:var(--warn);background:color-mix(in srgb,var(--warn) 14%,var(--card))}
.chip.plain{color:var(--ink2);background:var(--track)}
h2{font-size:16px;margin:0 0 4px}
.chart svg{display:block;width:100%;height:auto}
.chart text{font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;fill:var(--muted)}
.chart text.name{fill:var(--ink);font-size:13px}
.chart text.val{fill:var(--ink);font-size:13px;font-weight:650}
.page-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 14px}
.page-head h3{font-size:17px;margin:0 8px 0 0}
.page-head .score{font-size:32px;font-weight:720;letter-spacing:-.02em;margin-left:auto;line-height:1}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 16px}
.pane{border:1px solid var(--grid);border-radius:8px;overflow:hidden;background:#fff;min-width:0}
.cap{display:flex;justify-content:space-between;gap:10px;padding:8px 12px;border-bottom:1px solid var(--grid);
font-size:12.5px;color:var(--ink2)}
.cap b{color:var(--ink);font-weight:650}
.cap span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.scroll{height:560px;overflow-y:auto}
.scroll img{display:block;width:100%}
.noshot{height:200px;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:12.5px}
table{width:100%;border-collapse:collapse}
.facts th,.matrix th{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);text-align:left;
font-weight:650;padding:8px 10px;border-bottom:1px solid var(--grid)}
.facts td{padding:9px 10px;border-bottom:1px solid var(--grid);font-size:13px;color:var(--ink2)}
.facts td:first-child{color:var(--ink);font-weight:600}
.facts td.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.facts tr.absent td{color:var(--muted);font-weight:400}
.meter{display:flex;align-items:center;gap:10px}
.meter .track{flex:1;height:8px;border-radius:4px;background:var(--track);position:relative;min-width:80px}
.meter .track i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:var(--series)}
.meter span{width:36px;text-align:right;font-variant-numeric:tabular-nums;color:var(--ink)}
details{margin-top:12px}
summary{cursor:pointer;color:var(--ink2);font-size:12.5px;font-weight:600}
.style-list{font-size:13px;color:var(--ink2);margin:8px 0 0;padding-left:18px}
.matrix td{text-align:center;padding:8px 6px;font-size:12.5px;font-variant-numeric:tabular-nums;
border:2px solid var(--card)}
.matrix td.own{outline:2px solid var(--ink);outline-offset:-3px}
.matrix th.row{text-align:right;white-space:nowrap}
.how{font-size:13px;color:var(--ink2);padding-left:18px;margin:8px 0 0}
.matrix-wrap{overflow-x:auto}
.how li{margin:0 0 6px}
@media (max-width:760px){
.wrap{padding:18px 12px 48px}.hero,.pair,.kpis{grid-template-columns:1fr}.big{font-size:44px}
.head .meta{text-align:left}.scroll{height:420px}.meter .track{display:none}.facts td,.facts th{padding:8px 6px}}
"""

SYNC = """
for (const pair of document.querySelectorAll('.pair')) {
  const panes = [...pair.querySelectorAll('.scroll')];
  let busy = false;
  for (const p of panes) p.addEventListener('scroll', () => {
    if (busy) return;
    busy = true;
    const f = p.scrollTop / Math.max(1, p.scrollHeight - p.clientHeight);
    for (const q of panes) if (q !== p) q.scrollTop = f * (q.scrollHeight - q.clientHeight);
    requestAnimationFrame(() => { busy = false; });
  });
}
"""


def where(url):
    if not url:
        return ""
    if url.startswith("file://"):
        return "file " + os.path.basename(url)
    return url


def pane(label, url, shot):
    cap = f'<div class="cap"><b>{E(label)}</b><span title="{E(where(url))}">{E(where(url))}</span></div>'
    if not shot:
        return f'<div class="pane">{cap}<div class="noshot">no picture: measured without --shots</div></div>'
    return (f'<div class="pane">{cap}<div class="scroll"><img src="{E(shot)}" loading="lazy" '
            f'alt="{E(label)} page"></div></div>')


def chart(report, threshold):
    rows = sorted(((n, r) for n, r in report.items() if r["normalized"] is not None),
                  key=lambda x: -x[1]["normalized"])
    left, right, top, row_h, width = 170, 150, 34, 40, 1180
    plot = width - left - right
    x = lambda v: left + v * plot
    height = top + row_h * len(rows) + 46
    out = [f'<svg viewBox="0 0 {width} {height}" role="img" aria-label="Each page between its floor and ceiling">']
    for t in (0, 0.25, 0.5, 0.75, 1):
        out.append(f'<line x1="{x(t):.1f}" x2="{x(t):.1f}" y1="{top - 8}" y2="{top + row_h * len(rows) - 8}" '
                   f'stroke="#e1e0d9"/><text x="{x(t):.1f}" y="{top - 14}" text-anchor="middle">{t:.2f}</text>')
    out.append(f'<text x="{width - right + 16}" y="{top - 14}">normalized</text>')
    for i, (name, r) in enumerate(rows):
        cy = top + i * row_h + row_h / 2 - 6
        f, c, s = r["floor"], r["ceiling"], r["similarity"]
        xt = x(f + threshold * (c - f))
        tip = (f"{name}: similarity {s:.3f}, floor {f:.3f}, ceiling {c:.2f}, normalized {r['normalized']:.2f}, "
               f"{r['match']}")
        out.append(f'<g><title>{E(tip)}</title>'
                   f'<text class="name" x="{left - 14}" y="{cy + 4:.1f}" text-anchor="end">{E(name)}</text>'
                   f'<rect x="{x(f):.1f}" y="{cy - 4:.1f}" width="{x(c) - x(f):.1f}" height="8" rx="4" fill="#e9e8e3"/>'
                   f'<line x1="{x(f):.1f}" x2="{x(f):.1f}" y1="{cy - 8:.1f}" y2="{cy + 8:.1f}" stroke="#898781" '
                   f'stroke-width="2"/><line x1="{x(c):.1f}" x2="{x(c):.1f}" y1="{cy - 8:.1f}" y2="{cy + 8:.1f}" '
                   f'stroke="#898781" stroke-width="2"/><line x1="{xt:.1f}" x2="{xt:.1f}" y1="{cy - 10:.1f}" '
                   f'y2="{cy + 10:.1f}" stroke="#52514e" stroke-width="1.5" stroke-dasharray="3 2"/>'
                   f'<circle cx="{x(s):.1f}" cy="{cy:.1f}" r="6.5" fill="#2a78d6" stroke="#fcfcfb" stroke-width="2"/>'
                   f'<text class="val" x="{width - right + 16}" y="{cy + 4:.1f}">{r["normalized"]:.2f}</text>'
                   f'<text x="{width - right + 58}" y="{cy + 4:.1f}" fill="{"#0a6b0a" if r["match"] else "#9c2020"}" '
                   f'style="fill:{"#0a6b0a" if r["match"] else "#9c2020"};font-weight:650">'
                   f'{"✓ 1" if r["match"] else "✕ 0"}</text></g>')
    ky = top + row_h * len(rows) + 18
    out.append(f'<g><line x1="{left}" x2="{left}" y1="{ky - 7}" y2="{ky + 7}" stroke="#898781" stroke-width="2"/>'
               f'<text x="{left + 8}" y="{ky + 4}">floor: a blank page</text>'
               f'<rect x="{left + 150}" y="{ky - 4}" width="40" height="8" rx="4" fill="#e9e8e3"/>'
               f'<text x="{left + 198}" y="{ky + 4}">range</text>'
               f'<circle cx="{left + 262}" cy="{ky}" r="6" fill="#2a78d6"/>'
               f'<text x="{left + 274}" y="{ky + 4}">similarity</text>'
               f'<line x1="{left + 360}" x2="{left + 360}" y1="{ky - 8}" y2="{ky + 8}" stroke="#52514e" '
               f'stroke-width="1.5" stroke-dasharray="3 2"/><text x="{left + 368}" y="{ky + 4}">threshold '
               f'{threshold:.2f}</text><line x1="{left + 470}" x2="{left + 470}" y1="{ky - 7}" y2="{ky + 7}" '
               f'stroke="#898781" stroke-width="2"/><text x="{left + 478}" y="{ky + 4}">ceiling</text></g>')
    out.append("</svg>")
    return "".join(out)


def facts_table(r):
    rows, absent = [], []
    for row in r["rows"]:
        if row["agree"] is None:
            absent.append(row["label"])
            continue
        rows.append(f'<tr><td>{E(row["label"])}</td><td class="num">{E(show(row["key"], row["reference"]))}</td>'
                    f'<td class="num">{E(show(row["key"], row["candidate"]))}</td><td><div class="meter">'
                    f'<div class="track"><i style="width:{row["agree"] * 100:.0f}%"></i></div>'
                    f'<span>{row["agree"] * 100:.0f}%</span></div></td></tr>')
    if absent:
        rows.append(f'<tr class="absent"><td colspan="4">On neither page, so not compared: '
                    f'{E(", ".join(absent))}</td></tr>')
    style = "".join(f'<li>{E(s["label"])}: reference {E(show(s["key"], s["reference"]))}, '
                    f'candidate {E(show(s["key"], s["candidate"]))}</li>' for s in r["style"])
    return (f'<table class="facts"><thead><tr><th>Structure</th><th>Reference</th><th>Candidate</th>'
            f'<th>Agreement</th></tr></thead><tbody>{"".join(rows)}</tbody></table>'
            f'<details><summary>Colours and type sizes (not scored)</summary><ul class="style-list">{style}</ul>'
            f"</details>")


def matrix(t):
    names = t["scored"]
    if not t["matrix"]:
        return ""
    vals = [v for c in names for v in t["matrix"][c].values() if v is not None]
    hi = max(vals) if vals else 1

    def cell(c, r):
        v = t["matrix"][c][r]
        if v is None:
            return '<td style="color:#898781">-</td>'
        k = v / hi if hi else 0
        bg = f"color-mix(in srgb, #2a78d6 {round(8 + 80 * k)}%, #fcfcfb)"
        ink = "#fff" if k > 0.6 else "#0b0b0b"
        return f'<td class="{"own" if c == r else ""}" style="background:{bg};color:{ink}">{v:.2f}</td>'
    head = "".join(f"<th>{E(n)}</th>" for n in names)
    body = "".join(f'<tr><th class="row">{E(c)}</th>{"".join(cell(c, r) for r in names)}</tr>' for c in names)
    return (f'<div class="matrix-wrap"><table class="matrix"><thead><tr><th class="row">candidate \\ reference</th>'
            f"{head}</tr></thead><tbody>{body}</tbody></table></div>")


def build(ref_path, cand_path, out_dir, title, threshold, ceiling):
    ref, cand = load(ref_path), load(cand_path)
    report, summary = evaluate(ref, cand, threshold, ceiling)
    t = control(ref, cand, ceiling)
    os.makedirs(os.path.join(out_dir, "shots"), exist_ok=True)

    def copy(side, path):
        if not path:
            return None
        base = os.path.dirname(os.path.abspath(ref_path if side == "ref" else cand_path))
        src = os.path.join(base, path)
        if not os.path.exists(src):
            return None
        dest = f"shots/{side}-{os.path.basename(path)}"
        shutil.copyfile(src, os.path.join(out_dir, dest))
        return dest

    n = summary["scored_pages"]
    k = summary["pages_at_1"]
    wins = len(t["wins"])
    if t["status"] == "pass":
        big, cls = str(summary["run"]), "good" if summary["run"] else "bad"
        lede = f"The control test passed, so the scores can be reported. {k} of {n} pages are 1."
        note = ("The run is 1 only when every page is 1." if not summary["run"] else
                "Every page reaches the threshold and is most alike its own reference.")
    elif t["status"] == "fail":
        big, cls = "Not run", "warn"
        lede = (f"The control test failed: only {wins} of {n} candidate pages score highest against their own "
                f"reference, and 80% are needed.")
        note = "The scores cannot tell these pages apart, so they are shown for information only."
    else:
        big, cls = "Not run", "warn"
        lede = f"The control test needs at least 3 page types, and {n} were measured."
        note = "The scores are shown for information only."
    mean = summary["mean_normalized"]
    kpis = [("Pages at 1", f"{k}/{n}", f"threshold {threshold:.2f}"),
            ("Mean normalized", "-" if mean is None else f"{mean:.2f}", "0 = blank page, 1 = ceiling"),
            ("Control test", "-" if t["status"] == "too_few" else f"{wins}/{n}", "own reference strictly best"),
            ("Ceiling", f"{ceiling:.2f}", "two real pages of one type")]
    kpi_html = "".join(f'<div class="kpi"><div class="micro">{E(a)}</div><div class="num">{E(b)}</div>'
                       f'<div class="sub">{E(c)}</div></div>' for a, b, c in kpis)
    cards = []
    for name in [x for x in ref if x in report]:
        r = report[name]
        if r["normalized"] is None:
            cards.append(f'<section class="card"><div class="page-head"><h3>{E(name)}</h3><span class="chip plain">'
                         f"unscored: the reference shows no content column, card grid or list</span></div></section>")
            continue
        chips = [f'<span class="chip {"good" if r["match"] else "bad"}">{"✓ 1" if r["match"] else "✕ 0"}</span>']
        if r["own_reference_is_best"] is False:
            chips.append(f'<span class="chip warn">! more alike {E(r["best_other"]["reference"])} '
                         f'({r["best_other"]["normalized"]:.2f})</span>')
        if r["normalized"] < threshold:
            chips.append(f'<span class="chip plain">below {threshold:.2f}</span>')
        shots = {s: copy(s, r["shots"]["reference" if s == "ref" else "candidate"]) for s in ("ref", "app")}
        cards.append(
            f'<section class="card" id="{E(name)}"><div class="page-head"><h3>{E(name)}</h3>{"".join(chips)}'
            f'<span class="score">{r["normalized"]:.2f}</span></div>'
            f'<div class="pair">{pane("Reference", r["urls"]["reference"], shots["ref"])}'
            f'{pane("Candidate", r["urls"]["candidate"], shots["app"])}</div>'
            f'<div class="micro" style="margin:0 0 6px">similarity {r["similarity"]:.3f} · floor {r["floor"]:.3f} · '
            f'ceiling {r["ceiling"]:.2f}</div>{facts_table(r)}</section>')
    ties = f'<p class="note">Tied, as page types that share one layout do: {E("; ".join(t["ties"]))}</p>' \
        if t["ties"] else ""
    control_html = "" if t["status"] == "too_few" else (
        f'<section class="card"><h2>Control test: {wins} of {n} pages score highest against their own reference</h2>'
        f'<p class="note">Normalized score of every candidate page (row) against every reference page (column); the '
        f'outlined cells are the right pairings. It passes at 80%.</p>{matrix(t)}{ties}</section>')
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><style>{CSS}</style></head><body><div class="wrap">
<div class="head"><div><div class="micro">Layout comparison · pale-env:gui-layout-compare</div>
<h1>{E(title)}</h1></div>
<div class="meta">{n} page pair(s) · built {E(stamp)}</div></div>
<div class="hero"><section class="card"><div class="micro">Verdict</div><div class="big {cls}">{E(big)}</div>
<p class="lede">{E(lede)}</p><p class="note">{E(note)}</p></section>
<section class="card"><div class="kpis">{kpi_html}</div></section></div>
<section class="card chart"><h2>{k} of {n} pages reach the threshold</h2><p class="note">Each row runs from the
floor (a blank page) to the ceiling (two real pages of one type); the dot is the page's similarity, and the number on
the right is its normalized score.</p>{chart(report, threshold)}</section>
{"".join(cards)}
{control_html}
<section class="card"><details><summary>How the score works</summary><ul class="how">
<li>Up to thirteen structure facts are compared: the top bar, a side rail, the columns, the content column, the card
grid, the list rows and the share of pictures. Only the structures that at least one of the two pages has count.</li>
<li>A structure on both pages agrees by 1 - |candidate - reference| / the larger of the two; one that only one page
has agrees 0. The similarity is the mean.</li>
<li>The floor is what a blank page scores, 0; the ceiling is how alike two real pages of one type are. The normalized
score is (similarity - floor) / (ceiling - floor), clipped to 0..1.</li>
<li>A page is 1 when its normalized score reaches the threshold and no other reference scores higher than its own.
The run is 1 when every page is 1.</li>
<li>The scores are reported only when the control test passes: at least 80% of the candidate pages must score
highest against their own reference.</li></ul></details></section>
</div><script>{SYNC}</script></body></html>
"""
    with open(os.path.join(out_dir, "index.html"), "w") as fh:
        fh.write(page)
    return os.path.join(out_dir, "index.html")


def main():
    ap = argparse.ArgumentParser(description="Write a side-by-side report page of a layout comparison.")
    ap.add_argument("reference")
    ap.add_argument("candidate")
    ap.add_argument("out_dir")
    ap.add_argument("--title", default="Reference and candidate pages")
    ap.add_argument("--threshold", type=float, default=THRESHOLD)
    ap.add_argument("--ceiling", type=float, default=CEILING)
    a = ap.parse_args()
    print("wrote", build(a.reference, a.candidate, a.out_dir, a.title, a.threshold, a.ceiling))


if __name__ == "__main__":
    main()
