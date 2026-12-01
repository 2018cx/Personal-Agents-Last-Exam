# What does not work, and why

Each of these looked reasonable and failed: a candidate page did not reliably score highest against the reference it
was built from (the control test, `scripts/control_test.py`), or pages that look nothing alike scored high.

## Comparing screenshots

Scoring from the pictures alone fails, whether the comparison is SSIM of edge maps, geometry guessed from ink
profiles (header height, content box, tile columns), or the correlation of row and column ink curves.

- At the resolution that survives differences in content, every modern page looks like every other: a header
  bar, a light background, a grid of cards. The signal that is left is the photographs, and the photographs are
  exactly what a rebuilt environment is not expected to reproduce.
- Geometry guessed from pixels is fragile. A hair of space under a logo bar moves the detected header edge by
  tens of pixels, so two pages with the same header measure differently.

The browser does not have to guess: it reports the boxes it laid out, and that is what `layout_facts.py` asks for.

## Using an Internet Archive snapshot as the reference

An archived copy of a modern site is a degraded page, so it makes a poor reference even when it is recent.

- Headers, card grids and content columns built by scripts often do not render in the archived copy at all.
- Cards whose images do not load collapse to a different size than on the live site.
- What survives are the generic facts every site shares, such as a centred column, 13-16 px body text and dark
  text on white, so unrelated pages agree on them too.

Use the live original page, or an MHTML saved from a live session of it.

## Scoring colours and type sizes

Page colour, text colour and type sizes agree on nearly every pair of pages. Counted with the structure, they lifted
pages that look nothing alike: a page with the reference's colours and type sizes and no layout at all scored 0.44 on
the normalized scale. `layout_compare.py` lists them beside the structure and leaves them out of the score.

## Counting blocks anywhere on the page

A site's footer repeats on every page. Counted as the page's cards, its link columns made every page of one site
look alike, and the control test could not tell them apart. Repeated blocks and text now count only in the first
2400 px and outside the footer.

## Counting a structure neither page has as agreement

Counting "no side rail on either page" as agreement gave a reference with few structures a high floor, and its
scores swung on any single difference. Only the structures that at least one of the two pages has are compared.
