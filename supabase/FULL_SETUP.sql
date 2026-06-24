-- ================================================================
--  NO LIMITS FITNESS CMS — FULL SETUP (1 file duy nhất)
--  Dán toàn bộ file này vào: Supabase → SQL Editor → New query → Run
--  An toàn khi chạy lại nhiều lần (idempotent)
-- ================================================================

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 1: TẠO CÁC BẢNG
-- ────────────────────────────────────────────────────────────────

create table if not exists public.members (
  id           text        primary key,
  name         text        not null,
  package_type text        not null,
  phone        text        not null,
  email        text,
  expired_date date        not null,
  status       text        not null check (status in ('active', 'expired', 'pending')),
  gender       text,
  notes        text,
  join_date    date        not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.trainers (
  id                   text        primary key,
  name                 text        not null,
  specialty            text        not null,
  active_clients_count integer     not null default 0,
  image_url            text        not null,
  phone                text        not null,
  bio                  text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table if not exists public.membership_plans (
  id         text        primary key,
  name       text        not null unique,
  price      text        not null,
  price_num  integer     not null,
  benefits   text[]      not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gym_classes (
  id           text        primary key,
  title        text        not null,
  time_range   text        not null,
  coach        text        not null,
  room         text,
  capacity     integer     not null,
  enrolled_ids text[]      not null default '{}',
  date         date        not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.check_ins (
  id             text        primary key,
  member_id      text        not null,
  member_name    text        not null,
  member_package text        not null,
  timestamp      timestamptz not null,
  time_string    text        not null,
  method         text        not null check (method in ('RFID', 'Code', 'Admin Manual')),
  created_at     timestamptz not null default now()
);

create table if not exists public.payments (
  id             text        primary key,
  member_id      text        not null,
  member_name    text        not null,
  package_name   text        not null,
  amount         integer     not null,
  date           date        not null,
  type           text        not null check (type in ('Membership Renewal', 'PT Session', 'Registration')),
  payment_method text        not null check (payment_method in ('Cash', 'Bank Transfer', 'Card')),
  created_at     timestamptz not null default now()
);

create table if not exists public.cms_admins (
  email      text        primary key,
  role       text        not null check (role in ('owner', 'admin', 'staff')),
  password   text,
  is_active  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 2: SỬA CHECK CONSTRAINT (nếu bảng đã tồn tại trước đây)
--  Constraint cũ chỉ có 'active' | 'expired', cần thêm 'pending'
-- ────────────────────────────────────────────────────────────────

alter table public.members
  drop constraint if exists members_status_check;

alter table public.members
  add constraint members_status_check
  check (status in ('active', 'expired', 'pending'));

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 3: XÓA FK CŨ (app tự quản lý quan hệ)
-- ────────────────────────────────────────────────────────────────

alter table public.check_ins drop constraint if exists check_ins_member_id_fkey;
alter table public.payments   drop constraint if exists payments_member_id_fkey;

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 4: TẠO INDEXES
-- ────────────────────────────────────────────────────────────────

create index if not exists idx_members_status       on public.members(status);
create index if not exists idx_members_package_type on public.members(package_type);
create index if not exists idx_check_ins_member_id  on public.check_ins(member_id);
create index if not exists idx_check_ins_timestamp  on public.check_ins(timestamp desc);
create index if not exists idx_payments_member_id   on public.payments(member_id);
create index if not exists idx_payments_date        on public.payments(date desc);
create index if not exists idx_gym_classes_date     on public.gym_classes(date);

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 5: AUTO-UPDATE TRIGGER cho updated_at
-- ────────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_members_updated_at          on public.members;
create trigger set_members_updated_at
  before update on public.members
  for each row execute function public.set_updated_at();

drop trigger if exists set_trainers_updated_at         on public.trainers;
create trigger set_trainers_updated_at
  before update on public.trainers
  for each row execute function public.set_updated_at();

drop trigger if exists set_membership_plans_updated_at on public.membership_plans;
create trigger set_membership_plans_updated_at
  before update on public.membership_plans
  for each row execute function public.set_updated_at();

drop trigger if exists set_gym_classes_updated_at      on public.gym_classes;
create trigger set_gym_classes_updated_at
  before update on public.gym_classes
  for each row execute function public.set_updated_at();

drop trigger if exists set_cms_admins_updated_at       on public.cms_admins;
create trigger set_cms_admins_updated_at
  before update on public.cms_admins
  for each row execute function public.set_updated_at();

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 6: BẬT ROW LEVEL SECURITY
-- ────────────────────────────────────────────────────────────────

alter table public.members          enable row level security;
alter table public.trainers         enable row level security;
alter table public.membership_plans enable row level security;
alter table public.gym_classes      enable row level security;
alter table public.check_ins        enable row level security;
alter table public.payments         enable row level security;
alter table public.cms_admins       enable row level security;

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 7: RLS POLICIES — cho phép anon key đọc/ghi toàn bộ
--  (CMS nội bộ, không cần auth user-level)
-- ────────────────────────────────────────────────────────────────

-- members
drop policy if exists "Allow anon CMS access" on public.members;
create policy "Allow anon CMS access" on public.members
  as permissive for all to anon, authenticated
  using (true) with check (true);

-- trainers
drop policy if exists "Allow anon CMS access" on public.trainers;
create policy "Allow anon CMS access" on public.trainers
  as permissive for all to anon, authenticated
  using (true) with check (true);

-- membership_plans
drop policy if exists "Allow anon CMS access" on public.membership_plans;
create policy "Allow anon CMS access" on public.membership_plans
  as permissive for all to anon, authenticated
  using (true) with check (true);

-- gym_classes
drop policy if exists "Allow anon CMS access" on public.gym_classes;
create policy "Allow anon CMS access" on public.gym_classes
  as permissive for all to anon, authenticated
  using (true) with check (true);

-- check_ins
drop policy if exists "Allow anon CMS access" on public.check_ins;
create policy "Allow anon CMS access" on public.check_ins
  as permissive for all to anon, authenticated
  using (true) with check (true);

-- payments
drop policy if exists "Allow anon CMS access" on public.payments;
create policy "Allow anon CMS access" on public.payments
  as permissive for all to anon, authenticated
  using (true) with check (true);

-- cms_admins (chỉ read — login lookup)
drop policy if exists "Allow CMS login lookup" on public.cms_admins;
create policy "Allow CMS login lookup" on public.cms_admins
  as permissive for select to anon, authenticated
  using (true);

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 8: TÀI KHOẢN ADMIN MẶC ĐỊNH
-- ────────────────────────────────────────────────────────────────

insert into public.cms_admins (email, role, password, is_active)
values ('admin@gmail.com', 'owner', 'admin123', true)
on conflict (email) do update
  set role       = excluded.role,
      password   = excluded.password,
      is_active  = excluded.is_active;

-- ────────────────────────────────────────────────────────────────
--  BƯỚC 9: DỮ LIỆU MẪU (Demo — bỏ qua nếu không cần)
-- ────────────────────────────────────────────────────────────────

-- Hội viên
insert into public.members (id, name, package_type, phone, email, expired_date, status, gender, notes, join_date)
values
  ('MEM-601', 'Nguyễn Minh Anh', 'BLACK',     '0901 222 333', 'minhanh.nguyen@gmail.com', CURRENT_DATE + 30,  'active',  'Nữ',  'Tập trung tăng cơ và tập cùng Coach Minh.',                          CURRENT_DATE - 150),
  ('MEM-412', 'Trần Quốc Huy',   'ELITE',     '0935 888 111', 'huy.tran@outlook.com',     CURRENT_DATE + 9,   'active',  'Nam', 'Có tiền sử chấn thương cổ chân nhẹ.',                               CURRENT_DATE - 113),
  ('MEM-209', 'Lê Hoàng Nam',    'ESSENTIAL', '0977 555 666', 'nam.lehoang@yahoo.com',    CURRENT_DATE - 12,  'expired', 'Nam', 'Cần nhắc nhở gia hạn gói tập trong tuần.',                           CURRENT_DATE - 195),
  ('MEM-987', 'Phạm Thùy Linh', 'BLACK',     '0382 123 456', 'thuylinh.p@gmail.com',     CURRENT_DATE + 54,  'active',  'Nữ',  'Quan tâm đến liệu pháp phục hồi Cold Plunge.',                      CURRENT_DATE - 128),
  ('MEM-332', 'Hoàng Đức Mạnh', 'ELITE',     '0912 345 678', 'ducmanh.hoang@gmail.com',  CURRENT_DATE + 38,  'active',  'Nam', 'Thích các lớp Boxing Conditioning buổi tối.',                        CURRENT_DATE - 53),
  ('MEM-115', 'Vũ Thị Hương',   'ESSENTIAL', '0768 999 001', null,                        CURRENT_DATE,       'pending', 'Nữ',  'Hội viên mới đăng ký, chưa hoàn tất thanh toán kích hoạt gói tập.', CURRENT_DATE)
on conflict (id) do nothing;

-- Huấn luyện viên
insert into public.trainers (id, name, specialty, active_clients_count, image_url, phone, bio)
values
  ('PT-01', 'Coach Minh', 'Sức Bền & Thể Hình',          48, 'https://images.unsplash.com/photo-1571019613914-85f342c6a11e?auto=format&fit=crop&w=900&q=80', '0909 111 222', 'Hơn 8 năm kinh nghiệm huấn luyện sức bền và thể hình.'),
  ('PT-02', 'Coach Lan',  'Phục Hồi & Linh Hoạt',        36, 'https://images.unsplash.com/photo-1609899464726-209befaac5f2?auto=format&fit=crop&w=900&q=80', '0909 333 444', 'Chuyên gia phục hồi chức năng và giãn cơ sau tập.'),
  ('PT-03', 'Coach Huy',  'Boxing & HIIT Cường Độ Cao',  52, 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80', '0909 555 666', 'Cựu vận động viên Boxing, chuyên các lớp cardio cường độ cao.')
on conflict (id) do nothing;

-- Gói thành viên
insert into public.membership_plans (id, name, price, price_num, benefits)
values
  ('PLAN-01', 'ESSENTIAL', '899.000đ',   899000,  array['Vào gym không giới hạn trong giờ hành chính','Điểm danh tự động qua thẻ RFID','Theo dõi tiến trình hàng tháng']),
  ('PLAN-02', 'ELITE',     '1.490.000đ', 1490000, array['Vào gym 24/7 toàn thời gian','Tham gia không giới hạn tất cả lớp nhóm','Khu phục hồi Recovery Zone VIP','Tư vấn dinh dưỡng định kỳ']),
  ('PLAN-03', 'BLACK',     '2.990.000đ', 2990000, array['PT hỗ trợ riêng tư 24/7','Cold Plunge & Sauna phục hồi VIP','Kế hoạch tập luyện cá nhân hóa hàng tuần','Phòng gym riêng (booking ưu tiên)','Tất cả quyền lợi ELITE'])
on conflict (id) do nothing;

-- Lớp học
insert into public.gym_classes (id, title, time_range, coach, room, capacity, enrolled_ids, date)
values
  ('CLS-101', 'Strength Ritual',      '08:00 - 09:30', 'Coach Minh', 'Studio A (Power)',  15, array['MEM-601','MEM-412'], CURRENT_DATE),
  ('CLS-102', 'Cold Plunge Recovery', '10:30 - 11:30', 'Coach Lan',  'Recovery Suite 1',   6, array['MEM-601','MEM-987'], CURRENT_DATE),
  ('CLS-103', 'Boxing Conditioning',  '18:00 - 19:30', 'Coach Huy',  'Combat Ring',        20, array['MEM-412','MEM-332'], CURRENT_DATE)
on conflict (id) do nothing;

-- Check-in
insert into public.check_ins (id, member_id, member_name, member_package, timestamp, time_string, method)
values
  ('CHKIN-001', 'MEM-601', 'Nguyễn Minh Anh', 'BLACK', now() - interval '4 hours', '08:05', 'RFID'),
  ('CHKIN-002', 'MEM-412', 'Trần Quốc Huy',   'ELITE', now() - interval '3 hours', '08:12', 'Code'),
  ('CHKIN-003', 'MEM-332', 'Hoàng Đức Mạnh',  'ELITE', now() - interval '2 hours', '10:15', 'Admin Manual')
on conflict (id) do nothing;

-- Thanh toán
insert into public.payments (id, member_id, member_name, package_name, amount, date, type, payment_method)
values
  ('TRX-401', 'MEM-601', 'Nguyễn Minh Anh', 'BLACK Membership Renewal',  2990000, CURRENT_DATE - 1,  'Membership Renewal', 'Bank Transfer'),
  ('TRX-402', 'MEM-412', 'Trần Quốc Huy',   'ELITE Membership Renewal',  1490000, CURRENT_DATE - 2,  'Membership Renewal', 'Card'),
  ('TRX-403', 'MEM-987', 'Phạm Thùy Linh',  'BLACK Membership Renewal',  2990000, CURRENT_DATE - 4,  'Membership Renewal', 'Bank Transfer'),
  ('TRX-404', 'MEM-332', 'Hoàng Đức Mạnh',  'PT Session Pack (10 buổi)', 5000000, CURRENT_DATE - 7,  'PT Session',         'Bank Transfer'),
  ('TRX-405', 'MEM-209', 'Lê Hoàng Nam',    'ESSENTIAL Registration',     899000, CURRENT_DATE - 45, 'Registration',       'Cash')
on conflict (id) do nothing;

-- ────────────────────────────────────────────────────────────────
--  HOÀN THÀNH — reload PostgREST schema cache
-- ────────────────────────────────────────────────────────────────

notify pgrst, 'reload schema';
