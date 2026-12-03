# Page-by-page evidence

## GUI review follow-up (December 2)

- [Matched workflow layouts](layout/pairs.html), [official #319 report](layout/report/index.html)
  and [raw two-pair result](layout/report.json), [comparator console output](layout/layout-compare.txt),
  and [capture provenance/reproduction](layout/README.md). Genuine signed-out NYC311 DOM
  at 1280 × 850: **Lookup 0.6420**, **closed Street Condition/Cave-in detail
  0.9891**, mean **0.8155**, threshold 0.50. Different real and local records
  are compared at the same workflow state, not equated by identifier.
  The official report embeds the public Lookup reference alongside the App.
  Matching case-detail reference geometry is provided without a status URL
  query, address, map, free text, or request identifier. The case-detail
  reference image is N/A; the older Damaged Tree example is not substituted. The invalid-number
  diagnostic is deliberately separate and unscoreable because the real page
  contains a single warning rather than a content column, card grid or list.
  City notification setup and PALE private activity don't correspond exactly.
  See [diagnostic result](layout/diagnostics.json) for the broader inventory.
- The revised header, request-status hero, lookup and no-result flow, two-column
  request detail, and watch/activity use the NYC311 references, not the
  Lyra visual theme. Lyra #328 was run in the same Web Host to review the pattern
  for distinct business routes backed by Core. The released App includes its CSS
  and has no remote GUI dependency. The reference map is not reproduced: the
  approved data deliberately excludes address and coordinates. Borough is
  shown without deriving or implying a point location. No external
  subscription, reporting, contact, account change, or delivery takes place.
- Confirmed in Chromium 156 at 1280 × 850 and 390 × 840: lookup filters and
  empty retry; detail, watch settings, preview and stale refusal, remove
  confirmation and Keep; activity acknowledgement and reload; paging; browser
  history and direct links (including clean context first access). No
  console errors, failed HTTP responses or failed network requests. Checks
  include fresh independent Agent MCP reads of the exact state and a
  separate Infra clock/reset session. No raw reference site payload is shipped.


NYC311 Watch is a separate sandbox. Source captures illustrate information
placement only; they are not GUI/runtime assets. Do not publish unmasked
names, contact details, addresses, real case IDs, or personalized screens.

| Surface | Original official reference | Implementation |
| --- | --- | --- |
| Lookup | [NYC311 lookup](https://portal.311.nyc.gov/check-status/) · [capture](original/nyc-lookup.png) | [Lookup](implementation/01-lookup.png) and [history lookup](implementation/14-evaluation-lookup.png); local number input above results, with borough/status filters |
| No result | [NYC311 no-result](https://portal.311.nyc.gov/sr-details/?srnum=311-00000000) · [same-state 2026-12-02 capture](layout/nyc311-synthetic-no-result.png) | [No match](implementation/02-not-found.png) |
| Result | [NYC311 service request status](https://portal.311.nyc.gov/check-status/) · [masked result capture](original/nyc-result-masked.png) | [Derived open and problem descriptor](implementation/16-evaluation-derived-open.png) → [recorded closure](implementation/17-evaluation-recorded-close.png) |
| Watch and notifications | [Official following options (KA-03116)](https://portal.311.nyc.gov/article/?kanumber=KA-03116), [public Subscribe setup capture](original/nyc-subscribe-preview.png), [follow help capture](original/nyc-follow-help.png), [status help capture](original/nyc-help.png) | See watch/reminder sequences below. This is a proposed substitute reference for review, not parity with NYC311's delivery or a private account. |

Entry and status-help captures were produced by the contribution team on
2026-12-01 01:01:25 UTC, Chromium 156.0.8078.79, viewport 1280×850, public and
signed out. No live subscription, message, or account change was made.
The no-result capture uses an intentionally invalid number; it does not capture any request data. An NYC Open Data key is not assumed to match the portal confirmation-number namespace.
The actual public result was captured on 2026-12-01 01:04:55 UTC by the
contribution team using Chromium 156.0.8078.79 at a 1280×850 viewport /
full-page capture, from the city status-detail endpoint reached through the
public [NYC311 map](https://portal.311.nyc.gov/check-status/). A Damaged Tree
request is used only to demonstrate original status-detail placement, not as
an evaluation row. Exact request number, address, map and free-text details
are masked; the direct query is intentionally not republished. Sandbox Case
puts request/report/status/problem fields on the left and update/closure on
the right like the original, and puts its local watch control above both.
The original Subscribe setup capture was taken on December 1 UTC in the same Chromium viewport; fields were left blank and nothing was submitted. City subscription channels and sandbox event-type choices are not equivalent. There is no matching external notification delivery, address, map or
unverified SLA in the sandbox.

## Implementation capture order

Actual Chromium, viewport 1280×850 (separate mobile run at 390×840), shared PALE Web Host runtime 1.6.0 /
Core API 1.2.0; run `browser`, local account `resident-demo`.
Test runtime is current main `a53babc328865678d04ca6d971ae7e4e0a3273ca` (the App branch head itself is older); screenshot filenames and
browser build are in [browser.json](implementation/browser.json).
The latest checked-out implementation is recorded by the enclosing commit
rather than self-embedding its eventual hash. Independent Core Agent/Infra
readbacks are part of [the browser script](../tests/browser.cjs).

1. [Lookup](implementation/01-lookup.png), [no match](implementation/02-not-found.png), [early observation](implementation/03-case-before-observation.png).
2. [Watch settings](implementation/supplement-watch-settings.png) → [Preview](implementation/04-watch-preview.png) → [discard](implementation/05-discard-no-write.png) → [save](implementation/06-saved-watch.png), [stale edit denied](implementation/07-stale-preview.png).
3. [Unrelated agency update](implementation/08-unmatched-agency.png) → [one closure reminder](implementation/09-single-closure.png) → [acknowledgement](implementation/10-acknowledged.png).
4. [Edit](implementation/11-edited-watch.png) → [remove](implementation/12-removed-watch.png) → [reset](implementation/13-reset.png). [After browser reload](implementation/supplement-acknowledged-after-reload.png), acknowledgement remains visible before reset.
5. [Historical lookup](implementation/14-evaluation-lookup.png) → [pagination](implementation/15-evaluation-page-two.png) → [derived open](implementation/16-evaluation-derived-open.png) → [recorded closure](implementation/17-evaluation-recorded-close.png). Projection alone creates no activity.
