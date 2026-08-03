# Module 12 — Dynamic Branding, Theme and AI Context

## Database
Run `supabase/migrations/012_dynamic_branding_ai.sql` in a new Supabase SQL Editor query.

## What changed
- Logo, favicon and hero uploads through the `website-branding` Storage bucket.
- Theme colours, fonts and button radius stored in `website_settings`.
- AI assistant name, welcome message, tone, fallback and menu restrictions stored in `website_settings`.
- Public theme and favicon applied at runtime.
- AI requests use the current restaurant identity and current menu supplied by the CMS.
- Server-side AI rules prevent invented restaurant names, menu items and prices.
- Generic production defaults replace old restaurant-specific defaults.

## Test checklist
1. Open `/admin/website-settings`.
2. Upload a logo, favicon and hero image, then save.
3. Change restaurant name, tagline, colours and assistant name.
4. Refresh `/` and verify branding, favicon and identity persist.
5. Open the AI assistant and ask for recommendations.
6. Confirm it uses the current restaurant name and only recommends menu items currently shown in Menu Management.
7. Disable AI and confirm the public AI controls disappear.
8. Run `npm run lint` and `npm run build`.

## Git
```powershell
git status
git add src server.ts supabase MODULE-12-SETUP.md
git commit -m "feat(branding): add dynamic theme and live AI context"
git push origin feature/dynamic-branding-ai
```
