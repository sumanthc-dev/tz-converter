# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-17

### Added
- Initial release of Time Zone Converter (Manifest V3).
- Auto-detected home time zone with a single inline dropdown to override it.
- Compare up to 6 time zones with city, country, and IANA search.
- Live ticking clock with seconds in both popup and full-tab (`?view=tab`) views.
- Custom time and date conversion mode with a **Now** reset button.
- Single-line pill badges for date, Today/Tomorrow/Yesterday, UTC offset, and active DST.
- 12-hour / 24-hour format toggle and Light / Dark / System theme switcher.
- Per-card `⋯` action menu (copy time, make home zone, move up/down, remove) and quick `×` remove button.
- Persistent settings via `chrome.storage.sync` with zero network requests or tracking.
