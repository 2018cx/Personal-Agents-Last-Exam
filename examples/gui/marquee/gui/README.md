# Marquee page

`index.html` and `src/app.js` own the board, the showtime page, and the holds page. Shared `runtime/web/client.js` supplies the element helper. `runtime/web/server.cjs` serves this document and forwards only the Agent tools the active profile allows. `src/view.js` is the reviewer renderer: the same routes and `data-*` hooks, as escaped HTML, with no second store.

From the repository root:

```sh
node runtime/web/server.cjs --app marquee --registry examples/gui/registry.json --run marquee-demo --profile sandbox
```

The registry argument is required. Marquee is not listed in the shared App registries. The printed access link creates the session. Hash routes after that are `#/board`, `#/showtime/<id>`, and `#/holds`.

## Hooks an evaluator can read

| Surface | Selector |
| --- | --- |
| Current page | `#app[data-route="board"]`, `showtime`, or `holds` |
| Showtime card or detail | `[data-showtime-id]` with `data-price-cents` and `data-seats-open` |
| Hold row | `[data-hold-id]` |
| Actions | `[data-action="hold"]`, `[data-action="release"]` |
| Outcome | `#status` |

On `scenario`, the hold form and release button are absent because those tools are not in the profile. On `sandbox`, holding two seats for Glass Orchard quotes `$36.00` and drops the open count from 22 to 20. Releasing that hold restores 22. The quote is `seats * price_cents` from the showtime, not a second price list.

The full cinema site — landing, showtimes, seats, food, checkout, confirmation, and account — is `apps/reelvane/`. Its screenshot procedure and masks are documented in `apps/reelvane/evidence/`.
