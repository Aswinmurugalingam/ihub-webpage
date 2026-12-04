// Shared public article markup for the client and pre-rendered HTML.
// All inputs are static, authored content from serviceSeo.js; escape all text and attributes.
import { SERVICE_PAGES, SITE_ORIGIN } from './serviceSeo.js';

const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
export const escapeSeoHtml = escape;
const booking = '/pickup-delivery#book-repair';
const whatsapp = 'https://wa.me/919025790266';
const map = 'https://maps.app.goo.gl/4cqL2sCLUhfKqpBK9';

export function renderServiceArticle(page) {
  if (!SERVICE_PAGES.includes(page)) throw new Error('Unknown service page');
  const related = page.related.map(slug => SERVICE_PAGES.find(item => item.slug === slug));
  if (related.some(item => !item)) throw new Error('Invalid related service for ' + page.slug);
  const wa = whatsapp + '?text=' + encodeURIComponent('Hi iHub, I would like an estimate for ' + page.name + '.');
  return `<article class="ihub-seo-article">
    <nav class="ihub-seo-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/services">Repair services</a><span aria-hidden="true">/</span><span aria-current="page">${escape(page.name)}</span></nav>
    <header class="ihub-seo-hero">
      <div class="ihub-seo-hero-copy">
        <span class="tag">iHub Nagercoil · ${escape(page.category)}</span>
        <h1>${escape(page.name)} <span class="brand-text">in Nagercoil</span></h1>
        <p class="ihub-seo-lead">${escape(page.intro)}</p>
        <div class="ihub-seo-actions"><a class="btn-primary brand-grad" href="${booking}">Book a repair</a><a class="btn-secondary" href="${escape(wa)}" target="_blank" rel="noopener noreferrer">WhatsApp for an estimate</a></div>
        <p class="ihub-seo-small">Free pickup for eligible repairs and confirmed service areas. Final repair estimate after diagnosis.</p>
      </div>
      <aside class="ihub-seo-local" aria-label="Visit iHub">
        <span class="ihub-seo-kicker">VISIT THE REPAIR LAB</span>
        <h2>iHub Nagercoil</h2>
        <p>Chettikulam Junction, Near Poorvika<br>Nagercoil – 629002, Tamil Nadu</p>
        <p>Mon–Sun · 10 AM – 9 PM</p>
        <a href="tel:+919025790266" class="ihub-seo-phone">+91 90257 90266</a>
        <a href="${map}" target="_blank" rel="noopener noreferrer" class="ihub-seo-textlink">Get directions <span aria-hidden="true">↗</span></a>
      </aside>
    </header>
    <section class="ihub-seo-section" aria-labelledby="ihub-seo-symptoms">
      <span class="ihub-seo-kicker">WHEN TO BOOK A DIAGNOSIS</span>
      <h2 id="ihub-seo-symptoms">Common problems we assess</h2>
      <div class="ihub-seo-symptoms">${page.symptoms.map(([title, body], i) => `<div class="ihub-seo-symptom"><span class="ihub-seo-number">0${i+1}</span><h3>${escape(title)}</h3><p>${escape(body)}</p></div>`).join('')}</div>
    </section>
    <div class="ihub-seo-body-grid">
      <section class="ihub-seo-section" aria-labelledby="ihub-seo-details">
        <span class="ihub-seo-kicker">REPAIR GUIDE</span>
        <h2 id="ihub-seo-details">What to know before your repair</h2>
        <div class="ihub-seo-copy">${page.sections.map(([title, body]) => `<div><h3>${escape(title)}</h3><p>${escape(body)}</p></div>`).join('')}</div>
      </section>
      <aside class="ihub-seo-next" aria-label="Repair process">
        <span class="ihub-seo-kicker">YOUR NEXT STEP</span><h2>From diagnosis to delivery</h2>
        <ol><li>Share your device model and symptoms.</li><li>Visit the shop or request eligible pickup.</li><li>Review the diagnosis, estimate and applicable warranty.</li><li>Approve the work and arrange collection or return.</li></ol>
        <a href="${booking}" class="btn-primary brand-grad">Schedule a repair</a>
        <a href="/pricing" class="ihub-seo-textlink">View indicative pricing</a>
        <a href="/repair-policy" class="ihub-seo-textlink">Repair &amp; warranty policy</a>
      </aside>
    </div>
    <section class="ihub-seo-section" aria-labelledby="ihub-seo-faq">
      <span class="ihub-seo-kicker">BEFORE YOU BOOK</span><h2 id="ihub-seo-faq">Frequently asked questions</h2>
      <div class="ihub-seo-faq">${page.faqs.map(([question, answer]) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}</div>
    </section>
    <section class="ihub-seo-section" aria-labelledby="ihub-seo-related">
      <span class="ihub-seo-kicker">EXPLORE MORE</span><h2 id="ihub-seo-related">Related repair services</h2>
      <div class="ihub-seo-related">${related.map(item => `<a href="/${escape(item.slug)}">${escape(item.name)}<span aria-hidden="true">→</span></a>`).join('')}</div>
      <a class="ihub-seo-textlink" href="/services">View all repair services <span aria-hidden="true">→</span></a>
    </section>
    <footer class="ihub-seo-end"><div><h2>Not sure which repair you need?</h2><p>Contact iHub for model-specific options and a repair estimate.</p></div><a class="btn-secondary" href="/contact">Contact iHub</a></footer>
  </article>`;
}

// Use the same static markup in the first HTML response, before React mounts.
export function renderPrerenderedService(template, page) {
  const canonical = SITE_ORIGIN + '/' + page.slug;
  const meta = [
    ['name', 'description', page.description],
    ['property', 'og:title', page.title],
    ['property', 'og:description', page.description],
    ['name', 'twitter:title', page.title],
    ['name', 'twitter:description', page.description],
  ];
  let html = template;
  for (const [attr, key, value] of meta) {
    const pattern = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^\"]*"\\s*\\/?>`);
    if (!pattern.test(html)) throw new Error('Missing expected meta: ' + key);
    html = html.replace(pattern, () => `<meta ${attr}="${key}" content="${escape(value)}" />`);
  }
  if (!/<title>[^<]*<\/title>/.test(html)) throw new Error('Missing expected title');
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${escape(page.title)}</title>`);
  // Remove existing canonical or URL meta if a later version of the base template includes one.
  html = html.replace(/<link\s+rel="canonical"[^>]*>/g, '').replace(/<meta\s+property="og:url"[^>]*>/g, '').replace(/<meta\s+name="robots"[^>]*>/g, '');
  html = html.replace('</head>', `    <link rel="canonical" href="${canonical}" />\n    <meta property="og:url" content="${canonical}" />\n    <meta name="robots" content="index,follow" />\n  </head>`);
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Missing empty React root in Vite output');
  return html.replace(root, () => `<div id="root"><main class="ihub-seo-static-main">${renderServiceArticle(page)}</main></div>`);
}
