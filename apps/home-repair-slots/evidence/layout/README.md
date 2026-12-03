# Taskrabbit browser layout measurements

Scope: public directory, populated appointment estimates, and the open scheduling dialog. These are three separate workflow states. At 1363 × 936 CSS pixels, they score **0.57**, **0.70**, and **0.69** respectively, with 10, 12, and 12 compared factors and a mean of **0.65** for all three pairs. Open [the self-contained report](report/index.html) from a checkout. The PR's revision-specific evidence ZIP also includes the full-page capture metadata, original captures and exact-head test logs.

Reference pages were read from a signed-out live Taskrabbit session on December 3, 2026 UTC: [San Francisco repair directory](https://www.taskrabbit.com/locations/san-francisco/home-repairs), [appointment estimates](https://www.taskrabbit.com/book/2042/recommendations), and [schedule](https://www.taskrabbit.com/book/2042/schedule). The latter two use the same public-location browsing flow. The quote list and calendar were fully rendered before native DOM rectangles and text ranges were collected; the scheduling dialog was checked at scroll Y=0. Captures use those same states and viewport. No booking was confirmed. The four authorized-booking states previously marked N/A remain in the workflow evidence index, separate from this run.

The App uses PALE Runtime 1.6.0 / Core API 1.2.0 and was measured in Chromium 158.0.8127.0. The App facts use unmodified upstream FACTS. The live reference collector used equivalent stock measurement logic with browser-scope compatibility shims for TreeWalker, WeakMap, parseFloat, typed arrays and the SVG tag check. Native Range computed the rendered text bounds. The ZIP includes the shim and exact all-field parity checks on three independently saved Taskrabbit pages; no scores are estimated from pictures. The comparator is unmodified.

```sh
python skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  apps/home-repair-slots/evidence/layout/reference.json \
  apps/home-repair-slots/evidence/layout/candidate.json \
  --report /tmp/home-repair-layout
```

The self-contained report already includes the pictures; put the six named captures from the ZIP beside the facts JSON before rerunning if you want the new report to include the pictures too. The environment and browser regressions are recorded with the full submitted commit SHA in the PR attachment.
