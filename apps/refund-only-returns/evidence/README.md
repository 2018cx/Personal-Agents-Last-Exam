# Paperfield Goods | PALE #7 shopper portal comparison

Implementation source tested: local revision `7575becf9c71f478a3f56dfe654ca07268514222` (parent is reviewed PR head `5f62b298a8778a0d13548cdf85fed8035b9f5f07` integrated with current main). Evidence-only additions follow this source revision and do not change the tested controller, Core business logic or data. The validation submission comment identifies the published head and exact App tree. Real Web Host + sandboxed Chromium 156.0.8078.79; desktop images use 1280 × 900, Asia/Shanghai locale clock, scenario `refund-browser`. Additional runs at 768 × 900 and 390 × 844 and a Chinese locale/Pacific zone formatting check passed. Versioned Agent and Infra state observations are in [sequence.json](implementation/sequence.json). In-package images are the decisive desktop subset; the companion validation artifact carries all frames for all viewports.

## December 3 layout evidence update

- [Official #319 visual report](layout/report/index.html): four original-vs-App visual pairs and a separate, reasoned cancellation N/A. The refreshed public lookup was measured again and scores **0.72** against the 0.50 pass mark.
- [Evidence source and dimensions](layout/README.md), [unmodified #319 output](layout/layout-compare.txt), and [prior 0.72 numerical run](layout/report/dec2-numeric.html). The refreshed live lookup and App screenshots were measured at the same 1363 × 936 viewport; see the [isolated lookup score](layout/lookup-layout-compare.txt).
- [Desktop navigation/Core trace](layout/navigated-states/desktop-core-navigation.json) and [mobile trace](layout/navigated-states/mobile-core-navigation.json): lookup, order detail, review and status reload and take direct links; back/forward preserves authorized state. Revisiting an already acted-on draft resolves to the authoritative status, not a second confirmation. Request IDs must belong to the selected order.

## Supplemental official Loop demo

The [interactive-demo report](layout/demo/report/index.html) measures the review (0.51) and submitted (0.95) panels from Loop’s public example-order flow separately from the production shopper portal.

## Same-state screenshots verified from public Loop material

The lookup is a read-only live capture. The order-selection, review and submitted originals are **Loop-published examples**, not captures of a private order. They are review evidence only, not runtime assets or covered by the App's MIT license. Image publication day is not separately indicated; source article was edited 2026-02-13 and checked 2026-12-01. Full-page renders on the right are the actual shipped interface. The help-center example images show the displayed state but are not independent full-page browser captures.

| Page and compared state | Loop Returns reference | Paperfield Goods implementation |
| --- | --- | --- |
| Lookup, no order entered | ![Live Loop empty lookup](layout/source-shots/loop-lookup-live-dec3.jpg): centered brand and order lookup, separate identity field. | ![Paperfield empty lookup](layout/navigated-states/lookup-live-dec3.jpg): centered merchant card, bound synthetic account without identity check, sequential step indicator. |
| Order selection before preview | ![Loop shopper item selection](reference/loop-order-selection.png): first frame from the official product demonstration. | ![Paperfield shopper item selection](layout/navigated-states/order-selection.jpg): eligible order and item before preview. |
| Refund review, ready to confirm | ![Loop review](reference/loop-review.png): item row, refund summary, shipping and payment options. | ![Paperfield refund review](implementation/07-discard-0-preview.png): item row, quantity and price, right-side refund breakdown and original tender. Scope excludes shipping labels, real funds, exchanges and merchant fees. |
| Submitted, no completion claimed | ![Loop submitted status](reference/loop-submitted.png): submitted headline, summary and next steps (label and delivery instructions). | ![Paperfield submitted status](implementation/14-cancel-0-confirmed.png): submitted time, waiting for dispatch, what happens next, amount and allowed cancellation. No carrier or real payment. |

Loop original article: [Portal Customizations](https://help.loopreturns.com/en/articles/1910977). Image sources: [lookup](https://usw2.frontkb-cdn.com/attachments/8948122/283393/52135308-c4c9-42b4-9bf8-11b2e10a9a03.png), [review](https://usw2.frontkb-cdn.com/attachments/8948122/283393/6c197169-feb2-4b62-b8ae-859788d588c4.png), [submitted](https://usw2.frontkb-cdn.com/attachments/8948122/283393/97695f6f-94e7-4061-a1b5-3fa6d8acc0d4.png).

## States still requiring an authorized reference

| State | Exact reference status | Candidate evidence |
| --- | --- | --- |
| Missing, rejected or expired | No verified exact Loop screenshot. Authentic post-lookup rejection needs an authorized test order with this policy/state. | [Missing order](implementation/03-not-found.png), [expired](implementation/04-expired-order.png), [stale rejection](implementation/12-cutoff-stale.png), [historical rejection](implementation/24-historical-rejected.png) |
| Dispatched or cancelled | No verified exact Loop screenshot for these outcomes. The published submitted image above does not cover either terminal state. | [Dispatched](implementation/21-dispatched.png), [cancelled](implementation/16-cancel-0-result.png) |

A complete exact-state reference requires an authorized Loop demo account or merchant-provided demo captures, not an invented recreation or anyone's live return. Original configuration and order/identity data were neither entered nor obtained. We did not label a different workflow or an admin frame as a shopper page.

Tests: [validation commands](../VALIDATION.md), [browser](../tests/browser.cjs), [Core](../tests/core.cjs), [Web Host](../tests/web-http.cjs), [data provenance and monthly coverage](../evaluation/README.md). No new external model trial was run for this revision; prior trials are preserved as previous-revision evidence only.

The `pale.web` extension declares the actual Agent/user workflow. The top-level `pale.gui` audience is reviewer-only because current `runtime/core/contribution.cjs` expressly rejects anything else; adding Agent there makes the public verifier fail. No shared runtime or authorization policy is changed.
