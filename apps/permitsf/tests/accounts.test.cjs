'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const A=require('../accounts.cjs'),plugin=require('../plugin.cjs'),D=require('../domain.cjs'),bank=require('../fixtures/users.json'),manifest=require('../fixtures/users.manifest.json');
const now='2026-12-31T16:00:00.000Z',get=id=>structuredClone(bank.find(p=>p.account_id===id).data);
test('110 independently bound users, complete service histories and no duplicated identifiers',()=>{
 assert.equal(bank.length,111);assert.equal(bank.filter(x=>x.data.auth.registered).length,110);
 assert.equal(new Set(bank.map(x=>x.data.profile.email)).size,111);
 assert.equal(new Set(bank.map(x=>x.binding.people[0].person_id)).size,111);
 assert.equal(new Set(bank.map(x=>x.data.auth.salt)).size,111);
 const ids=[],counts={};
 for(const p of bank){
  assert.equal(p.data.account_id,p.account_id);assert.equal(p.binding.accounts[0].account_id,p.account_id);
  assert.match(p.data.profile.email,/@example\.test$/);assert.ok(p.data.profile.phone===''||/^(415|628)-555-01\d\d$/.test(p.data.profile.phone));
  A.validateAuth(p.data);plugin.validateSeed({binding:p.binding},p.data);
  for(const k of ['applications','inspection_slots','inspections','payments','messages'])if(p.account_id!=='local-signup')ids.push(...p.data[k].map(x=>x.id));
  for(const a of p.data.applications){counts[a.service_id]=(counts[a.service_id]??0)+1;if(a.details)D.applicationDetails(a.details,D.serviceById.get(a.service_id),true,now);}
 }
 assert.deepEqual(counts,manifest.by_service);assert.equal(Object.keys(counts).length,13);assert.equal(new Set(ids).size,ids.length);
 assert.equal(manifest.totals.applications,476);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../fixtures/users.json'))).digest('hex'),manifest.sha256);
});
test('genuine scoped password authentication, including legacy Jordan seed',()=>{
 const d=get('local-user-001');
 assert.throws(()=>A.signIn(d,{email:'local-user-002@example.test',password:A.fixturePassword('local-user-002')},now),{code:'invalid_credentials'});
 assert.throws(()=>A.signIn(d,{email:d.profile.email,password:'NotThePassword2026!'},now),{code:'invalid_credentials'});
 assert.deepEqual(A.signIn(d,{email:d.profile.email,password:A.fixturePassword(d.account_id)},now),{session:{signed_in:true,display_name:d.profile.first_name+' '+d.profile.last_name}});
 assert.equal(A.signOut(d).session.signed_in,false);assert.equal(A.session(d).display_name,null);
 const jordan=structuredClone(require('../fixtures/minimal.json'));A.validateAuth(jordan);
 assert.throws(()=>A.signIn(jordan,{email:jordan.profile.email,password:'unknown'},now),{code:'invalid_credentials'});
 assert.equal(A.signIn(jordan,{email:jordan.profile.email,password:'PermitSF-Jordan-2026!'},now).session.signed_in,true);
});
test('local signup verifies exact bound email with resumable one-use challenge',()=>{
 const d=get('local-signup'),p={email:d.profile.email,password:'Synthetic-Account-2026!',first_name:'Casey',last_name:'Vale'};
 assert.throws(()=>A.signUp(d,{...p,email:'actual@example.com'},now),{code:'invalid_credentials'});
 const r=A.signUp(d,p,now);assert.equal(r.session.signed_in,false);assert.match(r.local_code,/^[0-9a-f]{12}$/);
 assert.notEqual(d.auth.challenge.digest,r.local_code);assert.notEqual(d.auth.password_hash,p.password);
 assert.throws(()=>A.signIn(d,p,now),{code:'invalid_credentials'});
 const fresh=A.verificationResend(d,{email:d.profile.email},now);
 assert.throws(()=>A.verify(d,{code:r.local_code},now),{code:'invalid_credentials'});
 assert.throws(()=>A.verify(d,{code:fresh.local_code},'2026-12-31T17:00:00Z'),{code:'invalid_credentials'});
 A.verify(d,{code:fresh.local_code},now);assert.equal(d.auth.challenge,null);
 assert.throws(()=>A.verify(d,{code:fresh.local_code},now),{code:'invalid_state'});
 assert.equal(A.signIn(d,p,now).session.signed_in,true);
});
test('password recovery expires and invalidates prior password, never exports credentials in session',()=>{
 const d=get('local-user-003'),old=A.fixturePassword(d.account_id),p='Synthetic-Reset-2027!';
 assert.throws(()=>A.recoveryStart(d,{email:'local-user-004@example.test'},now),{code:'invalid_credentials'});
 const r=A.recoveryStart(d,{email:d.profile.email},now);
 assert.throws(()=>A.recoveryFinish(d,{code:r.local_code,password:p},'2026-12-31T17:00:00Z'),{code:'invalid_credentials'});
 assert.equal(A.recoveryFinish(d,{code:r.local_code,password:p},now).session.signed_in,false);
 assert.throws(()=>A.recoveryFinish(d,{code:r.local_code,password:p},now),{code:'invalid_credentials'});
 assert.throws(()=>A.signIn(d,{email:d.profile.email,password:old},now),{code:'invalid_credentials'});
 const out=A.signIn(d,{email:d.profile.email,password:p},now);
 assert.deepEqual(Object.keys(out.session).sort(),['display_name','signed_in']);assert.equal(out.session.signed_in,true);
});
