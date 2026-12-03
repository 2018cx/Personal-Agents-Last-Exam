# NYC311 Watch public layout evidence

[Open the generated HTML report](report/index.html) from a checkout. The
original and candidate images are local to the report; there are no network
dependencies. [Text comparator output](layout-compare.txt) and
[per-feature JSON](report.json) are included.

The tested App source is PR #268 commit
`b4e24bb586079317bb3424e9ea2b559d632d23e2`. This follow-up changes the
evidence only. The candidate was replayed in the shared PALE Web Host
(runtime 1.6.0 / Core API 1.2.0), using upstream main
`4d815e7c733d100a6783b1d59048c7eb0e450af6`, Chromium 156.0.8078.79,
a 1280 × 850 CSS-pixel viewport, and the synthetic browser fixture
(`resident-demo` for the workflow; the detail pair uses
`R202608-06` in the historical fixture). The candidate capture waits for
the Web Host's ready state and workflow landmarks; both linked screenshots
were reproduced byte-for-byte. The city lookup measurement waited for its
visible heading and Search button, then 900 ms.

| Workflow | NYC311 reference | Candidate state | Score |
| --- | --- | --- | ---: |
| Lookup | [Public lookup](https://portal.311.nyc.gov/check-status/), [signed-out capture, Dec 1 UTC](../original/nyc-lookup.png) with no map pins; live layout measured again Dec 3 UTC | [Initial lookup](../implementation/01-lookup.png) | 0.6420 |
| Closed Street Condition / Cave-in | [Public status detail route](https://portal.311.nyc.gov/sr-details/), [signed-out capture Dec 3 UTC](../original/nyc-closed-cave-in-masked.png) of a matching closed Street Condition / Cave-in case, measured before masking map and case-specific values. The direct case query is omitted. | [Closed Street Condition / Cave-in](../implementation/18-matched-closed-cave-in-detail.png) | 0.9871 |

Other workflow views (including the deliberately invalid lookup, local watch
configuration, and private activity) have [separate coverage notes and
images](pairs.html). They are not treated as scored comparisons. No live
subscription, account change, contacting, or notifications were performed.

## Reproduce

From this directory, point `LAYOUT_TOOL` at the official
`skills/env/skills/gui-layout-compare/scripts/layout_compare.py`.
The copies in upstream main and PR #319
(`ceac187caad5668223c80d529b6cb5cca6a16b8a`) are identical.

```sh
python3 "$LAYOUT_TOOL" reference-facts.json candidate-facts.json \
  --title "NYC311 Watch: public workflow layout comparison" | sed "s/[[:blank:]]*$//" > layout-compare.txt
python3 "$LAYOUT_TOOL" reference-facts.json candidate-facts.json \
  --no-report --json > report.json
```

The comparator writes `report/index.html` and its local `shots/`. Its
numeric verdict covers the **two DOM comparisons**. Each comparison card
shows both screenshots; it does not certify that controls work or the PR is
accepted.
