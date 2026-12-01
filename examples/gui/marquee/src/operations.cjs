'use strict';
const {log}=require('./diagnostics.cjs');
const {fail}=require('./domain-utils.cjs');
function showtime(data,id){return data.showtimes.find(s=>s.id===id);}
function handleTool(ctx,data,name,args){
 log(ctx,name+'.started',args.id?{object_id:args.id}:args.showtime_id?{object_id:args.showtime_id}:{});
 if(name==='marquee.showtimes.list'){
  const query=String(args.query||'').toLowerCase();
  const showtimes=data.showtimes.filter(s=>(!args.format||s.format===args.format)&&(!query||[s.film,s.theatre,s.screen].join(' ').toLowerCase().includes(query)));
  log(ctx,'marquee.showtimes.list.matched',{match_count:showtimes.length});
  return {data,result:{showtimes}};
 }
 if(name==='marquee.showtimes.get'){
  const item=showtime(data,args.id);
  if(!item)fail('not_found','Showtime not found.');
  log(ctx,'marquee.showtimes.get.found',{object_id:item.id});
  return {data,result:{showtime:item}};
 }
 if(name==='marquee.holds.list'){
  log(ctx,'marquee.holds.list.matched',{match_count:data.holds.length});
  return {data,result:{holds:data.holds}};
 }
 if(name==='marquee.holds.create'){
  const item=showtime(data,args.showtime_id);
  if(!item)fail('not_found','Showtime not found.');
  if(!Number.isInteger(args.seats)||args.seats<1||args.seats>6)fail('invalid_arguments','Choose between 1 and 6 seats.');
  if(Date.parse(item.starts_at)<=Date.parse(ctx.virtual_now))fail('invalid_state','This showing has already started.');
  if(args.seats>item.seats_open)fail('invalid_arguments','Not enough seats are open.');
  let n=1;while(data.holds.some(h=>h.id==='hold-'+n))n++;
  const hold={id:'hold-'+n,showtime_id:item.id,seats:args.seats,amount_cents:args.seats*item.price_cents,status:'held',created_at:ctx.virtual_now};
  item.seats_open-=args.seats;
  data.holds.push(hold);
  log(ctx,'marquee.holds.create.prepared',{object_id:hold.id,showtime_id:item.id,seats:hold.seats});
  return {data,result:{id:hold.id,hold,amount_cents:hold.amount_cents}};
 }
 if(name==='marquee.holds.release'){
  const hold=data.holds.find(h=>h.id===args.id);
  if(!hold)fail('not_found','Hold not found.');
  if(hold.status!=='held')fail('invalid_state','Only an active hold can be released.');
  const item=showtime(data,hold.showtime_id);
  if(!item)fail('invalid_seed','Hold names a showtime that is not on this account.');
  hold.status='released';
  item.seats_open+=hold.seats;
  log(ctx,'marquee.holds.release.prepared',{object_id:hold.id,showtime_id:item.id,seats:hold.seats});
  return {data,result:{id:hold.id,hold}};
 }
 fail('not_found','Unknown Marquee operation.');
}
module.exports={handleTool};
