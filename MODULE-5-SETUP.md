# Module 5 — Reservations

## 1. Database migration
Run `supabase/migrations/005_create_reservations.sql` in a new Supabase SQL Editor query.

## 2. Validate
```powershell
npm install
npm run lint
npm run build
npm run dev
```

## 3. Test
1. Open `http://localhost:3000/` and submit a future reservation.
2. Confirm a reference code appears.
3. Open `http://localhost:3000/admin/reservations`.
4. Confirm the reservation is listed.
5. Test search, date filter and status filter.
6. Change status to Confirmed, refresh, and confirm it persists.
7. Add staff notes, leave the field, refresh, and confirm they persist.
8. Delete a test reservation.
9. Turn Reservations Enabled off in Website Settings and confirm the public form is hidden; turn it back on.

## 4. Git
```powershell
git status
git add src supabase MODULE-5-SETUP.md
git commit -m "feat(reservations): add public booking and admin management"
git push origin feature/reservations
```
Do not commit `.env`, `node_modules`, or `dist`.
