# Subscription Exit: layout evidence

[Integrated review report](report/index.html) · [Raw #319 output](layout-compare.txt) · [Coverage by workflow](workflow-coverage.json) · [Independent Chromium/Core trace](../interaction-trace.json)

| Matching state | Spotify reference | Echo Arbor | Official #319 |
| --- | --- | --- | --- |
| Signed-in Free account overview, never subscribed | [Live overview](https://www.spotify.com/us/account/overview/) · [December 3 capture](../reference/spotify-free-overview-2026-12-03.png) | [Frame 21](../implementation/21-free-overview-no-billing.png) | **0.70**, 0.50 pass mark; previous GUI at the same Free state measured 0.44 |
| Signed-in Free subscription management, never subscribed | [Live manage page](https://www.spotify.com/us/account/subscription/manage/) · [December 3 capture](../reference/spotify-free-manage-2026-12-03.png) | [Frame 23](../implementation/23-free-manage-no-billing.png) | **0.82**, 0.50 pass mark. |
| Signed-in Free payment history, no payments | [Live payment history](https://www.spotify.com/us/account/payment-history/) · [December 3 capture](../reference/spotify-free-empty-payment-2026-12-03.png) | [Frame 22](../implementation/22-free-empty-payment-history.png) | Side by side; N/A numerically. The original empty page has no measurable content column, card grid or list. [Measured DOM facts](empty-payment-facts.json). |

The three original images are fresh Chrome screenshots from the authorized Free session, with the top-right account control masked after capture. No change to page layout or measured data and no credential, account detail or live payment record was exported. All matching pairs used at 1363×936 CSS pixels; the Spotify full-page image excludes its 15 px scrollbar. The overview and distinct subscription management page are scored. The captured Free account was never subscribed; it is compared to a matching clean Free binding, not the separate sandbox post-expiry state.

The Free account overview now uses the reference's centered single column, prominent plan card and grouped full-width member actions. Free subscription management likewise presents a centered plan card with its existing Free entitlements and a working account-return link; it neither starts a subscription nor offers payment. Echo Arbor branding, workflow scope, and independent sandbox state are unchanged. No purchase links or unsupported Account actions were copied. The App verifies all five navigation controls, revisions after reload/back/forward and an unchanged Core snapshot for read-only actions.

The archived November 28 Free crop, 2024 public exhibits C/D and December 1 Help capture remain contextual, not #319 inputs. Premium cancellation/withdrawal and real receipts still require an authorized account with the corresponding paid subscription lifecycle; no subscription or payment was changed to collect evidence.

## Reproduce

- Tested base: PR head `29bec33cb313a37b60c186a5f2142e2a077cb68c` plus this revision. December 3 upstream `4d815e7c733d100a6783b1d59048c7eb0e450af6` supplies runtime 1.6.0 / Core API 1.2.0 and official #319 v9 (identical runtime and skill trees to the previously pinned `a53babc328865678d04ca6d971ae7e4e0a3273ca`).
- Capture: cloud Chrome with settled live Spotify document; App Chromium 158.0.8127.0 via the shared Web Host. App uses a state-driven Free seed bound through Core Infra; desktop walk-through is 1280×900, mobile 390×844, and matched Free passes use 1363×936. No live Spotify data enters the application.
- Originals: the [compatibility adapter](cua-facts-compat.py) emits v9 geometry metric logic for the cloud browser's read-only DOM bridge. It substitutes equivalent JS/DOM primitives (map cache, DFS text walker, number parsing, 0/1 array and SVG element check), not layout calculations or scoring. It excludes the session URL query parameters from the published facts. Compute candidate facts in local Chromium with unmodified upstream FACTS. Keep raw input captures private and redact before publication.

```sh
S=/path/to/upstream/skills/env/skills/gui-layout-compare/scripts
L=apps/subscription-exit/evidence/layout
python3 "$L/cua-facts-compat.py" "$S/layout_facts.py" > /tmp/spotify-auth-facts.js
# Evaluate the function printed above in the authorized settled Spotify tab using
# the read-only browser bridge, recording displayed state and viewport, then capture it.
python3 - "$S/layout_facts.py" > /tmp/pale-facts.js <<'PY'
import ast, sys
for node in ast.parse(open(sys.argv[1]).read()).body:
    if isinstance(node, ast.Assign) and any(getattr(x, 'id', '') == 'FACTS' for x in node.targets):
        print(ast.literal_eval(node.value))
        break
PY
PALE_RUNTIME_ROOT=/path/to/upstream/runtime PLAYWRIGHT_MODULE=/path/to/playwright \
CHROMIUM_PATH=/path/to/chromium PALE_LAYOUT_JS=/tmp/pale-facts.js \
PALE_SCREENSHOTS=/tmp/subscription-exit-captures node apps/subscription-exit/tests/browser.cjs
python3 "$L/render-review.py" "$S/layout_compare.py"
```

The generated report opens directly from a checkout and contains both images for each measured pair. It links the raw score, the App state trace, and the separate unscored capture pairs.
