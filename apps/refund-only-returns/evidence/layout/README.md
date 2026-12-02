# Layout comparison: December 2 GUI revision

Compare the live Loop shopper portal with Paperfield Goods, not the Lyra example. Lyra's routed workflow and shared state are the implementation benchmark only.

- [#319 report, 0.72 on the one measurable pair](report/index.html) · [raw official output](layout-compare.txt) · [reference](reference.json) / [candidate](candidate.json).
- [Order selection, review, request status and terminal states](unmeasured.html): the index records each PALE workflow and the merchant-order access required for its live counterpart.
- [Desktop click sequence and independent Core readbacks](navigated-states/desktop-core-navigation.json), [mobile readbacks](navigated-states/mobile-core-navigation.json), and the [full workflow evidence index](../README.md).

**Measurable pair.** [FYNCH-HATTON UK Loop shopper order lookup](https://fynch-hatton.loopreturns.com/lookup), captured read-only in Chromium on December 2, 2026, at **1280 × 900**, then replayed at the same viewport from the Chromium MHTML. The page itself loaded with the order and postcode fields empty; merchant lookup verification was pending and no identifier, CAPTCHA interaction, shop login, or actual return was attempted. No state after submission is represented. Compare the local `#page=lookup` page with an empty form. The reference has an independent identity field, merchant fee copy, external storefront/support links and alternate login options. The bounded App intentionally has the already-bound synthetic shopper identity, scope/lookup copy in a centered single panel, and sequential navigation; no fake identity input, fee or inactive login buttons were added. The report shows the largest remaining measured differences: top region 80 vs 188 px; content start 382 vs 465 px and width 404 vs 345 px. The App uses Paperfield Goods' own styling rather than the merchant's branding.

**Provenance and scope.** Loop product screenshots are comparison evidence only and not an MIT runtime asset. Code and product thumbnail illustrations are original, transient SVGs generated from synthetic product identity, not crawled images. The raw MHTML remains outside this repo. The App's business data were not changed; the local Web Host acts as Agent against the same simulated state as MCP. The evidence captures use sandboxed Chromium **156.0.8078.79** and Core API 1.2.0 / runtime 1.6.0 on upstream main `a53babc328865678d04ca6d971ae7e4e0a3273ca`. Navigation tests are scenario mode per the repository's Web Host. The declared test run is `refund-browser-navigation`. Local report candidate rows are from this exact GUI source, in the same package as this evidence.

**Rerun.** Use the unmodified #319 scripts from `skills/env/skills/gui-layout-compare/scripts`. To reproduce the comparison from the saved browser facts, run:

```sh
python /path/to/layout_compare.py reference.json candidate.json --title "Paperfield Goods vs live Loop: public empty order lookup" --report report > layout-compare.txt
```

For a fresh reference capture, run `layout_facts.py reference.json lookup=https://fynch-hatton.loopreturns.com/lookup --width 1280 --height 900 --shots source-shots` with ordinary browser access, visually confirm the actual empty form (not a substituted login/error/splash), and check any generated paths before sharing. For a fresh implementation capture, save #319's `FACTS` string into a local JS file and use `PALE_LAYOUT_JS=/absolute/path/facts.js PALE_NAV_EVIDENCE_DIR=/tmp/refund-layout node tests/browser-navigation.cjs` from the App root. This opens the actual App through the public bound Web Host, then records the `lookup` fact object in `candidate-facts.json`; select the matching `lookup` only, and set its shot path relative to the facts JSON. Other candidate screenshots do not get measured against help pages or unrelated screens.

- [Two-tab cancellation and stale confirmation](cross-tab/index.html): desktop and mobile replays with independent Core readbacks.
