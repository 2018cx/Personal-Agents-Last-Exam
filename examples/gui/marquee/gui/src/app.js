import {el} from '/shared/client.js';
// The host serves this file and /shared/style.css only. gui/src/style.css is inlined
// below so a constructable stylesheet can adopt it without another URL.
const MARQUEE_CSS = "body[data-app=\"marquee\"] {\n  margin: 0;\n  background: #0b1020;\n  color: #f4efe4;\n  font-family: system-ui, \"Segoe UI\", sans-serif;\n  --ink: #f4efe4;\n  --muted: #b7ad9a;\n  --amber: #f5c16c;\n  --line: #2a3348;\n  --panel: #141a2b;\n}\nbody[data-app=\"marquee\"] #app {\n  max-width: 960px;\n  margin: 0 auto;\n  padding: 24px 20px 64px;\n  min-height: 100vh;\n  background: #0b1020;\n}\nbody[data-app=\"marquee\"] a {\n  color: var(--ink);\n  text-decoration: none;\n}\nbody[data-app=\"marquee\"] .marquee-bar {\n  display: flex;\n  justify-content: space-between;\n  align-items: end;\n  gap: 16px;\n  border-bottom: 1px solid var(--line);\n  padding-bottom: 16px;\n}\nbody[data-app=\"marquee\"] .brand {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  font-size: 1.6rem;\n  letter-spacing: 0.04em;\n}\nbody[data-app=\"marquee\"] .bulbs {\n  width: 64px;\n  height: 28px;\n  display: block;\n  flex: none;\n}\nbody[data-app=\"marquee\"] .marquee-bar p,\nbody[data-app=\"marquee\"] .kicker,\nbody[data-app=\"marquee\"] .show-card span {\n  color: var(--muted);\n}\nbody[data-app=\"marquee\"] nav {\n  display: flex;\n  gap: 16px;\n  margin: 16px 0;\n}\nbody[data-app=\"marquee\"] nav a[aria-current=\"page\"] {\n  color: var(--amber);\n}\nbody[data-app=\"marquee\"] #status {\n  min-height: 1.4em;\n  background: transparent;\n  color: var(--muted);\n  height: auto;\n  padding: 0 0 12px;\n}\nbody[data-app=\"marquee\"] #status[data-error=\"true\"] {\n  color: #ffb4a8;\n  background: transparent;\n}\nbody[data-app=\"marquee\"] .show-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));\n  gap: 16px;\n}\nbody[data-app=\"marquee\"] .show-card,\nbody[data-app=\"marquee\"] article,\nbody[data-app=\"marquee\"] .hold-list li {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  background: var(--panel);\n  border: 1px solid var(--line);\n  border-radius: 16px;\n  padding: 16px;\n  color: inherit;\n}\nbody[data-app=\"marquee\"] .price {\n  color: var(--amber);\n  font-size: 1.2rem;\n}\nbody[data-app=\"marquee\"] .hold-list {\n  list-style: none;\n  padding: 0;\n  display: grid;\n  gap: 12px;\n}\nbody[data-app=\"marquee\"] .hold-list li {\n  flex-direction: row;\n  justify-content: space-between;\n  align-items: center;\n}\nbody[data-app=\"marquee\"] form {\n  display: flex;\n  gap: 12px;\n  align-items: end;\n  margin-top: 8px;\n}\nbody[data-app=\"marquee\"] label {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  font-size: 0.9rem;\n}\nbody[data-app=\"marquee\"] input,\nbody[data-app=\"marquee\"] button {\n  font: inherit;\n  border-radius: 10px;\n  border: 1px solid var(--line);\n  background: #0b1020;\n  color: var(--ink);\n  padding: 8px 12px;\n}\nbody[data-app=\"marquee\"] button {\n  background: var(--amber);\n  color: #1b1408;\n  border: 0;\n  cursor: pointer;\n}\nbody[data-app=\"marquee\"] button:hover {\n  background: var(--amber);\n  filter: brightness(0.95);\n  color: #1b1408;\n}\nbody[data-app=\"marquee\"] button:disabled {\n  opacity: 0.6;\n  cursor: progress;\n}\nbody[data-app=\"marquee\"] .back,\nbody[data-app=\"marquee\"] .empty {\n  color: var(--muted);\n}";
const marqueeSheet = new CSSStyleSheet();
marqueeSheet.replaceSync(MARQUEE_CSS);
document.adoptedStyleSheets = [...document.adoptedStyleSheets, marqueeSheet];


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

function bulbs(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','bulbs');svg.setAttribute('viewBox','0 0 64 28');svg.setAttribute('aria-hidden','true');
 for(const cx of [8,24,40,56]){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',String(cx));c.setAttribute('cy','14');c.setAttribute('r','4');c.setAttribute('fill','#f5c16c');svg.append(c);}
 return svg;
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
  el('header',{class:'marquee-bar'},el('a',{class:'brand',href:'#/board'},bulbs(),el('span',{},'Marquee')),el('p',{},'North Wharf')),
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
