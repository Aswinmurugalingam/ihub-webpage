import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { setAnalyticsPage } from '../../services/analytics';
import { SERVICE_META } from '../../data/serviceSeo.js';

const SITE_ORIGIN = 'https://www.ihubngl.com';
const SOCIAL_IMAGE = `${SITE_ORIGIN}/ihub-social-preview.jpg`;

const META = {
  ...SERVICE_META,
  '/': ['Mobile Phone & Laptop Repair in Nagercoil | iHub', 'Professional iPhone, Android, MacBook, Windows laptop and tablet repair in Nagercoil with free pickup and delivery in eligible areas.'],
  '/services': ['Device Repair Services in Nagercoil | iHub', 'Explore iPhone, Android, laptop, tablet, water-damage, chip-level and data-recovery services from iHub Nagercoil.'],
  '/pricing': ['Repair Pricing in Nagercoil | iHub', 'View indicative repair pricing and request a diagnosis before approving any repair.'],
  '/pickup-delivery': ['Free Device Pickup & Delivery in Nagercoil | iHub', 'Schedule free doorstep pickup and return delivery for eligible phones, MacBooks, Windows laptops and tablets in Nagercoil service areas.'],
  '/sell-phone': ['Sell Your Used Phone in Nagercoil | iHub', 'Sell your used iPhone or Android phone to iHub Nagercoil. Submit your phone details and photos to request an offer and arrange eligible pickup after confirmation.'],
  '/about': ['About iHub Device Repair | Nagercoil', 'Learn about iHub device repair, our repair process, diagnostics, quality checks and customer-first service standards.'],
  '/contact': ['Contact iHub Nagercoil | Device Repair', 'Visit iHub near Poorvika, Chettikulam Junction, Nagercoil for device repair, quotes, directions, WhatsApp support and pickup enquiries.'],
  '/privacy': ['Privacy Policy | iHub Nagercoil', 'Read how iHub handles website enquiries, booking information and repair-related customer information.'],
  '/repair-policy': ['Repair & Warranty Policy | iHub Nagercoil', 'Read iHub repair estimates, warranty, data, pickup, delivery and device collection terms.'],
};

function setMeta(selector, attr, value) {
  let node = document.querySelector(selector);
  if (!node) {
    node = document.createElement('meta');
    const match = selector.match(/meta\[(name|property)="([^"]+)"\]/);
    if (match) node.setAttribute(match[1], match[2]);
    document.head.appendChild(node);
  }
  node.setAttribute(attr, value);
}

export default function SeoManager() {
  const location = useLocation();
  useEffect(() => {
    // Keep one production hostname, regardless of the host used to open this SPA.
    const path = location.pathname.replace(/\/+$/, '').toLowerCase() || '/';
    const basePath = path === '/booking' ? '/pickup-delivery'
      : /^\/services\/[^/]+$/.test(path) ? '/services' : path;
    const known = Object.prototype.hasOwnProperty.call(META, basePath);
    const [title, description] = known ? META[basePath]
      : ['Page not found | iHub Nagercoil', 'Explore iHub Nagercoil device repair services and contact our team.'];

    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:site_name"]', 'content', 'iHub Nagercoil');
    setMeta('meta[property="og:image"]', 'content', SOCIAL_IMAGE);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    setMeta('meta[name="twitter:image"]', 'content', SOCIAL_IMAGE);
    setMeta('meta[name="robots"]', 'content', known ? 'index,follow' : 'noindex,follow');

    let canonical = document.querySelector('link[rel="canonical"]');
    if (known) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = `${SITE_ORIGIN}${basePath}`;
      setMeta('meta[property="og:url"]', 'content', canonical.href);
    } else {
      canonical?.remove();
      document.querySelector('meta[property="og:url"]')?.remove();
    }
    // Redirect-only routes are measured after the router reaches their destination.
    if (path === basePath) setAnalyticsPage(known ? basePath : '/404', title);
  }, [location.pathname]);
  return null;
}
