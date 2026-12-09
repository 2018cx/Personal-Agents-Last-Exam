# Subscription Exit evaluation history (v5)

Public reference facts and fictional private activity are counted separately. [catalogue.json](catalogue.json) contains the source URLs, collection date, two public price schedules, and verified titles and credits. MusicBrainz core metadata is CC0; for podcasts and prices only short factual identifiers/figures are included, not page copy, audio, art or accounts. No public-source licence is changed to MIT.

- Public records: 5 plan tiers × 2 observed price schedules (10 rate observations); 2 album records, 17 track records and 2 podcast records. Each class is 100% public-source facts; carried-forward monthly regime coverage does not create new source observations. January 2026 spans the pricing announcement. The February migration in the private replay is a documented scenario rule, not an observed account charge.
- Private records: all subscriber identities, selection events, renewals, cancellations, withdrawals, previews and receipts are authored for fictional customers. Saved links are mixed (real title, fictional account/date), as are priced billing rows (public rate, fictional charge/date); other private rows are synthetic. No private records were collected. The public and private layers have different record kinds; a raw-count majority is not claimed.
- Source: the shipped `accounts-v1.json` (SHA-256 `e4854bc48a1e75083732d7b4524617337ce690a7315e620f7c4d0122fff1cc77`) and the pinned catalogue (SHA-256 `a069c573e26eb0aa892cde5506db6a43f2859624776d9e3f20b6c2f2df910089`). Eight overlapping accounts, UTC clocks and bill anniversaries; the small default smoke data is excluded.
- Occurrence fields: `history.at`, `saved.saved_at`, `action_receipts.confirmed_at`, `previews.created_at` (UTC); 243 dated records; 229 distinct recorded occurrences after coalescing a confirmation receipt with its paired history entry; 204 global distinct days; 2025-01-01–2026-12-31. Distinct dates by record source: history 114, saved 99, action_receipts 14, previews 14.
- 24/24 months. No missing months, malformed or out-of-window counted dates. Monthly real/mixed coverage below: public plan rates are source-backed calendar coverage, saved titles and billed amounts are mixed links/values, and all monthly private events themselves are 0% observed. No prospective monthly source capture is claimed; the unelapsed part of December 2026 consists only of scenario activity.
- Runtime cutoff: run `node evaluation/build.cjs --until 2026-11-20T12:00:00Z --account listener-cohort-4 --snapshot /tmp/infra-snapshot.json` where the input JSON is the public `env.snapshot` result. Pass stdout directly as `env.load_seed` arguments; the bundle and record count match without hand edits. Add a unique `--request-id` when loading repeatedly into the same run. Earlier cutoffs expose only records at or before the clock. Before the authored subscription start, the account is free with no ended subscription and no paid action.
- Recount actual delivered bytes: `node evaluation/build.cjs --check`. Deterministically rebuild the dataset and report: `node evaluation/build.cjs`.

| Month | Source-backed plan tiers | History with public rates / all history | Saved entries linked to public titles / all saves | Synthetic previews | Synthetic receipts | Distinct private dates |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2025-01 | 5/5 | 2/2 | 4/4 | 0 | 0 | 6 |
| 2025-02 | 5/5 | 3/3 | 6/6 | 0 | 0 | 9 |
| 2025-03 | 5/5 | 3/3 | 7/7 | 0 | 0 | 10 |
| 2025-04 | 5/5 | 4/7 | 4/4 | 3 | 3 | 11 |
| 2025-05 | 5/5 | 4/5 | 5/5 | 1 | 1 | 9 |
| 2025-06 | 5/5 | 4/4 | 5/5 | 0 | 0 | 7 |
| 2025-07 | 5/5 | 4/4 | 5/5 | 0 | 0 | 8 |
| 2025-08 | 5/5 | 4/4 | 4/4 | 0 | 0 | 7 |
| 2025-09 | 5/5 | 4/4 | 4/4 | 0 | 0 | 8 |
| 2025-10 | 5/5 | 4/6 | 2/2 | 2 | 2 | 8 |
| 2025-11 | 5/5 | 5/5 | 4/4 | 0 | 0 | 8 |
| 2025-12 | 5/5 | 5/6 | 5/5 | 1 | 1 | 11 |
| 2026-01 | 5/5 (two schedules) | 5/7 | 4/4 | 1 | 1 | 11 |
| 2026-02 | 5/5 | 4/6 | 4/4 | 1 | 1 | 11 |
| 2026-03 | 5/5 | 3/4 | 2/2 | 0 | 0 | 6 |
| 2026-04 | 5/5 | 4/6 | 5/5 | 2 | 2 | 12 |
| 2026-05 | 5/5 | 4/4 | 3/3 | 0 | 0 | 6 |
| 2026-06 | 5/5 | 4/4 | 2/2 | 0 | 0 | 6 |
| 2026-07 | 5/5 | 4/4 | 4/4 | 0 | 0 | 7 |
| 2026-08 | 5/5 | 5/5 | 4/4 | 0 | 0 | 9 |
| 2026-09 | 5/5 | 5/5 | 5/5 | 0 | 0 | 8 |
| 2026-10 | 5/5 | 5/7 | 4/4 | 2 | 2 | 9 |
| 2026-11 | 5/5 | 4/6 | 4/4 | 1 | 1 | 10 |
| 2026-12 | 5/5 | 4/4 | 4/4 | 0 | 0 | 7 |
