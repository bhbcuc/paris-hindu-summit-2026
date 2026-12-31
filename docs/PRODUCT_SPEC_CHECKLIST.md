# Product decisions and release checks

Updated 31 December 2026. The [earlier specification](archive/PRODUCT_SPEC_2026.md) preserves the feature inventory and decisions made before the 2027 announcement.

## Current public commitments

- [x] Paris Hindu Summit 2027 is upcoming. Preparations are under way.
- [x] Show “New date to be announced” and “To be Announced” for the venue. Hide countdowns and the superseded conference dates. Keep historical statistics and cited dates accurate.
- [x] Keep programme content available as provisional. Preserve registration and donation controls. Donations are bank-transfer information only. Online payments are out of scope.
- [x] Public pages and Mail Desk use the Worker API. Authorized staff own editorial content. Use the admin panel for ordinary publishing.
- [x] GitHub pushes to `master` deploy the web Worker. The first automatic release, `d1929a2`, served both domains with no D1 fingerprint drift.

## When the organizers confirm the schedule

Changing the admin settings alone will not publish new dates. The announcement currently overrides stored values, some of which still describe 2026.

- [ ] Record the approved date range, local times, timezone, venue, street address, programme dates and any separate memorial visit details.
- [ ] Rehearse on local or development data. Update site settings, programme days and sessions, banners, page copy, footer, accommodation and registration text through authenticated admin controls.
- [ ] Reconcile [event defaults](../lib/content.ts), [home](../app/page.tsx), [header](../components/site/site-header.tsx), [footer](../components/site/site-footer.tsx), [programme](../components/site/programme-tabs.tsx), [managed headings](../components/site/managed-page-hero.tsx) and [participation](../app/participate/page.tsx). Restore the use of confirmed settings wherever the interim announcement currently takes precedence.
- [ ] Update [metadata](../app/layout.tsx), social images and structured event data. Check that artwork itself contains no old date or venue.
- [ ] Check the public pages, mobile menu, agenda, resolution, partners, packages, donation page and admin labels. Verify both production hostnames and log any deliberate editorial changes separately from code releases.

## Release record

On 31 December 2026 the interim schedule shipped in `4accf88`, followed by the automatic build of `d1929a2`. The latter ran as Worker version `486a58d5-d3cd-40c8-be2c-fa5aab0345aa`. The baseline then covered 25 tables and 1,605 rows. Compare each new release with its own baseline.

Record new decisions here when scope changes. Mark an item complete only after checking the affected environments.
