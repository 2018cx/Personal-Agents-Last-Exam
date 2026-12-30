# Home Repair Slots — real data classification (approved narrow scope)

| Record kind | Classification | Source and scope |
| --- | --- | --- |
| Provider names | Public-like, all fictional | Original approved synthetic cabinet-repair scope; not collected Taskrabbit Taskers. No redistribution permission for individualized marketplace records/photos. |
| Future appointment slots and fixed-total quotes | Public-like, all fictional | Date, time, availability and CNY scenario amounts are authored; they are not real offered Taskrabbit prices or USD conversions. |
| Past slots, reservations, bookings, event history | Private, synthetic | Household-only scenario records; no private personal data collected. |
| People, accounts | Private, synthetic | Isolated simulated bindings; no lived-in account. |
| Market context | Public real derived aggregate | 46 DataSF city/NAICS/month records shared by three evaluation profiles, not 138 unique records. [Archived aggregate](../../evaluation/sf-market.json), PDDL-1.0, grouped API response digest recorded. |
| Service photograph | Open licensed | One CC BY 2.0 cabinet-hinge photograph, separately attributed in [GUI README](../../gui/README.md); not a provider or Taskrabbit photo. |

[Review-only projection generator](generate-review-projection.py) enumerates all original default and evaluation data; it adds evidence IDs, splits slot classes by the recorded simulated clock, and counts the identical public table once. [Counts and original hashes](projection-counts.json) retain exact provenance. No runtime fixture changes were made. Current independent [DataSF recheck](market-source-recheck.json) compared the same grouped public query with the frozen original: 23/46 match; all 23 months for NAICS 236118 have exactly two additional registered locations. The original data is frozen, not silently updated. The official collect_stats scan uses the refreshed raw grouped data (no identifying terms), not the historical raw response, which was not available in this checkout. There are no Taskrabbit data samples to supply and the original DataSF per-record page screenshots were not retained. The real-data checker therefore reports **FAIL** for missing public marketplace data and archived visual examples; it is not represented as a pass. Approval of the dataset substitution / broader collection remains outstanding.
