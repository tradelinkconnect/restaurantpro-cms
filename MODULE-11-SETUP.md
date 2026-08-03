# Module 11 — Reports & Analytics

## Database migration
Run `supabase/migrations/011_reports_analytics.sql` in a new Supabase SQL Editor query.

The migration creates a permission-controlled aggregate RPC. It does not expose raw customer or order data to unauthorized users.

## Validation

```powershell
npm install
npm run lint
npm run build
npm run dev
```

Open `http://localhost:3000/admin/reports`.

## Test checklist

1. Super Admin and Manager can open Reports.
2. Cashier, Kitchen and Content Editor do not see Reports unless `reports.view` is assigned.
3. Change the date range and click Refresh.
4. Confirm revenue includes completed orders only.
5. Confirm order status counts include all orders in the period.
6. Confirm top menu items are calculated from completed orders.
7. Confirm reservation and customer metrics display.
8. Export CSV and open it in Excel.
9. Test an empty date period; the page should display zeroes without crashing.
10. Confirm `npm run build` passes.

## Git commit

```powershell
git status
git add src supabase MODULE-11-SETUP.md
git commit -m "feat(reports): add restaurant analytics and CSV export"
git push origin feature/reports-analytics
```

Do not commit `.env`, `node_modules`, or `dist`.
