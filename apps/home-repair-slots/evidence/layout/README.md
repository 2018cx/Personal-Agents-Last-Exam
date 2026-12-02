# Home Repair Slots: layout review

Review: [Jasonya, December 2](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/5#issuecomment-7330123725). The GUI now leads with the provider and appointment window, shows the estimate as a labeled total, and keeps the confirmation action full-width on mobile. Reservation ID, state, discard, navigation and stale-state safeguards are preserved. No payment, messaging or branding was added.

| Stage | App evidence | Exact live Taskrabbit layout eligibility |
| --- | --- | --- |
| Compare available appointments | [Offers](../web-host/01-offers.png) | Not captured. Signed-out [live booking entry](https://www.taskrabbit.com/book/2064/details) reached mandatory location/scoping before Taskers and prices. The [public directory](https://www.taskrabbit.com/locations/chicago/door-repair) shows featured profiles/reviews, not date-specific offers. Neither was scored against the App's offer table. |
| Review before confirming | [R3 / S2](../compact/08-alternative-review.png) | Not captured. The live funnel did not reach the confirmation state. The publisher's mobile image supports the visual comparison in the evidence index, not the browser score. |
| See the confirmed appointment | [B5 / S2](../compact/09-confirmed.png) | N/A for live measurement: needs an authorized completed booking. The publisher's sample remains workflow evidence only. |
| Change an appointment | [Choose replacement](../web-host/11-move-prompt.png), [result](../web-host/12-move-result.png) | N/A: needs authorized access to an existing Taskrabbit booking. Official help is procedural evidence only. |
| Cancel an appointment | [Prompt](../web-host/13-cancel-prompt.png), [result](../web-host/14-cancel-result.png) | N/A: same existing-booking restriction; no actual cancellation attempted. |
| Read past appointment | [Read-only booking](../web-host/17-past-read-only.png) | N/A: needs private booking history. |

No comparable live reference pair was scored; this is not a layout-score pass. No real booking, payment, account access or provider contact was performed. The retained public reference screenshots and live comparison eligibility are deliberately separate.

## Reproduction

Actual App capture used Chromium 158.0.8127.0 / Playwright 1.56.1, Node 24.22.3, official Web Host at main `a53babc328865678d04ca6d971ae7e4e0a3273ca`, sandbox run `review-browser`, and 1280×900 / 390×844 viewports. See the [sequence](../web-host/sequence.json) for actions, fixture results and independently read Core versions. Original access was probed on December 2, 2026 UTC in a separate signed-out browser context. No live-session IDs, private data, or MHTML are shipped.

From the App directory:

```sh
npm test
node tests/core.cjs
node tests/evaluation.cjs
node ../../runtime/cli.cjs verify --app "$PWD"
PALE_PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_PATH=/path/to/chromium \
  PALE_EVIDENCE_DIR=/tmp/pale5-desktop node tests/browser.cjs
PALE_NARROW_VIEWPORT=1 PALE_PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_PATH=/path/to/chromium \
  PALE_EVIDENCE_DIR=/tmp/pale5-mobile node tests/browser.cjs
```

For a legitimate matching reference, use [GUI layout comparison](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/blob/a53babc328865678d04ca6d971ae7e4e0a3273ca/skills/env/skills/gui-layout-compare/SKILL.md). Use the same states and viewport, save v9 facts from a live page or authorized MHTML and from the existing App replay, and run `layout_compare.py`. Preserve any expected capture failure in the comparison; do not substitute a directory, article or native-app screenshot.
