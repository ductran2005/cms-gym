import { GymMember, Trainer, GymClass, CheckInRecord, PaymentTransaction, GymMembershipPlan } from '@/types';

export const initialMembers: GymMember[] = [
  {
    id: "MEM-601",
    name: "Nguyễn Minh Anh",
    packageType: "BLACK",
    phone: "0901 222 333",
    email: "minhanh.nguyen@gmail.com",
    expiredDate: "2026-07-22",
    status: "active",
    gender: "Nữ",
    joinDate: "2026-01-22",
    notes: "Tập trung tăng cơ và tập cùng Coach Minh."
  },
  {
    id: "MEM-412",
    name: "Trần Quốc Huy",
    packageType: "ELITE",
    phone: "0935 888 111",
    email: "huy.tran@outlook.com",
    expiredDate: "2026-07-01",
    status: "active",
    gender: "Nam",
    joinDate: "2026-03-01",
    notes: "Có tiền sử chấn thương cổ chân nhẹ."
  },
  {
    id: "MEM-209",
    name: "Lê Hoàng Nam",
    packageType: "ESSENTIAL",
    phone: "0977 555 666",
    email: "nam.lehoang@yahoo.com",
    expiredDate: "2026-06-10",
    status: "expired",
    gender: "Nam",
    joinDate: "2025-12-10",
    notes: "Cần nhắc nhở gia hạn gói tập trong tuần."
  },
  {
    id: "MEM-987",
    name: "Phạm Thùy Linh",
    packageType: "BLACK",
    phone: "0382 123 456",
    email: "thuylinh.p@gmail.com",
    expiredDate: "2026-08-15",
    status: "active",
    gender: "Nữ",
    joinDate: "2026-02-15",
    notes: "Quan tâm đến liệu pháp phục hồi lạnh Cold Plunge."
  },
  {
    id: "MEM-332",
    name: "Hoàng Đức Mạnh",
    packageType: "ELITE",
    phone: "0912 345 678",
    email: "ducmanh.hoang@gmail.com",
    expiredDate: "2026-07-30",
    status: "active",
    gender: "Nam",
    joinDate: "2026-04-30",
    notes: "Thích các lớp Boxing Conditioning buổi tối."
  }
];

export const initialTrainers: Trainer[] = [
  {
    id: "PT-01",
    name: "Coach Minh",
    specialty: "Strength & Conditioning",
    activeClientsCount: 48,
    imageUrl: "https://images.unsplash.com/photo-1571019613914-85f342c6a11e?auto=format&fit=crop&w=900&q=80",
    phone: "0909 111 222",
    bio: "Hơn 8 năm kinh nghiệm huấn luyện thi đấu sức bền, xây dựng thể hình chuyên nghiệp."
  },
  {
    id: "PT-02",
    name: "Coach Lan",
    specialty: "Mobility & Recovery",
    activeClientsCount: 36,
    imageUrl: "https://images.unsplash.com/photo-1609899464726-209befaac5f2?auto=format&fit=crop&w=900&q=80",
    phone: "0909 333 444",
    bio: "Chuyên gia phục hồi chức năng cơ xương khớp và thiết kế liệu trình giãn cơ sâu."
  },
  {
    id: "PT-03",
    name: "Coach Huy",
    specialty: "Boxing & HIIT",
    activeClientsCount: 52,
    imageUrl: "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80",
    phone: "0909 555 666",
    bio: "Cựu vận động viên Boxing quốc gia, chuyên các lớp cardio cường độ cao đốt mỡ."
  }
];

export const initialClasses: GymClass[] = [
  {
    id: "CLS-101",
    title: "Strength Ritual",
    timeRange: "08:00 - 09:30",
    coach: "Coach Minh",
    room: "Studio A (Power)",
    capacity: 15,
    enrolledIds: ["MEM-601", "MEM-412"],
    date: "2026-06-22"
  },
  {
    id: "CLS-102",
    title: "Cold Plunge Recovery",
    timeRange: "10:30 - 11:30",
    coach: "Coach Lan",
    room: "Recovery Suite 1",
    capacity: 6,
    enrolledIds: ["MEM-601", "MEM-987"],
    date: "2026-06-22"
  },
  {
    id: "CLS-103",
    title: "Boxing Conditioning",
    timeRange: "18:00 - 19:30",
    coach: "Coach Huy",
    room: "Combat Ring",
    capacity: 20,
    enrolledIds: ["MEM-412", "MEM-332"],
    date: "2026-06-22"
  }
];

export const initialMembershipPlans: GymMembershipPlan[] = [
  {
    id: "PLAN-01",
    name: "ESSENTIAL",
    price: "899.000đ",
    priceNum: 899000,
    durationDays: 30,
    benefits: ["Gym access (Thời gian tiêu chuẩn)", "Basic check-in tự động", "Monthly progress tracking"]
  },
  {
    id: "PLAN-02",
    name: "ELITE",
    price: "1.490.000đ",
    priceNum: 1490000,
    durationDays: 30,
    benefits: ["Full gym access 24/7", "Tham gia Group classes không giới hạn", "Quyền sử dụng Recovery zone VIP"]
  },
  {
    id: "PLAN-03",
    name: "BLACK",
    price: "2.990.000đ",
    priceNum: 2990000,
    durationDays: 30,
    benefits: ["Private PT support 24/7", "Liệu pháp phục hồi Cold plunge", "VIP training plan cá nhân hóa hàng tuần"]
  }
];

export const initialCheckIns: CheckInRecord[] = [
  {
    id: "CHKIN-001",
    memberId: "MEM-601",
    memberName: "Nguyễn Minh Anh",
    memberPackage: "BLACK",
    timestamp: "2026-06-22T08:05:00Z",
    timeString: "08:05",
    method: "RFID"
  },
  {
    id: "CHKIN-002",
    memberId: "MEM-412",
    memberName: "Trần Quốc Huy",
    memberPackage: "ELITE",
    timestamp: "2026-06-22T08:12:00Z",
    timeString: "08:12",
    method: "Code"
  },
  {
    id: "CHKIN-003",
    memberId: "MEM-332",
    memberName: "Hoàng Đức Mạnh",
    memberPackage: "ELITE",
    timestamp: "2026-06-22T10:15:00Z",
    timeString: "10:15",
    method: "Admin Manual"
  }
];

export const initialPayments: PaymentTransaction[] = [
  {
    id: "TRX-401",
    memberId: "MEM-601",
    memberName: "Nguyễn Minh Anh",
    packageName: "BLACK Package Renewal",
    amount: 2990000,
    date: "2026-06-21",
    type: "Membership Renewal",
    paymentMethod: "Bank Transfer"
  },
  {
    id: "TRX-402",
    memberId: "MEM-412",
    memberName: "Trần Quốc Huy",
    packageName: "ELITE Package Renewal",
    amount: 1490000,
    date: "2026-06-20",
    type: "Membership Renewal",
    paymentMethod: "Card"
  },
  {
    id: "TRX-403",
    memberId: "MEM-987",
    memberName: "Phạm Thùy Linh",
    packageName: "BLACK Package Renewal",
    amount: 2990000,
    date: "2026-06-18",
    type: "Membership Renewal",
    paymentMethod: "Bank Transfer"
  },
  {
    id: "TRX-404",
    memberId: "MEM-332",
    memberName: "Hoàng Đức Mạnh",
    packageName: "PT Session Pack (10 sessions)",
    amount: 5000000,
    date: "2026-06-15",
    type: "PT Session",
    paymentMethod: "Bank Transfer"
  },
  {
    id: "TRX-405",
    memberId: "MEM-209",
    memberName: "Lê Hoàng Nam",
    packageName: "ESSENTIAL Registration",
    amount: 899000,
    date: "2026-05-10",
    type: "Registration",
    paymentMethod: "Cash"
  }
];
