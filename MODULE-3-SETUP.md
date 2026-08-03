# Module 3 — Menu Management

## 1. Database
Run `supabase/migrations/003_create_menu_management.sql` in a new Supabase SQL Editor query. This creates `menu_categories`, `menu_items`, RLS policies, indexes, triggers, and the public `menu-images` Storage bucket.

## 2. Validate
```powershell
npm install
npm run lint
npm run build
npm run dev
```

Open `http://localhost:3000/admin/menu`.

## 3. Test checklist
1. Create, edit, activate/deactivate and delete an empty category.
2. Create a menu item with category, price, description and image.
3. Edit price, featured status and availability.
4. Confirm unavailable items disappear from the public site.
5. Confirm active categories and available items appear at `/`.
6. Confirm deleting a category containing items is blocked.
7. Confirm image upload accepts JPG/PNG/WebP up to 5 MB.
8. Confirm `npm run lint` and `npm run build` pass.

## 4. Git
```powershell
git status
git add src supabase MODULE-3-SETUP.md
git commit -m "feat(menu): add menu category and item management"
git push origin feature/menu-management
```
Do not commit `.env`, `node_modules`, or `dist`.
