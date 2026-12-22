# Dream Believer monthly edition instructions

- Read README.md and inspect the latest approved monthly edition, script.js routing, and the current published URL before editing.
- Create a separate lowercase root-level page for each month. Check existing paths first. Never replace index.html or overwrite an earlier month.
- Copy the latest approved month page. Preserve December's header, mobile spacing, button sizes, fixed artwork behind translucent panels, Start flow, morning and bedtime flow, affirmations, math and star rewards.
- Update every date dependency for the target year and month. This includes month indexes, year checks, number of days, selected and initial date, manual calendar changes, reward totals, activity dates, holiday labels and month-specific localStorage keys. Test first, middle and last dates, leap-year behavior when relevant, reload and adjacent-month navigation.
- Update all seasonal colors throughout the page, including headings, button states, counters, labels and selected controls. Replace six portrait backgrounds, cursor choices and icons, Judy's weather-dependent clothing and bedtime clothing, and seasonal copy. Remove prior month's Valentine or holiday wording, graphics and labels while retaining general app rewards as stars.
- Give the month a distinct daily activity that has 31 or the appropriate number of date-specific prompts, persists answers or progress, and does not reuse last month's activity. Tie special holiday content to its date.
- Preserve existing user data behavior. Use fictional entries for checks.
- Run the page's available checks and inspect desktop and phone layouts. Check all themes, cursor switching, Judy's daytime and bedtime holiday looks, activities and star behavior.
- Publish the page and routing update to main together. Then request the exact Netlify month URL freshly, confirm expected content and the routing from adjacent pages. A GitHub commit is not proof of live deployment. Inspect deploy records or logs when available. Report anything still unverified clearly.
