import {el,download,transfer} from '/shared/client.js';
import {renderMap} from '/map.js';
const root=document.querySelector('#app'),T='permitsf.';
let csrf,tools=new Set(),catalog=[],catalogInfo=null,session={signed_in:false},version=null,notice=null,busy=false,renderId=0,lastRoute='',workspace=null;
const receipts=new Map(),renderedApplications=new Map();let localChallenge=null;
const draftMemory=new Map(),scrollMemory=new Map();let lastURL='',navIntent='fresh',pointerClick=null,transitionGuard=null;
const privateAuthRoute=()=>['/login','/sign-up','/verify','/forgot-password','/reset-password'].includes(location.pathname);
function rememberForm(key=lastURL||urlHere()){
 if(!key||privateAuthRoute()||/^\/(login|sign-up|verify|forgot-password|reset-password)(?:[/?]|$)/.test(key))return;
 const values={};
 for(const n of document.querySelectorAll('main input[name],main textarea[name],main select[name]')){
  if(['file','password','hidden'].includes(n.type)||['code','resend_email'].includes(n.name))continue;
  values[n.name]=n.type==='checkbox'?n.checked:n.value;
 }
 if(Object.keys(values).length)draftMemory.set(key,values);
 if(draftMemory.size>40)draftMemory.delete(draftMemory.keys().next().value);
}
function restoreForm(key){
 if(privateAuthRoute())return;const values=draftMemory.get(key);if(!values)return;
 for(const n of document.querySelectorAll('main input[name],main textarea[name],main select[name]')){
  if(!Object.hasOwn(values,n.name)||['file','password','hidden'].includes(n.type)||['code','resend_email'].includes(n.name))continue;
  if(n.type==='checkbox')n.checked=Boolean(values[n.name]);else n.value=values[n.name];
 }
}
function protectTransition(){
 if(pointerClick&&performance.now()-pointerClick.at<800)transitionGuard={...pointerClick,until:performance.now()+1700};
}
document.addEventListener('click',e=>{
 if(e.detail<=0||e.button!==0)return;
 const control=e.target.closest('button,a,input[type=submit],summary');
 if(!control)return;
 const guard=transitionGuard;
 if(guard&&performance.now()<guard.until&&Math.hypot(e.clientX-guard.x,e.clientY-guard.y)<=14){
   e.preventDefault();e.stopImmediatePropagation();return;
 }
 pointerClick={at:performance.now(),x:e.clientX,y:e.clientY};
},true);
// Actual edits identify new deliberate intent, not a duplicate physical tap.
document.addEventListener('input',e=>{if(e.isTrusted&&e.target.matches('input,textarea,select'))transitionGuard=null;},true);

const SV=()=>catalog.flatMap(d=>d.services.map(s=>({...s,group:d})));
const svc=id=>SV().find(s=>s.id===id);
const permitTitle=a=>svc(a.service_id)?.title??a.service_id;
const btn=(copy,{kind='',onclick,disabled=false,type='button',aria=null}={})=>el('button',{class:'button '+kind,type,onclick,disabled:disabled||false,'aria-label':aria},copy);
const link=(href,label,classes='',extra={})=>el('a',{href,class:classes,...extra},label);
const info=(copy,tone='')=>el('div',{class:'notice '+tone,role:tone==='error'?'alert':null},copy);
const empty=(heading,description='')=>el('div',{class:'empty'},el('strong',{},heading),description?el('p',{},description):null);
const shortDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/Los_Angeles'});
const shortTime=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles'});
const usdFormat=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const showDate=s=>{if(!s)return '—';const x=new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(s)?s:s.slice(0,10)+'T12:00:00-08:00');return Number.isNaN(+x)?'—':shortDate.format(x);};
const money=c=>usdFormat.format(c/100);
const localSlot=s=>s?showDate(s.start)+', '+shortTime.format(new Date(s.start))+'–'+shortTime.format(new Date(s.end))+' Pacific':'—';
const disp={draft:'Draft',submitted:'Submitted',under_review:'Under review',changes_requested:'Changes requested',fee_due:'Payment due',issued:'Issued',withdrawn:'Withdrawn',closed:'Closed',authorized:'Authorized',report_ready:'Report ready',guidance_ready:'Guidance ready',scheduled:'Scheduled',cancelled:'Cancelled'};
const tag=s=>el('span',{class:'status-tag '+(['issued','Complete','Active - Issued','scheduled','authorized','report_ready','guidance_ready'].includes(s)?'issued':['fee_due','under_review','changes_requested','Active - Not Issued'].includes(s)?'attention':['withdrawn','Stopped','cancelled'].includes(s)?'closed':'')},disp[s]??(typeof s==='string'?s[0]?.toUpperCase()+s.slice(1):s));
const field=(label,input,hint='')=>el('label',{class:'field'},el('span',{},label),input,hint?el('small',{},hint):null);
const input=(name,attrs={})=>el('input',{name,...attrs});
const legend=(label,value)=>el('div',{},el('dt',{},label),el('dd',{},value||'—'));
const cards=pairs=>el('div',{class:'metric-tiles'},pairs.map(([key,value])=>el('div',{class:'metric'},el('small',{},key),el('p',{},value??'—'))));
const navEntries=[['/dashboard','Dashboard'],['/dashboard/messages','Messages'],['/dashboard/profile','Profile'],['/dashboard/records','Applications'],['/dashboard/projects','Projects'],['/dashboard/docs','Permits & Docs'],['/dashboard/payments','Payments'],['/dashboard/inspections','Inspections']];
function addrUrl(r){return '/locations/'+encodeURIComponent(r.id);}
function searchUrl(obj){
 const u=new URLSearchParams(Object.entries(obj).filter(([,v])=>v!==''&&v!==undefined&&v!==null));return '/search'+(u.size?'?'+u:'');
}
function table(columns,rows){
 if(!rows.length)return empty('Nothing to show yet');
 return el('div',{class:'table-wrap'},el('table',{},el('thead',{},el('tr',{},columns.map(c=>el('th',{scope:'col'},c)))),
  el('tbody',{},rows.map(r=>el('tr',{},r.map(x=>el('td',{},x)))))));
}
function heading(title,subtitle=''){return el('header',{},el('h1',{},title),subtitle?el('p',{class:'lede'},subtitle):null);}
function bread(...pieces){return el('nav',{class:'breadcrumb breadcrumbs','aria-label':'Breadcrumb'},pieces.flatMap((p,i)=>[i?' / ':null,Array.isArray(p)?link(p[0],p[1],'bread-link'):el('span',{'aria-current':i===pieces.length-1?'page':null},p)]));}
function frame(content,{cls='container page'}={}){return el('main',{id:'main-content',class:cls},content);}
function setNotice(text,tone='success'){
 const next={text,tone};notice=next;
 if(tone==='success')setTimeout(()=>{if(notice===next){notice=null;tip();}},5000);
}
function error(e){setNotice(e.message||String(e),'error');}
function tip(){const prev=document.getElementById('global-status');prev?.remove();if(notice){const n=info(notice.text,notice.tone);n.id='global-status';n.classList.add('toast');n.setAttribute('aria-live','polite');document.querySelector('.topbar')?.after(n);}}
function may(op){return tools.has(T+op);}
function readonly(){return info('This run is read-only. Open a sandbox run to perform local account actions.','warning');}
function controlsLink(href,label){return link(href,label,'button');}
async function request(url,method='GET',body){
 const res=await fetch(url,{method,headers:method==='POST'?{'Content-Type':'application/json','X-Pale-CSRF':csrf??''}:{},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const json=await res.json();if(!res.ok)throw Object.assign(Error(json.error||'The portal is unavailable.'),{transport:true,status:res.status});return json;
}
async function call(op,args={}){
 const out=await request('/api/call','POST',{name:T+op,arguments:args});
 if(!['ok','committed'].includes(out.status))throw Object.assign(Error(out.message||'Operation could not be completed.'),{code:out.status});
 if(out.version&&(!version||out.version.epoch>version.epoch||(out.version.epoch===version.epoch&&out.version.revision>=version.revision))) version=out.version;
 return out;
}
async function write(op,args={},success='Changes saved.',go=null){
 if(busy)return null;
 protectTransition();rememberForm();
 if(!may(op)){error(Error('This action is unavailable in the current run.'));tip();return null;}
 busy=true;root.setAttribute('aria-busy','true');
 const fp=op+JSON.stringify(args),prior=receipts.get(fp),shown=op==='application.update'?structuredClone(renderedApplications.get(args.id)??workspace?.applications?.find(a=>a.id===args.id)??null):null;
 let packet=prior??{...args,expected_version:structuredClone(version),request_id:'permit-web-'+crypto.randomUUID()};
 receipts.set(fp,packet);
 try{
  let out;
  try{out=await call(op,packet);}catch(e){
   if(e.transport||e instanceof TypeError){out=await call(op,packet);}
   else if(e.code==='stale_version'&&shown){
     // A definitive stale result did not commit. Refresh the exact reviewed draft, not merely the global revision.
     // If another action changed only an unrelated record, continue this already-authorized edit once with
     // the same request ID and the newly observed version. Genuine draft changes remain explicit.
     const {application:current}=await call('application.get',{id:args.id});
     if(JSON.stringify(current)!==JSON.stringify(shown))throw e;
     packet={...packet,expected_version:structuredClone(version)};
     receipts.set(fp,packet);out=await call(op,packet);
   }else throw e;
  }
  receipts.delete(fp);draftMemory.delete(urlHere());
  if(op.startsWith('account.')&&out.session)session=out.session;
  if(out.local_code)localChallenge=out.local_code;
  if(['account.verify','account.recovery_finish','account.sign_out'].includes(op))localChallenge=null;
  if(success)setNotice(typeof success==='function'?success(out):success);
  await move(typeof go==='function'?go(out):go??urlHere(),true,true);
  return out;
 }catch(e){
  if(e.code){receipts.delete(fp);}
  if(e.code==='stale_version'){error(Error('The current record or account state changed after this page was read. This attempt was not applied. Your entries are kept; review the refreshed information before trying again.'));await render();}
  else {error(e);tip();}
  return null;
 }finally{busy=false;root.removeAttribute('aria-busy');}
}
function urlHere(){return location.pathname+location.search;}
async function move(url,replace=false,keepNotice=false){
 if(!url.startsWith('/')||url.startsWith('//'))return;
 const before=urlHere();if(!keepNotice){rememberForm(before);notice=null;}
 if(url!==before){scrollMemory.set(before,scrollY);navIntent='navigate';history[replace?'replaceState':'pushState']({},'',url);}
 await render();
}
function confirmBox(title,body,action,label='Confirm',danger=false){
 protectTransition();
 const d=el('dialog',{'aria-label':title},el('h2',{},title),el('p',{},body),
  el('div',{class:'actions'},btn('Go back',{onclick:()=>d.close()}),btn(label,{kind:danger?'danger':'primary',onclick:()=>{d.close();void action();}})));
 d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();
}
function header(){
 const nav=el('nav',{class:'nav','aria-label':'Main navigation'},
  session.signed_in?link('/dashboard','My Account','',{'aria-current':location.pathname.startsWith('/dashboard')?'page':null}):null,
  link('/search','Search Public Records','',{'aria-current':location.pathname==='/search'?'page':null}),
  session.signed_in?el('details',{class:'profile-menu'},el('summary',{},'You'),el('div',{class:'profile-panel'},link('/dashboard/profile','Your profile'),btn('Sign out',{disabled:!may('account.sign_out'),onclick:()=>write('account.sign_out',{},'Signed out of the local account.','/')}))):
   [link('/login','Login'),link('/sign-up','Sign Up')]);
 return el('header',{class:'topbar'},el('div',{class:'container'},link('/',[el('span',{class:'seal','aria-hidden':'true'},'SF'),el('span',{},'City and County of San Francisco, CA')],'brand'),nav));
}
function footer(){return el('footer',{},el('div',{class:'container'},el('div',{class:'footer-grid'},
 el('div',{},el('strong',{},'City and County of San Francisco, CA'),el('p',{class:'muted'},'PermitSF · Digital permitting')),
 el('nav',{class:'footer-nav','aria-label':'Your profile'},el('strong',{},'Your Profile'),session.signed_in?null:link('/sign-up','Sign Up'),link('/dashboard/records','Your Records')),
 el('nav',{class:'footer-nav','aria-label':'Resources'},el('strong',{},'Resources'),link('/search','Search Public Records'),link('/claimRecord','Claim a Record'),el('span',{class:'footer-disabled','aria-disabled':'true',title:'Employee access is not part of the public workspace'},'Employee Login (not available here)'))),
 el('p',{class:'footer-bottom'},'Offline local workspace. Not an official City or OpenGov service. Do not enter personal data or credentials.')));}
function paint(content,{focus=false}={}){
 root.replaceChildren(header(),content,footer());tip();
 if(focus){const h=root.querySelector('main h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
}
const imageName={dbi:'building',electrical:'electrical',plumbing:'plumbing',fire:'fire',events:'events'};
const photo=d=>el('img',{src:'/images/'+imageName[d.id]+'.jpg',alt:''});
function home(){
 const q=input('service',{type:'search','aria-label':'Search for a service',placeholder:'Search for something like “Fire alarm permit” or “Electrical permit (standard)”',autocomplete:'off'});
 const suggestion=el('ul',{class:'suggestions','aria-label':'Matching services'});
 const matches=()=>SV().filter(s=>s.title.toLowerCase().includes(q.value.trim().toLowerCase()));
 q.addEventListener('input',()=>{suggestion.replaceChildren(...(q.value.trim()?matches().map(s=>el('li',{},link(serviceURL(s),s.title))):[]));});
 const box=el('form',{onsubmit:e=>{e.preventDefault();const m=matches();if(q.value.trim()&&m.length)void move(serviceURL(m[0]));else if(q.value.trim())suggestion.replaceChildren(el('li',{},info('No services match your search.')));}},
  el('span',{class:'search-icon','aria-hidden':'true'},'⌕'),q,suggestion);
 return frame([el('section',{class:'hero'},el('div',{class:'container'},el('h1',{},'Welcome to the PermitSF portal'),el('p',{},'Digital permitting services for San Francisco.'),box)),
  el('section',{class:'container section'},el('h2',{},'Discover Online Services'),el('p',{},'Choose below to browse services by department'),
    el('div',{class:'card-grid'},catalog.map(d=>link(departmentURL(d),[photo(d),el('div',{class:'department-inner'},el('h3',{},d.title),el('p',{},d.services.slice(0,2).map(s=>s.title).join(', ')+(d.services.length>2?' + '+(d.services.length-2)+' more':'')),el('strong',{},'Explore  ›'))],'department-card'))))],{cls:'home'});
}
const CATS={dbi:'1082',electrical:'1087',plumbing:'1088',fire:'1081',events:'1083'};
function departmentURL(d){return '/categories/'+CATS[d.id];}
function serviceURL(s){return new URL(s.reference).pathname;}
const departmentCopy={
 dbi:['Find online building inspection permits for common property work, including roof covering, replacement doors, siding and windows, signs, and qualifying kitchen or bathroom remodels. The service you choose depends on the scope of your project.','Contractor authorization and building permits have different purposes. Review the individual service instructions to determine the required applicant role, documents, project conditions and any separate permit process.'],
 electrical:['Select the permit appropriate to the electrical work at your property or to a utility installation without a standard street address. Solar photovoltaic systems and energy storage have a separate service.','Review the work classification, required documents and contractor eligibility before starting an application. Related building permits and approvals may be needed for some installations.'],
 plumbing:['Pipe installation or replacement for water, gas, ventilation, heating and cooling commonly requires a plumbing or mechanical permit, particularly where work passes through walls or below ground. Check the City’s plumbing-code exemptions for your project.','The correct contractor qualification depends on the work being undertaken. The California classifications relevant to plumbing or mechanical work may include C4, C16, C20, C36, C54, D34, B or A; scope restrictions still apply.'],
 fire:['Fire safety services include obtaining water flow information and permits for alarm and sprinkler systems. Select a service based on the equipment, coverage, and type of information or approval needed.','The water flow information request is not a construction permit. Separate project, related permit, plan and review requirements may apply to each fire service.'],
 events:['Organizing an event can involve different city departments and approval requirements, particularly when the event takes place in a public space or affects streets and surrounding properties.','Start with the intake form to identify the relevant approvals. Some special event permit services remain on separate official City pages rather than through this portal.']
};
function categoryDescription(d){
 const service=d.services[0],href=serviceURL(service);
 if(d.id==='plumbing')return [
  el('p',{},'A plumbing or mechanical permit is generally needed before cutting or replacing pipes carrying ',el('strong',{},'water, gas, heated or cooled air'),', particularly when they will be concealed or underground. Review the specific work category under the ',link(href,'plumbing and mechanical permit'),'.'),
  el('p',{},'Applicable California contractor classifications include ',el('strong',{},'C4, C16, C20, C36, C54, D34, B and A'),'. The permitted scope depends on the license classification and work involved. For kitchen or bathroom remodeling, see the ',link(serviceURL(SV().find(x=>x.id==='kitchen-bath')),'kitchen and bath permit'),'.'),
  el('p',{class:'category-related'},'Already have a permit? ',link('/search?mode=records','Search public records'),' or review ',link('/dashboard/records','your applications'),'.')
 ];
 if(d.id==='events')return [
  el('p',{},'Special events bring people together in San Francisco streets and neighborhoods. Use the ',link(href,'special event intake form'),' to identify the approvals needed for a ',el('strong',{},'safe and organized event'),'.'),
  el('p',{},'The intake is guidance, not an issued permit. Some events require separate approvals from other city departments; events on park property may follow a different process. ',el('strong',{},'Do not submit a live request here.'),' Review the ',link(href,'intake requirements'),' first.'),
  el('p',{class:'category-related'},'Already started? Visit ',link('/dashboard/records','your applications'),' or ',link('/dashboard/messages','messages'),'.')
 ];
 return (departmentCopy[d.id]??[d.summary]).map(t=>el('p',{},t));
}
function category(id){
 const d=catalog.find(x=>x.id===id||CATS[x.id]===id);if(!d)return unavailable();
 return frame([el('header',{class:'department-banner '+d.id},el('div',{class:'reference-width'},heading(d.title))),
   el('section',{class:'reference-width category-body '+(d.services.length===1?'category-single '+d.id:'')},
    el('div',{class:'category-description'},categoryDescription(d)),
    el('h2',{},'Apply Online'),el('div',{class:'category-list'},d.services.map(s=>el('article',{class:'catalog-service-row'},
      el('div',{},el('h3',{},s.title),el('p',{},s.summary)),link(serviceURL(s),'Select','button primary',{'aria-label':'Select '+s.title})))) )],{cls:'category-shell'});
}
const resultType={permit:'Permit application',authorization:'Contractor authorization',report:'Information request',guidance:'Special event intake'};
function summaries(s,x){return s.fields.flatMap(f=>x.extra?.[f.key]===undefined?[]:[legend(f.label,String(x.extra[f.key]))]);}
function serviceInput(f,x){
 const attrs={name:'extra_'+f.key,id:'extra-'+f.key,required:f.required};
 const value=x.extra?.[f.key]??'';
 if(f.type==='select')return el('select',attrs,el('option',{value:''},'Select an option'),f.options.map(y=>el('option',{value:y,selected:y===value},y)));
 return input(attrs.name,{...attrs,value,...(f.type==='integer'?{type:'number',step:1,min:f.min,max:f.max}:f.type==='date'?{type:'date'}:{maxlength:160})});
}
const publicServiceGuidance={
 '6430':[
  ['All projects require building and equipment information', ['Building construction, occupancy classification and existing use','Counts of initiating devices, notification equipment and control or power units','Fire-alarm plan files','Associated building permit numbers']],
  ['New installations also require', ['System coverage in square feet','Fire alarm control units and remote annunciator panels','Counts of detectors, strobes, speakers and other fixtures','Architectural reference plans']]],
 '6431':[
  ['Application information', ['Building construction, occupancy classification and existing use','Sprinkler or suppression plan files','Associated building permits','Recent AUC fixture-count form when an underground combination water meter is used']],
  ['Installing or expanding a system', ['Water-flow report information and hydraulic calculations','Sprinkler system coverage in square feet','Sprinkler heads and standpipes','Fire pumps and underground water supplies','Street mains used by the system']]],
 '6471':[
  ['For the water-flow information request', ['Project address and cross streets','Street used for the planned sprinkler water connection','Whether the hydrant is on city, private, state or federal property','Applicant role: owner, architect, designer or contractor','Building stories, construction and occupancy']],
  ['After you apply', ['The department searches for relevant tests and records for the requested property.','If an applicable nearby test was performed within the last twelve months, it can adjust the analysis to the property and return a report.','Otherwise a field-flow test may be required, with a separate fee and a report once completed.']]]
};
function serviceGuidance(s){
 const key=serviceURL(s).split('/').at(-1),groups=publicServiceGuidance[key];
 if(!groups)return [el('p',{class:'service-summary'},s.summary),el('h2',{},'What to have ready'),el('ul',{},s.requirements.map(x=>el('li',{},x))),
  el('p',{class:'eligibility'},s.kind==='permit'?'Check the eligibility and document requirements before starting. Work outside this scope may require a different permit process.':'This service does not issue a construction permit.'),
  el('h2',{},'About this service'),el('p',{},resultType[s.kind]+'.'),el('p',{class:'muted'},'Use the official City portal for current eligibility and live filing requirements. This workspace is offline.')];
 const isWater=key==='6471';
 const list=([title,items])=>el('div',{class:'guidance-group'},el('p',{class:'guidance-label'},title),el('ul',{},items.map(x=>el('li',{},x))));
 return isWater
  ?[el('p',{},'Fire Department water-flow information is needed for many sprinkler, standpipe and site permit applications.'),list(groups[0]),el('p',{},'Records analysis takes at least ten business days. Where a field-flow test is necessary, allow at least five additional business days.'),el('p',{},'The report is informational and does not authorize construction.'),el('h2',{},'After you apply'),el('div',{class:'water-outcomes'},groups[1][1].map(x=>el('p',{},x))),el('p',{class:'muted'},'This offline workspace uses simulated reports and fees only.')]
  :[...groups.map(list),key==='6431'?el('p',{},'Fire-alarm monitoring of the sprinkler system requires the separate ',link(serviceURL(SV().find(x=>serviceURL(x).endsWith('/6430'))),'fire alarm permit'),'.'):el('p',{},'The City’s administrative guidance describes alarm and signaling system plan requirements.'),el('p',{class:'muted'},'See the published service requirements for current filing guidance. This offline workspace never sends applications to the City.'),el('aside',{class:'revision-note'},el('strong',{},'Revisions to an existing permit: '),'Online-issued permits use the online revision route. A permit originally filed on paper generally requires a paper revision.')];
}
function service(id){
 const s=svc(id)??SV().find(e=>serviceURL(e).split('/').at(-1)===id);if(!s)return unavailable();
 const canonical=serviceURL(s),special=Boolean(publicServiceGuidance[canonical.split('/').at(-1)]);
 return frame(el('div',{class:'reference-width service-layout'+(special?' detailed-service detail-'+canonical.split('/').at(-1):'')},
 el('section',{class:'service-copy'},bread(['/','Home'],[departmentURL(s.group),s.group.title],s.title),heading(s.title),...serviceGuidance(s)),
 el('aside',{class:'service-apply'},session.signed_in?mButton('Apply Online','application.start',{service_id:s.id},'primary','Local draft created.',o=>'/dashboard/records/'+o.application.id+'/edit'):
  link('/login?next='+encodeURIComponent(canonical),'Apply Online','button primary'),
  el('p',{},'Start an application locally; applications are never sent to the City.'),
  link(searchUrl({mode:'records',q:s.title}),'Look up public records'))),{cls:'service-page'});
}
function mButton(label,op,args,kind='',success,go){
 return btn(label,{kind,disabled:!may(op),onclick:()=>write(op,args,success,go)});
}
function recordTable(rows,compact=false){
 return table(compact?['Record #','Record Type','Status']:['Record #','Record Type','Location','Status','Created'],
 rows.map(r=>[link('/records/'+encodeURIComponent(r.id),r.number),r.type,...(compact?[]:[r.address?link(addrUrl(r),r.address):'—']),tag(r.status),...(compact?[]:[showDate(r.filed_at)])]));
}
function paging({total,page,page_size},href){
 const pages=Math.max(1,Math.ceil(total/page_size));if(pages<=1)return null;
 return el('nav',{class:'pag','aria-label':'Result pages'},
  page>1?link(href(page-1),'Previous','button'):null,el('span',{},'Page '+page+' of '+pages),
  page<pages?link(href(page+1),'Next','button'):null);
}
async function publicSearch(params,token){
 const mode=params.get('mode')==='records'?'records':'locations',q=(params.get('q')??'').slice(0,50),scope=params.get('scope')==='legacy'?'legacy':'observed',page=Math.min(50000,Math.max(1,Number(params.get('page'))||1)),type=params.get('type')??'',status=params.get('status')??'',rawYear=params.get('year')??'',year=['2025','2026'].includes(rawYear)?rawYear:'';
 const query={query:q,mode,scope,page,page_size:20,...(type?{type}:{}),...(status?{status}:{}),...(year?{year}:{})};
 const title=mode==='locations'?'Search for an address':'Search for a record';
 const form=el('form',{class:'search-form',role:'search'});
 const box=input('q',{type:'search',value:q,placeholder:mode==='locations'?'Search for an address… (2–50 characters)':'Search for a record… (2–50 characters)','aria-label':title,autocomplete:'off',maxlength:50});
 const suggestions=el('ul',{class:'suggestions public-suggestions','aria-label':'Search suggestions'});
 const legacy=el('input',{type:'checkbox',name:'legacy',checked:scope==='legacy'});
 const choices=scope==='legacy'?catalogInfo.legacy_types:SV().map(s=>s.title).sort();
 const filters=mode==='records'?el('div',{class:'search-controls'},
  field('Record type',el('select',{name:'type','aria-label':'Record type'},el('option',{value:''},'All types'),choices.map(s=>el('option',{value:s,selected:s===type},s)))),
  field('Status',el('select',{name:'status','aria-label':'Status'},el('option',{value:''},'All statuses'),(scope==='legacy'?catalogInfo.legacy_statuses:['Complete','Active - Issued','Active - Not Issued','Stopped','Inactive']).map(s=>el('option',{value:s,selected:s===status},s)))),
  field('Year',el('select',{name:'year','aria-label':'Year'},el('option',{value:''},'All years'),(scope==='legacy'?['2025','2026']:['2026']).map(y=>el('option',{value:y,selected:y===year},y))))):null;
 const columns=el('div',{class:'search-control'},form,suggestions);
 form.append(field(title,box),btn('Search',{kind:'primary',type:'submit'}));
 const options=el('div',{class:'search-controls'},el('label',{class:'checkline'},legacy,'Search legacy DBI Building Permits (2025–January 2026)'),filters);
 form.addEventListener('submit',e=>{e.preventDefault();void move(searchUrl({mode,q:box.value.trim(),scope:legacy.checked?'legacy':null,type:legacy.checked!==(scope==='legacy')?'':filters?.querySelector('[name=type]').value??'',status:legacy.checked!==(scope==='legacy')?'':filters?.querySelector('[name=status]').value??'',year:legacy.checked!==(scope==='legacy')?'':filters?.querySelector('[name=year]').value??''}));});
 for(const n of options.querySelectorAll('input,select'))n.addEventListener('change',()=>{form.requestSubmit();});
 let timer,seq=0;
 box.addEventListener('input',()=>{
  clearTimeout(timer);const i=++seq,s=box.value.trim();suggestions.replaceChildren();if(s.length<2)return;
  timer=setTimeout(async()=>{
   try{
    const source=legacy.checked?'legacy':'observed',args={mode,scope:source,page_size:20};
    const r=await call('records.search',{query:s,...args});
    let records=r.records;
    const number=s.match(/^([a-z]+)-(\d{2})-(\d+)$/i);
    if(mode==='records'&&source==='observed'&&number&&records.length<20){
     const [sameNumber,samePrefix]=await Promise.all([call('records.search',{query:number[2]+' '+number[3],...args}),call('records.search',{query:number[1]+' '+number[2],...args})]);
     const unique=new Map();
     for(const x of [...records,...sameNumber.records.filter(x=>x.number.toLowerCase().endsWith('-'+number[2]+'-'+number[3])),...samePrefix.records.filter(x=>x.number.toLowerCase().startsWith(number[1].toLowerCase()+'-'+number[2]+'-'))])if(!unique.has(x.id))unique.set(x.id,x);
     records=[...unique.values()].slice(0,20);
    }
    if(i!==seq||renderId!==token||document.activeElement!==box)return;
    suggestions.replaceChildren(...(mode==='records'?records.map(x=>el('li',{},link('/records/'+x.id,[el('span',{class:'result-number'},'Record '+x.number),el('span',{class:'result-type'},x.type)],'',{'aria-label':x.number+' · '+x.type}))):r.locations.map(x=>el('li',{},link('/locations/'+x.id,x.address)))));
   }catch{}
  },250);
 });
 form.addEventListener('keydown',e=>{if(e.key==='Escape'){seq++;suggestions.replaceChildren();}});
 const tabs=el('nav',{class:'tabs','aria-label':'Public look-up type'},['locations','records'].map(m=>link(searchUrl({q,mode:m,scope:scope==='legacy'?'legacy':null}),m==='locations'?'Locations':'Records','',{'aria-current':m===mode?'true':null})));
 let results=null;
 if(q.trim().length>1||type||status||year){
  const out=await call('records.search',query);
  const count=el('p',{class:'muted'},out.total.toLocaleString('en-US')+' '+(mode==='locations'?'locations':'records')+' found');
  const t=mode==='records'?recordTable(out.records):table(['Street Address','ZIP','Records'],out.locations.map(r=>[link('/locations/'+r.id,r.address),r.postal_code??'—',r.record_count]));
  results=el('section',{'aria-label':'Search results'},count,out.total?t:empty('No matches','Try a shorter address or another record number.'),
   paging(out,p=>searchUrl({q,mode,page:p,scope:scope==='legacy'?'legacy':null,type,status,year})));
 }else if(q)results=info('Enter at least two characters.');
 const extras=el('details',{class:'lookup-options',open:scope==='legacy'||Boolean(type)||Boolean(status)||Boolean(year)},el('summary',{},'Search filters and historical data'),options);
 const help=mode==='locations'&&!q?el('div',{class:'lookup-help'},el('p',{},'Enter a ',el('strong',{},'street number and street name'),' to find a location. Select a matching address to see its associated records.'),el('p',{},'Know the permit number? Use ',link(searchUrl({mode:'records'}),'record-number search'),' instead. To look up an earlier Building Permit, open ',el('strong',{},'Search filters and historical data'),'.')):null;
 return frame(el('section',{class:'searchbox reference-width'},heading('Search for public records','Look up an address or a record to see activity and information.'),
  el('div',{class:'search-tools'},tabs,columns,extras,help,rawYear&&!year?info('Choose a valid year: 2025 or 2026.','warning'):null,scope==='legacy'?info(catalogInfo.legacy_record_count===0?'The historical source snapshot is newer than this local scenario.':'Historical DBI Building Permits · DataSF. These records precede PermitSF and use their original DBI record numbers.'):catalogInfo?.public_record_count===0?info('The public catalogue snapshot is newer than this local scenario.','warning'):null,results)),{cls:'lookup-page'});
}
async function publicRecord(id,params,token){
 const r=(await call('records.get',{id})).record;
 const files=params.get('tab')==='files',url='/records/'+encodeURIComponent(id);
 const map=r.address?el('div',{class:'record-map','aria-label':'Record location map'},el('p',{role:'status'},'Loading offline map…')):null;
 if(map)setTimeout(()=>void renderMap(map,r.address,()=>call('records.map',{id}),()=>renderId===token&&map.isConnected),0);
 const steps=[['Created',r.filed_at],['Issued',r.issued_at],['Completed',r.completed_at],['Expires',r.expires_at]];
 const timeline=el('section',{class:'record-timeline','aria-label':'Record timeline'},el('h2',{},'Timeline'),
  el('ol',{class:'timeline-horizontal'},steps.map(([label,date])=>el('li',{class:date?'known':''},el('span',{class:'timeline-dot','aria-hidden':'true'},date?'✓':'○'),el('strong',{},label),el('small',{},showDate(date))))));
 const docs=el('section',{class:'panel record-documents'},el('h2',{},'Documents'),
  r.issued_as?el('div',{class:'item-line'},el('div',{},el('strong',{},r.issued_as),el('p',{class:'muted'},'Issued '+showDate(r.issued_at))),
   btn('Download unavailable',{disabled:true,aria:'Download unavailable: the source export contains document metadata, not the original file'})):empty('No issued document metadata in this snapshot'),
  el('p',{class:'muted'},'No public document files are included in this snapshot. The DataSF export contains record metadata, not legal document bytes.'));
 const details=el('section',{class:'panel'},el('h2',{},'Record information'),el('dl',{class:'profile-dl'},legend('Application type',r.application_type),legend('Issued as',r.issued_as),
    legend('Construction valuation',r.valuation===null?null:usdFormat.format(r.valuation)),legend('ZIP',r.postal_code),
    legend('Work scope keywords from source',r.scope_keywords.length?r.scope_keywords.join(' · '):'No allowlisted scope terms'),
    legend('Dataset',r.source==='datasf_observed'?'DataSF · PermitSF Permitting Data':'DataSF · DBI Building Permits (legacy)')),
    r.reference?el('p',{class:'muted'},'Original public source: ',el('code',{},r.reference)):null);
 return frame([el('header',{class:'record-titlebar'},el('p',{},r.type),heading(r.number)),r.source==='datasf_legacy'?info('Historical DBI Building Permits · DataSF. Original DBI permit; not a PermitSF record.'):null,
  timeline,el('div',{class:'record-overview'},
   el('section',{class:'record-source-info'},el('dl',{class:'profile-dl'},legend('Applicant','Not included in this public snapshot'),
   legend('Location',r.address?link(addrUrl(r),'View location details: '+r.address):'No address published'),legend('Parcel',r.parcel))),
   map),
  el('div',{class:'metric-tiles record-metrics'},[['Created',showDate(r.filed_at)],['Issued',showDate(r.issued_at)],['Status',tag(r.status)],['Expires',showDate(r.expires_at)]].map(([label,value])=>el('div',{class:'metric'},el('small',{},label),el('p',{},value)))),
  el('nav',{class:'tabs','aria-label':'Record tabs'},link(url,'Details','',{'aria-current':!files?'true':null}),link(url+'?tab=files','Files','',{'aria-current':files?'true':null})),
  files?docs:el('div',{class:'split'},details,docs),link(searchUrl({mode:'records',scope:r.source==='datasf_legacy'?'legacy':null}),'Back to record search','button')],{cls:'container page record-page'});
}
async function publicLocation(id,params,token){
 const x=(await call('records.get',{id})).record;
 if(!x.address)return frame([bread(['/','Home'],['/search','Search Public Records'],'Location'),heading('Location details'),info('No address was published for this record.'),link('/records/'+id,'Back to record')]);
 const details=params.get('tab')==='details',page=Math.min(50000,Math.max(1,+params.get('page')||1)),url='/locations/'+id;
 const map=el('div',{'aria-label':'Location map'},el('p',{role:'status'},'Loading offline map…'));
 let out=null;
 if(!details){
  const query={location_id:id,query:x.address,mode:'records',scope:x.source==='datasf_legacy'?'legacy':'observed',page_size:30};
  const first=await call('records.search',{...query,page:(page-1)*3+1});
  const rows=[...first.records];for(let n=1;n<3&&((page-1)*90+rows.length)<first.total;n++){
   const more=await call('records.search',{...query,page:(page-1)*3+1+n});rows.push(...more.records);
  }
  out={...first,page,page_size:90,records:rows};
 }
 setTimeout(()=>void renderMap(map,x.address,()=>call('records.map',{id}),()=>renderId===token&&map.isConnected),0);
 return frame([bread(['/','Home'],['/search','Search Public Records'],x.address),heading(x.address,x.postal_code?'San Francisco, CA '+x.postal_code:'San Francisco, CA'),map,
  el('nav',{class:'tabs','aria-label':'Location tabs'},link(url,'Records','',{'aria-current':!details?'true':null}),link(url+'?tab=details','Details','',{'aria-current':details?'true':null})),
  details?el('section',{class:'panel'},el('h2',{},'Property details'),el('dl',{class:'profile-dl'},legend('Street address',x.address),legend('ZIP',x.postal_code),legend('Property Owner','Not included in the local public snapshot'),legend('Parcel / MBL',x.parcel),legend('Zoning district','Not included in this permit dataset'),legend('Year built','Not included in this permit dataset'))):
    el('section',{class:'location-records','aria-label':'Records at this location'},el('p',{class:'muted'},out.total+' records'),recordTable(out.records,true),paging(out,p=>url+'?page='+p))]);
}
function authScreen(mode='login',next='/dashboard'){
 if(!next.startsWith('/')||next.startsWith('//')||!/^\/(dashboard|categories|services|claimRecord)(?:[/?]|$)/.test(next))next='/dashboard';
 const labels={login:'Sign in to your account',signup:'Create an account',verify:'Verify your email',recover:'Forgot your password?',reset:'Reset your password'};
 const email=input('email',{type:'email',required:true,maxlength:100,placeholder:'name@example.test',autocomplete:'off'});
 const password=input('password',{type:'password',required:true,minlength:12,maxlength:128,autocomplete:'off'});
 const first=input('first_name',{required:true,maxlength:50,autocomplete:'off'}),last=input('last_name',{required:true,maxlength:50,autocomplete:'off'});
 const code=input('code',{required:true,minlength:12,maxlength:12,autocomplete:'off',pattern:'[a-f0-9]{12}'});
 const nextUrl=path=>path+'?next='+encodeURIComponent(next);
 const asNotice=()=>localChallenge?info('Local verification mailbox · Your fictional one-time code is '+localChallenge):info('Use the fictional code delivered to the local verification mailbox. No real email is sent.');
 const instructions=el('p',{class:'muted'},'This is an offline local portal. Only use your assigned fictional .test email and a local password, never real OpenGov credentials.');
 if(!may('account.sign_in'))return frame(el('section',{class:'panel auth-area'},heading(labels[mode]),instructions,readonly(),link('/','Back to services')));
 const form=el('form',{class:'auth-form',onsubmit:e=>{
  e.preventDefault();
  if(mode==='login')void write('account.sign_in',{email:email.value.trim(),password:password.value},'Signed in.',next);
  else if(mode==='signup')void write('account.sign_up',{email:email.value.trim(),password:password.value,first_name:first.value,last_name:last.value},'Local registration started.',nextUrl('/verify'));
  else if(mode==='verify')void write('account.verify',{code:code.value.trim()},'Email verified locally. You may now sign in.',nextUrl('/login'));
  else if(mode==='recover')void write('account.recovery_start',{email:email.value.trim()},'Local recovery message prepared.',nextUrl('/reset-password'));
  else if(mode==='reset')void write('account.recovery_finish',{code:code.value.trim(),password:password.value},'Local password updated.',nextUrl('/login'));
 }},
  mode==='verify'||mode==='reset'?asNotice():null,
  mode==='signup'?el('div',{class:'form-grid'},field('First Name',first),field('Last Name',last)):null,
  ['login','signup','recover'].includes(mode)?field('Email address',email):null,
  ['login','signup','reset'].includes(mode)?field('Password',password,mode==='login'?'':'12 or more characters, with letters and numbers.'):null,
  ['verify','reset'].includes(mode)?field('Verification code',code):null,
  btn({login:'Log In',signup:'Sign Up',verify:'Verify email',recover:'Send recovery code',reset:'Reset password'}[mode],{type:'submit',kind:'primary'}));
 const resendEmail=input('resend_email',{type:'email',required:true,maxlength:100,placeholder:'name@example.test'});
 const resend=mode==='verify'?el('form',{class:'auth-form',onsubmit:e=>{e.preventDefault();void write('account.verification_resend',{email:resendEmail.value.trim()},'A new local code is ready.',urlHere());}},field('Email for a new code',resendEmail),btn('Resend verification code',{type:'submit'})):null;
 return frame(el('section',{class:'panel auth-area'},el('div',{class:'local-avatar','aria-hidden':'true'},'SF'),heading(labels[mode]),instructions,form,resend,
  el('nav',{class:'auth-links','aria-label':'Account options'},mode!=='login'?link(nextUrl('/login'),'Back to Login'):null,
   mode==='login'?link(nextUrl('/forgot-password'),'Forgot password?'):null,mode==='login'?link(nextUrl('/sign-up'),'Create an account'):null,
   mode==='login'?link(nextUrl('/verify'),'Verify an existing registration'):null,link('/','Back to services'))));
}
function claim(){
 const code=input('code',{type:'text',required:true,minlength:4,maxlength:40,autocomplete:'off'});
 const content=el('section',{class:'claim-area'},heading('Claim your digital record','Enter the fictional claim code you received and submit it to track the record in your account.'));
 if(!session.signed_in){content.append(link('/login?next=%2FclaimRecord','Sign in to continue','button primary'));return frame(content,{cls:'claim-page'});}
 const form=el('form',{class:'claim-form',onsubmit:e=>{e.preventDefault();void write('record.claim',{code:code.value.trim()},'Scenario record added to Applications.',o=>'/dashboard/records/'+o.application.id);}},
 field('Claim code',code),el('div',{class:'actions form-actions'},btn('Submit',{type:'submit',kind:'primary',disabled:!may('record.claim')})));
 content.append(form,el('section',{class:'claim-help'},el('h2',{},'Need help finding your record?'),el('p',{},'Use the ',el('strong',{},'claim code'),' supplied with your local scenario, not your permit number. After you submit, open ',link('/dashboard/records','Your Records'),' to track it.'),el('p',{},'If you only know the public permit number, use ',link('/search?mode=records','Search Public Records'),'. Check ',link('/dashboard/messages','Messages'),' for updates. No action changes real government records.')));return frame(content,{cls:'claim-page'});
}
const aPath=id=>'/dashboard/records/'+id;
const apLink=a=>link(aPath(a.id),a.details?.summary??permitTitle(a),'record-title');
const preview=(a)=>[apLink(a),el('span',{class:'record-meta'},a.number+' · '+permitTitle(a))];
function applicationRows(xs){
 return table(['Application','Location','Status','Updated'],xs.map(a=>[preview(a),a.details?.address||'—',tag(a.status),showDate(a.updated_at)]));
}
function accountShell(content){
 const path=location.pathname;
 const sidebar=el('nav',{class:'side','aria-label':'My Account'},link('/','‹  Back Home'),
 navEntries.map(([href,name],i)=>[i===3?el('h3',{},'Your Records'):null,link(href,name,'',{'aria-current':(href==='/dashboard'?path===href:path===href||path.startsWith(href+'/'))?'page':null})]).flat());
 return frame(el('div',{class:'account-layout'},sidebar,el('section',{class:'account-main'},content)),{cls:'container account-page'});
}
function dash(w){
 const unread=w.messages.filter(m=>!m.read).length;
 const open=w.applications.filter(a=>!['issued','withdrawn','closed','authorized','report_ready','guidance_ready'].includes(a.status));
 const due=w.applications.filter(a=>a.status==='fee_due');
 return [heading('Your Dashboard','Your applications, permits, and other information requiring your attention will appear here.'),
 cards([['Applications',String(w.applications.length)],['Unread messages',String(unread)],['Open invoices',String(due.length)]]),
 el('section',{class:'panel'},el('h2',{},'Requires your attention'),
 due.length?el('ul',{},due.map(a=>el('li',{},link('/dashboard/payments',money(a.fee_cents)+' due for '+a.number)))):empty('No outstanding payments'),
 unread?link('/dashboard/messages','Read '+unread+' unread '+(unread===1?'message':'messages')):null),
 el('section',{},el('div',{class:'account-header'},el('h2',{},'Recent applications'),link('/','Find a service','button primary')),
 open.length?applicationRows(open.slice(0,4)):empty('No applications in progress'))];
}
function appList(w,params){
 const filter=params.get('filter')??'',q=(params.get('q')??'').toLowerCase();
 const list=w.applications.filter(a=>(!filter||a.status===filter)&&(!q||[a.number,a.details?.summary,a.details?.address,permitTitle(a)].filter(Boolean).some(v=>v.toLowerCase().includes(q))));
 const search=input('q',{type:'search','aria-label':'Search your applications',placeholder:'Search your applications',value:q,maxlength:100});
 const select=el('select',{'aria-label':'Application status',name:'filter'},el('option',{value:''},'All statuses'),['draft','submitted','under_review','changes_requested','fee_due','issued','withdrawn','closed','authorized','report_ready','guidance_ready'].map(s=>el('option',{value:s,selected:s===filter},disp[s])));
 const filters=el('form',{class:'search-form',onsubmit:e=>{e.preventDefault();const p=new URLSearchParams();if(search.value.trim())p.set('q',search.value.trim());if(select.value)p.set('filter',select.value);void move('/dashboard/records'+(p.size?'?'+p:''));}},field('Search your applications',search),field('Filter by status',select),btn('Filter',{type:'submit'}));
 select.addEventListener('change',()=>filters.requestSubmit());
 return [el('div',{class:'account-header'},heading('Your Applications','Track, finish, or withdraw an application.'),link('/','Find a service','button primary')),filters,
 list.length?applicationRows(list):!w.applications.length?empty('No applications','Start with an online service to begin a new application.'):empty('No matching applications','Change the filters or start with a new service.')];
}
function fileList(a,editable=false){
 const xs=a.attachments??[];
 const rows=xs.map(f=>[f.filename,Math.ceil(f.bytes/1024)+' KB',showDate(f.created_at),
  el('div',{class:'actions'},btn('Download',{aria:'Download '+f.filename,onclick:async()=>{try{const {file}=await call('application.files.read',{id:a.id,asset_id:f.asset_id});download(file.filename,file.mime_type,Uint8Array.from(atob(file.base64),x=>x.charCodeAt(0)));}catch(e){error(e);tip();}}}),
   editable?btn('Remove',{kind:'danger',aria:'Remove '+f.filename,onclick:()=>confirmBox('Remove document?',f.filename+' will be removed from this application.',()=>write('application.files.remove',{id:a.id,asset_id:f.asset_id},'Document removed.'),'Remove document',true)}):null)]);
 return xs.length?table(['File','Size','Added','Actions'],rows):empty('No documents attached');
}
function requiredFiles(a){return ['contractor-authorization','fire-alarm','fire-sprinkler'].includes(a.service_id)||a.service_id==='sign-awning'&&a.details?.extra?.installation_kind==='New or altered sign';}
function attachmentStep(a){
 const s=svc(a.service_id),editable=a.status==='draft'&&may('application.files.add');
 const chosen=input('document',{type:'file',accept:'.pdf,.png,.jpg,.jpeg,.txt',required:true});
 let adding=false;
 const upload=editable?el('form',{class:'panel',onsubmit:async e=>{
  e.preventDefault();if(adding||!chosen.files.length)return;adding=true;
  try{if(chosen.files[0].size>160*1024)throw Error('Choose a file no larger than 160 KB.');const file=await transfer(chosen.files[0]);
    await write('application.files.add',{id:a.id,file},'Document attached.');}
  catch(e){error(e);tip();}finally{adding=false;}
 }},el('h2',{},'Upload a document'),info('Use only fictional documents. No files will be sent to the City.'),
  field('Choose a file',chosen,'PDF, PNG, JPEG or TXT. 160 KB per file, eight files per application.'),
  el('div',{class:'actions'},btn('Upload document',{kind:'primary',type:'submit'}))):null;
 const step=el('ol',{class:'step-nav','aria-label':'Application progress'},['Project information','Supporting documents','Review and submit'].map((v,i)=>el('li',{'aria-current':i===1?'step':null},(i+1)+'. '+v)));
 return [bread(['/dashboard/records','Applications'],[aPath(a.id),a.number],'Supporting documents'),heading(s.title,a.number),step,
   requiredFiles(a)?info('A supporting plan or authorization document (PDF, PNG, or JPEG) is required to submit.','warning'):null,
   el('section',{class:'panel'},el('h2',{},'Supporting documents'),fileList(a,editable)),upload,
   el('div',{class:'actions step-actions'},link(aPath(a.id)+(editable?'/edit':''),editable?'Back to project details':'Back to application','button'),editable?link(aPath(a.id)+'/review','Review and submit','button primary'):null)];
}
function detail(a){
 const s=svc(a.service_id),ex=a.details;
 const scheduled=workspace.inspections.find(i=>i.application_id===a.id&&i.status==='scheduled');
 const actions=el('div',{class:'actions'});
 if(a.status==='changes_requested'&&may('application.resume'))actions.append(mButton('Respond to review','application.resume',{id:a.id},'primary','Draft reopened.',aPath(a.id)+'/edit'));
 if(a.status==='draft'&&may('application.update'))actions.append(link(aPath(a.id)+'/edit','Edit draft','button primary'));
 if(a.status==='fee_due')actions.append(link('/dashboard/payments','Review invoice','button primary'));
 if(a.status==='issued'){
  actions.append(link('/dashboard/docs/'+a.id,'View local permit','button primary'));
  if(s.inspection)actions.append(link('/dashboard/inspections/'+a.id+(scheduled?'?inspection='+scheduled.id:''),scheduled?'Manage inspection':'Schedule inspection','button'));
 }
 if(a.artifact)actions.append(link('/dashboard/docs/'+a.id,'View local document','button primary'));
 if(['draft','submitted','under_review','fee_due','changes_requested'].includes(a.status)&&may('application.withdraw'))actions.append(btn('Withdraw application',{kind:'danger',onclick:()=>confirmBox('Withdraw application?',a.number+' will no longer be in active review.',()=>write('application.withdraw',{id:a.id,confirm:true},'Application withdrawn.'),'Withdraw',true)}));
 return [bread(['/dashboard','My Account'],['/dashboard/records','Applications'],a.number),
  el('div',{class:'account-header'},heading(ex?.summary??s.title,a.number+' · '+s.title),tag(a.status)),actions,
  el('section',{class:'panel'},el('h2',{},'Project information'),ex?el('dl',{class:'profile-dl'},legend('Project location',ex.address),legend('Estimated work value',money(ex.valuation_cents)),legend('Work description',ex.scope),legend('Permit number',a.permit_number),summaries(s,ex)):empty('Draft not completed','Add project details to prepare this application.')),
  el('section',{class:'panel'},el('h2',{},'Application documents'),fileList(a,false),link(aPath(a.id)+'/documents','View supporting documents','button')),
  el('section',{class:'panel'},el('h2',{},'Timeline'),el('div',{class:'timeline'},
   (a.history??[{at:a.created_at,label:'Draft created'},{at:a.updated_at,label:'Latest status: '+disp[a.status]}]).map(h=>el('div',{class:'event'},el('strong',{},h.label),el('p',{},showDate(h.at)))))),
  a.status!=='draft'&&a.status!=='withdrawn'?link('/dashboard/messages?record='+a.id,'View application messages','button'):null];
}
function edit(a,review=false){
 const s=svc(a.service_id),x=a.details??{};
 if(a.status!=='draft')return detail(a);
 if(!may('application.update'))return [heading('Application changes'),readonly(),link(aPath(a.id),'Back to application')];
 const top=[bread(['/dashboard/records','Applications'],[aPath(a.id),a.number],review?'Review':'Application form'),heading(s.title,a.number),
 el('ol',{class:'step-nav','aria-label':'Application progress'},['Project information','Supporting documents','Review and submit'].map((label,i)=>el('li',{'aria-current':(review?2:0)===i?'step':null},(i+1)+'. '+label)))];
 if(review){
  if(!a.details)return [...top,info('Save the project information before review.','warning'),link(aPath(a.id)+'/edit','Enter project information','button primary')];
  const consent=input('confirm',{type:'checkbox',required:true});
  return [...top,el('section',{class:'panel'},el('h2',{},'Review project information'),el('dl',{class:'profile-dl'},legend('Project title',x.summary),legend('Location',x.address),legend('Work description',x.scope),legend('Estimated value',money(x.valuation_cents)),summaries(s,x))),el('section',{class:'panel'},el('h2',{},'Supporting documents'),fileList(a,false),link(aPath(a.id)+'/documents','Edit supporting documents','button')),
  el('form',{onsubmit:e=>{e.preventDefault();void write('application.submit',{id:a.id,confirm:consent.checked},'Application submitted in the local workspace.',aPath(a.id));}},
   el('label',{class:'checkline'},consent,'I confirm submission to the local portal. No request will be sent to the City.'),
   el('div',{class:'actions'},link(aPath(a.id)+'/edit','Edit project details','button'),btn('Submit application',{type:'submit',kind:'primary',disabled:!may('application.submit')})))];
 }
 const title=input('summary',{required:true,minlength:5,maxlength:180,value:x.summary??''});
 const address=input('address',{required:s.address,minlength:s.address?4:0,maxlength:140,value:x.address??'',placeholder:s.address?'Example: 75 Alderfield Lane':'Optional project location'});
 const val=input('valuation',{type:'number',required:true,min:0,max:9999999.99,step:'.01',value:x.valuation_cents===undefined?'':(x.valuation_cents/100).toFixed(2)});
 const scope=el('textarea',{name:'scope',required:true,minlength:15,maxlength:1600,rows:5},x.scope??'');
 const controls=s.fields.map(f=>[f,serviceInput(f,x)]);
 const extraPanel=el('fieldset',{class:'service-fields'},el('legend',{},resultType[s.kind]+' details'),el('div',{class:'form-grid'},controls.map(([f,control])=>field(f.label,control,f.hint))));
 
 const form=el('form',{class:'panel',onsubmit:e=>{
  e.preventDefault();const exit=e.submitter?.value==='draft';
 const extra=Object.fromEntries(controls.filter(([,node])=>node.value!=='').map(([f,node])=>[f.key,f.type==='integer'?Number(node.value):node.value.trim()]));
 void write('application.update',{id:a.id,details:{summary:title.value.trim(),address:address.value.trim(),scope:scope.value.trim(),valuation_cents:Math.round(+val.value*100),extra}},'Draft saved.',exit?aPath(a.id):aPath(a.id)+'/documents');}},
  el('h2',{},'Project information'),info('Use only fictional project details. This form does not contact the real service.'),el('div',{class:'form-grid'},
  field('Project title',title),field(s.address?'Project address':'Location description',address),field('Estimated construction value (USD)',val),el('div',{class:'wide'},field('Description of work',scope,'Explain the scope using example information.'))),extraPanel,
  el('div',{class:'actions'},link(aPath(a.id),'Back to application','button'),el('button',{type:'submit',class:'button',formnovalidate:true,value:'draft'},'Save draft'),btn('Save and continue',{type:'submit',kind:'primary'})));
 return [...top,form];
}
function projects(w,params){
 const map=new Map();
 for(const a of w.applications.filter(a=>a.details?.address)){
  const k=a.details.address;const group=map.get(k)??[];group.push(a);map.set(k,group);
 }
 const selected=params.get('location');
 if(selected&&map.has(selected)){
  return [bread(['/dashboard/projects','Projects'],selected),heading(selected,'Applications grouped by project address'),applicationRows(map.get(selected))];
 }
 return [heading('Your Projects','Find applications associated with the same project location.'),map.size?
  el('div',{class:'service-grid'},[...map].map(([x,arr])=>el('section',{class:'panel service-tile'},el('h2',{},x),
   el('p',{},arr.length+' '+(arr.length===1?'application':'applications')),link('/dashboard/projects?location='+encodeURIComponent(x),'View project','button')))):empty('No project locations yet')];
}
function docTitle(a){return a.artifact?.title??'Local permit';}
function docNumber(a){return a.artifact?.id??a.permit_number;}
function documentContent(a){
 const fields=['LOCAL DOCUMENT — NOT A CITY PERMIT',docTitle(a)+': '+docNumber(a),'Application: '+a.number,'Service: '+permitTitle(a),'Location: '+(a.details?.address||'Not specified'),'Scope: '+(a.details?.scope||'Not specified'),'Status: '+disp[a.status],a.artifact?.note??''];
 return fields.join('\n');
}
function docs(w,id){
 const issued=w.applications.filter(a=>a.permit_number||a.artifact);
 if(id){
  const a=issued.find(x=>x.id===id);if(!a)return unavailableContent('Document unavailable');
  return [bread(['/dashboard/docs','Permits & Docs'],docNumber(a)),heading(docTitle(a),a.number),el('div',{class:'doc-preview'},el('h2',{},docTitle(a)),el('p',{class:'muted'},'Local document only. Not a City permit or other official determination.'),
    el('dl',{class:'profile-dl'},legend('Local reference',docNumber(a)),legend('Service',permitTitle(a)),legend('Location',a.details?.address),legend('Status',disp[a.status])),
    el('p',{},a.artifact?.note??a.details?.scope??'')),
   btn('Download document',{kind:'primary',onclick:()=>download(docNumber(a)+'.txt','text/plain',documentContent(a))})];
 }
 return [heading('Permits & Documents','Open local permits and documents associated with your records.'),issued.length?
 table(['Local reference','Application','Location','Document'],issued.map(a=>[docNumber(a),link(aPath(a.id),a.number),a.details?.address||'—',link('/dashboard/docs/'+a.id,docTitle(a))])):empty('No permits or requested documents')];
}
function payments(w){
 const due=w.applications.filter(a=>a.status==='fee_due'),applications=new Map(w.applications.map(a=>[a.id,a]));
 return [heading('Payments','Review invoices and local payment receipts. No card data or actual money is collected.'),
  el('section',{class:'panel'},el('h2',{},'Open invoices'),
  due.length?table(['Application','Fee due','Action'],due.map(a=>[preview(a),money(a.fee_cents),
    btn('Review payment',{kind:'primary',disabled:!may('payment.record'),onclick:()=>confirmBox('Confirm local payment',money(a.fee_cents)+' for '+a.number+'. This only records a synthetic payment.',
      ()=>write('payment.record',{id:a.id,amount_cents:a.fee_cents,confirm:true},o=>'Local payment recorded. Receipt '+o.payment.receipt+'.'),'Record payment')} )])):empty('No fees are due')),
  el('section',{class:'panel'},el('h2',{},'Payment history'),w.payments.length?table(['Receipt','Application','Amount','Date','Action'],w.payments.map(p=>[p.receipt,link(aPath(p.application_id),applications.get(p.application_id)?.number??p.application_id),money(p.amount_cents),showDate(p.at),
    btn('Download receipt',{onclick:()=>download(p.receipt+'.txt','text/plain','LOCAL RECEIPT (not a charge)\n'+p.receipt+'\nApplication: '+(applications.get(p.application_id)?.number??p.application_id)+'\nAmount: '+money(p.amount_cents)+'\nDate: '+showDate(p.at)+'\n')})])):empty('No payments recorded'))];
}
async function inspections(w,id,params){
 const map=new Map(w.applications.map(a=>[a.id,a]));
 if(!id){
  const eligible=w.applications.filter(a=>a.status==='issued'&&svc(a.service_id).inspection&&!w.inspections.some(i=>i.application_id===a.id&&i.status==='scheduled'));
  return [heading('Inspections','View upcoming appointments or schedule an inspection for an issued permit.'),
   el('section',{class:'panel'},el('h2',{},'Appointments'),w.inspections.length?
    table(['Permit','Visit window','Status','Action'],w.inspections.map(i=>[link(aPath(i.application_id),map.get(i.application_id)?.permit_number??i.application_id),localSlot(i.slot),tag(i.status),
    i.status==='scheduled'?link('/dashboard/inspections/'+i.application_id+'?inspection='+i.id,'Manage inspection'):'—'])):empty('No scheduled inspections')),
   el('section',{class:'panel'},el('h2',{},'Eligible permits'),eligible.length?
    table(['Permit','Application','Location','Action'],eligible.map(a=>[a.permit_number,link(aPath(a.id),a.number),a.details?.address??'—',link('/dashboard/inspections/'+a.id,'Schedule inspection','button')])):empty('No eligible permits'))];
 }
 const a=map.get(id);if(!a||a.status!=='issued'||!svc(a.service_id).inspection)return unavailableContent('No eligible permit');
 const confirmed=w.inspections.find(i=>i.application_id===a.id&&i.status==='scheduled');
 const availability=await call('inspection.availability',{id});
 const title=confirmed?'Manage inspection':'Schedule inspection';
 const picker=el('select',{name:'slot',required:true,'aria-label':'Inspection time'},el('option',{value:''},'Choose a time'),availability.slots.map(s=>el('option',{value:s.id},localSlot(s))));
 const op=confirmed?'inspection.reschedule':'inspection.schedule';
 const form=el('form',{onsubmit:e=>{e.preventDefault();void write(op,{id:confirmed?.id??id,slot_id:picker.value},confirmed?'Local inspection rescheduled.':'Local inspection scheduled.','/dashboard/inspections');}},
  field('Available inspection times',picker),el('div',{class:'actions form-actions'},btn(confirmed?'Reschedule':'Reserve appointment',{kind:'primary',type:'submit',disabled:!may(op)})));
 return [bread(['/dashboard/inspections','Inspections'],title),heading(title,a.permit_number+' · '+(a.details?.address??'')),
  confirmed?el('section',{class:'panel'},el('h2',{},'Current appointment'),el('p',{},localSlot(confirmed.slot)),
   btn('Cancel inspection',{kind:'danger',disabled:!may('inspection.cancel'),onclick:()=>confirmBox('Cancel appointment?',localSlot(confirmed.slot)+' will be released.',
    ()=>write('inspection.cancel',{id:confirmed.id,confirm:true},'Local inspection cancelled.','/dashboard/inspections'),'Cancel appointment',true)})):null,
  el('section',{class:'panel'},el('h2',{},confirmed?'Choose a different time':'Select a time'),availability.slots.length?form:empty('No times available','Check again after the scenario state changes.'))];
}
function messages(w,params){
 const requested=params.get('record'),arr=w.messages.filter(m=>!requested||m.application_id===requested);
 const map=new Map(w.applications.map(a=>[a.id,a]));
 const chosen=map.get(requested);
 const select=el('select',{name:'record','aria-label':'Application thread'},el('option',{value:''},'All application threads'),w.applications.filter(a=>a.status!=='draft'&&a.status!=='withdrawn').map(a=>el('option',{selected:a.id===requested,value:a.id},a.number+' · '+permitTitle(a))));
 select.addEventListener('change',()=>void move('/dashboard/messages'+(select.value?'?record='+select.value:'')));
 const list=el('ul',{class:'messages-list'},arr.map(m=>el('li',{},el('div',{class:'message-head'},el('strong',{},m.subject),m.read?null:el('span',{class:'status-tag attention'},'Unread')),el('p',{class:'record-meta'},m.sender+' · '+showDate(m.at)+' · '+(map.get(m.application_id)?.number??m.application_id)),
 el('p',{class:'message-content'},m.body),el('div',{class:'actions'},map.has(m.application_id)?link('/dashboard/messages?record='+m.application_id,'Open thread'):null,
 !m.read?mButton('Mark as read','message.read',{id:m.id},'','Message marked as read.'):null))));
 let reply=null;
 if(chosen&&!['draft','withdrawn','closed','authorized','report_ready','guidance_ready'].includes(chosen.status)){
  const subj=input('subject',{required:true,minlength:3,maxlength:100});
  const body=el('textarea',{name:'body',rows:4,required:true,minlength:3,maxlength:800});
  reply=el('form',{class:'panel',onsubmit:e=>{e.preventDefault();void write('message.reply',{application_id:chosen.id,subject:subj.value.trim(),body:body.value.trim()},'Reply saved locally.');}},
   el('h2',{},'Reply to '+chosen.number),el('div',{class:'form-grid'},field('Subject',subj),el('div',{class:'wide'},field('Message',body))),btn('Save reply',{type:'submit',kind:'primary',disabled:!may('message.reply')}));
 }
 return [heading('Messages','Read or reply to local messages about your applications.'),field('Application thread',select),el('section',{class:'panel'},arr.length?list:empty('No messages in this thread')),reply];
}
function profile(w,params){
 const p=w.profile,editing=params.get('edit')==='1';
 const labels={first_name:'First Name',last_name:'Last Name',phone:'Phone Number',address1:'Address 1',address2:'Address 2 (Optional)',city:'City',state:'State',postal_code:'ZIP/Postal Code'};
 const name=Object.keys(labels);
 if(!editing){
  const entries=[['Email address',p.email],...name.map(k=>[labels[k],p[k]])];
  const rows=Array.from({length:Math.ceil(entries.length/2)},(_,i)=>entries.slice(i*2,i*2+2));
  return [heading('Your Profile'),el('section',{class:'profile-card'},el('header',{class:'profile-card-header'},el('h2',{},'Personal Profile'),may('profile.update')?link('/dashboard/profile?edit=1','Edit Profile','button profile-edit'):null),
    el('dl',{class:'profile-records'},rows.map(row=>el('div',{class:'profile-record-row'},row.map(([label,value])=>legend(label,value))))))];
 }
 const controls=Object.fromEntries(name.map((k,i)=>[k,input(k,{value:p[k],required:i<2,maxlength:[50,50,30,100,60,60,30,15][i],autocomplete:'off'})]));
 return [heading('Edit Profile'),el('form',{class:'panel',onsubmit:e=>{e.preventDefault();void write('profile.update',{patch:Object.fromEntries(name.map(k=>[k,controls[k].value.trim()]))},'Profile saved.','/dashboard/profile');}},
  info('Enter example profile details only.'),el('div',{class:'form-grid'},name.map(k=>field(labels[k],controls[k]))),
  el('div',{class:'actions'},link('/dashboard/profile','Cancel','button'),btn('Save profile',{type:'submit',kind:'primary',disabled:!may('profile.update')})))];
}
function unavailableContent(title='Page not found'){return [heading(title),el('p',{},'The requested page is not available in this workspace.'),link('/','Back to services','button')];}
function unavailable(){return frame(unavailableContent());}
async function account(path,params){
 if(!session.signed_in)return accountShell([heading('My Account'),info('Sign in to access the synthetic account for this run.'),link('/login?next='+encodeURIComponent(urlHere()),'Sign in','button primary')]);
 workspace=await call('account.workspace');
 if(path==='/dashboard')return accountShell(dash(workspace));
 if(path==='/dashboard/records')return accountShell(appList(workspace,params));
 if(path.startsWith('/dashboard/records/')){
  const [, , ,id,mode]=path.split('/');const r=(await call('application.get',{id})).application;renderedApplications.set(id,structuredClone(r));
  return accountShell(mode==='documents'?attachmentStep(r):mode==='edit'||mode==='review'?edit(r,mode==='review'):mode?unavailableContent():detail(r));
 }
 if(path==='/dashboard/projects')return accountShell(projects(workspace,params));
 if(path==='/dashboard/docs'||path.startsWith('/dashboard/docs/'))return accountShell(docs(workspace,path.split('/')[3]));
 if(path==='/dashboard/payments')return accountShell(payments(workspace));
 if(path==='/dashboard/inspections'||path.startsWith('/dashboard/inspections/'))return accountShell(await inspections(workspace,path.split('/')[3],params));
 if(path==='/dashboard/messages')return accountShell(messages(workspace,params));
 if(path==='/dashboard/profile')return accountShell(profile(workspace,params));
 return unavailable();
}
async function render(){
 const token=++renderId;let v;const path=location.pathname,params=new URLSearchParams(location.search),url=urlHere(),same=lastURL===url,intent=navIntent;
 const active=document.activeElement,focusName=active?.getAttribute('name'),focusText=active?.textContent,focusTag=active?.tagName,oldY=scrollY;navIntent='same';
 lastRoute=location.pathname;lastURL=url;
 try{
  const current=await call('account.session');
  if(token!==renderId)return;
  session=current.session;
  if(current.virtual_now!==catalogInfo?.virtual_now){
   const fresh=await call('catalog.list');
   if(token!==renderId)return;
   catalogInfo=fresh;catalog=fresh.departments;
  }
  if(path==='/')v=home();
  else if(/^\/categories\/[^/]+\/record-types\/[^/]+$/.test(path))v=service(path.split('/')[4]);
  else if(path.startsWith('/categories/'))v=category(path.split('/')[2]);
  else if(path.startsWith('/services/'))v=service(path.split('/')[2]);
  else if(path==='/search')v=await publicSearch(params,token);
  else if(path.startsWith('/records/'))v=await publicRecord(decodeURIComponent(path.split('/')[2]),params,token);
  else if(path.startsWith('/locations/'))v=await publicLocation(decodeURIComponent(path.split('/')[2]),params,token);
  else if(['/login','/sign-up','/verify','/forgot-password','/reset-password'].includes(path))v=authScreen({'/login':'login','/sign-up':'signup','/verify':'verify','/forgot-password':'recover','/reset-password':'reset'}[path],params.get('next')??'/dashboard');
  else if(path==='/claimRecord')v=claim();
  else if(path==='/dashboard'||path.startsWith('/dashboard/'))v=await account(path,params);
  else v=unavailable();
  if(token!==renderId)return;
  paint(v,{focus:!same&&intent!=='back'});restoreForm(url);
  if(intent==='back')window.scrollTo(0,scrollMemory.get(url)||0);
  else if(!same)window.scrollTo(0,0);
  else{window.scrollTo(0,oldY);
    const n=[...document.querySelectorAll('main button,main a,main input,main textarea,main select')].find(x=>focusName?x.getAttribute('name')===focusName:focusText&&x.tagName===focusTag&&x.textContent===focusText);
    if(n)n.focus({preventScroll:true});}
 }catch(e){
  if(token!==renderId)return;
  paint(frame([heading('We couldn’t open that page'),info(e.message,'error'),link('/','Back to services','button')]));
 }
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest('a[href]');if(!a)return;
 const h=a.getAttribute('href');if(!h.startsWith('/')||h.startsWith('//')||a.target||a.hasAttribute('download'))return;
 e.preventDefault();void move(h);
});
window.addEventListener('popstate',()=>{if(lastURL){rememberForm(lastURL);scrollMemory.set(lastURL,scrollY);}notice=null;navIntent='back';void render();});
async function boot(){
 try{
  const token=new URLSearchParams(location.hash.slice(1)).get('access');
  const state=await request('/session',token?'POST':'GET',token?{token}:undefined);csrf=state.csrf;
  if(token)history.replaceState({},'',urlHere());
  tools=new Set((await request('/api/tools')).tools.map(t=>t.name));
  const cfg=await call('catalog.list');catalog=cfg.departments;catalogInfo=cfg;
  await render();
 }catch(e){paint(frame([heading('Open the PermitSF workspace'),info(e.message,'warning'),el('p',{},'Use the access link printed by the local PALE Host. No City sign-in is required.')]));}
}
boot();
