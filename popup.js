/**
 * Main popup / tab module for Time Zone Converter
 * Handles UI, events, rendering, responsive mode, and state management
 */

import {
  getLocalZone,
  getAllZones,
  getOffsetMinutes,
  formatTime,
  formatTimeParts,
  formatWallClockInputs,
  formatDate,
  getDayRelationSimplified,
  describeOffset,
  formatUtcOffset,
  isDST,
  zonedTimeToDate
} from './tz-utils.js';

import {
  loadSettings,
  saveSettings,
  getAvailableZones,
  validateZones,
  watchStorage
} from './storage.js';

import { cityData, searchZones } from './city-data.js';
import { createIcon } from './icons.js';

/**
 * Apply tab mode class immediately when opened with ?view=tab
 * or in a full browser tab (> 480px wide).
 */
function detectViewMode() {
  const fromQuery = new URLSearchParams(location.search).get('view') === 'tab';
  const isWideTab = window.innerWidth > 480;
  const isTab = fromQuery || isWideTab;
  if (isTab && document.body) {
    document.body.classList.add('is-tab');
  }
  return isTab;
}

const initialIsTab = detectViewMode();

const elements = {};

const state = {
  localZone: 'UTC',
  homeZone: 'UTC',
  zones: [],
  hour12: true,
  theme: 'system',
  settings: {
    homeZoneOverride: null,
    zones: [],
    hour12: true,
    theme: 'system'
  },
  customTime: null,
  isLiveMode: true,
  timerId: null,
  tickTimeoutId: null,
  availableZones: [],
  maxZones: 6,
  isTabView: initialIsTab,
  lastAddedZone: null,
  activeSearchIndex: -1,
  currentMatches: [],
  toastTimerId: null
};

const cityByZone = new Map();
for (const entry of cityData) {
  if (!cityByZone.has(entry.zone)) {
    cityByZone.set(entry.zone, entry);
  }
}

const LEGACY_ZONE_IDS = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires'
};

function normalizeZoneId(zone) {
  const legacyEntry = Object.entries(LEGACY_ZONE_IDS).find(([legacy]) => legacy.toLowerCase() === String(zone).toLowerCase());
  return legacyEntry?.[1] || zone;
}

function getZoneCalendarDate(zone, date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

/**
 * Get friendly display name for an IANA time zone ID.
 * @param {string} zone - IANA time zone ID
 * @returns {string} City or friendly label
 */
function getZoneDisplayName(zone) {
  const match = cityByZone.get(zone);
  if (match) {
    return match.city;
  }
  const parts = zone.split('/');
  return parts[parts.length - 1].replace(/_/g, ' ');
}

/**
 * Check if a time zone ID is valid in Intl.
 * @param {string} zone
 * @returns {boolean}
 */
function isValidZone(zone) {
  if (typeof zone !== 'string' || !zone) return false;
  if (state.availableZones.includes(zone)) return true;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Cache DOM element references.
 */
function cacheElements() {
  elements.header = document.querySelector('.header');
  elements.brandIcon = document.getElementById('brand-icon');
  elements.main = document.getElementById('main');
  elements.homeZoneSelect = document.getElementById('home-zone-select');
  elements.homeSelectChevron = document.getElementById('home-select-chevron');
  elements.homeZonePicker = document.getElementById('home-zone-picker');
  elements.homeZoneSearch = document.getElementById('home-zone-search');
  elements.homeZoneResults = document.getElementById('home-zone-results');
  elements.customTimeToggle = document.getElementById('custom-time-toggle');
  elements.customTimePanel = document.getElementById('custom-time-panel');
  elements.homeTime = document.getElementById('home-time');
  elements.homePeriod = document.getElementById('home-period');
  elements.homeDate = document.getElementById('home-date');
  elements.homeUtc = document.getElementById('home-utc');
  elements.zonesContainer = document.getElementById('zones-container');
  elements.addButton = document.getElementById('add-button');
  elements.addTooltip = document.getElementById('add-tooltip');
  elements.addSection = document.getElementById('add-section');
  elements.addPicker = document.getElementById('add-picker');
  elements.closePickerBtn = document.getElementById('close-picker-btn');
  elements.searchInput = document.getElementById('search-input');
  elements.searchResults = document.getElementById('search-results');
  elements.pickerToast = document.getElementById('picker-toast');
  elements.timeInput = document.getElementById('time-input');
  elements.dateInput = document.getElementById('date-input');
  elements.nowButton = document.getElementById('now-button');
  elements.themeToggle = document.getElementById('theme-toggle');
  elements.hourFormatToggle = document.getElementById('hour-format-toggle');
  elements.hourFormatIcon = document.getElementById('hour-format-icon');
  elements.openTabBtn = document.getElementById('open-tab-btn');
  elements.ariaLive = document.getElementById('aria-live');
}

/**
 * Populate static icons in the shell.
 */
function renderStaticIcons() {
  elements.brandIcon.replaceChildren(createIcon('clock'));
  elements.homeSelectChevron.replaceChildren(createIcon('chevron-down'));
  elements.openTabBtn.replaceChildren(createIcon('external'));
  elements.closePickerBtn.replaceChildren(createIcon('close'));

  const addLabel = document.createElement('span');
  addLabel.textContent = 'Add time zone';
  elements.addButton.replaceChildren(createIcon('plus'), addLabel);
}

/**
 * Keep --header-height CSS variable synced with actual header height (handles 200% zoom).
 */
function observeHeaderHeight() {
  if (!elements.header) return;
  const syncHeight = () => {
    const height = Math.ceil(elements.header.getBoundingClientRect().height);
    if (height > 0) {
      document.documentElement.style.setProperty('--header-height', `${height}px`);
    }
  };
  syncHeight();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncHeight).observe(elements.header);
  }
}

/**
 * Initialize the extension UI.
 */
async function init() {
  state.isTabView = detectViewMode();
  cacheElements();
  renderStaticIcons();
  observeHeaderHeight();

  try {
    state.availableZones = await getAvailableZones();
    if (!state.availableZones || state.availableZones.length === 0) {
      state.availableZones = getAllZones();
    }
  } catch (error) {
    console.warn('Could not load zones:', error);
    state.availableZones = getAllZones();
  }

  state.localZone = getLocalZone();

  try {
    const loaded = await loadSettings();
    state.settings = { ...state.settings, ...loaded };
  } catch (error) {
    console.warn('Could not load settings:', error);
  }

  state.zones = validateZones(state.settings.zones, state.availableZones)
    .filter(z => z !== (state.settings.homeZoneOverride || state.localZone))
    .slice(0, state.maxZones);
  state.hour12 = typeof state.settings.hour12 === 'boolean' ? state.settings.hour12 : true;
  state.theme = state.settings.theme || 'system';

  applyTheme();
  setupThemeToggle();
  setupHourFormatToggle();
  setupOpenInTab();
  setupHomeZoneSelect();
  loadHomeZone();
  setupAddButton();
  setupSearch();
  setupNowButton();
  setupCustomInputs();
  setupGlobalDismiss();

  render();
  startLiveMode();

  watchStorage((changes) => {
    if (changes.homeZoneOverride) {
      state.settings.homeZoneOverride = changes.homeZoneOverride.newValue || null;
      loadHomeZone();
    }
    if (changes.zones) {
      state.zones = validateZones(changes.zones.newValue || [], state.availableZones)
        .filter(z => z !== state.homeZone)
        .slice(0, state.maxZones);
      state.settings.zones = state.zones;
    }
    if (changes.hour12) {
      state.hour12 = Boolean(changes.hour12.newValue);
      state.settings.hour12 = state.hour12;
      updateHourFormatButton();
    }
    if (changes.theme) {
      state.theme = changes.theme.newValue || 'system';
      state.settings.theme = state.theme;
      applyTheme();
    }
    render();
  });
}

/**
 * Apply theme to document root.
 */
function applyTheme() {
  const theme = state.theme || 'system';
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.setAttribute('data-theme', theme);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  updateThemeButton();
}

/**
 * Update theme toggle button icon and label.
 */
function updateThemeButton() {
  if (!elements.themeToggle) return;
  const theme = state.theme || 'system';
  const config = {
    system: { icon: 'theme', label: 'Theme: System (click to switch)' },
    light: { icon: 'sun', label: 'Theme: Light (click to switch)' },
    dark: { icon: 'moon', label: 'Theme: Dark (click to switch)' }
  }[theme] || { icon: 'theme', label: 'Theme: System' };

  elements.themeToggle.replaceChildren(createIcon(config.icon));
  elements.themeToggle.setAttribute('aria-label', config.label);
  elements.themeToggle.title = config.label;
}

/**
 * Cycle theme between system -> light -> dark -> system.
 */
function setupThemeToggle() {
  const order = ['system', 'light', 'dark'];
  elements.themeToggle.addEventListener('click', () => {
    const currentAppearance = state.theme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : state.theme;
    let nextIndex = order.indexOf(state.theme);
    let next = state.theme;

    // System can look identical to Light or Dark. Skip that duplicate so
    // every click produces a visible change, regardless of OS appearance.
    for (let i = 0; i < order.length; i += 1) {
      nextIndex = (nextIndex + 1) % order.length;
      next = order[nextIndex];
      const nextAppearance = next === 'system'
        ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
        : next;
      if (nextAppearance !== currentAppearance) break;
    }
    state.theme = next;
    state.settings.theme = next;
    saveSettings({ theme: next });
    applyTheme();
    announce(`Theme set to ${next}`);
  });
}

/**
 * Setup 12h / 24h format toggle.
 */
function setupHourFormatToggle() {
  updateHourFormatButton();
  elements.hourFormatToggle.addEventListener('click', () => {
    state.hour12 = !state.hour12;
    state.settings.hour12 = state.hour12;
    saveSettings({ hour12: state.hour12 });
    updateHourFormatButton();
    render();
    announce(state.hour12 ? 'Switched to 12-hour format' : 'Switched to 24-hour format');
  });
}

function updateHourFormatButton() {
  elements.hourFormatIcon.textContent = state.hour12 ? '12h' : '24h';
  const label = state.hour12 ? '12-hour format (click for 24-hour)' : '24-hour format (click for 12-hour)';
  elements.hourFormatToggle.title = label;
  elements.hourFormatToggle.setAttribute('aria-label', label);
}

/**
 * Setup "Open in tab" button.
 */
function setupOpenInTab() {
  if (!elements.openTabBtn) return;
  if (state.isTabView) {
    elements.openTabBtn.hidden = true;
    return;
  }

  elements.openTabBtn.addEventListener('click', () => {
    const targetUrl = typeof chrome !== 'undefined' && chrome.runtime?.getURL
      ? chrome.runtime.getURL('popup.html?view=tab')
      : 'popup.html?view=tab';

    if (typeof chrome !== 'undefined' && chrome.tabs?.create) {
      chrome.tabs.create({ url: targetUrl });
    } else {
      window.open(targetUrl, '_blank', 'noopener');
    }
  });
}

/**
 * Setup single inline Home zone <select> dropdown (one-click selection).
 */
function setupHomeZoneSelect() {
  const selector = elements.homeZoneSelect;
  if (!selector) return;

  selector.addEventListener('click', () => {
    const opening = elements.homeZonePicker.hidden;
    elements.homeZonePicker.hidden = !opening;
    selector.setAttribute('aria-expanded', String(opening));
    if (opening) {
      elements.homeZoneSearch.value = '';
      renderHomeZoneResults('');
      elements.homeZoneSearch.focus();
    }
  });
  elements.homeZoneSearch.addEventListener('input', () => renderHomeZoneResults(elements.homeZoneSearch.value));
  elements.homeZoneSearch.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeHomeZonePicker();
  });
  elements.homeZoneResults.addEventListener('click', (event) => {
    const option = event.target.closest('[data-zone-value]');
    if (!option) return;
    const val = option.dataset.zoneValue || null;
    closeHomeZonePicker();
    state.settings.homeZoneOverride = val;
    loadHomeZone();
    if (state.zones.includes(state.homeZone)) {
      state.zones = state.zones.filter(z => z !== state.homeZone);
    }
    saveSettings({ homeZoneOverride: val, zones: state.zones });
    render();
    announce(`Home zone changed to ${getZoneDisplayName(state.homeZone)}`);
  });
}

function renderHomeZoneResults(query) {
  const results = elements.homeZoneResults;
  if (!results) return;
  results.replaceChildren();
  const normalizedQuery = query.trim();
  const matches = normalizedQuery ? searchZones(normalizedQuery, state.availableZones) : [];
  const system = document.createElement('button');
  system.type = 'button';
  system.className = 'search-result-item';
  system.dataset.zoneValue = '';
  system.setAttribute('role', 'option');
  system.setAttribute('aria-selected', String(!state.settings.homeZoneOverride));
  const systemLabel = document.createElement('span');
  systemLabel.className = 'search-result-primary';
  const systemZone = normalizeZoneId(state.localZone);
  const systemEntry = cityByZone.get(systemZone) || Array.from(cityByZone.values()).find(item => normalizeZoneId(item.zone) === systemZone);
  const systemCity = document.createElement('span');
  systemCity.className = 'search-result-city';
  systemCity.textContent = `${systemZone === 'Asia/Kolkata' ? 'Kolkata' : (systemEntry?.city || getZoneDisplayName(systemZone))}${systemEntry?.country ? `, ${systemEntry.country}` : ''}`;
  const systemMeta = document.createElement('span');
  systemMeta.className = 'search-result-meta';
  systemMeta.textContent = 'System';
  systemLabel.append(systemCity, systemMeta);
  const systemOffset = document.createElement('span');
  systemOffset.className = 'search-result-offset';
  systemOffset.textContent = formatUtcOffset(getOffsetMinutes(state.localZone, getReferenceDate()));
  system.append(systemLabel, systemOffset);
  results.appendChild(system);

  matches.forEach((match) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'search-result-item';
    item.dataset.zoneValue = match.zone;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', String(normalizeZoneId(state.settings.homeZoneOverride || '') === normalizeZoneId(match.zone)));
    const primary = document.createElement('span');
    primary.className = 'search-result-primary';
    const city = document.createElement('span');
    city.className = 'search-result-city';
    city.textContent = match.city;
    const meta = document.createElement('span');
    meta.className = 'search-result-meta';
    const canonicalMatchZone = normalizeZoneId(match.zone);
    meta.textContent = match.country && match.country !== 'Unknown' ? `${match.country} · ${canonicalMatchZone}` : canonicalMatchZone;
    const offset = document.createElement('span');
    offset.className = 'search-result-offset';
    offset.textContent = formatUtcOffset(getOffsetMinutes(match.zone, getReferenceDate()));
    primary.append(city, meta);
    item.append(primary, offset);
    results.appendChild(item);
  });
  if (normalizedQuery && matches.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'search-result-no-results';
    empty.textContent = 'No matching zone. Try a city or time zone name.';
    results.appendChild(empty);
  }
}

function closeHomeZonePicker() {
  elements.homeZonePicker.hidden = true;
  elements.homeZoneSelect.setAttribute('aria-expanded', 'false');
}

/**
 * Load active home zone from override or system local zone.
 */
function loadHomeZone() {
  if (isValidZone(state.settings.homeZoneOverride)) {
    state.homeZone = state.settings.homeZoneOverride;
  } else {
    state.homeZone = state.localZone || 'UTC';
  }
  if (elements.homeZoneSelect) {
    const isSystem = !state.settings.homeZoneOverride || !isValidZone(state.settings.homeZoneOverride);
    const canonicalZone = normalizeZoneId(state.homeZone);
    const entry = cityByZone.get(canonicalZone);
    const normalizedEntry = entry || Array.from(cityByZone.values()).find(item => normalizeZoneId(item.zone) === canonicalZone);
    const city = canonicalZone === 'Asia/Kolkata' ? 'Kolkata' : (normalizedEntry?.city || getZoneDisplayName(canonicalZone));
    const country = canonicalZone === 'Asia/Kolkata' ? 'India' : normalizedEntry?.country;
    let abbreviation = '';
    try {
      abbreviation = new Intl.DateTimeFormat('en-IN', { timeZone: state.homeZone, timeZoneName: 'short' })
        .formatToParts(new Date()).find(part => part.type === 'timeZoneName')?.value || '';
    } catch {
      // Keep the city and country label if an abbreviation is unavailable.
    }
    elements.homeZoneSelect.replaceChildren();
    const label = document.createElement('span');
    label.textContent = `${city}${country ? `, ${country}` : ''}${abbreviation ? ` (${abbreviation})` : ''}`;
    elements.homeZoneSelect.appendChild(label);
    if (isSystem) {
      const hint = document.createElement('small');
      hint.className = 'home-system-hint';
      hint.textContent = 'System';
      elements.homeZoneSelect.appendChild(hint);
    }
    elements.homeZoneSelect.title = state.homeZone;
  }
}

/**
 * Compute reference Date for current mode (live vs custom).
 * @returns {Date}
 */
function getReferenceDate() {
  if (state.customTime) {
    return zonedTimeToDate(
      state.customTime.year,
      state.customTime.month,
      state.customTime.day,
      state.customTime.hour,
      state.customTime.minute,
      state.homeZone
    );
  }
  return new Date();
}

/**
 * Show inline toast below the picker and announce to screen readers.
 * @param {string} message
 */
function showPickerToast(message) {
  if (!elements.pickerToast) return;
  if (state.toastTimerId) {
    clearTimeout(state.toastTimerId);
  }
  elements.pickerToast.textContent = message;
  elements.pickerToast.hidden = false;
  announce(message);

  state.toastTimerId = setTimeout(() => {
    elements.pickerToast.hidden = true;
    elements.pickerToast.textContent = '';
    state.toastTimerId = null;
  }, 2500);
}

/**
 * Setup "+ Add time zone" button and close picker button.
 */
function setupAddButton() {
  elements.addButton.addEventListener('click', () => {
    if (state.zones.length >= state.maxZones) {
      showPickerToast('Maximum 6 zones reached');
      return;
    }

    const isOpen = !elements.addPicker.hidden;
    if (isOpen) {
      closePicker();
      return;
    }

    elements.addPicker.hidden = false;
    elements.searchInput.value = '';
    state.activeSearchIndex = -1;
    state.currentMatches = [];
    elements.searchResults.replaceChildren();
    elements.searchInput.focus();
    elements.addPicker.scrollIntoView({ block: 'nearest' });
  });

  elements.closePickerBtn.addEventListener('click', () => {
    closePicker();
    elements.addButton.focus();
  });
}

function closePicker() {
  elements.addPicker.hidden = true;
  elements.searchInput.value = '';
  elements.searchResults.replaceChildren();
  state.activeSearchIndex = -1;
  state.currentMatches = [];
}

/**
 * Render search result rows safely using DOM APIs.
 */
function renderSearchResults(matches) {
  state.currentMatches = matches;
  state.activeSearchIndex = matches.length > 0 ? 0 : -1;
  elements.searchResults.replaceChildren();

  if (matches.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'search-result-no-results';
    empty.textContent = 'No matching zone. Try a city or country name.';
    elements.searchResults.appendChild(empty);
    return;
  }

  const now = getReferenceDate();
  matches.forEach((match, index) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'search-result-item';
    item.id = `search-option-${index}`;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', String(index === 0));
    if (index === 0) {
      item.classList.add('active');
    }

    const primary = document.createElement('span');
    primary.className = 'search-result-primary';

    const citySpan = document.createElement('span');
    citySpan.className = 'search-result-city';
    citySpan.textContent = match.city;

    const metaSpan = document.createElement('span');
    metaSpan.className = 'search-result-meta';
    metaSpan.textContent = match.country && match.country !== 'Unknown'
      ? `${match.country} · ${match.zone}`
      : match.zone;

    primary.appendChild(citySpan);
    primary.appendChild(metaSpan);

    const offsetSpan = document.createElement('span');
    offsetSpan.className = 'search-result-offset';
    offsetSpan.textContent = formatUtcOffset(getOffsetMinutes(match.zone, now));

    item.appendChild(primary);
    item.appendChild(offsetSpan);

    item.addEventListener('click', () => {
      addZone(match.zone, match.city);
    });

    item.addEventListener('mouseenter', () => {
      setActiveSearchIndex(index);
    });

    elements.searchResults.appendChild(item);
  });
}

function setActiveSearchIndex(nextIndex) {
  const items = elements.searchResults.querySelectorAll('.search-result-item');
  if (items.length === 0) return;

  const clamped = ((nextIndex % items.length) + items.length) % items.length;
  state.activeSearchIndex = clamped;

  items.forEach((item, idx) => {
    const isActive = idx === clamped;
    item.classList.toggle('active', isActive);
    item.setAttribute('aria-selected', String(isActive));
  });

  const activeItem = items[clamped];
  if (activeItem) {
    elements.searchInput.setAttribute('aria-activedescendant', activeItem.id);
    activeItem.scrollIntoView({ block: 'nearest' });
  }
}

/**
 * Setup search input & keyboard navigation.
 */
function setupSearch() {
  elements.searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    if (!query) {
      state.currentMatches = [];
      state.activeSearchIndex = -1;
      elements.searchResults.replaceChildren();
      elements.searchInput.removeAttribute('aria-activedescendant');
      return;
    }

    const matches = searchZones(query, state.availableZones);
    renderSearchResults(matches);
  });

  elements.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (state.currentMatches.length > 0) {
        setActiveSearchIndex(state.activeSearchIndex + 1);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (state.currentMatches.length > 0) {
        setActiveSearchIndex(state.activeSearchIndex - 1);
      }
    } else if (e.key === 'Enter') {
      if (state.currentMatches.length > 0 && state.activeSearchIndex >= 0) {
        e.preventDefault();
        const match = state.currentMatches[state.activeSearchIndex];
        if (match) {
          addZone(match.zone, match.city);
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePicker();
      elements.addButton.focus();
    }
  });
}

/**
 * Setup Now button.
 */
function setupNowButton() {
  elements.nowButton.addEventListener('click', () => {
    state.isLiveMode = true;
    state.customTime = null;
    syncCustomInputsToDate(new Date());
    updateNowButtonState();
    startLiveMode();
    render();
    announce('Live mode enabled');
  });
}

function updateNowButtonState() {
  const isCustom = !state.isLiveMode && Boolean(state.customTime);
  elements.nowButton.dataset.mode = isCustom ? 'custom' : 'live';
  elements.nowButton.setAttribute('aria-pressed', String(!isCustom));
  elements.nowButton.textContent = 'Now';
}

function syncCustomInputsToDate(date) {
  const { dateStr, timeStr } = formatWallClockInputs(date, state.homeZone);
  if (document.activeElement !== elements.timeInput && timeStr) {
    elements.timeInput.value = timeStr;
  }
  if (document.activeElement !== elements.dateInput && dateStr) {
    elements.dateInput.value = dateStr;
  }
}

/**
 * Setup custom time & date inputs.
 * Editing either input switches from live mode into custom time mode.
 */
function setupCustomInputs() {
  const handleCustomChange = () => {
    let timeVal = elements.timeInput.value;
    let dateVal = elements.dateInput.value;

    const nowWall = formatWallClockInputs(new Date(), state.homeZone);
    if (!timeVal) timeVal = nowWall.timeStr;
    if (!dateVal) dateVal = nowWall.dateStr;

    const timeParts = timeVal.split(':');
    const dateParts = dateVal.split('-');
    if (timeParts.length < 2 || dateParts.length !== 3) return;

    const hour = parseInt(timeParts[0], 10);
    const minute = parseInt(timeParts[1], 10);
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1;
    const day = parseInt(dateParts[2], 10);

    if ([hour, minute, year, month, day].some(Number.isNaN)) return;

    state.isLiveMode = false;
    stopLiveMode();
    state.customTime = { year, month, day, hour, minute };
    if (!elements.timeInput.value) elements.timeInput.value = timeVal;
    if (!elements.dateInput.value) elements.dateInput.value = dateVal;

    updateNowButtonState();
    render();
  };

  elements.timeInput.addEventListener('input', handleCustomChange);
  elements.dateInput.addEventListener('change', handleCustomChange);
  elements.customTimeToggle.addEventListener('click', () => {
    const opening = elements.customTimePanel.hidden;
    elements.customTimePanel.hidden = !opening;
    elements.customTimeToggle.setAttribute('aria-expanded', String(opening));
  });
}

/**
 * Close open card menus on outside click or Escape.
 */
function setupGlobalDismiss() {
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.home-select-wrap')) {
      closeHomeZonePicker();
    }
    if (!e.target.closest('.card-actions')) {
      closeAllCardMenus();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeHomeZonePicker();
      closeAllCardMenus();
    }
  });
}

function closeAllCardMenus() {
  elements.zonesContainer.querySelectorAll('.card-more-menu:not([hidden])').forEach(menu => {
    menu.hidden = true;
    menu.classList.remove('open-up');
    const btn = menu.parentElement?.querySelector('.more-btn');
    btn?.setAttribute('aria-expanded', 'false');
    menu.closest('.comparison-card')?.classList.remove('menu-open');
  });
}

/**
 * Add a comparison time zone.
 * @param {string} zone
 * @param {string} [displayName]
 */
function addZone(zone, displayName = getZoneDisplayName(zone)) {
  if (state.zones.length >= state.maxZones) {
    showPickerToast('Maximum 6 zones reached');
    return;
  }

  if (zone === state.homeZone) {
    showPickerToast(`${displayName} is already your home zone`);
    return;
  }

  if (state.zones.includes(zone)) {
    showPickerToast(`${displayName} is already added`);
    return;
  }

  state.zones.push(zone);
  state.lastAddedZone = zone;
  state.settings.zones = [...state.zones];
  saveSettings({ zones: state.zones });

  closePicker();
  render();
  announce(`Added ${displayName}`);
}

/**
 * Remove a comparison time zone with exit animation.
 * @param {string} zone
 * @param {HTMLElement} [cardEl]
 */
function removeZone(zone, cardEl) {
  const index = state.zones.indexOf(zone);
  if (index === -1) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finalizeRemove = () => {
    const currentIndex = state.zones.indexOf(zone);
    if (currentIndex !== -1) {
      state.zones.splice(currentIndex, 1);
      state.settings.zones = [...state.zones];
      saveSettings({ zones: state.zones });
    }
    render();
    announce(`Removed ${getZoneDisplayName(zone)}`);
  };

  if (cardEl && !prefersReducedMotion) {
    cardEl.classList.add('card-removing');
    cardEl.addEventListener('animationend', finalizeRemove, { once: true });
    setTimeout(finalizeRemove, 220);
  } else {
    finalizeRemove();
  }
}

/**
 * Swap a comparison zone with the home zone.
 * @param {string} zone
 */
function swapHomeZone(zone) {
  const oldHome = state.homeZone;
  if (zone === oldHome) return;

  const idx = state.zones.indexOf(zone);
  if (idx !== -1) {
    state.zones.splice(idx, 1, oldHome);
  } else if (!state.zones.includes(oldHome)) {
    state.zones.unshift(oldHome);
  }

  state.settings.homeZoneOverride = zone;
  state.settings.zones = [...state.zones];
  loadHomeZone();
  saveSettings({ homeZoneOverride: zone, zones: state.zones });

  render();
  announce(`Home zone changed to ${getZoneDisplayName(zone)}`);
}

/**
 * Copy formatted conversion text for a zone and briefly show check feedback.
 * @param {string} zone
 * @param {HTMLElement} [cardEl]
 */
async function copyTimeToClipboard(zone, cardEl) {
  try {
    const refDate = getReferenceDate();
    const showSeconds = state.isLiveMode && !state.customTime;
    const homeTime = formatTime(refDate, state.homeZone, state.hour12, showSeconds);
    const targetTime = formatTime(refDate, zone, state.hour12, showSeconds);
    const targetDateStr = formatDate(refDate, zone);
    const city = getZoneDisplayName(zone);

    const text = `${targetTime} ${city} (${zone}) = ${homeTime} ${state.homeZone} · ${targetDateStr}`;
    await navigator.clipboard?.writeText(text);

    const moreBtn = cardEl?.querySelector('.more-btn');
    if (moreBtn) {
      moreBtn.replaceChildren(createIcon('check'));
      setTimeout(() => {
        if (moreBtn.isConnected) {
          moreBtn.replaceChildren(createIcon('more'));
        }
      }, 1200);
    }
    announce(`Copied time for ${city}`);
  } catch (error) {
    console.error('Failed to copy:', error);
  }
}

/**
 * Reorder a zone up or down.
 * @param {string} zone
 * @param {'up'|'down'} direction
 */
function reorderZone(zone, direction) {
  const index = state.zones.indexOf(zone);
  if (index === -1) return;

  const newIndex = direction === 'up' ? index - 1 : index + 1;
  if (newIndex < 0 || newIndex >= state.zones.length) return;

  const [moved] = state.zones.splice(index, 1);
  state.zones.splice(newIndex, 0, moved);

  state.settings.zones = [...state.zones];
  saveSettings({ zones: state.zones });

  render();
  announce(`Moved ${getZoneDisplayName(zone)} ${direction}`);
}

/**
 * Main render function.
 */
function render() {
  renderHomeCard();
  renderZones();
  renderCustomControls();
  updateAddButton();
}

/**
 * Render home card values.
 */
function renderHomeCard() {
  const homeDate = getReferenceDate();
  const showSeconds = true;
  const homeOffset = getOffsetMinutes(state.homeZone, homeDate);
  const { main, period } = formatTimeParts(homeDate, state.homeZone, state.hour12, showSeconds);

  elements.homeTime.textContent = main;
  if (period) {
    elements.homePeriod.textContent = period;
    elements.homePeriod.hidden = false;
  } else {
    elements.homePeriod.textContent = '';
    elements.homePeriod.hidden = true;
  }
  elements.homeDate.textContent = formatDate(homeDate, state.homeZone);
  if (elements.homeUtc) {
    elements.homeUtc.textContent = formatUtcOffset(homeOffset);
  }
}

/**
 * Update live text inside an existing comparison card without rebuilding DOM.
 * @param {HTMLElement} card
 * @param {string} zone
 * @param {Date} refDate
 */
function updateCardContent(card, zone, refDate) {
  const showSeconds = true;
  const { main, period } = formatTimeParts(refDate, zone, state.hour12, showSeconds);
  const timeEl = card.querySelector('.comparison-time');
  const periodEl = card.querySelector('.comparison-time-row .time-period');
  const dateEl = card.querySelector('.date-pill');
  const dayPill = card.querySelector('.day-pill');
  const utcBadge = card.querySelector('.utc-badge');
  const dstBadge = card.querySelector('.dst-badge');
  const offsetEl = card.querySelector('.comparison-offset');

  if (timeEl) timeEl.textContent = main;
  if (periodEl) {
    periodEl.textContent = period;
    periodEl.hidden = !period;
  }
  if (dateEl) dateEl.textContent = formatDate(refDate, zone);
  if (dateEl) {
    dateEl.hidden = getZoneCalendarDate(zone, refDate) === getZoneCalendarDate(state.homeZone, refDate);
  }

  const dayRelation = getDayRelationSimplified(refDate, zone, refDate, state.homeZone);
  if (dayPill) {
    dayPill.className = 'pill day-pill ' + (dayRelation === 1 ? 'day-tomorrow' : dayRelation === -1 ? 'day-yesterday' : 'day-today');
    dayPill.textContent = dayRelation === 1 ? 'Tomorrow' : dayRelation === -1 ? 'Yesterday' : 'Today';
  }

  const zoneOffset = getOffsetMinutes(zone, refDate);
  const homeOffset = getOffsetMinutes(state.homeZone, refDate);
  const diffMinutes = zoneOffset - homeOffset;

  if (utcBadge) utcBadge.textContent = formatUtcOffset(zoneOffset);
  if (dstBadge) dstBadge.hidden = !isDST(zone, refDate);

  if (offsetEl) {
    offsetEl.replaceChildren();
    if (diffMinutes !== 0) {
      const dirSpan = document.createElement('span');
      dirSpan.className = `offset-dir ${diffMinutes > 0 ? 'offset-ahead' : 'offset-behind'}`;
      dirSpan.appendChild(createIcon(diffMinutes > 0 ? 'arrow-up' : 'arrow-down'));
      offsetEl.appendChild(dirSpan);
    }
    const textSpan = document.createElement('span');
    textSpan.textContent = describeOffset(diffMinutes);
    offsetEl.appendChild(textSpan);
  }
}

/**
 * Create a simple comparison card with top-right ⋯ actions menu and × remove button.
 */
function createComparisonCard(zone, index, total, refDate) {
  const city = getZoneDisplayName(zone);
  const card = document.createElement('article');
  card.className = 'comparison-card';
  card.dataset.cardZone = zone;

  if (state.lastAddedZone === zone) {
    card.classList.add('card-entering');
    state.lastAddedZone = null;
  }

  // Header
  const header = document.createElement('div');
  header.className = 'comparison-card-header';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'comparison-title-group';

  const cityEl = document.createElement('span');
  cityEl.className = 'comparison-city';
  cityEl.textContent = city;
  requestAnimationFrame(() => {
    if (cityEl.scrollWidth > cityEl.clientWidth) {
      cityEl.title = city;
    } else {
      cityEl.removeAttribute('title');
    }
  });

  const zoneEl = document.createElement('span');
  zoneEl.className = 'comparison-zone';
  zoneEl.textContent = zone;

  titleGroup.appendChild(cityEl);
  titleGroup.appendChild(zoneEl);

  // Top-right actions: [⋯] and [×]
  const actions = document.createElement('div');
  actions.className = 'card-actions';

  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.className = 'icon-button more-btn';
  moreBtn.setAttribute('aria-label', `Actions for ${city}`);
  moreBtn.setAttribute('aria-haspopup', 'menu');
  moreBtn.setAttribute('aria-expanded', 'false');
  moreBtn.title = 'More actions';
  moreBtn.appendChild(createIcon('more'));

  const moreMenu = document.createElement('div');
  moreMenu.className = 'card-more-menu';
  moreMenu.setAttribute('role', 'menu');
  moreMenu.hidden = true;

  const makeMenuItem = (iconName, text, onClick, opts = {}) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `card-menu-item${opts.danger ? ' danger-menu-item' : ''}`;
    item.setAttribute('role', 'menuitem');
    item.disabled = Boolean(opts.disabled);
    item.appendChild(createIcon(iconName));
    const span = document.createElement('span');
    span.textContent = text;
    item.appendChild(span);
    item.addEventListener('click', () => {
      closeAllCardMenus();
      onClick();
    });
    return item;
  };

  moreMenu.appendChild(makeMenuItem('copy', 'Copy time', () => copyTimeToClipboard(zone, card)));
  moreMenu.appendChild(makeMenuItem('swap', 'Make home zone', () => swapHomeZone(zone)));
  moreMenu.appendChild(makeMenuItem('reorder-up', 'Move up', () => reorderZone(zone, 'up'), { disabled: index === 0 }));
  moreMenu.appendChild(makeMenuItem('reorder-down', 'Move down', () => reorderZone(zone, 'down'), { disabled: index === total - 1 }));
  moreMenu.appendChild(makeMenuItem('close', 'Remove', () => removeZone(zone, card), { danger: true }));

  moreBtn.addEventListener('click', () => {
    const willOpen = moreMenu.hidden;
    closeAllCardMenus();
    moreMenu.hidden = !willOpen;
    moreBtn.setAttribute('aria-expanded', String(willOpen));
    card.classList.toggle('menu-open', willOpen);
    if (willOpen) {
      const btnRect = moreBtn.getBoundingClientRect();
      const menuHeight = moreMenu.offsetHeight || 200;
      const addTop = elements.addSection?.getBoundingClientRect().top ?? window.innerHeight;
      const availableBelow = Math.min(window.innerHeight, addTop) - btnRect.bottom;
      moreMenu.classList.toggle('open-up', availableBelow < menuHeight + 8 && btnRect.top > menuHeight);
    }
  });

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'icon-button remove-btn danger-btn';
  removeBtn.setAttribute('aria-label', `Remove ${city}`);
  removeBtn.title = `Remove ${city}`;
  removeBtn.appendChild(createIcon('close'));
  removeBtn.addEventListener('click', () => removeZone(zone, card));

  actions.appendChild(moreBtn);
  actions.appendChild(removeBtn);
  actions.appendChild(moreMenu);

  header.appendChild(titleGroup);
  header.appendChild(actions);

  // Time row
  const timeRow = document.createElement('div');
  timeRow.className = 'comparison-time-row';
  const timeEl = document.createElement('span');
  timeEl.className = 'comparison-time';
  const periodEl = document.createElement('span');
  periodEl.className = 'time-period';
  timeRow.appendChild(timeEl);
  timeRow.appendChild(periodEl);

  // Badges (single row: date, day tag, UTC offset, DST)
  const badges = document.createElement('div');
  badges.className = 'comparison-badges';

  const datePill = document.createElement('span');
  datePill.className = 'pill date-pill';

  const dayPill = document.createElement('span');
  dayPill.className = 'pill day-pill';

  const utcBadge = document.createElement('span');
  utcBadge.className = 'pill utc-badge';

  const dstBadge = document.createElement('span');
  dstBadge.className = 'pill dst-badge';
  dstBadge.appendChild(createIcon('sun'));
  const dstText = document.createElement('span');
  dstText.textContent = 'DST';
  dstBadge.appendChild(dstText);

  badges.appendChild(dayPill);
  badges.appendChild(datePill);
  badges.appendChild(utcBadge);
  badges.appendChild(dstBadge);

  // Offset line
  const offsetEl = document.createElement('div');
  offsetEl.className = 'comparison-offset';

  card.appendChild(header);
  card.appendChild(timeRow);
  card.appendChild(badges);
  card.appendChild(offsetEl);

  updateCardContent(card, zone, refDate);
  return card;
}

/**
 * Render all comparison zone cards or empty state.
 */
function renderZones() {
  const container = elements.zonesContainer;
  container.replaceChildren();

  if (state.zones.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.appendChild(createIcon('globe'));
    const text = document.createElement('p');
    text.textContent = 'Tap + to compare another time zone';
    empty.appendChild(text);
    container.appendChild(empty);
    return;
  }

  const refDate = getReferenceDate();
  state.zones.forEach((zone, idx) => {
    container.appendChild(createComparisonCard(zone, idx, state.zones.length, refDate));
  });
}

/**
 * Render custom time controls state.
 */
function renderCustomControls() {
  if (state.customTime) {
    const hh = String(state.customTime.hour).padStart(2, '0');
    const mm = String(state.customTime.minute).padStart(2, '0');
    const mo = String(state.customTime.month + 1).padStart(2, '0');
    const dd = String(state.customTime.day).padStart(2, '0');
    elements.timeInput.value = `${hh}:${mm}`;
    elements.dateInput.value = `${state.customTime.year}-${mo}-${dd}`;
  } else {
    syncCustomInputsToDate(new Date());
  }
  updateNowButtonState();
}

/**
 * Update "+ Add time zone" button disabled & tooltip state.
 */
function updateAddButton() {
  const atLimit = state.zones.length >= state.maxZones;
  elements.addButton.disabled = atLimit;
  elements.addButton.title = atLimit ? 'Maximum 6 zones' : 'Add time zone';
  if (elements.addTooltip) {
    elements.addTooltip.textContent = 'Maximum 6 zones';
  }
}

/**
 * Announce a message to screen readers via aria-live region.
 * @param {string} message
 */
function announce(message) {
  if (!elements.ariaLive) return;
  elements.ariaLive.textContent = '';
  setTimeout(() => {
    elements.ariaLive.textContent = message;
  }, 50);
}

/**
 * Stop live clock updates.
 */
function stopLiveMode() {
  if (state.tickTimeoutId) {
    clearTimeout(state.tickTimeoutId);
    state.tickTimeoutId = null;
  }
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

/**
 * Update live clock values in place without rebuilding DOM.
 */
function tickLiveClock() {
  if (!state.isLiveMode || state.customTime) return;
  const now = new Date();
  renderHomeCard();
  syncCustomInputsToDate(now);
  elements.zonesContainer.querySelectorAll('[data-card-zone]').forEach(card => {
    updateCardContent(card, card.dataset.cardZone, now);
  });
}

/**
 * Start live clock timer aligned to second boundary.
 */
function startLiveMode() {
  stopLiveMode();
  if (!state.isLiveMode) return;

  const now = new Date();
  const delay = 1000 - (now.getMilliseconds() % 1000);

  state.tickTimeoutId = setTimeout(() => {
    tickLiveClock();
    state.timerId = setInterval(tickLiveClock, 1000);
  }, delay);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopLiveMode();
  } else if (state.isLiveMode) {
    tickLiveClock();
    startLiveMode();
  }
});

window.addEventListener('beforeunload', () => {
  stopLiveMode();
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

export { init };
