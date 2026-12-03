# Supplemental Loop Returns Playground panel comparison

Live screenshots and layout data from Loop's [public Returns Playground](https://www.loopreturns.com/how-loop-works/?workflow=return), using the example Urban Standards order. These are not measurements of the production merchant portal. No real order, refund, account or payment was used. The sample contact fields and order number were masked after layout capture. The marketing navigation, cookie banner and sidebar are outside the measurement.

The three states are before selecting an item, review before submitting a standard refund, and submitted/awaiting next steps. Loop shows demo delivery and credit options; Paperfield does not offer real shipping or instant credit. The App's submitted page organizes the recorded request, dispatch status and expected refund destination in separate cards backed by Core.

The **740 × 600 CSS pixels** of the original shopper panel match the App viewport. The scoped extractor translates live rectangles to panel-local coordinates and limits both sides to the visible 600 px. It does not restyle pages, change scoring weights, or measure images. See scope-facts.py; base-facts.js uses the same compatibility substitutions documented in [the production comparison](../README.md). The unmodified #319 comparator scores the measurements. Item selection does not expose sufficient measurable structure. Cancellation is not shown by the Playground.

- [Comparison report](report/index.html)
- [Raw #319 output](layout-compare.txt)
- [Capture metadata](capture.json) and [App browser/Core observations](browser-core.json)

To regenerate from this directory: pass reference.json and candidate.json to the upstream layout_compare.py with --report report, then run python add-visual.py.
