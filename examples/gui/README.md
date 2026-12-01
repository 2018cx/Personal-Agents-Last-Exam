# GUI examples

Self-contained graphical environments that contributors can run beside the shared App examples. Each directory under here is a normal PALE package: `node runtime/cli.cjs verify --app examples/gui/<name>` loads it by path. These packages are not registered in `apps.registry.json` or `examples/registry.json`, so adding one does not require an edit outside `examples/gui/`.

| Example | What it shows |
| --- | --- |
| [marquee](marquee/README.md) | A small cinema board: hash routes, Agent-backed state, seat holds, and a same-origin stylesheet. |

## Styles and icons

The web host Content-Security-Policy is `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:`. An inline `<style>` block, a `style` attribute, and `element.style` are refused. A `data:` favicon is refused too, because `img-src` does not include `data:`.

Every app gets four paths: `/` (the page), `/app.js` (the controller), `/shared/client.js`, and `/shared/style.css`. An app may also declare two optional files on the `pale.web` extension:

```json
"style": "gui/src/style.css",
"icon": "gui/favicon.svg"
```

The host then serves those package files at `/style.css` and `/favicon.svg`. The page links them. It does not inline the CSS. Marquee is the example. Apps that omit `style` and `icon` keep the original four paths.

From the repository root:

```sh
node runtime/web/server.cjs --app marquee --registry examples/gui/registry.json --run marquee-demo --profile sandbox
```

With no `--port`, the host binds an ephemeral port and prints it in the access link. `--port 4173` pins the port.

The full-size cinema environment, with checkout, account pages, and screenshot comparison, is [`apps/reelvane`](../../apps/reelvane/). Marquee is the compact pattern. Reelvane is the system those pages grow into.
