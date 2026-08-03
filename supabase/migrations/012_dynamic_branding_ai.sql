begin;

alter table public.website_settings
  add column if not exists favicon_url text,
  add column if not exists accent_color text not null default '#f59e0b',
  add column if not exists background_color text not null default '#09090b',
  add column if not exists text_color text not null default '#ffffff',
  add column if not exists heading_font text not null default 'Georgia, serif',
  add column if not exists body_font text not null default 'Inter, system-ui, sans-serif',
  add column if not exists button_radius integer not null default 12,
  add column if not exists ai_enabled boolean not null default true,
  add column if not exists ai_assistant_name text not null default 'Restaurant Assistant',
  add column if not exists ai_welcome_message text not null default 'Welcome! Tell me how many guests you have or ask for menu recommendations.',
  add column if not exists ai_tone text not null default 'Warm, concise and helpful',
  add column if not exists ai_use_live_menu boolean not null default true,
  add column if not exists ai_max_recommendations integer not null default 4,
  add column if not exists ai_fallback_message text not null default 'I’m sorry, I could not prepare a recommendation right now. Please explore our current menu.';

-- Older deployments may already have these branding columns.
alter table public.website_settings
  add column if not exists primary_color text not null default '#d97706',
  add column if not exists secondary_color text not null default '#18181b';

alter table public.website_settings
  drop constraint if exists website_settings_button_radius_check,
  drop constraint if exists website_settings_ai_max_recommendations_check;

alter table public.website_settings
  add constraint website_settings_button_radius_check check (button_radius between 0 and 40),
  add constraint website_settings_ai_max_recommendations_check check (ai_max_recommendations between 1 and 8);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'website-branding',
  'website-branding',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp','image/svg+xml','image/x-icon']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read website branding" on storage.objects;
create policy "Public read website branding"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'website-branding');

drop policy if exists "Permitted staff upload website branding" on storage.objects;
create policy "Permitted staff upload website branding"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'website-branding'
  and public.has_staff_permission('website.manage')
);

drop policy if exists "Permitted staff update website branding" on storage.objects;
create policy "Permitted staff update website branding"
on storage.objects for update
to authenticated
using (
  bucket_id = 'website-branding'
  and public.has_staff_permission('website.manage')
)
with check (
  bucket_id = 'website-branding'
  and public.has_staff_permission('website.manage')
);

drop policy if exists "Permitted staff delete website branding" on storage.objects;
create policy "Permitted staff delete website branding"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'website-branding'
  and public.has_staff_permission('website.manage')
);

commit;
