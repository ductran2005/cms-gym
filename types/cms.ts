export interface GymMember {
  id: string;
  name: string;
  packageType: string; // BLACK, ELITE, ESSENTIAL or custom
  phone: string;
  email?: string;
  expiredDate: string; // YYYY-MM-DD
  status: 'active' | 'expired' | 'pending';
  gender?: string;
  notes?: string;
  joinDate: string;
}

export interface Trainer {
  id: string;
  name: string;
  specialty: string;
  activeClientsCount: number;
  imageUrl: string;
  phone: string;
  bio?: string;
}

export interface GymClass {
  id: string;
  title: string;
  timeRange: string; // "08:00 - 09:30"
  coach: string;
  room?: string;
  capacity: number;
  enrolledIds: string[]; // Member IDs
  date: string; // YYYY-MM-DD
}

export interface CheckInRecord {
  id: string;
  memberId: string;
  memberName: string;
  memberPackage: string;
  timestamp: string; // ISO String
  timeString: string; // HH:MM
  method: 'RFID' | 'Code' | 'Admin Manual';
}

export interface PaymentTransaction {
  id: string;
  memberId: string;
  memberName: string;
  packageName: string;
  amount: number; // in VND or number
  date: string; // YYYY-MM-DD
  type: 'Membership Renewal' | 'PT Session' | 'Registration';
  paymentMethod: 'Cash' | 'Bank Transfer' | 'Card';
}

export interface GymMembershipPlan {
  id: string;
  name: string;
  price: string;
  priceNum: number;
  durationDays: number;
  benefits: string[];
}
