// iHub IndexNow submission utility. Requires Node.js 18+; no npm dependencies.
// Run only AFTER the affected URLs and key file are deployed to production.
import { readFile } from 'node:fs/promises';

const origin = 'https://www.ihubngl.com';
const host = new URL(origin).host;
const key = '290084af85f842069b0de765137356ac';
const keyLocation = `${origin}/${key}.txt`;
const endpoint = 'https://api.indexnow.org/indexnow';
const help = `Usage:
  node scripts/indexnow.mjs --all [--dry-run]
  node scripts/indexnow.mjs /services /pricing [--dry-run]

--all reads public/sitemap.xml for the initial submission.
For future updates, pass only pages added, changed or removed.
--dry-run prints the payload without sending any network requests.`;

function normalizeUrl(value) {
  const url = new URL(value, origin);
  if (url.origin !== origin || url.username || url.password || url.hash) {
    throw new Error(`Only HTTPS URLs on ${host}, without fragments, are allowed: ${value}`);
  }
  return url.href;
}

function decodeXml(value) {
  return value.replace(/&(?:amp|lt|gt|quot|apos);/g, entity => ({
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'",
  })[entity]);
}

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help')) {
    console.log(help);
    return;
  }
  const dryRun = args.includes('--dry-run');
  const values = args.filter(arg => arg !== '--dry-run');
  let urls;
  if (values.length === 1 && values[0] === '--all') {
    const xml = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
    urls = [...xml.matchAll(/<loc\s*>([^<]+)<\/loc\s*>/g)].map(match => decodeXml(match[1].trim()));
  } else {
    if (values.some(arg => arg.startsWith('--'))) throw new Error(help);
    urls = values;
  }
  const urlList = [...new Set(urls.map(normalizeUrl))];
  if (!urlList.length || urlList.length > 10000) throw new Error('Provide between 1 and 10,000 distinct URLs.');
  const payload = { host, key, keyLocation, urlList };
  console.log(`IndexNow: ${urlList.length} URL(s)`);
  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    console.log('Dry run only. No URLs submitted.');
    return;
  }

  // Check the real production key first, to catch SPA fallback or incomplete deployment.
  const verification = await fetch(keyLocation, {
    redirect: 'error', signal: AbortSignal.timeout(20000), cache: 'no-store',
  });
  if (verification.status !== 200 || (await verification.text()).trim() !== key) {
    throw new Error(`Production key file is not available or does not match (HTTP ${verification.status}): ${keyLocation}. Deploy it first.`);
  }
  console.log('Production key file verified.');
  const response = await fetch(endpoint, {
    method: 'POST',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(30000),
  });
  console.log(`IndexNow response: HTTP ${response.status}`);
  if (response.status === 200) {
    console.log(`Success: ${urlList.length} URL(s) submitted. Indexing is not guaranteed.`);
  } else if (response.status === 202) {
    console.log(`Accepted: ${urlList.length} URL(s) received; key validation is pending.`);
  } else {
    const reasons = {
      400: 'Invalid request format.',
      403: 'IndexNow could not validate the key.',
      422: 'Check that all URLs and the key belong to the same host.',
      429: 'Too many requests. Do not retry repeatedly.',
    };
    throw new Error(reasons[response.status] || 'Unexpected response. Check IndexNow status before retrying.');
  }
}

main().catch(error => {
  console.error(`IndexNow error: ${error.message}`);
  process.exitCode = 1;
});
