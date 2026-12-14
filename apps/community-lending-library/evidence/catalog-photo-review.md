# Catalog image removal and item availability

The App includes no product photographs. The text-only catalog preserves [44 linked IndyPL records](../data/indy-public-facts.json) and their item IDs. Each description is read from Core. The [photo manifest](../gui/credits.json) is empty, and the [catalog credits](../gui/credits.html) identify the source of factual metadata. The former photo directory, conversion script and photo links are removed.

- [Catalog checks](../tests/photos.cjs) compare all 44 records with the source facts, check the eight smoke items and reject images or image references in the GUI.
- [Web Host checks](../tests/host.cjs) verify all 44 former photo URLs return HTTP 404.
- [Browser checks](../tests/browser.cjs) read all 44 catalog summaries through a separate Agent connection. [Detail checks](layout/reproduce/capture-candidate.cjs) open each of those items and compare the line under the calendar to the number of available copies read from Core. Neither path permits an image request or an external request.
- The full evaluation seed yields four items with zero available copies, 24 with one and 16 with two. All 44 show the correct count and noun. The checks retain the original item IDs and confirm the same Infra snapshot and version after browsing.

| Available | Example on the current Web Host | Calendar line |
| ---: | --- | --- |
| 0 | [Knitting Needle Set, I6](layout/photo-detail-i6.png) | 0 copies currently available. |
| 1 | [United States Floor Puzzle, I29](layout/photo-detail-i29.png) · [Digital Kitchen Scale, I37](layout/photo-detail-i37.png) · [Knitting Loom Craft Kit, I26](layout/photo-detail-i26.png) | 1 copy currently available. |
| 2 | [2-in-1 Laser Tape Measure, I1](layout/candidate-item-availability.jpg) | 2 copies currently available. |

[Catalog](layout/candidate-catalog-browse.jpg) · [Official comparison](layout/report/index.html) · [Reproduction](layout/README.md)

The public KDLA myTurn reference screenshots in the comparison document that site's workflow. They are separate from the App and its IndyPL catalog.
