# Real data: home-repair-slots mirroring Taskrabbit (original narrow synthetic booking scope; separate DataSF aggregate context)

Collected sources (dataset.json): datasf-registered-business-locations (2026-12-11)

| Record kind | Month | real | mixed | filled | synthetic | Check |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| providers | all | 0 | 0 | 0 | 20 | real+mixed 0% REVIEW |
| offers | 2027-01 | 0 | 0 | 0 | 25 | real+mixed 0% REVIEW |
| past_slots | all | 0 | 0 | 0 | 38 | private |
| bookings | all | 0 | 0 | 0 | 35 | private |
| reservations | all | 0 | 0 | 0 | 28 | private |
| history | all | 0 | 0 | 0 | 76 | private |
| people | all | 0 | 0 | 0 | 4 | private |
| accounts | all | 0 | 0 | 0 | 4 | private |
| market_context | 2025-01 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-02 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-03 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-04 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-05 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-06 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-07 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-08 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-09 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-10 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-11 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2025-12 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-01 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-02 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-03 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-04 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-05 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-06 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-07 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-08 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-09 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-10 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |
| market_context | 2026-11 | 2 | 0 | 0 | 0 | real+mixed+filled 100% |

## Local collection against the seed

| Record kind | Collected locally | Pages | Raw files | Raw size | Months | In the seed | Seed share |
| --- | ---: | ---: | ---: | ---: | --- | ---: | ---: |
| market_context | 46 | 1 | 1 | 0 MB | 2025-01 2, 2025-02 2, 2025-03 2, 2025-04 2, 2025-05 2, 2025-06 2, 2025-07 2, 2025-08 2, 2025-09 2, 2025-10 2, 2025-11 2, 2025-12 2, 2026-01 2, 2026-02 2, 2026-03 2, 2026-04 2, 2026-05 2, 2026-06 2, 2026-07 2, 2026-08 2, 2026-09 2, 2026-10 2, 2026-11 2 | 46 | 100.0% |

## Seed clocks

- evidence/data/smoke-projection.json: 2027-01-12T09:00:00+08:00
- evidence/data/willow-projection.json: 2027-01-12T09:00:00+08:00
- evidence/data/cedar-projection.json: 2027-01-12T09:00:00+08:00
- evidence/data/fern-projection.json: 2027-01-12T09:00:00+08:00
- evidence/data/market-context-deduplicated.json: 2027-01-12T09:00:00+08:00

## Examples: the saved page with personal data redacted beside the stored record

- market_context: market-2026-03-236118, market-2025-03-236118, market-2026-10-236118

## Review notes (advisory)

- providers: below 80% real across all its records

- offers: 1 month below 80% real (2027-01)

## Evidence checks

FAIL

- providers: no collection date for its sources in dataset.json
- providers: no local collection statistics in the manifest
- offers: no collection date for its sources in dataset.json
- offers: no local collection statistics in the manifest
- market_context: 3 drawn examples lack their side-by-side picture in evidence/data/examples/ (e.g. market-2026-03-236118, market-2025-03-236118, market-2026-10-236118)
