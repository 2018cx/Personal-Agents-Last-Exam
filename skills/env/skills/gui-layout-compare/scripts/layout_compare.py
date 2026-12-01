#!/usr/bin/env python3
"""Score candidate pages against reference pages from their measured page structure, and map each page to 1 or 0.

    python3 layout_compare.py REFERENCE.json CANDIDATE.json [--threshold 0.70] [--ceiling CEILING] [--json] [--quiet]

Both files are written by layout_facts.py. Pages are paired by NAME; a NAME present on only one side is listed and
skipped.

Similarity. Thirteen structure facts can be compared: the top bar, the side rail, the columns, the content column,
the card grid, the list rows and the share of pictures (see layout_facts.py). Each counts the same. Only the
structures that at least one of the two pages has are compared:

    on both pages     agreement = 1 - |candidate - reference| / the larger of the two, floored at 0. For the content
                      start the divisor is at least 100 px, and for the picture share at least 0.10, so a small
                      difference in a margin or in a few small pictures does not count in full.
    on one page only  agreement 0: a side rail one page has and the other does not is a difference
    on neither        not compared
    a page            the mean agreement over the compared facts

Colours and type sizes are listed beside the facts but not scored: nearly every page agrees on them.

Floor and ceiling. The floor is what a blank page scores. It has none of the reference's structures, so it scores 0.
The ceiling (--ceiling, default 0.97) is how alike two real pages of the same type and different content usually
are, the best a faithful rebuild with its own content can expect. The normalized score puts the similarity between
the two: (similarity - floor) / (ceiling - floor), clipped to 0..1, so 0 is a blank page and 1 is as alike as two
real pages of one type. A reference that shows no content column, card grid or list is unscored.

1 or 0. A page is 1 when both hold:
  - its normalized score reaches --threshold (default 0.70);
  - no other reference page in the file scores higher than its own (a tie is allowed). Pages of one site share
    their frame, so a page can clear the threshold against the wrong reference; this second condition catches that.
The run is 1 only when every scored page is 1.
"""
import argparse
import json
import re
import sys

VERSION = 8
# The scored structure facts, in reading order: the frame, the content, the repeated blocks, the pictures.
# None is a structure the page does not have.
LAYOUT = [
    ("top_h", "top bar height", lambda f: f["top"]["h"] or None),
    ("side_w", "side rail width", lambda f: f["side"]["w"] or None),
    ("cols", "columns", lambda f: f["columns"]["n"] if f["columns"]["n"] >= 2 else None),
    ("col_w", "widest column", lambda f: f["columns"]["w"] if f["columns"]["n"] >= 2 else None),
    ("content_x", "content starts at", lambda f: f["content"]["x"] if f["content"] else None),
    ("content_w", "content width", lambda f: f["content"]["w"] if f["content"] else None),
    ("cards", "cards across", lambda f: f["cards"]["cols"] if f["cards"] else None),
    ("card_w", "card width", lambda f: f["cards"]["w"] if f["cards"] else None),
    ("card_h", "card height", lambda f: f["cards"]["h"] if f["cards"] else None),
    ("row_w", "list row width", lambda f: f["rows"]["w"] if f["rows"] else None),
    ("row_h", "list row height", lambda f: f["rows"]["h"] if f["rows"] else None),
    ("row_cells", "cells per row", lambda f: f["rows"]["cells"] if f["rows"] else None),
    ("pictures", "picture share", lambda f: f["pictures"] or None),
]
SCALE = {"content_x": 100, "pictures": 0.1}
# Listed, not scored.
STYLE = [
    ("top_bg", "top bar colour", lambda f: f["top"].get("bg")),
    ("page_bg", "page colour", lambda f: f["palette"].get("page_bg")),
    ("text", "text colour", lambda f: f["palette"].get("text")),
    ("body_px", "body text size", lambda f: f["type"].get("body_px")),
    ("heading_px", "heading size", lambda f: f["type"].get("heading_px")),
]
COLOURS = {"top_bg", "page_bg", "text"}
BLANK = {"top": {"h": 0}, "side": {"w": 0}, "columns": {"n": 1, "w": 0}, "content": None, "cards": None,
         "rows": None, "pictures": 0, "palette": {}, "type": {}}
THRESHOLD = 0.70
CEILING = 0.97


def rgb(s):
    if not isinstance(s, str):
        return None
    n = [float(x) for x in re.findall(r"[\d.]+", s)]
    if len(n) < 3 or (len(n) > 3 and n[3] == 0):  # fully transparent is not a colour: the page shows through
        return None
    return n[:3]


def agree(key, cand, ref):
    if key in COLOURS:
        a, b = rgb(cand), rgb(ref)
        if a is None or b is None:
            return None
        return max(0.0, 1 - sum((x - y) ** 2 for x, y in zip(a, b)) ** 0.5 / (255 * 3 ** 0.5))
    if cand is None and ref is None:
        return None
    if cand is None or ref is None:
        return 0.0
    big = max(abs(cand), abs(ref), SCALE.get(key, 0))
    return 1.0 if big == 0 else max(0.0, 1 - abs(cand - ref) / big)


def shows_layout(f):
    return bool(f.get("content") or f.get("cards") or f.get("rows"))


def similarity(cand, ref):
    """(similarity or None when the reference shows no content, per-fact rows, per-style rows); a fact neither page
    has gets agree None and is not compared"""
    rows, style = [], []
    for out, facts in ((rows, LAYOUT), (style, STYLE)):
        for k, label, get in facts:
            a = agree(k, get(cand), get(ref))
            out.append({"key": k, "label": label, "candidate": get(cand), "reference": get(ref),
                        "agree": None if a is None else round(a, 4)})
    compared = [r["agree"] for r in rows if r["agree"] is not None]
    if not shows_layout(ref) or not compared:
        return None, rows, style
    return round(sum(compared) / len(compared), 4), rows, style


def floor(ref):
    """the similarity of a blank page"""
    return similarity(BLANK, ref)[0]


def normalized(sim, flo, ceiling=CEILING):
    if sim is None or flo is None or ceiling <= flo:
        return None
    return round(max(0.0, min(1.0, (sim - flo) / (ceiling - flo))), 4)


def score_page(cand, ref, ceiling=CEILING):
    """(normalized score or None, similarity, floor, per-fact rows, per-style rows)"""
    s, rows, style = similarity(cand, ref)
    f = floor(ref)
    return normalized(s, f, ceiling), s, f, rows, style


def evaluate(ref, cand, threshold=THRESHOLD, ceiling=CEILING):
    """per-page report and the run's summary"""
    names = sorted(set(ref) & set(cand))
    report = {}
    for name in names:
        n_own, s, f, rows, style = score_page(cand[name], ref[name], ceiling)
        others = []
        for other in names:
            if other != name:
                v = score_page(cand[name], ref[other], ceiling)[0]
                if v is not None:
                    others.append((v, other))
        best = max(others) if others else None
        own_best = None if n_own is None else (best is None or n_own >= best[0])
        match = None if n_own is None else int(n_own >= threshold and bool(own_best))
        report[name] = {"normalized": n_own, "similarity": s, "floor": f, "ceiling": ceiling,
                        "best_other": None if best is None else {"reference": best[1], "normalized": best[0]},
                        "own_reference_is_best": own_best, "match": match, "rows": rows, "style": style,
                        "shots": {"reference": ref[name].get("shot"), "candidate": cand[name].get("shot")},
                        "urls": {"reference": ref[name].get("url"), "candidate": cand[name].get("url")}}
    scored = [n for n in names if report[n]["normalized"] is not None]
    matched = sum(1 for n in scored if report[n]["match"] == 1)
    summary = {"threshold": threshold, "ceiling": ceiling, "scored_pages": len(scored), "pages_at_1": matched,
               "run": int(bool(scored) and matched == len(scored)),
               "mean_normalized": (round(sum(report[n]["normalized"] for n in scored) / len(scored), 4)
                                   if scored else None),
               "identity_checked": len(scored) >= 2,
               "reference_only": sorted(set(ref) - set(cand)), "candidate_only": sorted(set(cand) - set(ref))}
    return report, summary


def show(key, v):
    if v is None:
        return "-"
    if key in COLOURS:
        m = rgb(v)
        return "#%02x%02x%02x" % tuple(int(x) for x in m) if m else "transparent"
    if key == "pictures":
        return "%d%%" % round(v * 100)
    if key == "side_w":
        return "%d left" % v if v > 0 else "%d right" % -v
    return f"{v + 0:g}"


def load(path):
    with open(path) as fh:
        d = json.load(fh)
    old = [n for n, f in d.items() if f.get("facts_version") != VERSION]
    if old:
        sys.exit(f"{path}: {', '.join(old)} measured by an older layout_facts.py; measure again")
    return d


def main():
    ap = argparse.ArgumentParser(description="Score candidate pages against reference pages.")
    ap.add_argument("reference", help="facts of the original pages (layout_facts.py output)")
    ap.add_argument("candidate", help="facts of the pages under test (layout_facts.py output)")
    ap.add_argument("--threshold", type=float, default=THRESHOLD, help="normalized score that a page at 1 reaches")
    ap.add_argument("--ceiling", type=float, default=CEILING, help="similarity of two real pages of one type")
    ap.add_argument("--json", action="store_true", help="print the full report as JSON")
    ap.add_argument("--quiet", action="store_true", help="one line per page, no fact table")
    a = ap.parse_args()
    report, summary = evaluate(load(a.reference), load(a.candidate), a.threshold, a.ceiling)
    if a.json:
        print(json.dumps({"pages": report, **summary}, indent=1))
        return
    for name, r in report.items():
        if r["normalized"] is None:
            print(f"\n{name}   unscored: the reference shows no content column, card grid or list")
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
        both_absent = []
        for row in r["rows"]:
            if row["agree"] is None:
                both_absent.append(row["label"])
                continue
            bar = "#" * round(row["agree"] * 20)
            c, r_ = show(row["key"], row["candidate"]), show(row["key"], row["reference"])
            print(f"   {row['label']:19} {c:>10} {r_:>10}  {row['agree'] * 100:4.0f}%  {bar}")
        if both_absent:
            print(f"   on neither page (not compared): {', '.join(both_absent)}")
        print("   style, not scored: " + "; ".join(
            f"{s['label']} {show(s['key'], s['candidate'])} / {show(s['key'], s['reference'])}" for s in r["style"]))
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
