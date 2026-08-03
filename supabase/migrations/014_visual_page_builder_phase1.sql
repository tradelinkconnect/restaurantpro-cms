begin;

insert into public.role_permissions(role_id, permission)
select r.id, p.permission
from public.staff_roles r
cross join (values ('pages.view'),('pages.manage'),('navigation.manage'),('layout.manage')) p(permission)
where r.slug='super_admin'
on conflict do nothing;

insert into public.role_permissions(role_id, permission)
select r.id, p.permission
from public.staff_roles r
cross join (values ('pages.view'),('pages.manage'),('navigation.manage'),('layout.manage')) p(permission)
where r.slug='content_editor'
on conflict do nothing;

create table if not exists public.cms_pages (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  seo_title text not null default '',
  seo_description text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  is_homepage boolean not null default false,
  is_system boolean not null default false,
  template text not null default 'default' check (template in ('default','blank','landing')),
  sort_order integer not null default 0,
  published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists cms_pages_single_homepage on public.cms_pages(is_homepage) where is_homepage=true;
create index if not exists cms_pages_status_sort_idx on public.cms_pages(status, sort_order);

create table if not exists public.cms_page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.cms_pages(id) on delete cascade,
  section_type text not null check (section_type in ('hero','rich_text','heading','image','image_text','menu','featured_menu','gallery','reservations','branches','delivery_zones','reviews','contact','cta','statistics','spacer','divider','custom_html')),
  name text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  visibility jsonb not null default '{"desktop":true,"tablet":true,"mobile":true}'::jsonb,
  content jsonb not null default '{}'::jsonb,
  layout jsonb not null default '{"width":"contained","maxWidth":"1200px","columns":1,"gap":"24px","paddingTop":"64px","paddingBottom":"64px"}'::jsonb,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cms_section_visibility_object check (jsonb_typeof(visibility)='object'),
  constraint cms_section_content_object check (jsonb_typeof(content)='object'),
  constraint cms_section_layout_object check (jsonb_typeof(layout)='object')
);
create index if not exists cms_page_sections_page_sort_idx on public.cms_page_sections(page_id, sort_order);

create table if not exists public.cms_navigation_items (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.cms_navigation_items(id) on delete cascade,
  label text not null check (char_length(trim(label)) between 1 and 80),
  link_type text not null default 'page' check (link_type in ('page','external','anchor')),
  page_id uuid references public.cms_pages(id) on delete set null,
  url text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  show_desktop boolean not null default true,
  show_mobile boolean not null default true,
  is_button boolean not null default false,
  open_new_tab boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists cms_navigation_sort_idx on public.cms_navigation_items(parent_id, sort_order);

create table if not exists public.cms_global_layout (
  id smallint primary key default 1 check (id=1),
  header jsonb not null default '{"layout":"standard","height":"72px","sticky":true,"announcementEnabled":false,"announcementText":"","ctaLabel":"","ctaUrl":""}'::jsonb,
  footer jsonb not null default '{"text":"","copyrightText":"","columns":[],"socialLinks":[],"contact":{}}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint cms_header_object check (jsonb_typeof(header)='object'),
  constraint cms_footer_object check (jsonb_typeof(footer)='object')
);
insert into public.cms_global_layout(id) values (1) on conflict do nothing;

create table if not exists public.cms_reusable_blocks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  section_type text not null,
  content jsonb not null default '{}'::jsonb,
  layout jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cms_block_content_object check (jsonb_typeof(content)='object'),
  constraint cms_block_layout_object check (jsonb_typeof(layout)='object')
);

create or replace function public.cms_touch_updated_at() returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end $$;
create or replace function public.cms_prepare_page() returns trigger language plpgsql set search_path=public as $$
begin
  new.slug=lower(regexp_replace(trim(new.slug),'[^a-z0-9]+','-','g'));
  new.slug=trim(both '-' from new.slug);
  if new.status='published' and (old.status is distinct from 'published') then new.published_at=now(); end if;
  if new.status='draft' then new.published_at=null; end if;
  return new;
end $$;


drop trigger if exists cms_pages_prepare on public.cms_pages;
create trigger cms_pages_prepare before insert or update on public.cms_pages for each row execute function public.cms_prepare_page();
drop trigger if exists cms_pages_touch on public.cms_pages;
create trigger cms_pages_touch before update on public.cms_pages for each row execute function public.cms_touch_updated_at();
drop trigger if exists cms_sections_touch on public.cms_page_sections;
create trigger cms_sections_touch before update on public.cms_page_sections for each row execute function public.cms_touch_updated_at();
drop trigger if exists cms_navigation_touch on public.cms_navigation_items;
create trigger cms_navigation_touch before update on public.cms_navigation_items for each row execute function public.cms_touch_updated_at();
drop trigger if exists cms_layout_touch on public.cms_global_layout;
create trigger cms_layout_touch before update on public.cms_global_layout for each row execute function public.cms_touch_updated_at();
drop trigger if exists cms_blocks_touch on public.cms_reusable_blocks;
create trigger cms_blocks_touch before update on public.cms_reusable_blocks for each row execute function public.cms_touch_updated_at();

alter table public.cms_pages enable row level security;
alter table public.cms_page_sections enable row level security;
alter table public.cms_navigation_items enable row level security;
alter table public.cms_global_layout enable row level security;
alter table public.cms_reusable_blocks enable row level security;

create policy "Public read published pages" on public.cms_pages for select to anon, authenticated using (status='published' or public.has_staff_permission('pages.view'));
create policy "Staff manage pages" on public.cms_pages for all to authenticated using (public.has_staff_permission('pages.manage')) with check (public.has_staff_permission('pages.manage'));
create policy "Public read published sections" on public.cms_page_sections for select to anon, authenticated using (exists(select 1 from public.cms_pages p where p.id=page_id and p.status='published') or public.has_staff_permission('pages.view'));
create policy "Staff manage sections" on public.cms_page_sections for all to authenticated using (public.has_staff_permission('pages.manage')) with check (public.has_staff_permission('pages.manage'));
create policy "Public read visible navigation" on public.cms_navigation_items for select to anon, authenticated using (is_visible=true or public.has_staff_permission('navigation.manage'));
create policy "Staff manage navigation" on public.cms_navigation_items for all to authenticated using (public.has_staff_permission('navigation.manage')) with check (public.has_staff_permission('navigation.manage'));
create policy "Public read global layout" on public.cms_global_layout for select to anon, authenticated using (true);
create policy "Staff manage global layout" on public.cms_global_layout for all to authenticated using (public.has_staff_permission('layout.manage')) with check (public.has_staff_permission('layout.manage'));
create policy "Staff read reusable blocks" on public.cms_reusable_blocks for select to authenticated using (public.has_staff_permission('pages.view'));
create policy "Staff manage reusable blocks" on public.cms_reusable_blocks for all to authenticated using (public.has_staff_permission('pages.manage')) with check (public.has_staff_permission('pages.manage'));

grant select on public.cms_pages, public.cms_page_sections, public.cms_navigation_items, public.cms_global_layout to anon, authenticated;
grant insert, update, delete on public.cms_pages, public.cms_page_sections, public.cms_navigation_items, public.cms_global_layout, public.cms_reusable_blocks to authenticated;
grant select on public.cms_reusable_blocks to authenticated;

insert into public.cms_pages(title,slug,seo_title,seo_description,status,is_homepage,is_system,template,sort_order)
values ('Home','home','','','published',true,true,'default',0)
on conflict (slug) do nothing;

commit;
