import {el} from '/shared/client.js';
// Web Host serves the App controller and the shared baseline CSS; declare the scoped layout here.
const layout=new CSSStyleSheet();
layout.replaceSync(`
#app { width:min(calc(100% - 32px),1120px); margin:0 auto; color:#22233b; font-size:16px; }
#app .toolbar { padding:22px 0; }
#app .brand small { color:#514c66; font-size:14px; }
#app article { padding:clamp(14px,3vw,28px); }
#app nav.actions { gap:8px; display:flex; justify-content:flex-start; align-items:center; margin:0 0 24px; }
#app button { font-size:14px; min-height:44px; }
#app button[aria-current] { box-shadow:inset 0 -3px #614bd6; font-weight:700; }
#app button:focus-visible,#app input:focus-visible { outline:3px solid #583dd2; outline-offset:3px; }
#app input { font-size:16px; min-height:44px; }
#app h2 { font-size:clamp(1.5rem,3vw,2rem); margin:0 0 18px; }
#app h2:focus { outline:none; }
#app h3 { font-size:18px; margin:0 0 12px; }
#app p,#app small { line-height:1.55; }
#app .quiet,#app .metadata-line span,#app small { color:#514c66; font-size:14px; }
#app .metadata-line { font-size:14px; flex-wrap:wrap; gap:4px 16px; }
#app .tag { background:#ede8ff; color:#3d2b85; min-height:28px; font-size:13px; }
#app .form-error { color:#9a2638; font-size:14px; }
#app .form-error:empty { display:none; }
#app .result { padding:12px 16px; border:1px solid #68a688; border-radius:8px; background:#eef8f1; color:#12593b; font-weight:650; font-size:16px; margin:0 0 18px; }
#app .result[hidden] { display:none; }
#app .lookup-panel { max-width:25rem; margin:28px auto; border-radius:6px; }
#app .lookup-panel h2 { text-align:center; }
#app .steps,#app .progress { display:flex; flex-wrap:wrap; list-style:none; gap:10px; padding:0; margin:12px 0 18px; }
#app .steps li,#app .progress li { padding:8px 12px; border-top:3px solid #d8d2e9; flex:1 1 110px; font-size:14px; }
#app .steps [aria-current],#app .progress [aria-current] { color:#382686; font-weight:700; border-color:#624bd2; }
#app .line-item { display:grid; grid-template-columns:1fr auto; gap:7px; padding:14px 0; border-bottom:1px solid #d8d2e9; margin-bottom:8px; }
#app .history { margin:18px 0; }
#app .history-list { display:grid; gap:12px; }
#app .history-list .row-bottom { margin-bottom:4px; }
#app .utility { margin:14px 0 0; }
#app .portal-grid { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(0,1fr); align-items:start; gap:clamp(12px,2vw,22px); }
#app .portal-card { background:white; min-width:0; border:1px solid #dfdbea; border-radius:12px; padding:clamp(14px,2vw,24px); }
#app .portal-summary { background:#f7f4ff; }
#app .brand-mark { display:grid; place-items:center; width:40px; height:40px; border-radius:11px; background:#37247c; color:#fff; font-size:23px; }
#app .merchandise { align-items:center; display:grid; grid-template-columns:68px minmax(0,1fr); gap:14px; }
#app .item-art { width:68px; height:68px; border:1px solid #dfdbea; border-radius:9px; }
#app .lookup-panel .lead { color:#514c66; text-align:center; max-width:36ch; margin:0 auto 15px; }
#app .lookup-policy { border-top:1px solid #e3dfec; padding-top:13px; margin:0 auto 17px; color:#514c66; text-align:center; }
#app .lookup-policy p+p { margin-top:9px; }
#app .lookup-footnote { padding:12px 0 0; margin:15px 0 0; color:#514c66; border-top:1px solid #e3dfec; }
#app[data-view=lookup] nav.actions { justify-content:center; margin:0; }
#app .primary { background:#37247c; border-color:#37247c; }
#app .primary:hover { background:#4b3492; }
#app .lookup-panel form { display:grid; gap:12px; }
#app .lookup-panel .actions button { width:100%; }
#app .request-heading { font-size:clamp(1.5rem,3vw,2rem); }
#app .portal-summary .amount { margin:4px 0 12px; color:#312064; font-size:clamp(1.75rem,4vw,2.5rem); font-weight:750; line-height:1.1; }
#app .portal-actions { display:grid; gap:10px; margin-top:16px; }
#app .portal-actions button { width:100%; }
#app .next { background:#f6f3fe; border-radius:8px; padding:14px; margin-top:18px; }
#app .next h3 { margin:0 0 6px; }
#app .next p { margin:0; }

#app[data-view=status] .portal-grid { align-items:stretch; }
#app[data-view=status] .status-cards { display:grid; gap:8px; margin:12px 0; }
#app[data-view=status] .status-card { display:block; min-height:84px; border:1px solid #e0dcec; border-radius:8px; padding:10px 12px; background:#fff; }
#app[data-view=status] .status-card h3 { margin:0 0 4px; font-size:15px; }
#app[data-view=status] .status-card p { margin:0; color:#514c66; font-size:14px; }
@media (max-width:620px) { #app .portal-grid { grid-template-columns:minmax(0,1fr); } #app .toolbar { padding:16px 0; } }
`);
document.adoptedStyleSheets=[...document.adoptedStyleSheets,layout];
const root=document.querySelector('#app'),stage=el('section',{'aria-label':'Refund request workspace'}),status=el('p',{role:'status','aria-live':'polite',class:'result'}),nav=el('nav',{class:'actions','aria-label':'Navigation'});
status.hidden=true;
root.replaceChildren(
 el('header',{class:'toolbar'},el('div',{class:'brand'},el('span',{class:'brand-mark','aria-hidden':'true'},'↶'),el('div',{},el('h1',{},'Paperfield Goods'),el('small',{},'Returns portal · demonstration')))),
 el('section',{class:'detail'},el('article',{},nav,status,stage)));
let csrf,tools=new Set(),orderId=null,orderNumberValue='',requestId=null,view='Order lookup',generation=0;
const app='refund-only-returns.';
const say=s=>{status.textContent=s;status.hidden=!s;};
const can=n=>tools.has(app+n);
const btn=(label,action,kind='')=>el('button',{type:'button',class:kind,onclick:()=>Promise.resolve().then(action).catch(()=>say('Could not open this view. Please refresh.'))},label);
async function http(path,body){
 const r=await fetch(path,body?{method:'POST',headers:{'Content-Type':'application/json','X-Pale-CSRF':csrf||''},body:JSON.stringify(body)}:{});
 const d=await r.json();if(!r.ok)throw Object.assign(Error(d.error||'Host request failed.'),{known:true});return d;
}
async function call(op,args){
 if(!can(op))throw Object.assign(Error('Operation is unavailable in this session.'),{known:true});
 const r=await http('/api/call',{name:app+op,arguments:args});
 if(!['ok','committed'].includes(r.status))throw Object.assign(Error(r.message||r.status),{known:true,code:r.status});
 return r;
}
const eligibility=(o,requests)=>requests.some(q=>q.status==='dispatched')?'Request already dispatched':({eligible:'Eligible for refund request',expired:'Return deadline passed',ineligible:'Not eligible',already_requested:'An active request already exists'})[o.eligibility];
const fmtDate=new Intl.DateTimeFormat(navigator.languages,{year:'numeric',month:'short',day:'numeric'});
const fmtTime=new Intl.DateTimeFormat(navigator.languages,{hour:'numeric',minute:'2-digit'});
const fmtZone=new Intl.DateTimeFormat(navigator.languages,{timeZoneName:'short'});
const date=x=>{const d=new Date(x);return fmtDate.format(d)+' · '+fmtTime.format(d)+' '+(fmtZone.formatToParts(d).find(p=>p.type==='timeZoneName')?.value??'');};
const money=(o,n=o.refund_minor)=>new Intl.NumberFormat(navigator.languages,{style:'currency',currency:o.currency,currencyDisplay:'narrowSymbol'}).format(n/100);
const orderNumber=o=>o.order_number?'#'+o.order_number:o.id;
const requestName=q=>q.attempt?'Request '+q.attempt:'Refund request';
const statusName=s=>({draft:'Preview',confirmed:'Confirmed',cancelled:'Cancelled',discarded:'Discarded preview',dispatched:'Dispatched',rejected:'Rejected'})[s];
const field=(k,v)=>el('div',{class:'metadata-line'},el('span',{},k),el('strong',{},v));
const guidance=o=>!o.refundable?'This item is excluded by the store’s return policy. Check your order confirmation or look up a different order.':o.deadline_passed?'The refund request window for this item has closed. Check your order confirmation or look up another order.':'';
// Original authored illustrations, keyed to the product, not a shared stock image.
function productArt(name){
 const ns='http://www.w3.org/2000/svg',image=document.createElementNS(ns,'svg');
 for(const [k,v] of Object.entries({viewBox:'0 0 72 72',class:'item-art','aria-hidden':'true'}))image.setAttribute(k,v);
 const make=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);image.append(n);return n;};
 const n=Array.from(name).reduce((h,c)=>(31*h+c.codePointAt(0))>>>0,0), hue=n%360, t=name.toLowerCase();
 const ink='hsl('+hue+' 35% 38%)',fill='hsl('+hue+' 46% 67%)';
 make('rect',{width:72,height:72,rx:9,fill:'hsl('+hue+' 43% 94%)'});
 make('ellipse',{cx:36,cy:57,rx:24,ry:4,fill:ink,opacity:.15});
 const rect=(x,y,w,h,f=fill,r=3)=>make('rect',{x,y,width:w,height:h,rx:r,fill:f});
 const path=(d,f=fill)=>make('path',{d,fill:f});
 const line=(d)=>make('path',{d,fill:'none',stroke:ink,'stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'});
 if(/mug|cup|bottle|tumbler|jug/.test(t)){rect(22,25,29,28);line('M51 29 Q66 28 58 41 Q56 43 51 43');rect(24,21,25,5,ink);}
 else if(/bag|tote|pouch|sleeve|case|wallet/.test(t)){path('M21 29 L51 29 L56 53 L16 53Z');line('M27 29 Q28 14 36 14 Q44 14 45 29');rect(22,43,24,3,ink);}
 else if(/light|lamp|shade/.test(t)){path('M27 20 H45 L56 39 H16Z');line('M36 39 V54 M26 54 H46');}
 else if(/pen|pencil|marker|brush/.test(t)){path('M18 49 L45 22 L51 28 L25 55 L17 56Z');line('M43 23 L49 29');rect(40,47,14,6,ink);}
 else if(/organizer|tray|box|rack|basket/.test(t)){path('M15 27 H57 L51 54 H21Z');line('M18 33 H54 M36 28 V52');}
 else if(/cloth|towel|scarf|mat|napkin|blanket/.test(t)){path('M17 29 L48 20 L56 44 L25 53Z');line('M23 33 L49 26 M27 44 L53 37');}
 else if(/book|pad|paper|note|journal|card|calendar/.test(t)){rect(20,16,33,41);rect(20,16,7,41,ink);line('M32 31 H46 M32 37 H46 M32 43 H42');}
 else if(/clock|watch/.test(t)){make('circle',{cx:36,cy:35,r:20,fill});line('M36 22 V35 L44 41');}
 else if(/pot|planter|vase|flower/.test(t)){path('M22 34 H50 L44 55 H28Z');line('M36 34 Q31 20 45 18 M36 28 Q34 20 25 18');}
 else {rect(17,23,38,30);rect(23,29,26,5,ink);line('M24 42 H48 M24 47 H42');}
 return image;
}
const item=(o)=>el('div',{class:'line-item'},el('div',{class:'merchandise'},productArt(o.item_name),el('div',{},el('strong',{},o.item_name),el('small',{},'Quantity '+(o.quantity??1)+' · '+money(o,o.unit_minor??o.refund_minor)+' each'))),el('strong',{},money(o)));
const payment=o=>({original_card:'Original card',digital_wallet:'Original digital wallet',store_credit:'Original store credit'})[o.payment_method]??'Original payment method';
const details=(o,requests=[])=>el('section',{class:'portal-card','aria-label':'Order summary'},
 el('h3',{},'Items in your order'),
 el('div',{class:'tags'},el('span',{class:'tag'},eligibility(o,requests))),
 item(o),field('Order number',orderNumber(o)),field('Ordered',date(o.ordered_at)),field('Return deadline',date(o.return_deadline)),
 field('Order total',money(o,o.order_total_minor??o.refund_minor)),
 o.shipping_method?field('Fulfillment',({standard:'Standard delivery',expedited:'Expedited delivery',pickup:'Store pickup'})[o.shipping_method]):null,
 guidance(o)&&el('p',{class:'quiet'},guidance(o))||null);
const amount=o=>[field('Item subtotal',money(o)),field('Shipping in order',money(o,o.shipping_minor??0)),
 field('Refund fees',money(o,0)),
 el('div',{class:'quiet'},'Refund total'),el('div',{class:'amount'},money(o)),
 field('Refund goes to',payment(o)),el('p',{class:'quiet'},'Simulated only. No payment is issued.')];
const nextBlock=message=>el('div',{class:'next'},el('h3',{},'What happens next'),el('p',{},message));
const steps=['Order lookup','Order detail','Request review','Request status'];
const slugByView={'Order lookup':'lookup','Order detail':'order','Request review':'review','Request status':'status'};
const ident=/^[A-Za-z0-9_-]{1,80}$/;
function routeURL(target){
 const route=new URLSearchParams({page:slugByView[target]});
 if(target!=='Order lookup'&&orderId)route.set('order',orderId);
 if((target==='Request review'||target==='Request status')&&requestId)route.set('request',requestId);
 return location.pathname+location.search+'#'+route;
}
function routeFromURL(){
 const so=new URLSearchParams(location.hash.slice(1)), slug=so.get('page'), order=so.get('order'), request=so.get('request');
 if(slug==='order'&&ident.test(order??''))return ['Order detail',order,null];
 if(['review','status'].includes(slug)&&ident.test(order??'')&&ident.test(request??''))return [slug==='review'?'Request review':'Request status',order,request];
 return ['Order lookup',null,null];
}
function changeRoute(target,mode){
 const to=routeURL(target);
 if(to!==location.pathname+location.search+location.hash)history[mode==='push'?'pushState':'replaceState'](null,'',to);
}
function openRoute(mode='replace'){
 const [target,order,request]=routeFromURL();
 orderId=order;requestId=request;
 return render(target,'',false,mode);
}
function enterView(target){
 view=target;root.dataset.view=slugByView[target];document.title=target+' · Paperfield Goods';
 const previous=target==='Order detail'?'Order lookup':target==='Request review'||target==='Request status'?'Order detail':null;
 nav.replaceChildren(...(previous?[btn('Back',()=>render(previous))]:[]),
  el('ol',{class:'steps','aria-label':'Return steps'},steps.map((n,i)=>el('li',{'aria-current':n===target?'step':null},(i+1)+'. '+n))));
 const h=el('h2',{tabindex:'-1'},target);stage.replaceChildren(h);return h;
}
function progress(q){
 const terminal=['dispatched','cancelled','rejected'].includes(q.status);
 const step=(label,time,current)=>el('li',{'aria-current':current?'step':null},el('strong',{},label),
  el('small',{},time?date(time):'Time not recorded'));
 if(q.status==='discarded')return el('ol',{class:'progress','aria-label':'Return progress'},step('Preview opened',q.created_at,false),step('Preview discarded',null,true));
 return el('ol',{class:'progress','aria-label':'Return progress'},step('Submitted',q.submitted_at,!terminal),
  terminal?step(statusName(q.status),q.resolved_at,true):el('li',{},el('strong',{},'Awaiting dispatch'),el('small',{},'Dispatch has not been recorded.')));
}
function returnsHistory(requests){
 const at=x=>x.resolved_at??x.submitted_at??x.created_at;
 const entries=requests.filter(x=>x.status!=='draft').sort((a,b)=>Date.parse(at(b))-Date.parse(at(a)));
 const baseLabel=x=>'View '+requestName(x).toLowerCase()+' · '+statusName(x.status).toLowerCase();
 const repeated=x=>entries.some(other=>other!==x&&baseLabel(other)===baseLabel(x));
 const opened=x=>baseLabel(x)+(repeated(x)?' · '+date(at(x)):'');
 return el('section',{class:'portal-card history','aria-label':'My returns'},el('h3',{},'My returns'),
  entries.length?el('div',{class:'history-list'},entries.map(x=>el('div',{},
   el('div',{class:'row-bottom'},el('strong',{},statusName(x.status)),el('small',{},date(at(x)))),
   btn(opened(x),()=>{requestId=x.id;return render('Request status');})))):el('p',{class:'quiet'},'No previous return requests for this order.'));
}
const permittedErrors=new Set(['preview_exists','return_expired','ineligible','already_requested','already_dispatched','not_draft','not_confirmed','capacity_reached','not_found','permission_denied']);
const explain=e=>e.code==='stale_version'?'The workspace changed. Refresh and review before retrying.':permittedErrors.has(e.code)?e.message:'Could not complete that action. Refresh and check the current request.';

function write(area,label,n,args,version,token,done){
 if(!can(n))return;
 let pending,busy=false,finished=false;
 const error=el('p',{class:'form-error','aria-live':'polite'});
 const b=btn(label,async()=>{
  if(busy||finished||token!==generation||!area.isConnected)return;
  pending??={...args,expected_version:version,request_id:crypto.randomUUID()};
  error.textContent='';
  busy=true;const neighbors=[...area.querySelectorAll('button')].filter(x=>x!==b);for(const x of [b,...neighbors])x.disabled=true;
  try{const r=await call(n,pending);finished=true;if(token===generation)await done(r);}
  catch(e){
   if(token!==generation)return;
   if(e.known){finished=true;error.textContent=explain(e);}
   else{b.textContent='Retry '+label;error.textContent='No acknowledgement. Retry the same action or refresh to verify the current request.';}
  }finally{busy=false;b.disabled=finished;for(const x of neighbors)x.disabled=false;}
 },/^(Confirm|Prepare)/.test(label)?'primary':'');
 area.append(b,error);
}
async function render(target=view,notice='',moveFocus=true,navMode='push'){
 if(target!=='Order lookup'&&!orderId)return render('Order lookup','Find an order first.',moveFocus,'replace');
 if((target==='Request review'||target==='Request status')&&!requestId)return render('Order detail','Open a preview or request first.',moveFocus,'replace');
 changeRoute(target,navMode);
 const token=++generation;let h=enterView(target);say('');
 if(target==='Order lookup'){
  const input=el('input',{id:'order-id',type:'text',autocomplete:'off','aria-describedby':'order-help order-error'});input.value=orderNumberValue||'';
  const error=el('p',{id:'order-error',class:'form-error','aria-live':'polite'});
  const invalid=s=>{input.setAttribute('aria-invalid','true');error.textContent=s;};
  input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');error.textContent='';});
  const form=el('form',{class:'fields'},el('div',{class:'field'},el('label',{for:'order-id'},'Order number'),input,el('small',{id:'order-help'},'Use the number from your order confirmation. A leading # is optional.'),error),el('div',{class:'actions'},el('button',{type:'submit',class:'primary'},'Find order')));
  form.addEventListener('submit',async e=>{
   e.preventDefault();const id=input.value.trim().replace(/^#\s*/,'');
   if(!/^(?:[0-9]{5,12}|[A-Za-z][A-Za-z0-9_-]{0,79})$/.test(id)){invalid('Enter a valid order number without internal spaces.');return;}
   input.removeAttribute('aria-invalid');error.textContent='';
   const op=++generation,button=form.querySelector('button');button.disabled=true;
   try{const r=await call('lookup_order',{order_id:id});if(op!==generation)return;orderId=r.order.id;orderNumberValue=orderNumber(r.order);requestId=null;await render('Order detail');}
   catch(e){if(op===generation)invalid(e.code==='not_found'?'No order matched that number in this account. Check it and try again.':explain(e));}
   finally{button.disabled=false;}
  });
  stage.replaceChildren(el('div',{class:'portal-card lookup-panel'},h,el('p',{class:'lead'},'Begin with the order number from your confirmation. We’ll show the refundable item and any requests already on file.'),el('div',{class:'lookup-policy'},el('p',{},el('strong',{},'Refund requests only.'),' This portal does not offer exchanges or print shipping labels.'),el('p',{},'Your test shopper account is already verified for this session. No real payment is issued.')),form,el('p',{class:'lookup-footnote'},el('strong',{},'Can’t find the number? '),'Check the order confirmation, including any leading #. See My returns after opening an order.')));if(notice)say(notice);if(moveFocus)h.focus();return;
 }
 if(!orderId)return render('Order lookup','Find an order first.');
 try{
  const bar=el('div',{class:'portal-actions'});
  if(target==='Order detail'){
   const r=await call('read_order',{order_id:orderId});if(token!==generation)return;orderNumberValue=orderNumber(r.order);
   const draft=r.requests.find(x=>x.status==='draft');
   if(draft)bar.append(btn('Review preview',()=>{requestId=draft.id;return render('Request review');}));
   else if(r.order.eligibility==='eligible')write(bar,'Prepare refund preview','prepare_preview',{order_id:orderId},r.version,token,async x=>{requestId=x.request.id;await render('Request review','Preview prepared. Nothing has been submitted.');});
   stage.append(el('div',{class:'portal-grid'},details(r.order,r.requests),el('section',{class:'portal-card portal-summary','aria-label':'Refund summary'},el('h3',{},'Refund summary'),amount(r.order),el('p',{class:'quiet'},r.policy.summary),bar)),returnsHistory(r.requests));
  }else{
   if(!requestId)return render('Order detail','Open a preview or request first.');
   const r=await call('read_request',{refund_request_id:requestId});if(token!==generation)return;
   if(r.order.id!==orderId)throw Object.assign(Error('No matching refund request was found for this order.'),{code:'not_found'});
   orderNumberValue=orderNumber(r.order);
   const q=r.request,args={refund_request_id:q.id};
   const requestView=q.status==='draft'?'Request review':'Request status';
   if(target!==requestView){target=requestView;changeRoute(target,'replace');h=enterView(target);}
   if(q.status==='draft'&&target==='Request review'){
    if(r.order.eligibility==='eligible')write(bar,'Confirm refund request','confirm_request',args,r.version,token,()=>render('Request status','Refund request recorded. No payment was issued.'));
    write(bar,'Discard preview','discard_preview',args,r.version,token,()=>render('Order detail','Preview discarded. No refund request was submitted.'));
   }
   if(q.status==='confirmed'&&target==='Request status'&&can('cancel_request'))bar.append(btn('Cancel request…',()=>{
    const prompt=el('p',{tabindex:'-1'},'Cancel this refund request?');
    const confirm=el('div',{class:'portal-actions'},prompt,btn('Keep request',()=>render('Request status')));
    bar.replaceChildren(confirm);prompt.focus();write(confirm,'Confirm cancellation','cancel_request',args,r.version,token,()=>render('Request status','Refund request cancelled.'));
   }));
   const next={
    confirmed:'You can cancel this request before dispatch. No payment was issued.',
    cancelled:'No action is needed. If this order is still eligible, you can start a new request.',
    discarded:'This preview was never submitted. Go back to the order to start again.',
    rejected:'This historical request was not approved. Review the store policy before attempting a new request.',
    dispatched:'Dispatched requests cannot be cancelled.'
   };
   const review=target==='Request review';
   const stepCard=(title,body)=>el('div',{class:'status-card'},el('h3',{},title),el('p',{},body));
   const submittedSteps=q.status==='confirmed'&&!review?el('div',{class:'status-cards','aria-label':'What happens after submission'},
    stepCard('Request submitted',q.submitted_at?'Recorded '+date(q.submitted_at)+'.':'This request is on file.'),
    stepCard('Awaiting dispatch','Dispatch has not been recorded. No payment has been issued.'),
    stepCard('Refund destination',payment(r.order))):null;
   const left=review?details(r.order):el('section',{class:'portal-card','aria-label':'Request progress'},
    el('div',{class:'merchandise'},productArt(r.order.item_name),el('h3',{},r.order.item_name)),
    el('div',{class:'tags'},el('span',{class:'tag'},statusName(q.status))),
    field('Order number',orderNumber(r.order)),field('Return deadline',date(r.order.return_deadline)),
    progress(q),
    submittedSteps,
    nextBlock(next[q.status]??'Open the preview to continue.'));
   const right=el('section',{class:'portal-card portal-summary','aria-label':'Refund summary'},
    el('h3',{},review?'Return summary':'Refund summary'),amount(r.order),
    review?el('p',{class:'quiet'},r.order.eligibility==='eligible'?'Confirming records this refund request. It does not issue a payment.':'This preview can be discarded, but it cannot be submitted.'):null,
    bar);
   stage.append(el('div',{class:'portal-grid'},left,right));
  }
  stage.append(el('div',{class:'utility'},btn('Refresh status',()=>render(view,'',false))));
  if(notice)say(notice);if(moveFocus)h.focus();
 }catch(e){if(token===generation){stage.append(el('p',{class:'form-error',role:'alert'},explain(e)));if(moveFocus)h.focus();}}
}
async function start(){
 const access=new URLSearchParams(location.hash.slice(1)).get('access');
 if(access){
  const so=new URLSearchParams(location.hash.slice(1));so.delete('access');
  history.replaceState(null,'',location.pathname+location.search+(so.size?'#'+so:''));
 }
 ({csrf}=await http('/session',access?{token:access}:undefined));
 tools=new Set((await http('/api/tools')).tools.map(t=>t.name));
 addEventListener('popstate',()=>{void openRoute().catch(()=>say('Could not open this view. Please refresh.'));});
 await openRoute();
}
start().catch(()=>say('Could not open this session. Use the access link from the Web Host.'));
