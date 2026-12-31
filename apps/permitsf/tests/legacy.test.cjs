'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {records,manifest,sourceUrl}=require('../legacy.cjs');
function histogram(values){const o={};for(const v of values)o[v]=(o[v]??0)+1;return o;}
test('legacy immutable source count, source names and all address relationships',()=>{
 assert.equal(sourceUrl,'https://data.sf.gov/Housing-and-Buildings/Building-Permits/i98e-djp9');
 assert.equal(manifest.license,'PDDL');
 assert.equal(records.length,28743);
 assert.equal(new Set(records.map(r=>r.recordid)).size,28743);
 assert.equal(new Set(records.map(r=>r.recordno)).size,26539);
 assert.deepEqual(histogram(records.map(r=>r.submitted_date.slice(0,7))),manifest.monthly_rows);
 assert.deepEqual(histogram(records.map(r=>r.status_detail)),manifest.status_rows);
 assert.deepEqual(histogram(records.map(r=>r.recordtype)),manifest.type_rows);
 for(const r of records){
  const s=r.legacy_source_record;
  assert.equal(r.source,'datasf_legacy');assert.equal(r.recordid,'legacy-'+s.record_id);
  assert.equal(r.legacy_record_id,s.record_id);
  assert.equal(r.recordno,s.permit_number);
  assert.equal(r.submitted_date,s.permit_creation_date);
  assert.ok(r.submitted_date>='2025-01-01'&&r.submitted_date<'2026-02-01');
  assert.equal(r.status_detail,s.status);
  assert.equal(r.recordtype,s.permit_type_definition??'UNKNOWN');
  assert.equal(r.streetno??'',(s.street_number||'')+(s.street_number_suffix||''));
  assert.equal(r.streetname??'', [s.street_name,s.street_suffix].filter(Boolean).join(' ').toUpperCase());
  assert.equal(r.postalcode,s.zipcode);
  assert.equal(r.permit_issued_date,s.issued_date);
  assert.equal(r.completed_date,s.completed_date);
  assert.ok(!('expiration_date' in r));
  assert.equal(r.url.url,'https://data.sf.gov/resource/i98e-djp9.json?record_id='+s.record_id);
  assert.ok(!Object.keys(s).some(k=>!manifest.selected_fields.includes(k)));
 }
});
test('legacy normalized exact byte hash is pinned in manifest',()=>{
 assert.equal(manifest.shards.length,4);
 const parts=manifest.shards.map(entry=>{const b=fs.readFileSync(path.join(__dirname,'..',entry.path));assert.equal(b.length,entry.bytes);assert(b.length<12*1024*1024);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),entry.sha256);assert.equal(JSON.parse(b).records.length,entry.rows);assert(b.toString().startsWith('{"records":['));assert(b.toString().endsWith(']}\n'));return b.subarray(12,b.length-3);});
 const full=Buffer.concat([Buffer.from('{"records":['),...parts.flatMap((b,i)=>i?[Buffer.from(','),b]:[b]),Buffer.from(']}\n')]);
 assert.equal(crypto.createHash('sha256').update(full).digest('hex'),manifest.normalized_catalog_sha256);
 assert.equal(manifest.canonical_jsonl_sha256,'bb31c42fcd5e4ff8f681e5f7386d237a8f084a25eda42df43d3194126f3a1213');
});
