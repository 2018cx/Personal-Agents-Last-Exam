# Subscription Exit: layout evidence

[Integrated review report](report/index.html) · [Raw #319 output](layout-compare.txt) · [Workflow coverage manifest](workflow-coverage.json) · [Independent Chromium/Core trace](../interaction-trace.json)

The report includes a direct screenshot and reference-availability reason for each of the 21 ordered App captures. The four authentic candidate references are labelled qualitative: one signed-in Free plan crop, two historical product exhibits, and one workflow documentation capture. Official #319 results are displayed separately above them. The Spotify account check on December 3, 2026 redirected to sign-in; no existing account selection was offered. A Free account also does not have the relevant Premium, scheduled-cancellation or historical billing states. No live subscription, cancellation, withdrawal or payment was made.

| Spotify reference | Workflow and capture scope |
| --- | --- |
| [Free account overview](https://www.spotify.com/us/account/overview/) | November 28 signed-in crop, used as visual reference for the Free plan state. |
| [Premium exhibits C and D](https://www.musicbusinessworldwide.com/files/2024/06/2024.06.12-NMPA-Letter-to-FTC-re-Spotify-FINAL.pdf#page=5) | Historical June 12, 2024 captures of cancellation benefits and transition to Free. |
| [Spotify Help: cancellation](https://support.spotify.com/us/article/cancel-premium/) | Official process description, captured December 1. |
| Current account, confirmation and receipt routes | Signed-in account views. Premium actions and receipt history depend on the account's plan and billing activity. |

These sources are indexed by workflow stage. The original-product measurements in #319 use matched live browser DOM or browser-exported MHTML; the references above provide visual and workflow context.

Candidate facts were measured in real Chromium 158.0.8127.0 by evaluating the unmodified #319 version-9 `FACTS` function at 1280×900 on seeded Core Web Host routes after their workflow transitions and after document fonts became ready. Nineteen desktop and two mobile (390×844) screenshots are linked from the evidence. The actor uses the locally supplied fake accounts, not any Spotify account; captures contain no host access token. The route labels in the observations omit ephemeral preview/receipt references. The same-state scoring inputs are listed separately from the App observations.

## Reproduce the candidate observations

Use [PALE runtime](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam) at `4d815e7c733d100a6783b1d59048c7eb0e450af6` (identical runtime and #319 skill trees to the capture baseline `a53babc328865678d04ca6d971ae7e4e0a3273ca`), runtime 1.6.0 / Core API 1.2.0. The revision builds on PR head `7f95f6af4bc06eebdf9340991cb227fb0152b337`. The same JavaScript is extracted from upstream without modifying its contents.

```sh
SKILL=/path/to/upstream/skills/env/skills/gui-layout-compare/scripts
python3 - "$SKILL/layout_facts.py" > /tmp/subscription-exit-facts.js <<'PY'
import ast, sys
src = ast.parse(open(sys.argv[1]).read())
for stmt in src.body:
    if isinstance(stmt, ast.Assign) and any(getattr(x, 'id', '') == 'FACTS' for x in stmt.targets):
        print(ast.literal_eval(stmt.value))
        break
PY
PALE_RUNTIME_ROOT=/path/to/upstream/runtime \
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright \
CHROMIUM_PATH=/path/to/chromium-headless-shell \
PALE_SCREENSHOTS=/tmp/subscription-exit-captures \
PALE_LAYOUT_JS=/tmp/subscription-exit-facts.js \
node apps/subscription-exit/tests/browser.cjs

L=apps/subscription-exit/evidence/layout
python3 "$L/render-review.py" "$SKILL/layout_compare.py"
```

Open the report from a checkout; GitHub normally shows its source. To add new measurements, place matching original and candidate DOM facts under the same frame ID in reference.json and candidate.json, include the unmodified collector screenshots, and regenerate the report. Match viewport, state, and account tier before scoring. Keep raw session HTML private and scrub all images before publication.
