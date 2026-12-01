import {el} from '/shared/client.js';
// Business page for the Marquee example. The host serves this file and forwards Agent tools only.

const money=cents=>{const abs=Math.abs(cents);return (cents<0?'-':'')+'$'+Math.floor(abs/100)+'.'+String(abs%100).padStart(2,'0');};
const when=iso=>new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(iso));

let csrf='',tools=[],showtimes=[],holds=[],version=null,busy=false;
const root=document.querySelector('#app');
const status=el('p',{id:'status',role:'status','aria-live':'polite'},'Connecting…');

function route(){
 const hash=location.hash||'#/board';
 const show=hash.match(/^#\/showtime\/([A-Za-z0-9][A-Za-z0-9_-]*)$/);
 if(show)return {id:'showtime',showtimeId:show[1]};
 if(hash.startsWith('#/holds'))return {id:'holds'};
 return {id:'board'};
}
function allowed(name){return tools.some(t=>t.name===name);}
function showtimeById(id){return showtimes.find(s=>s.id===id);}

async function request(url,method='GET',value){
 const r=await fetch(url,{method,headers:method==='POST'?{'Content-Type':'application/json','X-Pale-CSRF':csrf}:{},...(method==='POST'?{body:JSON.stringify(value)}:{})});
 const out=await r.json();if(!r.ok)throw Error(out.error||'Request failed');return out;
}
async function call(name,args){
 const r=await request('/api/call','POST',{name,arguments:args});
 if(!['ok','committed','ready'].includes(r.status))throw Object.assign(Error(r.message||r.status),{code:r.status});
 version=r.version;return r;
}
async function refresh(){
 const discovered=await request('/api/tools');
 tools=discovered.tools;
 const listed=await call('marquee.showtimes.list',{});
 showtimes=listed.showtimes;
 holds=allowed('marquee.holds.list')?(await call('marquee.holds.list',{})).holds:[];
 status.textContent='Saved';
 delete status.dataset.error;
 render();
}
async function write(name,args){
 if(busy)return;
 busy=true;render();
 try{
  await call(name,{...args,expected_version:version,request_id:'web-'+crypto.randomUUID()});
  await refresh();
 }catch(error){
  status.textContent=error.message;status.dataset.error='true';
 }finally{busy=false;render();}
}

function card(show){
 return el('a',{class:'show-card',href:'#/showtime/'+show.id,'data-showtime-id':show.id,'data-price-cents':String(show.price_cents),'data-seats-open':String(show.seats_open)},
  el('span',{class:'kicker'},show.format+' · screen '+show.screen),
  el('strong',{},show.film),
  el('span',{},show.theatre),
  el('span',{},when(show.starts_at)),
  el('span',{class:'price'},money(show.price_cents)),
  el('span',{},show.seats_open+' open'));
}
function board(){
 return el('section',{'data-route':'board'},el('h2',{},'Now showing'),showtimes.length?el('div',{class:'show-grid'},...showtimes.map(card)):el('p',{class:'empty'},'No showtimes are loaded.'));
}
function detail(id){
 const show=showtimeById(id);
 if(!show)return el('section',{'data-route':'showtime'},el('h2',{},'Showtime not found'),el('a',{href:'#/board'},'Back to the board'));
 const active=holds.filter(h=>h.showtime_id===show.id&&h.status==='held');
 const input=el('input',{id:'seat-count',type:'number',min:'1',max:String(Math.min(6,Math.max(1,show.seats_open))),value:'1','aria-label':'Seats to hold'});
 const form=allowed('marquee.holds.create')&&show.seats_open>0?el('form',{onsubmit:event=>{event.preventDefault();write('marquee.holds.create',{showtime_id:show.id,seats:Number(input.value)}).then(()=>{if(!status.dataset.error)location.hash='#/holds';});}},
  el('label',{for:'seat-count'},'Seats'),input,
  el('button',{type:'submit','data-action':'hold',disabled:busy},'Hold seats')):el('p',{},allowed('marquee.holds.create')?'No seats are open.':'This profile can read the board. Holds need the sandbox profile.');
 return el('article',{'data-route':'showtime','data-showtime-id':show.id,'data-price-cents':String(show.price_cents),'data-seats-open':String(show.seats_open)},
  el('a',{class:'back',href:'#/board'},'All showtimes'),
  el('p',{class:'kicker'},show.theatre+' · screen '+show.screen+' · '+show.format),
  el('h2',{},show.film),
  el('p',{},when(show.starts_at)),
  el('p',{class:'price'},money(show.price_cents)+' each'),
  el('p',{},show.seats_open+' of '+show.seats_total+' seats open'),
  form,
  active.length?el('ul',{},...active.map(h=>el('li',{'data-hold-id':h.id},h.seats+' seats · '+money(h.amount_cents)))):null);
}
function holdList(){
 const rows=holds.map(h=>{
  const show=showtimeById(h.showtime_id);
  const release=h.status==='held'&&allowed('marquee.holds.release')?el('button',{type:'button','data-action':'release','data-hold-id':h.id,disabled:busy,onclick:()=>write('marquee.holds.release',{id:h.id})},'Release'):null;
  return el('li',{'data-hold-id':h.id,'data-showtime-id':h.showtime_id},el('div',{},el('strong',{},show?show.film:h.showtime_id),el('span',{},h.status+' · '+h.seats+' seats · '+money(h.amount_cents))),release);
 });
 return el('section',{'data-route':'holds'},el('h2',{},'Holds'),rows.length?el('ul',{class:'hold-list'},...rows):el('p',{class:'empty'},'No holds yet.'));
}
function render(){
 const page=route();
 document.title=(page.id==='showtime'?'Showtime':page.id==='holds'?'Holds':'Now showing')+' · Marquee';
 root.dataset.route=page.id;
 document.body.dataset.app='marquee';
 const main=page.id==='showtime'?detail(page.showtimeId):page.id==='holds'?holdList():board();
 root.replaceChildren(
  el('header',{class:'marquee-bar'},el('a',{class:'brand',href:'#/board'},el('span',{class:'bulbs','aria-hidden':'true'}),el('span',{},'Marquee')),el('p',{},'North Wharf')),
  el('nav',{'aria-label':'Marquee'},el('a',{href:'#/board','aria-current':page.id==='board'?'page':false},'Now showing'),el('a',{href:'#/holds','aria-current':page.id==='holds'?'page':false},'Holds')),
  status,
  el('main',{},main));
}

addEventListener('hashchange',()=>render());
try{
 const raw=location.hash.startsWith('#')?location.hash.slice(1):'';
 const token=raw.includes('=')&&!raw.startsWith('/')?new URLSearchParams(raw).get('access'):null;
 if(token){history.replaceState(null,'',location.pathname+location.search+'#/board');({csrf}=await request('/session','POST',{token}));}
 else ({csrf}=await request('/session'));
 await refresh();
}catch(error){status.textContent=error.message;status.dataset.error='true';render();}
