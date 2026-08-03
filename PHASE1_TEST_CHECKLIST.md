# Phase 1 Test Checklist

## Migration and permissions
- [ ] Migration 014 runs without errors after migrations 001–013.
- [ ] Existing menu, gallery, reservations, orders, customers, reports, users, branches, delivery zones, reviews, and website settings remain intact.
- [ ] Super Admin can access all CMS screens.
- [ ] Content Editor can access the CMS screens.
- [ ] Unauthorized roles are redirected by `PermissionRoute`.

## Page management
- [ ] Create a draft page.
- [ ] Rename it and change its slug.
- [ ] Save SEO title and description.
- [ ] Publish and unpublish it.
- [ ] Duplicate it with sections.
- [ ] Delete a non-system page.
- [ ] Confirm the Home system page cannot be deleted.
- [ ] Preview a draft while authenticated.
- [ ] Confirm a published page loads by slug.

## Section builder
- [ ] Add every supported section type.
- [ ] Drag sections to reorder them.
- [ ] Move sections with up/down controls.
- [ ] Duplicate a section.
- [ ] Hide and show a section.
- [ ] Change section type.
- [ ] Save content JSON.
- [ ] Save width, height, padding, background, text color, and anchor settings.
- [ ] Delete a section with confirmation.
- [ ] Confirm unsaved page changes trigger a browser warning.

## Navigation and global layout
- [ ] Add internal page links.
- [ ] Add external and anchor links.
- [ ] Toggle visibility and button style.
- [ ] Confirm desktop and mobile navigation rendering.
- [ ] Configure announcement bar, sticky header, height, and CTA.
- [ ] Configure footer text, copyright, phone, and email.

## Public rendering
- [ ] Existing homepage renders before CMS sections are configured.
- [ ] CMS homepage replaces the legacy fixed homepage after adding visible sections.
- [ ] Dynamic menu, gallery, reservations, branches/delivery/contact, and reviews sections load existing Supabase data.
- [ ] SEO title and description update per page.
- [ ] Images lazy-load.
- [ ] Missing slugs show a page-not-found state.
- [ ] Custom HTML removes scripts and event handlers.

## Responsive and production validation
- [ ] Test at 375 px, 768 px, 1280 px, and 1600 px widths.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Test the Hostinger production deployment.
