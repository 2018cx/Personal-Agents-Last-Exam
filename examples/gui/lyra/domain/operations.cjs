'use strict';
const {log}=require('./diagnostics.cjs');
const {fail,quote}=require('./domain-utils.cjs');
const movie=(data,id)=>data.movies.find(m=>m.id===id);
const showtime=(data,id)=>data.showtimes.find(s=>s.id===id);
function handleTool(ctx,data,name,args){
 log(ctx,name+'.started',args.id?{object_id:args.id}:args.showtime_id?{object_id:args.showtime_id}:{});
 if(name==='lyra.movies.list'){
  const query=String(args.query||'').toLowerCase();
  const movies=data.movies.filter(m=>!query||m.title.toLowerCase().includes(query));
  log(ctx,'lyra.movies.list.matched',{match_count:movies.length});
  return {data,result:{movies}};
 }
 if(name==='lyra.movies.get'){
  const item=movie(data,args.id);
  if(!item)fail('not_found','Movie not found.');
  return {data,result:{movie:item}};
 }
 if(name==='lyra.showtimes.list'){
  const rows=data.showtimes.filter(s=>(!args.movie_id||s.movie_id===args.movie_id)&&(!args.format||s.format===args.format));
  log(ctx,'lyra.showtimes.list.matched',{match_count:rows.length});
  return {data,result:{showtimes:rows}};
 }
 if(name==='lyra.showtimes.get'){
  const item=showtime(data,args.id);
  if(!item)fail('not_found','Showtime not found.');
  return {data,result:{showtime:item}};
 }
 if(name==='lyra.checkout.quote'){
  const item=showtime(data,args.showtime_id);
  if(!item)fail('not_found','Showtime not found.');
  if(!Number.isInteger(args.seats)||args.seats<1||args.seats>8)fail('invalid_arguments','Choose between 1 and 8 seats.');
  return {data,result:{showtime_id:item.id,...quote(item.price_cents,args.seats)}};
 }
 if(name==='lyra.holds.create'){
  const item=showtime(data,args.showtime_id);
  if(!item)fail('not_found','Showtime not found.');
  if(!Number.isInteger(args.seats)||args.seats<1||args.seats>8)fail('invalid_arguments','Choose between 1 and 8 seats.');
  if(Date.parse(item.starts_at)<=Date.parse(ctx.virtual_now))fail('invalid_state','This showing has already started.');
  if(args.seats>item.seats_open)fail('invalid_arguments','Not enough seats are open.');
  let n=1;while(data.holds.some(h=>h.id==='hold-'+n))n++;
  const priced=quote(item.price_cents,args.seats);
  const hold={id:'hold-'+n,showtime_id:item.id,seats:args.seats,amount_cents:priced.amount_cents,status:'held',created_at:ctx.virtual_now};
  item.seats_open-=args.seats;
  data.holds.push(hold);
  log(ctx,'lyra.holds.create.prepared',{object_id:hold.id,showtime_id:item.id,seats:hold.seats});
  return {data,result:{id:hold.id,hold,amount_cents:hold.amount_cents}};
 }
 if(name==='lyra.checkout.confirm'){
  const hold=data.holds.find(h=>h.id===args.id);
  if(!hold)fail('not_found','Hold not found.');
  if(hold.status!=='held')fail('invalid_state','Only an active hold can be purchased.');
  hold.status='purchased';
  log(ctx,'lyra.checkout.confirm.prepared',{object_id:hold.id});
  return {data,result:{id:hold.id,hold}};
 }
 fail('not_found','Unknown Lyra operation.');
}
module.exports={handleTool};
