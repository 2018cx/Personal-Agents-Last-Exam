'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {fixture}=require('./harness.cjs');
test('listing movies does not change the catalogue',()=>{
 const f=fixture(),before=f.data;
 assert.equal(f.call('lyra.movies.list',{}).movies.length,2);
 assert.equal(f.call('lyra.showtimes.list',{movie_id:'hexed'}).showtimes.length,1);
 assert.deepEqual(f.data,before);
});
test('a standard seat quote matches the website price rule',()=>{
 const f=fixture();
 const quote=f.call('lyra.checkout.quote',{showtime_id:'hexed-matinee',seats:1});
 assert.equal(quote.ticket_cents,1599);
 assert.equal(quote.fee_cents,189);
 assert.equal(quote.tax_cents,170);
 assert.equal(quote.amount_cents,1958);
 const held=f.call('lyra.holds.create',{showtime_id:'hexed-matinee',seats:1});
 assert.equal(held.amount_cents,1958);
 assert.equal(f.call('lyra.showtimes.get',{id:'hexed-matinee'}).showtime.seats_open,39);
 f.call('lyra.checkout.confirm',{id:held.id});
 assert.equal(f.data.holds[0].status,'purchased');
});
test('an inventory event changes open seats',()=>{
 const f=fixture();
 f.event(require('../examples/scenario.json'));
 assert.equal(f.data.showtimes.find(s=>s.id==='hexed-matinee').seats_open,36);
});
