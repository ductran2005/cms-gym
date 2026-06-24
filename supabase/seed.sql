-- ============================================================
--  NO LIMITS FITNESS CMS — Seed Data (Demo)
--  Chạy SAU schema.sql. Dùng CURRENT_DATE để ngày luôn đúng.
-- ============================================================

-- ── Hội viên mẫu ─────────────────────────────────────────────
insert into public.members (id, name, package_type, phone, email, expired_date, status, gender, notes, join_date)
values
  ('MEM-601', 'Nguyễn Minh Anh',  'BLACK',     '0901 222 333', 'minhanh.nguyen@gmail.com', CURRENT_DATE + interval '30 days', 'active',  'Nữ',  'Tập trung tăng cơ và tập cùng Coach Minh.',                          CURRENT_DATE - interval '150 days'),
  ('MEM-412', 'Trần Quốc Huy',    'ELITE',     '0935 888 111', 'huy.tran@outlook.com',     CURRENT_DATE + interval '9 days',  'active',  'Nam', 'Có tiền sử chấn thương cổ chân nhẹ.',                               CURRENT_DATE - interval '113 days'),
  ('MEM-209', 'Lê Hoàng Nam',     'ESSENTIAL', '0977 555 666', 'nam.lehoang@yahoo.com',    CURRENT_DATE - interval '12 days', 'expired', 'Nam', 'Cần nhắc nhở gia hạn gói tập trong tuần.',                           CURRENT_DATE - interval '195 days'),
  ('MEM-987', 'Phạm Thùy Linh',  'BLACK',     '0382 123 456', 'thuylinh.p@gmail.com',     CURRENT_DATE + interval '54 days', 'active',  'Nữ',  'Quan tâm đến liệu pháp phục hồi Cold Plunge.',                      CURRENT_DATE - interval '128 days'),
  ('MEM-332', 'Hoàng Đức Mạnh',  'ELITE',     '0912 345 678', 'ducmanh.hoang@gmail.com',  CURRENT_DATE + interval '38 days', 'active',  'Nam', 'Thích các lớp Boxing Conditioning buổi tối.',                        CURRENT_DATE - interval '53 days'),
  ('MEM-115', 'Vũ Thị Hương',    'ESSENTIAL', '0768 999 001', null,                        CURRENT_DATE,                      'pending', 'Nữ',  'Hội viên mới đăng ký, chưa hoàn tất thanh toán kích hoạt gói tập.', CURRENT_DATE)
on conflict (id) do nothing;

-- ── Huấn luyện viên ──────────────────────────────────────────
insert into public.trainers (id, name, specialty, active_clients_count, image_url, phone, bio)
values
  ('PT-01', 'Coach Minh', 'Sức Bền & Thể Hình',       48, 'https://images.unsplash.com/photo-1571019613914-85f342c6a11e?auto=format&fit=crop&w=900&q=80', '0909 111 222', 'Hơn 8 năm kinh nghiệm huấn luyện sức bền và thể hình.'),
  ('PT-02', 'Coach Lan',  'Phục Hồi & Linh Hoạt',     36, 'https://images.unsplash.com/photo-1609899464726-209befaac5f2?auto=format&fit=crop&w=900&q=80', '0909 333 444', 'Chuyên gia phục hồi chức năng và giãn cơ sau tập.'),
  ('PT-03', 'Coach Huy',  'Boxing & HIIT Cường Độ Cao', 52, 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80', '0909 555 666', 'Cựu vận động viên Boxing, chuyên các lớp cardio cường độ cao.')
on conflict (id) do nothing;

-- ── Gói thành viên ───────────────────────────────────────────
insert into public.membership_plans (id, name, price, price_num, benefits)
values
  ('PLAN-01', 'ESSENTIAL', '899.000đ',   899000, array[
    'Vào gym không giới hạn trong giờ hành chính',
    'Điểm danh tự động qua thẻ RFID',
    'Theo dõi tiến trình hàng tháng'
  ]),
  ('PLAN-02', 'ELITE',     '1.490.000đ', 1490000, array[
    'Vào gym 24/7 toàn thời gian',
    'Tham gia không giới hạn tất cả lớp nhóm',
    'Khu phục hồi Recovery Zone VIP',
    'Tư vấn dinh dưỡng định kỳ'
  ]),
  ('PLAN-03', 'BLACK',     '2.990.000đ', 2990000, array[
    'PT hỗ trợ riêng tư 24/7',
    'Cold Plunge & Sauna phục hồi VIP',
    'Kế hoạch tập luyện cá nhân hóa hàng tuần',
    'Phòng gym riêng (booking ưu tiên)',
    'Tất cả quyền lợi ELITE'
  ])
on conflict (id) do nothing;

-- ── Lớp học (dùng CURRENT_DATE) ──────────────────────────────
insert into public.gym_classes (id, title, time_range, coach, room, capacity, enrolled_ids, date)
values
  ('CLS-101', 'Strength Ritual',        '08:00 - 09:30', 'Coach Minh', 'Studio A (Power)',    15, array['MEM-601', 'MEM-412'],          CURRENT_DATE),
  ('CLS-102', 'Cold Plunge Recovery',   '10:30 - 11:30', 'Coach Lan',  'Recovery Suite 1',    6,  array['MEM-601', 'MEM-987'],          CURRENT_DATE),
  ('CLS-103', 'Boxing Conditioning',    '18:00 - 19:30', 'Coach Huy',  'Combat Ring',         20, array['MEM-412', 'MEM-332'],          CURRENT_DATE)
on conflict (id) do nothing;

-- ── Check-in mẫu ─────────────────────────────────────────────
insert into public.check_ins (id, member_id, member_name, member_package, timestamp, time_string, method)
values
  ('CHKIN-001', 'MEM-601', 'Nguyễn Minh Anh', 'BLACK', CURRENT_DATE + interval '8 hours 5 minutes',  '08:05', 'RFID'),
  ('CHKIN-002', 'MEM-412', 'Trần Quốc Huy',   'ELITE', CURRENT_DATE + interval '8 hours 12 minutes', '08:12', 'Code'),
  ('CHKIN-003', 'MEM-332', 'Hoàng Đức Mạnh',  'ELITE', CURRENT_DATE + interval '10 hours 15 minutes','10:15', 'Admin Manual')
on conflict (id) do nothing;

-- ── Giao dịch thanh toán mẫu ─────────────────────────────────
insert into public.payments (id, member_id, member_name, package_name, amount, date, type, payment_method)
values
  ('TRX-401', 'MEM-601', 'Nguyễn Minh Anh', 'BLACK Membership Renewal',      2990000, CURRENT_DATE - interval '1 day',  'Membership Renewal', 'Bank Transfer'),
  ('TRX-402', 'MEM-412', 'Trần Quốc Huy',   'ELITE Membership Renewal',      1490000, CURRENT_DATE - interval '2 days', 'Membership Renewal', 'Card'),
  ('TRX-403', 'MEM-987', 'Phạm Thùy Linh',  'BLACK Membership Renewal',      2990000, CURRENT_DATE - interval '4 days', 'Membership Renewal', 'Bank Transfer'),
  ('TRX-404', 'MEM-332', 'Hoàng Đức Mạnh',  'PT Session Pack (10 buổi)',     5000000, CURRENT_DATE - interval '7 days', 'PT Session',         'Bank Transfer'),
  ('TRX-405', 'MEM-209', 'Lê Hoàng Nam',    'ESSENTIAL Registration',         899000, CURRENT_DATE - interval '45 days','Registration',       'Cash')
on conflict (id) do nothing;
