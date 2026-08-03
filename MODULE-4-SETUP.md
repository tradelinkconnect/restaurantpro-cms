# Module 4 — Gallery Management

## 1. Database migration
Run the complete contents of:

`supabase/migrations/004_create_gallery_management.sql`

in Supabase SQL Editor as a new query.

The migration creates:
- `gallery_categories`
- `gallery_images`
- `gallery-images` public Storage bucket
- RLS policies for public reads and active-admin writes

## 2. Validate

```powershell
npm install
npm run lint
npm run build
npm run dev
```

Open:
- Admin: `http://localhost:3000/admin/gallery`
- Public gallery: `http://localhost:3000/#gallery`

## 3. Test checklist
1. Create and edit a gallery category.
2. Upload JPG, PNG or WebP under 8 MB.
3. Add title, caption and alt text.
4. Set active, featured and sort order.
5. Refresh admin and confirm persistence.
6. Confirm active images appear publicly.
7. Confirm category filters and lightbox work.
8. Hide an image and confirm it disappears publicly.
9. Delete an image and confirm its Storage object is removed.
10. Confirm `npm run lint` and `npm run build` pass.

## 4. Git commit

```powershell
git status
git add src supabase MODULE-4-SETUP.md
git commit -m "feat(gallery): add gallery management"
git push origin feature/gallery-management
```

Do not commit `.env`, `node_modules` or `dist`.
