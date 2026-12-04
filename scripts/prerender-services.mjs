// Run after `vite build`. No new npm packages or network calls required.
// Generate static first-response HTML for each repair guide while preserving
// the exact production Vite asset references and existing React entry point.
import { readFile, writeFile } from 'node:fs/promises';
import { SERVICE_PAGES } from '../src/data/serviceSeo.js';
import { renderPrerenderedService } from '../src/data/serviceSeoMarkup.js';

const dist = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('index.html', dist), 'utf8');
if (!/<script\b[^>]*type="module"[^>]*src="\/assets\//.test(template) && !/<script\b[^>]*src="\/assets\//.test(template)) {
  throw new Error('Expected a compiled Vite entry script in dist/index.html. Run vite build first.');
}
for (const page of SERVICE_PAGES) {
  if (!/^[a-z0-9-]+$/.test(page.slug)) throw new Error('Invalid service slug: ' + page.slug);
  await writeFile(new URL(page.slug + '.html', dist), renderPrerenderedService(template, page), 'utf8');
}
console.log(`iHub SEO: ${SERVICE_PAGES.length} service pages pre-rendered into dist.`);
