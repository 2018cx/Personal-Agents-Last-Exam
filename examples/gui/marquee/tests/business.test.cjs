'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {fixture}=require('./harness.cjs'),plugin=require('../plugin.cjs');
const view=require('../gui/src/view.js');

test('listing and reading showtimes does not change inventory',()=>{
 const f=fixture(),before=f.data;
 const listed=f.call('marquee.showtimes.list',{});
 assert.equal(listed.showtimes.length,2);
 assert.equal(f.call('marquee.showtimes.list',{query:'orchard',format:'large'}).showtimes.length,1);
 assert.equal(f.call('marquee.showtimes.get',{id:'glass-evening'}).showtime.price_cents,1800);
 assert.deepEqual(f.data,before);
});

test('a hold prices seats from the showtime and a release restores them',()=>{
 const f=fixture();
 const created=f.call('marquee.holds.create',{showtime_id:'glass-evening',seats:2});
 assert.equal(created.amount_cents,3600);
 assert.equal(created.hold.amount_cents,3600);
 assert.equal(f.call('marquee.showtimes.get',{id:'glass-evening'}).showtime.seats_open,20);
 f.call('marquee.holds.release',{id:created.id});
 assert.equal(f.call('marquee.showtimes.get',{id:'glass-evening'}).showtime.seats_open,22);
 assert.equal(f.call('marquee.holds.list').holds[0].status,'released');
 assert.throws(()=>f.call('marquee.holds.release',{id:created.id}),{code:'invalid_state'});
});

test('oversell, a started showing, and an unknown showtime are rejected without a new hold',()=>{
 const shrunk=fixture();
 shrunk.event({event_id:'marquee-shrink',at:shrunk.ctx.virtual_now,operation:'marquee.showing.adjust',payload:{id:'lantern-matinee',seats_open:2}});
 const before=shrunk.data;
 assert.throws(()=>shrunk.call('marquee.holds.create',{showtime_id:'lantern-matinee',seats:3}),{code:'invalid_arguments'});
 assert.throws(()=>shrunk.call('marquee.holds.create',{showtime_id:'missing',seats:1}),{code:'not_found'});
 assert.deepEqual(shrunk.data,before);
 const fresh=fixture(),untouched=fresh.data;
 fresh.ctx.virtual_now='2026-12-02T20:00:00-08:00';
 assert.throws(()=>fresh.call('marquee.holds.create',{showtime_id:'glass-evening',seats:1}),{code:'invalid_state'});
 assert.deepEqual(fresh.data,untouched);
});

test('an inventory event changes open seats and a bad adjustment leaves them unchanged',()=>{
 const f=fixture(),event=require('../examples/scenario.json');
 f.event(event);
 assert.equal(f.data.showtimes.find(s=>s.id==='lantern-matinee').seats_open,36);
 const before=f.data;
 assert.throws(()=>f.event({...event,event_id:'marquee-lantern-adjust-02',payload:{id:'lantern-matinee',seats_open:99}}),{code:'invalid_arguments'});
 assert.throws(()=>f.event({...event,event_id:'marquee-missing',payload:{id:'missing',seats_open:1}}),{code:'not_found'});
 assert.deepEqual(f.data,before);
});

test('seed rejects a duplicate showtime and a hold whose amount does not match the price',()=>{
 const f=fixture();
 const dup=f.data;dup.showtimes.push(structuredClone(dup.showtimes[0]));
 assert.throws(()=>plugin.validateSeed(f.ctx,dup),{code:'invalid_seed'});
 const priced=fixture().data;
 priced.holds.push({id:'hold-9',showtime_id:'lantern-matinee',seats:2,amount_cents:1,status:'held',created_at:f.ctx.virtual_now});
 assert.throws(()=>plugin.validateSeed(f.ctx,priced),{code:'invalid_seed'});
});

test('diagnostics keep ids and counts and omit film titles',()=>{
 const f=fixture();
 f.call('marquee.holds.create',{showtime_id:'lantern-matinee',seats:1});
 assert.deepEqual(f.logs.map(x=>x.step),['marquee.holds.create.started','marquee.holds.create.prepared']);
 assert.equal(f.logs[1].details.object_id,'hold-1');
 assert.doesNotMatch(JSON.stringify(f.logs),/Paper Lanterns|Glass Orchard/);
 const quiet=fixture({logging:false});
 assert.equal(quiet.call('marquee.showtimes.get',{id:'lantern-matinee'}).showtime.film,'Paper Lanterns');
 assert.deepEqual(quiet.logs,[]);
});

test('reviewer renderer exposes route, price, and seat hooks as text',()=>{
 const f=fixture();
 const board=view.board(f.data.showtimes);
 assert.match(board,/data-route="board"/);
 assert.match(board,/data-showtime-id="lantern-matinee"/);
 assert.match(board,/data-price-cents="1400"/);
 assert.match(board,/\$14\.00/);
 assert.doesNotMatch(board,/<script/i);
 const hostile=view.board([{...f.data.showtimes[0],film:'A & B <C>'}]);
 assert.match(hostile,/A &amp; B &lt;C&gt;/);
 assert.doesNotMatch(hostile,/<C>/);
 const held=f.call('marquee.holds.create',{showtime_id:'glass-evening',seats:2});
 const page=view.showtime(f.data.showtimes[1],f.data.holds);
 assert.match(page,/data-route="showtime"/);
 assert.match(page,/\$36\.00/);
 assert.equal(held.amount_cents,3600);
});

test('a hold row keeps the film title separate from its status',()=>{
 const html=view.holds([{id:'hold-1',showtime_id:'glass-evening',film:'Glass Orchard',seats:2,amount_cents:3600,status:'held',created_at:'2026-12-01T18:00:00-08:00'}]);
 assert.match(html,/<strong>Glass Orchard<\/strong><span>held · 2 seats · \$36\.00<\/span>/);
 assert.doesNotMatch(html,/Orchardheld/);
 const css=fs.readFileSync(path.join(__dirname,'../gui/src/style.css'),'utf8');
 assert.match(css,/\.hold-list li > div,\nbody\[data-app="marquee"\] \.hold-summary \{\n  display: flex;\n  flex-direction: column;/);
});

test('the page links the declared stylesheet and favicon and does not inline CSS',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../gui/index.html'),'utf8');
 const app=fs.readFileSync(path.join(__dirname,'../gui/src/app.js'),'utf8');
 const gui=JSON.parse(fs.readFileSync(path.join(__dirname,'../contribution/gui.json'),'utf8'));
 const web=gui.extensions.find(e=>e.namespace==='pale.web').data;
 assert.equal(web.style,'gui/src/style.css');
 assert.equal(web.icon,'gui/favicon.svg');
 assert.match(html,/href="\/style\.css"/);
 assert.match(html,/href="\/favicon\.svg"/);
 assert.doesNotMatch(html,/<style|style=/i);
 assert.doesNotMatch(app,/CSSStyleSheet|adoptedStyleSheets|replaceSync|\.style\b|setAttribute\('style'/);
 assert.ok(fs.existsSync(path.join(__dirname,'../gui/src/style.css')));
 assert.ok(fs.existsSync(path.join(__dirname,'../gui/favicon.svg')));
});
