# Partner plans integration

User approved integrating the proposed Free / PHP 799 Partner Plus model into the app; financial projections are out of scope. Preserve the existing logo and dashboard functionality. This workspace has no Git repository, so work in place.

## Implementation

- [x] Add browser coverage for plan comparison, upgrade confirmation, persistence, cancelled and confirmed downgrade, reset, and mobile layout; confirm the missing feature fails.
- [x] Add a validated optional plan field to the existing demo store, defaulting old sessions to Free and resetting with demo data.
- [x] Build a focused partner-plans component with two cards, benefit comparison, clear demo terms, accessible confirmation modal, and no actual billing. Label unimplemented advanced tools as planned.
- [x] Integrate Plans into the sidebar, overview, and footer; add /partner/plans as a direct entry using the existing Partner component.
- [x] Run domain tests, TypeScript, focused browser journeys and production build. Inspect mobile and desktop screenshots.

The current demo keeps dashboard tools accessible under both plans. Selecting a plan previews membership only, does not enforce listing quotas or activate nonexistent integrations, and never takes payment credentials. Cancellation retains records. No external services, image generation, investor calculator, or changes to traveler fees.

Verification: 11 domain tests, three new subscription browser journeys, existing partner listing/calendar/message journey, TypeScript and production build passed (47 pages). Layout checked at 1440, 768 and 390 px. The missing data/catalog.ts was restored from the most recent saved source map, timestamp 5 October 2026 19:43; its content, including Pine Ridge, was preserved. An outdated filter test now searches Valencia, which is present in the recovered catalog. A mobile header overflow was fixed by hiding the redundant Plan My Trip CTA at widths up to 420 px; the original logo is unchanged.
