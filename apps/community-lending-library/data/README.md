# Synthetic evaluation dataset, version 1.3.0

[Evaluation rows](evaluation-v1.json) · [matching binding](evaluation-binding-v1.json) · [provenance](dataset-v1.json) · [coverage, distribution and SHA-256](coverage-v1.json). The small default fixture is a separate December 2026 smoke scenario and does not count toward the evaluation distribution.

This is original, fictional MIT data. No real members, real catalog rows, copyrighted catalog art or myTurn backend data are included. The setting is a fictional neighborhood library in Shanghai. Times use Asia/Shanghai, with staffed 10:00–19:00 Tuesday–Friday and 10:00–17:00 Saturday/Sunday; automatic hold expirations can happen outside staffed hours. English item labels and transliterated member display names reflect an English-language catalog view. The simulation does not use current wall time or an external service.

The catalog contains original, item-specific descriptions, brands, specifications, tags, accessories and shelf locations. The evaluation history covers 20 members, 44 item types, 62 labeled copies, 194 holds, 121 loans, 279 desk attempts and 51 terminal waitlist records. The 771 Core records count all eight model arrays (including the empty final live queue); the 265 activity dates cover every month of 2025–2026. The smoke provenance instead specifies 27 Core records. The author checked provenance and license; formal reviewer approval is not self-certified.

Monthly hold counts vary from 2 to 15. Pickups include 31 on the next calendar day and 46 more than three hours after the hold. Returns/renewals select a fresh appointment window rather than adding a fixed time to checkout. Manual desk events occur in staffed hours; the report separately counts automatic expiry cancellations. History includes explicit member cancellations, late returns, rejected returns, checkout rejections both with and without retries, and members voluntarily leaving waitlists. Waitlist history spans 24 different items. The tested 2025-09-10, 2026-06-15 and 2026-11-20 review clocks each surface active loans and waitlists. On June 15 the current member has a waitlist entry; on Nov 20 the current member has an open loan. Not every historical instant has an active transaction for the same member.

```sh
# From apps/community-lending-library:
node data/generate.cjs --check
node data/generate.cjs --binding | diff - data/evaluation-binding-v1.json
node data/provenance.cjs --check
node data/coverage.cjs | diff - data/coverage-v1.json
node data/generate.cjs --until 2026-06-15 --profile
node data/generate.cjs --until 2026-11-20T14:30:00+08:00 --profile
PALE_RUNTIME_ROOT=/absolute/path/to/runtime node tests/history-core.cjs
```

Use `--until YYYY-MM-DD` for midnight Asia/Shanghai or supply an explicit offset timestamp. The replay executes only scheduled activity through the cutoff (inclusive), reconciles derived expiration and FIFO promotion, and never emits future receipts, returns or renewals. Later due/expiry dates of already-active records can remain visible. `--profile` emits `data`, `binding` and `virtual_now`. To seed Core, also provide the observed `expected_version`, a unique `request_id`, and the current bundle with its `dataset` set to `require('./data/provenance.cjs').datasetFor(profile.data)`. This preserves provenance while making exact record counts match that prefix; do not reuse the full-window count for partial history.

The Core test loads full history at 2026-12-31 15:51 Shanghai time and verifies rejection of an earlier load clock without changing App state. It also loads, queries and checks five exact-time prefixes, reset, owner scoping, unrelated-run isolation and binding.
