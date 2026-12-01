'use strict';
// Build reproducible synthetic evaluation history by replaying the actual lending rules.
// No external data, clock, randomness or dependency.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {handleTool,applyEvent,reconcile,validateSeed}=require('../plugin.cjs');
const app='community-lending-library';
const d0=require('../fixtures/minimal.json'), b=require('../fixtures/binding.json');
const argv=process.argv.slice(2);
const untilArg=argv.includes('--until')?argv[argv.indexOf('--until')+1]:null;
const paired=argv.includes('--profile'), bindingOnly=argv.includes('--binding');
const until=untilArg==null?null:Date.parse(/^\d{4}-\d\d-\d\d$/.test(untilArg)?untilArg+'T00:00:00+08:00':untilArg);
if(argv.includes('--until')&&(!Number.isFinite(until)||!/^(\d{4}-\d\d-\d\d)(T[0-9:.]+(?:Z|[+-]\d\d:\d\d))?$/.test(untilArg)||until<Date.parse('2025-01-01T00:00:00+08:00')||until>=Date.parse('2027-01-01T00:00:00+08:00')))throw Error('--until requires a clock inside 2025–2026 library time; provide YYYY-MM-DD or an ISO timestamp with offset.');
const catalog=require('./catalog.cjs');
const data=structuredClone(d0);
data.items=catalog.items;data.copies=catalog.copies(d0.copies);
data.members=catalog.people.map((name,i)=>({id:'M'+(i+1),name}));
for(const key of ['holds','loans','queue','attempts','queue_history'])data[key]=[];
for(const key of ['next_hold','next_loan','next_attempt','next_sequence'])data[key]=1;
data.seed_at=data.materialized_at='2025-01-01T00:00:00+08:00';
let state=data, eventNumber=0;
const as=(m,at,role='agent')=>({role,virtual_now:at,binding:{...b,accounts:b.accounts.map(r=>({...r,owner_person_id:m}))}});
function act(m,at,n,args){
 state.member_id=m;
 const {data,result}=handleTool(as(m,at),state,app+'.'+n,args);
 state=data;return result;
}
function event(at,n,payload){
 state=applyEvent(as(state.member_id,at,'infra'),state,{operation:app+'.'+n,payload,event_id:'desk-'+require('node:crypto').createHash('sha256').update(at+'/'+(++eventNumber)).digest('hex').slice(0,12)});
}
function resolve(m,at,action,attempt,outcome){
 event(at,'desk_outcome',{operation:action,member_id:m,copy_id:attempt.copy_id,attempt:attempt.attempt,outcome});
}
// All appointment windows are in Shanghai local time; the library closes on Mondays.
const DAY=86400000,HOUR=3600000,MINUTE=60000, SHIFT=8*HOUR;
const END=Date.parse('2026-12-31T15:51:00+08:00'), MID=Date.parse('2026-12-17T00:00:00+08:00');
const members=data.members.map(m=>m.id), circulation=data.copies.filter(c=>!c.maintenance);
const single=circulation.filter(c=>circulation.filter(k=>k.item_id===c.item_id).length===1);
let rng=0x6b6ce71;
function random(max){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return Math.floor(rng*max/2**32);}
const pick=a=>a[random(a.length)], iso=t=>new Date(t).toISOString();
const localDay=t=>Math.floor((t+SHIFT)/DAY)*DAY-SHIFT;
const time=(month,day,h,m,sec=0)=>Date.UTC(2025,month,day,h-8,m,sec);
const weekday=t=>new Date(t+SHIFT).getUTCDay();
const opening=t=>weekday(t)===1?null:[localDay(t)+10*HOUR,localDay(t)+(weekday(t)===0||weekday(t)===6?17:19)*HOUR];
function session(t,days=0){
 let d=localDay(t)+days*DAY;
 while(!opening(d))d+=DAY;
 const [start,end]=opening(d);
 return start+(10+random(Math.floor((end-start)/MINUTE)-90))*MINUTE+random(60)*1000;
}
function shortly(t,n,spread){
 const z=t+(n+random(spread))*MINUTE+random(60)*1000;
 return z<opening(t)?.[1]?z:session(t,1);
}
const pending=[];
function plan(t,fn){if(t<=END)pending.push({t,fn});}
function send(m,t,n,args){return act(m,iso(t),n,args);}
const status=c=>state.loans.some(l=>l.copy_id===c.id&&!l.returned_at)?'on_loan':state.holds.some(h=>h.copy_id===c.id&&h.status==='open')?'held':'available';
const active=m=>state.holds.filter(x=>x.member_id===m&&x.status==='open').length+state.loans.filter(x=>x.member_id===m&&!x.returned_at).length;
const overdue=(m,t)=>state.loans.some(x=>x.member_id===m&&!x.returned_at&&Date.parse(x.due_at)<=t);
const ownsItem=(m,c)=>state.holds.some(h=>h.member_id===m&&h.status==='open'&&state.copies.find(k=>k.id===h.copy_id).item_id===c.item_id)||state.loans.some(l=>l.member_id===m&&!l.returned_at&&state.copies.find(k=>k.id===l.copy_id).item_id===c.item_id);
const stillOpen=h=>state.holds.some(x=>x.id===h.id&&x.status==='open');
function returns(m,t,l,opts={}){
 const a=send(m,t,'request_return',{loan_id:l.id}).attempt;
 const r=shortly(t,9,35);
 plan(r,()=>{
  if(opts.returnCancel){
   send(m,r,'cancel_request',{attempt_id:a.id});
   const next=session(r,1);plan(next,()=>returns(m,next,l));
   return;
  }
  resolve(m,iso(r),'return',a,opts.returnReject?'rejected':'accepted');
  if(opts.returnReject){const next=session(r,1+random(2));plan(next,()=>returns(m,next,l));}
  else if(opts.waiter){
   const promoted=state.holds.find(x=>x.copy_id===l.copy_id&&x.member_id===opts.waiter&&x.status==='open');
   if(!promoted)return;
   const next=shortly(r,24,63);
   if(opts.promotion==='checkout')plan(next,()=>checkout(opts.waiter,next,promoted,{fast:true}));
   else if(opts.promotion==='cancel')plan(next,()=>{if(stillOpen(promoted))send(opts.waiter,next,'cancel_hold',{hold_id:promoted.id});});
  }
 });
}
function checkout(m,t,h,opts={}){
 reconcile(state,t);
 if(!stillOpen(h)||overdue(m,t))return;
 const first=send(m,t,'request_checkout',{hold_id:h.id}).attempt, finish=shortly(t,8,38);
 if(finish>=Date.parse(h.expires_at))return;
 plan(finish,()=>{
   reconcile(state,finish);
   if(!stillOpen(h)||overdue(m,finish))return;
   if(opts.cancelRequest){send(m,finish,'cancel_request',{attempt_id:first.id});return;}
   resolve(m,iso(finish),'checkout',first,opts.reject?'rejected':'accepted');
   if(opts.reject){
    if(opts.retry){const retry=shortly(finish,36,92);plan(retry,()=>checkout(m,retry,h,{...opts,reject:false}));}
    return;
   }
   const l=state.loans.at(-1);assert.equal(l.member_id,m);assert.equal(l.copy_id,h.copy_id);
   if(opts.keep)return;
   const doRenew=opts.renew&&!opts.waiter, due=doRenew?10:7;
   if(doRenew){const renewal=session(finish,1+random(3));plan(renewal,()=>{if(send(m,renewal,'preview_renewal',{loan_id:l.id}).eligible)send(m,renewal,'confirm_renewal',{loan_id:l.id});});}
   const waitDays=opts.fast?1:opts.late?due+1+random(3):doRenew?5+random(4):2+random(5);
   const returned=session(finish,waitDays);
   plan(returned,()=>returns(m,returned,l,opts));
 });
}
function slot(start,opts={}){
 plan(start,()=>{
  reconcile(state,start);
  const pool=members.filter(m=>active(m)<2&&!overdue(m,start)&&(start<MID||!['M1','M2'].includes(m)));
  const m=opts.member||(pool.includes('M1')&&random(5)===0?'M1':pick(pool));
  if(!m||active(m)>=2||overdue(m,start))return;
  const choices=(opts.waiter?single:circulation).filter(c=>status(c)==='available'&&!ownsItem(m,c)&&(start<MID||!['C1','C7','C8'].includes(c.id)));
  const c=opts.copy||pick(choices);
  if(!c||status(c)!=='available'||ownsItem(m,c))return;
  const h=send(m,start,'confirm_hold',{item_id:c.item_id,copy_id:c.id}).hold;
  if(opts.expire||opts.open)return;
  if(opts.cancel){const at=shortly(start,22,95);plan(at,()=>{if(stillOpen(h))send(m,at,'cancel_hold',{hold_id:h.id});});return;}
  let waiter;
  if(opts.waiter){
   waiter=opts.waiterMember||pick(members.filter(k=>k!==m&&!ownsItem(k,c)&&!state.queue.some(q=>q.member_id===k&&q.item_id===c.item_id)));
   const join=shortly(start,30,65);
   if(waiter)plan(join,()=>{
    reconcile(state,join);
    if(!circulation.some(k=>k.item_id===c.item_id&&status(k)==='available')&&!ownsItem(waiter,c)&&!state.queue.some(q=>q.member_id===waiter&&q.item_id===c.item_id)){
     send(waiter,join,'join_queue',{item_id:c.item_id});
     if(opts.leave){const leave=session(join,2);plan(leave,()=>{reconcile(state,leave);if(state.queue.some(q=>q.member_id===waiter&&q.item_id===c.item_id))send(waiter,leave,'leave_queue',{item_id:c.item_id});});}
    }
   });
  }
  let at=shortly(start,15,175);
  if(opts.nextDay){
   const next=localDay(start)+DAY, window=opening(next);
   if(window&&window[0]<start+DAY-2*HOUR)at=window[0]+(5+random(Math.max(1,Math.floor((start+DAY-55*MINUTE-window[0])/MINUTE)-5)))*MINUTE+random(60)*1000;
  }
  plan(at,()=>checkout(m,at,h,{...opts,waiter}));
 });
}
slot(time(0,1,10,23,27),{copy:circulation[4],member:'M2',late:true});
const weather=[4,2,5,9,6,4,11,7,5,9,6,13,5,3,8,7,10,9,5,13,7,4,10,15];
// Seasonal footfall with weekend/outreach clusters and ordinary off-peak appointments.
for(let month=0;month<24;month++){
 const unique=new Set();
 for(let n=0;n<weather[month];n++){
  const day=1+random(month===23?23:27), base=time(month,day,12,0);
  if(!opening(base))continue;
  const start=session(base), key=Math.floor(start/MINUTE);
  if(unique.has(key))continue;unique.add(key);
  const roll=random(20), monthEnds=month===23&&day>=20;
  slot(start,{
   late:!monthEnds&&random(5)===0,waiter:!monthEnds&&random(3)===0,leave:random(4)===0,
   promotion:pick(['checkout','cancel','expire']),renew:!monthEnds&&random(3)===0,
   cancel:roll===0,expire:roll===1,reject:roll===2||roll===3,retry:random(2)===0,
   fast:monthEnds,cancelRequest:roll===4,returnCancel:!monthEnds&&roll===5,returnReject:!monthEnds&&roll===6,nextDay:random(3)===0
  });
 }
}
// Regular member and desk training fixtures ensure mid-period tasks have visible custody and waitlists.
for(const [month,day,member,copy] of [[8,8,'M1','C15'],[17,13,'M5',null],[22,18,'M1','C20']]){
 const at=time(month,day,15,37,42);
 if(opening(at))slot(at,{copy:circulation.find(c=>c.id===copy),member,waiter:true,waiterMember:month===17?'M1':undefined,nextDay:true});
}
slot(time(23,30,14,36,19),{copy:circulation.find(c=>c.id==='C7'),member:'M1',keep:true});
slot(END,{copy:circulation.find(c=>c.id==='C8'),member:'M2',open:true});
while(pending.length){
 pending.sort((a,b)=>a.t-b.t);
 const {t,fn}=pending.shift();if(until!==null&&t>until)break;assert.ok(t>=Date.parse(state.materialized_at));
 fn();
}
if(until!==null)reconcile(state,until);
state.member_id='M1';
validateSeed(as('M1',state.materialized_at),state);
const binding={...b,people:state.members.map(({id,name})=>({person_id:id,name})),objects:{...b.objects,[app]:[...state.items,...state.copies,...state.holds,...state.loans,...state.attempts].map(x=>x.id)}};
const out=JSON.stringify(state,null,2)+'\n';
if(bindingOnly)process.stdout.write(JSON.stringify(binding,null,2)+'\n');
else if(paired)process.stdout.write(JSON.stringify({data:state,binding,virtual_now:state.materialized_at},null,2)+'\n');
else if(until!==null)process.stdout.write(out);
else if(process.argv.includes('--check'))assert.equal(out,fs.readFileSync(path.join(__dirname,'evaluation-v1.json'),'utf8'));
else fs.writeFileSync(path.join(__dirname,'evaluation-v1.json'),out);
