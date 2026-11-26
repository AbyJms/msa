# MITS Survey Assistant

A local browser extension based on the supplied userscript.

## What it does
- Activates only when the current URL path contains `/survey/user`.
- On the survey-list page, finds links containing `/survey/user/answer/`.
- Builds a queue and opens surveys one at a time in the same tab.
- For each radio-question group, prefers an option whose label contains `Neutral`; if none exists, it selects the middle option.
- Pauses for your review and requires you to click **Confirm and submit** on every survey.
- Includes a pause control and avoids automatically retrying a submission when the page does not navigate.

## Install in Firefox
1. Extract the ZIP to a permanent folder.
2. Open `about:debugging#/runtime/this-firefox`.
3. Select **Load Temporary Add-on…**.
4. Choose the `manifest.json` file in the extracted folder.

Temporary add-ons may need to be loaded again after restarting Firefox.

## Install in Chrome / Chromium
1. Extract the ZIP to a permanent folder.
2. Open `chrome://extensions`.
3. Enable **Developer mode**.
4. Select **Load unpacked** and choose the extracted folder.

## Restrict it to your portal (recommended)
The manifest currently permits the content script to load on all sites, but the script immediately exits unless the URL path contains `/survey/user`. For tighter permissions, replace `<all_urls>` in both `matches` and `host_permissions` with the exact portal origin pattern, for example:

`https://your-portal.example/*`

Use the actual hostname shown in your browser address bar.

## Important notes
- This is a personal local extension, not a server-side integration.
- It does not bypass login, CAPTCHA, access controls, or portal restrictions.
- The extension cannot verify whether the institution permits automated survey completion. Use it only if permitted, and ensure every answer reflects your actual feedback.
- Portal markup can change. If the portal changes its radio labels or submit button, the selectors in `content.js` may need adjustment.
- Test with one survey first and verify the portal's confirmation/status page.
