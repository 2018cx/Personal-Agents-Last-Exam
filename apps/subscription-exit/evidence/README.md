# Subscription Exit: account and cancellation evidence

Scope: [approved plan](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/blob/118a5f0665b5c0c9d542a722b4ed73cf371be147/proposals/environment/subscription-exit.md), [review](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/20#pullrequestreview-6122125081), [policy](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/blob/b4c340d3981a0d0cf21ed8fef99ab320f659c07c/docs/submission-evidence.md). Echo Arbor has an independent fictional design. Attributed reference screenshots are review evidence only, not runtime assets or MIT-licensed code/data.

## Matched views and provenance

| Workflow | Original product reference | Echo Arbor actual browser |
| --- | --- | --- |
| Free account overview and plan card | ![Existing Spotify Free plan crop](reference/spotify-free-2026-11-28.jpg) [Spotify signed-in overview](https://www.spotify.com/us/account/overview/), captured 2026-11-28. Existing 825×282 crop excluded name, email and billing fields. [Original capture details](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/20#issuecomment-7237592735). | ![Echo Arbor full Free account](implementation/13b-free-account-overview.png) Also see [paid account overview](implementation/01-account-overview.png). Same entry intent; explicit next bill and payment-method status. |
| Start cancelling from plan management | ![Historical Spotify Cancel Plan card](reference/spotify-exhibit-c-2024.png) [NMPA public letter, exhibit C, p. 5](https://www.musicbusinessworldwide.com/files/2024/06/2024.06.12-NMPA-Letter-to-FTC-re-Spotify-FINAL.pdf#page=5), published 2024-06-12. Original capture timestamp, URL and viewport undisclosed; source cropped. No visible identity or payment credentials; no further masking. | ![Echo Arbor paid Manage subscription](implementation/02-manage-paid.png) Independent sandbox. No paid upgrade or resubscribe. |
| Review lost benefits and effective date | ![Historical Spotify benefits review](reference/spotify-exhibit-d-2024.png) [Same letter, exhibit D, p. 5](https://www.musicbusinessworldwide.com/files/2024/06/2024.06.12-NMPA-Letter-to-FTC-re-Spotify-FINAL.pdf#page=5), published 2024-06-12. Original capture timestamp, URL and viewport undisclosed; source cropped. No visible identity or payment credentials; no further masking. | ![Echo Arbor benefits comparison](implementation/03-cancel-benefits.png) Then [optional reason](implementation/04-cancel-reason.png); UI-only, not collected. |
| Final confirmation and result | [Official Spotify public Help screenshot](reference/spotify-official-help-2026-12-01.png) · [source URL](https://support.spotify.com/us/article/cancel-premium/), captured 2026-12-01 UTC, full public article, no personal fields. This documents the next-billing-date switch to Free; it is not authenticated product confirmation. | [Final confirmation](implementation/05-cancel-confirm.png) → [distinct result](implementation/07-cancel-result.png) → [persisted after reload](implementation/08-activity-after-reload.png). |
| Rejected and empty states | Public help describes the Free account state; no authenticated Premium rejection or empty-state source was captured. | [Free account](implementation/13b-free-account-overview.png), [stale denial](implementation/14-stale-denied.png), [empty favourites](implementation/15-empty-favourites.png). |

**Reference limit.** The earlier signed-in Free capture is a crop. The authentic Premium product references above are historical source excerpts, not current full pages. Free cannot open the current authenticated Premium management, reason, final confirmation or post-cancellation views. No real purchase, cancellation, withdrawal or account change was performed. A current full-page Premium reference still requires authorized access or a reviewer-approved alternative; it is not claimed here.

## Reproduce current implementation

Images are full-page actual Chromium Headless Shell 156.0.8078.79 screenshots from the shared Web Host on main b4c340d3981a0d0cf21ed8fef99ab320f659c07c. Desktop: 1280×900, browser zone America/Los_Angeles. Mobile: 390×844, Asia/Shanghai. Both render account dates in UTC. Bound synthetic run subscription-browser uses named fictional holders and independent Agent/Infra clients. Set PALE_SCREENSHOTS=/tmp/subscription-proof and run node tests/browser.cjs. The validation archive carries exact candidate metadata and all 20 ordered PNGs plus browser-trace.json. All PNGs are in this directory for immediate inspection.

| Order | Actual action and checked outcome |
| --- | --- |
| 01–02 | Open bound account and Manage subscription; plan, amount, next date, payment status and navigation without ID entry. |
| 03–05 | Cancel → compare lost benefits → choose optional reason → final confirm; no decision persisted before final click. |
| 06 | Keep plan and repeat same-time abandon; entitlement and receipt count unchanged. |
| 07–08 | Confirm a new cancellation, observe its Free switch date, and reload into persisted account and merged activity. |
| 09–10 | Review withdrawal and price; abandon a second-tab draft, resume original, confirm and see retained paid status. |
| 11–12 | Independent Agent update is visible when reopening Account; renewed-period cancellation takes effect at the next modeled boundary. |
| 13–13b | Exact boundary exposes Free, no upcoming bill or paid cancellation, and retained favourites. |
| 14 | Stale click is rejected with friendly guidance; Infra verifies no mutation; reset and replay. |
| 15–17 | Arbitrary-cutoff empty favourites, Student pricing and historical dated bills, newest-first saved dates. |
| 18–19 | Mobile plan and final confirmation fit; Keep plan abandons without changing access. |

The [previous Qwen3-4B-Instruct-2507 model smoke tests](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/20#issuecomment-7235504194) ran against 6b1c138; no new model run is claimed. See [evaluation coverage](../evaluation/COVERAGE.md) and [reproduction commands](../VALIDATION.md). No external app, payment integration or real account is involved in these validation runs.
