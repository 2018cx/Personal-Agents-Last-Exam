# Taskrabbit booking flow: capture and reproduction

App source snapshot: `55a1bcd5494d2637c699524efdaea61d23a9a58e` (local evidence commit; the submitted App files are cross-checked by checksum). The checkout includes the Web Host from PALE main `4d815e7c733d100a6783b1d59048c7eb0e450af6`. Run `reference-compare`, profile `sandbox`, smoke seed `fixtures/minimal.json`; Chromium 158.0.8127.0, 1363 × 936 CSS viewport, font-ready wait and 1200 ms settling. See [candidate metadata](candidate-capture.json), [reference metadata](capture.json), [score breakdown](layout-compare.txt) and [side-by-side report](report/index.html).

The three reference files are the previously reviewed full-page, signed-out Taskrabbit captures. The directory is the public San Francisco home-repair landing page; quotes and scheduling are two states of a single Taskrabbit provider layout. For quotes and the appointment dialog, the browser stopped before any confirmation, using a public civic location. The dates for the original captures and the subsequent same-state DOM read are recorded separately. The original files include no browser session exports, and the comparator consumes the committed JPEGs. The score measures structure, not final visual or implementation acceptance.

## Regenerate the self-contained report

From the repository root:

```sh
layout=apps/home-repair-slots/evidence/layout
skill=skills/env/skills/gui-layout-compare/scripts
python "$skill/layout_compare.py" "$layout/reference.json" "$layout/candidate.json" \
  --pass-mark 0.50 --report /tmp/home-repair-report
```

The report copies the six images and will work from the checkout without the PR ZIP. To recapture the App (requires Node, Python Playwright and Chromium):

```sh
out=$(mktemp -d)
CHROMIUM_PATH=/path/to/chromium python "$layout/collect-candidate.py" --settle-ms 1200 --out "$out"
python "$skill/layout_compare.py" "$layout/reference.json" "$out/candidate.json" \
  --pass-mark 0.50 --report "$out/report"
```

## Remeasure the public reference

The official collector can measure the stable public landing page independently:

```sh
python "$skill/layout_facts.py" /tmp/taskrabbit-directory.json \
  'directory=https://www.taskrabbit.com/locations/san-francisco/home-repairs' \
  --width 1363 --height 936 --settle-ms 1200 --shots /tmp/taskrabbit-shots
```

For the stateful pages, open the public Minor Home Repairs flow in Chrome, select a public San Francisco location, continue to provider estimates, then open availability for the first provider. Stop before submitting any booking. In the live browser, wait for fonts and availability, scroll to the document top, and collect each state with [the read-only FACTS compatibility script](facts-live-compatible.js) plus a full-page capture. Direct schedule/recommendations URLs alone do not recreate the state. If you have local snapshots from your own browser run, use the unmodified collector on each prepared same-state snapshot:

```sh
python "$skill/layout_facts.py" /tmp/taskrabbit-reference.json \
  directory=file:///path/to/directory.mhtml quotes=file:///path/to/quotes.mhtml \
  schedule=file:///path/to/schedule.mhtml \
  --width 1363 --height 936 --settle-ms 1200 --shots /tmp/taskrabbit-shots
```

The compatibility collector uses equivalent DOM traversal and native Range for text measurement; the [parity record](collector-parity.json) checks all fields against upstream FACTS. It omits request/session query parameters. The historical signed-out session itself is not exported; reference facts may differ if the live website changes. The bundled inputs reproduce the recorded report without a network or account.
