import {el} from '/shared/client.js';
const root=document.querySelector('#app'), live=el('p',{role:'status','aria-live':'polite'}),
 nav=el('nav',{'aria-label':'Workspace navigation'}),out=el('article',{});
const heading=el('h2',{}), lead=el('p',{}), crumb=el('p',{class:'trail'},'Local workspace / Service requests');
root.replaceChildren(
 el('header',{class:'site-head'},el('div',{class:'wrap masthead'},
   el('span',{class:'mark','aria-hidden':'true'},'311'),el('h1',{},'NYC 311 Watch'),
   el('span',{class:'sandbox-tag'},'PALE sandbox')),
 el('div',{class:'nav-bar'},el('div',{class:'wrap'},nav))),
 el('section',{class:'title-band'},el('div',{class:'wrap'},heading,lead)),
 el('div',{class:'wrap workspace'},crumb,live,out),
 el('footer',{},el('div',{class:'wrap'},el('strong',{},'NYC 311 Watch'),
   el('p',{},'Public case data. Private local watches. Not a city service.'))));
const label={'in_progress':'In progress',open:'Open',closed:'Agency closed',unknown:'Status not yet observed',resolved:'Agency closure',reopened:'Reopened',agency_changed:'Agency changed',admin_update:'Administrative update'};
const choices=['resolved','reopened','agency_changed','admin_update'];
const boroughs=['BRONX','BROOKLYN','MANHATTAN','QUEENS','STATEN ISLAND'];
const when=new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'America/New_York'});
const boroughName=b=>b.toLowerCase().replace(/(^| )\p{L}/gu,m=>m.toUpperCase());
const date=at=>at?when.format(new Date(at))+' (New York time)':'Not observed';
let csrf,allowed=new Set(),page='Lookup',id=null,step=0,busy=false,offset=0,filters={},draft=[];
const routeNames={Lookup:'lookup',Case:'request','Not found':'not-found','Watches and activity':'activity','Watch settings':'watch','Watch preview':'preview','Remove watch':'remove'};
const titles={Lookup:'Look Up Service Requests',Case:'Service Request Status','Not found':'Service Request Not Found','Watches and activity':'Watches and activity','Watch settings':'Watch Request Changes','Watch preview':'Review Local Watch','Remove watch':'Remove Local Watch'};
const summaries={Lookup:'Check a street-condition request or browse locally available requests.',Case:'Review the request details and the latest agency status.','Not found':'','Watches and activity':'See the street-condition requests you are watching and their local reminders.','Watch settings':'Choose the changes that should appear in your local activity.','Watch preview':'Review your selections before saving.','Remove watch':'Review the change before removing this watch.'};
function href(next=page){
 const q=new URLSearchParams();
 if(id)q.set('request',id);
 for(const [k,v] of Object.entries(filters))q.set(k,v);
 if(offset)q.set('offset',offset);
 if(['Watch settings','Watch preview'].includes(next)&&draft.length)q.set('changes',draft.join(','));
 const suffix=q.toString();
 return '#/'+routeNames[next]+(suffix?'?'+suffix:'');
}
function restoreRoute(){
 const [path,query]=location.hash.replace(/^#\/?/,'').split('?',2),q=new URLSearchParams(query);
 page=Object.keys(routeNames).find(k=>routeNames[k]===path)||'Lookup';id=q.get('request')||null;
 const status=q.get('status'),borough=q.get('borough'),caseId=q.get('case_id'),rawOffset=q.get('offset');
 offset=/^\d{1,4}$/.test(rawOffset??'')?Number(rawOffset):0;
 filters={...(caseId?{case_id:caseId.slice(0,64)}:{}),...(boroughs.includes(borough)?{borough}:{}),
  ...(['open','in_progress','closed','unknown'].includes(status)?{status}:{})};
 draft=(q.get('changes')||'').split(',').filter(v=>choices.includes(v));
}
function navigation(next,replace=false,viewState=null){
 page=next;const target=href(next);
 if(location.hash!==target)history[replace?'replaceState':'pushState'](viewState,'',target);
 else if(viewState)history.replaceState(viewState,'',target);
}
function navTo(next,message,options){
 navigation(next,options?.replace,options?.state??null);return show(next,message);
}
const has=n=>allowed.has('civic311.'+n);
const say=t=>{live.textContent=t};
const btn=(title,cb)=>el('button',{type:'button',onclick:()=>{if(!busy)Promise.resolve().then(cb).catch(e=>say(e.message));}},title);
async function req(url,body){
 const res=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json','X-Pale-CSRF':csrf??''},body:JSON.stringify(body)}:{});
 const j=await res.json();if(!res.ok)throw Object.assign(Error(j.error||'Cannot read sandbox.'),{known:true});return j;
}
async function call(n,args={}){
 if(!has(n))throw Object.assign(Error('This action is unavailable in the current access policy.'),{known:true});
 const j=await req('/api/call',{name:'civic311.'+n,arguments:args});
 if(!['ok','committed'].includes(j.status))throw Object.assign(Error(j.message||j.status),{known:true});
 return j;
}
function section(...items){const row=el('div',{class:'actions'},...items);return row}
function confirmation(panel,caption,operation,params,version,done,token){
 let args,finished=false;
 const error=el('p',{role:'alert',class:'form-error'});
 const action=btn(caption,async()=>{
  if(finished||token!==step||!panel.isConnected)return;
  args??={...params,expected_version:version,request_id:crypto.randomUUID()};
  busy=true;action.disabled=true;
  try{
   await call(operation,args);finished=true;busy=false;if(token===step&&panel.isConnected)await done();
  }catch(e){
   error.textContent=e.known?e.message:'No confirmation received. Retry the same request or refresh to verify the result.';
   finished=!!e.known;
  }finally{busy=false;action.disabled=finished;}
 });
 action.className='primary';panel.append(action,error);
}
const open=caseId=>{id=caseId;return navTo('Case')};
const select=(title,values,selected)=>el('select',{'aria-label':title},el('option',{value:''},'Any'),...values.map(v=>el('option',{value:v,...(v===selected?{selected:true}:{})},label[v]??(boroughs.includes(v)?boroughName(v):v))));
async function lookup(token){
 const r=await call('search_cases',{...filters,offset,limit:15});if(token!==step)return;
 if(filters.case_id&&!r.items.length){await navTo('Not found',undefined,{replace:true});return;}
 const field=el('input',{type:'text','aria-label':'Local case ID',value:filters.case_id??'',placeholder:'e.g. R202611-01'});
 const borough=select('Borough',boroughs,filters.borough),status=select('Status',['open','in_progress','closed','unknown'],filters.status);
 const submit=()=>{if(busy)return;
  filters=Object.fromEntries(Object.entries({case_id:field.value.trim(),borough:borough.value,status:status.value}).filter(([,v])=>v));offset=0;id=null;void navTo('Lookup');};
 const form=el('form',{class:'request-lookup'},el('label',{},'Local case ID',field),el('button',{type:'submit',class:'primary'},'Search cases'));
 const activeFilters=el('form',{class:'browse-filters'},el('h4',{},'Filter service requests'),
  el('label',{},'Borough',borough),el('label',{},'Status',status),
  el('button',{type:'submit',class:'primary'},'Apply filters'),
  el('button',{type:'reset'},'Clear filters'),
  el('p',{class:'muted'},'Browse by borough. Addresses and map coordinates are not included in this dataset.'));
 for(const which of [form,activeFilters])which.addEventListener('submit',e=>{e.preventDefault();submit()});
 activeFilters.addEventListener('reset',e=>{e.preventDefault();borough.value='';status.value='';submit()});
 const paging=section();
 if(offset>0)paging.append(btn('Previous cases',()=>{offset=Math.max(0,offset-15);return navTo('Lookup')}));
 if(r.next_offset!==null)paging.append(btn('Next cases',()=>{offset=r.next_offset;return navTo('Lookup')}));
 out.append(el('section',{class:'search-pane'},el('h3',{},'Check Service Request Status'),
  el('p',{},'Look up a service request by its local case ID.'),form),
  el('section',{class:'browse-pane','aria-label':'Browse service requests'},el('h3',{},'Browse Service Requests'),
   el('p',{},'Find local street-condition cases by borough and status.'),
   el('div',{class:'browse-grid'},activeFilters,
    el('section',{class:'results-pane','aria-label':'Matching service requests'},el('header',{class:'section-head'},el('h4',{},'Matching service requests'),el('p',{},r.total+' visible case(s)')),
     r.items.length?el('ul',{class:'results'},r.items.map(c=>el('li',{},el('div',{},el('strong',{},c.category),el('p',{},boroughName(c.borough)+' · '+date(c.created_at))),
      el('span',{class:'badge','data-status':c.status},label[c.status]??c.status),btn('Open '+c.case_id,()=>open(c.case_id))))):el('p',{class:'empty'},'No matching case.'),paging))));
}
const fact=(name,value)=>el('div',{class:'fact'},el('dt',{},name),el('dd',{},value));
const obsName={'derived-open-at-creation':'Derived at request creation','recorded-closure':'City-recorded closure date','capture-snapshot':'City source capture','synthetic-generated':'Synthetic fixture','scenario-event':'Scenario event'};
async function loadCase(token){
 if(!id){out.append(el('p',{class:'empty'},'Select a case from Lookup.'));return false;}
 const key=id;
 const [r,w]=await Promise.all([call('read_case',{id:key}),call('list_watches')]);if(token!==step)return false;
 return [r.item,w.items.find(x=>x.case_id===key),w.version];
}
async function caseView(token){
 const info=await loadCase(token);if(!info)return;
 const [c,current,version]=info;
 const row=el('div',{class:'request-actions'});
 if(has('save_watch'))row.append(btn(current?'Edit watch':'New watch',()=>{draft=current?[...current.change_types]:[];return navTo('Watch settings',undefined,{state:{expected:version}})}));
 if(current&&has('remove_watch'))row.append(btn('Remove watch',()=>navTo('Remove watch',undefined,{state:{expected:version}})));
 out.append(el('div',{class:'request-head'},el('div',{},el('p',{class:'kicker'},'Local service request'),el('h3',{},c.case_id+' · '+c.category)),row),
  el('dl',{class:'request-detail','aria-label':'Service request detail'},
   el('div',{class:'fact-row'},fact('Local request',c.case_id),fact('Last observed or updated',date(c.last_updated_at))),
   el('div',{class:'fact-row'},fact('Date reported',date(c.created_at)),fact('Recorded closure (source)',date(c.recorded_closed_at))),
   el('div',{class:'fact-row'},fact('Request status',el('span',{class:'badge','data-status':c.status},boroughName(c.borough)+' · '+label[c.status])),
    fact('Agency',c.agency?('Agency: '+c.agency):'Not observed')),
   el('div',{class:'fact-row'},fact('Problem',c.category),fact('Status basis',obsName[c.observation_basis]??'Not recorded')),
   el('div',{class:'fact-row'},fact('Problem details',c.descriptor??'Not recorded'),
    fact('Administrative update',c.admin_update_code?.replaceAll('_',' ')??'None visible'))),
  el('section',{class:'area'},el('h3',{},'Request area'),el('p',{},boroughName(c.borough)),
   el('p',{class:'muted'},'Street address and map are not included in this privacy-safe dataset.')));
 if(c.status==='closed')out.append(el('p',{class:'notice'},'Agency closure does not establish that the street was repaired.'));
 if(current)out.append(el('p',{class:'notice'},'Watching: '+current.change_types.map(x=>label[x]).join(', ')));
}
async function watchView(token){
 const info=await loadCase(token);if(!info)return;
 if(!has(page==='Remove watch'?'remove_watch':'save_watch')){
  out.append(el('p',{class:'empty'},'This action is unavailable in the current access policy.'),btn('Back to request',()=>navTo('Case')));return;
 }
 const [c,w,version]=info, expected=history.state?.expected??version;
 if(page==='Remove watch'){
  if(!w){out.append(el('p',{class:'empty'},'No active watch to remove.'),btn('Back to request',()=>navTo('Case')));return;}
  const panel=el('section',{class:'form-panel'},el('h3',{},'Remove watch for '+id+'?'),el('p',{},'Existing local activity will stay visible.'),btn('Keep watch',()=>navTo('Case')));
  out.append(panel);
  confirmation(panel,'Confirm removal','remove_watch',{id:w.watch_id},expected,()=>navTo('Case','Watch removed.',{replace:true}),token);return;
 }
 if(page==='Watch preview'){
  if(!draft.length){out.append(el('p',{class:'empty'},'No changes selected. Choose changes before previewing.'),btn('Back to watch settings',()=>navTo('Watch settings',undefined,{state:{expected}})));return;}
  const preview=el('section',{class:'form-panel'},el('h3',{},'Review watch for '+c.case_id),
    el('ul',{},draft.map(x=>el('li',{},label[x]))),el('p',{},'Local activity only. No message will be sent.'),
    section(btn('Back to watch settings',()=>navTo('Watch settings',undefined,{state:{expected}})),btn('Discard preview',()=>navTo('Case','Nothing saved.'))));
  out.append(preview);
  confirmation(preview,'Confirm watch','save_watch',{id:c.case_id,change_types:draft,...(w?{watch_id:w.watch_id}:{})},expected,()=>navTo('Case','Watch saved.',{replace:true}),token);return;
 }
 const checks=choices.map(x=>el('input',{type:'checkbox',value:x,'aria-label':label[x],...(draft.includes(x)?{checked:true}:{})}));
 const err=el('p',{role:'alert',class:'form-error'});
 const card=el('section',{class:'form-panel'},el('h3',{},'Watch settings for '+c.case_id),
  el('fieldset',{},el('legend',{},'Changes to watch'),...checks.map(x=>el('label',{class:'choice'},x,label[x.value]))),
  err);
 function readDraft(){return checks.filter(x=>x.checked).map(x=>x.value)}
 for(const check of checks)check.addEventListener('change',()=>{draft=readDraft();history.replaceState({expected},'',href());err.textContent=''});
 const preview=btn('Preview watch',()=>{
  draft=readDraft();
  if(!draft.length){err.textContent='Select at least one change.';return;}
  if(w&&w.change_types.length===draft.length&&w.change_types.every(x=>draft.includes(x))){err.textContent='Choose a different set of changes to update this watch.';return;}
  return navTo('Watch preview',undefined,{state:{expected}});
 });
 preview.className='primary';card.append(section(btn('Discard preview',()=>navTo('Case','Nothing saved.')),preview));out.append(card);
}
async function dashboard(token){
 const w=await call('list_watches'),a=await call('list_activity');if(token!==step)return;
 const active=el('section',{class:'activity-block'},el('h3',{},'Your watches'));out.append(active);
 if(!w.items.length)active.append(el('p',{class:'empty'},'No active watches.'));
 else active.append(el('ul',{class:'watches'},w.items.map(x=>el('li',{},el('span',{},x.change_types.map(y=>label[y]).join(', ')),btn('Open '+x.case_id,()=>open(x.case_id))))));
 const activity=el('section',{class:'activity-block'},el('h3',{},'Local reminders'));out.append(activity);
 if(!a.items.length)activity.append(el('p',{class:'empty'},'No local reminders.'));
 else for(const x of a.items){
  const card=el('section',{class:'reminder'},el('h4',{},x.case_id+' · '+label[x.change_type]),el('p',{},x.message),el('p',{},date(x.at)));
  if(x.acknowledged_at)card.append(el('p',{},'Acknowledged'));
  else if(has('ack_activity'))confirmation(card,'Acknowledge '+x.case_id,'ack_activity',{id:x.activity_id},a.version,()=>show('Watches and activity','Reminder acknowledged.'),token);
  activity.append(card);
 }
}
function notFound(){
 out.append(el('section',{class:'not-found'},el('p',{class:'notice'},'No matching case.'+(filters.case_id?' The local request '+filters.case_id+' was not found.':'')),
  btn('Try again',()=>{delete filters.case_id;offset=0;return navTo('Lookup')})));
}
async function show(next=page,message){
 page=next;const token=++step;
 for(const b of nav.querySelectorAll('[data-page]')){
  if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  if(b.dataset.page==='Case'){b.disabled=!id;b.title=id?'Selected request':'Choose a request from Lookup first.';}
 }
 heading.textContent=titles[page];lead.textContent=summaries[page];lead.hidden=!lead.textContent;root.dataset.route=routeNames[page];
 out.replaceChildren();say('Reading local state…');
 try{await (next==='Lookup'?lookup(token):next==='Case'?caseView(token):next==='Not found'?notFound():next==='Watches and activity'?dashboard(token):watchView(token));if(token===step)say(message??'Workspace state loaded.');}
 catch(e){if(token===step){say(e.message);out.append(el('p',{role:'alert'},e.message));}}
}
async function init(){
 const access=new URLSearchParams(location.hash.slice(1)).get('access');
 if(access){const destination=new URLSearchParams(location.hash.slice(1)).get('route');history.replaceState(null,'',location.pathname+(destination?.startsWith('/')?'#'+destination:'#/lookup'));({csrf}=await req('/session',{token:access}));}
 else ({csrf}=await req('/session'));
 allowed=new Set((await req('/api/tools')).tools.map(x=>x.name));
 restoreRoute();
 nav.replaceChildren(...['Lookup','Case','Watches and activity'].map(n=>{const b=btn(n,()=>navTo(n));b.dataset.page=n;return b}),btn('Refresh',()=>show()));
 addEventListener('popstate',()=>{restoreRoute();void show()});
 await show();
}
init().catch(e=>say(e.message));
