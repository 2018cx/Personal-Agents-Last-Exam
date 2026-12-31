'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const D=require('../domain.cjs'),A=require('../accounts.cjs');
const root=path.join(__dirname,'..');
const first=['Avery','Morgan','Riley','Casey','Quinn','Rowan','Jamie','Taylor','Cameron','Parker','Drew'];
const last=['Vale','Hawthorn','Merrow','Elmbrook','Crestwood','Grove','Lark','Alder','Juniper','Stonefield'];
const road=['Alderfield Lane','Larkfield Way','Juniper Crest Court','Hawthorn Grove','Elmbrook Path','Merrow Crescent','Stonefield Lane','Cedar Bluff Court'];
const roles=[...Array(35).fill('homeowner'),...Array(25).fill('small contractor'),...Array(15).fill('property manager'),...Array(15).fill('commercial applicant'),...Array(10).fill('event organizer'),...Array(10).fill('authorized agent')];
const svcs=[...D.serviceById.values()];
const descriptions={
 'contractor-authorization':['Confirm authorization of a designated agent','Provide local authorization reference for the named trade account.'],
 'doors-siding-windows':['Replace existing exterior components','Replace like-for-like components within existing openings; no structural changes.'],
 'reroofing':['Roof covering replacement','Replace worn roof covering in the existing roof envelope; retain structural elements.'],
 'sign-awning':['Replace storefront display fixture','Fit a replacement business display within the existing approved installation area.'],
 'kitchen-bath':['Remodel residential wet room','Update fixtures and finishes without moving walls or changing occupancy.'],
 'electrical-standard':['Upgrade indoor electrical service','Replace listed components and improve existing electrical branch service.'],
 'solar-storage':['Install rooftop solar equipment','Install a residential photovoltaic system with compatible electrical equipment.'],
 'electrical-non-addressed':['Renew standalone utility equipment','Replace existing outdoor utility equipment and associated service components.'],
 'plumbing-mechanical':['Replace water service component','Renew existing plumbing and mechanical components within the building.'],
 'water-flow':['Request water flow records','Request available water flow information for the stated property and cross street.'],
 'fire-alarm':['Update fire alarm components','Replace fire alarm components using the referenced design and existing coverage.'],
 'fire-sprinkler':['Update existing sprinkler system','Replace selected sprinkler components while retaining the approved system coverage.'],
 'event-intake':['Request guidance for community event','Ask for applicable approvals for a proposed gathering at the listed location.']};
const on=(month,day,h=10)=>new Date(Date.UTC(2026,month,day,h,0,0)).toISOString();
const ref=(i,j)=>String(i*10+j).padStart(4,'0');
const terminal={permit:'issued',authorization:'authorized',report:'report_ready',guidance:'guidance_ready'};
const titleByKind={authorization:'Contractor authorization reference',report:'Water flow information report',guidance:'Special event application guidance'};
function form(s,i,j,address){
 const extra={};for(const f of s.fields){if(f.type==='select')extra[f.key]=f.options[(i+j)%f.options.length];else if(f.type==='integer')extra[f.key]=Math.min(f.max,Math.max(f.min,1+(i*7+j*3)%17));else if(f.type==='date')extra[f.key]='2027-02-12';else extra[f.key]=f.key==='agent_email'?'representative-'+ref(i,j)+'@example.test':f.key==='agent_name'?'Case representative':f.key.includes('ref')||f.key.includes('document')?'LOCAL-REF-'+ref(i,j):f.key.includes('material')?'Composition finish':f.key==='cross_street'?'Larkfield Way':f.key==='floor'?'Ground floor':'Existing project configuration';}
 if(s.id==='reroofing'){extra.structural='No';extra.hot_work='No';}
 if(s.id==='doors-siding-windows')extra.changes_openings='No';
 if(s.id==='kitchen-bath'){extra.walls_moved='No';extra.occupancy=i%2?'R-3 residence':'R-2 unit';}
 if(s.id==='solar-storage'){extra.pv_count=8+i%14;extra.pv_watts=extra.pv_count*410;extra.ess_count=i%3;extra.ess_kwh=extra.ess_count*10;}
 const [summary,scope]=descriptions[s.id];
 return D.applicationDetails({address:s.address?address:'',summary:summary+' · Job '+ref(i,j),scope,valuation_cents:Math.round((350+((i*2347+j*1291)%18000))*100),extra},s,true,on(11,10));
}
function bank(){
 const packs=[];
 for(let i=1;i<=110;i++){
  const account_id='local-user-'+String(i).padStart(3,'0'),person_id='person-user-'+String(i).padStart(3,'0');
  const first_name=first[(i-1)%first.length],last_name=last[Math.floor((i-1)/first.length)],address=(34+i*7)+' '+road[(i-1)%road.length];
  const profile={first_name,last_name,email:account_id+'@example.test',phone:(i<101?'415':'628')+'-555-'+String(100+((i-1)%100)).padStart(4,'0'),address1:address,address2:'',city:'San Francisco',state:'CA',postal_code:''};
  const data={account_id,signed_in:false,profile,auth:A.fixtureAuth(account_id),applications:[],inspection_slots:[],inspections:[],payments:[],messages:[]};
  const binding={people:[{person_id,name:first_name+' '+last_name+' (synthetic)'}],accounts:[{app_id:'permitsf',account_id,owner_person_id:person_id}],objects:{}};
  for(let k=0;k<8;k++){const day=4+k;data.inspection_slots.push({id:'slot-'+ref(i,k),start:new Date(Date.UTC(2027,0,day,16)).toISOString(),end:new Date(Date.UTC(2027,0,day,18)).toISOString(),open:k!==7});}
  const usedSlots=new Set();
  for(let j=1;j<=4+(i%3===0?1:0);j++){
   const svc=svcs[(i*3+j*5)%svcs.length],key=ref(i,j),id='app-'+key,created_at=on(1+(i+j*2)%10,(1+(i+j*2)%10)===1?13+(i*2+j)%15:1+(i*2+j)%17),updated_at=new Date(Date.parse(created_at)+(2+(i+j)%10)*86400000).toISOString();
   const outcomes=['draft','submitted','under_review',terminal[svc.kind],terminal[svc.kind],svc.kind==='permit'||svc.kind==='report'?'fee_due':'withdrawn','withdrawn'];
   const status=outcomes[(i+j)%outcomes.length],fee=status==='fee_due'?8000+((i*19+j*13)%150)*100:status===terminal[svc.kind]&&svc.kind==='permit'&&((i+j)%2===0)?12000+((i*13+j*7)%80)*100:0;
   const app={id,number:'LOCAL-'+key,service_id:svc.id,status,details:status==='draft'&&i%2===0?null:form(svc,i,j,address),fee_cents:fee,permit_number:status==='issued'?'LOCAL-PERMIT-'+key:null,created_at,updated_at,history:[{at:created_at,label:'Draft created'}]};
   if(status!=='draft'){app.history.push({at:updated_at,label:status==='fee_due'?'Local invoice assessed':status===terminal[svc.kind]?'Requested approval or document ready':status==='withdrawn'?'Application withdrawn':status==='submitted'?'Application submitted locally':'Moved to review'});}
   if(status===terminal[svc.kind]&&svc.kind!=='permit')app.artifact={id:'LOCAL-'+svc.kind.toUpperCase()+'-'+key,kind:svc.kind,title:titleByKind[svc.kind],generated_at:updated_at,note:'Local reference for the requested project; no official authorization.'};
   if(fee&&status!=='fee_due')data.payments.push({id:'payment-'+key,application_id:id,receipt:'LOCAL-RECEIPT-'+key,amount_cents:fee,at:updated_at});
   if(status==='issued'&&svc.inspection&&!usedSlots.has(j)){usedSlots.add(j);data.inspections.push({id:'insp-'+key,application_id:id,slot_id:data.inspection_slots[j].id,status:i%4?'scheduled':'cancelled',at:updated_at});}
   if(status!=='draft')data.messages.push({id:'msg-'+key,application_id:id,subject:status==='fee_due'?'Invoice available':status===terminal[svc.kind]?'Requested document ready':'Application update',body:status==='fee_due'?'Review the local invoice before recording your payment.':status===terminal[svc.kind]?'The requested local permit or document is available in your account.':'The status of the local application has been updated.',sender:'Permit desk',read:(i+j)%3!==0,at:updated_at});
   data.applications.push(app);
  }
  A.validateAuth(data);packs.push({account_id,role:roles[(i-1)%roles.length],data,binding});
 }
 const reserve=structuredClone(packs[0]);reserve.account_id=reserve.data.account_id='local-signup';reserve.role='new account';reserve.data.profile={...reserve.data.profile,first_name:'New',last_name:'Resident',email:'local-signup@example.test',phone:'',address1:''};
 reserve.data.auth=A.fixtureAuth('local-signup',false);for(const k of ['applications','messages','payments','inspections'])reserve.data[k]=[];
 reserve.data.inspection_slots=reserve.data.inspection_slots.map((s,i)=>({...s,id:'slot-signup-'+i}));
 reserve.binding={people:[{person_id:'person-signup',name:'Reserved synthetic registrant'}],accounts:[{app_id:'permitsf',account_id:'local-signup',owner_person_id:'person-signup'}],objects:{}};
 return [...packs,reserve];
}
function generate(){const packs=bank(),body=JSON.stringify(packs,null,2)+'\n',target=path.join(root,'fixtures/users.json');fs.writeFileSync(target,body);
 const sums={};for(const k of ['applications','inspection_slots','inspections','payments','messages'])sums[k]=packs.reduce((n,p)=>n+p.data[k].length,0);
 const counts={};for(const p of packs)for(const a of p.data.applications)counts[a.service_id]=(counts[a.service_id]??0)+1;
 const manifest={provenance:'deterministic synthetic data only; each pack is a complete independently bound local Core fixture; no real identities or transactions',registered_users:packs.filter(p=>p.data.auth.registered).length,reserved_signup_users:1,totals:sums,by_service:counts,by_role:Object.fromEntries([...new Set(packs.map(p=>p.role))].map(k=>[k,packs.filter(p=>p.role===k).length])),sha256:crypto.createHash('sha256').update(body).digest('hex')};
 fs.writeFileSync(path.join(root,'fixtures/users.manifest.json'),JSON.stringify(manifest,null,2)+'\n');console.log(manifest);}
if(require.main===module)generate();
module.exports={bank,generate};
