'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const gui=path.resolve(__dirname,'../gui'), facts=require('../data/indy-public-facts.json').rows;
const evaluation=require('../data/evaluation-v1.json').items;
const smoke=require('../fixtures/minimal.json').items;
const ids=Object.keys(facts);
a.equal(ids.length,44);
a.deepEqual(evaluation.map(x=>x.id),ids);
a.equal(new Set(Object.values(facts).map(f=>f.record_url)).size,44);
for(const {id,...item} of evaluation){
 const f=facts[id], s=smoke.find(i=>i.id===id);
 a.match(f.record_url,/^https:\/\/indypl-lot\.myturn\.com\/library\/inventory\/show\/\d+$/);
 a.equal(item.name,f.name,id);a.equal(item.description,f.description,id);
 a.equal(item.category,f.source_category,id);a.equal(item.brand,f.manufacturer||undefined,id);
 a.equal(item.specification,f.model||undefined,id);
 if(s)a.deepEqual(s,{id,...item},id);
}
a.equal(smoke.length,8);
a.ok(smoke.every(i=>ids.includes(i.id)));
a.deepEqual(require('../gui/credits.json'),[]);
const credits=fs.readFileSync(path.join(gui,'credits.html'),'utf8');
a.match(credits,/No product photographs are included/);
a.doesNotMatch(credits,/SHA-?256|[0-9a-f]{64}|PALE|Original photo|<img\b/i);
function inspect(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()){inspect(file);continue;}
  a.ok(entry.isFile(),file);
  if(file===path.join(gui,"favicon.svg")){a.match(fs.readFileSync(file,"utf8"),/^<svg /);continue;}
  a.doesNotMatch(file,/\.(?:jpe?g|png|gif|webp|avif|svg)$/i);
  a.doesNotMatch(fs.readFileSync(file,'utf8'),/data:image\/|\/photos\/|<img\b|background-image\s*:\s*url/i,file);
 }
}
inspect(gui);
const report=require('../data/coverage-v1.json').record_sources;
a.equal(report.public_catalog_snapshot.items_with_original_photos,0);
a.equal(report.by_record_kind.items.mixed_real_and_authored,44);
console.log('PASS: 44 distinct IndyPL records match the catalog, eight smoke items match, zero packaged product photos; local favicon present.');
