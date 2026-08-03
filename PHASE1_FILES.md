# Phase 1 Files

## Created
- `supabase/migrations/014_visual_page_builder_phase1.sql`
- `src/types/cms.ts`
- `src/lib/cms.ts`
- `src/pages/CmsPageBuilder.tsx`
- `src/pages/NavigationManager.tsx`
- `src/pages/GlobalLayoutManager.tsx`
- `src/pages/DynamicCmsPage.tsx`
- `PHASE1_SETUP.md`
- `PHASE1_TEST_CHECKLIST.md`
- `PHASE1_FILES.md`

## Modified
- `src/App.tsx`
- `src/layouts/AdminLayout.tsx`
- `src/types/staff.ts`

## Existing hard-coded content audit
The legacy fixed public template still contains fixed navigation labels, section order, and assistant wording. `src/data/restaurantData.ts` and several legacy public components remain compatibility sources. The new CMS renderer bypasses fixed section ordering once the Home page contains CMS sections. Full removal of all legacy compatibility content should follow only after the CMS homepage has been configured and accepted in production.
