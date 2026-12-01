# GUI examples

Self-contained graphical environments. Each directory here is a normal PALE package: `node runtime/cli.cjs verify --app examples/gui/<name>` loads it by path. These packages are not registered in the shared App registries.

| Example | What it shows |
| --- | --- |
| [lyra](lyra/README.md) | Lyra Cinemas, the reference cinema website: discovery, showtimes, seats, and checkout. |

## Styles and the host

Lyra needs the web host change on `proposal/web-host-static-root`: an opt-in static `root`, a `public` directory, and an `index.html` fallback when `spa` is true. That change is not in this branch. Until it lands, the command below cannot serve the built site.

The web host Content-Security-Policy is `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:`. An inline `<style>` block, a `style` attribute, and `element.style` are refused. A `data:` image is refused too.

Every app gets `/` (the page), `/app.js` (the controller), `/shared/client.js`, and `/shared/style.css`. An app may also declare, on the `pale.web` extension:

```json
"style": "gui/src/style.css",
"icon": "public/favicon.svg",
"root": "dist",
"public": "public",
"spa": true
```

`style` and `icon` are served at `/style.css` and `/favicon.svg`. `root` and `public` are same-origin file trees for a built website. `spa` serves the built `index.html` for client-side routes. Lyra uses `root`, `public`, `spa`, and `icon`.

From the repository root:

```sh
node runtime/web/server.cjs --app lyra --registry examples/gui/registry.json --run lyra-demo --profile sandbox
```

With no `--port`, the host binds an ephemeral port. `--port 4173` pins it.
