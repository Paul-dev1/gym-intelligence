import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {afterAll,beforeAll,describe,expect,it} from 'vitest';

const alice='00000000-0000-4000-8000-000000000001';
const bob='00000000-0000-4000-8000-000000000002';
const carol='00000000-0000-4000-8000-000000000003';
const d1='00000000-0000-4000-8000-000000000101';
const d2='00000000-0000-4000-8000-000000000102';
const db=new PGlite();
const sql=readFileSync(new URL('../../../supabase/migrations/20261218090000_friends.sql',import.meta.url),'utf8');

beforeAll(async()=>{
  // Same database roles and auth.uid() contract as Supabase, exercised in an
  // embedded PostgreSQL engine. Actual GoTrue sign-up/sign-in is separate.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
    $$;
    insert into auth.users values ('${alice}'),('${bob}'),('${carol}');
  `);
  await db.exec(sql);
},20000);
afterAll(async()=>{await db.close();});

async function as<T>(user:string,statement:string,params:unknown[]=[]){
  return db.transaction(async(tx)=>{
    await tx.exec(user?'set local role authenticated':'set local role anon');
    await tx.query("select set_config('request.jwt.claim.sub',$1,true)",[user]);
    return (await tx.query<T>(statement,params)).rows;
  });
}
const rpc=(user:string,name:string,args:unknown[]=[])=>as<Record<string,unknown>>(user,
  'select public.'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as data',args);
const records=(user:string)=>as<{owner:string,weight:string,recorded_at:Date}>(user,'select * from public.gym_friend_records()');
const pr='[{"recorded_at":"2026-01-03T10:00:00Z","weight":90,"reps":4}]';
const share=(user:string,enable:boolean=true,device=d1,rows=pr)=>
  rpc(user,'gym_pr_publish',['bench','Bankdrücken',device,rows,enable]);

describe('PostgreSQL: Datenschutzregeln für Freunde',()=>{
  it('allows only confirmed unblocked friends to read explicitly published PRs',async()=>{
    await expect(rpc('','gym_social_state')).rejects.toThrow(/permission denied/);
    await expect(as(alice,'select * from gym_social.records')).rejects.toThrow(/permission denied/);
    await rpc(alice,'gym_profile_save',['alice',null]);
    await rpc(bob,'gym_profile_save',['bob','data:image/png;base64,AAAA']);
    await rpc(carol,'gym_profile_save',['carol',null]);
    const exact=await rpc(alice,'gym_profile_lookup',['bob']);
    expect(exact[0].data).toEqual({id:bob,username:'bob'});
    expect((await rpc(alice,'gym_profile_lookup',['bo']))[0].data).toBeNull();
    expect((await share(alice,false))[0].data).toBe(false); // private by default
    expect((await share(alice))[0].data).toBe(true);
    expect(await records(bob)).toEqual([]);
    await rpc(alice,'gym_connection_change',[bob,'request']);
    await expect(rpc(alice,'gym_connection_change',[bob,'accept'])).rejects.toThrow(/no incoming request/);
    expect(await records(bob)).toEqual([]);
    const waiting=(await rpc(alice,'gym_social_state'))[0].data;
    expect(waiting).toMatchObject({connections:[{username:'bob',avatar:null,status:'outgoing'}]});
    await rpc(bob,'gym_connection_change',[alice,'accept']);
    expect((await records(bob)).map(x=>x.owner)).toEqual([alice]);
    expect((await records(bob))[0].recorded_at.toISOString()).toBe('2026-01-03T00:00:00.000Z');
    expect(await records(carol)).toEqual([]);
    expect((await rpc(alice,'gym_social_state'))[0].data).toMatchObject({connections:[{username:'bob',avatar:'data:image/png;base64,AAAA',status:'friend'}]});
    expect((await share(alice,false,d2))[0].data).toBe(false);
    await expect(share(alice,false,d1,'[{"recorded_at":"2026-01-03T10:00:00Z","weight":-5,"reps":4}]')).rejects.toThrow(/invalid record weight/);
    expect(await records(bob)).toHaveLength(1); // failed change rolled back
    await rpc(alice,'gym_pr_unshare',['bench']);
    expect(await records(bob)).toEqual([]);
    expect((await share(alice,false))[0].data).toBe(false); // background sync cannot reenable
    await share(alice);
    await rpc(bob,'gym_connection_change',[alice,'block']);
    expect(await records(bob)).toEqual([]);
    expect((await rpc(alice,'gym_profile_lookup',['bob']))[0].data).toBeNull();
    await expect(rpc(alice,'gym_connection_change',[bob,'request'])).rejects.toThrow(/profile unavailable/);
    await rpc(bob,'gym_connection_change',[alice,'unblock']);
    expect(await records(bob)).toEqual([]); // relationship must be re-created
  },20000);
  it('allows request cancel/decline and friend removal but not bypassing roles',async()=>{
    await rpc(carol,'gym_connection_change',[bob,'request']);
    await rpc(bob,'gym_connection_change',[carol,'cancel']);
    expect((await rpc(bob,'gym_social_state'))[0].data).toMatchObject({connections:[{username:'carol',status:'incoming'}]});
    await rpc(carol,'gym_connection_change',[bob,'cancel']);
    expect((await rpc(bob,'gym_social_state'))[0].data).toMatchObject({connections:[]});
    await rpc(carol,'gym_connection_change',[bob,'request']);
    await rpc(bob,'gym_connection_change',[carol,'decline']);
    expect((await rpc(carol,'gym_social_state'))[0].data).toMatchObject({connections:[]});
    await rpc(carol,'gym_connection_change',[bob,'request']);
    await rpc(bob,'gym_connection_change',[carol,'accept']);
    await share(carol);
    expect(await records(bob)).toHaveLength(1);
    await rpc(bob,'gym_connection_change',[carol,'remove']);
    expect(await records(bob)).toEqual([]);
  },20000);
});
