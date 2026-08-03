# RestaurantPro CMS — Module 2 Setup

## 1. Apply the database migration

In Supabase Dashboard, open **SQL Editor → New query**. Copy and run:

`supabase/migrations/002_create_website_settings.sql`

The migration creates the single-row `website_settings` table, public read access, active-admin write access, timestamps, and initial settings.

## 2. Start and test

```powershell
npm install
npm run dev
```

Open:

- Public website: `http://localhost:3000/`
- Admin settings: `http://localhost:3000/admin/website-settings`

Log in with the authorized Supabase admin account.

## 3. Functional tests

1. Change the restaurant name and save.
2. Confirm the success notification appears.
3. Refresh the settings page and confirm the saved value remains.
4. Open the public website and confirm the navbar, hero and footer use the new name.
5. Change phone, opening hours, description and social URLs; confirm the public site updates.
6. Disable reservations; confirm the public booking section disappears.
7. Enable maintenance mode; confirm the public site shows the maintenance notice.
8. Disable maintenance mode before continuing.
9. Log out and confirm an unauthenticated user cannot open `/admin/website-settings`.
10. Run `npm run lint` and `npm run build`.

## 4. Git commit

Run from branch `feature/website-settings`:

```powershell
git status
git add src supabase MODULE-2-SETUP.md
git commit -m "feat(settings): add dynamic website settings module"
git push -u origin feature/website-settings
```

Do not commit `.env`, `node_modules`, or `dist`.
