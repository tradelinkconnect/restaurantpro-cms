# Module 6 — Orders Management

## 1. Copy update files
Copy the Module 6 incremental update into the original Git project while on `feature/orders-management`. Keep `.env`, `.git`, `node_modules`, and `dist` unchanged.

## 2. Run database migration
In Supabase SQL Editor, create a new query and run the complete contents of:

`supabase/migrations/006_create_orders.sql`

This creates `orders`, `order_items`, indexes, RLS policies, update triggers, and the secure `create_public_order` RPC used by checkout.

## 3. Validate
Run:

```powershell
npm install
npm run lint
npm run build
npm run dev
```

## 4. Test public checkout
1. Open `http://localhost:3000/`.
2. Add at least two menu items to the cart.
3. Test delivery and pickup.
4. Enter customer name and phone.
5. Submit the order.
6. Confirm a real order reference is shown.
7. Confirm the cart clears only after a successful database save.

## 5. Test admin orders
Open `http://localhost:3000/admin/orders`.

Verify:
- New order appears.
- Search and status filter work.
- Order items and totals are correct.
- Order status can be changed.
- Payment status can be changed.
- Internal notes persist after leaving the field.
- Test orders can be deleted.

## 6. Git commit

```powershell
git status
git add src supabase MODULE-6-SETUP.md
git commit -m "feat(orders): add online ordering and order management"
git push origin feature/orders-management
```

Do not commit `.env`, `node_modules`, or `dist`.
