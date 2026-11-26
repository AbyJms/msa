# Survey Assistant

**Automating the art of getting surveys out of the way.**

A lightweight browser extension that automates repetitive online survey submissions. It detects pending surveys, selects predefined response options (currently intended to prefer Neutral or fall back to the middle option), and streamlines the submission process.

Designed for people who have better things to do than manually complete 20+ repetitive surveys.

## Features

- **Automatic Survey Detection:** Finds available survey links on the current page.
- **Automated Responses:** Selects Neutral when available, otherwise falls back to the middle option.
- **Sequential Processing:** Processes surveys one at a time using a queue.
- **Submission Confirmation:** Allows users to review selected responses before submitting.
- **Duplicate Protection:** Prevents accidental repeated processing.
- **Manual Control:** Users can pause the automation at any point.

## Installation

### Firefox
1. Extract the ZIP into a permanent folder.
2. Navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on**.
4. Select `manifest.json`.

### Chrome / Chromium
1. Extract the ZIP.
2. Navigate to `chrome://extensions`.
3. Enable **Developer Mode**.
4. Click **Load unpacked**.
5. Select the extension folder.

## Notes
- Runs locally in the browser.
- Does not require an external server.
- Currently supports radio-button-based surveys.
- Website structure changes may require selector updates.
- Review responses before submission and use only where permitted.

*Less clicking. Less repetition. More time for literally anything else.*
