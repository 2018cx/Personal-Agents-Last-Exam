'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {aggregate}=require('../../evaluation/fetch-market.cjs');
const frozen=require('../../evaluation/sf-market.json');
const reference=require('../data/market-source-recheck.json');
const asset=require('../../gui/public/market-context.json');
const raw=fs.readFileSync(path.join(__dirname,'current-grouped-api.json'));
const fresh=aggregate(raw,reference.current_collected_at);
assert.equal(fresh.source_sha256,reference.current_raw_sha256);
assert.equal(fresh.group_count,763);
assert.equal(fresh.location_count,894);
assert.equal(asset.records.length,46);
assert.equal(asset.license,'PDDL-1.0');
assert.equal(asset.source_url,fresh.source_url);
for(const [i,row] of asset.records.entries()){
 assert.deepEqual({month:row.month,naics:row.naics,active_locations:row.active_locations},frozen.records[i]);
 assert.deepEqual({month:row.month,naics:row.naics,active_locations:row.current_active_locations},fresh.records[i]);
 assert.equal(row.unchanged,row.active_locations===row.current_active_locations);
}
assert.equal(asset.records.filter(r=>r.unchanged).length,23);
assert.ok(asset.records.filter(r=>!r.unchanged).every(r=>r.current_active_locations-r.active_locations===2));
console.log('PASS: 763 groups / 894 locations; 46/46 archived and 46/46 refreshed display values, 23 unchanged / 23 +2, exact SHA-256.');
