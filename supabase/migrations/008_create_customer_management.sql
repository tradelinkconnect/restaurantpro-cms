begin;

create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  normalized_phone text not null unique,
  email text,
  normalized_email text,
  address text,
  admin_notes text,
  is_blocked boolean not null default false,
  order_count integer not null default 0,
  reservation_count integer not null default 0,
  total_spent numeric(14,2) not null default 0,
  last_order_at timestamptz,
  last_reservation_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists customers_normalized_email_unique
  on public.customers(normalized_email)
  where normalized_email is not null and normalized_email <> '';
create index if not exists customers_name_idx on public.customers(lower(full_name));
create index if not exists customers_last_order_idx on public.customers(last_order_at desc nulls last);

alter table public.orders add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.reservations add column if not exists customer_id uuid references public.customers(id) on delete set null;
create index if not exists orders_customer_id_idx on public.orders(customer_id);
create index if not exists reservations_customer_id_idx on public.reservations(customer_id);

create or replace function public.normalize_customer_phone(value text)
returns text language sql immutable as $$
  select regexp_replace(coalesce(value,''), '[^0-9+]', '', 'g')
$$;

create or replace function public.normalize_customer_email(value text)
returns text language sql immutable as $$
  select nullif(lower(trim(coalesce(value,''))), '')
$$;

create or replace function public.find_or_create_customer(
  p_name text,
  p_phone text,
  p_email text default null,
  p_address text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_phone text := public.normalize_customer_phone(p_phone);
  v_email text := public.normalize_customer_email(p_email);
begin
  if v_phone = '' then
    raise exception 'Customer phone is required';
  end if;

  select id into v_id
  from public.customers
  where normalized_phone = v_phone
     or (v_email is not null and normalized_email = v_email)
  order by case when normalized_phone = v_phone then 0 else 1 end
  limit 1;

  if v_id is null then
    insert into public.customers(full_name, phone, normalized_phone, email, normalized_email, address)
    values(trim(p_name), trim(p_phone), v_phone, nullif(trim(p_email),''), v_email, nullif(trim(p_address),''))
    returning id into v_id;
  else
    update public.customers
    set full_name = coalesce(nullif(trim(p_name),''), full_name),
        phone = coalesce(nullif(trim(p_phone),''), phone),
        email = coalesce(nullif(trim(p_email),''), email),
        normalized_email = coalesce(v_email, normalized_email),
        address = coalesce(nullif(trim(p_address),''), address),
        updated_at = now()
    where id = v_id;
  end if;

  return v_id;
end;
$$;

create or replace function public.attach_order_customer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.customer_id := public.find_or_create_customer(
    new.customer_name,
    new.customer_phone,
    new.customer_email,
    new.delivery_address
  );
  return new;
end;
$$;

drop trigger if exists orders_attach_customer on public.orders;
create trigger orders_attach_customer
before insert or update of customer_name, customer_phone, customer_email, delivery_address
on public.orders
for each row execute function public.attach_order_customer();

create or replace function public.attach_reservation_customer()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.customer_id := public.find_or_create_customer(
    new.customer_name,
    new.customer_phone,
    new.customer_email,
    null
  );
  return new;
end;
$$;

drop trigger if exists reservations_attach_customer on public.reservations;
create trigger reservations_attach_customer
before insert or update of customer_name, customer_phone, customer_email
on public.reservations
for each row execute function public.attach_reservation_customer();

create or replace function public.refresh_customer_summary(p_customer_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_customer_id is null then return; end if;
  update public.customers c
  set order_count = coalesce((select count(*) from public.orders o where o.customer_id = p_customer_id),0),
      reservation_count = coalesce((select count(*) from public.reservations r where r.customer_id = p_customer_id),0),
      total_spent = coalesce((select sum(o.total_amount) from public.orders o where o.customer_id = p_customer_id and o.status = 'completed'),0),
      last_order_at = (select max(o.created_at) from public.orders o where o.customer_id = p_customer_id),
      last_reservation_at = (select max(r.created_at) from public.reservations r where r.customer_id = p_customer_id),
      updated_at = now()
  where c.id = p_customer_id;
end;
$$;

create or replace function public.refresh_customer_from_order()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_customer_summary(old.customer_id);
    return old;
  end if;
  perform public.refresh_customer_summary(new.customer_id);
  if tg_op = 'UPDATE' and old.customer_id is distinct from new.customer_id then
    perform public.refresh_customer_summary(old.customer_id);
  end if;
  return new;
end;
$$;

drop trigger if exists orders_refresh_customer on public.orders;
create trigger orders_refresh_customer
after insert or update or delete on public.orders
for each row execute function public.refresh_customer_from_order();

create or replace function public.refresh_customer_from_reservation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_customer_summary(old.customer_id);
    return old;
  end if;
  perform public.refresh_customer_summary(new.customer_id);
  if tg_op = 'UPDATE' and old.customer_id is distinct from new.customer_id then
    perform public.refresh_customer_summary(old.customer_id);
  end if;
  return new;
end;
$$;

drop trigger if exists reservations_refresh_customer on public.reservations;
create trigger reservations_refresh_customer
after insert or update or delete on public.reservations
for each row execute function public.refresh_customer_from_reservation();

-- Backfill existing records safely.
update public.orders o
set customer_id = public.find_or_create_customer(o.customer_name, o.customer_phone, o.customer_email, o.delivery_address)
where customer_id is null;

update public.reservations r
set customer_id = public.find_or_create_customer(r.customer_name, r.customer_phone, r.customer_email, null)
where customer_id is null;

select public.refresh_customer_summary(id) from public.customers;

create or replace function public.set_customers_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at before update on public.customers
for each row execute function public.set_customers_updated_at();

alter table public.customers enable row level security;

drop policy if exists "Active admins manage customers" on public.customers;
create policy "Active admins manage customers" on public.customers
for all to authenticated
using (public.is_active_admin())
with check (public.is_active_admin());

grant select, insert, update, delete on public.customers to authenticated;
grant execute on function public.find_or_create_customer(text,text,text,text) to authenticated;

commit;
