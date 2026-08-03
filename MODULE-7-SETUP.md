# Module 7 — Commercial Admin and Ordering

## Database
Run `supabase/migrations/007_commercial_admin_ordering.sql` in a new Supabase SQL Editor query.

## Features
- Grouped commercial admin navigation
- Active Orders and Order History views
- Order Settings page
- Configurable tax, delivery fee and minimum order
- Delivery/pickup and payment method controls
- Public checkout reads current configuration
- Database RPC enforces checkout configuration

## Test checklist
1. Open `/admin/orders/settings`, change delivery fee and save.
2. Refresh and confirm the value persists.
3. Place a delivery order and confirm the configured fee and tax are used.
4. Disable delivery; confirm checkout only permits pickup.
5. Disable accepting orders; confirm checkout cannot submit.
6. Re-enable ordering after testing.
7. Confirm new orders appear under `/admin/orders/active`.
8. Mark an order completed and confirm it appears under `/admin/orders/history`.
9. Run `npm run lint` and `npm run build`.

## Git
```powershell
git status
git add src supabase MODULE-7-SETUP.md
git commit -m "feat(admin): add commercial navigation and order settings"
git push origin feature/commercial-admin-ordering
```
