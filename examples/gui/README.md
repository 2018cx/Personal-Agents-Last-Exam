# GUI examples

Self-contained graphical environments that contributors can run beside the shared App examples. Each directory under here is a normal PALE package: `node runtime/cli.cjs verify --app examples/gui/<name>` loads it by path. These packages are not registered in `apps.registry.json` or `examples/registry.json`, so adding one does not require an edit outside `examples/gui/`.

| Example | What it shows |
| --- | --- |
| [marquee](marquee/README.md) | A small cinema board: hash routes, Agent-backed state, seat holds, and reviewer hooks. |

The full-size cinema environment, with checkout, account pages, and screenshot comparison, is [`apps/reelvane`](../../apps/reelvane/). Marquee is the compact pattern. Reelvane is the system those pages grow into.
