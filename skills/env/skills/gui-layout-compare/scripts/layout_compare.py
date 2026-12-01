#!/usr/bin/env python3
"""Score candidate pages against reference pages from their measured layout facts, and map each page to 1 or 0.

    python3 layout_compare.py REFERENCE.json CANDIDATE.json [--threshold 0.70] [--ceiling 0.97] [--json] [--quiet]
                              [--min-facts 7]

Both files are written by layout_facts.py. Pages are paired by NAME; a NAME present on only one side is listed and
skipped.

Similarity. Every fact the reference page reports is compared, and each counts the same:

    a size         agreement = 1 - |candidate - reference| / the larger of the two, floored at 0
    a colour       agreement = 1 - the distance between the two RGB colours / the largest possible distance
    a missing fact 0, when the reference has it and the candidate does not (no header bar, no card grid ...)
    a page         the mean agreement over the reference's facts

A reference with fewer than --min-facts facts is reported as unscored: it did not render enough of itself to be a
reference.

Floor and ceiling. The floor is what a blank page in the reference's own background colour scores: it agrees on the
background and on nothing else. The ceiling (--ceiling, default 0.97) is how alike two real pages of the same type
and different content usually are, the best a faithful rebuild with its own content can expect. The normalized score
puts the similarity between the two: (similarity - floor) / (ceiling - floor), clipped to 0..1, so 0 is a blank page
and 1 is as alike as two real pages of one type.

1 or 0. A page is 1 when both hold:
  - its normalized score reaches --threshold (default 0.70);
  - it is most alike its own reference: its normalized score against its own reference is not below its normalized
    score against any other reference page in the file. Pages of one site share their header, fonts and colours,
    so a page can clear the threshold against the wrong reference; this second condition catches that.
The run is 1 only when every scored page is 1.
"""
import argparse
import json
import re

# The compared facts, in reading order: the frame, then the repeated blocks, then the type and the colours.
FACTS = [
    ("header", "header height", lambda f: (f.get("header") or {}).get("h")),
    ("content_x", "content starts at", lambda f: (f.get("content") or {}).get("x")),
    ("content_w", "content width", lambda f: (f.get("content") or {}).get("w")),
    ("cols", "cards across", lambda f: (f.get("grid") or {}).get("cols")),
    ("tile_w", "card width", lambda f: (f.get("grid") or {}).get("tile_w")),
    ("tile_h", "card height", lambda f: (f.get("grid") or {}).get("tile_h")),
    ("gap", "gap between cards", lambda f: (f.get("grid") or {}).get("gap")),
    ("row_w", "result row width", lambda f: (f.get("rows") or {}).get("tile_w")),
    ("row_h", "result row height", lambda f: (f.get("rows") or {}).get("tile_h")),
    ("body_px", "body text size", lambda f: (f.get("type") or {}).get("body_px")),
    ("heading_px", "heading size", lambda f: (f.get("type") or {}).get("heading_px")),
    ("header_bg", "header colour", lambda f: (f.get("header") or {}).get("bg")),
    ("page_bg", "page colour", lambda f: (f.get("palette") or {}).get("page_bg")),
    ("text", "text colour", lambda f: (f.get("palette") or {}).get("text")),
]
COLOURS = {"header_bg", "page_bg", "text"}
MIN_FACTS = 7
THRESHOLD = 0.70
CEILING = 0.97


def rgb(s):
    if not isinstance(s, str):
        return None
    n = [float(x) for x in re.findall(r"[\d.]+", s)]
    if len(n) < 3:
        return None
    if len(n) > 3 and n[3] == 0:  # fully transparent is not a colour: the page shows through
        return None
    return n[:3]


def present(key, v):
    """whether a measured value counts as reported (a transparent colour does not)"""
    if v is None:
        return False
    if key in COLOURS:
        return rgb(v) is not None
    return isinstance(v, (int, float))


def agree(key, cand, ref):
    if not present(key, cand) or not present(key, ref):
        return None
    if key in COLOURS:
        a, b = rgb(cand), rgb(ref)
        far = sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5
        return max(0.0, 1 - far / (255 * 3 ** 0.5))
    big = max(abs(cand), abs(ref))
    if big == 0:
        return 1.0
    return max(0.0, 1 - abs(cand - ref) / big)


def similarity(cand, ref, min_facts=MIN_FACTS):
    """(similarity or None when the reference is too thin, per-fact rows, number of reference facts)"""
    rows, got = [], []
    for key, label, get in FACTS:
        c, r = get(cand), get(ref)
        if not present(key, r):
            rows.append({"key": key, "label": label, "candidate": c, "reference": r, "agree": None})
            continue
        a = agree(key, c, r)
        a = 0.0 if a is None else a
        rows.append({"key": key, "label": label, "candidate": c, "reference": r, "agree": round(a, 4)})
        got.append(a)
    if len(got) < min_facts:
        return None, rows, len(got)
    return round(sum(got) / len(got), 4), rows, len(got)


def floor(ref, min_facts=MIN_FACTS):
    """the similarity of a blank page in the reference's own background colour"""
    blank = {"palette": {"page_bg": (ref.get("palette") or {}).get("page_bg")}}
    return similarity(blank, ref, min_facts)[0]


def normalized(sim, flo, ceiling=CEILING):
    if sim is None or flo is None or ceiling <= flo:
        return None
    return round(max(0.0, min(1.0, (sim - flo) / (ceiling - flo))), 4)


def score_page(cand, ref, min_facts=MIN_FACTS, ceiling=CEILING):
    """(normalized score or None, similarity, floor, per-fact rows, number of reference facts)"""
    s, rows, n = similarity(cand, ref, min_facts)
    f = floor(ref, min_facts)
    return normalized(s, f, ceiling), s, f, rows, n


def evaluate(ref, cand, threshold=THRESHOLD, ceiling=CEILING, min_facts=MIN_FACTS):
    """per-page report and the run's summary"""
    names = sorted(set(ref) & set(cand))
    report = {}
    for name in names:
        n_own, s, f, rows, n = score_page(cand[name], ref[name], min_facts, ceiling)
        others = []
        for other in names:
            if other == name:
                continue
            v = score_page(cand[name], ref[other], min_facts, ceiling)[0]
            if v is not None:
                others.append((v, other))
        best = max(others) if others else None
        own_best = None if n_own is None else (best is None or n_own >= best[0])
        match = None if n_own is None else int(n_own >= threshold and bool(own_best))
        report[name] = {"normalized": n_own, "similarity": s, "floor": f, "ceiling": ceiling, "facts": n,
                        "best_other": None if best is None else {"reference": best[1], "normalized": best[0]},
                        "own_reference_is_best": own_best, "match": match, "rows": rows}
    scored = [n for n in names if report[n]["normalized"] is not None]
    matched = sum(1 for n in scored if report[n]["match"] == 1)
    summary = {"threshold": threshold, "ceiling": ceiling, "scored_pages": len(scored), "pages_at_1": matched,
               "run": int(bool(scored) and matched == len(scored)),
               "mean_normalized": (round(sum(report[n]["normalized"] for n in scored) / len(scored), 4)
                                   if scored else None),
               "identity_checked": len(scored) >= 2,
               "reference_only": sorted(set(ref) - set(cand)), "candidate_only": sorted(set(cand) - set(ref))}
    return report, summary


def short(v):
    if v is None:
        return "-"
    if isinstance(v, str):
        m = rgb(v)
        if m:
            return "#%02x%02x%02x" % tuple(int(x) for x in m)
        return "transparent" if v.startswith("rgb") else v[:12]
    return f"{v:g}"


def load(path):
    with open(path) as fh:
        return json.load(fh)


def main():
    ap = argparse.ArgumentParser(description="Score candidate pages against reference pages.")
    ap.add_argument("reference", help="facts of the original pages (layout_facts.py output)")
    ap.add_argument("candidate", help="facts of the pages under test (layout_facts.py output)")
    ap.add_argument("--threshold", type=float, default=THRESHOLD, help="normalized score that a page at 1 reaches")
    ap.add_argument("--ceiling", type=float, default=CEILING, help="similarity of two real pages of one type")
    ap.add_argument("--min-facts", type=int, default=MIN_FACTS)
    ap.add_argument("--json", action="store_true", help="print the full report as JSON")
    ap.add_argument("--quiet", action="store_true", help="one line per page, no fact table")
    a = ap.parse_args()
    report, summary = evaluate(load(a.reference), load(a.candidate), a.threshold, a.ceiling, a.min_facts)
    if a.json:
        print(json.dumps({"pages": report, **summary}, indent=1))
        return
    for name, r in report.items():
        if r["normalized"] is None:
            print(f"\n{name}   unscored: the reference reported {r['facts']} facts")
            continue
        best = r["best_other"]
        why = "" if r["own_reference_is_best"] or best is None else f", but more alike {best['reference']}"
        print(f"\n{name}   normalized {r['normalized']:.2f}  (similarity {r['similarity']:.3f}, floor {r['floor']:.3f},"
              f" ceiling {r['ceiling']:.2f}{why})  ->  {r['match']}")
        if best is not None:
            print(f"   most alike other reference: {best['reference']} {best['normalized']:.2f}")
        if a.quiet:
            continue
        print(f"   {'fact':19} {'candidate':>10} {'reference':>10}  agree")
        for row in r["rows"]:
            if row["agree"] is None:
                continue
            bar = "#" * round(row["agree"] * 20)
            print(f"   {row['label']:19} {short(row['candidate']):>10} {short(row['reference']):>10}"
                  f"  {row['agree'] * 100:4.0f}%  {bar}")
    for k in ("reference_only", "candidate_only"):
        if summary[k]:
            print(f"\n{k.replace('_', ' ')} (not compared): {', '.join(summary[k])}")
    if not summary["identity_checked"]:
        print("\nonly one scored page: whether it is most alike its own reference could not be checked")
    print(f"\nmean normalized {summary['mean_normalized'] if summary['mean_normalized'] is not None else '-'}"
          f" over {summary['scored_pages']} scored page(s)")
    print(f"pages at 1 (normalized >= {summary['threshold']:.2f} and most alike their own reference):"
          f" {summary['pages_at_1']}/{summary['scored_pages']}  ->  {summary['run']}")


if __name__ == "__main__":
    main()
