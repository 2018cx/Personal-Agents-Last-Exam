'use strict';
const {fail,references,quote}=require('./domain-utils.cjs');
function validateSeed(ctx,data){
 references(ctx,data);
 if(new Set(data.movies.map(m=>m.id)).size!==data.movies.length)fail('invalid_seed','Duplicate movie ID.');
 if(new Set(data.showtimes.map(s=>s.id)).size!==data.showtimes.length)fail('invalid_seed','Duplicate showtime ID.');
 if(new Set(data.holds.map(h=>h.id)).size!==data.holds.length)fail('invalid_seed','Duplicate hold ID.');
 for(const show of data.showtimes){
  if(!data.movies.some(m=>m.id===show.movie_id))fail('invalid_seed','Showtime names a movie that is not on this account.');
  if(show.seats_open>show.seats_total)fail('invalid_seed','Open seats exceed the screen capacity.');
 }
 for(const hold of data.holds){
  const show=data.showtimes.find(s=>s.id===hold.showtime_id);
  if(!show)fail('invalid_seed','Hold names a showtime that is not on this account.');
  if(hold.amount_cents!==quote(show.price_cents, hold.seats).amount_cents)fail('invalid_seed','Hold amount does not match the showtime quote.');
 }
}
module.exports={
 validateSeed,
 records:data=>data.movies,
 objects:data=>[...data.movies.map(m=>m.id),...data.showtimes.map(s=>s.id),...data.holds.map(h=>h.id)],
 references:()=>[],
 assetReferences:()=>[]
};
