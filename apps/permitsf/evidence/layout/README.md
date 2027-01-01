# Actual PermitSF layout comparison — January 2 review

The unchanged upstream layout facts/comparison implementation was run on the updated local candidate, at 1363 × 936. It uses the same 35 authentic December 31 source measurements, not an invented replacement. The candidate uses an independent synthetic empty-account fixture and actual sandbox login. Source login/registration and fully loaded public record could not be freshly rendered in this cloud browser because the normal source API request failed. The original record-files state was measured but has no source-side screenshot; original record detail and two account views have partial/redacted visual evidence. Supplemental official OpenGov guide images are never inserted into this numeric comparison.

- [Original measured facts](reference.json), [source screenshot inventory](reference-image-index.json), [candidate facts](candidate.json), [capture information](capture-info.json).
- [Official comparison JSON](layout-compare.json), [text](layout-compare.txt), [HTML comparison](report/index.html).
- **Official result:** 35/35 expected states scored, average **0.7843**, pass mark 0.50, complete and passed. The December 31 prior candidate measured 0.8479. Four current sparse pages score below 0.50: claim 0.2577, department Events 0.2577, department Plumbing 0.2577, empty record search 0.3436. The official pass gate is the aggregate, but the individual results are retained.
- The low four align visually in the collected layout pairs, particularly the compact centered claim form and one-row department listings. The facts detector reports missing content bounds for these sparse candidate pages, whereas source measurements include nonempty content bounds. The department source images are not detected as picture share in those two facts; candidate licensed photographs are. This does not warrant changing the comparator or adding artificial DOM elements. The record-search page deliberately exposes collapsible historical filters and an explicit submission control for the retained DBI archive. Exact source imagery, seal and privately inaccessible states have the limitations documented in the direct comparison notes.
- The previous [layout polish history](layout-polish-delta.json) is an earlier candidate's historical evidence, not a current test result.

Use the [82-state review matrix](../round-jan2/STATE_MATRIX.md), [visual observations](../round-jan2/VISUAL_COMPARISON_NOTES.md) and [author review viewer](../round-jan2/review.html) for actual source-versus-candidate assessment beyond the layout detector. Numeric pass does not prove global visual realism, human author review, or maintainer acceptance.

Reproduce local capture and comparison (source reference frozen):

    python3 apps/permitsf/scripts/capture-layout-v2.py --reference apps/permitsf/evidence/layout/reference.json --out /tmp/permit-layout-round3 --chrome /path/to/chromium
    python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py apps/permitsf/evidence/layout/reference.json /tmp/permit-layout-round3/candidate.json --report /tmp/permit-layout-round3/report
