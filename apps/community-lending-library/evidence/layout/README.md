# Dec 2 public myTurn vs. PALE desktop layout

The public KDLA myTurn [catalog](https://kdla.myturn.com/library/inventory/browse) and [item/availability](https://kdla.myturn.com/library/inventory/show/1284319) both returned HTTP 200 and were captured with headless Chromium 156.0.8078.79 at 1280 × 850, device scale 1, on 2026-12-02 at about 07:25–07:26 UTC. The synthetic implementation was captured in the shared Web Host at 07:28 UTC. Base: `6db7ea337bdbc35c2d788e4744053bfbb1b31551`. Runtime from main `a53babc328865678d04ca6d971ae7e4e0a3273ca` (runtime 1.6.0 / Core API 1.2.0).

| Same workflow state | Real reference | Implementation | Official desktop layout score |
| --- | --- | --- | ---: |
| Public catalog browse; results in grid mode | [myTurn](reference-catalog-browse.jpg) | [PALE](candidate-catalog-browse.jpg) | 0.53 |
| Item detail; availability calendar visible | [myTurn](reference-item-availability.jpg) | [PALE](candidate-item-availability.jpg) | 0.50 |
| Bound member's Holds, Loans, and Activity; staff desk tasks | [myTurn help: reservations](https://support.myturn.com/hc/en-us/articles/212531058-Reserving-items) and [loan renewal](https://support.myturn.com/hc/en-us/articles/229562248-Self-Renewal-of-Loans) | [Holds](../implementation/28-evaluation-holds.png), [loans](../implementation/26-evaluation-loans.png), [activity](../implementation/29-evaluation-activity.png) | N/A (account/staff views) |

[Official comparison output](layout-compare.txt): **0.52 average, pass threshold 0.50** across the two public workflow pairs. [Reference measurements](reference.json) · [implementation measurements](candidate.json). Both detail captures show item information and availability. The reference item is a discussion kit; the PALE item is a measuring tape. The comparator incorporates the difference in image coverage.

## Desktop and mobile navigation

[Core-backed navigation trace](navigation/proof.json): the 44-item catalog order comes from an independent Agent connection. At both 1280 × 850 and 390 × 820, the browser changes page size to 24, opens page 2, reloads to that same page, opens the last item and checks its identity and copy count against Core, then goes back to page 2 and forward to the same item. Both layouts fit the viewport. The Infra Core revision and business state stayed identical.

[Desktop catalog](navigation/1280-catalog.png) · [desktop item](navigation/1280-item.png) · [mobile catalog](navigation/390-catalog.png) · [mobile item](navigation/390-item.png)

## Reproduction

Use the proposed official [layout tool from #319](https://github.com/MatrAIx-ai/Personal-Agents-Last-Exam/pull/319) with its `layout_facts.py`/`layout_compare.py` available in `PALE_LAYOUT_DIR`. Set `PALE_RUNTIME_ROOT` to a current PALE checkout's runtime, `PALE_PLAYWRIGHT_MODULE` to the local Node Playwright module, and `CHROMIUM_PATH` to the Chromium executable. Python Playwright is needed for the public reference capture.

```bash
e="$PWD/apps/community-lending-library/evidence/layout"
export PALE_LENDING_LAYOUT_DIR=/tmp/pale-lending-layout
mkdir -p "$PALE_LENDING_LAYOUT_DIR"
python3 "$e/reproduce/capture-reference.py"
node "$e/reproduce/capture-candidate.cjs"
PALE_LENDING_LAYOUT_DIR="$PALE_LENDING_LAYOUT_DIR/navigation" node "$e/reproduce/check-navigation.cjs"
(cd "$PALE_LENDING_LAYOUT_DIR" &&
 python3 "$PALE_LAYOUT_DIR/layout_compare.py" reference.json candidate.json    --title 'Community Lending Library vs. myTurn')
```

[Ordered browser and independent Core evidence](../README.md#ordered-implementation-captures) is separate from the layout score. The browser runner also asserts stable back/forward/reload for catalog filters and item pages, month navigation, authorized deep links, and safe no-state rendering for an unauthenticated deep link.
