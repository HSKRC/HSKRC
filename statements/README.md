# Official statements release notes

This change is staged for approval only. It preserves the original 2026-001 public statement and its URLs, and adds bilingual filtering, a downloadable bilingual PDF, sharing, a new statement detail template and the administrator's draft/publish workflow.

## Before production deployment

1. Review the draft pull request and HTML/CSS design. Run `node scripts/test-official-statements.mjs`.
2. In an isolated Supabase staging database, apply `supabase/migrations/20261227000100_hskrc_official_statements.sql` after confirming the existing `public.is_admin()` helper is available. Check that an anonymous and a regular authenticated user cannot see draft records or insert/update, and an administrator can create, edit and publish a test draft with a PDF. Check public download, withdrawing and concurrent edits. No production database migration has been applied.
3. Test responsive layout and keyboard navigation in a real browser at desktop/mobile widths (local Chromium executable was unavailable during preparation).
4. After owner approval, apply the additive migration to the production database, then merge the PR to the publishing branch. Verify existing and new pages; do not create or publish a dummy statement on the production site.
5. If rollback is needed, revert the frontend commit; retain the additive table and any records until a reviewed data migration is available.

## Notes

The 2026-001 record is deliberately immutable in GitHub so institutional content and its permanent URL are preserved. Future statements are written through the authenticated admin page, with a PDF attached manually before publishing. The database policies enforce admin-only changes and published-only public reads. The new detail template uses a per-reference URL, dynamic metadata and public archive links; future database-driven statements are not yet pre-rendered in the sitemap. Existing static archive and legacy record are listed in the sitemap and have structured data. A failed remote load retains the original archive.

The PDF was built from the original English and Dari sections and source list. It was visually inspected in all three pages. Mocked DOM tests are not a substitute for browser and staging database tests.
