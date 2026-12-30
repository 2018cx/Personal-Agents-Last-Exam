# December 30 review follow-up: original approved scope
Target: [Jasonya Dec 26 review](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/5#issuecomment-8080570393). This follow-up does **not** represent implementation of the full marketplace expansion requested in that review.

## What is fixed within the approved scope

- One page heading below the breadcrumb; no redundant second hero title. Right-hand accessible FAQ disclosure chevrons rotate when expanded.
- Group available appointment cards by provider (no duplicate provider headings), preserving every exact eligible slot, displayed estimate and existing select action. Proper card heading size. Synthetic provider descriptions distinguish the actual fixture provider entries.
- Read-only exact start-time filter (local scenario clock), in addition to existing date, time-band, price and sort filters. Filter state never changes Core.
- Calendar selected day solid green; other actual available days tinted; unavailable days remain disabled. Existing close/Escape and booking flow remain unchanged.
- Replaced synthetic hero illustration with a rights-cleared **real photograph**, with visible attribution and separate asset license recorded in [GUI README](../../gui/README.md). It is not a Taskrabbit/provider photo.
- Provide current evidence of both independent default 2-provider smoke fixture and 6-provider Willow evaluation seed. The default seed is intentionally retained to preserve existing approved slot and downstream Task contracts. No false claim that it is a marketplace catalogue.

## Actual verification

Three isolated Chromium sandbox tests at 1280×900, 390×844 and 1920×1080. Each runs the legacy workflow, new exact-time filter, grouped headings, title/FAQ/calendar assertions, independent Core readback, stale race, reschedule/cancel, history and reset/replay. Test commands use the unchanged public PALE runtime (commit 43bb3f3ab2cf2c48863205ce97470c325d1ab6ca).

| Viewport | Default directory | Default quote filter | Availability | Willow six offers | Run |
|---|---|---|---|---|---|
| 1280×900 | [image](1280x900-offers.jpg) | [image](1280x900-provider-quotes.jpg) | [image](1280x900-provider-availability.jpg) | [image](1280x900-expanded-quotes.jpg) | [trace](1280x900-sequence.json), [log](browser-1280x900.log) |
| 390×844 | [image](390x844-offers.jpg) | [image](390x844-provider-quotes.jpg) | [image](390x844-provider-availability.jpg) | [image](390x844-expanded-quotes.jpg) | [trace](390x844-sequence.json), [log](browser-390x844.log) |
| 1920×1080 | [image](1920x1080-offers.jpg) | [image](1920x1080-provider-quotes.jpg) | [image](1920x1080-provider-availability.jpg) | [image](1920x1080-expanded-quotes.jpg) | [trace](1920x1080-sequence.json), [log](browser-1920x1080.log) |

The upstream structure comparator used the existing historical signed-out Taskrabbit reference facts, not new signed-in captures. At 1363×936 the final app gives:

- Default smoke: [0.60 mean PASS](smoke-layout-compare.txt), [directory](smoke-directory-app.jpg), [quotes](smoke-quotes-app.jpg), [schedule](smoke-schedule-app.jpg), [metadata](smoke-candidate-capture.json).
- Willow: [0.82 mean PASS](willow-layout-compare.txt), [directory](willow-directory-app.jpg), [quotes](willow-quotes-app.jpg), [schedule](willow-schedule-app.jpg), [metadata](willow-candidate-capture.json).

These are structural comparisons with archived reference states (not matched new signed-in snapshots or a claim of Taskrabbit-equivalence). Candidate metadata includes SHA-256 of the exact tested GUI source and snapshots; old score evidence is retained under evidence/layout. Real-data classification, fresh independent grouped DataSF check and explicit outstanding issues: [record kinds](../data/record-kinds.md), [current official checker report](../data/real-data-report.md). Synthetic offers are still identified honestly; no full real-data checker pass claimed.

## Still open outside the original scope

Actual Taskrabbit home/city/category marketplace, real individual Tasker listing data, profile/work photos and reviews, multi-city catalogue, actual signed-in account reference screenshots, profile/chat/payment and hourly fees need revised approved scope and a lawful/rights-cleared source. We do not have that authorization or those images. The current change neither scrapes Taskrabbit nor simulates genuine provider identities. No implementation of the broad scope is claimed.
