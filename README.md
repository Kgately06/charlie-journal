# Dream Believer

A browser-based daily journal with a December edition. Production is served from the `main` branch at https://charliejournal.netlify.app.

## Monthly edition workflow

Each seasonal edition has its own root-level page, such as `january.html`, `february.html`, and `march.html`. The original `index.html` is the entry page. Calendar navigation must route each 2027 month to its own page through `openSeasonalJournal` in `script.js`, carrying the selected date and flushing pending drafts first.

For the next edition, start from the latest approved month page and preserve the December layout, mobile sizing, translucent journal panels, morning and bedtime tabs, affirmations, math, and star rewards. Update the year and month range, month-specific storage keys, date navigation, seasonal colors, six backgrounds, cursors, activities, holiday labels, and Judy's weather and bedtime outfits. Keep the St. Patrick's Day day and bedtime looks tied to March 17.

Publish the page and routing change together to `main`. After the commit, verify the exact direct URL on Netlify with a fresh request. Check that its content includes a distinctive feature from the new month, and check calendar navigation from the original page and the previous month. A successful GitHub commit alone does not confirm Netlify is serving it. If the public file is stale, inspect Netlify's deploy status or build log before retrying.

The repository's concise implementation checklist is in [AGENTS.md](AGENTS.md).

## Current privacy and access model

The website is publicly accessible. There is no parent sign-in or invitation check yet. Journal writing and photos remain in the current browser, using localStorage and IndexedDB; they are not uploaded to the shared-calendar service. They are not encrypted by an application password and are not a backup. Anyone using the same browser profile may be able to read them.

Shared calendars use a randomly generated 256-bit private code. Possession of that code grants read and write access to that calendar. It is not a user account, and there is currently no individual-member revocation. Do not publish the code or use shared calendar titles for sensitive child information.

## Security foundations

Netlify response headers restrict framing, MIME sniffing, referrer sharing and unnecessary device permissions. A Content Security Policy allows the existing local assets, Google Fonts, Open-Meteo weather and YouTube privacy-enhanced embeds. Inline JavaScript and CSS remain allowed because both editions currently contain inline code; removing that allowance requires a separate refactor.

The calendar function checks same-origin browser requests, requires its private bearer code, limits request bytes and item counts, validates real dates/times and revision values, preserves conflict checks, returns non-cacheable responses, and hides internal storage error details.

These are baseline protections, not a claim that the site is ready for a broad children's-app launch. HTTPS does not provide account access control, and browser-local storage is not an encrypted private account.

## Before a wider launch or app-store submission

1. Decide whether the December pilot is public or restricted to invited families. Implement server-enforced access if it is restricted.
2. Establish adult ownership, parent-managed accounts where needed, a data-retention/deletion process, and a backup strategy before adding cloud journal storage.
3. Review children's privacy requirements, parent consent, precise-location requests, YouTube embeds, external links, Google Fonts and any future affiliate links. Publish an accurate privacy policy with the real operator's contact information.
4. Confirm permissions for character artwork, branding and other third-party content. An embed or a generated character image is not proof of a license.
5. Choose the legal publisher before enrolling in Google Play or Apple's developer program. Prepare the mobile build, platform permissions, accessibility checks, store privacy disclosures and real-device testing. A website alone is not an approved app-store submission.

December can be tested as a small pilot without completing a year of content. The public website is already deployed; no store account is needed to continue website development.

Official references: [FTC children's privacy FAQ](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions), [Apple kids guidance](https://developer.apple.com/kids/), [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/), [Google Play account setup](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en).
