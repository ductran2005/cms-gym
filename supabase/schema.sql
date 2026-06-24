-- ============================================================
--  NO LIMITS FITNESS CMS — Full Schema
--  Run this on a FRESH Supabase project (SQL Editor)
--  Safe to re-run: uses IF NOT EXISTS + DROP IF EXISTS
-- ============================================================

-- ── members ──────────────────────────────────────────────────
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

-- ── trainers ─────────────────────────────────────────────────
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

-- ── membership_plans ─────────────────────────────────────────
create table if not exists public.membership_plans (
  id         text        primary key,
  name       text        not null unique,
  price      text        not null,
  price_num  integer     not null,
  benefits   text[]      not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── gym_classes ──────────────────────────────────────────────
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

-- ── check_ins ────────────────────────────────────────────────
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

-- ── payments ─────────────────────────────────────────────────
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

-- ── cms_admins ───────────────────────────────────────────────
create table if not exists public.cms_admins (
  email      text        primary key,
  role       text        not null check (role in ('owner', 'admin', 'staff')),
  password   text,
  is_active  boolean     not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── No FK constraints (app manages referential integrity) ────
alter table public.check_ins drop constraint if exists check_ins_member_id_fkey;
alter table public.payments   drop constraint if exists payments_member_id_fkey;

-- ── Indexes for common queries ───────────────────────────────
create index if not exists idx_members_status       on public.members(status);
create index if not exists idx_members_package_type on public.members(package_type);
create index if not exists idx_check_ins_member_id  on public.check_ins(member_id);
create index if not exists idx_check_ins_timestamp  on public.check_ins(timestamp desc);
create index if not exists idx_payments_member_id   on public.payments(member_id);
create index if not exists idx_payments_date        on public.payments(date desc);
create index if not exists idx_gym_classes_date     on public.gym_classes(date);

-- ── updated_at auto-trigger ──────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_members_updated_at         on public.members;
create trigger set_members_updated_at
  before update on public.members
  for each row execute function public.set_updated_at();

drop trigger if exists set_trainers_updated_at        on public.trainers;
create trigger set_trainers_updated_at
  before update on public.trainers
  for each row execute function public.set_updated_at();

drop trigger if exists set_membership_plans_updated_at on public.membership_plans;
create trigger set_membership_plans_updated_at
  before update on public.membership_plans
  for each row execute function public.set_updated_at();

drop trigger if exists set_gym_classes_updated_at     on public.gym_classes;
create trigger set_gym_classes_updated_at
  before update on public.gym_classes
  for each row execute function public.set_updated_at();

drop trigger if exists set_cms_admins_updated_at      on public.cms_admins;
create trigger set_cms_admins_updated_at
  before update on public.cms_admins
  for each row execute function public.set_updated_at();

-- ── Row Level Security ───────────────────────────────────────
alter table public.members          enable row level security;
alter table public.trainers         enable row level security;
alter table public.membership_plans enable row level security;
alter table public.gym_classes      enable row level security;
alter table public.check_ins        enable row level security;
alter table public.payments         enable row level security;
alter table public.cms_admins       enable row level security;

drop policy if exists "Allow anon CMS access" on public.members;
create policy "Allow anon CMS access" on public.members
  for all using (true) with check (true);

drop policy if exists "Allow anon CMS access" on public.trainers;
create policy "Allow anon CMS access" on public.trainers
  for all using (true) with check (true);

drop policy if exists "Allow anon CMS access" on public.membership_plans;
create policy "Allow anon CMS access" on public.membership_plans
  for all using (true) with check (true);

drop policy if exists "Allow anon CMS access" on public.gym_classes;
create policy "Allow anon CMS access" on public.gym_classes
  for all using (true) with check (true);

drop policy if exists "Allow anon CMS access" on public.check_ins;
create policy "Allow anon CMS access" on public.check_ins
  for all using (true) with check (true);

drop policy if exists "Allow anon CMS access" on public.payments;
create policy "Allow anon CMS access" on public.payments
  for all using (true) with check (true);

drop policy if exists "Allow CMS login lookup" on public.cms_admins;
create policy "Allow CMS login lookup" on public.cms_admins
  for select to anon using (true);

notify pgrst, 'reload schema';
