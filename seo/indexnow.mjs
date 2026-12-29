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
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }) });
console.log(`IndexNow: ${urls.length} addresses, HTTP ${r.status}`); // 200 or 202 = accepted; never fails the build
