begin;

create extension if not exists pgcrypto;

alter table public.order_settings
  add column if not exists otp_delivery_required boolean not null default true,
  add column if not exists otp_pickup_required boolean not null default false,
  add column if not exists otp_reservation_required boolean not null default false,
  add column if not exists otp_development_mode boolean not null default true,
  add column if not exists otp_expiry_minutes integer not null default 5 check (otp_expiry_minutes between 1 and 30),
  add column if not exists otp_resend_seconds integer not null default 60 check (otp_resend_seconds between 30 and 600),
  add column if not exists otp_max_attempts integer not null default 5 check (otp_max_attempts between 3 and 10);

alter table public.customers
  add column if not exists phone_verified_at timestamptz;

alter table public.orders
  add column if not exists phone_verified boolean not null default false,
  add column if not exists phone_verification_id uuid;

create table if not exists public.phone_verification_challenges (
  id uuid primary key default gen_random_uuid(),
  normalized_phone text not null,
  code_hash bytea not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  max_attempts integer not null default 5,
  verified_at timestamptz,
  verification_token uuid,
  token_expires_at timestamptz,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'orders_phone_verification_id_fkey'
  ) then
    alter table public.orders
      add constraint orders_phone_verification_id_fkey
      foreign key (phone_verification_id)
      references public.phone_verification_challenges(id)
      on delete set null;
  end if;
end
$$;

create index if not exists phone_verification_phone_created_idx
  on public.phone_verification_challenges(normalized_phone, created_at desc);
create unique index if not exists phone_verification_token_unique
  on public.phone_verification_challenges(verification_token)
  where verification_token is not null;

alter table public.phone_verification_challenges enable row level security;
revoke all on public.phone_verification_challenges from anon, authenticated;

create or replace function public.request_phone_otp(p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cfg public.order_settings;
  v_phone text := public.normalize_customer_phone(p_phone);
  v_code text;
  v_challenge public.phone_verification_challenges;
  v_latest timestamptz;
begin
  select * into cfg from public.order_settings where id = 1;
  if cfg is null then raise exception 'OTP configuration is unavailable'; end if;
  if length(regexp_replace(v_phone, '[^0-9]', '', 'g')) < 10 then
    raise exception 'Enter a valid mobile number including country code';
  end if;

  select created_at into v_latest
  from public.phone_verification_challenges
  where normalized_phone = v_phone
  order by created_at desc
  limit 1;

  if v_latest is not null and v_latest + make_interval(secs => cfg.otp_resend_seconds) > now() then
    raise exception 'Please wait before requesting another verification code';
  end if;

  v_code := lpad((floor(random() * 1000000))::integer::text, 6, '0');

  insert into public.phone_verification_challenges(
    normalized_phone, code_hash, expires_at, max_attempts
  ) values (
    v_phone,
    digest(v_code, 'sha256'),
    now() + make_interval(mins => cfg.otp_expiry_minutes),
    cfg.otp_max_attempts
  ) returning * into v_challenge;

  -- Development mode deliberately returns the PIN for local testing.
  -- In production, disable development mode and send the PIN through a server-side SMS provider.
  return jsonb_build_object(
    'challenge_id', v_challenge.id,
    'expires_at', v_challenge.expires_at,
    'resend_after_seconds', cfg.otp_resend_seconds,
    'development_code', case when cfg.otp_development_mode then v_code else null end
  );
end;
$$;

create or replace function public.verify_phone_otp(
  p_challenge_id uuid,
  p_phone text,
  p_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text := public.normalize_customer_phone(p_phone);
  v_challenge public.phone_verification_challenges;
  v_token uuid := gen_random_uuid();
begin
  select * into v_challenge
  from public.phone_verification_challenges
  where id = p_challenge_id
  for update;

  if v_challenge is null then raise exception 'Verification request was not found'; end if;
  if v_challenge.normalized_phone <> v_phone then raise exception 'The mobile number does not match this verification request'; end if;
  if v_challenge.verified_at is not null then
    return jsonb_build_object(
      'verification_token', v_challenge.verification_token,
      'verified_at', v_challenge.verified_at,
      'token_expires_at', v_challenge.token_expires_at
    );
  end if;
  if v_challenge.expires_at < now() then raise exception 'The verification code has expired'; end if;
  if v_challenge.attempts >= v_challenge.max_attempts then raise exception 'Too many incorrect attempts. Request a new code'; end if;

  update public.phone_verification_challenges
  set attempts = attempts + 1
  where id = p_challenge_id;

  if digest(trim(p_code), 'sha256') <> v_challenge.code_hash then
    raise exception 'The verification code is incorrect';
  end if;

  update public.phone_verification_challenges
  set verified_at = now(),
      verification_token = v_token,
      token_expires_at = now() + interval '30 minutes'
  where id = p_challenge_id;

  return jsonb_build_object(
    'verification_token', v_token,
    'verified_at', now(),
    'token_expires_at', now() + interval '30 minutes'
  );
end;
$$;

-- Replace checkout RPC with OTP enforcement and trusted server-side totals.
create or replace function public.create_public_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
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
  verification_required boolean;
  v_phone text;
  v_token uuid;
  v_challenge public.phone_verification_challenges;
begin
  select * into cfg from public.order_settings where id = 1;
  if cfg is null then raise exception 'Order configuration is unavailable'; end if;
  if not cfg.accepting_orders then raise exception 'Online ordering is temporarily paused'; end if;
  if coalesce(jsonb_array_length(payload->'items'), 0) = 0 then raise exception 'Order must contain at least one item'; end if;

  requested_type := payload->>'order_type';
  requested_payment := payload->>'payment_method';
  v_phone := public.normalize_customer_phone(payload->>'customer_phone');

  if requested_type = 'delivery' and not cfg.delivery_enabled then raise exception 'Delivery is currently unavailable'; end if;
  if requested_type = 'pickup' and not cfg.pickup_enabled then raise exception 'Pickup is currently unavailable'; end if;
  if requested_payment = 'cod' and not cfg.cash_enabled then raise exception 'Cash payment is currently unavailable'; end if;
  if requested_payment = 'rider_card' and not cfg.rider_card_enabled then raise exception 'Card with rider is currently unavailable'; end if;
  if requested_payment = 'easypaisa' and not cfg.easypaisa_enabled then raise exception 'Easypaisa is currently unavailable'; end if;

  verification_required :=
    (requested_type = 'delivery' and cfg.otp_delivery_required)
    or (requested_type = 'pickup' and cfg.otp_pickup_required);

  if verification_required then
    begin
      v_token := nullif(payload->>'phone_verification_token', '')::uuid;
    exception when others then
      raise exception 'A valid mobile verification token is required';
    end;

    select * into v_challenge
    from public.phone_verification_challenges
    where verification_token = v_token
      and normalized_phone = v_phone
      and verified_at is not null
      and token_expires_at > now()
      and consumed_at is null
    for update;

    if v_challenge is null then
      raise exception 'Please verify your mobile number before placing this order';
    end if;
  end if;

  for item in select * from jsonb_array_elements(payload->'items') loop
    computed_items := computed_items + ((item->>'total_price')::numeric);
  end loop;
  supplied_subtotal := (payload->>'subtotal')::numeric;
  supplied_discount := case upper(coalesce(payload->>'coupon_code',''))
    when 'KARACHI10' then supplied_subtotal * 0.10
    when 'KOLACHI10' then supplied_subtotal * 0.10
    when 'WELCOME15' then supplied_subtotal * 0.15
    else 0
  end;
  if abs(computed_items - supplied_subtotal) > 0.01 then raise exception 'Order subtotal does not match item totals'; end if;
  if supplied_subtotal < cfg.minimum_order then raise exception 'Minimum order amount has not been reached'; end if;

  expected_tax := round((supplied_subtotal - supplied_discount) * cfg.tax_percent / 100, 0);
  expected_delivery := case when requested_type = 'delivery' then cfg.delivery_fee else 0 end;
  expected_total := greatest(0, supplied_subtotal - supplied_discount + expected_tax + expected_delivery);

  insert into public.orders(
    customer_name, customer_phone, customer_email, order_type,
    delivery_address, delivery_area, payment_method, coupon_code,
    subtotal, discount_amount, tax_amount, delivery_fee, total_amount,
    customer_notes, phone_verified, phone_verification_id
  ) values (
    trim(payload->>'customer_name'), trim(payload->>'customer_phone'), nullif(trim(payload->>'customer_email'),''), requested_type,
    nullif(trim(payload->>'delivery_address'),''), nullif(trim(payload->>'delivery_area'),''), requested_payment, nullif(trim(payload->>'coupon_code'),''),
    supplied_subtotal, supplied_discount, expected_tax, expected_delivery, expected_total,
    nullif(trim(payload->>'customer_notes'),''), verification_required, case when verification_required then v_challenge.id else null end
  ) returning * into new_order;

  for item in select * from jsonb_array_elements(payload->'items') loop
    insert into public.order_items(
      order_id, menu_item_id, item_name, quantity, unit_price,
      total_price, selected_spice, options, special_instructions
    ) values (
      new_order.id,
      case when coalesce(item->>'menu_item_id','') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
        then (item->>'menu_item_id')::uuid else null end,
      item->>'item_name', (item->>'quantity')::integer,
      (item->>'unit_price')::numeric, (item->>'total_price')::numeric,
      nullif(item->>'selected_spice',''), coalesce(item->'options','[]'::jsonb),
      nullif(item->>'special_instructions','')
    );
  end loop;

  if verification_required then
    update public.phone_verification_challenges
    set consumed_at = now()
    where id = v_challenge.id;

    update public.customers
    set phone_verified_at = coalesce(phone_verified_at, now()), updated_at = now()
    where id = new_order.customer_id;
  end if;

  return to_jsonb(new_order) || jsonb_build_object(
    'order_items', (
      select coalesce(jsonb_agg(to_jsonb(oi)), '[]'::jsonb)
      from public.order_items oi
      where oi.order_id = new_order.id
    )
  );
end;
$$;

grant execute on function public.request_phone_otp(text) to anon, authenticated;
grant execute on function public.verify_phone_otp(uuid,text,text) to anon, authenticated;
grant execute on function public.create_public_order(jsonb) to anon, authenticated;

commit;
