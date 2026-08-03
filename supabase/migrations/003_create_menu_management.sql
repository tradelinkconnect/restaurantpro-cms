begin;

create extension if not exists pgcrypto;

create table if not exists public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text not null default '🍽️',
  description text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete restrict,
  name text not null,
  urdu_name text,
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  discount_price numeric(12,2) check (discount_price is null or (discount_price >= 0 and discount_price < price)),
  image_url text,
  spice_level smallint not null default 0 check (spice_level between 0 and 3),
  is_halal boolean not null default true,
  is_featured boolean not null default false,
  is_vegetarian boolean not null default false,
  is_gluten_free boolean not null default false,
  is_available boolean not null default true,
  portion_size text not null default '',
  preparation_time_minutes integer not null default 20 check (preparation_time_minutes between 0 and 1440),
  tags text[] not null default '{}',
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_categories_active_sort_idx on public.menu_categories (is_active, sort_order, name);
create index if not exists menu_items_category_available_sort_idx on public.menu_items (category_id, is_available, sort_order, name);
create index if not exists menu_items_featured_idx on public.menu_items (is_featured) where is_featured = true;

create or replace function public.set_menu_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists menu_categories_updated_at on public.menu_categories;
create trigger menu_categories_updated_at before update on public.menu_categories for each row execute function public.set_menu_updated_at();
drop trigger if exists menu_items_updated_at on public.menu_items;
create trigger menu_items_updated_at before update on public.menu_items for each row execute function public.set_menu_updated_at();

alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;

drop policy if exists "Public reads active menu categories" on public.menu_categories;
create policy "Public reads active menu categories" on public.menu_categories for select to anon, authenticated using (is_active = true or exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

drop policy if exists "Admins manage menu categories" on public.menu_categories;
create policy "Admins manage menu categories" on public.menu_categories for all to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active)) with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

drop policy if exists "Public reads available menu items" on public.menu_items;
create policy "Public reads available menu items" on public.menu_items for select to anon, authenticated using (is_available = true or exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

drop policy if exists "Admins manage menu items" on public.menu_items;
create policy "Admins manage menu items" on public.menu_items for all to authenticated using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active)) with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

grant select on public.menu_categories, public.menu_items to anon;
grant select, insert, update, delete on public.menu_categories, public.menu_items to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads menu images" on storage.objects;
create policy "Public reads menu images" on storage.objects for select to public using (bucket_id = 'menu-images');
drop policy if exists "Admins upload menu images" on storage.objects;
create policy "Admins upload menu images" on storage.objects for insert to authenticated with check (bucket_id = 'menu-images' and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));
drop policy if exists "Admins update menu images" on storage.objects;
create policy "Admins update menu images" on storage.objects for update to authenticated using (bucket_id = 'menu-images' and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));
drop policy if exists "Admins delete menu images" on storage.objects;
create policy "Admins delete menu images" on storage.objects for delete to authenticated using (bucket_id = 'menu-images' and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

insert into public.menu_categories (name, slug, icon, sort_order)
values
('Karahi & Handi','karahi-handi','🍲',10),
('Charcoal BBQ','charcoal-bbq','🍢',20),
('Biryani & Rice','biryani-rice','🍚',30),
('Street & Chaat','street-chaat','🥙',40),
('Fusion & Pizza','fusion-continental','🍕',50),
('Desserts & Mithai','desserts-mithai','🍰',60),
('Karak Chai & Drinks','drinks-chai','☕',70)
on conflict (slug) do nothing;

commit;
