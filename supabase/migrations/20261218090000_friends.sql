-- Only RPCs can access social tables. No local workout, diet, measurement or
-- progress-photo tables are represented here.
create schema gym_social;
revoke all on schema gym_social from public, anon, authenticated;
create table gym_social.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  avatar text check (length(avatar) <= 48000 and avatar ~ '^data:image/(jpeg|png);base64,[A-Za-z0-9+/]+=*$')
);
create table gym_social.relationships (
  lo uuid not null references gym_social.profiles(id) on delete cascade,
  hi uuid not null references gym_social.profiles(id) on delete cascade,
  sender uuid not null check (sender = lo or sender = hi),
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (lo, hi), check (lo < hi)
);
create index relationships_hi on gym_social.relationships(hi);
create table gym_social.blocks (
  blocker uuid not null references gym_social.profiles(id) on delete cascade,
  blocked uuid not null references gym_social.profiles(id) on delete cascade,
  primary key (blocker, blocked), check (blocker <> blocked)
);
create index blocks_blocked on gym_social.blocks(blocked);
create table gym_social.sharing (
  owner uuid not null references gym_social.profiles(id) on delete cascade,
  exercise_key text not null check (length(exercise_key) between 1 and 200),
  label text not null check (length(label) between 1 and 100),
  device uuid not null,
  primary key (owner, exercise_key)
);
create table gym_social.records (
  owner uuid not null,
  exercise_key text not null,
  recorded_at timestamptz not null,
  weight numeric(8,3) not null check (weight >= 0 and weight <= 5000),
  reps int not null check (reps between 1 and 100),
  primary key (owner, exercise_key, recorded_at, weight, reps),
  foreign key (owner, exercise_key) references gym_social.sharing(owner, exercise_key) on delete cascade
);
alter table gym_social.profiles enable row level security;
alter table gym_social.relationships enable row level security;
alter table gym_social.blocks enable row level security;
alter table gym_social.sharing enable row level security;
alter table gym_social.records enable row level security;
revoke all on all tables in schema gym_social from public, anon, authenticated;

create function gym_social.require_user() returns uuid language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  return auth.uid();
end $$;
create function gym_social.is_blocked(a uuid,b uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from gym_social.blocks x where (x.blocker=a and x.blocked=b) or (x.blocker=b and x.blocked=a))
$$;

create function public.gym_profile_save(p_username text,p_avatar text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := gym_social.require_user();
begin
  insert into gym_social.profiles(id,username,avatar) values (me,lower(trim(p_username)),nullif(p_avatar,''))
  on conflict (id) do update set username=excluded.username,avatar=excluded.avatar;
end $$;

create function public.gym_profile_lookup(p_query text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := gym_social.require_user(); q text := lower(trim(p_query)); result jsonb;
begin
  if not exists (select 1 from gym_social.profiles p where p.id=me) then return null; end if;
  -- Exact username/personal ID lookup only: no public list, prefix search or email.
  select jsonb_build_object('id',p.id,'username',p.username) into result
    from gym_social.profiles p where p.id<>me and (p.username=q or p.id::text=q)
      and not gym_social.is_blocked(me,p.id) limit 1;
  return result;
end $$;

create function public.gym_social_state() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := gym_social.require_user();
begin
  return jsonb_build_object(
    'profile',(select jsonb_build_object('id',p.id,'username',p.username,'avatar',p.avatar) from gym_social.profiles p where p.id=me),
    'connections',coalesce((
      select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username,'avatar',case when r.accepted then p.avatar else null end,
        'status',case when r.accepted then 'friend' when r.sender=me then 'outgoing' else 'incoming' end) order by p.username)
      from gym_social.relationships r join gym_social.profiles p on p.id=case when r.lo=me then r.hi else r.lo end
      where (r.lo=me or r.hi=me) and not gym_social.is_blocked(me,p.id)
    ),'[]'::jsonb),
    'blocks',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'username',p.username) order by p.username)
      from gym_social.blocks b join gym_social.profiles p on p.id=b.blocked where b.blocker=me),'[]'::jsonb),
    'sharing',coalesce((select jsonb_agg(jsonb_build_object('key',s.exercise_key,'label',s.label,'device',s.device) order by s.label)
      from gym_social.sharing s where s.owner=me),'[]'::jsonb));
end $$;

create function public.gym_connection_change(p_target uuid,p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := gym_social.require_user(); a uuid := least(me,p_target); b uuid := greatest(me,p_target);
begin
  if me=p_target or p_target is null or not exists(select 1 from gym_social.profiles where id=me)
    or not exists(select 1 from gym_social.profiles where id=p_target) then raise exception 'profile unavailable'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text||':'||b::text,0));
  if p_action='block' then
    insert into gym_social.blocks values(me,p_target) on conflict do nothing;
    delete from gym_social.relationships where lo=a and hi=b;
  elsif p_action='unblock' then
    delete from gym_social.blocks where blocker=me and blocked=p_target;
  elsif gym_social.is_blocked(me,p_target) then
    raise exception 'profile unavailable';
  elsif p_action='request' then
    insert into gym_social.relationships(lo,hi,sender) values(a,b,me) on conflict do nothing;
  elsif p_action='accept' then
    update gym_social.relationships set accepted=true where lo=a and hi=b and sender=p_target and not accepted;
    if not found then raise exception 'no incoming request'; end if;
  elsif p_action='decline' then
    delete from gym_social.relationships where lo=a and hi=b and sender=p_target and not accepted;
  elsif p_action='cancel' then
    delete from gym_social.relationships where lo=a and hi=b and sender=me and not accepted;
  elsif p_action='remove' then
    delete from gym_social.relationships where lo=a and hi=b and accepted;
  else
    raise exception 'unknown action';
  end if;
end $$;

create function public.gym_pr_publish(p_key text,p_label text,p_device uuid,p_records jsonb,p_enable boolean default false) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := gym_social.require_user();
begin
  if jsonb_typeof(p_records) is distinct from 'array' or jsonb_array_length(p_records)>500 then
    raise exception 'invalid record list';
  end if;
  if exists(select 1 from jsonb_to_recordset(p_records) as x(recorded_at timestamptz)
    where x.recorded_at is null or not pg_catalog.isfinite(x.recorded_at)
      or x.recorded_at < '1900-01-01'::timestamptz or x.recorded_at > now()+interval '2 days') then
    raise exception 'invalid record date';
  end if;
  if p_enable then
    -- Keep private per-account storage bounded without limiting exercise kinds.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('share:'||me::text,0));
    if not exists(select 1 from gym_social.sharing where owner=me and exercise_key=p_key)
       and (select count(*) from gym_social.sharing where owner=me) >= 500 then
      raise exception 'sharing limit reached';
    end if;
    insert into gym_social.sharing(owner,exercise_key,label,device) values (me,p_key,p_label,p_device)
    on conflict(owner,exercise_key) do update set label=excluded.label,device=excluded.device;
  else
    perform 1 from gym_social.sharing where owner=me and exercise_key=p_key and device=p_device for update;
    if not found then return false; end if;
  end if;
  delete from gym_social.records where owner=me and exercise_key=p_key;
  if exists(select 1 from jsonb_to_recordset(p_records) as x(weight numeric,reps int)
    where x.weight is null or x.weight < 0 or (x.weight > 0 and x.weight < 0.001) or x.weight > 5000 or x.reps is null or x.reps not between 1 and 100) then
    raise exception 'invalid record weight or repetitions' using errcode = '23514';
  end if;
  insert into gym_social.records(owner,exercise_key,recorded_at,weight,reps)
    select me,p_key,n.day::timestamp at time zone 'UTC',n.weight,n.reps
    from (
      select day,weight,reps,
        row_number() over(partition by day order by weight desc,reps desc) as max_weight,
        row_number() over(partition by day order by
          (case when reps=1 then weight else weight*(1+reps/30.0) end) desc,weight desc,reps desc) as max_estimate
      from (
        select (x.recorded_at at time zone 'UTC')::date as day,round(x.weight,3) as weight,x.reps
        from jsonb_to_recordset(p_records) as x(recorded_at timestamptz,weight numeric,reps int)
      ) day_records
    ) n where n.max_weight=1 or n.max_estimate=1
    on conflict do nothing;
  return true;
end $$;

create function public.gym_pr_unshare(p_key text) returns void
language sql security definer set search_path = '' as $$
  delete from gym_social.sharing where owner=gym_social.require_user() and exercise_key=p_key
$$;

create function public.gym_friend_records() returns table (
  owner uuid, username text, exercise_key text,label text,recorded_at timestamptz,weight numeric,reps int
) language sql stable security definer set search_path = '' as $$
  with viewer as (select gym_social.require_user() as id),
  circle as (
    select v.id as id from viewer v
    union all
    select case when r.lo=v.id then r.hi else r.lo end from gym_social.relationships r cross join viewer v
      where r.accepted and (r.lo=v.id or r.hi=v.id)
        and not gym_social.is_blocked(v.id,case when r.lo=v.id then r.hi else r.lo end)
  )
  select rr.owner,p.username,rr.exercise_key,s.label,rr.recorded_at,rr.weight,rr.reps
    from circle c join gym_social.records rr on rr.owner=c.id
      join gym_social.sharing s on s.owner=rr.owner and s.exercise_key=rr.exercise_key
      join gym_social.profiles p on p.id=rr.owner
  order by rr.recorded_at,rr.owner,rr.exercise_key,rr.weight,rr.reps
$$;

revoke all on function public.gym_profile_save(text,text),public.gym_profile_lookup(text),public.gym_social_state(),
  public.gym_connection_change(uuid,text),public.gym_pr_publish(text,text,uuid,jsonb,boolean),public.gym_pr_unshare(text),public.gym_friend_records()
  from public, anon, authenticated;
grant execute on function public.gym_profile_save(text,text),public.gym_profile_lookup(text),public.gym_social_state(),
  public.gym_connection_change(uuid,text),public.gym_pr_publish(text,text,uuid,jsonb,boolean),public.gym_pr_unshare(text),public.gym_friend_records()
  to authenticated;
