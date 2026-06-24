import { supabase } from '@/lib/supabase';
import {
  CheckInRecord,
  GymClass,
  GymMember,
  GymMembershipPlan,
  PaymentTransaction,
  Trainer,
} from '@/types';

export type CmsSnapshot = {
  members: GymMember[];
  trainers: Trainer[];
  classes: GymClass[];
  checkIns: CheckInRecord[];
  payments: PaymentTransaction[];
  plans: GymMembershipPlan[];
};

type MemberRow = {
  id: string;
  name: string;
  package_type: string;
  phone: string;
  email: string | null;
  expired_date: string;
  status: 'active' | 'expired' | 'pending';
  gender: string | null;
  notes: string | null;
  join_date: string;
};

type TrainerRow = {
  id: string;
  name: string;
  specialty: string;
  active_clients_count: number;
  image_url: string;
  phone: string;
  bio: string | null;
};

type ClassRow = {
  id: string;
  title: string;
  time_range: string;
  coach: string;
  room: string | null;
  capacity: number;
  enrolled_ids: string[] | null;
  date: string;
};

type CheckInRow = {
  id: string;
  member_id: string;
  member_name: string;
  member_package: string;
  timestamp: string;
  time_string: string;
  method: 'RFID' | 'Code' | 'Admin Manual';
};

type PaymentRow = {
  id: string;
  member_id: string;
  member_name: string;
  package_name: string;
  amount: number;
  date: string;
  type: 'Membership Renewal' | 'PT Session' | 'Registration';
  payment_method: 'Cash' | 'Bank Transfer' | 'Card';
};

type PlanRow = {
  id: string;
  name: string;
  price: string;
  price_num: number;
  duration_days: number;
  benefits: string[] | null;
};

const requireClient = () => {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.');
  }

  return supabase;
};

const mapMember = (row: MemberRow): GymMember => ({
  id: row.id,
  name: row.name,
  packageType: row.package_type,
  phone: row.phone,
  email: row.email || undefined,
  expiredDate: row.expired_date,
  status: row.status,
  gender: row.gender || undefined,
  notes: row.notes || undefined,
  joinDate: row.join_date,
});

const toMemberRow = (member: GymMember): MemberRow => ({
  id: member.id,
  name: member.name,
  package_type: member.packageType,
  phone: member.phone,
  email: member.email || null,
  expired_date: member.expiredDate,
  status: member.status,
  gender: member.gender || null,
  notes: member.notes || null,
  join_date: member.joinDate,
});

const mapTrainer = (row: TrainerRow): Trainer => ({
  id: row.id,
  name: row.name,
  specialty: row.specialty,
  activeClientsCount: row.active_clients_count,
  imageUrl: row.image_url,
  phone: row.phone,
  bio: row.bio || undefined,
});

const toTrainerRow = (trainer: Trainer): TrainerRow => ({
  id: trainer.id,
  name: trainer.name,
  specialty: trainer.specialty,
  active_clients_count: trainer.activeClientsCount,
  image_url: trainer.imageUrl,
  phone: trainer.phone,
  bio: trainer.bio || null,
});

const mapClass = (row: ClassRow): GymClass => ({
  id: row.id,
  title: row.title,
  timeRange: row.time_range,
  coach: row.coach,
  room: row.room || undefined,
  capacity: row.capacity,
  enrolledIds: row.enrolled_ids || [],
  date: row.date,
});

const toClassRow = (gymClass: GymClass): ClassRow => ({
  id: gymClass.id,
  title: gymClass.title,
  time_range: gymClass.timeRange,
  coach: gymClass.coach,
  room: gymClass.room || null,
  capacity: gymClass.capacity,
  enrolled_ids: gymClass.enrolledIds,
  date: gymClass.date,
});

const mapCheckIn = (row: CheckInRow): CheckInRecord => ({
  id: row.id,
  memberId: row.member_id,
  memberName: row.member_name,
  memberPackage: row.member_package,
  timestamp: row.timestamp,
  timeString: row.time_string,
  method: row.method,
});

const toCheckInRow = (record: CheckInRecord): CheckInRow => ({
  id: record.id,
  member_id: record.memberId,
  member_name: record.memberName,
  member_package: record.memberPackage,
  timestamp: record.timestamp,
  time_string: record.timeString,
  method: record.method,
});

const mapPayment = (row: PaymentRow): PaymentTransaction => ({
  id: row.id,
  memberId: row.member_id,
  memberName: row.member_name,
  packageName: row.package_name,
  amount: row.amount,
  date: row.date,
  type: row.type,
  paymentMethod: row.payment_method,
});

const toPaymentRow = (payment: PaymentTransaction): PaymentRow => ({
  id: payment.id,
  member_id: payment.memberId,
  member_name: payment.memberName,
  package_name: payment.packageName,
  amount: payment.amount,
  date: payment.date,
  type: payment.type,
  payment_method: payment.paymentMethod,
});

const mapPlan = (row: PlanRow): GymMembershipPlan => ({
  id: row.id,
  name: row.name,
  price: row.price,
  priceNum: row.price_num,
  durationDays: row.duration_days ?? 30,
  benefits: row.benefits || [],
});

const toPlanRow = (plan: GymMembershipPlan): PlanRow => ({
  id: plan.id,
  name: plan.name,
  price: plan.price,
  price_num: plan.priceNum,
  duration_days: plan.durationDays ?? 30,
  benefits: plan.benefits,
});

const throwIfError = (error: unknown) => {
  if (error) throw error;
};

export async function fetchCmsSnapshot(): Promise<CmsSnapshot> {
  const client = requireClient();

  const [members, trainers, classes, checkIns, payments, plans] = await Promise.all([
    client.from('members').select('*').order('join_date', { ascending: false }),
    client.from('trainers').select('*').order('id'),
    client.from('gym_classes').select('*').order('date').order('time_range'),
    client.from('check_ins').select('*').order('timestamp', { ascending: false }),
    client.from('payments').select('*').order('date', { ascending: false }),
    client.from('membership_plans').select('*').order('price_num'),
  ]);

  throwIfError(members.error);
  throwIfError(trainers.error);
  throwIfError(classes.error);
  throwIfError(checkIns.error);
  throwIfError(payments.error);
  throwIfError(plans.error);

  return {
    members: ((members.data || []) as MemberRow[]).map(mapMember),
    trainers: ((trainers.data || []) as TrainerRow[]).map(mapTrainer),
    classes: ((classes.data || []) as ClassRow[]).map(mapClass),
    checkIns: ((checkIns.data || []) as CheckInRow[]).map(mapCheckIn),
    payments: ((payments.data || []) as PaymentRow[]).map(mapPayment),
    plans: ((plans.data || []) as PlanRow[]).map(mapPlan),
  };
}

export async function upsertMember(member: GymMember) {
  const { error } = await requireClient().from('members').upsert(toMemberRow(member));
  throwIfError(error);
}

export async function deleteMember(id: string) {
  const { error } = await requireClient().from('members').delete().eq('id', id);
  throwIfError(error);
}

export async function upsertTrainer(trainer: Trainer) {
  const { error } = await requireClient().from('trainers').upsert(toTrainerRow(trainer));
  throwIfError(error);
}

export async function deleteTrainer(id: string) {
  const { error } = await requireClient().from('trainers').delete().eq('id', id);
  throwIfError(error);
}

export async function upsertClass(gymClass: GymClass) {
  const { error } = await requireClient().from('gym_classes').upsert(toClassRow(gymClass));
  throwIfError(error);
}

export async function deleteClass(id: string) {
  const { error } = await requireClient().from('gym_classes').delete().eq('id', id);
  throwIfError(error);
}

export async function insertCheckIn(record: CheckInRecord) {
  const { error } = await requireClient().from('check_ins').insert(toCheckInRow(record));
  throwIfError(error);
}

export async function insertPayment(payment: PaymentTransaction) {
  const { error } = await requireClient().from('payments').insert(toPaymentRow(payment));
  throwIfError(error);
}

export async function upsertPlan(plan: GymMembershipPlan) {
  const { error } = await requireClient().from('membership_plans').upsert(toPlanRow(plan));
  throwIfError(error);
}
