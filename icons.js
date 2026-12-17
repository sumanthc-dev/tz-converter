/**
 * Inline SVG Icon Helpers
 * All SVGs use a 24x24 viewBox, stroke="currentColor", stroke-width="1.75",
 * and round caps/joins. Built strictly from static constants.
 */

const SVG_OPEN = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
const SVG_CLOSE = '</svg>';

const ICON_BODY = Object.freeze({
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  theme: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 8l5-3"/><path d="M12 13l7-4"/><path d="M12 18l5-3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'arrow-up': '<path d="m12 19V5"/><path d="m5 12 7-7 7 7"/>',
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M12 3a14.5 14.5 0 0 0 0 18"/><path d="M12 3a14.5 14.5 0 0 1 0 18"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  'reorder-up': '<path d="m18 15-6-6-6 6"/>',
  'reorder-down': '<path d="m6 9 6 6 6-6"/>'
});

/**
 * Return a static SVG markup string for a named icon.
 * @param {string} name - Icon key
 * @returns {string} Static SVG string
 */
export function getIconSvg(name) {
  const body = ICON_BODY[name] || ICON_BODY.clock;
  return `${SVG_OPEN}${body}${SVG_CLOSE}`;
}

/**
 * Parse a static icon SVG string into an SVG DOM element via DOMParser.
 * @param {string} name - Icon key
 * @param {string} [className] - Optional CSS class name(s)
 * @returns {SVGElement} Parsed SVG element
 */
export function createIcon(name, className = '') {
  const svgString = getIconSvg(name);
  const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml');
  const svg = document.importNode(doc.documentElement, true);
  svg.classList.add('icon', `icon-${name}`);
  if (className) {
    className.split(/\s+/).filter(Boolean).forEach(cls => svg.classList.add(cls));
  }
  return svg;
}
