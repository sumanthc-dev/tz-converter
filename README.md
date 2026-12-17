# Time Zone Converter

Instantly compare your local time against up to 6 other time zones from a Chrome extension popup or full browser tab.

## Features

- **Auto-detected home zone** with a single inline dropdown to override it
- **Compare up to 6 zones** with fast city, country, and IANA search
- **Live clock with seconds** updating in real time
- **Custom date/time** picker with a one-click **Now** reset
- **12h / 24h** time format toggle
- **Light / dark / system** theme support
- **Open in full tab** for a responsive multi-column desktop view
- **No tracking** — zero network requests and zero analytics

## Screenshots

![Full tab view](store/screenshot-1.jpg)

![Popup view](store/screenshot-2.jpg)

## Install for development

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this project folder.
4. After making edits, click the **Reload** icon on the extension card in `chrome://extensions`.

## Project structure

```text
tz-converter/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── workflows/
│       └── release.yml
├── docs/
│   └── README.md
├── icons/
│   ├── icon16.png
│   ├── icon16.svg
│   ├── icon32.png
│   ├── icon32.svg
│   ├── icon48.png
│   ├── icon48.svg
│   ├── icon128.png
│   └── icon128.svg
├── scripts/
│   └── package.sh
├── store/
│   └── LISTING.md
├── .gitignore
├── CHANGELOG.md
├── LICENSE
├── PRIVACY.md
├── README.md
├── THIRD_PARTY_NOTICES.md
├── city-data.js
├── icons.js
├── manifest.json
├── popup.css
├── popup.html
├── popup.js
├── storage.js
└── tz-utils.js
```

## Privacy

See [PRIVACY.md](PRIVACY.md).

## License

Licensed under the [MIT License](LICENSE). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for third-party license notices.

## Built with

Vanilla JavaScript (ES modules), HTML5, CSS3, and Chrome Manifest V3 (`Intl.DateTimeFormat` and `chrome.storage.sync`).
