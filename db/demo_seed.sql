-- Workly — two example colleagues with a mood, to preview the team weather.
-- Run in: Supabase dashboard > SQL Editor. Run db/schema.sql first.
-- They are placeholder accounts: nobody can sign in as them. To remove them, run the CLEANUP block at the bottom.

-- 1. Two example accounts (the sign-up trigger creates their profiles).
insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
       v.email, now(),
       '{"provider":"google","providers":["google"]}'::jsonb,
       jsonb_build_object('full_name', v.full_name),
       now(), now()
from (values
  ('demo.alice@shine.co', 'Alice Martin'),
  ('demo.bruno@shine.co', 'Bruno Lefèvre')
) as v(email, full_name)
where not exists (select 1 from auth.users u where u.email = v.email);

-- 2. A demo team: the two examples plus the first account created (you, the administrator), who manages it.
do $$
declare
  demo_team uuid;
  owner_id uuid;
begin
  insert into public.teams (name) values ('Demo team') on conflict (lower(name)) do nothing;
  select id into demo_team from public.teams where lower(name) = 'demo team';
  select id into owner_id from public.profiles order by created_at limit 1;

  update public.profiles
     set status = 'approved', team_id = demo_team,
         job_title = case email when 'demo.alice@shine.co' then 'Product Designer' else 'Backend Developer' end
   where email in ('demo.alice@shine.co', 'demo.bruno@shine.co');

  update public.profiles set team_id = demo_team where id = owner_id;
  update public.teams set manager_id = owner_id where id = demo_team;

  -- 3. Their moods for today.
  insert into public.moods (user_id, day, mood)
  select id, current_date, case email when 'demo.alice@shine.co' then 'motivated' else 'happy' end
  from public.profiles
  where email in ('demo.alice@shine.co', 'demo.bruno@shine.co')
  on conflict (user_id, day) do update set mood = excluded.mood;
end $$;

-- Now open Workly, pick YOUR mood on the dashboard: with 3 answers the team weather appears.
-- Try a different mood each time to see the weather change.

-- ---------------------------------------------------------------------------
-- CLEANUP (run on its own when you are done):
--   delete from auth.users where email in ('demo.alice@shine.co', 'demo.bruno@shine.co');
--   delete from public.teams where lower(name) = 'demo team';
-- ---------------------------------------------------------------------------
