begin;

create extension if not exists pgcrypto;

create table if not exists public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.gallery_categories(id) on delete restrict,
  title text not null,
  caption text not null default '',
  alt_text text not null default '',
  image_url text not null,
  storage_path text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gallery_categories_active_sort_idx on public.gallery_categories (is_active, sort_order, name);
create index if not exists gallery_images_category_active_sort_idx on public.gallery_images (category_id, is_active, sort_order, created_at desc);
create index if not exists gallery_images_featured_idx on public.gallery_images (is_featured) where is_featured = true;

create or replace function public.set_gallery_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists gallery_categories_updated_at on public.gallery_categories;
create trigger gallery_categories_updated_at before update on public.gallery_categories for each row execute function public.set_gallery_updated_at();
drop trigger if exists gallery_images_updated_at on public.gallery_images;
create trigger gallery_images_updated_at before update on public.gallery_images for each row execute function public.set_gallery_updated_at();

alter table public.gallery_categories enable row level security;
alter table public.gallery_images enable row level security;

drop policy if exists "Public reads active gallery categories" on public.gallery_categories;
create policy "Public reads active gallery categories" on public.gallery_categories for select to anon, authenticated
using (is_active = true or exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

drop policy if exists "Admins manage gallery categories" on public.gallery_categories;
create policy "Admins manage gallery categories" on public.gallery_categories for all to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

drop policy if exists "Public reads active gallery images" on public.gallery_images;
create policy "Public reads active gallery images" on public.gallery_images for select to anon, authenticated
using (is_active = true or exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

drop policy if exists "Admins manage gallery images" on public.gallery_images;
create policy "Admins manage gallery images" on public.gallery_images for all to authenticated
using (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active))
with check (exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

grant select on public.gallery_categories, public.gallery_images to anon;
grant select, insert, update, delete on public.gallery_categories, public.gallery_images to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery-images', 'gallery-images', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public reads gallery images" on storage.objects;
create policy "Public reads gallery images" on storage.objects for select to public using (bucket_id = 'gallery-images');
drop policy if exists "Admins upload gallery images" on storage.objects;
create policy "Admins upload gallery images" on storage.objects for insert to authenticated with check (bucket_id = 'gallery-images' and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));
drop policy if exists "Admins update gallery images" on storage.objects;
create policy "Admins update gallery images" on storage.objects for update to authenticated using (bucket_id = 'gallery-images' and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));
drop policy if exists "Admins delete gallery images" on storage.objects;
create policy "Admins delete gallery images" on storage.objects for delete to authenticated using (bucket_id = 'gallery-images' and exists (select 1 from public.admin_users au where au.user_id = auth.uid() and au.is_active));

insert into public.gallery_categories (name, slug, description, sort_order)
values
('Signature Dishes','dishes','Featured dishes and plated menu items.',10),
('Ambiance','ambiance','Restaurant interior, rooftop and dining atmosphere.',20),
('Live Grill','grill','Kitchen, barbecue and live cooking moments.',30),
('Guests','customers','Customer celebrations and dining memories.',40)
on conflict (slug) do nothing;

commit;
