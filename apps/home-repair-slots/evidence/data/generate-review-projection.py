"""Generate review-only labelled projections; never edit runtime fixtures."""
from pathlib import Path
from copy import deepcopy
import calendar, collections, datetime, hashlib, json
app=Path(__file__).resolve().parents[2]
out=app/'evidence/data'
read=lambda p:json.loads((app/p).read_text())
def dump(name,data):
    (out/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
rows=[('smoke', {'data':read('fixtures/minimal.json'),'binding':read('fixtures/binding.json'),'virtual_now':read('fixtures/clock.json')['initial_time']},'authored')]
for n,f in [('willow','seed.json'),('cedar','cedar.seed.json'),('fern','fern.seed.json')]:
    rows.append((n,read('evaluation/'+f),'synthetic-repair-'+n))
market=read('evaluation/sf-market.json')
labels={};seeds={};clocks={};tot=collections.Counter()
specs=[
 ('providers','data.providers',None,True,'Fictional providers in the formally approved one-service synthetic appointment scenario; not published Taskrabbit Taskers.'),
 ('offers','data.offers','start',True,'Fictional appointment availability and prices in the approved scenario; not observed current offers.'),
 ('past_slots','data.past_slots','start',False,'Private prior appointment state; independently authored.'),
 ('bookings','data.bookings',None,False,'Fictional household booking records.'),
 ('reservations','data.reservations',None,False,'Fictional household booking previews.'),
 ('history','data.history','at',False,'Private fictitious household activity ledger.'),
 ('people','binding.people',None,False,'Synthetic bound principals, no real private people.'),
 ('accounts','binding.accounts',None,False,'Synthetic account ownership bindings.'),
 ('market_context','data.market_context','month_end',True,'Public DataSF city/NAICS monthly aggregates, independently derived from a grouped source query; not individual Taskrabbit providers.')]
for n,s,src in rows:
    d=s['data']; data=deepcopy(d);data['offers']=[];data['past_slots']=[]
    at=datetime.datetime.fromisoformat(s['virtual_now'])
    for r in data.pop('slots'):
        (data['offers'] if datetime.datetime.fromisoformat(r['start'])>=at else data['past_slots']).append(r)
    # The same public aggregate table appears in three evaluation seeds. Use a
    # single explicitly deduplicated projection below, retaining no false 3x count.
    assert d.get('market_context',[]) in ([],market['records'])
    data['market_context']=[]
    p={'data':data,'binding':deepcopy(s['binding']),'virtual_now':s['virtual_now']}
    for kind,path,date,public,reason in specs:
        scope,key=path.split('.')
        for i,r in enumerate(p[scope][key]):
            rid=f'{n}-{kind}-{i+1:03d}'
            r['_evidence_id']=rid
            labels[rid]={'label':'synthetic','source_id':src,'reason':reason}
            tot[kind]+=1
    fn=f'{n}-projection.json'
    dump(fn,p);seeds[n]=fn;clocks['evidence/data/'+fn]=s['virtual_now']
p={'data':{k:[] for k,_,_,_,_ in specs if k not in ('people','accounts')},'binding':{'people':[],'accounts':[]},'virtual_now':rows[1][1]['virtual_now']}
for r0 in market['records']:
    r=deepcopy(r0);y,m=map(int,r['month'].split('-'));r['month_end']=f'{y:04d}-{m:02d}-{calendar.monthrange(y,m)[1]:02d}'
    rid='market-'+r['month']+'-'+r['naics'];r['_evidence_id']=rid;p['data']['market_context'].append(r)
    labels[rid]={'label':'real','source_id':'datasf-registered-business-locations','collected_at':market['collected_at'],'page_sha256':market['source_sha256'],'reason':'Archived exact aggregate computed from the original grouped public API response; source response digest is recorded in sf-market.json. Original raw response was not separately retained in this checkout.'}
    tot['market_context']+=1
dump('market-context-deduplicated.json',p);clocks['evidence/data/market-context-deduplicated.json']=p['virtual_now']
kinds=[]
for kind,path,date,public,reason in specs:
    row={'kind':kind,'path':path,'id_field':'_evidence_id','date_field':date,'public':public,'reason':reason}
    if not public:row['people']='invented'
    if kind in ('providers','offers'):row['public_fields']=[];row['identifying_fields']=[];row['people']='invented'
    if kind=='offers':row['time_sensitive']=True
    if kind=='market_context':row['public_fields']=['month','naics','active_locations'];row['identifying_fields']=[]
    kinds.append(row)
manifest={'schema':'pale.real-data.v1','app':'home-repair-slots','product':'Taskrabbit (original narrow synthetic booking scope; separate DataSF aggregate context)','timezone':'Asia/Shanghai','seed_files':list(clocks),'clocks':clocks,'labels':'evidence/data/labels.json','kinds':kinds,
'local_collection':[],'local_distributions':{},'product_counts':[], 'product_domains':['taskrabbit.com','taskrabbit.ca'],
'selection':'All records from the original default smoke and all three separately bound evaluation profiles are projected without changing source values. Shared 46 public aggregate rows are counted once in the explicit deduplicated projection. The original scope approved fictional providers and appointment data; no individual Taskrabbit listings or private records were collected. Account bindings and booking histories remain synthetic. The original grouped DataSF response digest is archived; raw bytes and original page measurements are not available in this checkout. Do not interpret this as a full marketplace data report.',
'pictures':{'policy':'One separate rights-cleared installed cabinet-hinge illustration, not Taskrabbit or a provider image; synthetic provider monograms','licence':'CC BY 2.0 photograph; MIT authored app assets; see gui/README.md'},
'note':'No false original collection statistics, screenshots or source-sampling claim. Public provider and offer kinds remain synthetic and should be flagged by the official checker. DataSF aggregate source and sharing are separately documented. The manifest enumerates current scope and makes outstanding expanded marketplace scope visible. This is not an official data gate pass.'}
# No raw Taskrabbit records and no private raw source records. Explicit actual
# source-related built-in scan is executed by the checker. Do not assert a
# separate raw identifier scan was complete; original aggregate raw is unavailable.
dump('labels.json',labels);dump('real-data.json',manifest)
dump('projection-counts.json',{'records_by_kind':dict(tot),'source_seed_digests':{str(p.relative_to(app)):hashlib.sha256(p.read_bytes()).hexdigest() for p in [app/'fixtures/minimal.json',app/'evaluation/seed.json',app/'evaluation/cedar.seed.json',app/'evaluation/fern.seed.json',app/'evaluation/sf-market.json']}})
print('Projected records',dict(tot))
