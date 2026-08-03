begin;

create table if not exists public.website_settings (
  id integer primary key default 1 check (id = 1),
  restaurant_name text not null,
  tagline text not null default '',
  description text not null default '',
  logo_url text,
  hero_image_url text,
  phone text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  address text not null default '',
  google_maps_url text,
  opening_hours text not null default '',
  currency varchar(3) not null default 'PKR',
  timezone text not null default 'Asia/Karachi',
  facebook_url text,
  instagram_url text,
  tiktok_url text,
  youtube_url text,
  seo_title text not null default '',
  seo_description text not null default '',
  footer_text text not null default 'All rights reserved.',
  maintenance_mode boolean not null default false,
  reservations_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_website_settings_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists website_settings_updated_at on public.website_settings;
create trigger website_settings_updated_at before update on public.website_settings
for each row execute function public.set_website_settings_updated_at();

alter table public.website_settings enable row level security;

drop policy if exists "Public can read website settings" on public.website_settings;
create policy "Public can read website settings" on public.website_settings
for select to anon, authenticated using (true);

drop policy if exists "Active admins can insert website settings" on public.website_settings;
create policy "Active admins can insert website settings" on public.website_settings
for insert to authenticated with check (
  exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)
);

drop policy if exists "Active admins can update website settings" on public.website_settings;
create policy "Active admins can update website settings" on public.website_settings
for update to authenticated using (
  exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)
) with check (
  exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active = true)
);

insert into public.website_settings (
  id, restaurant_name, tagline, description, phone, whatsapp, email, address,
  google_maps_url, opening_hours, currency, timezone, facebook_url, instagram_url,
  seo_title, seo_description, footer_text
) values (
  1, 'Kolachi Flame & Spice House', 'Grill & Spice House • Karachi',
  'Karachi’s premier destination for authentic Shinwari Karahis, charcoal-smoked Behari Kababs and rooftop dining.',
  '+92 21 3584 9901', '+92 300 8299100', 'info@kolachiflame.com', 'Clifton, Karachi, Pakistan',
  'https://maps.google.com', 'Mon – Sun: 12:00 PM – 2:00 AM', 'PKR', 'Asia/Karachi',
  'https://facebook.com', 'https://instagram.com', 'Kolachi Flame & Spice House Karachi',
  'Authentic Karachi barbecue, karahi, biryani and rooftop dining.', 'All rights reserved.'
) on conflict (id) do nothing;

commit;
