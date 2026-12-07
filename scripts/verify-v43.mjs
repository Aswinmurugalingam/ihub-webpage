import { readFile, readdir, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { SERVICE_PAGES } from '../src/data/serviceSeo.js';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
const html = await read('dist/index.html');
assert(!/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(html), 'External font references remain in HTML');
assert(html.includes('rel="ard"') && html.includes('/.well-known/ard.json'), 'Missing ARD link');
assert(html.includes('imagesrcset=') && html.includes('/ihub-loader/mark-224.webp'), 'Missing responsive logo preload');
for (const n of [112, 224, 336]) assert((await stat(new URL('../dist/ihub-loader/mark-' + n + '.webp', import.meta.url))).size > 0);
const assets = await readdir(new URL('../dist/assets/', import.meta.url));
for (const family of ['archivo-black','inter','jetbrains-mono']) assert(assets.some(f => f.includes(family) && /\.woff2?$/.test(f)), 'Missing local font asset: ' + family);
const manifest = JSON.parse(await read('dist/.well-known/ard.json'));
assert(Array.isArray(manifest.entries) && manifest.entries.length > 0);
for (const item of manifest.entries) { assert(item.identifier.startsWith('urn:air:ihubngl.com:')); assert(item.url === 'https://www.ihubngl.com/llms.txt'); assert(item.type === 'text/plain'); }
const config = JSON.parse(await read('vercel.json'));
const headers = Object.fromEntries(config.headers.find(r => r.source === '/(.*)').headers.map(h => [h.key, h.value]));
assert(headers['Content-Security-Policy'].includes("base-uri 'none'"));
assert(!headers['Content-Security-Policy-Report-Only']);
assert(headers['Cross-Origin-Opener-Policy'] === 'same-origin-allow-popups');
assert.equal(SERVICE_PAGES.length, 11);
for (const page of SERVICE_PAGES) { const h = await read('dist/' + page.slug + '.html'); assert(h.includes('href="https://www.ihubngl.com/' + page.slug + '"'), 'Missing canonical for ' + page.slug); assert(h.includes('ihub-seo-static-main')); assert(config.rewrites.some(r => r.source === '/' + page.slug && r.destination === '/' + page.slug + '.html')); }
console.log('V43 verification passed: local fonts, responsive loader, ARD, enforced CSP, COOP, and all 11 SEO pages.');
