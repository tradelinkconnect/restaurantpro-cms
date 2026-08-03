# RestaurantPro Visual Page Builder — Phase 1 Setup

## 1. Apply the migration
Run `supabase/migrations/014_visual_page_builder_phase1.sql` in the Supabase SQL Editor after migrations 001–013.

The migration is incremental. It creates CMS tables, indexes, RLS policies, permissions, and a protected Home system page. It does not delete or rewrite existing restaurant data.

## 2. Verify permissions
Sign out and sign back in after applying the migration so the refreshed staff profile includes:

- `pages.view`
- `pages.manage`
- `navigation.manage`
- `layout.manage`

Super Admin and Content Editor receive the CMS permissions in this migration.

## 3. Configure the CMS
Open the admin panel:

- **Page Builder:** `/admin/cms/pages`
- **Navigation:** `/admin/cms/navigation`
- **Header & Footer:** `/admin/cms/layout`

The existing public homepage remains active until at least one visible CMS section is added to the Home page. This prevents a blank website immediately after migration.

## 4. Publishing workflow
1. Create or select a page.
2. Configure title, slug, SEO fields, template, and status.
3. Add and reorder sections.
4. Save each section.
5. Preview while authenticated.
6. Set the page to Published and save.
7. Add it to Navigation when required.

## 5. Security
Custom HTML is sanitized in the public renderer. Script, iframe, object, embed, style, link, meta, inline event attributes, and JavaScript/data HTML URLs are removed. Supabase RLS remains the primary authorization boundary.

## 6. Deployment
Use the existing deployment process. No architecture, hosting, server entry point, authentication provider, or framework has been changed.
