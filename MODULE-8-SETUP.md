# Module 8 — Customer Management

## Included

- Automatic customer creation from online orders and reservations
- Duplicate matching by normalized phone, with email fallback
- Existing order/reservation customer backfill
- Customer list, search and active/blocked filters
- Customer detail page with contact information and internal notes
- Order and reservation history per customer
- Total completed spending, order count and reservation count
- Admin-only RLS policies

## 1. Apply database migration

Open Supabase Dashboard → SQL Editor → New query.

Copy and run:

`supabase/migrations/008_create_customer_management.sql`

Do not rerun older migrations.

## 2. Verify database

Run:

```sql
select id, full_name, phone, order_count, reservation_count, total_spent, is_blocked
from public.customers
order by created_at desc;
```

Existing orders and reservations should be backfilled into customer profiles.

## 3. Validate locally

```powershell
npm install
npm run lint
npm run build
npm run dev
```

Open:

- `http://localhost:3000/admin/customers`
- `http://localhost:3000/admin/customers/<customer-id>`

## 4. Functional tests

1. Place a public order using a new phone number. Confirm a customer is created.
2. Place another order with the same phone. Confirm no duplicate customer is created.
3. Submit a reservation using the same phone. Confirm it appears in the same profile.
4. Complete an order. Confirm total spending updates.
5. Edit contact information and internal notes.
6. Toggle blocked status and save.
7. Confirm unauthenticated users cannot read the customers table.

## 5. Git commit

```powershell
git status
git add src supabase MODULE-8-SETUP.md
git commit -m "feat(customers): add customer management and history"
git push origin feature/customer-management
```

Do not commit `.env`, `node_modules`, or `dist`.
