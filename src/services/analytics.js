// Optional, production-only GA4. No form values, request IDs or uploaded files.
import { denyClarityConsent } from './clarity.js';
import { SERVICE_PATHS } from '../data/serviceSeo.js';
export const MEASUREMENT_ID = 'G-JDEMTRZS9X';
// The v1 allow choice covered GA4 only, not session recordings.
// Require fresh consent for both tools; preserve previous declines.
export const CONSENT_KEY = 'ihub:analytics-choice:v2';
const LEGACY_CONSENT_KEY = 'ihub:analytics-choice:v1';
export const ANALYTICS_CHOICE_EVENT = 'ihub:analytics-choice-changed';
export const PREFERENCES_EVENT = 'ihub:open-analytics-preferences';
const SITE = 'https://www.ihubngl.com';
const HOSTS = new Set(['www.ihubngl.com', 'ihubngl.com']);
const PAGES = new Set(['/', '/services', '/pricing', '/pickup-delivery', '/sell-phone', '/about', '/contact', '/privacy', '/repair-policy', '/404', ...SERVICE_PATHS]);
const SUCCESS_EVENTS = Object.freeze({
  'Pickup request received': 'pickup_request_success',
  'Repair booking received': 'repair_booking_success',
  'Sell Phone request received': 'sell_phone_success',
  'Repair enquiry received': 'contact_enquiry_success',
});
const CLICK_EVENTS = new Set(['whatsapp_click', 'call_click', 'directions_click']);
const DENIED = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
const GRANTED = { ...DENIED, analytics_storage: 'granted' };
let choice = readStoredChoice();
let initialized = false;
let currentPage = null;
let previousPage = null;
let lastPageSent = null;

function readStoredChoice() {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    if (value === 'allow' || value === 'decline') return value;
    return window.localStorage.getItem(LEGACY_CONSENT_KEY) === 'decline' ? 'decline' : null;
  } catch { return null; }
}
export function getAnalyticsChoice() { return choice; }
function isProduction() {
  return typeof window !== 'undefined' && window.location.protocol === 'https:' && HOSTS.has(window.location.hostname);
}
function eligible() { return choice === 'allow' && isProduction(); }
function safeReferrer(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
    // Avoid passing external paths, searches, query strings or fragments.
    if (!HOSTS.has(url.hostname)) return url.origin + '/';
    return SITE + (PAGES.has(url.pathname) ? url.pathname : '/');
  } catch { return ''; }
}
function pageFields() {
  return {
    page_location: SITE + currentPage.path,
    page_title: currentPage.title,
    page_referrer: previousPage ? SITE + previousPage : safeReferrer(document.referrer),
  };
}
function loadTag() {
  if (!eligible() || !currentPage) return false;
  if (initialized) return true;
  window['ga-disable-' + MEASUREMENT_ID] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', DENIED);
  window.gtag('consent', 'update', GRANTED);
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...pageFields(),
  });
  const tag = document.createElement('script');
  tag.id = 'ihub-ga4';
  tag.async = true;
  tag.referrerPolicy = 'no-referrer';
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
  document.head.appendChild(tag);
  initialized = true;
  return true;
}
function sendPage() {
  if (!eligible() || !currentPage || lastPageSent === currentPage.path) return;
  if (!loadTag()) return;
  const fields = pageFields();
  window.gtag('set', fields);
  window.gtag('event', 'page_view', { ...fields, send_to: MEASUREMENT_ID });
  lastPageSent = currentPage.path;
}
export function setAnalyticsPage(path, title) {
  try {
    const safePath = PAGES.has(path) ? path : '/404';
    if (currentPage && currentPage.path !== safePath) previousPage = currentPage.path;
    currentPage = { path: safePath, title: safePath === '/404' ? 'Page not found | iHub Nagercoil' : title };
    sendPage();
  } catch { /* Analytics cannot interrupt routing. */ }
}
function clearAnalyticsCookies() {
  try {
    const names = document.cookie.split(';').map(part => part.trim().split('=')[0]);
    for (const name of names) {
      if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
      for (const domain of ['', '; domain=' + window.location.hostname, '; domain=ihubngl.com']) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax; Secure' + domain;
      }
    }
  } catch { /* Storage access may be disabled. */ }
}
export function setAnalyticsChoice(value, persist = true) {
  if (value !== 'allow' && value !== 'decline' && value !== null) return;
  const oldChoice = choice;
  choice = value;
  try {
    if (persist) {
      try {
        if (value === null) window.localStorage.removeItem(CONSENT_KEY);
        else window.localStorage.setItem(CONSENT_KEY, value);
        window.localStorage.removeItem(LEGACY_CONSENT_KEY);
      } catch { /* Keep the current in-memory choice if storage is blocked. */ }
    }
    if (!isProduction()) return;
    if (value !== 'allow') {
      denyClarityConsent();
      window['ga-disable-' + MEASUREMENT_ID] = true;
      if (initialized) window.gtag('consent', 'update', DENIED);
      clearAnalyticsCookies();
      lastPageSent = null;
      return;
    }
    window['ga-disable-' + MEASUREMENT_ID] = false;
    if (initialized && oldChoice !== 'allow') window.gtag('consent', 'update', GRANTED);
    sendPage();
  } catch { /* Analytics cannot affect site functionality. */ }
  finally {
    try { window.dispatchEvent(new Event(ANALYTICS_CHOICE_EVENT)); } catch { /* Optional browser event. */ }
  }
}
export function syncAnalyticsChoice() {
  setAnalyticsChoice(readStoredChoice(), false);
  return getAnalyticsChoice();
}
function sendEvent(name) {
  try {
    if (!eligible() || !currentPage || !loadTag()) return;
    window.gtag('event', name, { ...pageFields(), send_to: MEASUREMENT_ID });
  } catch { /* Fail open for all existing site actions. */ }
}
export function trackSuccessfulRequest(eyebrow) {
  if (Object.prototype.hasOwnProperty.call(SUCCESS_EVENTS, eyebrow)) sendEvent(SUCCESS_EVENTS[eyebrow]);
}
export function classifyContactLink(href) {
  try {
    const url = new URL(href, SITE);
    if (url.protocol === 'tel:') return 'call_click';
    if (url.protocol === 'whatsapp:' || (url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'www.whatsapp.com'].includes(url.hostname))) return 'whatsapp_click';
    if (url.protocol === 'https:' && (['maps.app.goo.gl', 'maps.google.com'].includes(url.hostname) || (['google.com', 'www.google.com', 'www.google.co.in'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname)))) return 'directions_click';
  } catch { /* Ignore unrelated/invalid links. */ }
  return null;
}
export function trackContactClick(event) {
  try {
    if (!eligible()) return;
    const anchor = event.target?.closest?.('a[href]');
    if (!anchor) return;
    const name = classifyContactLink(anchor.getAttribute('href'));
    if (CLICK_EVENTS.has(name)) sendEvent(name);
  } catch { /* Never cancel the click. */ }
}
export function openAnalyticsPreferences() {
  try { window.dispatchEvent(new Event(PREFERENCES_EVENT)); } catch { /* No browser context. */ }
}
