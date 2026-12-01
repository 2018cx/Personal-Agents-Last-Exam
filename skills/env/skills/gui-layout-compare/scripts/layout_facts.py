#!/usr/bin/env python3
"""Ask a real browser how pages are laid out, and write the measurements to a JSON file.

    python3 layout_facts.py OUT.json NAME=URL [NAME=URL ...] [--width 1336] [--height 950]
                            [--browser chrome|chromium] [--settle-ms 1200] [--first URL] [--click NAME=TEXT ...]

Each NAME=URL is one page. URL can be http(s):// or file:// (for example an MHTML page saved from a live session).
OUT.json maps every NAME to the facts measured for it; a page that fails to load, or that shows a bot check or queue
instead of itself, is reported and left out. Each measured page's title is printed, so a sign-in page served in its
place can be seen. Measure the reference pages into one file and the candidate pages into another, with the same
NAME for the same page on both sides, then compare the two files with layout_compare.py.

--first URL opens URL once before the pages and measures every page in that same browser context, so a session it
sets up (cookies, storage) carries over. A PALE App on the shared Web Host needs this: pass the access URL the
server prints (http://127.0.0.1:PORT/#access=...). Without --first every page gets a fresh context.

--click NAME=TEXT clicks, once page NAME has loaded, the visible button, link or tab whose text is TEXT (or, if none
is, the first whose text contains TEXT), and measures the page once it settles again. Repeat it for more clicks on one
page; they run in the order given. Use it for a state with no URL of its own, such as a view switched by a sidebar
button. A page whose control is not found is reported and left out, so a wrong state is never measured.

What is measured, all of it from getBoundingClientRect and getComputedStyle:

    header        the bar at the top of the page: its height and its background colour
    content       the main column: the left and right edge of the page's text, at the 5th and 95th percentile,
                  so a single full-bleed banner does not count as the column
    grid          the largest group of same-shaped repeated blocks 150-520 px wide (cards, listings, posters):
                  how many sit side by side, the block's width and height, and the gap between blocks
    rows          the same for repeated blocks wider than 520 px (search results that span the column)
    type          the font family and the pixel size of the body text and of the first heading
    palette       the page colour, the text colour and the most used link colour. The page colour is what
                  shows behind the content: the deepest opaque background among the root element, the body
                  and the wrappers that fill the page, or the browser's white when none paints one

The measuring code knows nothing about any framework or site: no selectors written for one page, nothing that
works on one site and not on another.
"""
import argparse
import asyncio
import json
import re
import sys

from playwright.async_api import async_playwright

# pages a site serves instead of itself to a browser it does not trust; measuring them would score the bot check
CHALLENGE = re.compile(r"just a moment|verify you are human|attention required|access denied|queue-it|"
                       r"checking your browser|are you a robot", re.I)

FACTS = r"""() => {
  const px = v => Math.round(parseFloat(v) || 0);
  const vis = n => {
    const r = n.getBoundingClientRect();
    const s = getComputedStyle(n);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05;
  };

  // The header: the top-most bar that spans the page, either a <header> / role=banner or anything fixed or
  // sticky at the top. The shortest such bar wins, so a tall hero section below it is not taken for it.
  let header = null;
  for (const n of document.querySelectorAll('header, [role=banner], div, nav')) {
    if (!vis(n)) continue;
    const r = n.getBoundingClientRect();
    const s = getComputedStyle(n);
    const spans = r.width > innerWidth * 0.85;
    const atTop = r.top <= 2;
    const bar = r.height >= 32 && r.height <= 220;
    if (spans && atTop && bar && (n.tagName === 'HEADER' || s.position === 'fixed' || s.position === 'sticky'
        || n.getAttribute('role') === 'banner')) {
      if (!header || r.height < header.h) header = {h: Math.round(r.height), bg: s.backgroundColor};
    }
  }

  // Repeated blocks, in two classes kept apart on purpose: a grid of cards and a list of wide rows are both
  // real layouts but not each other. One detector choosing between them can pick a row of small icons on one
  // page and the product cards on the other, and the score then measures the detector, not the pages.
  //   cards: 150 to 520 px wide
  //   rows:  wider than 520 px
  const group = (lo, hi) => {
    let best = null;
    for (const p of document.querySelectorAll('*')) {
      const kids = [...p.querySelectorAll(':scope > *')].filter(vis);
      if (kids.length < 3) continue;
      const boxes = kids.map(k => k.getBoundingClientRect())
                        .filter(r => r.width >= lo && r.width <= hi && r.height >= 80);
      if (boxes.length < 3) continue;
      const w = boxes.map(b => b.width).sort((a, b) => a - b)[Math.floor(boxes.length / 2)];
      const same = boxes.filter(b => Math.abs(b.width - w) <= Math.max(4, w * 0.06));
      if (same.length < 3) continue;
      const score = same.length * Math.min(w, 400);
      if (best && score <= best._score) continue;
      const top = same.filter(b => Math.abs(b.top - same[0].top) < 12);
      const xs = [...new Set(top.map(b => Math.round(b.left)))].sort((a, b) => a - b);
      const h = same.map(b => b.height).sort((a, b) => a - b)[Math.floor(same.length / 2)];
      const pr = p.getBoundingClientRect();
      best = {_score: score, cols: xs.length || 1, tile_w: Math.round(w), tile_h: Math.round(h),
              gap: xs.length > 1 ? Math.round(xs[1] - xs[0] - w) : null, count: same.length,
              box: {x: Math.round(pr.left), w: Math.round(pr.width)}};
    }
    if (best) delete best._score;
    return best;
  };
  const grid = group(150, 520);
  const rows = group(521, innerWidth);
  const gridbox = (grid && grid.box) || (rows && rows.box) || null;

  // The content column: the extent of the page's text leaves; failing that, whatever holds the repeated blocks.
  let content = null;
  const lefts = [], rights = [];
  for (const n of document.querySelectorAll('p, h1, h2, h3, h4, span, a, li, td, th, label, button, div')) {
    if (n.children.length || !(n.textContent || '').trim()) continue;   // leaves with text only
    if (!vis(n)) continue;
    const r = n.getBoundingClientRect();
    if (r.width < 8 || r.top > 2400) continue;
    if (r.left < -4 || r.right > innerWidth + 4) continue;   // off-canvas menus and carousel overhang
    lefts.push(r.left);
    rights.push(r.right);
  }
  if (lefts.length >= 12) {
    lefts.sort((a, b) => a - b);
    rights.sort((a, b) => a - b);
    const q = (arr, f) => arr[Math.floor((arr.length - 1) * f)];
    const x0 = q(lefts, 0.05), x1 = q(rights, 0.95);
    content = {x: Math.round(x0), w: Math.round(x1 - x0), from: 'text extent'};
  } else if (gridbox) {
    content = Object.assign({from: 'tile parent'}, gridbox);
  }

  const body = getComputedStyle(document.body);
  const h1 = [...document.querySelectorAll('h1, h2')].filter(vis)[0];
  const links = {};
  for (const a of [...document.querySelectorAll('a')].filter(vis).slice(0, 200)) {
    const c = getComputedStyle(a).color;
    links[c] = (links[c] || 0) + 1;
  }
  const link = Object.entries(links).sort((a, b) => b[1] - a[1])[0];

  // The page colour is what shows behind the content: the deepest opaque background among the root element, the
  // body and the in-flow wrappers that fill the page below it (an app shell, say). A page that paints none shows the
  // browser's white canvas.
  const alpha = c => {
    const n = (c || '').match(/[\d.]+/g);
    return !n || n.length < 3 ? 0 : n.length > 3 ? +n[3] : 1;
  };
  let pageBg = 'rgb(255, 255, 255)';
  for (const c of [getComputedStyle(document.documentElement).backgroundColor, body.backgroundColor]) {
    if (alpha(c) > 0) pageBg = c;
  }
  for (let n = document.body; n; ) {
    const fill = [...n.children].filter(k => {
      const r = k.getBoundingClientRect(), s = getComputedStyle(k);
      return vis(k) && s.position !== 'fixed' && s.position !== 'absolute'
        && r.width >= innerWidth * 0.98 && r.height >= innerHeight * 0.98;
    });
    if (fill.length !== 1) break;
    n = fill[0];
    const c = getComputedStyle(n).backgroundColor;
    if (alpha(c) >= 0.95) pageBg = c;
  }

  return {
    url: location.href,
    viewport: innerWidth,
    scroll_h: document.documentElement.scrollHeight,
    header: header,
    content: content,
    grid: grid,
    rows: rows,
    type: {family: body.fontFamily.split(',')[0].replace(/["']/g, ''),
           body_px: px(body.fontSize),
           heading_px: h1 ? px(getComputedStyle(h1).fontSize) : null},
    palette: {page_bg: pageBg, text: body.color, link: link ? link[0] : null},
    counts: {elements: document.querySelectorAll('*').length,
             images: document.querySelectorAll('img').length,
             links: document.querySelectorAll('a').length}
  };
}"""


def summary(name, f):
    g, rw, c, h = f["grid"], f["rows"], f["content"], f["header"]
    return (f"{name}: header {h['h'] if h else '-'}  content {c['x'] if c else '-'}+{c['w'] if c else '-'}"
            f"  cards {g['cols'] if g else '-'}x{g['tile_w'] if g else '-'}"
            f"  rows {rw['count'] if rw else '-'}x{rw['tile_w'] if rw else '-'}")


# the control --click asks for: a visible button, link or tab, by its text
FIND = r"""t => {
  const vis = n => {
    const r = n.getBoundingClientRect(), s = getComputedStyle(n);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const name = n => (n.innerText || n.value || n.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  const all = [...document.querySelectorAll('button, a, summary, [role=button], [role=tab], [role=link], '
    + '[role=menuitem], input[type=button], input[type=submit]')].filter(vis);
  return all.find(n => name(n) === t) || all.find(n => name(n).includes(t)) || null;
}"""


async def click(page, text, settle_ms):
    """click the visible control named text and let the page settle; False when there is no such control"""
    el = (await page.evaluate_handle(FIND, text)).as_element()
    if el is None:
        return False
    await el.click()
    try:
        await page.wait_for_load_state("networkidle", timeout=10000)
    except Exception:
        pass
    await page.wait_for_timeout(settle_ms)
    return True


async def load(page, url, settle_ms):
    await page.goto(url, wait_until="domcontentloaded", timeout=90000)
    try:
        await page.wait_for_load_state("networkidle", timeout=20000)
    except Exception:
        pass  # pages that keep polling never go idle; measure them as they are
    await page.evaluate("document.fonts.ready")
    await page.wait_for_timeout(settle_ms)


async def measure(jobs, width, height, browser_name, settle_ms, first=None, clicks=None):
    got = {}
    view = {"viewport": {"width": width, "height": height}, "device_scale_factor": 1}
    async with async_playwright() as pw:
        if browser_name == "chrome":
            browser = await pw.chromium.launch(channel="chrome", headless=True)
        else:
            browser = await pw.chromium.launch(headless=True)
        shared = None
        if first:
            shared = await browser.new_context(**view)
            page = await shared.new_page()
            try:
                await load(page, first, settle_ms)
                print(f"opened first: {page.url.split('#')[0]}", flush=True)
            except Exception as e:
                print(f"--first did not load: {type(e).__name__} {e}"[:200], flush=True)
            await page.close()
        for name, url in jobs:
            page = await (shared.new_page() if shared else browser.new_page(**view))
            try:
                await load(page, url, settle_ms)
                done = []
                for text in (clicks or {}).get(name, []):
                    if not await click(page, text, settle_ms):
                        break
                    done.append(text)
                if len(done) < len((clicks or {}).get(name, [])):
                    print(f"{name}: not measured: no visible control named \"{clicks[name][len(done)]}\"", flush=True)
                    await page.close()
                    continue
                seen = await page.evaluate(
                    "() => (document.title + ' ' + (document.body ? document.body.innerText : '')).slice(0, 2000)")
                if CHALLENGE.search(seen):
                    print(f"{name}: not measured: the page is a bot check or queue, not the page itself", flush=True)
                    await page.close()
                    continue
                got[name] = await page.evaluate(FACTS)
                title = (await page.title()).strip()[:60]
                after = "".join(f'  after "{t}"' for t in done)
                print(f"{summary(name, got[name])}  title \"{title}\"{after}", flush=True)
            except Exception as e:
                print(f"{name}: not measured: {type(e).__name__} {e}"[:200], flush=True)
            await page.close()
        await browser.close()
    return got


def main():
    ap = argparse.ArgumentParser(description="Measure page layouts in a real browser.")
    ap.add_argument("out", help="JSON file to write")
    ap.add_argument("pages", nargs="+", help="NAME=URL, one per page")
    ap.add_argument("--width", type=int, default=1336, help="viewport width in CSS px (same on both sides)")
    ap.add_argument("--height", type=int, default=950, help="viewport height in CSS px")
    ap.add_argument("--browser", choices=["chrome", "chromium"], default="chrome",
                    help="chrome = the installed Google Chrome; chromium = Playwright's own build")
    ap.add_argument("--settle-ms", type=int, default=1200, help="wait after load before measuring")
    ap.add_argument("--first", help="URL to open once first; every page then shares its browser context")
    ap.add_argument("--click", action="append", default=[], metavar="NAME=TEXT",
                    help="after page NAME loads, click the control named TEXT; repeat for more, in order")
    a = ap.parse_args()
    jobs = []
    for p in a.pages:
        if "=" not in p:
            sys.exit(f"not NAME=URL: {p}")
        jobs.append(p.split("=", 1))
    clicks = {}
    for c in a.click:
        if "=" not in c or c.split("=", 1)[0] not in dict(jobs):
            sys.exit(f"--click needs NAME=TEXT with the NAME of a page: {c}")
        name, text = c.split("=", 1)
        clicks.setdefault(name, []).append(text)
    got = asyncio.run(measure(jobs, a.width, a.height, a.browser, a.settle_ms, a.first, clicks))
    with open(a.out, "w") as fh:
        json.dump(got, fh, indent=1)
    print(f"{len(got)} of {len(jobs)} pages measured -> {a.out}")


if __name__ == "__main__":
    main()
