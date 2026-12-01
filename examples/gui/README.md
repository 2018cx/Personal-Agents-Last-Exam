# GUI examples

Self-contained graphical environments that contributors can run beside the shared App examples. Each directory under here is a normal PALE package: `node runtime/cli.cjs verify --app examples/gui/<name>` loads it by path. These packages are not registered in `apps.registry.json` or `examples/registry.json`, so adding one does not require an edit outside `examples/gui/`.

| Example | What it shows |
| --- | --- |
| [marquee](marquee/README.md) | A small cinema board: hash routes, Agent-backed state, seat holds, and a constructable stylesheet. |

## Why the page styles itself

The web host Content-Security-Policy is `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:`. That blocks an inline `<style>` block, a `style` attribute, and `element.style`. It also blocks a `data:` favicon, because `img-src` does not include `data:`.

The host serves only four paths: `/` (the page), `/app.js` (the controller), `/shared/client.js`, and `/shared/style.css`. It does not serve `gui/src/style.css`, an SVG favicon, or any other package file. A `<link rel="stylesheet">` to an app file 404s.

Marquee therefore keeps `gui/src/style.css` as the stylesheet source and copies that text into `gui/src/app.js`. The controller builds `new CSSStyleSheet()`, calls `replaceSync`, and assigns `document.adoptedStyleSheets`. Constructable stylesheets are allowed under `style-src 'self'`. The bulb mark is an SVG element created in the page, not a fetched file. There is no favicon link; a browser request for `/favicon.ico` 404s.

From the repository root:

```sh
node runtime/web/server.cjs --app marquee --registry examples/gui/registry.json --run marquee-demo --profile sandbox
```

With no `--port`, the host binds an ephemeral port and prints it in the access link. `--port 4173` pins the port.

The full-size cinema environment, with checkout, account pages, and screenshot comparison, is [`apps/reelvane`](../../apps/reelvane/). Marquee is the compact pattern. Reelvane is the system those pages grow into.
