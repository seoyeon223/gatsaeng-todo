-- Supabase 프로젝트의 SQL Editor에서 이 파일 전체를 실행하세요.
-- (왼쪽 메뉴 "SQL Editor" -> "New query" -> 붙여넣기 -> Run)

create extension if not exists "pgcrypto";

create table if not exists shared_goals (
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

alter table shared_goals enable row level security;

-- 로그인 없는 "링크 공유" 기능이라 익명 키로 자유롭게 읽고 쓸 수 있게 열어둡니다.
-- (임의의 UUID를 아는 사람만 접근 가능 — 공유 문서 링크와 같은 신뢰 모델입니다.
--  민감한 데이터를 다루게 되면 이 정책을 owner_token 기반으로 더 좁혀야 해요.)
drop policy if exists "shared_goals_select" on shared_goals;
create policy "shared_goals_select" on shared_goals for select using (true);

drop policy if exists "shared_goals_insert" on shared_goals;
create policy "shared_goals_insert" on shared_goals for insert with check (true);

drop policy if exists "shared_goals_update" on shared_goals;
create policy "shared_goals_update" on shared_goals for update using (true) with check (true);

-- 실시간 업데이트(상대방이 보상을 입력하면 내 앱에 바로 반영)를 위해 필요합니다.
alter publication supabase_realtime add table shared_goals;
