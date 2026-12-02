# Paperfield Goods | PALE #7 shopper portal comparison

Implementation source tested: local revision `7575becf9c71f478a3f56dfe654ca07268514222` (parent is reviewed PR head `5f62b298a8778a0d13548cdf85fed8035b9f5f07` integrated with current main). Evidence-only additions follow this source revision and do not change the tested controller, Core business logic or data. The validation submission comment identifies the published head and exact App tree. Real Web Host + sandboxed Chromium 156.0.8078.79; desktop images use 1280 × 900, Asia/Shanghai locale clock, scenario `refund-browser`. Additional runs at 768 × 900 and 390 × 844 and a Chinese locale/Pacific zone formatting check passed. Versioned Agent and Infra state observations are in [sequence.json](implementation/sequence.json). In-package images are the decisive desktop subset; the companion validation artifact carries all frames for all viewports.

## December 2 GUI iteration

- [Official #319 layout report](layout/report/index.html): **0.72 for the one measured public empty lookup** at 1280 × 900. The live Loop shopper page and an empty Paperfield form are shown side by side. This score is not a verdict on the later workflows or acceptance.
- [Unmeasured states with actual App images and reasons](layout/unmeasured.html): original item, review, submitted and cancelled screens require a merchant-authorized synthetic order; no live purchase or return was performed. The published Loop examples below remain qualitative.
- [Desktop navigation/Core trace](layout/navigated-states/desktop-core-navigation.json) and [mobile](layout/navigated-states/mobile-core-navigation.json). Lookup, order detail, review and status have linkable routes; refresh, browser back/forward and direct visits reuse Core state. When revisiting a draft that has been acted on, its route safely resolves to the authoritative status, not a second confirmation. Request IDs in a route must match the requested order. The browser asserted zero console errors and failed requests in the route suite.
- Distinct original product illustrations are generated from the synthetic product name on item detail, review and status; none of the Loop reference imagery is a runtime dependency. The shopper contract, fixture data and Core business tools are unchanged.
- [Facts, provenance and reproduction instructions](layout/README.md).

## Same-state screenshots verified from public Loop material

Left images are unaltered **published Loop support examples**, not captures from a signed-in merchant or from our own shopper record. They are review evidence only, not runtime assets or covered by the App's MIT license. Image publication day is not separately indicated; source article was edited 2026-02-13 and checked 2026-12-01. Full-page renders on the right are the actual shipped interface. The help-center example images show the displayed state but are not independent full-page browser captures.

| Page and compared state | Loop Returns reference | Paperfield Goods implementation |
| --- | --- | --- |
| Lookup, no order entered | ![Loop empty lookup](reference/loop-lookup.png): centered brand and order lookup, separate identity field. | ![Paperfield empty lookup](implementation/01-lookup.png): centered merchant card, bound synthetic account without identity check, sequential step indicator. |
| Refund review, ready to confirm | ![Loop review](reference/loop-review.png): item row, refund summary, shipping and payment options. | ![Paperfield refund review](implementation/07-discard-0-preview.png): item row, quantity and price, right-side refund breakdown and original tender. Scope excludes shipping labels, real funds, exchanges and merchant fees. |
| Submitted, no completion claimed | ![Loop submitted status](reference/loop-submitted.png): submitted headline, summary and next steps (label and delivery instructions). | ![Paperfield submitted status](implementation/14-cancel-0-confirmed.png): submitted time, waiting for dispatch, what happens next, amount and allowed cancellation. No carrier or real payment. |

Loop original article: [Portal Customizations](https://help.loopreturns.com/en/articles/1910977). Image sources: [lookup](https://usw2.frontkb-cdn.com/attachments/8948122/283393/52135308-c4c9-42b4-9bf8-11b2e10a9a03.png), [review](https://usw2.frontkb-cdn.com/attachments/8948122/283393/6c197169-feb2-4b62-b8ae-859788d588c4.png), [submitted](https://usw2.frontkb-cdn.com/attachments/8948122/283393/97695f6f-94e7-4061-a1b5-3fa6d8acc0d4.png).

## States still requiring an authorized reference

| State | Exact reference status | Candidate evidence |
| --- | --- | --- |
| Order item-selection after valid lookup | [Official workflow description](https://help.loopreturns.com/en/articles/1910977#order-page) verifies item selection. Merchant admin preview screenshots are not the shopper order page; no authorized full order-page image was obtained. | [Items, quantity, total and My Returns](implementation/06-order-detail.png) |
| Missing, rejected or expired | No verified exact Loop screenshot. Authentic post-lookup rejection needs an authorized test order with this policy/state. | [Missing order](implementation/03-not-found.png), [expired](implementation/04-expired-order.png), [stale rejection](implementation/12-cutoff-stale.png), [historical rejection](implementation/24-historical-rejected.png) |
| Dispatched or cancelled | No verified exact Loop screenshot for these outcomes. The published submitted image above does not cover either terminal state. | [Dispatched](implementation/21-dispatched.png), [cancelled](implementation/16-cancel-0-result.png) |

A complete exact-state reference requires an authorized Loop demo account or merchant-provided demo captures, not an invented recreation or anyone's live return. Original configuration and order/identity data were neither entered nor obtained. We did not label a different workflow or an admin frame as a shopper page.

Tests: [validation commands](../VALIDATION.md), [browser](../tests/browser.cjs), [Core](../tests/core.cjs), [Web Host](../tests/web-http.cjs), [data provenance and monthly coverage](../evaluation/README.md). No new external model trial was run for this revision; prior trials are preserved as previous-revision evidence only.

The `pale.web` extension declares the actual Agent/user workflow. The top-level `pale.gui` audience is reviewer-only because current `runtime/core/contribution.cjs` expressly rejects anything else; adding Agent there makes the public verifier fail. No shared runtime or authorization policy is changed.
