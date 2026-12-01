# Lyra Cinemas

The reference GUI environment: a full cinema website (home, movie, showtimes, seats, tickets, food, guest, purchase, confirmation) plus a PALE package the public verifier can load. Lyra is a fictional circuit. It is not a real chain. Nothing is sold and no card is charged.

Photographs and format art stay in `public/`. The wordmark, colours, and programme names live in [`src/brand.ts`](src/brand.ts). The page survey is in [`docs/SPEC.md`](docs/SPEC.md).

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

### Tests

```bash
npx playwright install chromium
npm run test:e2e
```

The suite walks home → movie → showtimes → seats → tickets → food → purchase → confirmation, and checks the premium filter, current theatre, search, and a footer stub.

### Other scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 4317 |
| `npm run build` | Typecheck and production build |
| `npm run preview` | Serve the production build on port 4317 |
| `npm run typecheck` | `tsc -b` only |
| `npm run test:e2e` | Playwright |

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
docs/SPEC.md          Survey the UI was built from
src/brand.ts          Brand name and colours
src/data/             Typed catalogue and the showtime generator
src/lib/              Dates, money, filters, pricing
src/context/          localStorage state: theatre, cart, auth, orders
src/components/       Header, footer, posters, showtimes, seat map
src/pages/            One file per route group
e2e/                  Playwright tests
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

The catalogue is generated from seeds in `src/data/catalog/` (`node scripts/generate-catalog.mjs`). It currently holds 300+ movies, 700+ theatres in all 50 states, a 30-day on-demand showtime window, and an expanded food, promo, event, and gift-card set. Add more by editing the generator or the seed files. Components page long lists and build showtimes for one theatre and one date at a time.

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

`applyBrand()` copies colours onto CSS variables at startup. `src/index.css` repeats the same values so the first paint matches.

---

# CINEMA THEATRES（繁體中文）

這是一個只在你自己電腦上執行的電影院網站介面複本，用來研究網頁介面與測試網頁代理程式。不會真的售票或扣款，也不使用片商的海報、標誌或照片。

預設字樣是 **CINEMA THEATRES**。品牌名稱與顏色都在 [`src/brand.ts`](src/brand.ts)。介面調查原稿在 [`docs/SPEC.md`](docs/SPEC.md)。

## 在本機執行

```bash
git clone <repository-url>
cd <repository-directory>
npm install
npm run dev
```

瀏覽器打開 [http://127.0.0.1:4317](http://127.0.0.1:4317)。

這是 Vite 開發伺服器。在 macOS 上執行 `npm install && npm run dev` 即可，不需要 API 金鑰，也沒有後端。

### 測試

```bash
npx playwright install chromium
npm run test:e2e
```

測試會走完：首頁 → 電影 → 場次 → 選位 → 票種 → 餐飲 → 結帳 → 確認，並檢查進階場次篩選、目前戲院、搜尋，以及頁尾的佔位頁。

### 其他指令

| 指令 | 作用 |
| --- | --- |
| `npm run dev` | 在 4317 埠啟動開發伺服器 |
| `npm run build` | 型別檢查並產出正式版 |
| `npm run preview` | 在 4317 埠預覽正式版 |
| `npm run typecheck` | 只執行 `tsc -b` |
| `npm run test:e2e` | Playwright 端對端測試 |

## 這個示範可以做什麼

- 瀏覽上映中、活動、即將上映，並用進階場次清單篩選。
- 在頁首搜尋電影與戲院。
- 把某間戲院設成「目前戲院」，重新載入後頁首仍會記住。
- 選擇場次、座位、票種與餐點。
- 以訪客結帳。只要卡號格式正確就會接受，付款是模擬的。
- 訂單存在這個瀏覽器的「我的訂單」。
- 登入／加入也是模擬的，只寫進 `localStorage`。

關掉促銷列與 cookie 橫幅後，會記在 `localStorage` 的 `cinema-demo-v1`。

## 資料夾

```
docs/SPEC.md          介面調查
src/brand.ts          品牌名稱與顏色
src/data/             型別化目錄與場次產生器
src/lib/              日期、金額、篩選、價格
src/context/          存在 localStorage 的戲院、購物車、帳號、訂單
src/components/       頁首、頁尾、海報、場次、座位圖
src/pages/            各路由頁面
e2e/                  Playwright 測試
```

路由對應調查稿：

- `/` 首頁
- `/movies`、`/movies/<slug>-<id>`、`/movies/<slug>-<id>/showtimes`
- `/movie-theatres`、`/movie-theatres/<market>`、`/movie-theatres/<market>/<theatre>/showtimes`
- `/showtimes/<id>` 會轉到 `/showtimes/<id>/seats`
- 之後是 `/tickets`、`/food`、`/purchase`、`/confirmation/<orderId>`
- `/food-and-drink`、`/circle`、`/sign-in`、`/join`、`/account`
- 頁尾與工具列連結共用同一個佔位頁模板，不會 404

## 資料結構（第二階段）

目錄由 `src/data/catalog/` 的種子資料產生（`node scripts/generate-catalog.mjs`）。目前有 300 部以上的電影、全美 50 州 700 間以上的戲院、30 天的按需場次，以及擴大的餐點、促銷、活動與禮品卡資料。長清單會分頁，場次只在選定戲院與日期時產生。

| 檔案 | 要加的內容 |
| --- | --- |
| `movies.ts` | `movies: Movie[]` |
| `theatres.ts` | `theatres` 與 `markets` |
| `food.ts` | `foodItems` |
| `promos.ts` | `promos`（`placement` 為 `"hero"` 或 `"row"`） |
| `offerings.ts` | 進階場次篩選與放映格式標語 |
| `pages.ts` | 頁尾與工具列連結。沒有標成 `real` 的連結會自動變成佔位頁 |
| `showtimes.ts` | 選用的 `explicitShowtimes` |
| `seats.ts` | 座位版型 `large`、`medium`、`small` |

### `Movie`

- `id`：網址裡的數字（`/movies/<slug>-<id>`）
- `slug`：短橫線英文名
- `status`：`now-playing`（上映中）、`coming-soon`（即將上映）、`event`（活動）
- `runtimeMinutes`、`rating`（`G` `PG` `PG-13` `R` `NR`）、`genres`
- `releaseDate`：`YYYY-MM-DD`。這個日期之前不會產生場次
- `synopsis`、`director`、`cast[]`
- `formats`：產生器可以安排的廳型（`dolby`、`imax`、`prime`、`reald-3d`、`standard` 等）
- `offerings`：對應 `offerings.ts` 的 id，進階場次篩選看這個欄位
- `lists`：`featured`、`artisan`、`sensory`，對應電影頁的標題選單
- `hue`：只用來畫佔位海報的色相
- `goldFrame?`：海報金框
- `criticsScore?`、`audienceScore?`
- `skipDayOffsets?`：從今天起第幾天不排片。`0` 表示今天，畫面會出現「Try Tomorrow」

### `Theatre` 與 `Market`

- 市場：`slug`、`name`、`state`、`stateCode`。沒有戲院的市場也有自己的頁面。
- 戲院：`id`（與 `slug` 相同）、`name` **不要**加品牌前綴（`Burbank 16` 會顯示成 `CINEMA Burbank 16`）、`marketSlug`、地址、`lat`/`lng`（只給地圖佔位）、`featureTags`、`offerings`、`discountMatinees`、`auditoriums[]`。
- 影廳：`id`、`name`、`format`、`amenities`、`layout`（`large`、`medium` 或 `small`）。

### 場次

`src/data/showtimes.ts` 產生的 id 格式：

```
theatreId~movieId~auditoriumId~YYYYMMDD~HHmm
```

同一個函式可以用這組 id 還原場次，所以不需要資料庫，網址仍然有效。規則：

- 從今天起 30 個當地日期，每種格式兩個時段（見 `TIME_SLOTS`）
- `releaseDate` 之前不排
- 活動片只排在偶數的日期偏移
- `skipDayOffsets` 會拿掉某一天
- 第一個相容影廳一定有場次，後面的影廳依固定規則保留
- 有 `discountMatinees` 的戲院，下午 4 點前的場次會標「UP TO 15% OFF」
- 距離現在不到 25 分鐘的場次不能訂

第二階段若要指定場次，把 `Showtime` 物件放進 `explicitShowtimes`。相同 id 會蓋過自動產生的那筆。

### 圖片

海報、主視覺與促銷圖都是 CSS 漸層加上片名。不要外連真實照片。改 `hue` 就能換海報顏色。

## 品牌

`src/brand.ts`：

- `name`：字樣，預設 `CINEMA THEATRES`
- `shortName`：把調查稿裡的 `Lyra` 換成這個詞（`IMAX at Lyra` 會顯示成 `IMAX at CINEMA`）
- `colors`：紅 `#E31837`、深紅 `#D0112B`、連結 `#2AA8F2`、頁面 `#000`、卡片 `#15181b`、App 色帶 `#1b2730`、會員橫幅 `#3d0a5a`、座位 `#6a6fd8`
- 票價底價、手續費、稅率、一次最多幾張座位

`applyBrand()` 會在啟動時把顏色寫進 CSS 變數。`src/index.css` 放了同一組數值，讓第一個畫面就對。
