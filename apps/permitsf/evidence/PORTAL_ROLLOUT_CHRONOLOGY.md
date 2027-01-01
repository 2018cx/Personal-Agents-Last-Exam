# Fictional account chronology and public service rollout

The synthetic history bank uses the general-public rollout milestones reported by
the City, not beta dates or dates on imported permit records. Sources:

- [PermitSF portal weekly status report, September 21, 2026](https://media.api.sf.gov/documents/PermitSF_portal_Weekly_Status_Report_-_September_21_2026_1.pdf#page=4), pp. 2 and 4.
- [Building Inspection Commission, August 19, 2026, Item 4](https://media.api.sf.gov/documents/BIC_Meeting_8-19-26_Item_4_sHD1eKH.pdf#page=5), p. 5 (separately identifies beta coverage).

| General-public launch | Scenario services | Pre-adjustment fictional histories |
|---|---|---:|
| February 13, 2026 | Fire construction (alarm and sprinkler), special events, doors/siding/windows | 21 |
| April 13, 2026 | Water flow, contractor authorization | 41 |
| June 22, 2026 | Re-roofing, signs/awnings | 190 |
| September 14, 2026 | OTC/Express electrical standard and non-addressed, plumbing/mechanical, kitchen/bath | 555 |
| Total | | 807 |

The specific solar/storage service launch date is not established by these
documents. Its generated dates have not been shifted by this check. No
conclusion about individual historical permit dates is drawn from the general
launch dates.

The generator deterministically re-dates only the 807 fictional applications
whose creation preceded their applicable listed milestone. It preserves the
original elapsed time between creation, application history, updates, private
messages, payments, inspection booking/cancellation records and generated
artifacts. Offset selection by a hash of the synthetic application ID spreads
the affected histories over their available post-launch interval; all historical
events remain before the scenario clock (December 31, 2026, 08:00 Pacific).
Existing inspection appointment slots in January 2027 remain unchanged. Where
a pre-existing fictional related building application would now be created
after its dependent application, the reference is repaired with an eligible
earlier same-account same-address building application, or omitted if none
exists (42 changed references).

All application counts, IDs, service classifications, statuses, addresses,
project descriptions, valuations, fees, amounts and receipt/permit numbers are
unchanged. Frozen public records, public record identifiers, and all real and
synthetic record labels are byte-identical. This is chronology for local
fictional fixtures, not a claim that such submissions, payments or contact
events occurred in the City portal. The official weekly report is documentary
rollout evidence, not a claim of signed-in UI state availability.

Reproduce: `node scripts/generate-users.cjs` and
`node --test --test-name-pattern='documented public service rollout' tests/accounts.test.cjs`.
Full per-service counts and the final bank SHA-256 appear in
`fixtures/users.manifest.json`.
