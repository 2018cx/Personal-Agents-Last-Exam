# Lyra Cinemas (lyra.example) site survey — for building a similar local website (academic research)

Screenshots (1920x1072, viewport ~1024px wide) are attached as images; filenames map:
01 home top (hero not loaded) | 02 home promo row | 03 home poster row + app strip | 04 footer
05,06 /movies grid | 07,08 movie detail | 09 LA theatres list | 10,11 theatre showtimes | 12 showtimes ?date=tomorrow
13 seat selection | 14,15 food & drinks | 16,17 Lyra Club tiers

## Global style
- Dark theme: page bg #000, cards/footer ~#15181b. Accent red ~#E31837/#D0112B (promo bar, primary pills, logo). Cyan links ~#2AA8F2.
- Geometric sans (Circular/Gotham-like); bold white headings, small white body.
- Buttons: primary = fully rounded red pill white bold text; secondary = white-outlined pill; showtime = black pill, 1.5px white border, ~66x24px.
- Centered content column ~1100-1200px at 1920. Sections separated by thin white dividers.
- Top red promo bar with text + underlined link + X close. Bottom fixed cookie banner (dark strip, Privacy Policy | Terms links, outlined "Manage Preferences", X).

## Header (sticky, 2 rows, black)
Row1: logo left; nav: See a Movie (/movies), Find a Theatre (/movie-theatres), Food & Drinks (/food-and-drink), More ▾ dropdown; dark rounded search input w/ magnifier; "Showtimes" w/ icon; "Sign In" w/ user icon; "Join Now ▾".
Row2: left pin + "Find a Theatre Near You" (blue) -> after choosing: "Lyra Burbank 16 · Get Tickets >"; right small links: Group Events, Merchandise, Gift Cards, Offers, Discounts, On Demand.

## Home /
1. Hero carousel: left-aligned large white headline, paragraph, red pill CTA; 7 dots + prev/next arrows + pause button. Slides e.g. "Give $50 & Get a $10 Bonus Card", "Unwrap Lumina for Just 99¢", "Game On, Movie Buffs!".
2. "Movies at Lyra": heading left, underlined tabs right (Now Playing | Events | Coming Soon). Horizontal poster carousel w/ arrow buttons. Card: 2:3 poster, bold title, "1 HR 45 MIN ⓘ | PG13", "Released November 25, 2026", red "Get Tickets" pill.
3. App promo strip (~#1b2730): QR code, "Going to the movies is easier with the app!", app name, rating line.
4. Alternating promo rows (image one side, heading/text/red pill other side, alternate L/R), blurred colour backgrounds. ~6 rows.
5. "See More Offers & Promotions" link.
6. Footer: 5 circled social icons; 4 columns (Our Company / Movies / Programming / More with many links); bottom "© 2026" + centered logo.

## Movies /movies
H1 "Movies at Lyra"; "Featured Movies ▾" heading dropdown (Featured Movies, Artisan Films, Sensory Friendly Films); tabs Now Playing/Events/Coming Soon on right.
"FILTER BY [Premium Offerings ▾]" with options: Premium Offerings, Private Theatre Rentals, IMAX3D, IMAX at Lyra, Dolby Cinema 3D, Dolby Cinema at Lyra, PRIME 3D, PRIME at Lyra, 4DX, BigD, SCREENX, GXL, GDX, Fan Faves, Open Caption, Sensory Friendly Film, Mommy & Me, RealD 3D, XL at Lyra, Artisan Films, Thrills & Chills, Closed Caption, International Films.
Grid: 5 columns, ~10px gutters, 2:3 posters, card = poster, title, ⓘ runtime | rating, Released date, red Get Tickets pill. Some posters have gold banner frame. No pagination.
Routes: poster -> /movies/<slug>-<id>; Get Tickets -> /movies/<slug>-<id>/showtimes.

## Movie detail /movies/<slug>-<id>
Full-width key-art banner (~290px tall at 1024) with title art; centered red "Get Tickets" + outlined "Watch Trailer".
Info bar: full-width blue->purple gradient rounded strip "1 HR 50 MIN | PG | NOVEMBER 25, 2026 | ANIMATION" bold caps.
Sticky mini-header on scroll: title, runtime | rating, red Get Tickets right.
Body: themed promo sections (film colours), image + heading/text/red pill; generic blocks (Sensory Friendly, Lumina, Birthday); "Still Images" gallery; legal fine print; footer. (Add synopsis/cast block in our version.)

## Find a Theatre /movie-theatres
H1; large search box "Search by City, Zip or Theatre"; blue "Use Current Location"; "All Theatres" with Markets | States tabs; Markets = 4-col list of blue city links w/ chevron -> /movie-theatres/<city>.
## Market /movie-theatres/los-angeles
H1 "Lyra Cinemas in Los Angeles" + FILTER BY Premium Offerings. Left: scrollable numbered list (~265px tall own scrollbar), each: blue "MAKE CURRENT", bold name, address >, small caps feature tags (DOLBY CINEMA | PRIME | DISCOUNT MATINEES | REALD 3D), "Showtimes >" "Directions >", star favourite. Right: map.

## Theatre showtimes /movie-theatres/<city>/<theatre>/showtimes
Separate full-screen shell (no site nav): top bar back arrow, centered "Showtimes", X right.
Filter bar 4 dropdowns: theatre (pin), date (calendar, "Today", Mon Nov 30...; ?date=tomorrow), movie (All Movies), Premium Offerings. Theatre dropdown lists ~10 nearby + "Change Location…".
Purple banner (~#3d0a5a): "Join for FREE and start earning points towards $5 Rewards. Sign In or Join".
Left column (~380px): note "Movies start 25-30 minutes after showtime." Per movie: circular poster thumb, bold title, runtime ⓘ rating; format groups: caps heading + tagline ("DOLBY CINEMA AT Lyra COMPLETELY CAPTIVATING ⓘ"), format logo right, amenity tags (Signature Recliners, Reserved Seating, Closed Caption, Audio Description, Club Rockers), showtime pills ("1:45pm") sometimes w/ "UP TO 15% OFF" caption. Empty: "No remaining showtimes today – Try Tomorrow >". Thick gray divider between movies.
Right column sticky: trailer thumb w/ play icon, title, runtime, "Movie Info >", critics/audience score icons; updates as you scroll.
Showtime pill -> /showtimes/<id> -> /showtimes/<id>/seats.

## Seat selection /showtimes/<id>/seats
Checkout stepper: 1 SEATS, 2 TICKETS, 3 FOOD & DRINK, 4 PURCHASE, 5 CONFIRMATION.
Top bar: back, "Select Seats", X (home). Info header: circular poster, large title, small-caps line "THEATRE | TODAY, NOVEMBER 30, 2026 | 1:45 PM | 1 HR 49 MIN | PG | DOLBY CINEMA | SIGNATURE RECLINERS | RESERVED SEATING | ...". Purple join banner.
Seat map: dark navy->indigo gradient; curved glowing periwinkle arc "SCREEN" at top; rows of paired recliner icons, front row narrower (trapezoid); expand/collapse round button top-right; scrolls.
Legend box bottom-right "Seat Information" w/ Hide toggle: Available blue-purple (~#6a6fd8), Selected red, Signature Recliner icon, Occupied dark outline, Wheelchair & Companion icons.
Fixed footer bar with pill "Continue" disabled (gray) until seats selected.
Not observed (design ourselves in same style): Tickets (ticket types Adult/Child/Senior with +/- counters matching seat count), Food & Drink (add-ons), Purchase (guest checkout form, fake/mock payment only), Confirmation (order number, QR placeholder).

## Food & Drinks /food-and-drink
Full-bleed hero photo, H1 "Food & Drinks at Lyra", paragraph, red "Order Now". Black anchor bar: Explore Menus | Collectibles | MacGuffins Bar | Special Offers. Explore Menus: blurred photo bg with 3 equal cards (image, heading, text, outlined Learn More): Concessions, Dine-In, Classic Concessions. Each section ends w/ blue "Back to Top". Collectibles; Bar section; Special Offers (Feed the Family for Less, Popcorn Pass).

## Stubs /circle
Purple galaxy hero w/ outlined metallic title "PERKS & POSSIBILITIES FOR EVERYONE", pause button. "SELECT A TAB TO LEARN MORE". 5 big rounded-top coloured tabs: COMPARE ALL TIERS (purple), INSIDER (teal-blue), PREMIERE GO! (green), PREMIERE (gold), LUMINA (dark red); each panel: heading, Join Now/Learn More, 3 perk bullets. Popcorn pass banner (yellow starburst, red Learn More). Comparison table on purple: columns coloured per tier; rows Points per $1 (20/40/100/100), Redeem for, Birthday gift, Waived online fees, 50% off Tue/Wed, Free daily popcorn refill, Exclusive offers, Bonus points, Free size upgrades; cells mostly coloured dots.

## User flow
Home -> See a Movie -> movie -> Get Tickets (movie showtimes) OR Find a Theatre -> market -> theatre Showtimes -> pick date/format -> showtime pill -> Seats -> Tickets -> Food & Drink -> Purchase -> Confirmation.
