begin;

alter table public.website_settings
  add column if not exists menu_badge text not null default 'Our menu',
  add column if not exists menu_title text not null default 'Explore our menu',
  add column if not exists menu_subtitle text not null default 'Browse current dishes, prices and availability.',
  add column if not exists menu_search_placeholder text not null default 'Search menu items...',
  add column if not exists locations_badge text not null default 'Locations & delivery',
  add column if not exists locations_title text not null default 'Visit us or check delivery coverage',
  add column if not exists locations_subtitle text not null default 'Find a branch, contact us or check whether delivery is available in your area.',
  add column if not exists delivery_checker_title text not null default 'Check your delivery area',
  add column if not exists delivery_checker_description text not null default 'Enter your neighborhood or area name.',
  add column if not exists reviews_badge text not null default 'Customer reviews',
  add column if not exists reviews_title text not null default 'What our customers say',
  add column if not exists reviews_subtitle text not null default 'Read approved customer feedback or share your experience.',
  add column if not exists reviews_enabled boolean not null default true;

create table if not exists public.restaurant_branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area text not null default '',
  address text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  opening_hours text not null default '',
  map_embed_url text,
  google_maps_url text,
  image_url text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references public.restaurant_branches(id) on delete set null,
  area_name text not null,
  estimated_minutes integer not null default 30 check (estimated_minutes >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  minimum_order numeric(12,2) not null default 0 check (minimum_order >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  dish_recommended text,
  branch_id uuid references public.restaurant_branches(id) on delete set null,
  is_approved boolean not null default false,
  is_featured boolean not null default false,
  likes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_content_updated_at()
returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end $$;

drop trigger if exists restaurant_branches_updated_at on public.restaurant_branches;
create trigger restaurant_branches_updated_at before update on public.restaurant_branches for each row execute function public.set_content_updated_at();
drop trigger if exists delivery_zones_updated_at on public.delivery_zones;
create trigger delivery_zones_updated_at before update on public.delivery_zones for each row execute function public.set_content_updated_at();
drop trigger if exists customer_reviews_updated_at on public.customer_reviews;
create trigger customer_reviews_updated_at before update on public.customer_reviews for each row execute function public.set_content_updated_at();

alter table public.restaurant_branches enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.customer_reviews enable row level security;

-- Idempotent policies.
drop policy if exists "Public read active branches" on public.restaurant_branches;
create policy "Public read active branches" on public.restaurant_branches for select to anon, authenticated using (is_active=true or public.has_staff_permission('website.manage'));
drop policy if exists "Staff manage branches" on public.restaurant_branches;
create policy "Staff manage branches" on public.restaurant_branches for all to authenticated using (public.has_staff_permission('website.manage')) with check (public.has_staff_permission('website.manage'));

drop policy if exists "Public read active delivery zones" on public.delivery_zones;
create policy "Public read active delivery zones" on public.delivery_zones for select to anon, authenticated using (is_active=true or public.has_staff_permission('website.manage'));
drop policy if exists "Staff manage delivery zones" on public.delivery_zones;
create policy "Staff manage delivery zones" on public.delivery_zones for all to authenticated using (public.has_staff_permission('website.manage')) with check (public.has_staff_permission('website.manage'));

drop policy if exists "Public read approved reviews" on public.customer_reviews;
create policy "Public read approved reviews" on public.customer_reviews for select to anon, authenticated using (is_approved=true or public.has_staff_permission('website.manage'));
drop policy if exists "Public submit reviews" on public.customer_reviews;
create policy "Public submit reviews" on public.customer_reviews for insert to anon, authenticated with check (is_approved=false and is_featured=false);
drop policy if exists "Staff manage reviews" on public.customer_reviews;
create policy "Staff manage reviews" on public.customer_reviews for all to authenticated using (public.has_staff_permission('website.manage')) with check (public.has_staff_permission('website.manage'));

grant select on public.restaurant_branches, public.delivery_zones, public.customer_reviews to anon, authenticated;
grant insert on public.customer_reviews to anon, authenticated;
grant insert, update, delete on public.restaurant_branches, public.delivery_zones, public.customer_reviews to authenticated;

-- Create one editable branch from current settings only when no branch exists.
insert into public.restaurant_branches (name,address,phone,whatsapp,opening_hours,google_maps_url,sort_order)
select ws.restaurant_name, ws.address, ws.phone, ws.whatsapp, ws.opening_hours, ws.google_maps_url, 0
from public.website_settings ws
where ws.id=1 and not exists (select 1 from public.restaurant_branches);

commit;
