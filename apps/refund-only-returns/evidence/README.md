# Paperfield Goods | PALE #7 shopper portal evidence

- [Unified official #319 report](layout/report/index.html) and [raw comparator output](layout/layout-compare.txt): signed-out live merchant lookup, plus refund review and submitted from Loop’s official interactive Playground. The adjacent visual section pairs item selection after both reference photos load, and shows the App-only cancellation state.
- [Capture provenance and report reproduction](layout/README.md) show reference source, example vs production, correct state, paired viewport and adapter.
- [Desktop browser/Core](layout/navigated-states/lookup-live-dec3-browser-core.json), [Playground-sized browser/Core](layout/demo/browser-core.json) and [mobile browser/Core](layout/navigated-states/mobile-core-navigation.json): direct links, reload, browser history, draft/confirmed/cancelled state, stale cross-tab handling, and photo decoding/hashes.
- [Photo source credits](../gui/photos/credits.html), [metadata and checksums](../gui/photos/credits.json), [verification commands](../VALIDATION.md), [data provenance and monthly coverage](../evaluation/README.md).

The December 14 [desktop](implementation/sequence.json) and [mobile](implementation/mobile-sequence.json) sequences each record 31 frames with independent Core readbacks. Selected screenshots are linked below; the per-PR validation archive contains both full sequences.

- [Expired](implementation/04-expired-order.png) and [excluded](implementation/05-ineligible-order.png) orders explain why a refund is unavailable.
- [Confirmed](implementation/14-cancel-0-confirmed.png) and [dispatched](implementation/21-dispatched.png) requests retain the amount and destination. [Cancelled](implementation/16-cancel-0-result.png) and [rejected](implementation/24-historical-rejected.png) requests show “No refund was issued.”
- [#20027, first attempt](implementation/26-historical-cancelled-20027.png) is a historical cancellation. At the December 11 evaluation cutoff, #20053 goes from [confirmed in the browser](implementation/30-projection-confirmed.png) to [cancelled through MCP after Refresh status](implementation/31-projection-cancelled.png). The [two-tab sequence](layout/cross-tab/index.html) also checks stale writes and the refreshed view.
