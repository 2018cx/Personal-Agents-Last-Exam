---
name: gui-layout-compare
description: Measure how closely an App's web pages reproduce the layout of the original product's pages. A real browser reports twelve layout facts for both sides (header, content column, card grid and result rows, type sizes, colours), a plain per-fact comparison gives a 0-1 score with a row-by-row table, and a control test decides whether the score can be trusted. Use this when building or reviewing a GUI environment that must look like the original, and screenshots alone cannot show how close it is.
---

# GUI layout comparison

Compare the layout of an implemented page with the original product's page by measuring both in a real browser,
instead of judging screenshots. The browser reports the boxes it laid out, so both sides are asked the same
question in the same way and the answer is a set of numbers anyone can recheck.

This adds a measured comparison to the GUI evidence described in `docs/submission-evidence.md` (reference and
implementation screenshots, ordered demonstrations). It does not replace the screenshots or the demonstration,
and it says nothing about whether controls work.

## What is measured

`scripts/layout_facts.py` opens each page at a fixed viewport (1336 x 950 by default) and records:

| Fact | Meaning |
| --- | --- |
| header height, header colour | the top bar that spans the page |
| content starts at, content width | the main column, from the 5th to the 95th percentile of the text's left and right edges |
| cards across, card width, card height, gap between cards | the largest group of same-shaped repeated blocks 150-520 px wide |
| result row width, result row height | the same for repeated blocks wider than 520 px |
| body text size, heading size | in CSS px |
| page colour, text colour | from the computed styles |

`scripts/layout_compare.py` turns the facts into a score per page:

- **Similarity.** Each fact the reference reports scores `1 - |candidate - reference| / the larger of the two`
  (colours by RGB distance). A fact the reference has and the candidate lacks (no header bar, no card grid)
  scores 0. A page's similarity is the mean over the reference's facts, with no weights. A reference with fewer
  than seven facts is unscored: it did not render enough of itself.
- **Floor and ceiling.** The floor is the similarity of a blank page in the reference's own background colour:
  it matches the background and nothing else. The ceiling (`--ceiling`, default 0.97) is how alike two real pages
  of the same type and different content usually are, the best a rebuild with its own content can expect.
- **Normalized score.** `(similarity - floor) / (ceiling - floor)`, clipped to 0..1. 0 is a blank page, 1 is as
  alike as two real pages of one type.
- **1 or 0.** A page is 1 when its normalized score reaches the threshold (`--threshold`, default 0.70) **and** it
  is most alike its own reference: its score against its own reference is not below its score against any other
  reference page measured. Pages of one site share a header, fonts and colours, so a page can clear the threshold
  against the wrong reference; the second condition catches that. The run is 1 only when every page is 1.

## Setup

- Python 3.9 or newer, and `pip install playwright`.
- Google Chrome installed (the default, `--browser chrome`), or Playwright's own build: run
  `python3 -m playwright install chromium` once and pass `--browser chromium`.
- Use the same browser, viewport and settle time for the reference and the candidate.

## Steps

1. **Choose the pages from the evidence.** Measure the same pages and states the PR's GUI evidence shows, so every
   layout row lines up with one row of that evidence.
   - **The PR has screenshots.** For every reference screenshot, measure its source URL in the state it shows. For
     the matching implementation screenshot, measure the implemented page in the same state, at the viewport the
     evidence records.
   - **No screenshots yet**, for example at the proposal stage: take one page per GUI workflow the design plans,
     such as a list, a detail page, a seat map and each checkout step. Use the same states on both sides.
   - **Name each pair.** Give each page pair a short NAME and use the same NAME on both sides. A workflow step that
     cannot be captured on the original, such as an order confirmation that needs a real purchase, gets an N/A with
     the reason instead of a substitute page.
   - **At least three.** The control test needs three page types or more.

2. **Get a real reference.** Use the live original page, or an MHTML saved from a live session of it (open it as
   `file:///…/page.mhtml`). Pick the same state on both sides: same query, same scroll position, logged in or not.
   Do not use Internet Archive snapshots: an archived copy of a modern site renders without much of its layout
   (see `references/what-does-not-work.md`).

3. **Measure both sides.**

   ```sh
   python3 scripts/layout_facts.py reference.json home=https://www.example.com/ results="https://www.example.com/search?q=lamp" item=https://www.example.com/p/123
   python3 scripts/layout_facts.py candidate.json home=http://127.0.0.1:8080/ results="http://127.0.0.1:8080/search?q=lamp" item=http://127.0.0.1:8080/p/123
   ```

   Each line it prints is a quick summary of one page (header height, content column, cards, rows). A page that
   fails to load is reported and left out; fix it and measure again.

   A PALE App on the shared Web Host only works after its access URL has been opened. Pass that URL, as the server
   prints it (`http://127.0.0.1:PORT/#access=…`), with `--first`. Every page is then measured in the same browser
   session, so each page gets its fonts and data.

4. **Run the control test first.**

   ```sh
   python3 scripts/control_test.py reference.json candidate.json
   ```

   It scores every candidate page against every reference page. If a candidate does not score highest against its
   own reference, the score is not telling these pages apart and must not be reported. A pass needs the own
   reference to be the strict best for at least 80% of the pages. Page types that share one layout (an outbound
   and a return flight list, for example) tie with each other; ties are listed and are not failures of the method.
   Exit status 0 is a pass, 1 a failure, 2 too few pages.

   It also counts, at the threshold, how many right and wrong pairings reach it, and prints the band in which a
   threshold alone would separate them on these pages. Wrong pairings above the threshold are expected on one
   site, because its pages share a frame; the "most alike its own reference" condition of the 1/0 handles them.

5. **Score.**

   ```sh
   python3 scripts/layout_compare.py reference.json candidate.json          # table per page
   python3 scripts/layout_compare.py reference.json candidate.json --json   # for a report
   ```

   Each page line gives the normalized score, the similarity, the floor and the ceiling, the other reference the
   page is most alike, and the page's 1 or 0. A page that is more alike another reference says so ("but more alike
   movies"). The table shows candidate and reference values and the agreement for every fact, so the fix for a low
   score is usually readable from its worst rows. The last line gives the run, for example
   `pages at 1 (normalized >= 0.70 and most alike their own reference): 3/3  ->  1`.

6. **Put the results in the PR's evidence** (see the next section).

## Where the results go in the PR

`docs/submission-evidence.md` (section 1, GUI) asks for an evidence index in the App README or a linked
`evidence/README.md`, with the reference and implementation screenshots kept in that evidence directory. The layout
comparison goes beside those screenshots:

1. **Files.** Save them in the App's evidence directory, for example `evidence/layout/`:
   - `reference.json` and `candidate.json`, the two outputs of `layout_facts.py`;
   - `control-test.txt`, the output of `control_test.py`;
   - `layout-compare.txt` and `layout-compare.json`, the outputs of `layout_compare.py` without and with `--json`.
2. **Index.** In the evidence index, on the row of each GUI workflow, add a link to `evidence/layout/` next to the
   screenshot pair it measures. Next to the link, write the pages compared, their similarity and 1/0, the
   threshold and the control test result, for example
   `layout: home 0.86 (1), results 0.78 (1), item 0.64 (0); 2/3 at 0.70 -> 0; control test passed`.
3. **How to rerun.** Next to the files, write down:
   - the App commit;
   - the browser and its version, the viewport and the settle time;
   - for every page, the URL or file measured on each side;
   - for each reference, its source URL and capture date.

   A reviewer then runs the same three commands and gets the same numbers.
4. **What not to commit.** Do not commit MHTML captures or anything with personal data. Capture only references
   you are allowed to capture. The facts files hold measurements and the page URL only, so check those URLs for
   personal data before committing.
5. **How to read the score in review.** A reference is a workflow comparison, not a requirement to copy the
   original's branding or match its pixels. A lower score is not a failure by itself. Use the fact table to state
   the intentional layout differences that the implementation screenshots must explain. A score without a passed
   control test is not evidence: report it as not run, with the reason.

## Limits

- Layout only: the score does not look at text content, images, behaviour or anything below the measured area
  (text is sampled down to 2400 px from the top).
- One viewport per run. Measure again with `--width` and `--height` for other window sizes, the same on both sides.
- Pages that keep loading or animating may need a longer `--settle-ms`.
- A pass on one site is not a pass on another: run the control test for every App you score.
