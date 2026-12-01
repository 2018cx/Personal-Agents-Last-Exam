#!/usr/bin/env python3
"""Check that the layout score recognises the page it is scoring, before any score is reported.

    python3 control_test.py REFERENCE.json CANDIDATE.json [--pass-share 0.8] [--threshold 0.70] [--ceiling 0.97]
                            [--min-facts 7]

Every candidate page is scored against every reference page, not only its own, with the normalized score of
layout_compare.py. The question is whether a candidate scores highest against the reference it was built from, or
higher against some other page. A score that cannot tell those apart is not measuring similarity, whatever its
value.

The test needs at least three scored page pairs of different page types (home, search results, a detail page,
and so on). Two page types that share one layout (an outbound and a return flight list, say) are expected to
tie with each other; ties are listed apart and do not count as wins. The test passes when the own reference is
the strict best for at least --pass-share of the candidate pages.

It also checks the threshold of layout_compare.py on the same pairs: how many right pairings reach it and how
many wrong ones do (pairs that tie at the top, the shared layouts above, are left out), and the band between the
highest wrong pairing and the lowest right one, where any threshold separates the two on these pages.

Exit status: 0 when the test passes, 1 when it fails, 2 when there are too few scored pages to test.
"""
import argparse
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout_compare import CEILING, MIN_FACTS, THRESHOLD, load, score_page  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description="Control test for the layout score.")
    ap.add_argument("reference")
    ap.add_argument("candidate")
    ap.add_argument("--pass-share", type=float, default=0.8)
    ap.add_argument("--min-facts", type=int, default=MIN_FACTS)
    ap.add_argument("--threshold", type=float, default=THRESHOLD, help="the threshold to check")
    ap.add_argument("--ceiling", type=float, default=CEILING)
    a = ap.parse_args()
    ref, cand = load(a.reference), load(a.candidate)
    names = sorted(set(ref) & set(cand))
    sim = lambda c, r: score_page(cand[c], ref[r], a.min_facts, a.ceiling)[0]
    scored = [n for n in names if sim(n, n) is not None]
    unscored = [n for n in names if n not in scored]
    if unscored:
        print("not scored (too few facts measured on one side):", ", ".join(unscored))
    if len(scored) < 3:
        print(f"only {len(scored)} scored page pair(s): at least 3 page types are needed to run the control test")
        sys.exit(2)
    w = max(24, max(len(n) for n in scored) + 2)
    head = "candidate \\ reference"
    print(f"\n{head:{w}}" + "".join(f"{n[:9]:>10}" for n in scored))
    wins, ties, diag, off, off_untied = [], [], [], [], []
    for c in scored:
        # a cross pair with too few shared facts is not comparable: shown as "-" and left out of every figure
        vals = [sim(c, r) for r in scored]
        print(f"{c:{w}}" + "".join(f"{v:>10.3f}" if v is not None else f"{'-':>10}" for v in vals))
        mine = vals[scored.index(c)]
        others = [v for r, v in zip(scored, vals) if r != c and v is not None]
        diag.append(mine)
        off += others
        if not others:
            wins.append(c)
            continue
        best_other = max(others)
        tied_with = [r for r, v in zip(scored, vals) if r != c and v is not None and v == mine]
        off_untied += [v for r, v in zip(scored, vals) if r != c and v is not None and r not in tied_with]
        if mine > best_other:
            wins.append(c)
        elif mine == best_other:
            ties.append(f"{c} ~ {', '.join(tied_with)}")
    print(f"\nright pairing  mean {sum(diag) / len(diag):.3f}  range {min(diag):.3f}-{max(diag):.3f}")
    print(f"wrong pairing  mean {sum(off) / len(off):.3f}  range {min(off):.3f}-{max(off):.3f}")
    if ties:
        print("tied (expected when two page types share one layout): " + "; ".join(ties))
    t = a.threshold
    hi_wrong = max(off_untied) if off_untied else None
    print(f"\nthreshold {t:.2f}: right pairings at 1: {sum(v >= t for v in diag)}/{len(diag)};"
          f" wrong pairings at 1: {sum(v >= t for v in off_untied)}/{len(off_untied)} (top ties left out)")
    if hi_wrong is not None and hi_wrong < min(diag):
        print(f"any threshold above {hi_wrong:.3f} and up to {min(diag):.3f} separates right from wrong pairings here")
    elif hi_wrong is not None:
        print(f"no threshold separates them here: the highest wrong pairing {hi_wrong:.3f} is not below the lowest"
              f" right one {min(diag):.3f}")
    ok = len(wins) >= len(scored) * a.pass_share
    print(f"\nown reference is the strict best for {len(wins)}/{len(scored)} candidate pages"
          f"  ->  {'PASS: the score can be used' if ok else 'FAIL: do not report this score'}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
