# What does not work, and why

Two ways of scoring GUI layout look reasonable and fail the control test (`scripts/control_test.py`): a candidate
page does not reliably score highest against the reference it was built from. Do not use them in place of the
measured facts.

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

Use the live original page, or an MHTML saved from a live session of it. `layout_compare.py` refuses to score a
page with fewer than seven facts measured, which catches the worst of these cases but not all of them; the
control test catches the rest.
