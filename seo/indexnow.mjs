// Tells Bing and the other IndexNow engines which addresses changed (Bing also feeds Copilot and other assistants).
// node seo/indexnow.mjs all  -> every address in sitemap.xml; without "all" -> pages changed in the last commit.
import fs from 'node:fs';
import { execSync } from 'node:child_process';
const HOST = 'aradimcf.com', KEY = 'cd1016691926c109228e328fea7fd788'; // public by design: the same value is in /cd1016691926c109228e328fea7fd788.txt
let urls = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
if (process.argv[2] !== 'all') {
  const ch = new Set(execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(f => f.endsWith('index.html')).map(f => `https://${HOST}/${f.replace(/index\.html$/, '')}`));
  urls = urls.filter(u => ch.has(u));
}
if (!urls.length) { console.log('IndexNow: nothing to send'); process.exit(0); }
const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls });
// one accepting engine passes the addresses on to the others; a new key can be refused (403) until it has been checked
const k = await fetch(`https://${HOST}/${KEY}.txt`); console.log(`key file: HTTP ${k.status}, ${(await k.text()).trim() === KEY ? 'correct' : 'WRONG'}`);
for (const e of ['https://api.indexnow.org/indexnow', 'https://www.bing.com/indexnow', 'https://search.seznam.cz/indexnow']) {
  const r = await fetch(e, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body }).catch(x => ({ status: x.message, text: async () => '' }));
  console.log(`IndexNow: ${urls.length} addresses to ${new URL(e).host}, HTTP ${r.status} ${(await r.text()).slice(0, 200)}`); // 200 or 202 = accepted; never fails the build
}
