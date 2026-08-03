# RestaurantPro Production Readiness — Full Dynamic Content

## 1. Apply database migration
Run `supabase/migrations/013_full_white_label_content.sql` in a new Supabase SQL Editor query.

## 2. Configure public content
Open Admin → Website → Website & Theme and edit:
- Restaurant identity, address, phone, email and opening hours
- Menu section title, description and search placeholder
- Locations section title and delivery checker wording
- Reviews section title and visibility
- Logo, favicon, hero image, colours and fonts
- AI assistant settings

Open Admin → Website → Branches, Delivery & Reviews and configure:
- Every branch and its address, contact details, opening hours and map URLs
- Delivery zones, fees, minimum orders and estimated times
- Review moderation and featured reviews

## 3. Validation
Run:

```powershell
npm install
npm run lint
npm run build
npm run dev
```

Test all public sections at `http://localhost:3000/`.

## 4. Functional tests
- Change the main address and confirm it updates in Hero, footer and public contact content.
- Change menu heading and search placeholder.
- Add, edit and hide a branch.
- Add and remove delivery zones.
- Submit a review publicly, then approve it in admin.
- Disable reviews and confirm the section disappears.
- Change restaurant name and confirm AI uses only the current name and live menu.
- Confirm no demo branches, reviews, ratings or city-specific labels appear.

## 5. Git commit

```powershell
git status
git add src server.ts supabase PRODUCTION-READINESS-SETUP.md
git commit -m "refactor(content): make all public restaurant content dynamic"
git push origin feature/production-readiness
```
