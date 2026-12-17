/**
 * Storage wrapper for chrome.storage.sync
 * Handles persistence with defaults and validation
 */

const STORAGE_KEY = 'tzSettings';

// Default settings
const DEFAULT_SETTINGS = {
  homeZoneOverride: null,      // null = use auto-detected zone
  zones: [],                   // ordered array, max 6, no duplicates
  hour12: true,                // 12-hour time format
  theme: 'system',             // 'system' | 'light' | 'dark'
  workStart: 9,                // used by overlap view
  workEnd: 18,                 // used by overlap view
  timezoneList: []             // Cached list of all zones
};

let pendingPartial = {};
let saveTimer = null;
let pendingResolvers = [];
let cachedZones = null;

function readStorage(key) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      chrome.storage.sync.get(key, (result) => {
        resolve(result || {});
      });
      return;
    }
    try {
      const raw = globalThis.localStorage?.getItem(key);
      resolve(raw ? { [key]: JSON.parse(raw) } : {});
    } catch {
      resolve({});
    }
  });
}

function writeStorage(obj) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage?.sync) {
      chrome.storage.sync.set(obj, () => resolve());
      return;
    }
    try {
      for (const [k, v] of Object.entries(obj)) {
        globalThis.localStorage?.setItem(k, JSON.stringify(v));
      }
    } catch {
      // Ignore storage errors outside extension context
    }
    resolve();
  });
}

/**
 * Load settings from storage and merge with defaults
 * @returns {Promise<Object>} Merged settings object
 */
export async function loadSettings() {
  let settings = { ...DEFAULT_SETTINGS };
  let savedSettings = null;

  try {
    const result = await readStorage(STORAGE_KEY);
    savedSettings = result[STORAGE_KEY] || null;
  } catch (error) {
    console.warn('Storage unavailable, using defaults:', error);
  }

  // Only merge if we got saved settings
  if (savedSettings && typeof savedSettings === 'object') {
    const validatedZones = Array.isArray(savedSettings.zones)
      ? Array.from(new Set(savedSettings.zones.filter(Boolean)))
      : [];

    settings = {
      ...DEFAULT_SETTINGS,
      ...savedSettings,
      zones: validatedZones.slice(0, 6) // Enforce max 6 zones
    };
  }

  settings.timezoneList = settings.timezoneList || [];
  return settings;
}

/**
 * Save settings to storage with coalesced debounce
 * @param {Object} partial - Settings to save (partial update)
 * @returns {Promise<void>}
 */
export function saveSettings(partial = {}) {
  pendingPartial = { ...pendingPartial, ...partial };
  if (saveTimer) {
    clearTimeout(saveTimer);
  }

  return new Promise((resolve) => {
    pendingResolvers.push(resolve);
    saveTimer = setTimeout(async () => {
      const toMerge = pendingPartial;
      const resolvers = pendingResolvers;
      pendingPartial = {};
      pendingResolvers = [];
      saveTimer = null;

      try {
        const settings = await loadSettings();
        const update = { ...settings, ...toMerge };
        if (!Array.isArray(update.zones)) {
          update.zones = [];
        }
        update.zones = Array.from(new Set(update.zones.filter(Boolean))).slice(0, 6);
        await writeStorage({ [STORAGE_KEY]: update });
      } catch (error) {
        console.warn('Failed to save settings:', error);
      } finally {
        resolvers.forEach(fn => fn());
      }
    }, 80);
  });
}

/**
 * Clear all settings and restore defaults
 * @returns {Promise<void>}
 */
export async function clearSettings() {
  try {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      return;
    }

    const settings = { ...DEFAULT_SETTINGS };
    // Preserve timezoneList for reference
    const currentSettings = await loadSettings();
    settings.timezoneList = currentSettings.timezoneList;

    await chrome.storage.sync.set({ [STORAGE_KEY]: settings });
  } catch (error) {
    console.warn('Failed to clear settings:', error);
  }
}

/**
 * Get a specific setting value
 * @param {string} key - Setting key
 * @param {*} defaultValue - Default value if not found
 * @returns {*} Setting value
 */
export function getSetting(key, defaultValue = undefined) {
  try {
    if (typeof chrome === 'undefined' || !chrome.storage) {
      return defaultValue;
    }

    chrome.storage.sync.get([key], (result) => {
      return result[key] !== undefined ? result[key] : defaultValue;
    });
  } catch (error) {
    console.warn(`Failed to get setting ${key}:`, error);
    return defaultValue;
  }
}

/**
 * Watch for storage changes
 * @param {function} callback - Callback to invoke on change
 * @returns {function} Unsubscribe function
 */
export function watchStorage(callback) {
  if (typeof chrome === 'undefined' || !chrome.storage?.onChanged) {
    return () => {};
  }

  const listener = (changes, area) => {
    if (area !== 'sync' || !changes[STORAGE_KEY]) return;
    const oldVal = changes[STORAGE_KEY].oldValue || {};
    const newVal = changes[STORAGE_KEY].newValue || {};
    const fieldChanges = {};

    for (const key of new Set([...Object.keys(oldVal), ...Object.keys(newVal)])) {
      if (JSON.stringify(oldVal[key]) !== JSON.stringify(newVal[key])) {
        fieldChanges[key] = { oldValue: oldVal[key], newValue: newVal[key] };
      }
    }

    if (Object.keys(fieldChanges).length > 0) {
      callback(fieldChanges);
    }
  };

  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

/**
 * Validate zones against the list of available zones
 * @param {string[]} zones - Zones to validate
 * @param {string[]} availableZones - List of available zones
 * @returns {string[]} Valid zones
 */
export function validateZones(zones, availableZones) {
  if (!Array.isArray(zones)) {
    return [];
  }

  const zoneMap = new Set(availableZones || []);
  return zones.filter(zone => {
    if (typeof zone !== 'string' || !zone) return false;
    if (zoneMap.has(zone)) return true;
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  });
}

/**
 * Get available time zones (cached)
 * @returns {Promise<string[]>} Array of available zones
 */
export async function getAvailableZones() {
  try {
    if (cachedZones && cachedZones.length > 0) {
      return cachedZones;
    }

    const allZones = Intl.supportedValuesOf?.('timeZone') || [];
    if (!Array.isArray(allZones)) {
      return [];
    }

    cachedZones = allZones;
    return allZones;
  } catch (error) {
    console.warn('Failed to get available zones:', error);
    return [];
  }
}
