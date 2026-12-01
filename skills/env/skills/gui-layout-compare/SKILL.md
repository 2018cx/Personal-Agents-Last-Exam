---
name: gui-layout-compare
description: Measure in a real browser how closely an App's web pages reproduce the structure of the original product's pages (top bar, side rail, columns, cards, list rows, pictures), and score each page 1 or 0 once a control test shows that the score tells pages apart. Use this to add measured layout evidence and a side-by-side report page to a GUI environment's PR, or to check a rebuilt page against the original while building it.
---

# GUI layout comparison

Measure the implemented page and the original page in a real browser and compare the structure the browser laid
out, instead of judging screenshots. Both sides answer the same questions, and anyone can rerun the measurement. A
report page then shows each pair side by side with its numbers, for a reviewer to look at.

## Sources of truth

Read these from the repository the PR targets. They change over time, so follow what they say now.

- `docs/submission-evidence.md`: section 1, the GUI evidence and its index; the delivery evidence index.
- `docs/review/app-implementation-checklist.md`: the GUI reference comparison, and what GUI evidence records.
- `proposals/templates/environment-proposal.md`: where a proposal plans the comparison.
- `proposals/templates/pr-summary.md`: where a PR links its evidence.

This skill adds a measurement to the reference comparison. It does not replace the reference and implementation
screenshots or the ordered demonstration, it says nothing about whether controls work, and it adds no acceptance
rule. If this skill and those files disagree, follow the files. If the working directory is not a clone of the
repository, read them from GitHub at the PR's revision.

## What you need

- **Real reference pages.** Use the live original, or an MHTML saved from a live session of it with Chrome's
  "Save as, Webpage, Single File" or CDP `Page.captureSnapshot`. Internet Archive snapshots and screenshots do not
  work (`references/what-does-not-work.md`).
- **The App running**, so its pages can be opened in the same states.
- **The same states on both sides**, taken from the PR's GUI evidence (step 1). The control test needs at least three
  page types.
- **The same viewport on both sides**, the one the evidence records.
- Python 3.9 or newer with `pip install playwright`, and Google Chrome. Without Chrome, run
  `python3 -m playwright install chromium` once and pass `--browser chromium`.

## Steps

1. **Choose the pages from the evidence.** Each layout pair is one screenshot pair of the PR's evidence.
   - **With screenshots:** measure each reference screenshot's source URL in the state it shows, and the matching
     implemented page in the same state.
   - **Before screenshots exist**, at the proposal stage: take one page per GUI workflow the design plans, such as a
     list, a detail page, a seat map and each checkout step. List them in the comparison plan of the proposal's
     **Web / app construction** row.
   - **Names:** give each pair a short NAME, the same on both sides.
   - **N/A:** a step the original cannot show without a real purchase or sign-in is N/A with the reason, not a
     substitute page. A help article about a step is not that step's page.

2. **Measure both sides** at the evidence viewport, with a picture of each page for the report:

   ```sh
   python3 scripts/layout_facts.py reference.json --width 1920 --height 1080 --shots shots-ref home=https://www.example.com/ item=file:///path/item.mhtml
   python3 scripts/layout_facts.py candidate.json --width 1920 --height 1080 --shots shots-app --first "http://127.0.0.1:4317/#access=…" home="http://127.0.0.1:4317/#/" item="http://127.0.0.1:4317/#/item/123"
   ```

   - **`--first`:** a PALE App on the shared Web Host needs its access URL, as the server prints it, so every page
     is measured in that session.
   - **`--click`:** a state with no URL of its own, such as a view switched by a sidebar button, takes
     `--click NAME=TEXT`: once page NAME loads, it clicks the visible button, link or tab named TEXT. Repeat it for
     more clicks, in order. A page whose control is not found is left out.
   - **A form or an event first:** `--click` does not fill in forms or apply Infra events. For such a state, reach it
     with a Playwright script, as the PR's own capture script does, then evaluate `FACTS` from
     `scripts/layout_facts.py` on the page and save the result, and a picture with its `shoot`, in the same JSON
     shape.
   - **Failed pages:** a page that fails to load, or that shows a bot check or queue instead of itself, is reported
     and left out. A sign-in page served in its place is not caught: check the title printed for each page, and
     measure again any page whose title is not that page's.

3. **Run the control test.**

   ```sh
   python3 scripts/control_test.py reference.json candidate.json > control-test.txt
   ```

   It scores every candidate page against every reference page. It passes when, for at least 80% of the candidate
   pages, the own reference scores strictly higher than every other reference. Page types that share one layout tie
   with each other; the ties are listed and do not count as passes. Exit status 0 is a pass, 1 a failure, 2 too few
   pages. **If it fails, do not report the scores**; report the layout comparison as not run, with the reason.

4. **Score.**

   ```sh
   python3 scripts/layout_compare.py reference.json candidate.json > layout-compare.txt
   python3 scripts/layout_compare.py reference.json candidate.json --json > layout-compare.json
   ```

   For each page it prints:
   - the normalized score, the similarity, the floor and the ceiling, and the 1 or 0;
   - the other reference the page is most alike, and "but more alike …" when that beats its own reference;
   - each compared structure with the candidate value, the reference value and their agreement; the worst rows show
     what to fix. Then the structures neither page has, and the colours and type sizes, which are not scored.

   The last line gives the run's 1 or 0.

5. **Write the report page.**

   ```sh
   python3 scripts/layout_report.py reference.json candidate.json report --title "My App and the original"
   ```

   `report/index.html` shows the verdict, every page between its floor and its ceiling, one card per pair with the
   two pictures side by side (they scroll together) and its structure table, and the control test. It loads nothing
   from elsewhere; open it in a browser.

6. **Put the results in the PR** (next section).

## How the score works

The structure facts, all from what the browser laid out:

| Facts | Meaning |
| --- | --- |
| top bar height | the band of bars across the top: a header or navigation element, or a full-width bar that stands apart (fixed, a shadow, its own background, a border) |
| side rail width | a column on the left or right edge from the top bar down, 120 px to 40% of the page wide |
| columns, widest column | 2 to 4 blocks side by side in the main area, filling most of their container, the tallest at least 60% of the window tall; a shorter band, such as a picture beside a paragraph, is not a column layout |
| content starts at, content width | the main area's text: the 5th to 95th percentile of its left and right edges |
| cards across, card width, card height | the largest grid of at least three blocks of one kind, 150-520 px wide |
| list row width, list row height, cells per row | the largest list of at least three blocks of one kind wider than 520 px and up to 60% of the window tall, one under another in a single column |
| picture share | the share of the page covered by images, video, maps and stretched background images |

Blocks and text count within the first 2400 px, outside the site footer, which repeats on every page of a site, and
not where an ancestor's `overflow: hidden` cuts them away, as with a carousel's other slides. A block's kind is its
tag and first class: the items of a list share it, a page's sections do not.

- **Similarity.** Only the structures at least one of the two pages has are compared. One on both pages agrees by
  `1 - |candidate - reference| / the larger of the two` (for the content start the divisor is at least 100 px, for
  the picture share at least 0.10). One that only one page has agrees 0. The similarity is the mean, with no weights.
  A reference with no content column, card grid or list is unscored.
- **Colours and type sizes** are listed but not scored: nearly every page agrees on them, so they would lift any pair.
- **Floor.** A blank page has none of the reference's structures, so it scores 0.
- **Ceiling.** `--ceiling`, default 0.97: how alike two real pages of one type with different content usually are.
- **Normalized score.** `(similarity - floor) / (ceiling - floor)`, clipped to 0..1. 0 is a blank page, and 1 is
  as alike as two real pages of one type.
- **1 or 0.** A page is 1 when its normalized score reaches `--threshold` (default 0.70) **and** no other
  reference measured scores higher than its own (a tie is allowed). Pages of one site share their frame, so a page
  can clear the threshold against the wrong reference; the second condition catches that. The run is 1 when every
  page is 1.

## Where the results go in the PR

1. **Files**, in `apps/<app>/evidence/layout/`, beside the App's GUI screenshots:
   - `reference.json`, `candidate.json`;
   - `control-test.txt`;
   - `layout-compare.txt`, `layout-compare.json`;
   - `report/`, the report page with its pictures;
   - `README.md`, with what the implementation checklist asks GUI evidence to record:
     - the commands of steps 2 to 5;
     - the App commit, the Host and browser versions, the viewport and the settle time;
     - the synthetic run or account the App pages were measured in;
     - each page's URL or file on both sides;
     - each reference's source URL and capture date.

2. **The screenshot pairs** of the GUI evidence index that section 1 asks for, in `apps/<app>/evidence/README.md`
   or the App README. Section 1 asks each implementation screenshot to explain intentional layout differences.
   Beside each pair, give the page's normalized score and 1 or 0, for example in a **Layout** column reading
   `0.88 (1)`, and cite the worst rows of its structure table where a difference is explained. Write `N/A` with the
   reason for a pair with no measured page, and `not run` for every pair when the control test failed.

3. **The delivery evidence index** at the end of `docs/submission-evidence.md`. Its **Reference screenshots** cell
   takes a link or a justified N/A. In each GUI workflow's row, add a link to `evidence/layout/report/index.html`
   whose text gives the run, for example `[layout 8/10 at 0.70 -> 0; control test passed](evidence/layout/report/index.html)`,
   or `[layout not run: control test failed (2/10)](evidence/layout/report/index.html)`.

4. **The PR description:** link `apps/<app>/evidence/layout/` in the **Evidence** line of the PR summary. GitHub
   shows an HTML file as source, so say that the report opens from a checkout.

5. **Not committed:**
   - **MHTML captures.** An MHTML holds the original site's whole page and can hold personal data. Keep it outside
     the repository, and write in the README where it is kept. The facts files are enough to rerun steps 3 to 5.
   - **Unchecked URLs and pictures.** The facts files, the README and the report hold page URLs and pictures; check
     them for personal data before committing, as for the other screenshots. The report names a `file://` page by
     its file name only.

6. **In review:** in the review report of the implementation checklist, the layout result is an artifact of the
   **GUI reference comparison, sequence and isolation** row, not its verdict. A reference is a workflow comparison,
   not an order to copy branding or pixels, so a page at 0 is answered by fixing the layout or by explaining the
   difference.

## Limits

- Structure only: the text, the content of pictures and behaviour are not compared, and text and blocks are sampled
  to 2400 px from the top.
- A page that scrolls inside an inner container is measured in full, but its picture shows the window only.
- One viewport per run; measure again with `--width` and `--height` for other sizes, the same on both sides.
- Pages that keep loading or animating may need a longer `--settle-ms`.
- A control test that passes on one App says nothing about another; run it for every App.
