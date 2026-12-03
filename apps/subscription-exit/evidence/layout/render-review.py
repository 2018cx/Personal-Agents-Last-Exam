"""Build PALE #319 output and append separately labelled, unscored captures."""
from html import escape
import json
from pathlib import Path
import subprocess
import sys

base = Path(__file__).resolve().parent
evidence = base.parent
report = base / 'report' / 'index.html'
compare = Path(sys.argv[1]).resolve()
args = [sys.executable, str(compare), str(base/'reference.json'),
        str(base/'candidate.json'), '--title', 'Echo Arbor / Spotify: review evidence']
with (base/'layout-compare.txt').open('w') as output:
    subprocess.run(args, stdout=output, check=True)
metrics = subprocess.check_output(args + ['--json'], text=True)
(base/'summary.json').write_text(metrics)
html = report.read_text()
book = json.loads((base/'workflow-coverage.json').read_text())
trace_data = json.loads((evidence/'interaction-trace.json').read_text())
trace = {row['id']: row for row in trace_data['trace']}
assert set(trace) == {row['id'] for row in book}
ref, app = (json.loads((base/p).read_text()) for p in ('reference.json','candidate.json'))
assert set(ref) == set(app), 'Score only paired same-viewport DOM measurements'
assert set(ref) <= set(trace), 'Measured pages must be present in the workflow trace'
assert all(row['id'] in ref or row.get('reason') for row in book)
cards = []
for row in book:
    key = row['id']
    if key in ref:
        continue
    img = f'implementation/{key}.png'
    assert (evidence/img).is_file(), img
    extra = ''
    if row.get('reference'):
        im = row['reference']
        assert (evidence/im).is_file(), im
        href = escape('../../'+im, quote=True)
        extra = f'<div class="scroll"><a href="{href}"><img loading="lazy" src="{href}" alt="Qualitative reference, not a full scored pair"></a></div>'
    w, h = (trace[key]['viewport'][k] for k in ('width','height'))
    state = escape(trace[key]['expected'])
    cards.append(f'''
<section class="card workflow"><div class="page-head"><h3>{escape(row['title'])}</h3><span class="chip warn">N/A · not scored</span></div>
<div class="pair"><div class="pane"><div class="cap"><b>Original reference</b></div><p style="padding:0 12px">{escape(row['reason'])}</p>{extra}</div>
<div class="pane"><div class="cap"><b>Echo Arbor · actual Chromium {w}×{h}</b></div><div class="scroll"><a href="../../{img}"><img loading="lazy" src="../../{img}" alt="{escape(row['title'],quote=True)}"></a></div></div></div>
<p class="note">{state}</p></section>''')
heading = f'''<section class="card"><h2>Ordered workflow coverage</h2>
<p>{len(trace)} measured App captures; {len(ref)} same-state reference DOM pair(s). The scored report above and the qualitative evidence below are separate. Authenticated product states require a signed-in account with the applicable tier and history. Existing crops, historical exhibits and a Help article are shown only for context; these are not #319 DOM inputs.</p>
<p><a href="../layout-compare.txt">Raw #319 output</a> · <a href="../../README.md">Workflow index and source provenance</a> · <a href="../../interaction-trace.json">Independent Core trace</a></p></section>'''
marker = '<section class="card"><details><summary>How the score works'
assert html.count(marker)==1, 'Unexpected upstream report template'
report.write_text(html.replace(marker,heading+''.join(cards)+marker))
