/**
 * City Data Search Index
 * Contains city names, countries, time zones, and common aliases
 * Supports searching by city name, country, IANA ID, and abbreviations
 */

/**
 * City search index entries
 * Each entry has: city, country, zone, aliases
 * The fallback index includes all raw IANA zones not explicitly covered
 */

export const cityData = [
  // North America
  { city: 'New York', country: 'United States', zone: 'America/New_York', aliases: ['ny', 'newyork', 'est', 'edt', 'northeast', 'eastern'] },
  { city: 'Los Angeles', country: 'United States', zone: 'America/Los_Angeles', aliases: ['la', 'lax', 'pst', 'pdt', 'pacific'] },
  { city: 'Chicago', country: 'United States', zone: 'America/Chicago', aliases: ['chicago', 'mid', 'cst', 'cdt', 'central'] },
  { city: 'Denver', country: 'United States', zone: 'America/Denver', aliases: ['den', 'dst', 'mst', 'mdt', 'mountain'] },
  { city: 'Phoenix', country: 'United States', zone: 'America/Phoenix', aliases: ['phx', 'west', 'mst'] },
  { city: 'San Francisco', country: 'United States', zone: 'America/Los_Angeles', aliases: ['sf', 'sfo', 'pacific'] },
  { city: 'Seattle', country: 'United States', zone: 'America/Los_Angeles', aliases: ['sea', 'seaTac', 'pacific'] },
  { city: 'Miami', country: 'United States', zone: 'America/New_York', aliases: ['mia', 'miami', 'eastern'] },
  { city: 'Houston', country: 'United States', zone: 'America/Chicago', aliases: ['houston', 'hobby', 'central'] },
  { city: 'Atlanta', country: 'United States', zone: 'America/New_York', aliases: ['atl', 'atlanta', 'eastern'] },
  { city: 'Boston', country: 'United States', zone: 'America/New_York', aliases: ['bos', 'boston', 'eastern'] },
  { city: 'Las Vegas', country: 'United States', zone: 'America/Los_Angeles', aliases: ['las', 'lv', 'pacific'] },
  { city: 'Dallas', country: 'United States', zone: 'America/Chicago', aliases: ['dallas', 'dus', 'central'] },
  { city: 'Philadelphia', country: 'United States', zone: 'America/New_York', aliases: ['philly', 'pdx', 'eastern'] },
  { city: 'Toronto', country: 'Canada', zone: 'America/Toronto', aliases: ['tor', 'yvr', 'eastern'] },
  { city: 'Vancouver', country: 'Canada', zone: 'America/Vancouver', aliases: ['van', 'yvr', 'pacific'] },
  { city: 'Montreal', country: 'Canada', zone: 'America/Montreal', aliases: ['montreal', 'yul', 'eastern'] },
  { city: 'Calgary', country: 'Canada', zone: 'America/Edmonton', aliases: ['calg', 'YYC', 'mountain'] },
  { city: 'Edmonton', country: 'Canada', zone: 'America/Edmonton', aliases: ['edm', 'yeg', 'mountain'] },
  { city: 'Ottawa', country: 'Canada', zone: 'America/Toronto', aliases: ['ottawa', 'YOW', 'eastern'] },
  { city: 'Mexico City', country: 'Mexico', zone: 'America/Mexico_City', aliases: ['mexico', 'mex', 'mexico-city', 'central'] },
  { city: 'Guadalajara', country: 'Mexico', zone: 'America/Mexico_City', aliases: ['gdl', 'guadalajara', 'central'] },
  { city: 'Monterrey', country: 'Mexico', zone: 'America/Monterrey', aliases: ['mty', 'monterrey'] },
  { city: 'Cancun', country: 'Mexico', zone: 'America/Cancun', aliases: ['cun', 'cancun'] },

  // South America
  { city: 'São Paulo', country: 'Brazil', zone: 'America/Sao_Paulo', aliases: ['sp', 'saopaulo', 'spc', 'brasilia'] },
  { city: 'Rio de Janeiro', country: 'Brazil', zone: 'America/Sao_Paulo', aliases: ['rio', 'gig', 'brasilia'] },
  { city: 'Buenos Aires', country: 'Argentina', zone: 'America/Argentina/Buenos_Aires', aliases: ['buenosaires', 'aer', 'argentina'] },
  { city: 'Santiago', country: 'Chile', zone: 'America/Santiago', aliases: ['santiago', 'scl', 'chile'] },
  { city: 'Lima', country: 'Peru', zone: 'America/Lima', aliases: ['lima', 'lim', 'peru'] },
  { city: 'Bogotá', country: 'Colombia', zone: 'America/Bogota', aliases: ['bogota', 'bog', 'bogota', 'colombia'] },
  { city: 'Caracas', country: 'Venezuela', zone: 'America/Caracas', aliases: ['caracas', 'cci', 'venezuela'] },
  { city: 'Quito', country: 'Ecuador', zone: 'America/Guayaquil', aliases: ['quito', 'uime', 'ecuador'] },

  // Europe
  { city: 'London', country: 'United Kingdom', zone: 'Europe/London', aliases: ['london', 'lhr', 'uk', 'gmt', 'bst'] },
  { city: 'Dublin', country: 'Ireland', zone: 'Europe/Dublin', aliases: ['dublin', 'dub', 'ireland', 'ist'] },
  { city: 'Paris', country: 'France', zone: 'Europe/Paris', aliases: ['paris', 'cdg', 'france', 'cet', 'cest'] },
  { city: 'Berlin', country: 'Germany', zone: 'Europe/Berlin', aliases: ['berlin', 'ber', 'berlin', 'cet', 'cest'] },
  { city: 'Madrid', country: 'Spain', zone: 'Europe/Madrid', aliases: ['madrid', 'mad', 'spain', 'cet', 'cest'] },
  { city: 'Rome', country: 'Italy', zone: 'Europe/Rome', aliases: ['rome', 'fcO', 'italy', 'cet', 'cest'] },
  { city: 'Amsterdam', country: 'Netherlands', zone: 'Europe/Amsterdam', aliases: ['amsterdam', 'ams', 'holland', 'cet', 'cest'] },
  { city: 'Zurich', country: 'Switzerland', zone: 'Europe/Zurich', aliases: ['zurich', 'zrh', 'switzerland', 'cet', 'cest'] },
  { city: 'Stockholm', country: 'Sweden', zone: 'Europe/Stockholm', aliases: ['stockholm', 'stock', 'sweden', 'cet', 'cest'] },
  { city: 'Oslo', country: 'Norway', zone: 'Europe/Oslo', aliases: ['oslo', 'osl', 'norway', 'cet', 'cest'] },
  { city: 'Copenhagen', country: 'Denmark', zone: 'Europe/Copenhagen', aliases: ['copenhagen', 'cph', 'denmark', 'cet', 'cest'] },
  { city: 'Helsinki', country: 'Finland', zone: 'Europe/Helsinki', aliases: ['helsinki', 'hel', 'finland', 'eet', 'eest'] },
  { city: 'Warsaw', country: 'Poland', zone: 'Europe/Warsaw', aliases: ['warsaw', 'waw', 'poland', 'cet', 'cest'] },
  { city: 'Prague', country: 'Czech Republic', zone: 'Europe/Prague', aliases: ['prague', 'prg', 'czech', 'cet', 'cest'] },
  { city: 'Vienna', country: 'Austria', zone: 'Europe/Vienna', aliases: ['vienna', 'vie', 'austria', 'cet', 'cest'] },
  { city: 'Brussels', country: 'Belgium', zone: 'Europe/Brussels', aliases: ['brussels', 'bru', 'belgium', 'cet', 'cest'] },
  { city: 'Lisbon', country: 'Portugal', zone: 'Europe/Lisbon', aliases: ['lisbon', 'lis', 'portugal', 'wete'] },
  { city: 'Athens', country: 'Greece', zone: 'Europe/Athens', aliases: ['athens', 'ath', 'greece', 'eet', 'eest'] },
  { city: 'Moscow', country: 'Russia', zone: 'Europe/Moscow', aliases: ['moscow', 'mow', 'russia', 'msk'] },
  { city: 'Kyiv', country: 'Ukraine', zone: 'Europe/Kiev', aliases: ['kyiv', 'kiev', 'ukraine', 'eet', 'eest'] },
  { city: 'Istanbul', country: 'Turkey', zone: 'Europe/Istanbul', aliases: ['istanbul', 'is', 'turkey', 'trt'] },
  { city: 'Kiev', country: 'Ukraine', zone: 'Europe/Kiev', aliases: ['kyiv', 'kiev', 'ukraine'] },
  { city: 'Minsk', country: 'Belarus', zone: 'Europe/Minsk', aliases: ['minsk', 'msp', 'belarus'] },

  // Africa
  { city: 'Cairo', country: 'Egypt', zone: 'Africa/Cairo', aliases: ['cairo', 'cai', 'egypt', 'eet', 'eest'] },
  { city: 'Lagos', country: 'Nigeria', zone: 'Africa/Lagos', aliases: ['lagos', 'los', 'nigeria', 'gmt'] },
  { city: 'Nairobi', country: 'Kenya', zone: 'Africa/Nairobi', aliases: ['nairobi', 'nbo', 'kenya', 'eat'] },
  { city: 'Johannesburg', country: 'South Africa', zone: 'Africa/Johannesburg', aliases: ['johannesburg', 'jnb', 'rsa', 'sast'] },
  { city: 'Casablanca', country: 'Morocco', zone: 'Africa/Casablanca', aliases: ['casablanca', 'cmn', 'morocco', 'west'] },
  { city: 'Cape Town', country: 'South Africa', zone: 'Africa/Johannesburg', aliases: ['capetown', 'cpt', 'south-africa', 'sast'] },
  { city: 'Accra', country: 'Ghana', zone: 'Africa/Accra', aliases: ['accra', 'acc', 'ghana', 'gmt'] },
  { city: 'Khartoum', country: 'Sudan', zone: 'Africa/Khartoum', aliases: ['khartoum', 'krt', 'sudan', 'cat'] },
  { city: 'Addis Ababa', country: 'Ethiopia', zone: 'Africa/Addis_Ababa', aliases: ['addis', 'add', 'ethiopia', 'eat'] },
  { city: 'Tripoli', country: 'Libya', zone: 'Africa/Tripoli', aliases: ['tripoli', 'mij', 'libya', 'cet'] },
  { city: 'Tunis', country: 'Tunisia', zone: 'Africa/Tunis', aliases: ['tunis', 'tun', 'tunis', 'cet'] },

  // Middle East
  { city: 'Dubai', country: 'United Arab Emirates', zone: 'Asia/Dubai', aliases: ['dubai', 'dxb', 'uae', 'gmt+4'] },
  { city: 'Riyadh', country: 'Saudi Arabia', zone: 'Asia/Riyadh', aliases: ['riyadh', 'ruh', 'saudi', 'ast'] },
  { city: 'Tehran', country: 'Iran', zone: 'Asia/Tehran', aliases: ['tehran', 'thb', 'iran', 'irit'] },
  { city: 'Baghdad', country: 'Iraq', zone: 'Asia/Baghdad', aliases: ['baghdad', 'bag', 'iraq'] },
  { city: 'Amman', country: 'Jordan', zone: 'Asia/Amman', aliases: ['amman', 'am', 'jordan'] },
  { city: 'Beirut', country: 'Lebanon', zone: 'Asia/Beirut', aliases: ['beirut', 'bej', 'lebanon', 'east'] },
  { city: 'Tel Aviv', country: 'Israel', zone: 'Asia/Jerusalem', aliases: ['telaviv', 'tlv', 'jerusalem', 'ist', 'idt'] },
  { city: 'Doha', country: 'Qatar', zone: 'Asia/Qatar', aliases: ['doha', 'doh', 'qatar'] },
  { city: 'Muscat', country: 'Oman', zone: 'Asia/Muscat', aliases: ['muscat', 'mct', 'oman'] },
  { city: 'Kuwait City', country: 'Kuwait', zone: 'Asia/Kuwait', aliases: ['kuwait', 'kwt', 'kuwait'] },

  // Asia (South Asia)
  { city: 'Delhi', country: 'India', zone: 'Asia/Kolkata', aliases: ['delhi', 'del', 'india', 'ist'] },
  { city: 'Mumbai', country: 'India', zone: 'Asia/Kolkata', aliases: ['mumbai', 'bom', 'india', 'ist'] },
  { city: 'Kolkata', country: 'India', zone: 'Asia/Kolkata', aliases: ['kolkata', 'ccu', 'calcutta', 'india', 'ist'] },
  { city: 'Bengaluru', country: 'India', zone: 'Asia/Kolkata', aliases: ['bangalore', 'blr', 'india', 'ist'] },
  { city: 'Chennai', country: 'India', zone: 'Asia/Kolkata', aliases: ['chennai', 'ma', 'india', 'ist'] },
  { city: 'Hyderabad', country: 'India', zone: 'Asia/Kolkata', aliases: ['hyderabad', 'hyd', 'india', 'ist'] },
  { city: 'Dhaka', country: 'Bangladesh', zone: 'Asia/Dhaka', aliases: ['dhaka', 'dah', 'bangladesh', 'bd'] },
  { city: 'Kathmandu', country: 'Nepal', zone: 'Asia/Kathmandu', aliases: ['kathmandu', 'ktm', 'nepal', 'npt'] },
  { city: 'Colombo', country: 'Sri Lanka', zone: 'Asia/Colombo', aliases: ['colombo', 'cmb', 'sri-lanka'] },

  // Asia (East Asia)
  { city: 'Bangkok', country: 'Thailand', zone: 'Asia/Bangkok', aliases: ['bangkok', 'bkk', 'thailand', 'ct'] },
  { city: 'Jakarta', country: 'Indonesia', zone: 'Asia/Jakarta', aliases: ['jakarta', 'jkt', 'indonesia', 'wib'] },
  { city: 'Singapore', country: 'Singapore', zone: 'Asia/Singapore', aliases: ['singapore', 'sin', 'sgt'] },
  { city: 'Hong Kong', country: 'Hong Kong', zone: 'Asia/Hong_Kong', aliases: ['hongkong', 'hkg', 'hkt'] },
  { city: 'Shanghai', country: 'China', zone: 'Asia/Shanghai', aliases: ['shanghai', 'pvg', 'china'] },
  { city: 'Beijing', country: 'China', zone: 'Asia/Shanghai', aliases: ['beijing', 'pek', 'pkin', 'china', 'cst'] },
  { city: 'Taipei', country: 'Taiwan', zone: 'Asia/Taipei', aliases: ['taipei', 'tpe', 'taiwan'] },
  { city: 'Seoul', country: 'South Korea', zone: 'Asia/Seoul', aliases: ['seoul', 'icn', 'korea', 'kst'] },
  { city: 'Tokyo', country: 'Japan', zone: 'Asia/Tokyo', aliases: ['tokyo', 'hnd', 'japan', 'jst'] },
  { city: 'Osaka', country: 'Japan', zone: 'Asia/Tokyo', aliases: ['osaka', 'kix', 'japan', 'jst'] },
  { city: 'Manila', country: 'Philippines', zone: 'Asia/Manila', aliases: ['manila', 'mnl', 'philippines'] },

  // Asia (Southeast Asia)
  { city: 'Ho Chi Minh City', country: 'Vietnam', zone: 'Asia/Ho_Chi_Minh', aliases: ['ho-chi-minh', 'sgn', 'vietnam'] },
  { city: 'Kuala Lumpur', country: 'Malaysia', zone: 'Asia/Kuala_Lumpur', aliases: ['kualalumpur', 'kl', 'kulas', 'malaysia'] },
  { city: 'Bangkok', country: 'Thailand', zone: 'Asia/Bangkok', aliases: ['bangkok', 'bkk', 'thailand'] },

  // Asia (Central Asia)
  { city: 'Almaty', country: 'Kazakhstan', zone: 'Asia/Almaty', aliases: ['almaty', 'nqs', 'kazakhstan'] },
  { city: 'Tashkent', country: 'Uzbekistan', zone: 'Asia/Tashkent', aliases: ['tashkent', 'tas', 'uzbekistan'] },

  // Oceania
  { city: 'Sydney', country: 'Australia', zone: 'Australia/Sydney', aliases: ['sydney', 'syd', 'aest', 'aedt'] },
  { city: 'Melbourne', country: 'Australia', zone: 'Australia/Melbourne', aliases: ['melbourne', 'mel', 'aest', 'aedt'] },
  { city: 'Perth', country: 'Australia', zone: 'Australia/Perth', aliases: ['perth', 'pty', 'aest', 'awst'] },
  { city: 'Brisbane', country: 'Australia', zone: 'Australia/Brisbane', aliases: ['brisbane', 'bne', 'aest'] },
  { city: 'Auckland', country: 'New Zealand', zone: 'Pacific/Auckland', aliases: ['auckland', 'akl', 'nz'] },
  { city: 'Fiji', country: 'Fiji', zone: 'Pacific/Fiji', aliases: ['fiji', 'fiji'] },

  // Pacific
  { city: 'Honolulu', country: 'United States', zone: 'Pacific/Honolulu', aliases: ['honolulu', 'hnl', 'hawaii', 'hst'] },
  { city: 'Anchorage', country: 'United States', zone: 'America/Anchorage', aliases: ['anchorage', 'anc', 'alaska', 'akst'] },
  { city: 'Glendive', country: 'United States', zone: 'America/Denver', aliases: ['glendive', 'denver'] },
  { city: 'Los Angeles', country: 'United States', zone: 'America/Los_Angeles', aliases: ['la', 'lax', 'pacific'] },
  { city: 'Vancouver', country: 'Canada', zone: 'America/Vancouver', aliases: ['van', 'yvr', 'pacific'] },
  { city: 'Juneau', country: 'United States', zone: 'America/Juneau', aliases: ['juneau', 'jnu', 'alaska'] },
  { city: 'Yakutat', country: 'United States', zone: 'America/Yakutat', aliases: ['yakutat', 'yak'] },
  { city: 'Adak', country: 'United States', zone: 'America/Adak', aliases: ['adak', 'ad', 'alaska', 'hst'] },

  // Repeated entries with different aliases for better searchability
  { city: 'New York City', country: 'United States', zone: 'America/New_York', aliases: ['nyc', 'new york city', 'est', 'edt'] },
  { city: 'Boston', country: 'United States', zone: 'America/New_York', aliases: ['boston', 'boston', 'eastern', 'ma'] },
  { city: 'Washington', country: 'United States', zone: 'America/New_York', aliases: ['washington', 'dca', 'iwmi', 'eastern'] },
  { city: 'Chicago', country: 'United States', zone: 'America/Chicago', aliases: ['chicago', 'ord', 'midwest', 'central'] },
  { city: 'Houston', country: 'United States', zone: 'America/Chicago', aliases: ['houston', 'iah', 'central', 'tx'] },
  { city: 'Phoenix', country: 'United States', zone: 'America/Phoenix', aliases: ['phoenix', 'phx', 'mst', 'az'] },
  { city: 'Las Vegas', country: 'United States', zone: 'America/Los_Angeles', aliases: ['vegas', 'las', 'pacific', 'nevada'] },
  { city: 'London', country: 'United Kingdom', zone: 'Europe/London', aliases: ['london', 'lhr', 'londres', 'london'] },
  { city: 'Paris', country: 'France', zone: 'Europe/Paris', aliases: ['paris', 'cdg', 'parigi', 'paris'] },
  { city: 'Tokyo', country: 'Japan', zone: 'Asia/Tokyo', aliases: ['tokyo', 'hnd', 'tokio', 'tokyo'] },
  { city: 'Beijing', country: 'China', zone: 'Asia/Shanghai', aliases: ['beijing', 'peking', 'pkin', 'beijng'] },
  { city: 'Shanghai', country: 'China', zone: 'Asia/Shanghai', aliases: ['shanghai', 'pvg', 'shangai', 'shanghai'] },
  { city: 'Singapore', country: 'Singapore', zone: 'Asia/Singapore', aliases: ['singapore', 'sin', 'sgp', 'singapur'] },
  { city: 'Sydney', country: 'Australia', zone: 'Australia/Sydney', aliases: ['sydney', 'syd', 'sydney', 'australia'] },
  { city: 'Dubai', country: 'United Arab Emirates', zone: 'Asia/Dubai', aliases: ['dubai', 'dxb', 'dubai', 'uae'] },
  { city: 'Toronto', country: 'Canada', zone: 'America/Toronto', aliases: ['toronto', 'york', 'tor', 'canada'] },
  { city: 'Vancouver', country: 'Canada', zone: 'America/Vancouver', aliases: ['vancouver', 'yvr', 'van', 'canada'] },
];

/**
 * Generate fallback entries for all IANA zones not explicitly covered
 * @param {string[]} allZones - Array of all supported time zones from Intl
 * @returns {Array} Array of fallback city entries
 */
export function generateFallbackEntries(allZones) {
  const coveredZoneMap = new Map();

  // Map all explicit entries to their zones
  for (const entry of cityData) {
    coveredZoneMap.set(entry.zone, entry);
  }

  const fallbacks = [];
  for (const zone of allZones) {
    // Skip already covered zones
    if (coveredZoneMap.has(zone)) {
      continue;
    }

    // Skip UTC and special zones
    if (zone === 'UTC' || zone === 'Etc/UTC') {
      continue;
    }

    // Try to extract city name from zone ID
    const zoneParts = zone.split('/');
    const cityPart = zoneParts[zoneParts.length - 1];
    const cityName = cityPart.replace(/_/g, ' ').replace(/[^a-zA-Z ]/g, '');

    fallbacks.push({
      city: cityName,
      country: 'Unknown',
      zone: zone,
      aliases: [zone.toLowerCase().replace('/', '-')]
    });
  }

  return fallbacks;
}

/**
 * Search for matching time zones based on input text
 * @param {string} query - Search query text
 * @param {string[]} allZones - All supported time zones
 * @returns {Array} Array of matching entries sorted by relevance
 */
export function searchZones(query, allZones) {
  const normalizedQuery = query.toLowerCase().trim();
  
  if (!normalizedQuery) {
    return [];
  }

  const matches = [];

  // Search explicit city data
  for (const entry of cityData) {
    const searchTexts = [
      entry.city.toLowerCase(),
      entry.country.toLowerCase(),
      entry.zone.toLowerCase(),
      ...entry.aliases.map(alias => alias.toLowerCase())
    ];

    for (const searchText of searchTexts) {
      if (searchText.includes(normalizedQuery)) {
        matches.push({
          ...entry,
          matchText: searchText
        });
        break; // Only add once per entry
      }
    }
  }

  // Add fallback entries
  const fallbackEntries = generateFallbackEntries(allZones);
  for (const entry of fallbackEntries) {
    const searchTexts = [
      entry.city.toLowerCase(),
      entry.country.toLowerCase(),
      entry.zone.toLowerCase(),
      ...entry.aliases.map(alias => alias.toLowerCase())
    ];

    for (const searchText of searchTexts) {
      if (searchText.includes(normalizedQuery)) {
        matches.push({
          ...entry,
          matchText: searchText
        });
        break;
      }
    }
  }

  // Remove duplicates, keeping highest relevance
  const seen = new Map();
  for (const match of matches) {
    const key = `${match.zone}-${match.city}`;
    if (!seen.has(key)) {
      seen.set(key, match);
    }
  }

  const uniqueMatches = Array.from(seen.values());

  // Sort by relevance
  return uniqueMatches.sort((a, b) => {
    const scoreA = getRelevanceScore(a.matchText, normalizedQuery);
    const scoreB = getRelevanceScore(b.matchText, normalizedQuery);
    return scoreB - scoreA;
  }).slice(0, 8); // Limit to 8 results
}

/**
 * Calculate relevance score for a match
 * @param {string} matchText - The text that matched
 * @param {string} query - The original query
 * @returns {number} Relevance score
 */
function getRelevanceScore(matchText, query) {
  let score = 0;
  const lowerMatch = matchText.toLowerCase();
  const lowerQuery = query.toLowerCase();

  // Exact match
  if (matchText === query) {
    return 1000;
  }

  // Case-insensitive exact match
  if (lowerMatch === lowerQuery) {
    return 900;
  }

  // City match (highest priority)
  if (matchText.includes(query)) {
    score += 800;
  }

  // Alias match
  if (matchText.includes(query) && (matchText.toLowerCase().includes('alias') || matchText.toLowerCase().includes('abbr'))) {
    score += 600;
  }

  // Country match
  if (matchText.includes(query) && matchText.includes('country')) {
    score += 400;
  }

  // Zone match
  if (matchText.includes(query) && matchText.includes('zone')) {
    score += 300;
  }

  // Partial match
  if (lowerMatch.includes(lowerQuery)) {
    score += 100;
  }

  return score;
}
