# RestaurantPro CMS — Module 1 Setup

## 1. Run the Supabase migration
Open Supabase Dashboard → SQL Editor and run:

`supabase/migrations/001_create_admin_users.sql`

## 2. Authorize the existing admin user
Copy the user's UUID from Supabase Dashboard → Authentication → Users, then run:

```sql
insert into public.admin_users (user_id, display_name, is_active)
values ('PASTE-AUTH-USER-UUID', 'RestaurantPro Administrator', true)
on conflict (user_id) do update
set display_name = excluded.display_name,
    is_active = excluded.is_active,
    updated_at = now();
```

## 3. Environment variables
Copy `.env.example` to `.env` and enter the real Supabase project URL and anon key.
Never commit `.env` or expose the Supabase service-role key in Vite.

## 4. Test Module 1

1. `npm install`
2. `npm run lint`
3. `npm run dev`
4. Open `/admin/dashboard` while logged out; it must redirect to `/admin/login`.
5. Test invalid credentials.
6. Test an Auth user not listed in `admin_users`; access must be refused.
7. Test the authorized administrator; it must open `/admin/dashboard`.
8. Refresh the dashboard; the session must persist.
9. Click Logout; the dashboard must become inaccessible.
10. Run `npm run build` on the project machine.

## 5. Git commit

```bash
git checkout development
git status
git add src supabase .env.example MODULE-1-SETUP.md
git commit -m "feat(auth): add secure admin authentication and dashboard"
git push origin development
```
