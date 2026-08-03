# Module 10 — Users, Roles and Permissions (Phase 1)

## 1. Database migration
Run `supabase/migrations/010_users_roles_permissions.sql` once in a new Supabase SQL Editor query.

The migration creates five system roles, migrates existing `admin_users` to **Super Admin**, and adds database permission helper functions. Your existing administrator should remain able to log in.

## 2. Add a staff user
1. In Supabase, open **Authentication → Users → Add user**.
2. Create the user's email/password and enable **Auto Confirm User**.
3. Copy the new user's UUID.
4. Log in as Super Admin and open `/admin/users`.
5. Paste the UUID, email and display name, select a role, and save.

Never put staff passwords in the `staff_profiles` table. Passwords remain in Supabase Auth.

## 3. System roles
- Super Admin — all permissions
- Manager — operational management
- Cashier — orders and customers
- Kitchen — active order workflow
- Content Editor — website, menu and gallery

## 4. Tests
- Existing administrator logs in and displays the Super Admin role.
- Users & Roles is visible only to Super Admin.
- Add one test user with Content Editor role.
- Log in as that user: Website Settings, Menu and Gallery should be visible; Orders, Customers and Users should not be visible.
- Manually opening a forbidden admin URL redirects to `/admin/unauthorized`.
- Deactivate the test user and confirm the account cannot access the admin panel after a new login.
- Run `npm run lint` and `npm run build`.

## 5. Git commit
```powershell
git status
git add src supabase MODULE-10-SETUP.md
git commit -m "feat(auth): add staff roles and permission-based admin access"
git push origin feature/users-roles
```
Do not commit `.env`, `node_modules`, or `dist`.
