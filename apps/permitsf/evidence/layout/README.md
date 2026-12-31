# Actual PermitSF layout comparison — v2

A real-browser visual comparison was run using the upstream v9 layout facts/comparison implementation at matching **1363 × 936** viewports. On the source website, the contributor's authorized empty account was used, with personal details masked in reference evidence. No real application or fee was submitted. For the candidate, a separate synthetic empty account was seeded through Infra (app fixture kept intact), then authenticated through the actual local login flow.

- [Original measured browser facts](reference.json) and [actual redacted reference screenshot inventory](reference-image-index.json); 34 genuine reference screenshots.
- [Equivalence verification](compat-verification.json) for the read-only browser-compatible source-measurement adaptation of upstream FACTS v9. Original upstream FACTS and the compatible variant matched exactly in six independently tested local states; candidate uses original upstream FACTS as documented in [capture information](capture-info.json).
- [Candidate facts](candidate.json), [official comparison JSON](layout-compare.json), [human-readable result](layout-compare.txt), [side-by-side HTML report](report/index.html).
- **Official numerical result:** 35/35 matched states scored, average **0.8479** (pass mark 0.50), all 35 individual pages ≥0.50, no unscored states. Final polish captured all 35 in one complete browser sweep; see capture information.

The source record-files state was measured but has no source-side screenshot; the original record detail and two account views have privacy-cropped screenshot evidence. Do not represent these as full-size original screenshot pairs. Source authentication steps and real nonempty private application/form/payment/inspection/message states have not been all directly captured and cannot be fabricated. Obtain reviewer-approved references or N/A decisions for states that would require real transactions. The computed score covers the 35 actual measured states only, **not** a conclusion that every private reference state is available or that the App is accepted.

The visual polish pass improves all nine previously sub-threshold pages to at least 0.50, with the lowest page at 0.5421. The [before/after score table](layout-polish-delta.json) uses identical original browser measurements and the unmodified upstream comparator. Source-aligned search suggestions are ranked from genuine catalog records with the exact number first; profile rows, public guidance, and compact pages have been refined with accessible native controls. The local implementation uses licensed comparable photographs and a read-only DataSF map rather than original protected imagery, keeps specific local/nonofficial disclosure, and provides expandable historical filters not present in the original PermitSF public search.

Reproduce local capture from the pinned public repository after installing Playwright and its Chromium, with source measurement loaded from the committed reference facts:

```sh
python3 apps/permitsf/scripts/capture-layout-v2.py --reference apps/permitsf/evidence/layout/reference.json --out /tmp/permit-layout-v2 --chrome /path/to/chromium
python3 skills/env/skills/gui-layout-compare/scripts/layout_compare.py apps/permitsf/evidence/layout/reference.json /tmp/permit-layout-v2/candidate.json --report /tmp/permit-layout-v2/report
```
