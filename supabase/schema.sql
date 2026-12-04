-- =====================================================================
-- Zenith Yield (枝叶 · ZY FamilyTree) — Supabase database
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run again (everything is "create if not exists" / "or replace").
--
-- Data model
--   families      one row per family space.     family_key  e.g. ZYF-7K3Q9M  (unique)
--   family_users  which sign-in accounts belong to which family (admin / member)
--   clans         one row per surname line in a family.   clan_key   e.g. ZYC-R8TW2D (unique)
--   members       every person in the tree.               member_key e.g. ZYM-4HXN8Q2P (unique)
--   photos        photo metadata; the files are in Storage bucket "family-media"
--   activity      change log
--   messages      family chat: the family group room and one-to-one rooms between accounts
-- Every table is protected by Row Level Security: you only ever see families you belong to.
-- =====================================================================

create extension if not exists pgcrypto;

-- Short, readable, unique codes (no 0/O/1/I to avoid mix-ups).
create or replace function public.zy_code(prefix text, len int default 8)
returns text language plpgsql volatile set search_path = public, extensions as $$
declare
  alphabet text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  b bytea := gen_random_bytes(len);
  out text := '';
  i int;
begin
  for i in 0 .. len - 1 loop
    out := out || substr(alphabet, (get_byte(b, i) % 32) + 1, 1);
  end loop;
  return prefix || out;
end $$;

-- ---------------------------------------------------------------- tables
create table if not exists public.families (
  id          uuid primary key default gen_random_uuid(),
  family_key  text not null unique default public.zy_code('ZYF-', 6),
  name        text not null default '',
  join_code   text not null unique default public.zy_code('', 8),
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table if not exists public.family_users (
  family_id   uuid not null references public.families (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        text not null default 'member' check (role in ('admin', 'member')),
  email       text not null default '',
  joined_at   timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table if not exists public.clans (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references public.families (id) on delete cascade,
  clan_key    text not null unique default public.zy_code('ZYC-', 6),
  surname     text not null,
  created_at  timestamptz not null default now(),
  unique (family_id, surname)
);

create table if not exists public.members (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references public.families (id) on delete cascade,
  member_key  text not null unique default public.zy_code('ZYM-', 8),
  clan_id     uuid references public.clans (id) on delete set null,
  user_id     uuid references auth.users (id) on delete set null,
  name        text not null default '',
  name_en     text not null default '',
  surname     text not null default '',
  surname_zh  text not null default '',
  sex         text not null default 'm' check (sex in ('m', 'f')),
  birth       text not null default '',
  death       text not null default '',
  nationality text not null default '',
  hometown    text not null default '',
  city        text not null default '',
  job         text not null default '',
  phone       text not null default '',
  email       text not null default '',
  bio         text not null default '',
  privacy     text not null default 'all' check (privacy in ('all', 'direct', 'self')),
  father_id   uuid references public.members (id) on delete set null,
  mother_id   uuid references public.members (id) on delete set null,
  spouse_id   uuid references public.members (id) on delete set null,
  avatar_path text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null,
  check (father_id is distinct from id and mother_id is distinct from id and spouse_id is distinct from id)
);
create unique index if not exists members_one_account_per_family on public.members (family_id, user_id) where user_id is not null;
create index if not exists members_family on public.members (family_id);

create table if not exists public.photos (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references public.families (id) on delete cascade,
  photo_key   text not null unique default public.zy_code('ZYP-', 8),
  path        text not null default '',
  title       text not null default '',
  album       text not null default '',
  taken_on    text not null default '',
  tags        uuid[] not null default '{}',
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists photos_family on public.photos (family_id);

create table if not exists public.activity (
  id          bigint generated always as identity primary key,
  family_id   uuid not null references public.families (id) on delete cascade,
  at          timestamptz not null default now(),
  by_user     uuid references auth.users (id) on delete set null,
  by_name     text not null default '',
  what        text not null default ''
);
create index if not exists activity_family on public.activity (family_id, at desc);

-- Chat. room = 'family' (everyone in the family) or 'dm:<user id>:<user id>' (two accounts, ids sorted).
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  family_id   uuid not null references public.families (id) on delete cascade,
  room        text not null default 'family',
  sender      uuid default auth.uid() references auth.users (id) on delete set null,
  sender_name text not null default '',
  body        text not null default '' check (char_length(body) <= 4000),
  photo_path  text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists messages_room on public.messages (family_id, room, created_at desc);

-- ---------------------------------------------------------------- upgrades for older installs (safe to re-run)
-- Each surname line has its own invitation code; members remember who added them; an account remembers which line invited it.
alter table public.clans add column if not exists join_code text;
update public.clans set join_code = public.zy_code('', 8) where join_code is null;
alter table public.clans alter column join_code set default public.zy_code('', 8);
create unique index if not exists clans_join_code on public.clans (join_code);
alter table public.members add column if not exists surname_zh text not null default '';
alter table public.members add column if not exists created_by uuid references auth.users (id) on delete set null;
alter table public.members alter column created_by set default auth.uid();
alter table public.family_users add column if not exists clan_id uuid references public.clans (id) on delete set null;
-- Who can see whom: 'direct' (each person sees their direct family only, the default) or 'all' (everyone connected).
alter table public.families add column if not exists view_scope text not null default 'direct';
alter table public.families drop constraint if exists families_view_scope_check;
alter table public.families add constraint families_view_scope_check check (view_scope in ('direct', 'all'));
alter table public.family_users drop constraint if exists family_users_scope_check;
alter table public.family_users drop column if exists scope;
alter table public.messages drop constraint if exists messages_room_check;
alter table public.messages add constraint messages_room_check check (room = 'family' or room like 'dm:%' or room like 'clan:%');
-- Chat messages can be a poll or an event; 'extra' holds the poll options or the event's date, time and place.
alter table public.messages add column if not exists kind text not null default 'text';
alter table public.messages add column if not exists extra jsonb not null default '{}'::jsonb;
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text', 'poll', 'event'));
-- The sender can edit a text message or take it back (撤回); a message taken back keeps only that fact.
alter table public.messages add column if not exists edited_at timestamptz;
alter table public.messages add column if not exists recalled boolean not null default false;
create or replace function public.zy_message_change()
returns trigger language plpgsql as $$
begin
  if old.recalled then raise exception 'This message was taken back'; end if;
  if new.recalled then
    new.body := ''; new.photo_path := ''; new.extra := '{}'::jsonb; new.edited_at := old.edited_at;
  elsif new.body is distinct from old.body then
    if old.kind <> 'text' then raise exception 'Only text messages can be edited'; end if;
    if btrim(new.body) = '' and old.photo_path = '' then raise exception 'A message cannot be empty'; end if;
    new.edited_at := now();
  end if;
  new.photo_path := case when new.recalled then '' else old.photo_path end;
  new.extra := case when new.recalled then '{}'::jsonb else old.extra end;
  return new;
end $$;
drop trigger if exists zy_message_change on public.messages;
create trigger zy_message_change before update on public.messages for each row execute function public.zy_message_change();

-- ---------------------------------------------------------------- helpers
create or replace function public.zy_is_member(fid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.family_users where family_id = fid and user_id = auth.uid());
$$;

-- The owner (whoever started the family space) can fix anything in it. Space-wide settings are the owner's.
create or replace function public.zy_is_owner(fid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.families where id = fid and created_by = auth.uid())
     and exists (select 1 from public.family_users where family_id = fid and user_id = auth.uid());
$$;
-- kept for older callers: "admin of the whole space" is the owner
create or replace function public.zy_is_admin(fid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.zy_is_owner(fid);
$$;


-- ---------------------------------------------------------------- who can see whom
-- Other partners besides the one spouse: an earlier marriage (ex), a spouse who died (late), another wife
-- or husband at the same time (wife), or an unmarried partner (partner). One row per pair, stored with a < b.
create table if not exists public.partners (
  family_id  uuid not null references public.families (id) on delete cascade,
  a          uuid not null references public.members (id) on delete cascade,
  b          uuid not null references public.members (id) on delete cascade,
  kind       text not null default 'ex' check (kind in ('ex', 'late', 'wife', 'partner')),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (a, b),
  check (a < b)
);
create index if not exists partners_family_idx on public.partners (family_id);
alter table public.partners enable row level security;
grant select, insert, update, delete on public.partners to authenticated;

-- A person's own surname line (father's side), their mother's line and their spouse's line are
-- "their" big families. In each big family you see everyone in the line, their husbands and wives,
-- and the children of the line's daughters. You do not see the other families those relatives
-- married into (for example a cousin's mother's side).
create or replace function public.zy_line_members(fid uuid, me uuid)
returns uuid[] language sql stable security definer set search_path = public as $$
  with recursive
  fm as (select id, father_id, mother_id, spouse_id from public.members where family_id = fid),
  -- my own line, my mother's, my spouse's (their father's) and my spouse's mother's
  starts as (select me as id union select mother_id from fm where id = me union select spouse_id from fm where id = me
    union select s.mother_id from fm s where s.id = (select spouse_id from fm where id = me)),
  up(start, id, depth) as (
    select id, id, 0 from starts where id is not null
    union all
    select up.start, fm.father_id, up.depth + 1 from up join fm on fm.id = up.id where fm.father_id is not null and up.depth < 60
  ),
  tops as (select distinct on (start) id from up order by start, depth desc),
  line(id, depth) as (
    select id, 0 from tops
    union all
    select fm.id, line.depth + 1 from fm join line on fm.father_id = line.id where line.depth < 60
  )
  select coalesce(array_agg(distinct id), '{}') from line;
$$;

create or replace function public.zy_family_view(fid uuid, me uuid, uid uuid)
returns uuid[] language sql stable security definer set search_path = public as $$
  with
  fm as (select id, father_id, mother_id, spouse_id, created_by from public.members where family_id = fid),
  lm as (select unnest(public.zy_line_members(fid, me)) as id),
  kids as (select fm.id from fm where fm.mother_id in (select id from lm) and fm.id not in (select id from lm)),
  core as (select id from lm union select id from kids)
  select coalesce(array_agg(distinct x), '{}') from (
    select id as x from core
    union select fm.id from fm where fm.spouse_id in (select id from core)
    union select fm.spouse_id from fm where fm.id in (select id from core) and fm.spouse_id is not null
    union select p.b from public.partners p where p.family_id = fid and p.a in (select id from core)
    union select p.a from public.partners p where p.family_id = fid and p.b in (select id from core)
    -- people not linked to anyone yet (just added, still to be placed); a link through an earlier marriage,
    -- another wife or a partner counts as a link, so those people follow the family they belong to
    union select fm.id from fm where fm.father_id is null and fm.mother_id is null and fm.spouse_id is null
      and not exists (select 1 from fm c where c.father_id = fm.id or c.mother_id = fm.id or c.spouse_id = fm.id)
      and not exists (select 1 from public.partners p where p.family_id = fid and (p.a = fm.id or p.b = fm.id))
    union select me
  ) v;
$$;

-- ---------------------------------------------------------------- surname lines: who belongs, who manages
-- A person's surname line: their own (birth) surname's line, or their father's when their surname is not filled in.
create or replace function public.zy_line_of(mid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  with recursive up(clan, father, d) as (
    select clan_id, father_id, 0 from public.members where id = mid
    union all
    select m.clan_id, m.father_id, up.d + 1 from public.members m join up on m.id = up.father where up.clan is null and up.d < 30
  )
  select clan from up where clan is not null order by d limit 1;
$$;

-- The line an account belongs to: its own card's line, or (before "this is me") the line whose code it joined with.
create or replace function public.zy_account_line(fid uuid, uid uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select coalesce(
    (select public.zy_line_of(m.id) from public.members m where m.family_id = fid and m.user_id = uid limit 1),
    (select clan_id from public.family_users where family_id = fid and user_id = uid));
$$;

-- The people a line looks after: everyone born into it (daughters who married out included) and the wives and
-- other partners of its men who came from another line.
create or replace function public.zy_line_household(fid uuid, cid uuid)
returns uuid[] language sql stable security definer set search_path = public as $$
  with born as (select id, sex from public.members where family_id = fid and public.zy_line_of(id) = cid),
  men as (select id from born where sex = 'm')
  select coalesce(array_agg(distinct x), '{}') from (
    select id as x from born
    union select m.spouse_id from public.members m where m.id in (select id from men) and m.spouse_id is not null
    union select p.b from public.partners p where p.family_id = fid and p.a in (select id from men)
    union select p.a from public.partners p where p.family_id = fid and p.b in (select id from men)
  ) h where x is not null;
$$;

-- Admin of a line: the owner, or an admin account born into that line.
create or replace function public.zy_is_line_admin(fid uuid, cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.zy_is_owner(fid) or (cid is not null
    and exists (select 1 from public.family_users where family_id = fid and user_id = auth.uid() and role = 'admin')
    and public.zy_account_line(fid, auth.uid()) = cid);
$$;

-- May the signed-in account manage this person (edit their profile, remove them)? The owner, or an admin of the
-- line that looks after them.
create or replace function public.zy_can_manage(mid uuid)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare fid uuid; cid uuid;
begin
  select family_id into fid from public.members where id = mid;
  if fid is null then return false; end if;
  if public.zy_is_owner(fid) then return true; end if;
  if not exists (select 1 from public.family_users where family_id = fid and user_id = auth.uid() and role = 'admin') then return false; end if;
  cid := public.zy_account_line(fid, auth.uid());
  return cid is not null and mid = any (public.zy_line_household(fid, cid));
end $$;

-- What the app needs to know about the signed-in account in one family space.
create or replace function public.zy_my_scope(fid uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare cid uuid;
begin
  if not public.zy_is_member(fid) then return '{}'::jsonb; end if;
  cid := public.zy_account_line(fid, auth.uid());
  return jsonb_build_object(
    'owner', public.zy_is_owner(fid),
    'line', cid,
    'lineAdmin', public.zy_is_line_admin(fid, cid),
    'household', to_jsonb(case when cid is null then '{}'::uuid[] else public.zy_line_household(fid, cid) end),
    'familyCode', case when public.zy_is_owner(fid) then (select join_code from public.families where id = fid) else null end);
end $$;

-- Every person the signed-in account may see, across all its family spaces.
create or replace function public.zy_visible_members()
returns uuid[] language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); r record; out uuid[] := '{}';
begin
  if uid is null then return out; end if;
  for r in select fu.family_id, fu.clan_id, fu.role, f.view_scope, f.created_by, m.id as me
           from public.family_users fu join public.families f on f.id = fu.family_id
           left join public.members m on m.family_id = fu.family_id and m.user_id = uid
           where fu.user_id = uid loop
    if r.created_by = uid or r.view_scope = 'all' then
      -- the owner, or a family whose owner chose "everyone connected": the whole family
      out := out || array(select id from public.members where family_id = r.family_id);
    elsif r.me is not null then
      out := out || public.zy_family_view(r.family_id, r.me, uid);
    elsif r.clan_id is not null then
      -- invited by one surname line and not yet "this is me": that line's big family, to pick yourself from
      out := out || array(
        with base as (select id from public.members where family_id = r.family_id and clan_id = r.clan_id)
        select id from base
        union select m.id from public.members m where m.family_id = r.family_id
          and (m.spouse_id in (select id from base) or m.mother_id in (select id from base)));
    else
      out := out || array(select id from public.members where family_id = r.family_id);
    end if;
  end loop;
  return out;
end $$;

-- The surname lines (clans) the signed-in account belongs to in one family space.
-- Which surname-line group chats an account belongs to (used for chat access and for notifications).
create or replace function public.zy_clans_for(fid uuid, uid uuid)
returns uuid[] language plpgsql stable security definer set search_path = public as $$
declare me uuid; inv uuid; out uuid[];
begin
  if uid is null or not exists (select 1 from public.family_users where family_id = fid and user_id = uid) then return '{}'; end if;
  select id into me from public.members where family_id = fid and user_id = uid;
  if me is null then
    -- not yet "this is me": only the line that invited them (none when they joined with the family code)
    select clan_id into inv from public.family_users where family_id = fid and user_id = uid;
    if inv is not null then return array[inv]; end if;
    return '{}';
  end if;
  select array_agg(distinct m.clan_id) into out from public.members m
    where m.id = any (public.zy_line_members(fid, me)) and m.clan_id is not null;
  return coalesce(out, '{}');
end $$;
revoke execute on function public.zy_clans_for(uuid, uuid) from public, anon, authenticated;

create or replace function public.zy_my_clans(fid uuid)
returns uuid[] language plpgsql stable security definer set search_path = public as $$
begin
  if not public.zy_is_member(fid) then return '{}'; end if;
  return public.zy_clans_for(fid, auth.uid());
end $$;

-- Invitation codes for "my" surname lines: e.g. NG (father's side) and SIAH (mother's side).
create or replace function public.zy_my_invites(p_family uuid)
returns table (clan_id uuid, surname text, join_code text, clan_key text, people int)
language sql stable security definer set search_path = public as $$
  -- my lines (for the group chats); the code only for my own line (the owner gets every line's code)
  select c.id, c.surname,
    case when c.id = public.zy_account_line(p_family, auth.uid()) or public.zy_is_owner(p_family) then c.join_code else null end,
    c.clan_key, (select count(*)::int from public.members m where m.clan_id = c.id)
  from public.clans c where c.family_id = p_family
    and (c.id = any (public.zy_my_clans(p_family)) or c.id = public.zy_account_line(p_family, auth.uid()))
  order by (c.id = public.zy_account_line(p_family, auth.uid())) desc, 5 desc;
$$;

create or replace function public.zy_new_clan_code(p_clan uuid)
returns text language plpgsql security definer set search_path = public as $$
declare fid uuid; c text;
begin
  select family_id into fid from public.clans where id = p_clan;
  if fid is null or not public.zy_is_line_admin(fid, p_clan) then raise exception 'Only an admin of this line can do this'; end if;
  update public.clans set join_code = public.zy_code('', 8) where id = p_clan returning join_code into c;
  return c;
end $$;

-- Every surname line gets its own clan row (and clan_key) the first time it is used.
create or replace function public.zy_member_before()
returns trigger language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  new.surname := btrim(coalesce(new.surname, ''));
  if new.surname = '' then
    new.clan_id := null;
  else
    insert into public.clans (family_id, surname) values (new.family_id, new.surname)
      on conflict (family_id, surname) do nothing;
    select id into cid from public.clans where family_id = new.family_id and surname = new.surname;
    new.clan_id := cid;
  end if;
  -- parents and spouse must be in the same family
  if new.father_id is not null and not exists (select 1 from public.members where id = new.father_id and family_id = new.family_id) then new.father_id := null; end if;
  if new.mother_id is not null and not exists (select 1 from public.members where id = new.mother_id and family_id = new.family_id) then new.mother_id := null; end if;
  if new.spouse_id is not null and not exists (select 1 from public.members where id = new.spouse_id and family_id = new.family_id) then new.spouse_id := null; end if;
  if tg_op = 'INSERT' then
    new.member_key := public.zy_code('ZYM-', 8);
  end if;
  if tg_op = 'UPDATE' then
    new.member_key := old.member_key;   -- keys never change
    new.family_id := old.family_id;
    -- Profiles: only the person themself, whoever added them, an admin of their line or the owner may change them.
    -- Everyone else may still change family links (father, mother, spouse) and link their own account.
    if auth.uid() is not null and pg_trigger_depth() = 1 and not public.zy_can_manage(old.id)
       and old.user_id is distinct from auth.uid() and old.created_by is distinct from auth.uid()
       and (row(new.name, new.name_en, new.surname, new.surname_zh, new.sex, new.birth, new.death, new.nationality, new.hometown,
                new.city, new.job, new.phone, new.email, new.bio, new.privacy, new.avatar_path)
            is distinct from
            row(old.name, old.name_en, old.surname, old.surname_zh, old.sex, old.birth, old.death, old.nationality, old.hometown,
                old.city, old.job, old.phone, old.email, old.bio, old.privacy, old.avatar_path)
            or (new.user_id is distinct from old.user_id and not (old.user_id is null and new.user_id = auth.uid()))) then
      raise exception 'Only an admin of this family line can edit this profile';
    end if;
  end if;
  new.updated_at := now();
  -- (an account being deleted clears its own links; it must not be written back)
  new.updated_by := coalesce((select u.id from auth.users u where u.id = auth.uid()), new.updated_by);
  return new;
end $$;

-- Spouse links are kept two-way.
create or replace function public.zy_member_after()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if pg_trigger_depth() > 1 then return null; end if;
  -- A stand-in "(to be added)" father being replaced: brothers and sisters get the real father too,
  -- and the stand-in is removed once nobody points at it.
  if tg_op = 'UPDATE' and old.father_id is not null and old.father_id is distinct from new.father_id
     and exists (select 1 from public.members ph where ph.id = old.father_id and ph.user_id is null and (ph.name = '（待补充）' or ph.name_en = '(to be added)')) then
    update public.members set father_id = new.father_id where father_id = old.father_id and id <> new.id;
    if not exists (select 1 from public.members c where c.father_id = old.father_id or c.mother_id = old.father_id) then
      delete from public.members where id = old.father_id;
    end if;
  end if;
  if tg_op = 'UPDATE' and old.spouse_id is not null and old.spouse_id is distinct from new.spouse_id then
    update public.members set spouse_id = null where id = old.spouse_id and spouse_id = new.id;
  end if;
  if new.spouse_id is not null then
    update public.members set spouse_id = null where spouse_id = new.spouse_id and id <> new.id and id <> new.spouse_id;
    update public.members set spouse_id = new.id where id = new.spouse_id and spouse_id is distinct from new.id;
  end if;
  return null;
end $$;

-- Removing a person also removes them from photo tags.
create or replace function public.zy_member_deleted()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.photos set tags = array_remove(tags, old.id) where family_id = old.family_id and old.id = any (tags);
  return null;
end $$;

drop trigger if exists zy_member_before on public.members;
create trigger zy_member_before before insert or update on public.members for each row execute function public.zy_member_before();
drop trigger if exists zy_member_after on public.members;
create trigger zy_member_after after insert or update of spouse_id, father_id on public.members for each row execute function public.zy_member_after();
drop trigger if exists zy_member_deleted on public.members;
create trigger zy_member_deleted after delete on public.members for each row execute function public.zy_member_deleted();

-- ---------------------------------------------------------------- actions (called from the site)
-- Start a family: creates the family, makes you its admin, and adds you as the first person.
create or replace function public.zy_create_family(p_name text, p_me jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare fid uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Please sign in first'; end if;
  insert into public.families (name, created_by) values (coalesce(p_name, ''), uid) returning id into fid;
  insert into public.family_users (family_id, user_id, role, email) values (fid, uid, 'admin', coalesce(auth.jwt() ->> 'email', ''));
  insert into public.members (family_id, user_id, name, name_en, surname, sex)
    values (fid, uid, coalesce(p_me ->> 'name', ''), coalesce(p_me ->> 'nameEn', ''), coalesce(p_me ->> 'surname', ''), case when p_me ->> 'sex' = 'f' then 'f' else 'm' end);
  insert into public.activity (family_id, by_user, by_name, what) values (fid, uid, coalesce(p_me ->> 'name', ''), 'Create family space');
  return fid;
end $$;

-- Join a family with the 8-character code an admin shared.
create or replace function public.zy_join_family(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare fid uuid; cid uuid; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Please sign in first'; end if;
  select id into fid from public.families where join_code = upper(btrim(p_code));
  if fid is null then
    select family_id, id into fid, cid from public.clans where join_code = upper(btrim(p_code));
  end if;
  if fid is null then raise exception 'JOIN_CODE_NOT_FOUND'; end if;
  insert into public.family_users (family_id, user_id, role, email, clan_id) values (fid, uid, 'member', coalesce(auth.jwt() ->> 'email', ''), cid)
    on conflict (family_id, user_id) do update set clan_id = coalesce(public.family_users.clan_id, excluded.clan_id);
  return fid;
end $$;

-- "This is me": links your account to one person in the family (and unlinks any other).
create or replace function public.zy_link_me(p_member uuid)
returns void language plpgsql security definer set search_path = public as $$
declare fid uuid; uid uuid := auth.uid();
begin
  select family_id into fid from public.members where id = p_member;
  if fid is null or not public.zy_is_member(fid) then raise exception 'Not allowed'; end if;
  update public.members set user_id = null where family_id = fid and user_id = uid and id <> p_member;
  update public.members set user_id = uid where id = p_member and (user_id is null or user_id = uid);
  if not found then raise exception 'This person is already linked to another account'; end if;
  -- the first account born into a line becomes that line's admin
  if public.zy_line_of(p_member) is not null and not exists (
       select 1 from public.family_users fu where fu.family_id = fid and fu.role = 'admin' and fu.user_id <> uid
         and public.zy_account_line(fid, fu.user_id) = public.zy_line_of(p_member)) then
    update public.family_users set role = 'admin' where family_id = fid and user_id = uid;
  end if;
end $$;

create or replace function public.zy_new_join_code(p_family uuid)
returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if not public.zy_is_admin(p_family) then raise exception 'Only an admin can do this'; end if;
  update public.families set join_code = public.zy_code('', 8) where id = p_family returning join_code into c;
  return c;
end $$;

create or replace function public.zy_set_role(p_family uuid, p_user uuid, p_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_role not in ('admin', 'member') then raise exception 'Unknown role'; end if;
  -- an admin manages only their own line, and only someone born into a line can be its admin
  if not (public.zy_is_owner(p_family) or (public.zy_is_line_admin(p_family, public.zy_account_line(p_family, auth.uid()))
          and public.zy_account_line(p_family, p_user) = public.zy_account_line(p_family, auth.uid()))) then
    raise exception 'Only an admin of the same family line can do this';
  end if;
  if p_role = 'admin' and not exists (select 1 from public.members m where m.family_id = p_family and m.user_id = p_user
                                      and public.zy_line_of(m.id) is not null) then
    raise exception 'Only someone born into a family line can be its admin';
  end if;
  update public.family_users set role = p_role where family_id = p_family and user_id = p_user;
end $$;

drop function if exists public.zy_set_scope(uuid, uuid, text);
create or replace function public.zy_set_view(p_family uuid, p_scope text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.zy_is_admin(p_family) then raise exception 'Only an admin can do this'; end if;
  if p_scope not in ('direct', 'all') then raise exception 'Unknown setting'; end if;
  update public.families set view_scope = p_scope where id = p_family;
end $$;
grant execute on function public.zy_set_view(uuid, text) to authenticated;

-- ---------------------------------------------------------------- row level security
alter table public.families enable row level security;
alter table public.family_users enable row level security;
alter table public.clans enable row level security;
alter table public.members enable row level security;
alter table public.photos enable row level security;
alter table public.activity enable row level security;
alter table public.messages enable row level security;

drop policy if exists families_read on public.families;
create policy families_read on public.families for select to authenticated using (public.zy_is_member(id));
drop policy if exists families_edit on public.families;
create policy families_edit on public.families for update to authenticated using (public.zy_is_member(id)) with check (public.zy_is_member(id));
drop policy if exists families_delete on public.families;
create policy families_delete on public.families for delete to authenticated using (public.zy_is_admin(id));

drop policy if exists fu_read on public.family_users;
-- Accounts: admins see every account in the family; others see their own and the accounts of people they can see
-- (an account not yet linked to a card stays hidden from non-admins).
create policy fu_read on public.family_users for select to authenticated using (
  user_id = auth.uid()
  or public.zy_is_admin(family_id)
  or (public.zy_is_member(family_id) and exists (
    select 1 from public.members m
    where m.family_id = family_users.family_id and m.user_id = family_users.user_id
      and m.id = any ((select public.zy_visible_members())::uuid[]))));
drop policy if exists fu_leave on public.family_users;
create policy fu_leave on public.family_users for delete to authenticated using (user_id = auth.uid() or public.zy_is_owner(family_id)
  or (public.zy_is_line_admin(family_id, public.zy_account_line(family_id, auth.uid())) and public.zy_account_line(family_id, user_id) = public.zy_account_line(family_id, auth.uid())));

drop policy if exists clans_all on public.clans;
create policy clans_all on public.clans for all to authenticated using (public.zy_is_member(family_id)) with check (public.zy_is_member(family_id));

-- People: only the big families you belong to (see zy_visible_members).
drop policy if exists members_all on public.members;
drop policy if exists members_read on public.members;
create policy members_read on public.members for select to authenticated using (id = any ((select public.zy_visible_members())::uuid[]));
drop policy if exists members_add on public.members;
create policy members_add on public.members for insert to authenticated with check (public.zy_is_member(family_id));
drop policy if exists members_edit on public.members;
create policy members_edit on public.members for update to authenticated using (id = any ((select public.zy_visible_members())::uuid[])) with check (public.zy_is_member(family_id));
drop policy if exists members_remove on public.members;
drop policy if exists partners_read on public.partners;
create policy partners_read on public.partners for select to authenticated using (public.zy_is_member(family_id));
drop policy if exists partners_add on public.partners;
create policy partners_add on public.partners for insert to authenticated with check (public.zy_is_member(family_id)
  and a = any ((select public.zy_visible_members())::uuid[]) and b = any ((select public.zy_visible_members())::uuid[])
  and exists (select 1 from public.members m where m.id = a and m.family_id = partners.family_id)
  and exists (select 1 from public.members m where m.id = b and m.family_id = partners.family_id));
drop policy if exists partners_change on public.partners;
create policy partners_change on public.partners for update to authenticated
  using (public.zy_is_member(family_id) and a = any ((select public.zy_visible_members())::uuid[]))
  with check (public.zy_is_member(family_id) and a = any ((select public.zy_visible_members())::uuid[]) and b = any ((select public.zy_visible_members())::uuid[]));
drop policy if exists partners_remove on public.partners;
create policy partners_remove on public.partners for delete to authenticated
  using (public.zy_is_member(family_id) and (a = any ((select public.zy_visible_members())::uuid[]) or b = any ((select public.zy_visible_members())::uuid[])));
create policy members_remove on public.members for delete to authenticated using (id = any ((select public.zy_visible_members())::uuid[])
  and (public.zy_can_manage(id) or (user_id is null and (created_by = auth.uid() or name = '（待补充）' or name_en = '(to be added)'))));

-- Photos: yours, untagged ones, and ones showing someone you can see.
drop policy if exists photos_all on public.photos;
drop policy if exists photos_read on public.photos;
create policy photos_read on public.photos for select to authenticated using (public.zy_is_member(family_id)
  and (uploaded_by = auth.uid() or tags = '{}' or tags && (select public.zy_visible_members())));
drop policy if exists photos_add on public.photos;
create policy photos_add on public.photos for insert to authenticated with check (public.zy_is_member(family_id));
drop policy if exists photos_edit on public.photos;
create policy photos_edit on public.photos for update to authenticated using (public.zy_is_member(family_id)
  and (uploaded_by = auth.uid() or tags = '{}' or tags && (select public.zy_visible_members()))) with check (public.zy_is_member(family_id));
drop policy if exists photos_remove on public.photos;
create policy photos_remove on public.photos for delete to authenticated using (public.zy_is_member(family_id)
  and (uploaded_by = auth.uid() or tags = '{}' or tags && (select public.zy_visible_members())));

drop policy if exists activity_read on public.activity;
create policy activity_read on public.activity for select to authenticated using (public.zy_is_member(family_id));
drop policy if exists activity_add on public.activity;
create policy activity_add on public.activity for insert to authenticated with check (public.zy_is_member(family_id));
-- A one-to-one chat can be started with someone who has not joined yet: 'dm:<account>:m-<their member id>'.
-- Once they join (their member row gets their account), the chat is theirs too.
create or replace function public.zy_dm_mine(p_family uuid, p_room text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members mm where mm.family_id = p_family and mm.user_id = auth.uid()
    and position(('m-' || mm.id::text) in p_room) > 0)
$$;
grant execute on function public.zy_dm_mine(uuid, text) to authenticated;
-- Chat rooms: 'clan:<id>' is a surname line's group (only its big family); 'dm:<a>:<b>' only those two accounts; 'family' is the older whole-space room.
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select to authenticated
  using (public.zy_is_member(family_id) and (room = 'family' or (room like 'dm:%' and position(auth.uid()::text in room) > 0)
    or (room like 'dm:%' and public.zy_dm_mine(family_id, room))
    or (room like 'clan:%' and substr(room, 6)::uuid = any (public.zy_my_clans(family_id)))));
drop policy if exists messages_add on public.messages;
create policy messages_add on public.messages for insert to authenticated
  with check (public.zy_is_member(family_id) and sender = auth.uid() and (room = 'family' or (room like 'dm:%' and position(auth.uid()::text in room) > 0)
    or (room like 'dm:%' and public.zy_dm_mine(family_id, room))
    or (room like 'clan:%' and substr(room, 6)::uuid = any (public.zy_my_clans(family_id)))));
drop policy if exists messages_remove on public.messages;
create policy messages_remove on public.messages for delete to authenticated using (sender = auth.uid());
drop policy if exists messages_change on public.messages;
create policy messages_change on public.messages for update to authenticated using (sender = auth.uid()) with check (sender = auth.uid());
-- One answer per person for each poll ('' = no answer). Anyone who can read the message can answer it.
create table if not exists public.message_votes (
  message_id uuid not null references public.messages (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  family_id  uuid not null references public.families (id) on delete cascade,
  choice     text not null default '' check (char_length(choice) <= 20),
  at         timestamptz not null default now(),
  primary key (message_id, user_id)
);
alter table public.message_votes enable row level security;
grant select, insert, update on public.message_votes to authenticated;
drop policy if exists votes_read on public.message_votes;
create policy votes_read on public.message_votes for select to authenticated
  using (exists (select 1 from public.messages m where m.id = message_id));
drop policy if exists votes_add on public.message_votes;
create policy votes_add on public.message_votes for insert to authenticated
  with check (user_id = auth.uid() and exists (select 1 from public.messages m where m.id = message_id and m.family_id = message_votes.family_id and m.kind = 'poll'));
drop policy if exists votes_change on public.message_votes;
create policy votes_change on public.message_votes for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and exists (select 1 from public.messages m where m.id = message_id and m.family_id = message_votes.family_id and m.kind = 'poll'));

-- Keys and join codes cannot be edited directly (join codes change only through zy_new_join_code).
grant usage on schema public to anon, authenticated;
revoke select on public.families from authenticated;
grant select (id, family_key, name, view_scope, created_by, created_at) on public.families to authenticated;
grant delete on public.families to authenticated;
grant update (name) on public.families to authenticated;
grant select, delete on public.family_users to authenticated;
revoke select on public.clans from authenticated;
grant select (id, family_id, clan_key, surname, created_at) on public.clans to authenticated;
grant insert, delete on public.clans to authenticated;
grant select, insert, update, delete on public.members to authenticated;
grant select, insert, delete on public.photos to authenticated;
grant update (path, title, album, taken_on, tags) on public.photos to authenticated;
grant select, insert on public.activity to authenticated;
grant select, insert, delete on public.messages to authenticated;
grant update (body, recalled) on public.messages to authenticated;
grant execute on function public.zy_my_invites(uuid), public.zy_new_clan_code(uuid), public.zy_visible_members(), public.zy_my_clans(uuid) to authenticated;
grant execute on function public.zy_my_scope(uuid), public.zy_is_owner(uuid) to authenticated;
grant execute on function public.zy_create_family(text, jsonb), public.zy_join_family(text), public.zy_link_me(uuid), public.zy_new_join_code(uuid), public.zy_set_role(uuid, uuid, text) to authenticated;

-- ---------------------------------------------------------------- photo storage
insert into storage.buckets (id, name, public) values ('family-media', 'family-media', false)
  on conflict (id) do nothing;

-- Files live under <family id>/photos/…, <family id>/avatars/… and <family id>/chat/…; only that family can read or write them.
drop policy if exists zy_media_read on storage.objects;
create policy zy_media_read on storage.objects for select to authenticated
  using (bucket_id = 'family-media' and public.zy_is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists zy_media_add on storage.objects;
create policy zy_media_add on storage.objects for insert to authenticated
  with check (bucket_id = 'family-media' and public.zy_is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists zy_media_change on storage.objects;
create policy zy_media_change on storage.objects for update to authenticated
  using (bucket_id = 'family-media' and public.zy_is_member(((storage.foldername(name))[1])::uuid));
drop policy if exists zy_media_remove on storage.objects;
create policy zy_media_remove on storage.objects for delete to authenticated
  using (bucket_id = 'family-media' and public.zy_is_member(((storage.foldername(name))[1])::uuid));

-- ---------------------------------------------------------------- phone notifications (Web Push)
-- Each phone / browser that turned on notifications. Only the server function reads this table.
create table if not exists public.push_subs (
  endpoint    text primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  p256dh      text not null,
  auth        text not null,
  ua          text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists push_subs_user on public.push_subs (user_id);
alter table public.push_subs enable row level security;   -- no policies: reached only through the functions below

-- Settings only the server reads (notification keys and the address of the "push" server function).
create table if not exists public.zy_settings (
  key   text primary key,
  value text not null default ''
);
alter table public.zy_settings enable row level security;  -- no policies: never readable from the app

-- The public half of the notification key (safe to share); '' until notifications are set up.
create or replace function public.zy_push_key()
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select value from public.zy_settings where key = 'vapid_public'), '')
$$;

-- This phone wants notifications for the signed-in account (a phone moves to whoever signs in on it).
create or replace function public.zy_push_save(p_endpoint text, p_p256dh text, p_auth text, p_ua text default '')
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  if coalesce(p_endpoint, '') = '' or coalesce(p_p256dh, '') = '' or coalesce(p_auth, '') = '' then raise exception 'Missing details'; end if;
  insert into public.push_subs (endpoint, user_id, p256dh, auth, ua) values (p_endpoint, auth.uid(), p_p256dh, p_auth, left(coalesce(p_ua, ''), 300))
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, ua = excluded.ua, created_at = now();
end $$;

-- Stop notifications on this phone (turned off, or signing out).
create or replace function public.zy_push_drop(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from public.push_subs where endpoint = p_endpoint and user_id = auth.uid()
$$;

-- Who should hear about a message: the family room = everyone in the family; a surname line's group = that line's
-- big family; a one-to-one room = the other person. Never the sender. Called by the server function only.
create or replace function public.zy_push_targets(p_msg uuid)
returns table (endpoint text, p256dh text, auth text) language sql stable security definer set search_path = public as $$
  with m as (select * from public.messages where id = p_msg),
  who as (
    select fu.user_id from m join public.family_users fu on fu.family_id = m.family_id
    where fu.user_id is distinct from m.sender
      and (m.room = 'family'
        or (m.room like 'dm:%' and position(fu.user_id::text in m.room) > 0)
        or (m.room like 'dm:%' and exists (select 1 from public.members mm where mm.family_id = m.family_id and mm.user_id = fu.user_id and position(('m-' || mm.id::text) in m.room) > 0))
        or (m.room like 'clan:%' and substr(m.room, 6)::uuid = any (public.zy_clans_for(m.family_id, fu.user_id))))
  )
  select s.endpoint, s.p256dh, s.auth from public.push_subs s where s.user_id in (select user_id from who)
$$;
revoke execute on function public.zy_push_targets(uuid) from public, anon, authenticated;
grant execute on function public.zy_push_key() to anon, authenticated;
grant execute on function public.zy_push_save(text, text, text, text), public.zy_push_drop(text) to authenticated;

-- Every new chat message asks the "push" server function to notify the right phones.
-- It does nothing until notifications are set up (see README), and it never blocks sending a message.
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net with schema extensions;
  end if;
end $$;
create or replace function public.zy_push_hook()
returns trigger language plpgsql security definer set search_path = public as $$
declare u text; s text;
begin
  select value into u from public.zy_settings where key = 'push_url';
  select value into s from public.zy_settings where key = 'push_secret';
  if coalesce(u, '') = '' then return new; end if;
  perform net.http_post(
    url := u,
    body := jsonb_build_object('message_id', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-zy-hook', coalesce(s, ''))
  );
  return new;
exception when others then
  return new;
end $$;
drop trigger if exists zy_push_hook on public.messages;
create trigger zy_push_hook after insert on public.messages for each row execute function public.zy_push_hook();

-- ---------------------------------------------------------------- live updates
-- Other family members' changes appear without reloading the page.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.members; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.photos; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.families; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.message_votes; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.partners; exception when duplicate_object then null; end;
  end if;
end $$;

-- ---------------------------------------------------------------- delete my account
-- A person deletes their own sign-in. Their messages go with it; their card in the family tree stays (no longer linked)
-- for the family's admins to keep or remove. A family where they were the only admin gets the longest-standing member
-- as admin; a family with nobody else in it is deleted.
create or replace function public.zy_delete_me()
returns void language plpgsql security definer set search_path = public, auth as $$
declare
  uid uuid := auth.uid();
  r record;
begin
  if uid is null then raise exception 'Not signed in'; end if;
  for r in select family_id from public.family_users where user_id = uid and role = 'admin' loop
    if not exists (select 1 from public.family_users where family_id = r.family_id and role = 'admin' and user_id <> uid) then
      update public.family_users set role = 'admin'
       where family_id = r.family_id
         and user_id = (select user_id from public.family_users where family_id = r.family_id and user_id <> uid order by joined_at limit 1);
    end if;
  end loop;
  delete from public.families f
   where exists (select 1 from public.family_users where family_id = f.id and user_id = uid)
     and not exists (select 1 from public.family_users where family_id = f.id and user_id <> uid);
  delete from public.messages where sender = uid;
  delete from auth.users where id = uid;
end $$;
revoke all on function public.zy_delete_me() from public, anon;
grant execute on function public.zy_delete_me() to authenticated;
