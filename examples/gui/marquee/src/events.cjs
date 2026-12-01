'use strict';
const {log}=require('./diagnostics.cjs');
const {fail}=require('./domain-utils.cjs');
function applyEvent(ctx,data,event){
 log(ctx,'marquee.event.started',{event_id:event.event_id,operation:event.operation});
 if(event.operation!=='marquee.showing.adjust')fail('invalid_event','Unknown Marquee event.');
 const item=data.showtimes.find(s=>s.id===event.payload.id);
 if(!item)fail('not_found','Showtime not found.');
 const next=event.payload.seats_open;
 if(!Number.isInteger(next)||next<0||next>item.seats_total)fail('invalid_arguments','Open seats are outside the screen capacity.');
 item.seats_open=next;
 log(ctx,'marquee.showing.adjust.prepared',{object_id:item.id,seats_open:next});
 return data;
}
module.exports={applyEvent};
