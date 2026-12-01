/**
 * Deterministic catalogue builder. Run with: node scripts/generate-catalog.mjs
 * Anchor date is 2026-11-30 so release windows do not drift between machines.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "data", "catalog");
mkdirSync(root, { recursive: true });

const ANCHOR = new Date(2026, 10, 30);

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function ymd(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function hash(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const BANNED = /starlight|hex|cliffside|naperville|burbank|wild horse|lyra|disney|imax/i;

const ADJ = ["Paper", "Salt", "Glass", "Quiet", "Copper", "Velvet", "Low", "Yellow", "Ninth", "Folded", "Harbor", "Static", "Borrowed", "Parallel", "Brick", "Snow", "Long", "Winter", "Blue", "Marquee", "Nickel", "Painted", "River", "Neon", "Spare", "Ordinary", "Milk", "Last", "Carnival", "Southbound", "Amber", "Cedar", "Hollow", "Kindled", "Lantern", "Marble", "Night", "Orchard", "Pale", "Red", "Silver", "Tin", "Umber", "Violet", "Wheat", "Young", "Hidden", "Open", "Second", "Third"];
const NOUN = ["Orchard", "Freight", "Census", "Circuit", "Map", "Grammar", "Kitchen", "Bell", "Radio", "Diner", "Crown", "Choir", "Merchant", "Concession", "Invoice", "Hymn", "Eclipse", "Exit", "Arithmetic", "Parish", "Key", "Altitude", "Glass", "Usher", "Weather", "Index", "Ticket", "Reel", "Aisle", "Balcony", "Curtain", "Foyer", "Lantern", "Matinee", "Octave", "Plaza", "Quarry", "Signal", "Terrace", "Vesper"];
const PLACE = ["June", "Vesper", "Northline", "Westmill", "Salt Row", "Kite Hill", "Low Market", "Red Dock", "Glass Pier", "Paper Bend", "Cedar Station", "Night Orchard", "Bright Cut", "Hollow Gate", "Kindling Bay", "Marble Step", "Silver Yard", "Tin Court", "Wheat Field", "Umber Street"];
const HEROES = ["A night clerk", "A retired projectionist", "Two sisters", "A courier", "A choir teacher", "A florist", "A line cook", "A cartographer", "A drummer", "An usher", "A bridge inspector", "A radio host", "A locksmith", "A bus driver", "A librarian"];
const GOALS = ["keep a promise that was never written down", "return a borrowed key before sunrise", "finish one last show without a full house", "move a town archive out of a flooded basement", "teach a stubborn band a quieter ending", "reopen a kitchen that the block had forgotten", "deliver a treaty across a county that closed its roads", "name every street the new map erased"];
const TURNS = ["A storm takes the power and the story keeps going by flashlight.", "The person they were looking for has been in the lobby the whole time.", "Halfway through, the plan only works if they tell the truth.", "An old rival offers the one seat that is still empty.", "The town votes at intermission and the count is a tie.", "What they save is smaller than what they came for, and enough."];

const FIRST = ["Mina", "Owen", "Lila", "Jonah", "Sable", "Adele", "Chris", "Freya", "Camille", "Hank", "Ines", "Paul", "Grace", "Jules", "Nova", "Malik", "Ruth", "Evan", "Priya", "Seth", "Noor", "Hana", "Andre", "Renee", "Tomoko", "Clara", "Martin", "Bea", "Idris", "June", "Paolo", "Remy", "Claire", "Peter", "Maya", "Nora", "Helen", "Marc", "Gus", "Eva"];
const LAST = ["Cho", "Park", "Voss", "Ellis", "Ortiz", "Ruiz", "Nguyen", "Holt", "Brooks", "Ortega", "Navarro", "Ekholm", "Adeyemi", "Rowe", "Cole", "Ito", "Haddad", "Lang", "Chen", "Boon", "Pell", "Shah", "Romero", "Lind", "Quinn", "Marin", "Darzi", "Ferrer", "Salt", "Abe", "Blake", "Mendel", "Grimm", "Harlow"];
const DIRECTORS = ["Nora Pell", "Helen Cho", "Idris Lang", "Kara Mendel", "June Harlow", "Paolo Grimm", "Amina Darzi", "Luis Ferrer", "Remy Salt", "Claire Boon", "Evan Cho", "Ruth Ortega", "Sable Nguyen", "Martin Holt", "Bea Lind", "Gus Romero", "Hana Ito", "Owen Brooks", "Lila Voss", "Peter Lang"];

const FORMAT_PACKS = {
  Action: ["imax", "dolby", "4dx", "laser", "standard", "xl"],
  Adventure: ["standard", "reald-3d", "imax", "dolby", "gxl"],
  Comedy: ["standard", "prime", "laser", "bigd"],
  Drama: ["standard", "laser", "dolby"],
  Family: ["standard", "reald-3d", "dolby", "open-caption", "prime"],
  Horror: ["dolby", "prime", "standard", "screenx"],
  Music: ["standard", "laser", "prime", "dolby"],
  Mystery: ["standard", "prime", "dolby"],
  Romance: ["standard", "reald-3d", "prime"],
  "Science Fiction": ["imax", "dolby", "reald-3d", "4dx", "standard", "screenx"],
  Thriller: ["standard", "dolby", "imax", "prime"],
  Event: ["standard", "open-caption", "laser"],
};

function pickFormats(genre, id) {
  const pack = FORMAT_PACKS[genre] ?? FORMAT_PACKS.Drama;
  const count = 2 + (hash(id) % 3);
  const start = hash(`${id}:fmt`) % pack.length;
  const chosen = [];
  for (let i = 0; i < count; i += 1) chosen.push(pack[(start + i) % pack.length]);
  if (!chosen.includes("standard") && hash(id) % 2 === 0) chosen.push("standard");
  return [...new Set(chosen)];
}

function castFor(id, genre) {
  const roles = genre === "Family" ? ["Lead", "Best friend", "Guardian", "Rival"] : ["Lead", "Counterpart", "Antagonist", "Mentor"];
  return roles.map((role, index) => {
    const n = hash(`${id}:cast:${index}`);
    return { name: `${FIRST[n % FIRST.length]} ${LAST[(n >> 4) % LAST.length]}`, role };
  });
}

function synopsis(title, genre, index) {
  const who = HEROES[index % HEROES.length];
  const goal = GOALS[index % GOALS.length];
  const turn = TURNS[(index * 3) % TURNS.length];
  const shapes = [
    `${who} walks into ${title} trying to ${goal}. ${turn} By the last reel the ${genre.toLowerCase()} has traded spectacle for a choice nobody can undo.`,
    `${title} follows ${who.toLowerCase()} across one long day. They set out to ${goal}, and ${turn.charAt(0).toLowerCase()}${turn.slice(1)} What remains is a ${genre.toLowerCase()} about staying when leaving would be easier.`,
    `In ${title}, ${who.toLowerCase()} has until the credits to ${goal}. ${turn} The film keeps its ${genre.toLowerCase()} pulse and still leaves room for the quiet seat in the back.`,
    `${who} inherits the mess at the center of ${title}. The job was supposed to be simple: ${goal}. ${turn}`,
  ];
  return shapes[index % shapes.length];
}

function buildMovies() {
  const movies = [];
  const seen = new Set();
  let n = 0;
  while (movies.length < 300) {
    const adj = ADJ[n % ADJ.length];
    const noun = NOUN[(n * 5) % NOUN.length];
    const place = PLACE[(n * 3) % PLACE.length];
    const pattern = n % 6;
    let title = pattern === 0 ? `The ${adj} ${noun}` : pattern === 1 ? `${noun} of ${place}` : pattern === 2 ? `${adj} ${place}` : pattern === 3 ? `${place} ${noun}` : pattern === 4 ? `After ${adj}` : `${adj} & ${noun}`;
    const slugBase = slugify(title);
    if (seen.has(slugBase) || BANNED.test(title)) {
      n += 1;
      if (n > 8000) break;
      continue;
    }
    seen.add(slugBase);
    const index = movies.length;
    const bucket = index < 175 ? "now-playing" : index < 245 ? "coming-soon" : "event";
    const genres = ["Drama", "Comedy", "Action", "Family", "Horror", "Romance", "Thriller", "Science Fiction", "Mystery", "Music", "Adventure"];
    const genre = bucket === "event" ? "Event" : genres[index % genres.length];
    const id = String(2001 + index);
    const formats = pickFormats(genre === "Event" ? "Event" : genre, id);
    const offerings = [...formats];
    if (index % 4 === 0) offerings.push("fan-faves");
    if (genre === "Horror" || genre === "Thriller") offerings.push("thrills-chills");
    if (index % 9 === 0) offerings.push("international");
    if (genre === "Family" && index % 2 === 0) offerings.push("mommy-and-me");
    const lists = ["featured"];
    const artisan = genre === "Drama" && index % 6 === 0;
    if (artisan) {
      lists.push("artisan");
      offerings.push("artisan");
    }
    const sensory = bucket === "event" && index % 3 === 0;
    if (sensory) {
      lists.push("sensory");
      offerings.push("sensory-friendly", "open-caption", "closed-caption");
    }
    let releaseDate;
    if (bucket === "now-playing") releaseDate = ymd(addDays(ANCHOR, -(8 + (index % 55))));
    else if (bucket === "coming-soon") releaseDate = ymd(addDays(ANCHOR, index % 2 === 0 ? 4 + (index % 22) : 40 + (index % 50)));
    else releaseDate = ymd(addDays(ANCHOR, -(index % 15)));
    const director = DIRECTORS[hash(id) % DIRECTORS.length];
    movies.push({
      id,
      slug: slugBase,
      title,
      status: bucket,
      runtimeMinutes: 94 + (hash(id) % 70),
      rating: genre === "Family" ? (index % 2 ? "PG" : "G") : genre === "Horror" || genre === "Thriller" ? (index % 2 ? "R" : "PG-13") : index % 5 === 0 ? "PG" : "PG-13",
      genres: genre === "Event" ? ["Event", sensory ? "Family" : "Special"] : [genre],
      releaseDate,
      synopsis: synopsis(title, genre === "Event" ? "event" : genre, index),
      director,
      cast: castFor(id, genre),
      formats,
      offerings: [...new Set(offerings)],
      lists,
      hue: (index * 47) % 360,
      goldFrame: artisan,
      criticsScore: 62 + (hash(`${id}:c`) % 35),
      audienceScore: 70 + (hash(`${id}:a`) % 28),
      trailerNote: `Sample trailer for ${title}. No studio video is embedded.`,
    });
    n += 1;
  }
  if (movies.length < 300) throw new Error(`only built ${movies.length} movies`);
  return movies;
}

const CITIES = `
AL|Birmingham|33.52|-86.81|35203|Alabama
AL|Montgomery|32.37|-86.30|36104|Alabama
AL|Mobile|30.70|-88.04|36602|Alabama
AL|Huntsville|34.73|-86.59|35801|Alabama
AK|Anchorage|61.22|-149.90|99501|Alaska
AK|Fairbanks|64.84|-147.72|99701|Alaska
AK|Juneau|58.30|-134.42|99801|Alaska
AK|Wasilla|61.58|-149.44|99654|Alaska
AZ|Phoenix|33.45|-112.07|85004|Arizona
AZ|Tucson|32.22|-110.97|85701|Arizona
AZ|Mesa|33.42|-111.83|85201|Arizona
AZ|Scottsdale|33.49|-111.93|85251|Arizona
AR|Little Rock|34.75|-92.29|72201|Arkansas
AR|Fayetteville|36.06|-94.16|72701|Arkansas
AR|Fort Smith|35.39|-94.40|72901|Arkansas
AR|Bentonville|36.37|-94.21|72712|Arkansas
CA|Los Angeles|34.05|-118.24|90012|California
CA|San Francisco|37.77|-122.42|94102|California
CA|San Diego|32.72|-117.16|92101|California
CA|San Jose|37.34|-121.89|95113|California
CA|Sacramento|38.58|-121.49|95814|California
CA|Oakland|37.80|-122.27|94607|California
CA|Fresno|36.74|-119.79|93721|California
CA|Irvine|33.68|-117.83|92614|California
CO|Denver|39.74|-104.99|80202|Colorado
CO|Colorado Springs|38.83|-104.82|80903|Colorado
CO|Boulder|40.02|-105.27|80302|Colorado
CO|Fort Collins|40.59|-105.08|80521|Colorado
CT|Hartford|41.76|-72.67|06103|Connecticut
CT|New Haven|41.31|-72.92|06510|Connecticut
CT|Stamford|41.05|-73.54|06901|Connecticut
CT|Bridgeport|41.18|-73.19|06604|Connecticut
DE|Wilmington|39.74|-75.55|19801|Delaware
DE|Dover|39.16|-75.52|19901|Delaware
DE|Newark|39.68|-75.75|19711|Delaware
DE|Rehoboth|38.72|-75.08|19971|Delaware
FL|Miami|25.76|-80.19|33130|Florida
FL|Orlando|28.54|-81.38|32801|Florida
FL|Tampa|27.95|-82.46|33602|Florida
FL|Jacksonville|30.33|-81.66|32202|Florida
FL|Fort Lauderdale|26.12|-80.14|33301|Florida
FL|Tallahassee|30.44|-84.28|32301|Florida
GA|Atlanta|33.75|-84.39|30303|Georgia
GA|Savannah|32.08|-81.09|31401|Georgia
GA|Augusta|33.47|-81.97|30901|Georgia
GA|Albany|31.58|-84.16|31701|Georgia
HI|Honolulu|21.31|-157.86|96813|Hawaii
HI|Hilo|19.71|-155.09|96720|Hawaii
HI|Kailua|21.40|-157.74|96734|Hawaii
HI|Kapolei|21.34|-158.06|96707|Hawaii
ID|Boise|43.62|-116.21|83702|Idaho
ID|Idaho Falls|43.49|-112.04|83402|Idaho
ID|Nampa|43.54|-116.56|83651|Idaho
ID|Coeur d'Alene|47.68|-116.78|83814|Idaho
IL|Chicago|41.88|-87.63|60601|Illinois
IL|Springfield|39.78|-89.65|62701|Illinois
IL|Naperville|41.79|-88.15|60540|Illinois
IL|Rockford|42.27|-89.09|61101|Illinois
IL|Peoria|40.69|-89.59|61602|Illinois
IN|Indianapolis|39.77|-86.16|46204|Indiana
IN|Fort Wayne|41.08|-85.14|46802|Indiana
IN|Bloomington|39.17|-86.53|47401|Indiana
IN|South Bend|41.68|-86.25|46601|Indiana
IA|Des Moines|41.59|-93.62|50309|Iowa
IA|Iowa City|41.66|-91.53|52240|Iowa
IA|Cedar Rapids|41.98|-91.67|52401|Iowa
IA|Davenport|41.52|-90.58|52801|Iowa
KS|Wichita|37.69|-97.34|67202|Kansas
KS|Topeka|39.05|-95.68|66603|Kansas
KS|Lawrence|38.97|-95.24|66044|Kansas
KS|Overland Park|38.98|-94.67|66204|Kansas
KY|Louisville|38.25|-85.76|40202|Kentucky
KY|Lexington|38.05|-84.50|40507|Kentucky
KY|Bowling Green|36.99|-86.44|42101|Kentucky
KY|Frankfort|38.20|-84.87|40601|Kentucky
LA|New Orleans|29.95|-90.07|70112|Louisiana
LA|Baton Rouge|30.45|-91.19|70801|Louisiana
LA|Shreveport|32.51|-93.75|71101|Louisiana
LA|Lafayette|30.22|-92.02|70501|Louisiana
ME|Portland|43.66|-70.26|04101|Maine
ME|Bangor|44.80|-68.77|04401|Maine
ME|Augusta|44.31|-69.78|04330|Maine
ME|Lewiston|44.10|-70.21|04240|Maine
MD|Baltimore|39.29|-76.61|21201|Maryland
MD|Bethesda|38.98|-77.10|20814|Maryland
MD|Annapolis|38.98|-76.49|21401|Maryland
MD|Frederick|39.41|-77.41|21701|Maryland
MA|Boston|42.36|-71.06|02108|Massachusetts
MA|Cambridge|42.37|-71.11|02139|Massachusetts
MA|Worcester|42.26|-71.80|01608|Massachusetts
MA|Springfield|42.10|-72.59|01103|Massachusetts
MI|Detroit|42.33|-83.05|48226|Michigan
MI|Ann Arbor|42.28|-83.74|48104|Michigan
MI|Grand Rapids|42.96|-85.67|49503|Michigan
MI|Lansing|42.73|-84.56|48933|Michigan
MN|Minneapolis|44.98|-93.27|55401|Minnesota
MN|Saint Paul|44.95|-93.09|55101|Minnesota
MN|Rochester|44.02|-92.47|55901|Minnesota
MN|Duluth|46.79|-92.10|55802|Minnesota
MS|Jackson|32.30|-90.18|39201|Mississippi
MS|Gulfport|30.37|-89.09|39501|Mississippi
MS|Hattiesburg|31.33|-89.29|39401|Mississippi
MS|Oxford|34.37|-89.52|38655|Mississippi
MO|Saint Louis|38.63|-90.20|63101|Missouri
MO|Kansas City|39.10|-94.58|64105|Missouri
MO|Columbia|38.95|-92.33|65201|Missouri
MO|Springfield|37.21|-93.29|65801|Missouri
MT|Billings|45.78|-108.50|59101|Montana
MT|Missoula|46.87|-113.99|59801|Montana
MT|Bozeman|45.68|-111.04|59715|Montana
MT|Helena|46.59|-112.04|59601|Montana
NE|Omaha|41.26|-95.94|68102|Nebraska
NE|Lincoln|40.81|-96.70|68508|Nebraska
NE|Bellevue|41.15|-95.89|68005|Nebraska
NE|Grand Island|40.93|-98.34|68801|Nebraska
NV|Las Vegas|36.17|-115.14|89101|Nevada
NV|Reno|39.53|-119.81|89501|Nevada
NV|Henderson|36.04|-114.98|89011|Nevada
NV|Sparks|39.53|-119.75|89431|Nevada
NH|Manchester|42.99|-71.46|03101|New Hampshire
NH|Nashua|42.77|-71.47|03060|New Hampshire
NH|Concord|43.21|-71.54|03301|New Hampshire
NH|Portsmouth|43.07|-70.76|03801|New Hampshire
NJ|Newark|40.74|-74.17|07102|New Jersey
NJ|Jersey City|40.73|-74.04|07302|New Jersey
NJ|Edison|40.52|-74.41|08817|New Jersey
NJ|Princeton|40.35|-74.66|08540|New Jersey
NM|Albuquerque|35.08|-106.65|87102|New Mexico
NM|Santa Fe|35.69|-105.94|87501|New Mexico
NM|Las Cruces|32.32|-106.76|88001|New Mexico
NM|Roswell|33.39|-104.52|88201|New Mexico
NY|New York|40.71|-74.01|10007|New York
NY|Buffalo|42.89|-78.88|14202|New York
NY|Rochester|43.16|-77.61|14604|New York
NY|Albany|42.65|-73.76|12207|New York
NY|Syracuse|43.05|-76.15|13202|New York
NC|Charlotte|35.23|-80.84|28202|North Carolina
NC|Raleigh|35.78|-78.64|27601|North Carolina
NC|Durham|35.99|-78.90|27701|North Carolina
NC|Asheville|35.60|-82.55|28801|North Carolina
NC|Greensboro|36.07|-79.79|27401|North Carolina
ND|Fargo|46.88|-96.79|58102|North Dakota
ND|Bismarck|46.81|-100.78|58501|North Dakota
ND|Grand Forks|47.93|-97.03|58201|North Dakota
ND|Minot|48.23|-101.29|58701|North Dakota
OH|Columbus|39.96|-83.00|43215|Ohio
OH|Cleveland|41.50|-81.69|44113|Ohio
OH|Cincinnati|39.10|-84.51|45202|Ohio
OH|Toledo|41.65|-83.54|43604|Ohio
OK|Oklahoma City|35.47|-97.52|73102|Oklahoma
OK|Tulsa|36.15|-95.99|74103|Oklahoma
OK|Norman|35.22|-97.44|73069|Oklahoma
OK|Stillwater|36.12|-97.06|74074|Oklahoma
OR|Portland|45.52|-122.68|97204|Oregon
OR|Eugene|44.05|-123.09|97401|Oregon
OR|Bend|44.06|-121.32|97701|Oregon
OR|Salem|44.94|-123.04|97301|Oregon
PA|Philadelphia|39.95|-75.17|19107|Pennsylvania
PA|Pittsburgh|40.44|-79.99|15222|Pennsylvania
PA|Allentown|40.60|-75.48|18101|Pennsylvania
PA|Harrisburg|40.26|-76.88|17101|Pennsylvania
RI|Providence|41.82|-71.41|02903|Rhode Island
RI|Warwick|41.70|-71.42|02886|Rhode Island
RI|Newport|41.49|-71.31|02840|Rhode Island
RI|Pawtucket|41.88|-71.38|02860|Rhode Island
SC|Charleston|32.78|-79.93|29401|South Carolina
SC|Columbia|34.00|-81.03|29201|South Carolina
SC|Greenville|34.85|-82.39|29601|South Carolina
SC|Myrtle Beach|33.69|-78.89|29577|South Carolina
SD|Sioux Falls|43.55|-96.73|57104|South Dakota
SD|Rapid City|44.08|-103.23|57701|South Dakota
SD|Aberdeen|45.46|-98.49|57401|South Dakota
SD|Pierre|44.37|-100.35|57501|South Dakota
TN|Nashville|36.16|-86.78|37201|Tennessee
TN|Memphis|35.15|-90.05|38103|Tennessee
TN|Knoxville|35.96|-83.92|37902|Tennessee
TN|Chattanooga|35.05|-85.31|37402|Tennessee
TX|Houston|29.76|-95.37|77002|Texas
TX|Dallas|32.78|-96.80|75201|Texas
TX|Austin|30.27|-97.74|78701|Texas
TX|San Antonio|29.42|-98.49|78205|Texas
TX|Fort Worth|32.76|-97.33|76102|Texas
TX|El Paso|31.76|-106.49|79901|Texas
UT|Salt Lake City|40.76|-111.89|84101|Utah
UT|Provo|40.23|-111.66|84601|Utah
UT|Ogden|41.22|-111.97|84401|Utah
UT|Saint George|37.10|-113.58|84770|Utah
VT|Burlington|44.48|-73.21|05401|Vermont
VT|Montpelier|44.26|-72.58|05602|Vermont
VT|Rutland|43.61|-72.97|05701|Vermont
VT|Brattleboro|42.85|-72.56|05301|Vermont
VA|Arlington|38.88|-77.11|22201|Virginia
VA|Richmond|37.54|-77.44|23219|Virginia
VA|Virginia Beach|36.85|-75.98|23451|Virginia
VA|Roanoke|37.27|-79.94|24011|Virginia
WA|Seattle|47.61|-122.33|98101|Washington
WA|Tacoma|47.25|-122.44|98402|Washington
WA|Spokane|47.66|-117.43|99201|Washington
WA|Bellevue|47.61|-122.20|98004|Washington
WV|Charleston|38.35|-81.63|25301|West Virginia
WV|Morgantown|39.63|-79.96|26505|West Virginia
WV|Huntington|38.42|-82.45|25701|West Virginia
WV|Parkersburg|39.27|-81.56|26101|West Virginia
WI|Milwaukee|43.04|-87.91|53202|Wisconsin
WI|Madison|43.07|-89.38|53703|Wisconsin
WI|Green Bay|44.51|-88.01|54301|Wisconsin
WI|Kenosha|42.58|-87.82|53140|Wisconsin
WY|Cheyenne|41.14|-104.82|82001|Wyoming
WY|Casper|42.87|-106.31|82601|Wyoming
WY|Laramie|41.31|-105.59|82070|Wyoming
WY|Jackson|43.48|-110.76|83001|Wyoming
DC|Washington|38.91|-77.04|20001|District of Columbia
`.trim().split("\n").map((line) => {
  const [code, city, lat, lng, zip, state] = line.split("|");
  return { code, city, lat: Number(lat), lng: Number(lng), zip, state };
});

const LARGE = new Set(["Los Angeles", "New York", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "Austin", "Jacksonville", "San Jose", "Columbus", "Charlotte", "Indianapolis", "San Francisco", "Seattle", "Denver", "Nashville", "Boston", "Detroit", "Portland", "Las Vegas", "Miami", "Atlanta", "Minneapolis", "Orlando", "Tampa", "Sacramento", "Fresno", "Baltimore", "Milwaukee", "Albuquerque", "Tucson", "Oklahoma City", "El Paso", "Memphis", "Louisville", "Washington"]);

const BRANDS = ["Lumen", "Northglass", "Harborline", "Cedar & Pine", "Marquee House", "Palehouse", "Redbird", "Glasshouse", "Lantern Hall", "Copperline", "Westwind", "Nightingale", "Foundry", "Paperplane", "Silverthread", "Kindling", "Brightwater", "Oak & Reel", "Kinfolk", "Sable Door"];
const STREETS = ["Lantern Ave", "Reel Street", "Marquee Blvd", "Kindling Road", "Northglass Way", "Cedar Court", "Brightwater Dr", "Foundry Lane", "Sable Door St", "Paperplane Ct"];
const SCREENS = [8, 10, 12, 14, 16, 18];

function marketSlug(city, code) {
  const base = slugify(city);
  if (base === "albany" && code === "GA") return "albany";
  if (base === "albany") return "albany-ny";
  const ambiguous = new Set(["springfield", "charleston", "portland", "newark", "columbia", "jackson", "augusta", "manchester", "rochester", "columbus"]);
  if (base === "portland" && code === "OR") return "portland";
  if (base === "portland") return "portland-me";
  if (base === "columbus" && code === "OH") return "columbus";
  if (ambiguous.has(base)) return `${base}-${code.toLowerCase()}`;
  return base;
}

function buildTheatres() {
  const seeds = [];
  const used = new Set();
  let serial = 0;
  for (const city of CITIES) {
    const count = LARGE.has(city.city) ? 5 : 3;
    for (let n = 0; n < count; n += 1) {
      const screens = SCREENS[(serial + n) % SCREENS.length];
      const brand = BRANDS[(serial + n * 3) % BRANDS.length];
      const name = `${brand} ${city.city} ${screens}`;
      let slug = slugify(`${brand} ${city.city} ${screens} ${city.code}`);
      while (used.has(slug)) slug = `${slug}-b`;
      used.add(slug);
      const street = STREETS[(serial + n) % STREETS.length];
      seeds.push({
        id: slug,
        slug,
        name,
        marketSlug: marketSlug(city.city, city.code),
        marketName: city.city,
        state: city.state,
        stateCode: city.code,
        address: `${120 + ((serial * 17 + n * 40) % 8800)} ${street}, ${city.city}, ${city.state} ${city.zip}`,
        city: city.city,
        zip: city.zip,
        lat: Number((city.lat + n * 0.02).toFixed(4)),
        lng: Number((city.lng + n * 0.02).toFixed(4)),
        screens,
      });
      serial += 1;
    }
  }
  if (seeds.length < 600) throw new Error(`only ${seeds.length} theatres`);
  const states = new Set(seeds.map((seed) => seed.stateCode).filter((code) => code !== "DC"));
  if (states.size < 50) throw new Error(`only ${states.size} states`);
  return seeds;
}

const FOOD_NAMES = [
  ["popcorn-kids", "Kids Popcorn", "A small bag for one child.", 629, "popcorn", ["Butter", "No butter"]],
  ["popcorn-sm", "Small Popcorn", "A short bag, popped to order.", 719, "popcorn", ["Butter", "Light butter"]],
  ["popcorn-xl", "Extra Large Popcorn", "A tub meant for sharing.", 1099, "popcorn", ["Butter", "Caramel drizzle"]],
  ["fountain-sm", "Small Fountain Drink", "One size down from the house cup.", 549, "drinks", ["Cola", "Lemon-lime", "Iced tea"]],
  ["fountain-md", "Medium Fountain Drink", "A mid-size fountain pour.", 619, "drinks", ["Cola", "Lemon-lime", "Iced tea"]],
  ["sparkling", "Sparkling Water", "Chilled sparkling water in a can.", 459, "drinks", []],
  ["coffee", "Lobby Coffee", "A hot cup from the lobby urn.", 399, "drinks", ["Regular", "Decaf"]],
  ["frozen-lime", "Frozen Lime Sip", "A tart frozen drink, sample recipe.", 649, "drinks", ["Lime", "Cherry"]],
  ["lemonade", "Fresh Lemonade", "House lemonade over ice.", 529, "drinks", []],
  ["candy-choco", "Chocolate Bites", "A shareable box of chocolate pieces.", 499, "candy", []],
  ["candy-sour", "Sour Strips", "Tart candy strips.", 479, "candy", []],
  ["candy-gummy", "Gummy Mix", "A mixed box of gummies.", 469, "candy", []],
  ["candy-mint", "Mint Drops", "Cool mints for the quiet scenes.", 399, "candy", []],
  ["candy-caramel", "Caramel Squares", "Soft caramel squares.", 489, "candy", []],
  ["nachos-lg", "Large Nachos", "A bigger tray with warm cheese.", 949, "snacks", ["Cheese", "Cheese and jalapeños"]],
  ["pretzel-soft", "Soft Pretzel", "One salted pretzel.", 649, "snacks", ["Salt", "Cinnamon"]],
  ["nuggets", "Crispy Nuggets", "A basket of crispy nuggets.", 899, "hot-food", ["Plain", "Buffalo"]],
  ["pizza", "Personal Pizza", "A personal cheese pizza.", 999, "hot-food", ["Cheese", "Pepperoni"]],
  ["burger", "Lobby Burger", "A small grilled burger and pickle.", 1099, "hot-food", []],
  ["quesadilla", "Cheese Quesadilla", "A folded tortilla with melted cheese.", 849, "hot-food", []],
  ["mozzarella", "Mozzarella Sticks", "Fried cheese sticks with sauce.", 799, "hot-food", []],
  ["fries", "Seasoned Fries", "A carton of seasoned fries.", 599, "hot-food", []],
  ["chicken-sandwich", "Crispy Chicken Sandwich", "Crispy chicken on a toasted bun.", 1149, "hot-food", []],
  ["mac", "Mac and Cheese Cup", "A hot cup of macaroni and cheese.", 699, "hot-food", []],
  ["beer", "House Lager", "A draft lager for guests 21 and over. Sample listing only.", 899, "alcohol", []],
  ["ipa", "Citrus Ale", "A light ale. Service follows local law. Sample listing only.", 949, "alcohol", []],
  ["wine-red", "Red Wine Pour", "A small pour of house red. Sample listing only.", 1099, "alcohol", []],
  ["wine-white", "White Wine Pour", "A small pour of house white. Sample listing only.", 1099, "alcohol", []],
  ["seltzer", "Spiked Seltzer", "A canned seltzer. Sample listing only.", 849, "alcohol", ["Lime", "Berry"]],
  ["combo-classic", "Classic Combo", "Large popcorn and a large drink.", 1549, "combos", ["Butter popcorn", "Plain popcorn"]],
  ["combo-family", "Family Combo", "Two popcorns and two drinks.", 2499, "combos", []],
  ["combo-kids", "Kids Tray", "Kids popcorn, a small drink, and a fruit snack.", 1149, "combos", []],
  ["combo-hot", "Hot Combo", "Nuggets, fries, and a medium drink.", 1699, "combos", []],
  ["combo-date", "Date Night Combo", "A popcorn to share and two drinks.", 1899, "combos", []],
  ["combo-premium", "Premium Combo", "Extra large popcorn, two drinks, and a candy.", 2199, "combos", []],
];

function buildFood() {
  return FOOD_NAMES.map(([id, name, description, priceCents, category, options], index) => ({
    id,
    name,
    description,
    priceCents,
    category,
    hue: (index * 28 + 12) % 360,
    options: options.map((option) => ({
      id: slugify(option),
      name: option,
      priceCents: /drizzle|jalape|pepperoni|buffalo|cinnamon/i.test(option) ? 100 : 0,
    })),
  }));
}

function buildPromos(movies) {
  return movies.slice(0, 18).map((movie, index) => ({
    id: `promo-${movie.id}`,
    placement: "row",
    title: index % 2 === 0 ? `See ${movie.title} this month` : `${movie.title} in a premium seat`,
    body: movie.synopsis.slice(0, 180),
    cta: "Get Tickets",
    href: `/movies/${movie.slug}-${movie.id}`,
    hue: movie.hue,
  }));
}

function buildGiftCards() {
  const amounts = [1500, 2500, 3500, 5000, 7500, 10000, 15000, 20000];
  const names = ["Weeknight", "Family Matinee", "Date Night", "Holiday", "Birthday", "Student", "Large Format", "Season"];
  return amounts.flatMap((amount, index) =>
    [0, 1].map((copy) => ({
      id: `gc-${amount}-${copy}`,
      name: `${names[index]} card`,
      amountCents: amount,
      bonusCents: amount >= 5000 ? Math.round(amount * 0.1) : 0,
      hue: (index * 40 + copy * 15) % 360,
      note: "Sample gift card. Nothing is charged and no card is issued.",
    })),
  );
}

function buildEvents(movies) {
  return movies
    .filter((movie) => movie.status === "event")
    .map((movie) => ({
      id: `event-${movie.id}`,
      movieId: movie.id,
      title: movie.title,
      series: movie.lists.includes("sensory") ? "Sensory Friendly" : movie.title.includes("Unseen") ? "Secret Screening" : "Special Engagement",
      blurb: movie.synopsis,
    }));
}

const movies = buildMovies();
const theatres = buildTheatres();
const food = buildFood();
const promos = buildPromos(movies);
const giftCards = buildGiftCards();
const events = buildEvents(movies);

function ts(name, body) {
  writeFileSync(join(root, name), body);
}

ts("movies.ts", `import type { Movie } from "../types.ts";\n\nexport const catalogMovies = ${JSON.stringify(movies, null, 2)} as Movie[];\n`);
ts(
  "theatreSeeds.ts",
  `export interface TheatreSeed {\n  id: string;\n  slug: string;\n  name: string;\n  marketSlug: string;\n  marketName: string;\n  state: string;\n  stateCode: string;\n  address: string;\n  city: string;\n  zip: string;\n  lat: number;\n  lng: number;\n  screens: number;\n}\n\nexport const theatreSeeds: TheatreSeed[] = ${JSON.stringify(theatres, null, 2)};\n`,
);
ts(
  "theatres.ts",
  `import { expandTheatre, marketsFromSeeds } from "./expandTheatres.ts";\nimport { theatreSeeds } from "./theatreSeeds.ts";\n\nexport const catalogTheatres = theatreSeeds.map((seed) => expandTheatre(seed));\nexport const catalogMarkets = marketsFromSeeds(theatreSeeds);\n`,
);
ts(
  "food.ts",
  `import type { FoodItem } from "../types.ts";\n\nexport const catalogFood = ${JSON.stringify(food, null, 2)} as FoodItem[];\n`,
);
ts(
  "promos.ts",
  `import type { Promo } from "../types.ts";\n\nexport const catalogPromos = ${JSON.stringify(promos, null, 2)} as Promo[];\n`,
);
ts(
  "giftCards.ts",
  `export interface GiftCardOffer {\n  id: string;\n  name: string;\n  amountCents: number;\n  bonusCents: number;\n  hue: number;\n  note: string;\n}\n\nexport const giftCards: GiftCardOffer[] = ${JSON.stringify(giftCards, null, 2)};\n`,
);
ts(
  "events.ts",
  `export interface EventProgram {\n  id: string;\n  movieId: string;\n  title: string;\n  series: string;\n  blurb: string;\n}\n\nexport const eventPrograms: EventProgram[] = ${JSON.stringify(events, null, 2)};\n`,
);

const byStatus = movies.reduce((acc, movie) => {
  acc[movie.status] = (acc[movie.status] ?? 0) + 1;
  return acc;
}, {});
console.log(JSON.stringify({ movies: movies.length, byStatus, theatres: theatres.length, states: new Set(theatres.map((t) => t.stateCode)).size, food: food.length, promos: promos.length, giftCards: giftCards.length, events: events.length }, null, 2));
