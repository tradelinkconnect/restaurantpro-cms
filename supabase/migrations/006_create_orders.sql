begin;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('ORD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  order_type text not null check (order_type in ('delivery','pickup')),
  delivery_address text,
  delivery_area text,
  payment_method text not null check (payment_method in ('cod','rider_card','easypaisa')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  status text not null default 'pending' check (status in ('pending','confirmed','preparing','ready','out_for_delivery','completed','cancelled')),
  coupon_code text,
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_amount numeric(12,2) not null default 0 check (discount_amount >= 0),
  tax_amount numeric(12,2) not null default 0 check (tax_amount >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  total_amount numeric(12,2) not null check (total_amount >= 0),
  customer_notes text,
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid,
  item_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  total_price numeric(12,2) not null check (total_price >= 0),
  selected_spice text,
  options jsonb not null default '[]'::jsonb,
  special_instructions text,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_phone_idx on public.orders(customer_phone);
create index if not exists order_items_order_id_idx on public.order_items(order_id);

create or replace function public.set_orders_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders
for each row execute function public.set_orders_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create or replace function public.is_active_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admin_users where user_id = auth.uid() and is_active = true)
$$;

drop policy if exists "Active admins manage orders" on public.orders;
create policy "Active admins manage orders" on public.orders for all to authenticated
using (public.is_active_admin()) with check (public.is_active_admin());

drop policy if exists "Active admins manage order items" on public.order_items;
create policy "Active admins manage order items" on public.order_items for all to authenticated
using (public.is_active_admin()) with check (public.is_active_admin());

create or replace function public.create_public_order(payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare new_order public.orders; item jsonb; computed_items numeric := 0;
begin
  if coalesce(jsonb_array_length(payload->'items'),0) = 0 then raise exception 'Order must contain at least one item'; end if;
  for item in select * from jsonb_array_elements(payload->'items') loop
    computed_items := computed_items + ((item->>'total_price')::numeric);
  end loop;
  if abs(computed_items - (payload->>'subtotal')::numeric) > 0.01 then raise exception 'Order subtotal does not match item totals'; end if;
  insert into public.orders(customer_name,customer_phone,customer_email,order_type,delivery_address,delivery_area,payment_method,coupon_code,subtotal,discount_amount,tax_amount,delivery_fee,total_amount,customer_notes)
  values(trim(payload->>'customer_name'),trim(payload->>'customer_phone'),nullif(trim(payload->>'customer_email'),''),payload->>'order_type',nullif(trim(payload->>'delivery_address'),''),nullif(trim(payload->>'delivery_area'),''),payload->>'payment_method',nullif(trim(payload->>'coupon_code'),''),(payload->>'subtotal')::numeric,(payload->>'discount_amount')::numeric,(payload->>'tax_amount')::numeric,(payload->>'delivery_fee')::numeric,(payload->>'total_amount')::numeric,nullif(trim(payload->>'customer_notes'),''))
  returning * into new_order;
  for item in select * from jsonb_array_elements(payload->'items') loop
    insert into public.order_items(order_id,menu_item_id,item_name,quantity,unit_price,total_price,selected_spice,options,special_instructions)
    values(new_order.id,case when coalesce(item->>'menu_item_id','') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then (item->>'menu_item_id')::uuid else null end,item->>'item_name',(item->>'quantity')::integer,(item->>'unit_price')::numeric,(item->>'total_price')::numeric,nullif(item->>'selected_spice',''),coalesce(item->'options','[]'::jsonb),nullif(item->>'special_instructions',''));
  end loop;
  return to_jsonb(new_order) || jsonb_build_object('order_items',(select coalesce(jsonb_agg(to_jsonb(oi)),'[]'::jsonb) from public.order_items oi where oi.order_id=new_order.id));
end; $$;

grant execute on function public.create_public_order(jsonb) to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
grant select, update, delete on public.order_items to authenticated;

commit;
