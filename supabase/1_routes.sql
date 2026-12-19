-- 루트 표와 접근 규칙. Supabase의 SQL Editor에 통째로 붙여 한 번 실행한다.
-- 글은 누구나 읽고, 고치고 지우는 것은 쓴 사람만 한다.

create table public.routes (
  id           bigint generated always as identity primary key,
  owner        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title        text not null check (char_length(btrim(title)) between 1 and 60),
  job          text not null check (char_length(btrim(job)) between 1 and 30),
  daily_hours  numeric(3, 1) not null check (daily_hours between 0.5 and 24),
  target_level integer not null check (target_level between 1 and 300),
  plan         text not null check (char_length(btrim(plan)) between 1 and 2000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index routes_owner_idx on public.routes (owner);

-- 고친 때는 브라우저가 아니라 서버가 적는다.
create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger routes_set_updated_at
before update on public.routes
for each row execute function public.set_updated_at();

-- 1) 할 수 있는 일의 종류를 좁힌다. owner · created_at · updated_at은 브라우저가 적을 수 없다.
revoke all on public.routes from anon, authenticated;
grant select on public.routes to anon, authenticated;
grant insert (title, job, daily_hours, target_level, plan) on public.routes to authenticated;
grant update (title, job, daily_hours, target_level, plan) on public.routes to authenticated;
grant delete on public.routes to authenticated;

-- 2) 어느 줄에 할 수 있는지 좁힌다.
alter table public.routes enable row level security;

create policy "누구나 읽는다" on public.routes
  for select to anon, authenticated
  using (true);

create policy "자기 이름으로만 쓴다" on public.routes
  for insert to authenticated
  with check (owner = (select auth.uid()));

create policy "쓴 사람만 고친다" on public.routes
  for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

create policy "쓴 사람만 지운다" on public.routes
  for delete to authenticated
  using (owner = (select auth.uid()));
