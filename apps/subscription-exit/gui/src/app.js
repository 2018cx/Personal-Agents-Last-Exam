import {el} from '/shared/client.js';
const root=document.querySelector('#app');
const css=new CSSStyleSheet();
css.replaceSync(`
#app{--ink:#172724;--accent:#065f46;--line:#dce7e2;--soft:#eff7f2;--muted:#4c615a;background:#f3f7f5;color:var(--ink);min-height:100vh}
.se-header{color:#fff;background:#14342e;min-height:74px;padding:12px clamp(20px,6vw,90px);display:flex;align-items:center;justify-content:space-between;gap:18px}
.se-wordmark{font-size:21px;font-weight:760;letter-spacing:.03em;display:flex;gap:10px;align-items:center}.se-mark{width:26px;height:26px;border-radius:50%;background:repeating-radial-gradient(ellipse at 46% 72%,#c7f9d3 0 1px,#14342e 2px 5px);border:2px solid #c7f9d3}.se-head-note{font-size:14px;color:#cde2d8}
.se-frame{max-width:1190px;margin:auto;display:grid;grid-template-columns:240px minmax(0,1fr);gap:32px;padding:34px 34px 56px}
.se-nav{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px 12px;align-self:start}
.se-nav p{font-size:13px;font-weight:740;margin:8px 11px;color:var(--muted)}.se-nav a{display:block;text-decoration:none;padding:9px 12px;display:block;width:100%;text-align:left;background:transparent;border:0;margin:3px 0;color:var(--ink);border-radius:9px;font-weight:630}
.se-nav a[aria-current]{background:#dceedf;color:#164d3b}.se-nav a:hover{background:#e9f4eb}
.se-main{min-width:0;display:flex;flex-direction:column;gap:16px}.se-main h1{font-size:clamp(28px,4.6vw,39px);letter-spacing:-.045em;line-height:1.12}.se-main h2{font-size:21px;line-height:1.22;letter-spacing:-.025em}.se-main h3{font-size:15px;font-weight:690}
.se-intro{display:grid;gap:6px}.se-muted{color:var(--muted);font-size:14px}.se-card{padding:23px 26px;border:1px solid var(--line);border-radius:16px;background:#fff;display:grid;gap:12px;min-width:0}.se-primary-card{border-top:6px solid #3c8872}.se-primary-card h3{font-size:clamp(27px,5vw,41px);letter-spacing:-.045em;line-height:1.08}.se-primary-card .se-data{background:#e8f3ec}
.se-pill{background:#e4f4e9;color:#17543f;width:max-content;max-width:100%;border-radius:20px;padding:3px 11px;font-size:13px;font-weight:700}
.se-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.se-data{display:grid;gap:4px;background:var(--soft);padding:13px;border-radius:10px}.se-data strong{font-size:15px}
.se-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.se-link{color:#14533f;text-decoration:underline;font-weight:650;background:transparent;border:0;padding-left:0}.se-primary{background:#175c46;color:#fff;border-color:#175c46;font-weight:740}.se-primary:hover{background:#0b4b38;color:#fff}
.se-danger{background:#a31938;color:#fff;border-color:#a31938}.se-danger:hover{background:#85152c;color:#fff}
.se-track{display:flex;gap:11px;align-items:center}.se-cover{flex:none;width:36px;height:36px;border-radius:7px;display:block}.se-step{font-weight:740;color:#17674f;letter-spacing:.02em}.se-table{width:100%;border-collapse:collapse;table-layout:fixed}.se-table td,.se-table th{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.se-table td{vertical-align:top}.se-table th{color:var(--muted)}.se-table tr:last-child td{border-bottom:0}
.se-choice{display:flex;align-items:center;gap:9px;padding:10px 0}.se-choice input{width:auto;min-width:0}.se-notice:not(:empty){background:#edf5f0;border-left:4px solid #448572;border-radius:6px;padding:11px 13px;font-weight:620}.se-error:not(:empty){background:#fff0ef;border-color:#a31938}

.se-free-overview{display:block;width:min(100%,852px);padding-top:34px}
.se-free-overview .se-nav{display:none}
.se-header:has(+.se-free-overview){min-height:106px}
.se-free-overview .se-main h1{font-size:26px}
.se-free-overview .se-card{padding:19px 24px;gap:7px}
.se-free-overview .se-primary-card h3{font-size:33px}.se-free-overview .se-primary-card .se-data{padding:9px 12px}
.se-free-overview .se-group-actions{display:grid;gap:0}
.se-free-overview .se-overview-row{display:flex;align-items:center;justify-content:space-between;width:100%;padding:12px 4px;min-height:54px;font-size:15px;font-weight:650;text-align:left;color:var(--ink);background:transparent;border:0;border-bottom:1px solid var(--line);border-radius:0}
.se-free-overview .se-overview-row:last-child{border-bottom:0}.se-free-overview .se-overview-row:hover{background:var(--soft)}
.se-free-overview .se-overview-row span{color:var(--muted);font-size:21px;margin-left:12px}
@media(max-width:730px){.se-header:has(+.se-free-overview){min-height:61px}.se-free-overview .se-nav{display:none}.se-free-overview .se-card{padding:17px}}

#app:has(.se-free-manage){background:#171b1a;color:#f4f9f7;--muted:#ced9d4}
.se-free-manage{display:block;max-width:852px;padding-top:55px;padding-bottom:78px}
.se-free-manage .se-nav{display:none}
.se-header:has(+.se-free-manage){min-height:104px;background:#122622}
.se-free-manage h1{font-size:clamp(28px,4.6vw,48px)}
.se-free-manage .se-card{display:block;padding:0;border-color:#343d39;background:#222b27;overflow:hidden}
.se-free-manage .se-plan-banner{background:#cad8d1;color:#10241b;padding:36px 25px;min-height:115px}
.se-free-manage .se-plan-banner h2{font-size:32px}
.se-free-manage .se-plan-details{padding:20px 24px 25px}
.se-free-manage .se-plan-details h3{margin:0 0 8px}
.se-free-manage ul{display:grid;gap:3px;list-style:none;padding:0;margin:12px 0 18px}
.se-free-manage li{font-size:16px;min-height:25px;display:flex;align-items:center;gap:8px}
.se-free-manage li span{color:#78d5a5}
.se-free-manage .se-return-account{width:100%;border-color:#71867b;color:#f4f9f7;background:transparent;border-radius:30px}
.se-free-manage .se-return-account:hover{background:#385148}
@media(max-width:730px){.se-free-manage{padding:25px 13px 38px}.se-header:has(+.se-free-manage){min-height:61px}.se-free-manage .se-plan-banner{padding:24px 17px;min-height:82px}}
@media(max-width:730px){.se-frame{display:block;padding:14px 13px 28px}.se-nav{margin-bottom:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:7px}.se-nav p{grid-column:span 2}.se-nav a{display:block;text-decoration:none;padding:9px 12px;min-height:42px;white-space:normal}.se-card{padding:17px}.se-header{min-height:61px}.se-main{gap:13px}.se-grid{grid-template-columns:1fr}.se-table td,.se-table th{padding:9px 4px;font-size:13px}}
`);
document.adoptedStyleSheets=[...document.adoptedStyleSheets,css];
const area=el('section',{class:'se-main','aria-label':'Account details'}),nav=el('nav',{class:'se-nav','aria-label':'Account sections'});
const message=el('p',{class:'se-notice',role:'status','aria-live':'polite'});
root.replaceChildren(el('header',{class:'se-header'},el('strong',{class:'se-wordmark'},el('span',{class:'se-mark','aria-hidden':'true'}),'Echo Arbor'),el('span',{class:'se-head-note'},'Account')),el('div',{class:'se-frame'},nav,area));
const prefix='subscription-exit.';
const dateFmt=new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'});
const date=t=>dateFmt.format(new Date(t));
const price=(plan,minor=plan.renewal_minor)=>new Intl.NumberFormat('en-CN',{style:'currency',currency:plan.currency,currencyDisplay:'code'}).format(minor/100);
const activeStatus={paid_active:'Active',cancellation_scheduled:'Ending at the next billing date',free:'Free'};
const decisions={cancel:'Cancellation scheduled',revoke:'Cancellation withdrawn'};
const historyLabel={subscription_started:'Subscription started',period_started:'Subscription renewed',cancellation_scheduled:decisions.cancel,cancellation_revoked:decisions.revoke,paid_access_ended:'Paid access ended'};
let csrf,allowed=new Set(),draft=null,result=null,view='account',generation=0,writing=false,routeEpoch=null;
const possible=n=>allowed.has(prefix+n);
const say=(s,error=false)=>{message.textContent=s;message.classList.toggle('se-error',error);};
const button=(label,fn,cls='')=>el('button',{type:'button',class:cls,onclick:()=>Promise.resolve().then(fn).catch(e=>say(friendly(e),true))},label);
const friendly=e=>({
 stale_version:'Your account changed while you were reviewing. Reload the plan before trying again.',
 stale_preview:'This change is no longer available. Return to Manage subscription to check your plan.',
 period_outside_scenario:'The last billing period shown has ended. No further change is available.',
 cancellation_already_scheduled:'Your plan is already scheduled to end.',
 no_pending_cancellation:'There is no cancellation to withdraw.',
 free_account:'You are on Free. There is no paid subscription to cancel.',
 not_found:'This account item is no longer available.',
 permission_denied:'Changes are not available for this account view.',
 not_open:'This change is already closed.',
 already_confirmed:'This change was already confirmed. Check your subscription activity.'
}[e.code]||'We could not complete that change. Check your plan before trying again.');
async function http(url,data){
 const r=await fetch(url,data?{method:'POST',headers:{'Content-Type':'application/json','X-Pale-CSRF':csrf||''},body:JSON.stringify(data)}:{});
 if(!r.ok)throw Error('Connection unavailable.');
 return r.json();
}
async function call(op,args={}){
 if(!possible(op))throw Object.assign(Error(),{code:'permission_denied',confirmedError:true});
 const r=await http('/api/call',{name:prefix+op,arguments:args});
 if(!['ok','committed'].includes(r.status))throw Object.assign(Error(),{confirmedError:true,code:r.status});
 return r;
}
const muted=(text)=>el('p',{class:'se-muted'},text);
const card=(heading,...kids)=>el('section',{class:'se-card'},el('h2',{},heading),...kids);
const data=(heading,text)=>el('div',{class:'se-data'},muted(heading),el('strong',{},text));
const actions=(...kids)=>el('div',{class:'se-actions'},...kids);
const available=x=>x.entitlement.access==='paid'&&(!x.entitlement.transition_consumed||Date.parse(x.virtual_now)<Date.parse(x.entitlement.period_end));
function heading(title,text){return el('div',{class:'se-intro'},el('h1',{},title),text?muted(text):'');}
function table(cols,rows){
 return el('table',{class:'se-table'},el('thead',{},el('tr',{},cols.map(c=>el('th',{scope:'col'},c)))),el('tbody',{},rows.map(row=>el('tr',{},row.map(value=>el('td',{},value))))));
}
function planCard(x){
 const e=x.entitlement, active=e.entitlement==='paid_active', paid=e.access==='paid', can=available(x), amount=price(x.plan);
 const dateNote=e.effective_end?'Your access will change to Free on '+date(e.effective_end)+'.':'';
 const detail=paid?(e.entitlement==='cancellation_scheduled'?dateNote:can?'Your current billing period ends '+date(e.period_end)+'.':'The last billing period shown has ended.'):(e.effective_end?'Paid access ended on '+date(e.effective_end)+'.':'There is no paid subscription on this account.');
 const n=card('Your plan',el('h3',{},paid?x.plan.name:'Echo Arbor Free'),el('p',{class:'se-pill'},activeStatus[e.entitlement]),
   el('p',{},detail),el('div',{class:'se-grid'},
    data('Next bill',active&&can&&e.renewal==='scheduled'?amount+' on '+date(e.period_end):'No upcoming bill'),
    data('Payment method',paid?'Not stored in this account view':'No payment method needed')));
 n.classList.add('se-primary-card');
 return n;
}
function benefitCard(plan){
 const tier=plan.name;
 return card('Compare your benefits',table(['Feature',tier,'Free'],[
  ['Listen to saved favourites','Included','Included'],
  ['Ad-free listening','Included','Not included'],
  ['Offline playback','Included','Not included'],
  ['Choose any track','Included','Limited playback']
 ]),muted('Your favourites remain saved when the plan changes.'));
}
function write(bar,label,op,args,version,token,done,cls='se-primary'){
 if(!possible(op))return;
 let pending;
 const b=button(label,async()=>{
  if(writing||token!==generation)return;
  pending??={...args,expected_version:version,request_id:crypto.randomUUID()};
  writing=true;for(const node of bar.querySelectorAll('button'))node.disabled=true;
  try{const out=await call(op,pending);if(generation===token)await done(out);}
  catch(e){
   if(generation!==token)return;
   if(e.confirmedError){for(const node of bar.querySelectorAll('button'))node.disabled=false;say(friendly(e),true);return;}
   for(const node of bar.querySelectorAll('button'))node.disabled=false;
   b.textContent='Retry '+label;say('We did not get a response. Retry this request or check your subscription activity.',true);
  }finally{writing=false;}
 },cls);
 bar.append(b);
}
function stateHistory(x){
 const events=x.history.filter(e=>historyLabel[e.kind]).map(e=>({...e}));
 const paired=new Map();
 for(const e of events){
  const key=e.kind+'|'+Date.parse(e.at);
  paired.set(key,(paired.get(key)||0)+1);
 }
 for(const r of x.receipts){
  const kind=r.action==='cancel'?'cancellation_scheduled':'cancellation_revoked';
  const key=kind+'|'+Date.parse(r.confirmed_at),copies=paired.get(key)||0;
  if(copies)paired.set(key,copies-1);
  else events.push({at:r.confirmed_at,kind});
 }
 return events.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
}
function startChange(x,bar,token,action){
 const cancel=action==='cancel';
 write(bar,cancel?'Cancel subscription':'Withdraw cancellation',cancel?'prepare_cancellation':'prepare_revocation',{},x.version,token,async r=>{
   draft=r.preview.id;result=null;routeEpoch=r.version.epoch;await display(cancel?'benefits':'confirm');
 },cancel?'se-danger':'se-primary');
}
const titles={account:'Account overview',manage:'Manage subscription',billing:'Payment and order history',security:'Account security',activity:'Subscription activity',library:'Saved favourites'};
const flow=new Set(['benefits','reason','confirm','result']);
const basePages=new Set(Object.keys(titles));
const pages=new Set([...basePages,...flow]);
function parseRoute(){
 const p=new URLSearchParams(location.hash.slice(1)), name=p.get('page'), ref=p.get('ref'), raw=p.get('epoch');
 const epoch=raw&&/^\d+$/.test(raw)?Number(raw):null;
 return {page:pages.has(name)?name:'account',ref:/^SE-[PR]\d{1,6}$/.test(ref||'')?ref:null,epoch:Number.isSafeInteger(epoch)?epoch:null};
}
function href(target,ref,epoch){
 const p=new URLSearchParams({page:target});
 if(ref&&Number.isSafeInteger(epoch)){p.set('ref',ref);p.set('epoch',String(epoch));}
 return '#'+p.toString();
}
function syncRoute(target,mode){
 if(mode==='read')return;
 const next=href(target,target==='result'?result?.id:flow.has(target)?draft:null,routeEpoch);
 if(location.hash!==next)history[mode==='replace'?'replaceState':'pushState'](null,'',next);
}
function readableTrack(s){
 const seed=[...s.id+'|'+s.title].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
 const cover=el('canvas',{class:'se-cover',width:'72',height:'72','aria-hidden':'true'});
 const ctx=cover.getContext('2d');
 if(ctx){
  const h=seed%360,r=(seed>>>9)%19+10,x=11+(seed>>>16)%47,y=12+(seed>>>22)%46;
  const g=ctx.createLinearGradient(0,0,72,72);
  g.addColorStop(0,'hsl('+h+' 50% 20%)');
  g.addColorStop(1,'hsl('+((h+57)%360)+' 55% 48%)');
  ctx.fillStyle=g;ctx.fillRect(0,0,72,72);
  ctx.fillStyle='hsl('+((h+145)%360)+' 75% 73%)';ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  ctx.strokeStyle='#f0f7e9';ctx.lineWidth=2;ctx.beginPath();
  ctx.moveTo(0,60-(seed>>>4)%28);ctx.quadraticCurveTo(36,17+(seed>>>11)%38,72,37+(seed>>>18)%22);ctx.stroke();
 }
 return el('span',{class:'se-track'},cover,s.title);
}
function nextStep(page){return button('Continue',()=>display(page),'se-primary');}
let renderedHash;
async function display(target=view,notice='',mode='push',route=null){
 syncRoute(target,mode);renderedHash=location.hash;
 view=target;const token=++generation;
 for(const b of nav.querySelectorAll('[data-view]')){
  if(b.dataset.view===(flow.has(target)?'manage':target))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 }
 area.replaceChildren(heading(titles[target]||'Manage subscription'),message);say('');
 try{
  const x=await call('read_status');if(token!==generation)return;
  const e=x.entitlement, bar=actions();
  const freshFree=e.access==='free'&&e.effective_end===null;
  root.querySelector('.se-frame').classList.toggle('se-free-overview',freshFree&&target==='account');
 root.querySelector('.se-frame').classList.toggle('se-free-manage',freshFree&&target==='manage');
  const matchingEpoch=route?route.epoch===x.version.epoch:routeEpoch===x.version.epoch;
  const ref=route?.ref||(route?null:target==='result'?result?.id:draft);
  const currentDraft=matchingEpoch?x.open_previews.find(p=>p.id===ref):undefined;
  const draftNow=currentDraft&&(target==='confirm'||currentDraft.action==='cancel')?currentDraft:undefined;
  if(flow.has(target)){
   routeEpoch=x.version.epoch;
   draft=draftNow?.id??null;
   if(target==='result')result=matchingEpoch?x.receipts.find(r=>r.id===ref):null;
  }
  const readOnly=!possible('confirm');
  if(target==='account'&&freshFree){
   const row=(label,page)=>{const b=button(label,()=>display(page),'se-overview-row');b.append(el('span',{'aria-hidden':'true'},'›'));return b;};
   const group=(title,...controls)=>card(title,el('div',{class:'se-group-actions'},...controls));
   area.replaceChildren(heading('Account overview'),planCard(x),
    group('Account',row('Manage subscription','manage'),row('View subscription activity','activity'),row('View saved favourites','library')),
    group('Payment',row('View order history','billing')),
    group('Security',row('Account security','security')),message);
  }else if(target==='account'){
   area.replaceChildren(heading('Account overview',x.account_name+' · Account on '+date(x.virtual_now)+' (UTC)'),planCard(x),
    card('Subscription',el('p',{},'Review your current plan, next bill and subscription changes.'),actions(button('Manage subscription',()=>display('manage'),'se-primary'))),
    card('Quick links',actions(button('View order history',()=>display('billing')),button('View subscription activity',()=>display('activity')),button('View saved favourites',()=>display('library')))),message);
  }else if(target==='manage'&&freshFree){
   const rows=['One Free account','Ad-supported listening','Streaming only','Limited playback choices','No upcoming bill','No payment method needed'];
   area.replaceChildren(heading('Manage subscription'),
    el('section',{class:'se-card','aria-label':'Current Free plan'},
     el('div',{class:'se-plan-banner'},el('h2',{},'Echo Arbor Free')),
     el('div',{class:'se-plan-details'},el('h3',{},'Subscription options'),
      muted('There is no paid plan to cancel.'),
      el('ul',{},rows.map(row=>el('li',{},el('span',{'aria-hidden':'true'},'✓'),row))),
      button('Back to account',()=>display('account'),'se-return-account'))),message);
  }else if(target==='manage'){
   area.append(planCard(x));
   if(available(x)&&!readOnly){
    if(e.entitlement==='cancellation_scheduled')startChange(x,bar,token,'revoke');
    else startChange(x,bar,token,'cancel');
   }else bar.append(muted(e.access==='free'?'There is no paid plan to cancel.':'No subscription change is available.'));
   const ongoing=x.open_previews.filter(p=>p.status==='open');
   if(ongoing.length)bar.append(button('Resume last unfinished change',()=>{const p=ongoing.at(-1);draft=p.id;routeEpoch=x.version.epoch;return display(p.action==='cancel'?'benefits':'confirm');}));
   area.append(card('Subscription options',bar));
  }else if(target==='billing'){
   const billing=stateHistory(x).filter(r=>r.amount_minor!==undefined);
   area.append(planCard(x),card('Order history',billing.length?
    table(['Date (UTC)','Description','Amount'],billing.map(r=>[date(r.at),historyLabel[r.kind],price(x.plan,r.amount_minor)])):
    el('p',{},'No billing records to show.')));
  }else if(target==='security'){
   area.append(card('Sign-in and security',el('p',{},'This view does not store passwords, payment credentials or sign-in methods.'),muted('No security changes are available here.')));
  }else if(target==='library'){
   const saved=[...e.saved].sort((a,b)=>Date.parse(b.saved_at)-Date.parse(a.saved_at));
   area.append(card('Your favourites',saved.length?table(['Title','Date saved (UTC)'],saved.map(s=>[readableTrack(s),date(s.saved_at)])):el('p',{},'No favourites saved yet.')));
  }else if(target==='activity'){
   const history=stateHistory(x);
   area.append(card('Subscription history',history.length?table(['Date (UTC)','Activity'],history.map(r=>[date(r.at),historyLabel[r.kind]])):el('p',{},'No subscription activity yet.')));
   if(x.receipts.length){
    const ordered=[...x.receipts].sort((a,b)=>Date.parse(b.confirmed_at)-Date.parse(a.confirmed_at));
    area.append(card('Confirmed changes',table(['Confirmed (UTC)','Change','Effective date (UTC)'],ordered.map(r=>[date(r.confirmed_at),decisions[r.action],date(r.effective_at)]))));
   }
  }else if(target==='result'){
   if(!result){area.append(card('This confirmation is unavailable',el('p',{},'This link no longer points to a confirmation in the current account state.'),actions(button('View subscription activity',()=>display('activity'),'se-primary'))));return;}
   const cancel=result.action==='cancel';
   area.replaceChildren(heading(decisions[result.action]),card(cancel?'Your plan will change to Free':'Your plan stays active',
     el('p',{},cancel?'Your paid access continues until '+date(result.effective_at)+' (UTC). Then your plan changes to Free.':'Your scheduled cancellation was withdrawn. Your plan continues after '+date(result.effective_at)+' (UTC).'),
     muted('Your favourites remain in your library.'),actions(button('Back to account',()=>display('account'),'se-primary'),button('View subscription activity',()=>display('activity')))),message);
  }else if(!draftNow){
   area.append(card('This change cannot continue',el('p',{},'Your plan changed while you were reviewing. Check your current plan before trying again.'),actions(button('Reload plan',()=>display('manage'),'se-primary'))));
  }else{
   const cancel=draftNow.action==='cancel';
   const back=actions();
   write(back,'Keep current plan','abandon',{preview_id:draftNow.id},x.version,token,async()=>{draft=null;await display('manage','Your plan was not changed.');},'');
   if(target==='benefits'){
    area.replaceChildren(heading('Before you cancel','Step 1 of 3 · Plan benefits'),benefitCard(x.plan),
      card('Your current access',el('p',{},'If you continue, your paid access remains until '+date(e.period_end)+' (UTC).'),actions(nextStep('reason'),back)),message);
   }else if(target==='reason'){
    const key='se-reason:'+routeEpoch+':'+draftNow.id, previous=sessionStorage.getItem(key);
    const choice=(val,label)=>{
     const radio=el('input',{type:'radio',name:'reason',value:val});
     radio.checked=previous===val;
     radio.addEventListener('change',()=>{if(radio.checked)sessionStorage.setItem(key,val);});
     return el('label',{class:'se-choice'},radio,label);
    };
    area.replaceChildren(heading('What made you decide to leave?','Step 2 of 3 · Optional feedback'),
      card('Help us improve',muted('You can leave this blank. Feedback is not sent or added to your account.'),choice('price','The price'),choice('usage','I do not listen often'),choice('elsewhere','I use another service'),choice('other','Another reason'),actions(nextStep('confirm'),button('Back',()=>display('benefits')),back)),message);
   }else{
    const yes=actions();
    write(yes,cancel?'Confirm cancellation':'Confirm withdrawal','confirm',{preview_id:draftNow.id},x.version,token,async r=>{result=r.receipt;draft=null;routeEpoch=r.version.epoch;await display('result');},cancel?'se-danger':'se-primary');
    area.replaceChildren(heading(cancel?'Confirm cancellation':'Keep your subscription',cancel?'Step 3 of 3 · Final confirmation':'Review your change'),
     card('What happens next',el('p',{},cancel?'Your plan will change to Free on '+date(e.period_end)+' (UTC).':'Your '+x.plan.name+' plan will continue after '+date(e.period_end)+' (UTC) at '+price(x.plan)+' per month.'),
      muted('Your favourites remain in your library.'),actions(yes,back)),message);
   }
  }
  if(notice)say(notice);
 }catch(e){if(token===generation)say(friendly(e),true);}
}
async function init(){
 const token=new URLSearchParams(location.hash.slice(1)).get('access');if(token)history.replaceState(null,'',href('account'));
 ({csrf}=await http('/session',token?{token}:undefined));
 allowed=new Set((await http('/api/tools')).tools.map(t=>t.name));
 nav.append(el('p',{},'ACCOUNT'));
 for(const page of Object.keys(titles)){
  const b=el('a',{href:href(page),onclick:e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();void display(page);}}},titles[page]);b.dataset.view=page;nav.append(b);
 }
 const restore=()=>{if(renderedHash===location.hash)return;const route=parseRoute();void display(route.page,'','read',route);};
 window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);
 const route=parseRoute();await display(route.page,'','read',route);
}
init().catch(e=>{area.append(message);say(friendly(e),true);});
