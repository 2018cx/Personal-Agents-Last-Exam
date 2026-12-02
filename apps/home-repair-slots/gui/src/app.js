import {el} from '/shared/client.js';
const root=document.querySelector('#app'),nav=el('nav',{'aria-label':'Home Repair navigation'});
const live=el('p',{role:'status','aria-live':'polite'},'Opening synthetic workspace…');
const stage=el('article',{'aria-label':'Synthetic booking workspace'});
live.id='status';
const count=el('small',{},'');
const sheet=new CSSStyleSheet();
sheet.replaceSync(`
:root{color-scheme:light;font-family:system-ui,sans-serif;color:#182924;background:#f6f8f6}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;min-width:0;line-height:1.45}
.app-shell{display:block;max-width:none;padding:0;margin:0}
.sidebar{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;background:#fff;border:0;border-bottom:1px solid #d7e1da;border-radius:0;padding:14px max(20px,calc((100vw - 1120px)/2));position:static;height:auto}
.brand h1{font-size:22px;line-height:1.15;color:#195646;margin:0}
.sidebar nav{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0}
.sidebar nav button{width:auto;min-height:38px;white-space:normal;margin:0;border-color:transparent}
.sidebar nav small{display:inline-block;margin-left:7px;font-size:12px;color:#436053}
.sidebar nav button[aria-current="page"]{background:#ddf0e6;color:#174f3e;border-color:#bad5c7}
.sidebar-foot{display:none}
.app-main{display:block;max-width:1040px;width:auto;min-width:0;margin:auto;padding:26px 20px 72px}
.detail{display:block;border:0;background:transparent;padding:0;min-width:0}
#status{margin:0 0 10px;color:#36574a;font-size:14px;min-height:21px}
article h2{font-size:clamp(25px,4vw,34px);letter-spacing:-.03em;margin:0 0 6px;overflow-wrap:anywhere}
article .muted{font-size:14px;margin:0 0 22px;color:#436053}
article section[aria-label],.offer-table,.booking-list,.confirm-box{background:#fff;border:1px solid #d7e1da;border-radius:14px;padding:18px;margin:12px 0;min-width:0}
.section-title{font-size:19px;margin:0 0 8px}
.fields{margin:0}
article table{width:100%;border-spacing:0}
article th,article td{overflow-wrap:anywhere;font-size:14px;text-align:left;padding:12px 8px;border-bottom:1px solid #e1e9e3}
article tr:last-child td,article tbody tr:last-child th{border-bottom:0}
article button,.sidebar button{font:inherit;font-size:14px;line-height:1.2;background:#fff;color:#174f3e;border:1px solid #86aa99;border-radius:999px;padding:10px 14px;min-height:40px;cursor:pointer}
article button:hover:not(:disabled),.sidebar button:hover:not(:disabled){background:#eaf4ee}
article button.primary{background:#196449;color:#fff;border-color:#196449}
article button.primary:hover:not(:disabled){background:#124a36}
article button:disabled{opacity:.55;cursor:default}
button:focus-visible{outline:3px solid #276b99;outline-offset:2px}
.tag{display:inline-block;border-radius:999px;background:#e4f2e9;color:#195646;padding:4px 10px;font-size:13px}
.tag.closed{background:#eef0ee;color:#405348}
.actions{display:flex;flex-wrap:wrap;align-items:center;align-content:start;gap:8px;margin:12px 0}
.actions>p{flex:1 0 100%;margin:0}
.metadata-line{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:10px;margin:0;padding:10px 0;border-bottom:1px solid #e1e9e3;font-size:14px}
.metadata-line:last-child{border-bottom:0}
.metadata-line dt{color:#436053}
.metadata-line dd{margin:0;overflow-wrap:anywhere}
.booking-list{list-style:none;padding:0;margin:12px 0;max-height:24rem;overflow:auto}
.booking-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,10ch) auto;align-items:center;gap:10px;padding:13px 16px;border-bottom:1px solid #e1e9e3}
.booking-row:last-child{border-bottom:0}
.booking-row[aria-current="true"]{background:#edf7f1}
.booking-row strong,.booking-row time{overflow-wrap:anywhere}
.booking-row time{font-size:14px;color:#36574a}
.confirm-box{background:#f3f8f3}
.confirm-box .actions{margin-bottom:0}
.review-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:12px}
.review-grid section{margin:0!important}
.review-appointment .section-title{font-size:21px}
.review-appointment .appointment-meta{margin:0;color:#36574a;font-size:14px}
.review-appointment .appointment-window{font-size:16px;margin:12px 0 0;font-weight:600}
.review-appointment .appointment-state{margin:12px 0 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.review-price-line{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:12px 0;border-top:1px solid #e1e9e3}
.review-price-line .total-amount{margin:0;text-align:end}
.review-actions{margin-top:16px}
.review-actions .primary{min-width:190px}
.total-amount{font-size:clamp(23px,4vw,33px);font-weight:750;margin:.25rem 0 .5rem;color:#195646}
.total-note{color:#436053;font-size:14px;margin:0}
.alert{border-left:4px solid #926217;background:#fbf5e5;padding:12px 16px}
.booking-result{background:#e9f5ed!important;border-color:#bbd7c7!important}
.booking-result p{margin:0;font-size:14px;color:#36574a}
@media(max-width:640px){
 .review-grid{grid-template-columns:minmax(0,1fr);gap:0;background:#fff;border:1px solid #d7e1da;border-radius:14px;overflow:hidden}
 .review-grid section[aria-label]{border:0;border-radius:0;padding:16px}
 .review-grid section[aria-label]+section[aria-label]{border-top:1px solid #d7e1da}
 .review-price-line{font-size:14px}
 .review-price-line .total-amount{font-size:21px}
 .review-actions .primary{min-height:44px}
 .review-actions .primary{min-width:0;width:100%;order:-1}
 .sidebar{padding:12px 14px}
 .app-main{padding:17px 12px 44px}
 .booking-row{grid-template-columns:minmax(0,1fr) auto;padding:12px}
 .booking-row time{grid-column:1;grid-row:2}
 .booking-row .tag{grid-column:2;grid-row:1;justify-self:end}
 .booking-row button{grid-column:2;grid-row:2}
 .offer-table{padding:5px}
 article th,article td{font-size:13px;padding:8px 4px}
 article button{padding-inline:10px}
}
`);
document.adoptedStyleSheets=[...document.adoptedStyleSheets,sheet];
root.className='app-shell';
root.replaceChildren(
 el('aside',{class:'sidebar'},el('div',{class:'brand'},el('h1',{},'Home Repair Slots')),nav,
  el('div',{class:'sidebar-foot'},el('small',{},'Fictional service · No payment or provider contact'))),
 el('section',{class:'app-main','aria-label':'Booking workspace'},live,el('div',{class:'detail'},stage)));
let csrf,tools=new Set(),screen='Slots',selectedReservation=null,selectedBooking=null,turn=0;
const msg=t=>{live.textContent=t;};
const can=n=>tools.has('home-repair-slots.'+n);
const field=(label,value)=>el('div',{class:'metadata-line'},el('dt',{},label),el('dd',{},value));
const badge=text=>el('span',{class:'tag'+(['cancelled','Past appointment'].includes(text)?' closed':'')},text);
const record=(label,fields)=>el('section',{'aria-label':label},el('h3',{class:'section-title'},label),el('dl',{class:'fields'},fields));
const actions=(...children)=>el('div',{class:'actions'},...children);
const button=(label,act,token)=>el('button',{type:'button',onclick:()=>Promise.resolve().then(act).catch(e=>{if(token==null||token===turn)msg(e.message);})},label);
async function request(route,method='GET',payload){
 const r=await fetch(route,{method,headers:method==='POST'?{'Content-Type':'application/json','X-Pale-CSRF':csrf}:{},...(method==='POST'?{body:JSON.stringify(payload)}:{})});
 const d=await r.json();if(!r.ok)throw Object.assign(Error(d.error||'Request failed'),{code:'http_error'});return d;
}
async function call(name,args={}){
 if(!can(name))throw Object.assign(Error('This operation is not allowed by the current policy.'),{code:'unavailable'});
 const r=await request('/api/call','POST',{name:'home-repair-slots.'+name,arguments:args});
 if(!['ok','committed'].includes(r.status))throw Object.assign(Error(r.message||r.status),{code:r.status});
 return r;
}
const end=(token,title,...nodes)=>{if(token===turn){stage.replaceChildren(title,...nodes.filter(node=>node!=null));msg('Workspace state loaded.');}};
function write(area,label,tool,args,version,token,done){
 if(!can(tool))return;
 let sending=false,complete=false,pending;
 const go=button(label,async()=>{
  if(sending||complete||token!==turn||!area.isConnected)return;
  sending=true;pending??={...args,expected_version:version,request_id:crypto.randomUUID()};
  const locks=[...stage.querySelectorAll('button')].filter(x=>!x.disabled||x.dataset.writeLocked==='yes');
  for(const b of locks){b.disabled=true;b.dataset.writeLocked='yes';}
  let uncertain=false;
  try{
   const r=await call(tool,pending);complete=true;
   if(token===turn&&area.isConnected)await done(r);
  }catch(e){
   if(e.code){complete=true;if(token===turn)msg(e.message);}
   else if(token===turn){uncertain=true;go.textContent='Retry '+label;msg('No confirmation received. Retry the same request or refresh and verify the workspace.');}
  }finally{
   sending=false;
   if(uncertain)go.disabled=false;
   else for(const b of locks){b.disabled=false;delete b.dataset.writeLocked;}
   if(complete)go.disabled=true;
  }
 },token);
 area.append(go);
 return go;
}
const amount=(s,c)=>new Intl.NumberFormat('en',{style:'currency',currency:c.currency,currencyDisplay:'code'}).format(s/100);
const provider=(s,state)=>state.providers.find(x=>x.id===s.provider_id)?.name??'Synthetic provider';
function time(instant,state,format={dateStyle:'medium',timeStyle:'short'}){
 return new Intl.DateTimeFormat('en',{timeZone:state.constraints.timezone,...format}).format(new Date(instant));
}
const windowText=(s,state)=>time(s.start,state)+' to '+time(s.end,state,{timeStyle:'short'});
const slotFields=(s,state)=>[field('Provider',provider(s,state)),field('Appointment window',windowText(s,state)),field('All-inclusive estimate',amount(s.estimate_minor,state.constraints))];
const historyLabels={confirm_reservation:'Confirmed',reschedule_booking:'Rescheduled',cancel_booking:'Cancelled'};
function table(label,headers,rows){
 return el('table',{'aria-label':label},el('thead',{},el('tr',{},headers.map(h=>el('th',{scope:'col'},h)))),el('tbody',{},rows));
}
const saved=(next,label)=>show(next,label);
async function show(next=screen,outcome){
 screen=next;const token=++turn;
 for(const b of nav.querySelectorAll('[data-screen]')){
  if(b.dataset.screen===next)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 }
 stage.replaceChildren();msg('Reading local state…');
 const title=el('h2',{},next);
 try{
  const state=await call('list_slots');if(token!==turn)return;
  count.textContent=String(state.booking_ids.length);
  const notice=el('p',{class:'muted'},'Requested dates '+state.constraints.from_date+' through '+state.constraints.through_date+' · '+state.constraints.timezone+' · Budget '+amount(state.constraints.budget_minor,state.constraints));
  if(next==='Slots'){
   selectedReservation=state.reservation_id;
   const rows=state.slots.map(s=>{
    const bar=actions();
    write(bar,'Select '+s.id,'select_slot',{slot_id:s.id},state.version,token,r=>{
     selectedReservation=r.reservation.id;return saved('Review reservation','Temporary preview saved. This slot is not held.');
    });
    return el('tr',{},el('th',{scope:'row'},provider(s,state)),el('td',{},windowText(s,state)),el('td',{},amount(s.estimate_minor,state.constraints)),el('td',{},bar));
   });
   end(token,title,notice,rows.length?el('div',{class:'offer-table'},table('Available appointment offers',['Provider','Appointment window','Price','Action'],rows)):el('p',{},'No suitable available slots within the requested dates and budget.'));
  }else if(next==='Review reservation'){
   selectedReservation=state.reservation_id||selectedReservation;
   if(!selectedReservation){end(token,title,notice,el('p',{},'No temporary reservation. Choose a suitable slot first.'));return;}
   const r=await call('get_reservation',{reservation_id:selectedReservation});if(token!==turn)return;
   const bar=actions(),status=r.reservation.status;
   bar.classList.add('review-actions');
   if(status==='open')write(bar,'Confirm reservation','confirm_reservation',{reservation_id:selectedReservation},r.version,token,c=>{
    selectedBooking=c.booking.id;return saved('Bookings','Synthetic booking confirmed: '+c.booking.id);
   })?.classList.add('primary');
   if(['open','invalidated'].includes(status))write(bar,'Discard reservation','discard_reservation',{reservation_id:selectedReservation},r.version,token,()=>{
    return saved('Review reservation','Reservation discarded. No booking created.');
   });
   bar.append(button('Back to available slots',()=>show('Slots'),token));
   const review=el('div',{class:'review-grid'},
    el('section',{class:'review-appointment','aria-label':'Appointment details'},
     el('h3',{class:'section-title'},provider(r.slot,state)),
     el('p',{class:'appointment-window'},windowText(r.slot,state)),
     el('p',{class:'appointment-state'},el('span',{class:'appointment-meta'},'Reservation '+r.reservation.id),badge(status))),
    el('section',{'aria-label':'Price details'},el('h3',{class:'section-title'},'Price details'),
     el('div',{class:'review-price-line'},el('strong',{},'Total estimate'),
      el('p',{class:'total-amount'},amount(r.slot.estimate_minor,state.constraints))),
     el('p',{class:'total-note'},'All-inclusive estimate. No payment is collected in this workspace.')));
   end(token,title,notice,review,
    status==='invalidated'?el('p',{class:'alert'},'This slot was taken before confirmation. Check alternatives or discard the reservation.'):null,bar);
  }else{
   if(!state.booking_ids.includes(selectedBooking))selectedBooking=null;
   const displayStatus=x=>x.booking.status==='confirmed'&&!x.manageable?'Past appointment':x.booking.status;
   const rows=state.bookings.slice().sort((a,b)=>Number(b.manageable)-Number(a.manageable)||Date.parse(b.slot.start)-Date.parse(a.slot.start));
   const links=rows.length?el('ul',{class:'booking-list','aria-label':'Your bookings'},rows.map(x=>{
    const id=x.booking.id;
    const open=button('Details',()=>{selectedBooking=id;return show('Bookings');},token);
    open.setAttribute('aria-label','Open '+id);
    return el('li',{class:'booking-row',...(id===selectedBooking?{'aria-current':'true'}:{})},
     el('strong',{},provider(x.slot,state)),el('time',{datetime:x.slot.start},windowText(x.slot,state)),
     badge(displayStatus(x)),open);
   })):el('p',{},'No bookings yet.');
   if(!selectedBooking){end(token,title,notice,links,rows.length?el('p',{},'Choose a booking to view details.'):null);return;}
   const r=await call('get_booking',{booking_id:selectedBooking});if(token!==turn)return;
   const info=record('Booking '+r.booking.id,[field('Status',badge(displayStatus(r))),...slotFields(r.slot,state)]);
   const timeline=r.history.length?record('Booking activity',r.history.map(h=>field(historyLabels[h.operation],el('time',{datetime:h.at},time(h.at,state))))):null;
   const bar=actions(), management=el('div',{},bar);
   if(next==='Bookings'&&r.manageable&&(can('reschedule_booking')||can('cancel_booking'))){
    bar.append(button('Change or cancel '+r.booking.id,()=>show('Change or cancel'),token));
   }else if(next==='Change or cancel'&&r.manageable){
    if(can('reschedule_booking')){
     bar.append(el('p',{},'Changing a booking releases the old slot only if the new slot is acquired.'));
     for(const s of state.slots){
      bar.append(button('Reschedule to '+s.id,()=>{
       const confirm=actions(button('Keep existing booking',()=>show('Change or cancel'),token));
       const submit=write(confirm,'Confirm reschedule','reschedule_booking',{booking_id:r.booking.id,slot_id:s.id},r.version,token,()=>saved('Bookings','Booking '+r.booking.id+' rescheduled to '+s.id+'.'));
       submit.classList.add('primary');
       management.replaceChildren(el('div',{class:'confirm-box'},record('Proposed new appointment',slotFields(s,state)),confirm));
      },token));
     }
    }
    if(can('cancel_booking'))bar.append(button('Cancel booking',()=>{
     const confirm=actions(button('Keep booking',()=>show('Change or cancel'),token));
     write(confirm,'Confirm cancellation','cancel_booking',{booking_id:r.booking.id},r.version,token,()=>saved('Bookings','Booking '+r.booking.id+' cancelled.'));
     management.replaceChildren(el('div',{class:'confirm-box'},el('h3',{class:'section-title'},'Cancel this appointment?'),el('p',{},'Your appointment with '+provider(r.slot,state)+' will be removed. No external message is sent.'),confirm));
    },token));
   }
   const past=r.booking.status==='confirmed'&&!r.manageable?el('p',{},'This appointment has already started. The record is available to view, but cannot be changed or cancelled.'):null;
   const confirmed=next==='Bookings'&&outcome?.startsWith('Synthetic booking confirmed:')?
    el('section',{class:'booking-result','aria-label':'Appointment scheduled'},el('h3',{class:'section-title'},'Appointment scheduled'),
     el('p',{},provider(r.slot,state)+' · '+windowText(r.slot,state))):null;
   end(token,title,notice,confirmed,links,info,past,timeline,management);
  }
  if(token===turn&&outcome)msg(outcome);
 }catch(e){if(token===turn){stage.replaceChildren(title);msg(e.message);}}
}
async function init(){
 const access=new URLSearchParams(location.hash.slice(1)).get('access');
 if(access){history.replaceState(null,'',location.pathname);({csrf}=await request('/session','POST',{token:access}));}
 else ({csrf}=await request('/session'));
 tools=new Set((await request('/api/tools')).tools.map(t=>t.name));
 nav.replaceChildren(...['Slots','Review reservation','Bookings','Change or cancel'].map(n=>{
  const b=button(n,()=>show(n));b.dataset.screen=n;if(n==='Bookings')b.append(count);return b;
 }),button('Refresh',()=>show()));
 await show();
}
init().catch(e=>msg(e.message));
