# NYC 311 Watch implementation review

[Approved proposal](../../proposals/environment/nyc311-watch.md) · [Review feedback](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/268#issuecomment-7693737142) · [Page-by-page and ordered evidence](evidence/README.md)

The App is standalone on PALE runtime 1.6.0 / Core API 1.2.0. The public verifier covers only the smoke fixture. The independent Core test loads the hashed full evaluation seed, checks 24-month counts/provenance and June 2026 real-case as-of status and scenario closure/reopen reminders, and tests event rollback, replay, fresh process reads, reset, future seed rejection and allowed/denied object IDs. Real Chromium independently exercises the ordered smoke workflows and full evaluation pagination and closure provenance. Commands are in [README](README.md).

V1.1.1 evaluation comprises 444 Street Condition rows: 429 NYC Open Data and 15 labeled synthetic December rows over 24 months. City-provided closure dates, source capture and derived initial status have distinct semantics. [Data and event samples](data/README.md). No real city filing or notifications are included.

## Local validation results (December 14, 2026)

- Tested with the branch runtime and upstream main
  `ee1be4bf7f991443a531f49180a6b27f900ba746`. Both have runtime tree
  `a8eea6d0732025121161598420a9353d686e9dc6` (1.6.0 / Core API 1.2.0).
  Node 24.24.0: **38/38** public checks; business and event-example stages
  passed; **6/6** standalone business tests.
- Independent Core/MCP replay: 444 evaluation rows over 24 months; March,
  June, September and November Task examples; exact prior-status rejection,
  clock rollback, allowed IDs, save/discard/edit/remove, reminder replay and
  acknowledgement; source closure and scenario event timestamps remain distinct.
- Sandboxed Chromium 156.0.8078.79: 1280×850, 1363×936 and 390×844,
  **19 numbered captures plus 14 supplementary views per run**. The evaluation lookup shows 429 visible
  cases at November 28 noon New York time; its map counts do not change when
  paging. Date range, invalid range, Problem Area/Problem, matched request
  search, Help and reload/back/forward were exercised alongside watch flows.
  The browser runs reported no failed requests or console errors.
- [Request-number handoff and navigation](evidence/README.md):
  the former numeric alias has no match. The browser copies `R202611-13`
  into independent MCP search and read calls, saves a watch, and checks the
  watch and activity IDs after an Infra reopen event. Breadcrumbs leave a preview
  or removal without writing. A separate read-only scenario checks settings,
  preview and removal links with a before/after Core snapshot.
- [Interaction regressions](evidence/README.md#interaction-regressions):
  invalid IDs, including a broken escape; keyboard focus; automatic activity
  update via a separate MCP client and Infra; concurrent removal in a second
  tab; stale acknowledgement and removal; a restored preview; and the same
  retry envelope after truncating a successful response for each write.
  The 390-pixel run checks for horizontal overflow with an 80-letter number.
- Official v9 layout: evaluation-seed lookup **0.6652** (>0.64); closed
  Cave-in detail **0.9625**; mean **0.8138**, two of two scored. See
  [paired report](evidence/layout/report/index.html) and
  [exact inputs and attribution](evidence/layout/README.md).
