import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const url = process.env.LOCAL_SUPABASE_URL;
const key = process.env.LOCAL_SUPABASE_KEY;
if (!url || !key || !['localhost', '127.0.0.1'].includes(new URL(url).hostname)) {
  throw Error('LOCAL_SUPABASE_URL and LOCAL_SUPABASE_KEY must identify an isolated local stack.');
}
const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const client = () => createClient(url, key, opts);
const suffix = randomUUID().slice(0,8);
const exercise = 'test:bankdruecken';
const password = randomUUID();

async function ok(promise) {
  const { data, error } = await promise;
  assert.equal(error, null, error?.message);
  return data;
}
async function account(name) {
  const owner = client();
  const email = `${name}-${suffix}@example.com`;
  await ok(owner.auth.signUp({email,password}));
  await ok(owner.auth.signOut());
  const { user } = await ok(owner.auth.signInWithPassword({email,password}));
  await ok(owner.rpc('gym_profile_save', {p_username:`${name}_${suffix}`,p_avatar:null}));
  return { owner, id:user.id };
}
const [a,b] = await Promise.all([account('alpha'),account('beta')]);
const aRPC = (f,args) => ok(a.owner.rpc(f,args));
const bRPC = (f,args) => ok(b.owner.rpc(f,args));
const device = randomUUID();
const otherDevice = randomUUID();
const records = (weight) => [{recorded_at:'2026-03-04T18:00:00Z',weight,reps:5}];
const publish = (weight, enable, id = device) => aRPC('gym_pr_publish',{p_key:exercise,p_label:'Bankdrücken',p_device:id,p_records:records(weight),p_enable:enable});
const relationship = (rpc,id,action) => rpc('gym_connection_change',{p_target:id,p_action:action});
const get = (rpc) => rpc('gym_friend_records');
assert.equal((await client().rpc('gym_friend_records')).error !== null,true);
assert.equal((await b.owner.schema('gym_social').from('records').select('*')).error !== null,true);
assert.equal(await publish(75,false), false);
assert.equal(await publish(75,true), true);
assert.equal((await get(aRPC))[0].weight,75);
assert.deepEqual(await get(bRPC),[]);
assert.equal((await bRPC('gym_profile_lookup',{p_query:`alpha_${suffix}`})).id,a.id);
await relationship(aRPC,b.id,'request');
assert.equal((await bRPC('gym_social_state')).connections[0].status,'incoming');
assert.deepEqual(await get(bRPC),[]);
await relationship(bRPC,a.id,'decline');
assert.deepEqual((await bRPC('gym_social_state')).connections,[]);
await relationship(aRPC,b.id,'request');
await relationship(aRPC,b.id,'cancel');
assert.deepEqual((await bRPC('gym_social_state')).connections,[]);
await relationship(aRPC,b.id,'request');
await relationship(bRPC,a.id,'accept');
assert.equal((await get(bRPC))[0].weight,75);
assert.equal(await publish(80,false,otherDevice),false);
assert.equal(await publish(82.5,false),true);
assert.equal((await get(bRPC))[0].weight,82.5);
await aRPC('gym_pr_unshare',{p_key:exercise});
assert.deepEqual(await get(bRPC),[]);
assert.equal(await publish(85,true),true);
await relationship(bRPC,a.id,'block');
assert.deepEqual(await get(bRPC),[]);
assert.equal(await aRPC('gym_profile_lookup',{p_query:b.id}),null);
console.log('Registrierung, Anmeldung, Freundschaft, Freigaben, Aktualisierung und Blockieren gegen lokales Supabase geprüft.');
