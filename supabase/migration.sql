-- ============================================================
--  NO LIMITS FITNESS CMS — Migration Script
--  Dùng khi DB đã có sẵn, chỉ cần cập nhật, KHÔNG xóa data
--  Dán vào Supabase > SQL Editor > New query > Run
-- ============================================================

-- ── 1. Thêm 'pending' vào CHECK constraint của members.status ─
--     (cần drop constraint cũ trước, tên tự động = tablename_colname_check)

alter table public.members
  drop constraint if exists members_status_check;

alter table public.members
  add constraint members_status_check
  check (status in ('active', 'expired', 'pending'));

-- ── 2. Thêm indexes còn thiếu (bỏ qua nếu đã có) ─────────────

create index if not exists idx_members_status       on public.members(status);
create index if not exists idx_members_package_type on public.members(package_type);
create index if not exists idx_check_ins_member_id  on public.check_ins(member_id);
create index if not exists idx_check_ins_timestamp  on public.check_ins(timestamp desc);
create index if not exists idx_payments_member_id   on public.payments(member_id);
create index if not exists idx_payments_date        on public.payments(date desc);
create index if not exists idx_gym_classes_date     on public.gym_classes(date);

-- ── 3. Thêm hội viên mẫu trạng thái pending (tùy chọn) ───────
--     Bỏ qua nếu không cần seed data mới.

insert into public.members (id, name, package_type, phone, email, expired_date, status, gender, notes, join_date)
values (
  'MEM-115',
  'Vũ Thị Hương',
  'ESSENTIAL',
  '0768 999 001',
  null,
  CURRENT_DATE,
  'pending',
  'Nữ',
  'Hội viên mới đăng ký, chưa hoàn tất thanh toán kích hoạt gói tập.',
  CURRENT_DATE
)
on conflict (id) do nothing;

-- ── 4. Cập nhật gói thành viên sang tiếng Việt (tùy chọn) ────
--     Chạy nếu benefits vẫn đang là tiếng Anh.

update public.membership_plans
set benefits = array[
  'Vào gym không giới hạn trong giờ hành chính',
  'Điểm danh tự động qua thẻ RFID',
  'Theo dõi tiến trình hàng tháng'
]
where name = 'ESSENTIAL';

update public.membership_plans
set benefits = array[
  'Vào gym 24/7 toàn thời gian',
  'Tham gia không giới hạn tất cả lớp nhóm',
  'Khu phục hồi Recovery Zone VIP',
  'Tư vấn dinh dưỡng định kỳ'
]
where name = 'ELITE';

update public.membership_plans
set benefits = array[
  'PT hỗ trợ riêng tư 24/7',
  'Cold Plunge & Sauna phục hồi VIP',
  'Kế hoạch tập luyện cá nhân hóa hàng tuần',
  'Phòng gym riêng (booking ưu tiên)',
  'Tất cả quyền lợi ELITE'
]
where name = 'BLACK';

-- ── 5. Cập nhật ngày lớp học về hôm nay (tùy chọn) ───────────
--     Chạy nếu muốn class seed data hiện đúng ngày hôm nay.

update public.gym_classes set date = CURRENT_DATE
where id in ('CLS-101', 'CLS-102', 'CLS-103');

-- ── Done ──────────────────────────────────────────────────────
notify pgrst, 'reload schema';
