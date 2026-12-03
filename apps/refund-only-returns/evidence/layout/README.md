# Layout evidence: Paperfield Goods vs Loop

The [official #319 report](report/index.html) has four same-stage visual pairs, with the fresh public lookup **scored 0.72** (default threshold 0.50). The [official score log](layout-compare.txt) is unmodified. The order, review, and submitted panels complement official unscored rows using published Loop images, and the fifth row explains why there is no matching cancellation image.

| Workflow state | Original on the left | Paperfield Goods on the right |
| --- | --- | --- |
| Empty public lookup | Live [FYNCH-HATTON UK shopper portal](https://fynch-hatton.loopreturns.com/lookup), December 3, 2026 UTC. Logo decoded, both inputs empty, verification cleared. [Capture record](source-shots/loop-lookup-live-dec3.json). | Live Web Host empty lookup; independently checked against Core in Chromium. Same 1363 × 936 CSS viewport as original. |
| Item selection after order lookup | “Select an item to return” in the first frame of Loop's [November 4 Single Page Returns demonstration](https://changelog.loopreturns.com/assets/after-1-reasons.gif), before selecting anything; 480 × 992. This is the publisher's shopper demonstration, not a live capture of a private order. | Eligible order and item selection before preview; Chromium at 480 × 992. |
| Review before confirmation | Published Loop Portal Customizations screenshot, shown as published; 1600 × 887. | Preview awaiting confirmation; independent Core reads request state as draft. |
| Submitted, fulfilment still pending | Published Loop Portal Customizations screenshot; 1600 × 886. It represents a submitted request, not a processed refund. | Submitted status awaiting dispatch; independent Core reads request state as confirmed. |
| Cancelled | A matching authorized merchant test order and cancelled return were not available. | Cancelled status; independent Core reads a single completed cancellation and no additional write from the stale tab. |

The loaded original was captured together with its v9 DOM facts using the PALE extractor with the [read-only browser compatibility adapter](cua-facts-compat.py), which substitutes equivalent DOM primitives without changing feature definitions. The App was measured independently with the native extractor. Both viewports are 1363 × 936 CSS pixels; full-page screenshots have their natural heights, and the original excludes its 15 px scrollbar. The [December 2 historical numeric comparison](report/dec2-numeric.html) is separately preserved. The numeric score for the refreshed lookup is newly measured, not copied from that run. Published example images do not have a live DOM and are therefore visual-only.

[Fresh scored viewport Core/browser trace](navigated-states/lookup-live-dec3-browser-core.json), [Desktop Core/browser trace](navigated-states/desktop-core-navigation.json) and [mobile trace](navigated-states/mobile-core-navigation.json) cover direct navigation, reload, back/forward, draft and status reconciliation, and cross-tab stale cancellation. All input, refund, and cancellation operations in those traces were sandboxed against Paperfield Goods; the original portal was only read. Loop documentation and merchant images are evidence only, not runtime assets or MIT claims over third-party media.

## Reproduce the report

Run the unmodified #319 scripts on the committed evidence rows. The candidate entries are the actual DOM captures from routed Web Host navigation. The reference entries link the freshly captured DOM and original image, or official published images; N/A rows are explicit so the score tool does not compare an unrelated DOM.

```sh
cd apps/refund-only-returns/evidence/layout
python /checkout/skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  reference.json candidate.json \
  --title 'Paperfield Goods vs Loop: four authentic visual pairs' \
  --report report > layout-compare.txt
python add_visual_evidence.py
```
