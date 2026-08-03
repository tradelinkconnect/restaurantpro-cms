begin;

create table if not exists public.staff_roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  is_system boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.staff_roles(id) on delete cascade,
  permission text not null,
  created_at timestamptz not null default now(),
  primary key (role_id, permission)
);

create table if not exists public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  display_name text not null default '',
  role_id uuid not null references public.staff_roles(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.staff_roles (name, slug, description) values
  ('Super Admin','super_admin','Full access to every RestaurantPro administration feature.'),
  ('Manager','manager','Operational access to orders, reservations, customers, menu and reports.'),
  ('Cashier','cashier','Access to orders, customers and cashier operations.'),
  ('Kitchen','kitchen','Access to active orders and kitchen workflow.'),
  ('Content Editor','content_editor','Access to website content, menu and gallery.')
on conflict (slug) do update set name=excluded.name, description=excluded.description;

with permissions(role_slug, permission) as (values
 ('super_admin','dashboard.view'),('super_admin','website.manage'),('super_admin','menu.manage'),('super_admin','gallery.manage'),('super_admin','reservations.manage'),('super_admin','orders.manage'),('super_admin','order_settings.manage'),('super_admin','customers.manage'),('super_admin','users.manage'),('super_admin','reports.view'),
 ('manager','dashboard.view'),('manager','menu.manage'),('manager','gallery.manage'),('manager','reservations.manage'),('manager','orders.manage'),('manager','customers.manage'),('manager','reports.view'),
 ('cashier','dashboard.view'),('cashier','orders.manage'),('cashier','customers.manage'),
 ('kitchen','dashboard.view'),('kitchen','orders.manage'),
 ('content_editor','dashboard.view'),('content_editor','website.manage'),('content_editor','menu.manage'),('content_editor','gallery.manage')
)
insert into public.role_permissions(role_id, permission)
select r.id, p.permission from permissions p join public.staff_roles r on r.slug=p.role_slug
on conflict do nothing;

-- Upgrade existing Module 1 administrators to Super Admin.
insert into public.staff_profiles(user_id, email, display_name, role_id, is_active)
select au.user_id, coalesce(u.email,''), coalesce(au.display_name, coalesce(u.email,'Administrator')), r.id, au.is_active
from public.admin_users au
join auth.users u on u.id=au.user_id
join public.staff_roles r on r.slug='super_admin'
on conflict (user_id) do update set
  email=excluded.email,
  display_name=excluded.display_name,
  is_active=excluded.is_active;

create or replace function public.current_staff_active()
returns boolean language sql stable security definer set search_path=public
as $$ select exists(select 1 from public.staff_profiles s where s.user_id=auth.uid() and s.is_active=true); $$;

create or replace function public.has_staff_permission(required_permission text)
returns boolean language sql stable security definer set search_path=public
as $$
  select exists(
    select 1 from public.staff_profiles s
    join public.role_permissions rp on rp.role_id=s.role_id
    where s.user_id=auth.uid() and s.is_active=true and rp.permission=required_permission
  );
$$;

grant execute on function public.current_staff_active() to authenticated;
grant execute on function public.has_staff_permission(text) to authenticated;

create or replace function public.set_staff_updated_at()
returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists staff_roles_updated_at on public.staff_roles;
create trigger staff_roles_updated_at before update on public.staff_roles for each row execute function public.set_staff_updated_at();
drop trigger if exists staff_profiles_updated_at on public.staff_profiles;
create trigger staff_profiles_updated_at before update on public.staff_profiles for each row execute function public.set_staff_updated_at();

alter table public.staff_roles enable row level security;
alter table public.role_permissions enable row level security;
alter table public.staff_profiles enable row level security;

create policy "Staff read roles" on public.staff_roles for select to authenticated using (public.current_staff_active());
create policy "Super admins manage roles" on public.staff_roles for all to authenticated using (public.has_staff_permission('users.manage')) with check (public.has_staff_permission('users.manage'));
create policy "Staff read permissions" on public.role_permissions for select to authenticated using (public.current_staff_active());
create policy "Super admins manage permissions" on public.role_permissions for all to authenticated using (public.has_staff_permission('users.manage')) with check (public.has_staff_permission('users.manage'));
create policy "Staff read own profile or managers read all" on public.staff_profiles for select to authenticated using (user_id=auth.uid() or public.has_staff_permission('users.manage'));
create policy "Super admins insert staff" on public.staff_profiles for insert to authenticated with check (public.has_staff_permission('users.manage'));
create policy "Super admins update staff" on public.staff_profiles for update to authenticated using (public.has_staff_permission('users.manage')) with check (public.has_staff_permission('users.manage'));
create policy "Super admins delete staff" on public.staff_profiles for delete to authenticated using (public.has_staff_permission('users.manage') and user_id<>auth.uid());

grant select on public.staff_roles, public.role_permissions, public.staff_profiles to authenticated;
grant insert, update, delete on public.staff_roles, public.role_permissions, public.staff_profiles to authenticated;

-- Replace legacy all-admin policies with permission-aware policies.
drop policy if exists "Active admins can insert website settings" on public.website_settings;
drop policy if exists "Active admins can update website settings" on public.website_settings;
create policy "Permitted staff insert website settings" on public.website_settings for insert to authenticated with check (public.has_staff_permission('website.manage'));
create policy "Permitted staff update website settings" on public.website_settings for update to authenticated using (public.has_staff_permission('website.manage')) with check (public.has_staff_permission('website.manage'));

drop policy if exists "Admins manage menu categories" on public.menu_categories;
drop policy if exists "Admins manage menu items" on public.menu_items;
create policy "Permitted staff manage menu categories" on public.menu_categories for all to authenticated using (public.has_staff_permission('menu.manage')) with check (public.has_staff_permission('menu.manage'));
create policy "Permitted staff manage menu items" on public.menu_items for all to authenticated using (public.has_staff_permission('menu.manage')) with check (public.has_staff_permission('menu.manage'));

drop policy if exists "Admins manage gallery categories" on public.gallery_categories;
drop policy if exists "Admins manage gallery images" on public.gallery_images;
create policy "Permitted staff manage gallery categories" on public.gallery_categories for all to authenticated using (public.has_staff_permission('gallery.manage')) with check (public.has_staff_permission('gallery.manage'));
create policy "Permitted staff manage gallery images" on public.gallery_images for all to authenticated using (public.has_staff_permission('gallery.manage')) with check (public.has_staff_permission('gallery.manage'));

drop policy if exists "Active admins can read reservations" on public.reservations;
drop policy if exists "Active admins can update reservations" on public.reservations;
drop policy if exists "Active admins can delete reservations" on public.reservations;
create policy "Permitted staff read reservations" on public.reservations for select to authenticated using (public.has_staff_permission('reservations.manage'));
create policy "Permitted staff update reservations" on public.reservations for update to authenticated using (public.has_staff_permission('reservations.manage')) with check (public.has_staff_permission('reservations.manage'));
create policy "Permitted staff delete reservations" on public.reservations for delete to authenticated using (public.has_staff_permission('reservations.manage'));

drop policy if exists "Active admins manage orders" on public.orders;
drop policy if exists "Active admins manage order items" on public.order_items;
create policy "Permitted staff manage orders" on public.orders for all to authenticated using (public.has_staff_permission('orders.manage')) with check (public.has_staff_permission('orders.manage'));
create policy "Permitted staff manage order items" on public.order_items for all to authenticated using (public.has_staff_permission('orders.manage')) with check (public.has_staff_permission('orders.manage'));

drop policy if exists "Active admins manage order settings" on public.order_settings;
create policy "Permitted staff manage order settings" on public.order_settings for all to authenticated using (public.has_staff_permission('order_settings.manage')) with check (public.has_staff_permission('order_settings.manage'));

drop policy if exists "Active admins manage customers" on public.customers;
create policy "Permitted staff manage customers" on public.customers for all to authenticated using (public.has_staff_permission('customers.manage')) with check (public.has_staff_permission('customers.manage'));

-- Storage writes follow content permissions.
drop policy if exists "Admins upload menu images" on storage.objects;
drop policy if exists "Admins update menu images" on storage.objects;
drop policy if exists "Admins delete menu images" on storage.objects;
create policy "Permitted staff upload menu images" on storage.objects for insert to authenticated with check (bucket_id='menu-images' and public.has_staff_permission('menu.manage'));
create policy "Permitted staff update menu images" on storage.objects for update to authenticated using (bucket_id='menu-images' and public.has_staff_permission('menu.manage'));
create policy "Permitted staff delete menu images" on storage.objects for delete to authenticated using (bucket_id='menu-images' and public.has_staff_permission('menu.manage'));

drop policy if exists "Admins upload gallery images" on storage.objects;
drop policy if exists "Admins update gallery images" on storage.objects;
drop policy if exists "Admins delete gallery images" on storage.objects;
create policy "Permitted staff upload gallery images" on storage.objects for insert to authenticated with check (bucket_id='gallery-images' and public.has_staff_permission('gallery.manage'));
create policy "Permitted staff update gallery images" on storage.objects for update to authenticated using (bucket_id='gallery-images' and public.has_staff_permission('gallery.manage'));
create policy "Permitted staff delete gallery images" on storage.objects for delete to authenticated using (bucket_id='gallery-images' and public.has_staff_permission('gallery.manage'));

commit;
