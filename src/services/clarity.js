// iHub Microsoft Clarity: optional public-page recordings only.
// A document which has ever displayed a customer form must never load Clarity.
// Once the tag is requested, the next protected route requires a fresh document.
// Consent denial alone is not sufficient to stop cookieless Clarity collection.
import { SERVICE_PATHS } from '../data/serviceSeo.js';

export const CLARITY_PROJECT_ID = 'znt76xpbhm';
export const CLARITY_SCRIPT_ID = 'ihub-clarity';
const HOSTS = new Set(['www.ihubngl.com', 'ihubngl.com']);
const PUBLIC_PAGES = new Set(['/', '/services', '/pricing', '/about', '/privacy', '/repair-policy', ...SERVICE_PATHS]);
const GRANTED = { ad_Storage: 'denied', analytics_Storage: 'granted' };
const DENIED = { ad_Storage: 'denied', analytics_Storage: 'denied' };

export function isClarityProduction(location) {
  return location?.protocol === 'https:' && HOSTS.has(location.hostname);
}

export function isClarityPublicPage(location) {
  // Do not record unrecognised URLs or query parameters that might hold private data.
  return Boolean(location && PUBLIC_PAGES.has(location.pathname) && !location.search
    && (!location.hash || location.hash === '#main-content'));
}

let publicDocument = typeof window !== 'undefined' && isClarityProduction(window.location)
  && isClarityPublicPage(window.location);
let tagRequested = false;
let consentDenied = false;
let reloadRequested = false;

export function clearClarityCookies() {
  try {
    if (!isClarityProduction(window.location)) return;
    for (const name of ['_clck', '_clsk']) {
      for (const domain of ['', '; domain=' + window.location.hostname, '; domain=ihubngl.com']) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax; Secure' + domain;
      }
    }
  } catch { /* Storage may be unavailable; never interrupt a customer action. */ }
}

export function denyClarityConsent() {
  try {
    if (tagRequested && !consentDenied && typeof window.clarity === 'function') {
      consentDenied = true;
      window.clarity('consentv2', { ...DENIED });
    }
  } catch { /* Reload still prevents continued recording on this document. */ }
  clearClarityCookies();
}

export function requiresClarityReload(route, choice) {
  return tagRequested && (choice !== 'allow' || !isClarityPublicPage(route)
    || !isClarityPublicPage(window.location));
}

export function syncClarityPage(route, choice) {
  try {
    if (!isClarityProduction(window.location)) return;
    if (requiresClarityReload(route, choice)) {
      if (choice !== 'allow') denyClarityConsent();
      if (!reloadRequested) {
        reloadRequested = true;
        window.location.reload();
      }
      return;
    }
    // A private form may be fading out or have a portal in the current SPA.
    // Once that route was displayed, don't start recordings until a fresh load.
    if (!isClarityPublicPage(route) || !isClarityPublicPage(window.location)) {
      publicDocument = false;
      return;
    }
    if (!publicDocument || choice !== 'allow' || tagRequested) return;
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    // Queue Consent V2 before the SDK executes. No advertising consent is granted.
    window.clarity('consentv2', { ...GRANTED });
    const tag = document.createElement('script');
    tag.id = CLARITY_SCRIPT_ID;
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.clarity.ms/tag/' + CLARITY_PROJECT_ID;
    // Set this before append: even a script which is still downloading is gated.
    tagRequested = true;
    document.head.appendChild(tag);
  } catch { /* Clarity is optional and must never break the website. */ }
}
