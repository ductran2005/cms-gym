-- ================================================================
--  Thêm cột duration_days vào membership_plans
--  Dán vào Supabase → SQL Editor → Run
-- ================================================================

-- Thêm cột (bỏ qua nếu đã có)
alter table public.membership_plans
  add column if not exists duration_days integer not null default 30;

-- Cập nhật giá trị mặc định cho 3 gói hiện có
update public.membership_plans set duration_days = 30  where name = 'ESSENTIAL';
update public.membership_plans set duration_days = 30  where name = 'ELITE';
update public.membership_plans set duration_days = 30  where name = 'BLACK';
