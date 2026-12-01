# Marquee

A compact GUI environment for a fictional cinema board. Showtimes, seat holds, and one inventory event are backed by the App. The browser page is served by the PALE web host. Films, theatres, prices, and the header mark are synthetic: there are no chain names, posters, or licensed fonts in this package.

[`apps/reelvane`](../../../apps/reelvane/) is the full-size reference for the same kind of environment: many routes, checkout, account tasks, and screenshot evidence. Marquee keeps the same package shape as [`examples/apps/mail`](../../apps/mail/) so the public verifier can load it by path.

## What a GUI environment needs

- **Pages.** `gui/index.html` is the document. `gui/src/app.js` paints three views into `#app`: the board (`#/board`), one showtime (`#/showtime/<id>`), and the member's holds (`#/holds`). The web host serves a single document, so these are hash routes. `contribution/gui.json` declares the same three routes (`/`, `/showtime`, `/holds`) for reviewers. Each route binds `header.logo` to the packaged mark. Presentation lives in `gui/src/style.css`, which the host serves at `/style.css`. The favicon is `gui/favicon.svg`, served at `/favicon.svg`.
- **State.** Business state is the App account: showtimes and holds. The page does not keep a second copy. It reads `marquee.showtimes.list`, `marquee.showtimes.get`, and `marquee.holds.list`, and it sends `expected_version` plus a fresh `request_id` on `marquee.holds.create` and `marquee.holds.release`. The host commits those writes. A failed hold leaves the open-seat count unchanged.
- **Tasks.** `fixtures/policies.json` is the task boundary. `scenario` can read the board and the holds. `sandbox` can also hold and release seats. A showing that has already started, or a seat count above the open inventory, is refused by `src/operations.cjs`.
- **Evaluator hooks.** The live page and `gui/src/view.js` expose `data-route`, `data-showtime-id`, `data-hold-id`, `data-price-cents`, `data-seats-open`, and `data-action` (`hold` or `release`). Prices are integer cents. Times on the live page render in `America/Los_Angeles`. `#status` is the live region for saved and refused actions.
- **Screenshot and fidelity checks.** Marquee does not ship reference photographs. An evaluator can open the access link, wait until `#app[data-route]` matches the task route, and read the hooks above. Pixel comparison, masks, and ordered captures for a full cinema site belong to `apps/reelvane/evidence/`, not to this example.

## Run the business checks

From this directory, with Node.js 18 or later:

```sh
npm test
npm run example
```

From the repository root:

```sh
node runtime/cli.cjs verify --app examples/gui/marquee
```

`verify` runs the business tests, the local event example, and the public MCP checks. It builds a temporary registry from this package. No shared registry edit is required.

## Open the page

The host looks Apps up in a registry file. This repository's shared registries are left unchanged. From the repository root:

```sh
node runtime/web/server.cjs --app marquee --registry examples/gui/registry.json --run marquee-demo --profile sandbox
```

With no `--port`, the host listens on an ephemeral port and prints `http://127.0.0.1:<port>/#access=...`. Pass `--port 4173` to choose the port. Open that access link. `--profile scenario` loads the same board with hold and release hidden. Restarting that command against an existing run does not reset it. Seed, reset, and `marquee.showing.adjust` stay on the infra MCP surface.

The host Content-Security-Policy is `style-src 'self'` and `script-src 'self'`. A GUI app has to keep CSS and JavaScript in same-origin files the host serves. An inline `<style>` block, a `style` attribute, and a script or stylesheet from another origin are refused. Marquee declares those files on the `pale.web` extension as `style` and `icon`.

`examples/scenario.json` lowers the open count for Paper Lanterns from 40 to 36. That is the incoming-event sample `verify` commits.

## Files

- `app.json`, `tools.json`, `schemas/`: identity, tool contracts, and data formats.
- `plugin.cjs`, `src/`: validation, reads, holds, and the inventory event.
- `contribution/`: capabilities, routes, the asset catalog, and provenance.
- `fixtures/`: two showtimes, the member binding, task policies, and the virtual clock.
- `gui/`: the page, the controller, `src/style.css`, `favicon.svg`, and the reviewer renderer. See [gui/README.md](gui/README.md).
- `assets/ui/logo.png`: a 64×64 generated bulb grid. It is the `header.logo` asset. The page paints the same idea in CSS. The host serves only the page, the controller, `/style.css`, and `/favicon.svg` from this package, plus the shared client and stylesheet.
- `examples/`, `tests/`: one inventory event and the business tests.
