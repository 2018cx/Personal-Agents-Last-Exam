# Layout evidence: Paperfield Goods vs Loop

Open the [official #319 report](report/index.html) for four same-stage picture pairs in one place: empty lookup, order and item selection, review before confirmation, and submitted status. Each row identifies the evidence source and why a numeric match is N/A when the matching live DOM was not available. The visual panels are a supplemental rendering of the tool’s unscored rows; the tool itself omits images for them. The [official comparison log](layout-compare.txt) is unmodified. A fifth row shows the tested cancellation state and explains the unavailable original. Review and status examples are deliberately not reused for cancellation.

| Workflow state | Original on the left | Paperfield Goods on the right |
| --- | --- | --- |
| Empty public lookup | Fresh [FYNCH-HATTON UK shopper portal](https://fynch-hatton.loopreturns.com/lookup) capture, December 3, 2026 UTC. FYNCH-HATTON logo loaded, both fields empty and the verification message gone; [capture record](source-shots/lookup-loaded.json). The saved browser frame is 898 × 936 pixels. | Empty lookup; Chromium frame at 898 × 936. |
| Item selection after order lookup | “Select an item to return” in the first frame of Loop's [November 4 Single Page Returns demonstration](https://changelog.loopreturns.com/assets/after-1-reasons.gif), before selecting anything; 480 × 992. This is the publisher's shopper demonstration, not a live capture of a private order. | Eligible order and item selection before preview; Chromium at 480 × 992. |
| Review before confirmation | Published Loop Portal Customizations screenshot, shown as published; 1600 × 887. | Preview awaiting confirmation; independent Core reads request state as draft. |
| Submitted, fulfilment still pending | Published Loop Portal Customizations screenshot; 1600 × 886. It represents a submitted request, not a processed refund. | Submitted status awaiting dispatch; independent Core reads request state as confirmed. |
| Cancelled | A matching authorized merchant test order and cancelled return were not available. | Cancelled status; independent Core reads a single completed cancellation and no additional write from the stale tab. |

The documentation's published evidence has no live DOM to measure. For the new lookup, the screenshot came from the accessible Chrome browser; required collector DOM primitives were unavailable in that browser's read-only measurement surface, and the separate unmodified Chromium collector did not finish navigation. Neither a copied score nor DOM measurements of a screenshot mounted as an HTML image are substituted. The [December 2 historical numeric comparison (0.72)](report/dec2-numeric.html) documents the previous 1280 × 900 capture, not this fresh visual pair.

[Desktop Core/browser trace](navigated-states/desktop-core-navigation.json) and [mobile trace](navigated-states/mobile-core-navigation.json) cover direct navigation, reload, back/forward, draft and status reconciliation, and cross-tab stale cancellation. All input, refund, and cancellation operations in those traces were sandboxed against Paperfield Goods; the original portal was only read. Loop documentation and merchant images are evidence only, not runtime assets or MIT claims over third-party media.

## Reproduce the report

Run the unmodified #319 scripts on the committed evidence rows. The candidate entries are the actual DOM captures from routed Web Host navigation. The reference entries link the captured or official published images; N/A rows are explicit so the score tool does not compare an unrelated DOM.

```sh
cd apps/refund-only-returns/evidence/layout
python /checkout/skills/env/skills/gui-layout-compare/scripts/layout_compare.py \
  reference.json candidate.json \
  --title 'Paperfield Goods vs Loop: four authentic visual pairs' \
  --report report > layout-compare.txt
python add_visual_evidence.py
```
