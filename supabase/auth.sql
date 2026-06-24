create table if not exists public.cms_admins (
  email text primary key,
  role text not null check (role in ('owner', 'admin', 'staff')),
  password text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cms_admins
add column if not exists password text;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'cms_admins'
      and column_name = 'demo_password'
  ) then
    execute 'update public.cms_admins set password = demo_password where password is null';
  end if;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_cms_admins_updated_at on public.cms_admins;
create trigger set_cms_admins_updated_at
before update on public.cms_admins
for each row execute function public.set_updated_at();

alter table public.cms_admins enable row level security;

drop policy if exists "CMS admins can read own role" on public.cms_admins;
drop policy if exists "Allow CMS login lookup" on public.cms_admins;
create policy "Allow CMS login lookup" on public.cms_admins
for select
to anon
using (true);

insert into public.cms_admins (email, role, password, is_active)
values ('admin@gmail.com', 'owner', 'admin123', true)
on conflict (email) do update
set role = excluded.role,
    password = excluded.password,
    is_active = excluded.is_active;

notify pgrst, 'reload schema';
