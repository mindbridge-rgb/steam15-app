-- =====================================================================
-- 15 Phút STEAM Cùng Con - Cấu trúc dữ liệu Giai đoạn 2
-- Cách chạy: Supabase Dashboard -> SQL Editor -> New query -> dán toàn bộ -> Run
-- Có thể chạy lại nhiều lần mà không lỗi.
-- =====================================================================

-- 1. Hồ sơ tài khoản (mỗi phụ huynh một dòng, tự tạo khi đăng ký)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  child_name  text,
  approved    boolean not null default false,   -- cô giáo duyệt thì mới dùng được
  is_admin    boolean not null default false,   -- tài khoản quản lý (chỉ đặt bằng SQL)
  created_at  timestamptz not null default now()
);

-- 2. Nhật ký hoạt động: kind = 'complete' (hoàn thành bài) hoặc 'whatif' (sao thưởng thử thách)
create table if not exists public.activity_logs (
  id              uuid primary key,                       -- app tự tạo, tránh ghi trùng khi gửi lại
  user_id         uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind            text not null check (kind in ('complete', 'whatif')),
  activity_id     text not null,
  activity_title  text,
  emoji           text,
  done_at         timestamptz not null default now()
);
create index if not exists activity_logs_user_idx on public.activity_logs (user_id, done_at);

-- 3. Hàm kiểm tra quyền (chạy với quyền hệ thống để tránh vòng lặp bảo mật)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false)
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.approved or p.is_admin from public.profiles p where p.id = auth.uid()), false)
$$;

-- 4. Tự tạo hồ sơ khi có người đăng ký (luôn chưa duyệt, không phải quản lý)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, child_name)
  values (new.id, new.email, left(coalesce(new.raw_user_meta_data ->> 'child_name', ''), 60))
  on conflict (id) do nothing;
  return new;
end
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Duyệt / thu hồi tài khoản: chỉ quản lý gọi được
create or replace function public.set_approval(target uuid, ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed';
  end if;
  update public.profiles set approved = ok where id = target and is_admin = false;
end
$$;
revoke execute on function public.set_approval(uuid, boolean) from public, anon;
grant  execute on function public.set_approval(uuid, boolean) to authenticated;

-- 6. Bảo mật theo dòng (RLS): mỗi nhà chỉ thấy dữ liệu của mình
alter table public.profiles      enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "profiles: xem hồ sơ của mình" on public.profiles;
create policy "profiles: xem hồ sơ của mình" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "profiles: quản lý xem tất cả" on public.profiles;
create policy "profiles: quản lý xem tất cả" on public.profiles
  for select to authenticated using (public.is_admin());
-- (Không có policy sửa/xóa hồ sơ: người dùng không tự duyệt được mình.)

drop policy if exists "logs: xem của mình" on public.activity_logs;
create policy "logs: xem của mình" on public.activity_logs
  for select to authenticated using (user_id = (select auth.uid()) and public.is_approved());

drop policy if exists "logs: thêm của mình" on public.activity_logs;
create policy "logs: thêm của mình" on public.activity_logs
  for insert to authenticated with check (user_id = (select auth.uid()) and public.is_approved());

drop policy if exists "logs: xóa của mình" on public.activity_logs;
create policy "logs: xóa của mình" on public.activity_logs
  for delete to authenticated using (user_id = (select auth.uid()) and public.is_approved());

-- 7. SAU KHI bạn tự đăng ký tài khoản của mình trong app, chạy dòng dưới (đổi email) để làm quản lý:
-- update public.profiles set is_admin = true, approved = true where email = 'email-cua-ban@gmail.com';
