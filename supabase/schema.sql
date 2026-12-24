-- Supabase 프로젝트의 SQL Editor에서 이 파일 전체를 실행하세요.
-- (왼쪽 메뉴 "SQL Editor" -> "New query" -> 붙여넣기 -> Run)
-- 이미 만들어진 프로젝트에서 다시 실행해도 되고, 저장된 목표는 지워지지 않습니다.

begin;

create extension if not exists "pgcrypto";

create table if not exists public.shared_goals (
  id uuid primary key default gen_random_uuid(),
  owner_token text not null,
  title text not null,
  target_points integer not null,
  counterpart_name text,
  counterpart_reward text,
  submitted_at timestamptz,
  achieved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 앱은 표를 직접 읽거나 쓰지 않고, 아래 함수로만 접근합니다.
-- 정책을 하나도 두지 않고 권한도 거둬서 공개 키로는 표에 닿을 수 없습니다.
alter table public.shared_goals enable row level security;
drop policy if exists "shared_goals_select" on public.shared_goals;
drop policy if exists "shared_goals_insert" on public.shared_goals;
drop policy if exists "shared_goals_update" on public.shared_goals;
revoke all on table public.shared_goals from public, anon, authenticated;

-- 표의 변경 내용을 실시간으로 내보내지 않습니다.
do $$
begin
  if exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_goals'
  ) then
    alter publication supabase_realtime drop table public.shared_goals;
  end if;
end
$$;

-- 공유 목표 만들기. 새 목표의 id를 돌려줍니다.
create or replace function public.create_shared_goal(p_owner_token text, p_title text, p_target_points integer)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_owner_token is null or char_length(p_owner_token) not between 16 and 200
    or p_title is null or char_length(btrim(p_title)) not between 1 and 500
    or p_target_points is null or p_target_points <= 0
  then
    raise exception 'invalid shared goal' using errcode = '22023';
  end if;

  insert into public.shared_goals (owner_token, title, target_points)
  values (p_owner_token, btrim(p_title), p_target_points)
  returning id into v_id;
  return v_id;
end
$$;

-- 링크의 id로 목표 하나만 보기. owner_token은 돌려주지 않습니다.
create or replace function public.get_shared_goal(p_id uuid)
returns table (
  id uuid,
  title text,
  target_points integer,
  counterpart_name text,
  counterpart_reward text,
  submitted_at timestamptz,
  achieved_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select g.id, g.title, g.target_points, g.counterpart_name, g.counterpart_reward, g.submitted_at, g.achieved_at
  from public.shared_goals g
  where g.id = p_id;
$$;

-- 친구가 보상 정하기. 아직 정해지지 않았을 때 한 번만 저장됩니다.
create or replace function public.submit_shared_reward(p_id uuid, p_name text, p_reward text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_reward is null or char_length(btrim(p_reward)) not between 1 and 500
    or char_length(btrim(p_name)) > 100
  then
    raise exception 'invalid reward' using errcode = '22023';
  end if;

  update public.shared_goals g
  set counterpart_name = nullif(btrim(p_name), ''),
      counterpart_reward = btrim(p_reward),
      submitted_at = now()
  where g.id = p_id and g.submitted_at is null and g.achieved_at is null;
  return found;
end
$$;

-- 달성 처리. 목표를 만든 기기의 owner_token이 맞아야 합니다.
create or replace function public.achieve_shared_goal(p_id uuid, p_owner_token text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.shared_goals g
  set achieved_at = now()
  where g.id = p_id and g.owner_token = p_owner_token and g.achieved_at is null;
  return found;
end
$$;

revoke all on function public.create_shared_goal(text, text, integer) from public;
revoke all on function public.get_shared_goal(uuid) from public;
revoke all on function public.submit_shared_reward(uuid, text, text) from public;
revoke all on function public.achieve_shared_goal(uuid, text) from public;
grant execute on function public.create_shared_goal(text, text, integer) to anon, authenticated;
grant execute on function public.get_shared_goal(uuid) to anon, authenticated;
grant execute on function public.submit_shared_reward(uuid, text, text) to anon, authenticated;
grant execute on function public.achieve_shared_goal(uuid, text) to anon, authenticated;

-- 새 함수를 API가 바로 알아보게 합니다.
notify pgrst, 'reload schema';

commit;
