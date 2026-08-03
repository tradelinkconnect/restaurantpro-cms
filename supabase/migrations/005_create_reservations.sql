begin;

create extension if not exists pgcrypto;

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('RES-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 120),
  customer_phone text not null check (char_length(trim(customer_phone)) between 7 and 30),
  customer_email text,
  reservation_date date not null,
  reservation_time time not null,
  guest_count integer not null check (guest_count between 1 and 30),
  branch text,
  seating_preference text,
  occasion text,
  special_requests text,
  status text not null default 'pending' check (status in ('pending','confirmed','seated','completed','cancelled','no_show')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reservations_schedule_idx on public.reservations (reservation_date, reservation_time);
create index if not exists reservations_status_idx on public.reservations (status);
create index if not exists reservations_phone_idx on public.reservations (customer_phone);

create or replace function public.set_reservations_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists reservations_updated_at on public.reservations;
create trigger reservations_updated_at before update on public.reservations for each row execute function public.set_reservations_updated_at();

alter table public.reservations enable row level security;

drop policy if exists "Public can create reservations" on public.reservations;
create policy "Public can create reservations" on public.reservations for insert to anon, authenticated
with check (
  reservation_date >= current_date
  and status = 'pending'
  and admin_notes is null
);

drop policy if exists "Active admins can read reservations" on public.reservations;
create policy "Active admins can read reservations" on public.reservations for select to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

drop policy if exists "Active admins can update reservations" on public.reservations;
create policy "Active admins can update reservations" on public.reservations for update to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

drop policy if exists "Active admins can delete reservations" on public.reservations;
create policy "Active admins can delete reservations" on public.reservations for delete to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true));

grant insert on public.reservations to anon;
grant insert, select, update, delete on public.reservations to authenticated;

commit;
