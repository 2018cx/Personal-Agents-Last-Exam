'use strict';
const {fail,references}=require('./domain-utils.cjs');
function validateSeed(ctx,data){
 references(ctx,data);
 if(new Set(data.showtimes.map(s=>s.id)).size!==data.showtimes.length)fail('invalid_seed','Duplicate showtime ID.');
 if(new Set(data.holds.map(h=>h.id)).size!==data.holds.length)fail('invalid_seed','Duplicate hold ID.');
 for(const show of data.showtimes){
  if(show.seats_open>show.seats_total)fail('invalid_seed','Open seats exceed the screen capacity.');
 }
 for(const hold of data.holds){
  if(!data.showtimes.some(s=>s.id===hold.showtime_id))fail('invalid_seed','Hold names a showtime that is not on this account.');
  const show=data.showtimes.find(s=>s.id===hold.showtime_id);
  if(hold.amount_cents!==hold.seats*show.price_cents)fail('invalid_seed','Hold amount does not match the showtime price.');
 }
}
module.exports={
 validateSeed,
 records:data=>data.showtimes,
 objects:data=>[...data.showtimes.map(s=>s.id),...data.holds.map(h=>h.id)],
 references:()=>[],
 assetReferences:()=>[]
};
