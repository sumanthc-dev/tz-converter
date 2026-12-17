# Chrome Web Store Listing

## Name (max 45 characters)
Time Zone Converter

## Short Description (max 132 characters)
Compare your local time across up to 6 time zones with live seconds, custom date/time, and dark mode. Zero tracking.

## Detailed Description
Compare your current local time with up to 6 other time zones side by side in a clean, fast popup or full browser tab.

### Features
- **Auto-detected Home Zone:** Automatically detects your system time zone, with a one-click dropdown to switch it anytime.
- **Compare Up to 6 Zones:** Search by city name, country, IANA zone ID, or common abbreviation (e.g., EST, IST, JST).
- **Live Ticking Clock:** Displays live seconds so you can see conversions update in real time.
- **Custom Date & Time Mode:** Pick any date and time to check future or past meetings, then click **Now** to return to live time.
- **Clear At-a-Glance Context:** Single-line pills show each zone's date, day relation (**Today**, **Tomorrow**, **Yesterday**), UTC offset, and active **DST** status, plus hours ahead or behind you.
- **Quick Card Actions:** Copy formatted time text, swap any zone to Home, reorder cards, or remove zones from the top-right controls.
- **Full-Tab View:** Click **Open in a full tab** for a responsive 2- or 3-column desktop view.
- **Theme & Format Toggles:** Switch between Light, Dark, and System themes, and 12h or 24h time formats.

### Privacy
Time Zone Converter runs 100% locally in your browser using JavaScript's built-in `Intl` API. It makes zero network requests, includes no analytics or tracking, and stores only your selected zones and preferences in `chrome.storage.sync`.

## Permission Justification
`storage`: saves the user's selected time zones and preferences.

## Single-Purpose Statement
Compare the current time across multiple time zones.

## Store Asset Checklist
- [ ] **Screenshots (`1280x800`, PNG or JPEG):** At least 1, up to 5
  - `store/screenshot-1.jpg` — Full-tab responsive view
  - `store/screenshot-2.jpg` — Popup view comparing multiple time zones
- [ ] **Small Promo Tile (`440x280`, PNG or JPEG):** Required for Chrome Web Store listing
- [ ] **Store Icon (`128x128`, PNG):** Uses `icons/icon128.png`
