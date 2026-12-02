# Dream Believer

A creative daily journal with morning and night reflections, crafts, cooking, and a December edition.

## Implemented

- A real monthly calendar with a separate journal entry for each date.
- Morning and night pages, reading prompts, page flips, and completion stars.
- Automatic writing saves, including a save before date changes and page exits. Failed saves keep the current entry open.
- Daily, craft, and meal photos stored in IndexedDB, separately from journal text. Existing inline photos migrate after their storage transaction succeeds.
- Weekly crafts with directions, examples, a YouTube channel link, reflection, and photo upload.
- Cooking with Charlize, including a YouTube channel link, meal reflection, and photo upload. The HelloFresh presentation is a collaboration concept; no sponsorship is confirmed.
- Scratch-off morning and bedtime affirmations, with December theme and date variations.
- Regular and December themes, plus chosen-cursor artwork on finger taps.
- A music player with Morning and Night switches beside it. Page-flip and reward sound effects are disabled.
- Live December weather, a refresh button, and an optional Use my location button. Massachusetts is the default location. Weather describes today, including when another journal date is selected.
- Date-preserving navigation between the regular and December editions. Direct visits use today's date unless a valid date is supplied.
- Calendar events and reminders, including optional times and important flags.
- Shared calendars through Netlify, with revision checks for conflicting changes.
- Look back at saved happy memories and their daily photos.

## Storage and sharing

Journal writing and photos stay in the current browser on the current device. Calendar sharing synchronizes events and reminders; it does not synchronize journal writing or photos. Clearing browser site data can remove locally stored entries and photos.

## Device verification still needed

- Confirm photo uploading on the phones that previously had trouble. Automated storage tests and browser migration checks pass, but the original device-specific cause has not been established.
- Confirm cursor artwork on physical iPhone and Android touchscreens. The tap handler ignores scrolling and does not intercept controls.

## Future work

- Let each person replace the artwork beside the calendar and share their selected pictures across devices.
- Consider an optional backup/export and account-based journal/photo synchronization.
- Explore badges, stickers, and additional rewards beyond daily stars.
- Develop cooking videos and seek an approved affiliate partnership before adding any purchase or discount offers.

The older touchscreen pull request remains open. Its tap-artwork idea has been adapted into the shared cursor handler used by both current editions.

## Security and release readiness

Baseline security response headers and calendar request validation are implemented. The site is still public and does not yet have parent accounts or invitation checks. See README.md for the current access model and remaining release requirements. A privacy policy, parent-consent design, data deletion/backup process, third-party content review and store-owned mobile builds remain unfinished.
