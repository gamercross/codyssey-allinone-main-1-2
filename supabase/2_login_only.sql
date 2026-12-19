-- 「로그인 있음」을 고를 때만 1_routes.sql 다음에 실행한다. 로그인 화면을 만든 뒤에 쓴다.
-- 익명 번호로는 읽기만 되고, 이메일 등으로 로그인한 사람만 쓰고 고치고 지운다.
-- restrictive라서 1번 파일의 규칙과 이 규칙을 둘 다 지나야 한다.

create policy "로그인해야 쓴다" on public.routes
  as restrictive for insert to authenticated
  with check ((select (auth.jwt() ->> 'is_anonymous')::boolean) is false);

create policy "로그인해야 고친다" on public.routes
  as restrictive for update to authenticated
  using ((select (auth.jwt() ->> 'is_anonymous')::boolean) is false);

create policy "로그인해야 지운다" on public.routes
  as restrictive for delete to authenticated
  using ((select (auth.jwt() ->> 'is_anonymous')::boolean) is false);
