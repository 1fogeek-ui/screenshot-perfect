-- Workly — base schema for the Supabase project celrithpbldaefqxmjxp.
-- Run once in: Supabase dashboard > SQL Editor > New query > paste > Run.
-- Safe to re-run.

do $$ begin
  create type public.access_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.app_role as enum ('admin', 'user');
exception when duplicate_object then null; end $$;

-- Added after the first release: managers can approve people and manage teams (admins can do everything).
-- Never reference the literal 'manager' below in the same run: Postgres cannot use a new enum value before commit.
alter type public.app_role add value if not exists 'manager';

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  job_title text,
  team_id uuid,
  status public.access_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

-- Role check runs as the owner so policies can call it without recursing into user_roles' own RLS.
create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;

-- Admins and managers. Compares as text so this script works in a single run.
create or replace function public.is_staff(_user_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role::text in ('admin', 'manager')
  );
$$;

-- Pre-registered members (see "invitations" below). Declared before the sign-up function that reads it.
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text not null,
  last_name text not null,
  job_title text,
  team_id uuid,
  role text not null default 'user' check (role in ('user', 'manager')),
  created_by uuid,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  claimed_by uuid
);
create unique index if not exists invitations_email_unique on public.invitations (lower(email));

-- A profile is created at first Google sign-in.
--  * Someone pre-registered by an admin or manager gets in directly: approved, with the name, job title,
--    team and role that were prepared for them. Their email may be on any domain.
--  * Otherwise the very first person becomes an active administrator, and everyone after waits for approval,
--    and only the allowed company domain(s) may sign up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  first_user boolean;
  inv public.invitations;
  google_name text;
begin
  select * into inv from public.invitations
  where lower(email) = lower(coalesce(new.email, '')) and claimed_at is null
  limit 1;

  if inv.id is null
     and lower(split_part(coalesce(new.email, ''), '@', 2)) <> all (array['shine.co']) then
    raise exception 'Sign-up is restricted to @shine.co accounts';
  end if;

  select not exists (select 1 from public.profiles) into first_user;
  google_name := coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name');

  insert into public.profiles (id, email, full_name, avatar_url, status, job_title, team_id)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(trim(coalesce(inv.first_name, '') || ' ' || coalesce(inv.last_name, '')), ''), google_name),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    case when first_user or inv.id is not null then 'approved'::public.access_status else 'pending' end,
    inv.job_title,
    inv.team_id
  );

  insert into public.user_roles (user_id, role)
  values (
    new.id,
    case
      when first_user then 'admin'::public.app_role
      when inv.id is not null then inv.role::public.app_role
      else 'user'::public.app_role
    end
  );

  if inv.id is not null then
    update public.invitations set claimed_at = now(), claimed_by = new.id where id = inv.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- profiles: you see yourself and approved people (admins see everyone, including pending requests); you can edit your own name/photo (not your status); admins manage all.
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or status = 'approved' or public.is_staff(auth.uid()));

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and status = (select p.status from public.profiles p where p.id = auth.uid()));

-- Managers can approve or decline people, but never touch an administrator's profile.
drop policy if exists "profiles staff update" on public.profiles;
create policy "profiles staff update" on public.profiles for update to authenticated
  using (public.is_staff(auth.uid()) and not public.has_role(id, 'admin'))
  with check (public.is_staff(auth.uid()) and not public.has_role(id, 'admin'));

drop policy if exists "profiles admin update" on public.profiles;
create policy "profiles admin update" on public.profiles for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- user_roles: you see your own roles; admins see and manage all.
drop policy if exists "roles read own" on public.user_roles;
create policy "roles read own" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_staff(auth.uid()));

drop policy if exists "roles admin write" on public.user_roles;
create policy "roles admin write" on public.user_roles for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Deleting a person. Runs as the database owner so it can remove the sign-in account itself;
-- the profile and roles go with it (on delete cascade). Administrators only.
create or replace function public.delete_user(_user_id uuid)
returns void
language plpgsql security definer set search_path = public, auth
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Only administrators can delete users';
  end if;
  if _user_id = auth.uid() then
    raise exception 'You cannot delete your own account';
  end if;
  if public.has_role(_user_id, 'admin') then
    raise exception 'An administrator cannot be deleted: remove the admin role first';
  end if;
  delete from auth.users where id = _user_id;
end;
$$;
revoke all on function public.delete_user(uuid) from public, anon;
grant execute on function public.delete_user(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Teams. Staff (admins and managers) create and edit them; everyone approved can read them.
-- ---------------------------------------------------------------------------
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  manager_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists teams_name_unique on public.teams (lower(name));

alter table public.profiles add column if not exists job_title text;
alter table public.profiles add column if not exists country text;
alter table public.profiles drop constraint if exists profiles_country_check;
alter table public.profiles add constraint profiles_country_check check (country in ('FR', 'ES', 'NL', 'PT'));
alter table public.profiles add column if not exists team_id uuid references public.teams (id) on delete set null;
do $$ begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.profiles'::regclass and contype = 'f' and confrelid = 'public.teams'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_team_fk foreign key (team_id) references public.teams (id) on delete set null;
  end if;
end $$;

alter table public.teams enable row level security;

-- "Approved" check that does not recurse into profiles' own RLS.
create or replace function public.is_approved(_user_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = _user_id and status = 'approved');
$$;

drop policy if exists "teams read" on public.teams;
create policy "teams read" on public.teams for select to authenticated
  using (public.is_approved(auth.uid()) or public.is_staff(auth.uid()));

drop policy if exists "teams staff write" on public.teams;
create policy "teams staff write" on public.teams for all to authenticated
  using (public.is_staff(auth.uid()))
  with check (public.is_staff(auth.uid()));

-- Replace the self-edit rule: you may change your name, photo and job title, but not your status or your team.
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and status = (select p.status from public.profiles p where p.id = auth.uid())
    and team_id is not distinct from (select p.team_id from public.profiles p where p.id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Team weather: one mood per person per day. Nobody reads individual answers (not even admins);
-- the app only ever gets team totals, and only once at least 3 people have answered.
-- ---------------------------------------------------------------------------
create table if not exists public.moods (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  mood text not null check (mood in ('motivated', 'happy', 'focus', 'calm', 'tired', 'stressed', 'sick')),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.moods enable row level security;

drop policy if exists "moods own" on public.moods;
create policy "moods own" on public.moods for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.is_approved(auth.uid()));

create or replace function public.team_vibe(_team_id uuid, _day date)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  members int;
  responses int;
  counts jsonb;
begin
  if not (
    public.is_staff(auth.uid())
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and team_id = _team_id and status = 'approved'
    )
  ) then
    raise exception 'You can only see the weather of your own team';
  end if;

  select count(*) into members
  from public.profiles where team_id = _team_id and status = 'approved';

  select coalesce(sum(n), 0)::int, coalesce(jsonb_object_agg(mood, n), '{}'::jsonb)
  into responses, counts
  from (
    select m.mood, count(*) as n
    from public.moods m
    join public.profiles p on p.id = m.user_id
    where p.team_id = _team_id and p.status = 'approved' and m.day = _day
    group by m.mood
  ) t;

  if responses < 3 then counts := '{}'::jsonb; end if;
  return jsonb_build_object('members', members, 'responses', responses, 'counts', counts);
end;
$$;
revoke all on function public.team_vibe(uuid, date) from public, anon;
grant execute on function public.team_vibe(uuid, date) to authenticated;

-- ---------------------------------------------------------------------------
-- Pre-registered members: staff prepare the person (name, email, job title, team, role).
-- When that email signs in for the first time, the sign-up function above approves them directly.
-- ---------------------------------------------------------------------------
do $$ begin
  alter table public.invitations
    add constraint invitations_team_fk foreign key (team_id) references public.teams (id) on delete set null;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.invitations
    add constraint invitations_created_by_fk foreign key (created_by) references public.profiles (id) on delete set null;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.invitations
    add constraint invitations_claimed_by_fk foreign key (claimed_by) references public.profiles (id) on delete set null;
exception when duplicate_object then null; end $$;
alter table public.invitations enable row level security;

drop policy if exists "invitations staff read" on public.invitations;
create policy "invitations staff read" on public.invitations for select to authenticated
  using (public.is_staff(auth.uid()));

-- Managers can pre-register ordinary members; only admins can pre-register a manager.
drop policy if exists "invitations staff insert" on public.invitations;
create policy "invitations staff insert" on public.invitations for insert to authenticated
  with check (
    public.is_staff(auth.uid())
    and (role = 'user' or public.has_role(auth.uid(), 'admin'))
  );

drop policy if exists "invitations staff delete" on public.invitations;
create policy "invitations staff delete" on public.invitations for delete to authenticated
  using (public.is_staff(auth.uid()) and claimed_at is null);

-- ---------------------------------------------------------------------------
-- Planning: where each person works each day. Everyone approved can read; you only write your own.
-- ---------------------------------------------------------------------------
create table if not exists public.schedule_entries (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  status text not null check (status in ('office', 'remote', 'holiday', 'absence', 'trip', 'other', 'unavailable')),
  location text not null default '',
  message text not null default '',
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.schedule_entries enable row level security;

drop policy if exists "schedule read" on public.schedule_entries;
create policy "schedule read" on public.schedule_entries for select to authenticated
  using (public.is_approved(auth.uid()));

drop policy if exists "schedule write own" on public.schedule_entries;
create policy "schedule write own" on public.schedule_entries for all to authenticated
  using (user_id = auth.uid() and public.is_approved(auth.uid()))
  with check (user_id = auth.uid() and public.is_approved(auth.uid()));
