'use strict';
// Original, fictional Shanghai community-library inventory. Descriptions are individually authored.
const rows=[
['Measuring tape','Home workshop','Measuring','Harbor Workshop','5 m × 25 mm','Belt clip','Tools wall A2','A wide retracting tape with metric markings, useful for measuring furniture and doorway clearances.'],
['Magnifying glass','Learning','Optics','Paper Crane','90 mm 3× lens','Padded sleeve','Learning shelf B1','The large round glass comfortably covers a map legend or a small block of print without needing batteries.'],
['Jigsaw puzzle','Leisure','Puzzles','Lantern Games','750 pieces, 61 × 46 cm','Reference poster','Games shelf C3','A rainy-night streetscape with trams, reflections and awnings clustered by color. Check the corner insert before packing.'],
['Board game','Leisure','Tabletop','Lantern Games','2–5 players, ages 10+','Rulebook, score pad and token bags','Games shelf C2','Players trade ferry tickets and plan harbor routes; a full round runs about forty minutes.'],
['Reading stand','Learning','Reading aids','Paper Crane','Adjustable bamboo, 32 cm','Two page clips','Learning shelf B2','A folding stand with five angles and spring page clips, suitable for textbooks and large recipe books.'],
['Knit guide','Crafts','Textiles','Thread House','A5 spiral manual','Swatch chart','Craft shelf D1','A compact visual introduction to casting on, repairing dropped stitches and joining the next ball of yarn.'],
['Plant pot','Outdoors','Gardening','Willow Yard','Glazed ceramic, 24 cm','Drip tray','Garden rack G1','A deep planter with a glazed foot and separate saucer for a nursery plant or balcony herbs.'],
['Craft ruler','Crafts','Measuring','Thread House','30 cm clear acrylic','Protective envelope','Craft shelf D4','Transparent ruler marked with seam allowance guides; the gridded edge lines up corners when patchworking.'],
['Socket set','Home workshop','Hand tools','Harbor Workshop','1/4-inch drive, 16 pieces','Ratchet, extensions and case','Tools wall A3','Compact metric sockets for tightening cabinet hardware and other small household fasteners.'],
['Stud finder','Home workshop','Measuring','Silver Junction','Wood and metal mode','Lanyard, 9 V battery','Tools wall A4','A palm-sized finder for locating studs behind interior wallboard. A short calibration card is in the case.'],
['Hex key roll','Home workshop','Hand tools','Silver Junction','Nine metric sizes','Canvas roll','Tools wall A3','Long-arm hex keys for assembling flat-pack furniture and reaching recessed fasteners.'],
['Soft-jaw clamp pair','Home workshop','Hand tools','Harbor Workshop','150 mm quick grip','Two soft pads per clamp','Tools wall A1','Light-duty clamps for holding glued craft pieces; the broad pads avoid leaving marks on clean wood.'],
['Furniture sliders','Home workshop','Household','Bay Workshop','Eight pieces, felt and plastic','Mesh pouch','Tools wall A5','Two slider types for moving small tables over hard flooring or carpet without scratching the finish.'],
['Picture level','Home workshop','Measuring','Bay Workshop','400 mm, three vials','Sleeve','Tools wall A2','A short spirit level with an easy-grip handle for shelves, frames and the sides of hanging cupboards.'],
['Bike pump','Outdoors','Cycling','Willow Yard','Floor pump, dual head','Ball needle and valve tip','Garden rack G6','An upright pump with a broad base, readable dial and fittings for two common bicycle valves.'],
['Birding binoculars','Outdoors','Observation','Cloud Vista','8 × 32','Neck strap, bag, lens caps','Garden desk G7','A lightweight pair with a wide view for following birds at the park or watching river traffic.'],
['Balcony watering can','Outdoors','Gardening','Willow Yard','3 L narrow spout','Removable shower rose','Garden rack G2','A long spout reaches through foliage; the removable rose softens the flow over seedlings.'],
['Soil sieve','Outdoors','Gardening','Lotus Acre','29 cm, 6 mm screen','Brush','Garden rack G3','A shallow sieve for separating pebbles and roots from old potting soil before repotting.'],
['Tent mallet','Outdoors','Camping','Lotus Acre','450 g rubber head','Peg puller','Garden rack G5','Rubber-headed mallet for tapping tent pegs into firm ground without chewing up the stake tops.'],
['Picnic blanket','Outdoors','Camping','Willow Yard','160 × 200 cm, wipe-clean base','Carry loop','Garden rack G4','A quilted blanket with a waterproof underside for sitting on damp grass. The strap rolls around the blanket.'],
['Quilting square','Crafts','Textiles','Thread House','15 cm grid, acrylic','Slip envelope','Craft shelf D3','A thick acrylic grid for squaring pieced fabric units before they are sewn together.'],
['Embroidery hoop set','Crafts','Textiles','Thread House','13, 18 and 23 cm','Three tension screws','Craft shelf D3','Smooth bamboo hoops for stretching linen or cotton during embroidery, including a small hoop for cuffs.'],
['Rotary mat','Crafts','Measuring','Thread House','A3, self-healing','Flat storage sleeve','Craft shelf D4','A flexible gridded mat to protect your worktop while cutting fabric with your own rotary cutter.'],
['Paper scoring board','Crafts','Paper','Paper Crane','30 cm ruled bed','Folder and envelope guide','Craft shelf D2','Makes straight creases in card stock for boxes and invitations; the triangular insert helps fold envelopes.'],
['Bead sorting tray','Crafts','Jewelry','Thread House','Flocked tray with 6 wells','Lid','Craft shelf D5','Keeps small beads from rolling while laying out a bracelet; the length markings help size the strand.'],
['Hand loom','Crafts','Textiles','Thread House','20 cm frame','Shuttle and comb','Craft shelf D2','A small standing loom for weaving bookmarks or a textured sample from spare yarn.'],
['Fraction tiles','Learning','Numeracy','Paper Crane','51 color-coded tiles','Labeled box and guide','Learning shelf B4','Color-coded pieces from whole to twelfths help compare fractions by lining up equal lengths.'],
['Pocket microscope','Learning','Optics','Cloud Vista','60–120× LED','Slide holder and batteries','Learning shelf B1','A palm microscope that plugs no device in; rest the clear base against a leaf or printed page to focus.'],
['Tactile globe','Learning','Geography','Paper Crane','23 cm, raised relief','Desk ring','Learning shelf B3','A desktop globe with raised mountain ranges; the ring allows tilting and turning it in any direction.'],
['Counting frame','Learning','Numeracy','Paper Crane','Ten rows, wood frame','Activity cards','Learning shelf B4','A sturdy bead frame for practicing place value, addition and other early number exercises.'],
['Weather cards','Learning','Geography','Cloud Vista','36 illustrated cards','Index and cloth bag','Learning shelf B5','Picture cards explain cloud types, fronts and wind direction, with a small index to plan a park observation.'],
['Tangram kit','Leisure','Puzzles','Lantern Games','Four seven-piece sets','Challenge booklet','Games shelf C3','Four differently colored wood sets let several players solve the same silhouettes from the booklet.'],
['Travel chess','Leisure','Tabletop','Lantern Games','25 cm folding board','32 pieces and cloth bag','Games shelf C2','The folding board stores its pegged playing pieces securely between moves and on the train ride home.'],
['Domino set','Leisure','Tabletop','Harbor Games','Double-nine, 55 tiles','Zip case and quick rules','Games shelf C2','Raised pips feel distinct on the large tiles; simple endings can be scored directly on the included card.'],
['Story dice','Leisure','Tabletop','Lantern Games','Nine illustrated dice','Prompt card','Games shelf C4','Roll the pictures and use them in order to tell a short story. The prompt card suggests group variations.'],
['Watercolor field kit','Crafts','Painting','Thread House','Twelve pans, travel case','Brush and empty mixing wells','Craft shelf D6','A compact pan set for color sampling on paper; refillable pans let you replace a single frequently used color.'],
['Cake turntable','Kitchen','Baking','Pearl Pantry','27 cm rotating plate','Nonslip mat','Kitchen shelf E1','A smooth spinning platform for frosting and decorating cakes; the shallow lip catches crumbs.'],
['Citrus press','Kitchen','Prep','Pearl Pantry','Aluminium, 8 cm bowl','Cleaning brush','Kitchen shelf E2','A hinged bowl press that strains most seeds while squeezing lemon or lime halves.'],
['Pasta roller','Kitchen','Prep','Pearl Pantry','150 mm hand-crank roller','Clamp and crank','Kitchen shelf E3','Bench-clamp roller with numbered thickness settings for flattening small pasta sheets.'],
['Rolling pin','Kitchen','Baking','Pearl Pantry','38 cm solid wood','Storage bag','Kitchen shelf E1','A round tapered pin with a smooth finish, long enough for pie crusts and narrow enough for dumpling wrappers.'],
['Fruit corer','Kitchen','Prep','Pearl Pantry','20 mm steel tube','Tip shield','Kitchen shelf E2','A simple apple corer with a wide handle and removable shield that protects the tube in storage.'],
['Silicone mold pair','Kitchen','Baking','Pearl Pantry','Two six-cavity trays','Flat carrier','Kitchen shelf E4','Two flexible trays for individual puddings or small cakes; the carrier stops filled trays buckling.'],
['Indoor seed tray','Outdoors','Gardening','Lotus Acre','24 cells, 38 × 24 cm','Clear lid and base','Garden rack G2','A vented propagation lid covers twenty-four cells; the bottom tray can hold a little water for seedlings.'],
['Bean-bag toss kit','Leisure','Outdoor play','Harbor Games','Four soft bags and target','Drawstring case','Games shelf C5','Bright lightweight bags and a printed target for practicing an underhand throw indoors or outside.']
];
const items=rows.map(([name,category,subcategory,brand,specification,accessories,storage_location,description],i)=>({id:'I'+(i+1),name,category,subcategory,brand,specification,accessories,storage_location,description,tags:[subcategory,category]}));
const people=['Mei Lin','Arun Patel','Carmen Vega','Theo Martin','Jia Chen','Leah Tan','Ravi Shah','Nora Wong','Hao Wu','Mina Park','Joan Ho','Yun Shen','Tao Xu','Dina Liu','Yan Zhou','Alex Li','Lina Zhang','Sam Zheng','Sue Hu','Yi Fan'];
function label(n){return 'YL-'+(n<32?'24':'25')+'-'+String(121+(n*57)%197).padStart(3,'0');}
function copies(minimal){
 const out=minimal.map((x,i)=>({...x,accession:label(i+1)}));
 for(const item of items.slice(8)){
  const index=Number(item.id.slice(1));
  for(let i=0;i<1+(index%4===0||index%8===3?1:0);i++)out.push({id:'C'+(out.length+1),item_id:item.id,maintenance:index===28&&i===0,accession:label(out.length+1)});
 }
 return out;
}
module.exports={items,people,copies,label};
