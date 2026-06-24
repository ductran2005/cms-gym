-- ================================================================
--  Fix benefits tiếng Anh → tiếng Việt cho membership_plans
--  Dán vào Supabase → SQL Editor → Run
-- ================================================================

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
