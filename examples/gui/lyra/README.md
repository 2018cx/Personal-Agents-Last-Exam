# Lyra Cinemas

The reference GUI environment: a full cinema website (home, movie, showtimes, seats, tickets, food, guest, purchase, confirmation) plus a PALE package the public verifier can load. Lyra is a fictional circuit. It is not a real chain. Nothing is sold and no card is charged.

Photographs and format art stay in `public/`. The wordmark, colours, and programme names live in [`src/brand.ts`](src/brand.ts).

The host Content-Security-Policy is `style-src 'self'` and `script-src 'self'`. This app declares a built site and a public asset directory on the `pale.web` extension (`root`, `public`, `spa`, `icon`). The host serves those files from the same origin and falls back to `dist/index.html` for client routes. Inline style attributes are not used. Colours are in `src/index.css`. Dynamic values go through a constructable stylesheet in `src/lib/paint.ts`, which `style-src 'self'` allows.

## PALE

From the repository root:

```sh
node runtime/cli.cjs verify --app examples/gui/lyra
node runtime/web/server.cjs --app lyra --registry examples/gui/registry.json --run lyra-demo --profile sandbox
```

With no `--port`, the host binds an ephemeral port and prints the access link. `--port 4173` pins it. Agent tools cover movie and showtime reads, a checkout quote, a seat hold, and purchase confirmation. The website keeps its own browser cart and uses the same adult price, $1.89 convenience fee, and 9.5% tax.

`dist/` is committed, so a fresh clone serves without installing or building. Rebuild it after a UI edit with `npm install && npm run build` in this directory. The host reads `dist/` and `public/`.

## Run it locally

```bash
git clone <repository-url>
cd <repository-directory>
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

The dev server is Vite. `npm install && npm run dev` is enough on macOS. No API keys and no backend are required.

### Other scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 4317 |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Serve the production build on port 4317 |
| `npm run typecheck` | `tsc -b` only |
| `npm test` | PALE business checks for the tool fixture |

## What you can do in the demo

- Browse now playing, events, and coming soon. Filter by the premium-offerings list.
- Search movies and theatres from the header.
- Choose a current theatre (Make current). It stays in the header after reload.
- Pick a showtime, seats, ticket types, and snacks.
- Check out as a guest. Any card number that matches the format is accepted. Payment is mocked.
- The confirmation is saved under My Orders in this browser.
- Sign in / join is mock auth, also stored only in `localStorage`.

Dismissing the promo bar and the cookie banner is remembered in `localStorage` under the key `cinema-demo-v1`.

## Folder structure

```
src/                  React pages, catalogue, and styles
public/               Photographs, posters, and icons the host serves
dist/                 Committed production bundle (no install required to serve)
domain/               PALE movie, hold, and checkout tools
```

Routes mirror the survey:

- `/` home
- `/movies` and `/movies/<slug>-<id>` and `/movies/<slug>-<id>/showtimes`
- `/movie-theatres`, `/movie-theatres/<market>`, `/movie-theatres/<market>/<theatre>/showtimes`
- `/showtimes/<id>` redirects to `/showtimes/<id>/seats`
- `/showtimes/<id>/tickets`, `/food`, `/purchase`, `/confirmation/<orderId>`
- `/food-and-drink`, `/circle`, `/sign-in`, `/join`, `/account`
- Footer and utility links use one shared stub template so they do not 404

## Data schema (phase 2)

The catalogue lives in `src/data/`. It holds the committed movies and theatres, a 30-day showtime window, and the food, promo, event, and gift-card lists. Components page long lists and build showtimes for one theatre and one date at a time.

Edit only the arrays in `src/data/`. Each file exports a typed list:

| File | Add records here |
| --- | --- |
| `movies.ts` | `movies: Movie[]` |
| `theatres.ts` | `theatres: Theatre[]` and `markets: Market[]` |
| `food.ts` | `foodItems` |
| `promos.ts` | `promos` (`placement: "hero"` or `"row"`) |
| `offerings.ts` | Premium filter options and format taglines |
| `pages.ts` | Footer / utility links. Non-`real` links become stub pages automatically |
| `showtimes.ts` | Optional `explicitShowtimes` |
| `seats.ts` | Seat-layout templates (`large`, `medium`, `small`) |

### `Movie`

- `id` — numeric string used in the URL (`/movies/<slug>-<id>`)
- `slug` — kebab-case title
- `status` — `now-playing` \| `coming-soon` \| `event`
- `runtimeMinutes`, `rating` (`G` `PG` `PG-13` `R` `NR`), `genres`
- `releaseDate` — `YYYY-MM-DD`. Showtimes are not generated before this date
- `synopsis`, `director`, `cast[]`
- `formats` — auditorium formats the generator may schedule (`dolby`, `imax`, `prime`, `reald-3d`, `standard`, …)
- `offerings` — ids from `offerings.ts`. This is what the Premium Offerings filter matches
- `lists` — `featured`, `artisan`, and/or `sensory` (the movies-page heading menu)
- `hue` — number used only to paint the placeholder poster
- `goldFrame?` — gold frame on the poster
- `criticsScore?`, `audienceScore?`
- `skipDayOffsets?` — day offsets from today with no shows. `0` means today, which renders “Try Tomorrow”

### `Theatre` and `Market`

- Market: `slug`, `name`, `state`, `stateCode`. A market with no theatres still has a page.
- Theatre: `id` (same as `slug`), `name` **without** the brand prefix (`Burbank 16` displays as `CINEMA Burbank 16`), `marketSlug`, address fields, `lat`/`lng` (map placeholder only), `featureTags`, `offerings`, `discountMatinees`, `auditoriums[]`.
- Each auditorium: `id`, `name`, `format`, `amenities`, `layout` (`large` \| `medium` \| `small`).

### Showtimes

`src/data/showtimes.ts` builds ids:

```
theatreId~movieId~auditoriumId~YYYYMMDD~HHmm
```

The same function recreates a showtime from that id, so URLs stay valid without a database. Generation rules:

- Next 30 local days, two slots per format from `TIME_SLOTS`
- Skip dates before `releaseDate`
- Events only on even day-offsets
- `skipDayOffsets` suppresses a day
- The first compatible auditorium always plays; later ones are kept on a stable pattern
- Matinees before 4pm at theatres with `discountMatinees` show “UP TO 15% OFF”
- A showtime within 25 minutes of now is not bookable

To force specific rows in phase 2, push `Showtime` objects onto `explicitShowtimes`. Matching ids replace the generated row.

### Artwork

Posters, key art, and promo images are CSS gradients plus the title. Do not hotlink real photography. Change `hue` to vary a poster.

## Brand

In `src/brand.ts`:

- `name` — wordmark, default `CINEMA THEATRES`
- `shortName` — replaces the surveyed token `Lyra` in labels (`IMAX at Lyra` renders as `IMAX at CINEMA`)
- `colors` — red `#E31837`, dark red `#D0112B`, links `#2AA8F2`, page `#000`, cards `#15181b`, app strip `#1b2730`, rewards banner `#3d0a5a`, seats `#6a6fd8`
- Ticket bases, convenience fee, tax rate, and max seats

Colours are declared in `src/index.css`. `applyBrand()` does not write inline styles, because the host Content-Security-Policy refuses them.
