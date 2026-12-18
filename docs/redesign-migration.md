# HSKRC redesign migration — visual pilot release; full migration pending

The approved first and second previews are independent of production. This release begins an additive visual pilot using the existing catalogue components. It does not deploy the preview's independent backend, modify Supabase, or replace any live content.

## Migration sequence
1. Port design tokens, layout and navigation to current pages while preserving their markup, links, bilingual controls, accessibility, SEO and existing scripts.
2. Inventory and map production tables, policies, authentication and storage to preview features. Reuse existing academic records, claims, sources, revisions, researchers, articles, books, profiles and favorites whenever possible; do not create duplicate systems.
3. Make a restorable backup of production database, auth-related data and storage before any schema rollout. Test restore and migration against isolated data first.
4. Implement additive Supabase-compatible APIs and policies for submission, review, consent, evidence, publication, bookmarks, archival metadata and audit. Test unauthorized access, role escalation, uploads, and rollback. Never replace production with the independent preview database.
5. Validate desktop/mobile, English/Dari, light/dark, original routes and dynamic functions. Compare content and data before/after; verify no original records are lost.
6. Release in phases after validation, with explicit rollback plan. Keep production scripts and the original source as the authoritative baseline.

## This commit
Only the existing catalogue stylesheet receives preview-derived colours and component styling. No HTML, JavaScript, database, deployment or DNS changes. Browser and cross-page regression checks are still required. The visual pilot is authorized for production release. It is not a complete port; the remaining backend and design work must be tested independently before release.
