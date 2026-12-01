#!/usr/bin/env python3
"""Score candidate pages against reference pages from their measured layout facts, one number per page.

    python3 layout_compare.py REFERENCE.json CANDIDATE.json [--threshold 0.90] [--json] [--quiet] [--min-facts 7]

Both files are written by layout_facts.py. Pages are paired by NAME; a NAME present on only one side is listed
and skipped. Every fact is a number, so the score is the plainest one available:

    a size         agreement = 1 - |candidate - reference| / the larger of the two, floored at 0
    a colour       agreement = 1 - the distance between the two RGB colours / the largest possible distance
    a page         the mean agreement over the facts both sides reported

1.00 means the page is laid out to the same measurements as the reference; 0.90 means the measurements agree to
within about a tenth on average. The table shows which fact costs what. There is no weighting and nothing to tune.

A page with fewer than --min-facts facts on both sides is reported as unscored rather than as similar: the few
facts every modern page shares (body text size, dark text on white, a centred column) would otherwise make any
two pages look alike.

Each scored page is also mapped to 1 or 0: 1 when its similarity reaches --threshold (default 0.90, measurements
that agree to within about a tenth on average), 0 below it. The run is 1 only when every scored page is 1.
control_test.py reports whether the threshold separates right pairings from wrong ones on the pages measured.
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
THRESHOLD = 0.90


def rgb(s):
    if not isinstance(s, str):
        return None
    n = [float(x) for x in re.findall(r"[\d.]+", s)]
    if len(n) < 3:
        return None
    if len(n) > 3 and n[3] == 0:  # fully transparent is not a colour: the page shows through
        return None
    return n[:3]


def agree(key, cand, ref):
    if cand is None or ref is None:
        return None
    if key in COLOURS:
        a, b = rgb(cand), rgb(ref)
        if not a or not b:
            return None
        far = sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5
        return max(0.0, 1 - far / (255 * 3 ** 0.5))
    if not isinstance(cand, (int, float)) or not isinstance(ref, (int, float)):
        return None
    big = max(abs(cand), abs(ref))
    if big == 0:
        return 1.0
    return max(0.0, 1 - abs(cand - ref) / big)


def score_page(cand, ref, min_facts=MIN_FACTS):
    """(similarity or None when unscored, per-fact rows, number of facts compared)"""
    rows, got = [], []
    for key, label, get in FACTS:
        c, r = get(cand), get(ref)
        a = agree(key, c, r)
        rows.append({"key": key, "label": label, "candidate": c, "reference": r,
                     "agree": None if a is None else round(a, 4)})
        if a is not None:
            got.append(a)
    if len(got) < min_facts:
        return None, rows, len(got)
    return round(sum(got) / len(got), 4), rows, len(got)


def short(v):
    if v is None:
        return "-"
    if isinstance(v, str):
        m = rgb(v)
        return "#%02x%02x%02x" % tuple(int(x) for x in m) if m else v[:12]
    return f"{v:g}"


def load(path):
    with open(path) as fh:
        return json.load(fh)


def main():
    ap = argparse.ArgumentParser(description="Score candidate pages against reference pages.")
    ap.add_argument("reference", help="facts of the original pages (layout_facts.py output)")
    ap.add_argument("candidate", help="facts of the pages under test (layout_facts.py output)")
    ap.add_argument("--json", action="store_true", help="print the full report as JSON")
    ap.add_argument("--quiet", action="store_true", help="one line per page, no fact table")
    ap.add_argument("--min-facts", type=int, default=MIN_FACTS)
    ap.add_argument("--threshold", type=float, default=THRESHOLD, help="similarity that maps a page to 1")
    a = ap.parse_args()
    ref, cand = load(a.reference), load(a.candidate)
    names = sorted(set(ref) & set(cand))
    report = {}
    for name in names:
        s, rows, n = score_page(cand[name], ref[name], a.min_facts)
        report[name] = {"similarity": s, "match": None if s is None else int(s >= a.threshold), "facts_compared": n,
                        "facts": rows}
    scored = [report[n]["similarity"] for n in names if report[n]["similarity"] is not None]
    overall = round(sum(scored) / len(scored), 4) if scored else None
    matched = sum(1 for n in names if report[n]["match"] == 1)
    all_match = int(bool(scored) and matched == len(scored))
    only = {"reference_only": sorted(set(ref) - set(cand)), "candidate_only": sorted(set(cand) - set(ref))}
    if a.json:
        print(json.dumps({"pages": report, "threshold": a.threshold, "pages_matching": matched, "scored_pages": len(scored),
                          "all_match": all_match, "mean_similarity": overall, **only}, indent=1))
        return
    for name in names:
        r = report[name]
        sim = "unscored" if r["similarity"] is None else f"{r['similarity']:.3f}  ->  {r['match']}"
        print(f"\n{name}   similarity {sim}  over {r['facts_compared']} facts")
        if a.quiet:
            continue
        print(f"   {'fact':19} {'candidate':>10} {'reference':>10}  agree")
        for row in r["facts"]:
            if row["agree"] is None:
                continue
            bar = "#" * round(row["agree"] * 20)
            print(f"   {row['label']:19} {short(row['candidate']):>10} {short(row['reference']):>10}"
                  f"  {row['agree'] * 100:4.0f}%  {bar}")
    for k, v in only.items():
        if v:
            print(f"\n{k.replace('_', ' ')} (not compared): {', '.join(v)}")
    print(f"\nmean similarity {overall if overall is not None else '-'} over {len(scored)} scored page(s)"
          f" of {len(names)} paired")
    print(f"pages at or above {a.threshold:.2f}: {matched}/{len(scored)}  ->  {all_match}")


if __name__ == "__main__":
    main()
