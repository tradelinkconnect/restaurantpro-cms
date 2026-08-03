begin;

create table if not exists public.order_settings (
  id integer primary key default 1 check (id = 1),
  accepting_orders boolean not null default true,
  delivery_enabled boolean not null default true,
  pickup_enabled boolean not null default true,
  cash_enabled boolean not null default true,
  rider_card_enabled boolean not null default true,
  easypaisa_enabled boolean not null default true,
  tax_percent numeric(5,2) not null default 13 check (tax_percent between 0 and 100),
  delivery_fee numeric(12,2) not null default 180 check (delivery_fee >= 0),
  minimum_order numeric(12,2) not null default 0 check (minimum_order >= 0),
  estimated_delivery_minutes integer not null default 45 check (estimated_delivery_minutes > 0),
  estimated_pickup_minutes integer not null default 20 check (estimated_pickup_minutes > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.order_settings (id) values (1) on conflict (id) do nothing;

create or replace function public.set_order_settings_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists order_settings_updated_at on public.order_settings;
create trigger order_settings_updated_at before update on public.order_settings
for each row execute function public.set_order_settings_updated_at();

alter table public.order_settings enable row level security;
drop policy if exists "Public reads order settings" on public.order_settings;
create policy "Public reads order settings" on public.order_settings for select to anon, authenticated using (true);
drop policy if exists "Active admins manage order settings" on public.order_settings;
create policy "Active admins manage order settings" on public.order_settings for all to authenticated
using (public.is_active_admin()) with check (public.is_active_admin());

grant select on public.order_settings to anon, authenticated;
grant insert, update on public.order_settings to authenticated;

-- Replace the public order RPC so checkout rules are enforced in the database.
create or replace function public.create_public_order(payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  new_order public.orders;
  item jsonb;
  cfg public.order_settings;
  computed_items numeric := 0;
  supplied_subtotal numeric;
  supplied_discount numeric;
  expected_tax numeric;
  expected_delivery numeric;
  expected_total numeric;
  requested_type text;
  requested_payment text;
begin
  select * into cfg from public.order_settings where id = 1;
  if cfg is null then raise exception 'Order configuration is unavailable'; end if;
  if not cfg.accepting_orders then raise exception 'Online ordering is temporarily paused'; end if;
  if coalesce(jsonb_array_length(payload->'items'),0) = 0 then raise exception 'Order must contain at least one item'; end if;

  requested_type := payload->>'order_type';
  requested_payment := payload->>'payment_method';
  if requested_type = 'delivery' and not cfg.delivery_enabled then raise exception 'Delivery is currently unavailable'; end if;
  if requested_type = 'pickup' and not cfg.pickup_enabled then raise exception 'Pickup is currently unavailable'; end if;
  if requested_payment = 'cod' and not cfg.cash_enabled then raise exception 'Cash payment is currently unavailable'; end if;
  if requested_payment = 'rider_card' and not cfg.rider_card_enabled then raise exception 'Card with rider is currently unavailable'; end if;
  if requested_payment = 'easypaisa' and not cfg.easypaisa_enabled then raise exception 'Easypaisa is currently unavailable'; end if;

  for item in select * from jsonb_array_elements(payload->'items') loop
    computed_items := computed_items + ((item->>'total_price')::numeric);
  end loop;
  supplied_subtotal := (payload->>'subtotal')::numeric;
  supplied_discount := case upper(coalesce(payload->>'coupon_code','')) when 'KARACHI10' then supplied_subtotal * 0.10 when 'KOLACHI10' then supplied_subtotal * 0.10 when 'WELCOME15' then supplied_subtotal * 0.15 else 0 end;
  if abs(computed_items - supplied_subtotal) > 0.01 then raise exception 'Order subtotal does not match item totals'; end if;
  if supplied_subtotal < cfg.minimum_order then raise exception 'Minimum order amount has not been reached'; end if;

  expected_tax := round((supplied_subtotal - supplied_discount) * cfg.tax_percent / 100, 0);
  expected_delivery := case when requested_type = 'delivery' then cfg.delivery_fee else 0 end;
  expected_total := greatest(0, supplied_subtotal - supplied_discount + expected_tax + expected_delivery);

  insert into public.orders(customer_name,customer_phone,customer_email,order_type,delivery_address,delivery_area,payment_method,coupon_code,subtotal,discount_amount,tax_amount,delivery_fee,total_amount,customer_notes)
  values(trim(payload->>'customer_name'),trim(payload->>'customer_phone'),nullif(trim(payload->>'customer_email'),''),requested_type,nullif(trim(payload->>'delivery_address'),''),nullif(trim(payload->>'delivery_area'),''),requested_payment,nullif(trim(payload->>'coupon_code'),''),supplied_subtotal,supplied_discount,expected_tax,expected_delivery,expected_total,nullif(trim(payload->>'customer_notes'),''))
  returning * into new_order;

  for item in select * from jsonb_array_elements(payload->'items') loop
    insert into public.order_items(order_id,menu_item_id,item_name,quantity,unit_price,total_price,selected_spice,options,special_instructions)
    values(new_order.id,case when coalesce(item->>'menu_item_id','') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then (item->>'menu_item_id')::uuid else null end,item->>'item_name',(item->>'quantity')::integer,(item->>'unit_price')::numeric,(item->>'total_price')::numeric,nullif(item->>'selected_spice',''),coalesce(item->'options','[]'::jsonb),nullif(item->>'special_instructions',''));
  end loop;

  return to_jsonb(new_order) || jsonb_build_object('order_items',(select coalesce(jsonb_agg(to_jsonb(oi)),'[]'::jsonb) from public.order_items oi where oi.order_id=new_order.id));
end; $$;

grant execute on function public.create_public_order(jsonb) to anon, authenticated;

commit;
