// Arádi Market - builds product, category and shipping pages, 404.html and sitemap.xml.
// Runs in GitHub Actions every night. Reads the same public data as shop.html.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ABOUT } from './about.mjs';
import HAL, { HNAMES, HGROUPS } from './halal.mjs';
import RAM, { YEAR, TIMES, NAMES, GROUPS } from './ramadan.mjs';

const ROOT = process.env.SITE_ROOT || process.cwd();
const SITE = 'https://aradimcf.com';
const LANGS = ['en', 'hu', 'fa'];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const changed = [];
function write(f, s) {
  const p = path.join(ROOT, f);
  if (fs.existsSync(p) && fs.readFileSync(p, 'utf8') === s) return;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, s); changed.push(f);
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

// ---------- data ----------
const shop = read('shop.html');
function between(a, b) {
  const i = shop.indexOf(a); if (i < 0) throw new Error('not found in shop.html: ' + a);
  const j = shop.indexOf(b, i); if (j < 0) throw new Error('end not found for: ' + a);
  return shop.slice(i, j + b.length);
}
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(read('name-fixes.js'), ctx);
const fixName = ctx.window.fixName;
vm.runInContext(
  between('const nameTranslations = {', '\n};').replace('const ', 'var ') + '\n' +
  between('function categorize(', '\n}\n') + '\nthis.tr=nameTranslations;this.categorize=categorize;', ctx);

async function table(name, order) {
  if (process.env.FIXTURE) return JSON.parse(fs.readFileSync(process.env.FIXTURE, 'utf8'))[name];
  const url = shop.match(/https:\/\/[a-z0-9]+\.supabase\.co/)[0];
  const key = shop.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+|sb_publishable_[\w-]+/)[0];
  const out = [];
  for (let from = 0; ; from += 1000) {
    const r = await fetch(`${url}/rest/v1/${name}?select=*&order=${order}&limit=1000&offset=${from}`,
      { headers: { apikey: key, Authorization: 'Bearer ' + key } });
    if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
    const rows = await r.json(); out.push(...rows);
    if (rows.length < 1000) return out;
  }
}
const catIds = { 'لبنیات': 'dairy', 'نوشیدنی': 'drink', 'ترشیجات و مربا': 'pickle', 'برنج و حبوبات': 'rice', 'ادویه و چاشنی': 'spice', 'کنسرو': 'canned', 'نان و شیرینی': 'bread', 'تنقلات': 'snack', 'فریزری': 'frozen', 'سبزیجات خشک': 'dry_herbs', 'خشکبار': 'dried', 'سوسیس و کالباس': 'sausage', 'رب و سس': 'sauce', 'عرقیات': 'herbal', 'صنایع دستی': 'craft', 'زیورآلات دست‌ساز': 'jewelry' };
const CATS = {
  dairy: ['Dairy', 'Tejtermékek', 'لبنیات'], drink: ['Drinks & syrups', 'Italok és szörpök', 'نوشیدنی و شربت'],
  pickle: ['Pickles & jams', 'Savanyúságok és lekvárok', 'ترشی و مربا'], rice: ['Rice & legumes', 'Rizs és hüvelyesek', 'برنج و حبوبات'],
  spice: ['Spices & saffron', 'Fűszerek és sáfrány', 'ادویه و زعفران'], canned: ['Canned food', 'Konzervek', 'کنسرو'],
  bread: ['Bread & Persian sweets', 'Kenyér és perzsa édességek', 'نان و شیرینی'], snack: ['Snacks', 'Rágcsálnivalók', 'تنقلات'],
  frozen: ['Frozen food', 'Fagyasztott termékek', 'فریزری'], dry_herbs: ['Dried herbs', 'Szárított zöldfűszerek', 'سبزیجات خشک'],
  dried: ['Dried fruits & nuts', 'Aszalt gyümölcsök és magvak', 'خشکبار'], sausage: ['Sausages', 'Kolbászok és virslik', 'سوسیس و کالباس'],
  sauce: ['Sauces & pastes', 'Szószok és sűrítmények', 'رب و سس'], herbal: ['Herbal waters', 'Gyógynövényvizek', 'عرقیات گیاهی'],
  craft: ['Persian handicrafts', 'Perzsa kézműves termékek', 'صنایع دستی ایرانی'], jewelry: ['Handmade jewelry', 'Kézműves ékszerek', 'زیورآلات دست‌ساز'],
};
const GLASS = new Set(['pickle', 'drink', 'sauce', 'herbal']); // often glass or bottles
const COOL = new Set(['dairy', 'frozen', 'sausage']); // needs cooling: not sent by post
const faRe = /[\u0600-\u06FF]/;
const dateOf = s => new Date(String(s).replace(/\./g, '-'));

const [products, overrides, batches] = [await table('products', 'id'), await table('catalog_overrides', 'product_id'), await table('batches', 'id')];
if (products.length < Number(process.env.MIN_PRODUCTS || 50)) throw new Error('Only ' + products.length + ' products came back - stopping so no page is lost.');
const ovBy = new Map(overrides.map(o => [String(o.product_id), o]));
const slugFile = 'seo/slugs.json';
const slugs = fs.existsSync(path.join(ROOT, slugFile)) ? JSON.parse(read(slugFile)) : {};
const slugify = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');

const items = [];
for (const p of products) {
  if (p.price == null || !(Number(p.price) > 0)) continue;
  const ov = ovBy.get(String(p.id)) || {};
  const tr = (ctx.tr[p.name] || '|').split('|');
  const ok = (...a) => a.find(x => x && !faRe.test(x));
  const name = { fa: ov.name_fa || p.name, en: fixName(ok(ov.name_en, tr[0])), hu: fixName(ok(ov.name_hu, tr[1])) };
  for (const l of ['en', 'hu']) if (!name[l]) name[l] = null; // not translated yet
  const lots = batches.filter(b => String(b.product_id) === String(p.id) && !(b.stock != null && b.stock <= 0) && !(b.expiry_date && new Date(b.expiry_date + 'T23:59:59') < new Date()));
  const sale = lots.filter(b => b.sale_price != null && Number(b.sale_price) < Number(p.price))
    .sort((a, b) => String(a.expiry_date || '9999').localeCompare(String(b.expiry_date || '9999')) || a.sale_price - b.sale_price)[0];
  const qty = p.stock == null ? null : p.stock + lots.reduce((s, b) => s + (b.stock || 0), 0);
  const out = !sale && ((qty !== null && qty <= 0) || (p.expire && dateOf(p.expire) < new Date()));
  let cats = (ov.categories || []).map(c => catIds[c] || c).filter(c => CATS[c]);
  if (!cats.length) cats = [...ctx.categorize(p.name, p.category)].filter(c => CATS[c]);
  if (!cats.length) cats = ['snack'];
  const key = String(p.id);
  slugs[key] ||= [slugify(name.en || name.hu || ''), key].filter(Boolean).join('-'); // the address never changes after the first build
  items.push({ id: p.id, name, slug: slugs[key], about: ABOUT.find(a => a[0].test(p.name.trim())) || null, price: Number(sale ? sale.sale_price : p.price), old: sale ? Number(p.price) : null, out: !!out, cats, img: /^https:\/\//.test(p.image_url || '') ? p.image_url : null, cool: cats.some(c => COOL.has(c)), glass: cats.some(c => GLASS.has(c)) });
}

// ---------- texts ----------
const T = {
  en: { dir: 'ltr', home: '/', homeN: 'Home', all: 'All products', cat: 'Products', store: 'Persian & international grocery in Budapest', inS: 'In stock', outS: 'Currently out of stock', order: 'Order in the online shop', wa: 'Ask on WhatsApp', ship: 'Delivery & shipping', same: 'More from this category', post: 'Can be posted within Hungary and to other countries. An estimated postage is charged in advance. After posting we settle the difference with you, based on the actual postage.', cool: 'This product needs cooling, so it is not sent by post. Pick it up in the store or order delivery in Budapest.', pick: 'Pick up at Balázs Béla utca 39, 1095 Budapest, or order delivery in Budapest (2,000–3,000 Ft).', buy: n => `${n} – buy in Budapest or by post | Arádi Market`, desc: (n, p, c) => `${n}: ${p} at Arádi Market, the Persian grocery in Budapest. ${c}. Store pickup, Budapest delivery${''}`, descPost: ' and posting abroad.', catT: c => `${c} – Persian grocery Budapest | Arádi Market`, catD: (c, n) => `${n} products in ${c} at Arádi Market, Budapest: prices, photos and availability. Order online, pick up or have it delivered.`, foot: 'Mon–Fri 10–13 and 15–20 · Sat 10–14 · Sun closed', price: 'Price' },
  hu: { dir: 'ltr', home: '/hu/', homeN: 'Főoldal', all: 'Összes termék', cat: 'Termékek', store: 'Perzsa és nemzetközi élelmiszerbolt Budapesten', inS: 'Raktáron', outS: 'Jelenleg nem kapható', order: 'Rendelés a webshopban', wa: 'Kérdés WhatsAppon', ship: 'Kiszállítás és postázás', same: 'További termékek ebből a kategóriából', post: 'Postán küldhető Magyarországon belül és külföldre is. Előzetesen becsült postaköltséget számítunk fel. Feladás után a tényleges díj alapján elszámoljuk a különbözetet.', cool: 'Ez a termék hűtést igényel, ezért postán nem küldjük. Átvehető a boltban, vagy budapesti kiszállítással rendelhető.', pick: 'Átvétel: Balázs Béla utca 39, 1095 Budapest, vagy budapesti kiszállítás (2 000–3 000 Ft).', buy: n => `${n} – Budapesten és postai úton | Arádi Market`, desc: (n, p, c) => `${n}: ${p} az Arádi Marketben, a budapesti perzsa élelmiszerboltban. ${c}. Bolti átvétel, budapesti kiszállítás`, descPost: ', postázás külföldre is.', catT: c => `${c} – perzsa élelmiszerbolt Budapest | Arádi Market`, catD: (c, n) => `${c}: ${n} termék az Arádi Marketben, árakkal, fotókkal és készletinformációval. Online rendelés, bolti átvétel vagy kiszállítás.`, foot: 'H–P 10–13 és 15–20 · Szo 10–14 · V zárva', price: 'Ár' },
  fa: { dir: 'rtl', home: '/fa/', homeN: 'خانه', all: 'همهٔ محصولات', cat: 'محصولات', store: 'فروشگاه ایرانی و بین‌المللی در بوداپست', inS: 'موجود', outS: 'فعلاً ناموجود', order: 'سفارش در فروشگاه آنلاین', wa: 'پرسش در واتساپ', ship: 'ارسال و پست', same: 'محصولات دیگر این دسته', post: 'ارسال با پست به سراسر مجارستان و کشورهای دیگر ممکن است. هزینهٔ پست ابتدا به‌صورت علی‌الحساب اعلام می‌شود و پس از ارسال، مابه‌التفاوت آن بر اساس هزینهٔ واقعی با شما تسویه می‌شود.', cool: 'این محصول باید خنک بماند و با پست ارسال نمی‌شود. از فروشگاه تحویل بگیرید یا در بوداپست با پیک سفارش دهید.', pick: 'تحویل از فروشگاه در بوداپست یا ارسال با پیک در بوداپست (۲٬۰۰۰ تا ۳٬۰۰۰ فورینت).', buy: n => `${n} | خرید در بوداپست و با پست | آرادی مارکت`, desc: (n, p, c) => `${n}: ${p} در آرادی مارکت، فروشگاه ایرانی در بوداپست. ${c}. تحویل در فروشگاه، ارسال در بوداپست`, descPost: ' و پست به خارج.', catT: c => `${c} | فروشگاه ایرانی بوداپست | آرادی مارکت`, catD: (c, n) => `${n} محصول در دستهٔ ${c} در آرادی مارکت بوداپست با قیمت، عکس و موجودی. سفارش آنلاین، تحویل در فروشگاه یا ارسال.`, foot: 'دوشنبه تا جمعه ۱۰ تا ۱۳ و ۱۵ تا ۲۰ · شنبه ۱۰ تا ۱۴ · یکشنبه تعطیل', price: 'قیمت' },
};
const GLASS_T = { en: 'Glass jars and bottles need extra packing, so please ask us before ordering by post.', hu: 'Az üveges termékek külön csomagolást igényelnek, ezért postai rendelés előtt kérdezzen rá.', fa: 'شیشه و بطری بسته‌بندی ویژه می‌خواهد؛ لطفاً پیش از سفارش پستی بپرسید.' };
const LN = { en: 'English', hu: 'Magyar', fa: 'فارسی', de: 'Deutsch', ar: 'العربية', tr: 'Türkçe' };
const ft = (n, l) => l === 'fa' ? n.toLocaleString('fa-IR') + ' فورینت' : l === 'hu' ? n.toLocaleString('hu-HU', { useGrouping: 'always' }).replace(/\s/g, ' ') + ' Ft' : n.toLocaleString('en-US') + ' Ft';
const ci = l => LANGS.indexOf(l);
const wa = t => 'https://wa.me/36705945722?text=' + encodeURIComponent(t);
const U = { p: (l, i) => `/${l}/p/${i.slug}/`, c: (l, c) => `/${l}/c/${c.replace('_', '-')}/`, all: l => `/${l}/products/`, s: l => `/${l}/shipping/`, r: l => `/${RAM[l] ? l : 'en'}/ramadan/`, h: l => `/${HAL[l] ? l : 'en'}/halal/` };
const TODAY = process.env.TODAY || new Date().toISOString().slice(0, 10);
const SEASON = TODAY >= YEAR.from && TODAY <= YEAR.until; // Ramadan links and dates are shown only then
const STORE = { '@type': 'GroceryStore', '@id': SITE + '/#store', name: 'Arádi Market', url: SITE + '/' };

const CSS = `@font-face{font-family:Inter;src:url(/fonts/inter-latin.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-200B,U+2010-206F,U+20AC,U+2122,U+2212}
@font-face{font-family:Inter;src:url(/fonts/inter-latin-ext.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF}
@font-face{font-family:Vazirmatn;src:url(/fonts/vazirmatn-arabic.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC}
@font-face{font-family:VazirLatin;src:url(/fonts/vazirmatn-latin.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-200B,U+2010-206F,U+20AC,U+2122,U+2212}
:root{--g:#1a7a4a;--gd:#0f5c36;--gold:#c9933a;--bg:#faf6ef;--card:#fff;--tx:#2d2318;--mut:#6b5d4f;--line:#eadfcc;--lk:#14663d}
@media (prefers-color-scheme:dark){:root{--bg:#16130f;--card:#211c16;--tx:#f2eadb;--mut:#bfae98;--line:#3a3127;--lk:#7fd1a5}}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,Vazirmatn,system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.7}
a{color:var(--lk)}html[lang=fa] body{font-family:Vazirmatn,VazirLatin,Tahoma,sans-serif;line-height:1.95}html[lang=fa] h1{line-height:1.55}html[lang=ar] body{font-family:Vazirmatn,VazirLatin,Tahoma,sans-serif;line-height:1.95}html[lang=ar] h1{line-height:1.55}.tm{max-width:720px}html[lang=fa] ol{list-style-type:persian}[lang=fa]{font-family:Vazirmatn,VazirLatin,Tahoma,sans-serif}img{max-width:100%}.w{max-width:1000px;margin:0 auto;padding:0 16px}
header{background:var(--gd);color:#fff}header .w{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;padding-top:12px;padding-bottom:12px}
header a{color:#fff;text-decoration:none}.b{display:flex;gap:10px;align-items:center;font-weight:800;margin-inline-end:auto}.b img{border-radius:10px;background:#fff}
.cr{font-size:14px;color:var(--mut);margin:18px 0}h1{font-size:clamp(24px,5vw,34px);line-height:1.3}h2{font-size:20px;margin:32px 0 12px}
.pd{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}@media(max-width:680px){.pd{grid-template-columns:minmax(0,1fr)}}
.ph{width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:16px;background:var(--line);display:block}
.pr{font-size:28px;font-weight:800;margin:12px 0 4px}.pr s{font-size:17px;font-weight:400;color:var(--mut);margin-inline-end:8px}
.st{font-weight:700;color:var(--lk)}.st.o{color:var(--mut)}.ct{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
.bt{display:inline-block;padding:12px 18px;border-radius:12px;font-weight:700;text-decoration:none;border:1px solid var(--line);background:var(--card)}.bt.m{background:var(--g);border-color:var(--g);color:#fff}
.ab{margin-top:12px;max-width:60ch}.np{object-fit:contain;padding:18%}
.nt{border-top:1px solid var(--line);padding-top:14px;margin-top:14px;color:var(--mut)}.nt p+p{margin-top:8px}
.gr{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.gr a{display:block;height:100%;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;text-decoration:none;color:var(--tx)}
.gr span{display:block;padding:8px 12px 0;font-size:15px;line-height:1.45}.gr b{display:block;padding:4px 12px 12px}.gr small{color:var(--mut);font-weight:400}
.cs{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:16px 0 24px}.cs a{display:block;padding:7px 14px;border-radius:20px;background:var(--card);border:1px solid var(--line);text-decoration:none}
.tm{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:15px}.tm td{white-space:nowrap}.tm th,.tm td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:start;vertical-align:bottom}.tm th{font-size:13px;line-height:1.4;color:var(--mut)}.tm .fr td{background:var(--card)}.tw{overflow-x:auto}
.tx{max-width:720px}.tx p,.tx ul,.tx ol{margin:0 0 12px}.tx ul,.tx ol{padding-inline-start:22px}.tx .ct{margin:0 0 12px}
footer{margin-top:48px;border-top:1px solid var(--line);color:var(--mut);font-size:14px;text-align:center;padding:24px 0 40px}footer p{margin-bottom:8px}
.azc{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 7px;font:500 12px/1.4 Inter,system-ui,sans-serif;color:var(--mut);text-decoration:none;direction:ltr;padding:14px 8px}.azc img{width:18px;height:18px;object-fit:contain}.azc b{color:#9a7414;letter-spacing:.05em}@media(prefers-color-scheme:dark){.azc b{color:#C9A84C}}@media(max-width:520px){.azs{display:none}.azu{flex-basis:100%;text-align:center}}`;

function page({ l, title, desc, url, alts, ld, body, img, noindex }) {
  const t = T[l] || T.en, S = SHIP[l] ? l : 'en';
  const nav = T[l] ? l : 'en';
  const alt = noindex ? '' : Object.entries(alts).map(([k, v]) => `<link rel="alternate" hreflang="${k}" href="${SITE}${v}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}${alts.en || alts.hu || alts.fa}">`;
  return `<!DOCTYPE html>
<html lang="${l}" dir="${l === 'ar' ? 'rtl' : t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${url}">\n${alt}`}
<meta property="og:site_name" content="Arádi Market">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img || SITE + '/og-logo.jpg')}">
<link rel="icon" href="/favicon-48.png">
<link rel="preload" href="/fonts/${l === 'fa' || l === 'ar' ? 'vazirmatn-arabic' : 'inter-latin'}.woff2" as="font" type="font/woff2" crossorigin>
${(ld || []).map(o => `<script type="application/ld+json">${json(o)}</script>`).join('\n')}
<script defer src="/ga.js"></script>
<style>${CSS}</style>
</head>
<body>
<header><div class="w"><a class="b" href="${l === 'ar' || l === 'tr' ? `/${l}/` : t.home}"><img src="/icon-192.png" alt="" width="40" height="40">ARÁDI Market</a><a href="${U.all(nav)}">${LABEL[l].all}</a><a href="${U.s(S)}">${LABEL[l].ship}</a><a href="/shop${T[l] ? '?lang=' + l : '?lang=en'}">🛒 ${LABEL[l].shop}</a></div></header>
<main class="w">
${body}
</main>
<footer><div class="w">
<p>${Object.entries(alts || {}).filter(([k]) => k !== l).map(([k, v]) => `<a href="${v}" hreflang="${k}" lang="${k}">${LN[k]}</a>`).join(' · ')}</p>
<p><bdi>Balázs Béla utca 39, 1095 Budapest</bdi> · <a href="tel:+36705945722" dir="ltr" style="white-space:nowrap">+36 70 594 5722</a></p>
<p>${LABEL[l].foot}</p>
<p><a href="${U.h(l)}">${HAL[l].h}</a></p>
${SEASON ? `<p>🌙 <a href="${U.r(l)}">${RAM[l].h}</a></p>\n` : ''}${AZRIM}
</div></footer>
</body>
</html>
`;
}
const AZRIM = '<a class="azc" href="https://www.azrimstudio.com/?utm_source=aradimcf&amp;utm_medium=credit&amp;utm_campaign=products" target="_blank" rel="noopener" title="Azrim Studio — design &amp; web development, Budapest"><img src="/img/azrim.png" alt="Azrim Studio" width="18" height="18"><span>Designed &amp; developed by <b>AZRIM STUDIO</b></span><span class="azs">·</span><span class="azu">azrimstudio.com</span></a>';
const LABEL = {
  en: { all: 'Products', ship: 'Shipping', shop: 'Online shop', foot: T.en.foot }, hu: { all: 'Termékek', ship: 'Szállítás', shop: 'Webshop', foot: T.hu.foot },
  fa: { all: 'محصولات', ship: 'ارسال', shop: 'فروشگاه آنلاین', foot: T.fa.foot }, de: { all: 'Produkte', ship: 'Versand', shop: 'Onlineshop', foot: 'Mo–Fr 10–13 und 15–20 Uhr · Sa 10–14 Uhr · So geschlossen' },
  ar: { all: 'المنتجات', ship: 'الشحن', shop: 'المتجر الإلكتروني', foot: 'الاثنين–الجمعة 10–13 و15–20 · السبت 10–14 · الأحد مغلق' }, tr: { all: 'Ürünler', ship: 'Gönderim', shop: 'Online mağaza', foot: 'Pzt–Cum 10–13 ve 15–20 · Cmt 10–14 · Pazar kapalı' },
};
const crumbs = list => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });
const crumbHtml = list => `<nav class="cr">${list.map(([n, u], i) => i < list.length - 1 ? `<a href="${u}">${esc(n)}</a> › ` : esc(n)).join('')}</nav>`;
const card = (i, l) => `<li><a href="${U.p(l, i)}">${i.img ? `<img class="ph" src="${esc(i.img)}" alt="${esc(i.name[l])}" loading="lazy" width="300" height="300">` : `<img class="ph np" src="/img/cats/${i.cats[0]}.webp" alt="" loading="lazy" width="300" height="300">`}<span>${esc(i.name[l])}</span><b>${ft(i.price, l)}${i.out ? ` <small>${T[l].outS}</small>` : ''}</b></a></li>`;

// ---------- shipping page ----------
const SHIP = {
  en: { t: 'Persian food shipped from Budapest to Europe | Arádi Market', d: 'Arádi Market sends Persian groceries, spices, sweets and handicrafts by post across Hungary and to other countries. Large orders go by cargo.', h: 'Persian groceries, sent from Budapest', p: 'Arádi Market is a Persian grocery in Budapest. We send orders by post everywhere in Hungary and to other countries. Large orders can travel by cargo.',
    s: [['How to order from outside Budapest', '<ol><li>Look through the <a href="/en/products/">products</a> and note what you want.</li><li>Send us the list with your country and postcode on WhatsApp.</li><li>We confirm availability, the estimated postage and how to pay before anything is sent.</li></ol>'], ['What does postage cost?', '<p>Postage depends on the weight of the parcel and the destination. Before posting we tell you an estimated amount, which you pay in advance. Once the parcel is posted and the actual cost is known, we settle the difference: if it cost less we pay you back, if it cost more you pay the rest.</p>'], ['What can be posted?', '<p>Rice, tea, saffron, spices, dried herbs, dried fruit, nuts, sweets, handicrafts and jewelry. Jars and bottles need extra packing, so ask us first. Frozen food, dairy and sausages need cooling and are not posted.</p>'], ['Large and wholesale orders', '<p>If an order is too big for the post, we can send it with a cargo company. Tell us the products, quantities and destination for a quote.</p>'], ['Delivery in Budapest', '<p>2,000 Ft to districts VII, VIII, IX and XI, 3,000 Ft to other districts. Order in the <a href="/shop?lang=en">online shop</a>. Store pickup is free.</p>']], c: 'Send your list on WhatsApp', m: 'Hello, I would like to order from abroad. Country and postcode: ' },
  hu: { t: 'Perzsa élelmiszer postai úton, Magyarországon és külföldre | Arádi Market', d: 'Az Arádi Market perzsa élelmiszert, fűszert, édességet és kézműves terméket küld postán egész Magyarországra és külföldre. Nagy tételek cargóval.', h: 'Perzsa élelmiszer házhoz, Budapesten kívülre is', p: 'Az Arádi Market perzsa élelmiszerbolt Budapesten. Postán küldünk csomagot egész Magyarországra és külföldre is. A nagy rendeléseket cargo cég szállíthatja.',
    s: [['Rendelés Budapesten kívülről', '<ol><li>Nézze meg a <a href="/hu/products/">termékeket</a>, és írja össze, mit szeretne.</li><li>Küldje el a listát WhatsAppon az országgal és az irányítószámmal együtt.</li><li>Feladás előtt visszaigazoljuk a készletet, a becsült postaköltséget és a fizetés módját.</li></ol>'], ['Mennyibe kerül a postázás?', '<p>A postaköltség a csomag súlyától és a célországtól függ. Feladás előtt megadunk egy becsült összeget, ezt előre kell kifizetni. A feladás után, a tényleges díj ismeretében elszámoljuk a különbözetet: ha kevesebb lett, visszatérítjük, ha több, azt utólag kérjük.</p>'], ['Mit lehet postán küldeni?', '<p>Rizst, teát, sáfrányt, fűszereket, szárított zöldfűszereket, aszalt gyümölcsöt, magvakat, édességet, kézműves terméket és ékszert. Az üveges termékek külön csomagolást igényelnek, ezekről kérdezzen előbb. A fagyasztott árut, a tejterméket és a kolbászt hűteni kell, ezért postán nem küldjük.</p>'], ['Nagy tétel és viszonteladás', '<p>Ha a rendelés túl nagy a postához, cargo céggel is elküldhetjük. Írja meg a termékeket, a mennyiséget és a célállomást, és adunk ajánlatot.</p>'], ['Kiszállítás Budapesten', '<p>A VII., VIII., IX. és XI. kerületbe 2 000 Ft, a többi kerületbe 3 000 Ft. Rendelés a <a href="/shop?lang=hu">webshopban</a>. A bolti átvétel ingyenes.</p>']], c: 'Lista küldése WhatsAppon', m: 'Jó napot! Budapesten kívülre szeretnék rendelni. Ország és irányítószám: ' },
  de: { t: 'Persische Lebensmittel per Post aus Budapest | Arádi Market', d: 'Arádi Market verschickt persische Lebensmittel, Gewürze, Süßwaren und Kunsthandwerk per Post aus Budapest, auch nach Österreich und Deutschland.', h: 'Persische Lebensmittel aus Budapest', p: 'Arádi Market ist ein persisches Lebensmittelgeschäft in Budapest. Wir verschicken Bestellungen per Post in andere Länder, zum Beispiel nach Österreich und Deutschland. Große Bestellungen können per Spedition reisen.',
    s: [['So bestellen Sie', '<ol><li>Sehen Sie sich die <a href="/en/products/" hreflang="en">Produkte (auf Englisch)</a> an und notieren Sie Ihre Wünsche.</li><li>Schicken Sie uns die Liste mit Land und Postleitzahl per WhatsApp.</li><li>Vor dem Versand bestätigen wir Verfügbarkeit, geschätztes Porto und Zahlungsart.</li></ol>'], ['Was kostet der Versand?', '<p>Das Porto hängt von Gewicht und Zielland ab. Vor dem Versand nennen wir Ihnen einen geschätzten Betrag, den Sie im Voraus bezahlen. Sobald das Paket aufgegeben ist und die tatsächlichen Kosten feststehen, rechnen wir die Differenz ab: War es günstiger, erstatten wir den Rest, war es teurer, zahlen Sie den Unterschied nach.</p>'], ['Was können wir verschicken?', '<p>Reis, Tee, Safran, Gewürze, getrocknete Kräuter, Trockenfrüchte, Nüsse, Süßwaren, Kunsthandwerk und Schmuck. Gläser und Flaschen brauchen eine besondere Verpackung, bitte fragen Sie vorher. Tiefkühlware, Milchprodukte und Wurst müssen gekühlt werden und werden nicht verschickt.</p>'], ['Große Bestellungen und Wiederverkäufer', '<p>Ist eine Bestellung zu groß für die Post, können wir sie per Spedition schicken. Nennen Sie uns Produkte, Mengen und Zielort für ein Angebot.</p>'], ['Besuch im Geschäft', '<p>Sie finden uns in der Balázs Béla utca 39, 1095 Budapest.</p>']], c: 'Liste per WhatsApp senden', m: 'Hello, I would like to order from abroad. Country and postcode: ' },
  fa: { t: 'ارسال مواد غذایی ایرانی از بوداپست به اروپا | آرادی مارکت', d: 'آرادی مارکت مواد غذایی ایرانی، ادویه، شیرینی و صنایع دستی را با پست به سراسر مجارستان و کشورهای دیگر می‌فرستد. سفارش‌های بزرگ با کارگو.', h: 'خرید مواد غذایی ایرانی از بوداپست، از هر جای اروپا', p: 'آرادی مارکت فروشگاه ایرانی در بوداپست است. سفارش‌ها را با پست به سراسر مجارستان و کشورهای دیگر می‌فرستیم. سفارش‌های بزرگ با شرکت کارگو هم قابل ارسال است.',
    s: [['روش سفارش از بیرون بوداپست', '<ol><li>در صفحهٔ <a href="/fa/products/">محصولات</a> کالاهای دلخواه را انتخاب و یادداشت کنید.</li><li>فهرست را همراه نام کشور و کد پستی در واتساپ بفرستید.</li><li>پیش از ارسال، موجودی کالا، هزینهٔ علی‌الحساب پست و روش پرداخت را به شما اعلام می‌کنیم.</li></ol>'], ['هزینهٔ پست چقدر است؟', '<p>هزینهٔ پست به وزن بسته و کشور مقصد بستگی دارد. پیش از ارسال، مبلغی به‌صورت علی‌الحساب اعلام و دریافت می‌شود. پس از پست شدن بسته و مشخص شدن هزینهٔ واقعی، مابه‌التفاوت آن تسویه می‌شود: اگر کمتر شده باشد به شما برمی‌گردانیم و اگر بیشتر شده باشد، باقی آن را شما می‌پردازید.</p>'], ['چه چیزهایی با پست فرستاده می‌شود؟', '<p>برنج، چای، زعفران، ادویه، سبزی خشک، خشکبار، شیرینی، صنایع دستی و زیورآلات. شیشه و بطری بسته‌بندی ویژه می‌خواهد؛ لطفاً پیش از سفارش بپرسید. محصولات منجمد، لبنیات و سوسیس باید خنک بمانند و با پست فرستاده نمی‌شوند.</p>'], ['سفارش بزرگ و عمده', '<p>اگر سفارش برای پست بزرگ باشد، با شرکت کارگو می‌فرستیم. نام کالا، تعداد و مقصد را بنویسید تا قیمت بدهیم.</p>'], ['ارسال در بوداپست', '<p>مناطق ۷، ۸، ۹ و ۱۱: ۲٬۰۰۰ فورینت، مناطق دیگر: ۳٬۰۰۰ فورینت. سفارش در <a href="/shop?lang=fa">فروشگاه آنلاین</a>. تحویل در فروشگاه رایگان است.</p>']], c: 'ارسال فهرست در واتساپ', m: 'سلام، می‌خواهم از بیرون بوداپست سفارش بدهم. کشور و کد پستی: ' },
};

// ---------- write pages ----------
const urls = []; // [url, alts]
const sAlts = Object.fromEntries(Object.keys(SHIP).map(l => [l, U.s(l)]));
for (const [l, s] of Object.entries(SHIP)) {
  write(`${l}/shipping/index.html`, page({ l, title: s.t, desc: s.d, url: U.s(l), alts: sAlts,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: s.h, url: SITE + U.s(l), inLanguage: l, about: STORE }],
    body: `<div class="tx"><h1 style="margin:28px 0 12px">${s.h}</h1><p>${s.p}</p><div class="ct"><a class="bt m" href="${wa(s.m)}" rel="noopener">${s.c}</a></div>${s.s.map(([h, b]) => `<h2>${h}</h2>${b}`).join('\n')}</div>` }));
  urls.push([U.s(l), sAlts]);
}
// ---------- Ramadan page ----------
const rAlts = Object.fromEntries(Object.keys(RAM).map(l => [l, U.r(l)]));
const byId = new Map(items.map(i => [String(i.id), i]));
const local = l => { // names, prices and cards in a language that may have no product pages of its own (ar, tr, de)
  const pl = LANGS.includes(l) ? l : 'en', k = ['ar', 'tr', 'de'].indexOf(l);
  const nm = i => k < 0 ? i.name[l] : (NAMES[i.id] || HNAMES[i.id] || [])[k];
  const money = n => pl === l ? ft(n, l) : n.toLocaleString(l === 'ar' ? 'en-US' : 'de-DE') + ' Ft';
  const outT = { ar: 'غير متوفر حالياً', tr: 'şu an yok', de: 'zurzeit nicht verfügbar' }[l] || T[pl].outS;
  const cards = g => `<ul class="gr">${g.map(i => `<li><a href="${U.p(pl, i)}"${pl === l ? '' : ' hreflang="en"'}>${i.img ? `<img class="ph" src="${esc(i.img)}" alt="${esc(nm(i))}" loading="lazy" width="300" height="300">` : `<img class="ph np" src="/img/cats/${i.cats[0]}.webp" alt="" loading="lazy" width="300" height="300">`}<span>${esc(nm(i))}</span><b>${money(i.price)}${i.out ? ` <small>${outT}</small>` : ''}</b></a></li>`).join('')}</ul>`;
  return { pl, nm, cards, home: l === 'ar' || l === 'tr' ? `/${l}/` : T[pl].home };
};
for (const [l, s] of Object.entries(RAM)) {
  const { pl, nm, cards, home } = local(l);
  const groups = GROUPS.map(g => g.map(id => byId.get(String(id))).filter(i => i && nm(i)).sort((a, b) => a.out - b.out));
  const loc = l === 'fa' ? 'fa-IR-u-ca-gregory' : l === 'ar' ? 'ar-EG-u-nu-latn' : l === 'en' ? 'en-GB' : l;
  const day = (d, o) => new Date(d + 'T12:00:00Z').toLocaleDateString(loc, { timeZone: 'UTC', ...o });
  const hm = x => l === 'fa' ? x.replace(/\d/g, c => '۰۱۲۳۴۵۶۷۸۹'[c]) : x;
  const table = `<h2 id="times">${s.tt}</h2><div class="tw"><table class="tm"><thead><tr>${s.th.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${TIMES.map((r, n) => `<tr${new Date(r[0]).getUTCDay() === 5 ? ' class="fr"' : ''}><td>${(n + 1).toLocaleString(l === 'fa' ? 'fa-IR' : 'en-US')}</td><td>${day(r[0], { weekday: 'short', day: 'numeric', month: 'short' })}</td>${r.slice(1).map(x => `<td>${hm(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p style="color:var(--mut);margin-top:12px;max-width:720px">${s.tn}</p>`;
  const lead = groups[0].find(i => i.img && !i.out) || groups[0][0];
  const plain = x => x.replace(/<[^>]+>/g, '');
  const qs = SEASON ? [[s.dt, s.dp], ...s.q] : s.q, flat = groups.flat().filter(i => !i.out);
  write(`${l}/ramadan/index.html`, page({ l, title: SEASON ? s.t : s.t0, desc: SEASON ? s.d : s.d0, url: U.r(l), alts: rAlts, img: lead && lead.img,
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: s.h, description: SEASON ? s.d : s.d0, url: SITE + U.r(l), inLanguage: l, about: STORE,
      mainEntity: { '@type': 'ItemList', numberOfItems: flat.length, itemListElement: flat.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: nm(i), url: SITE + U.p(pl, i) })) } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l, mainEntity: qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) },
    crumbs([[l === pl ? T[pl].homeN : 'Arádi Market', home], [s.h, U.r(l)]])],
    body: `<div class="tx"><h1 style="margin:28px 0 12px">${s.h}</h1><p>${s.p}</p><div class="ct"><a class="bt m" href="/shop?lang=${pl}">${s.c}</a><a class="bt" href="${esc(wa(s.m))}" rel="noopener">${s.w}</a>${SEASON ? `<a class="bt" href="#times">${s.tt}</a>` : ''}</div>${SEASON ? `<h2>${s.dt}</h2><p>${s.dp}</p>` : ''}</div>
${groups.map((g, n) => g.length ? `<h2>${s.g[n]}</h2>${cards(g)}` : '').join('\n')}
${SEASON ? table : ''}
<div class="tx"><h2>${s.b}</h2><ul>${s.bl.map(x => `<li>${x}</li>`).join('')}</ul><h2>${s.r}</h2><p>${s.rp}</p><ul>${s.ri.map(x => `<li>${x}</li>`).join('')}</ul><ol>${s.rs.map(x => `<li>${x}</li>`).join('')}</ol><h2>${s.e}</h2><p>${s.ep}</p><h2>${s.f}</h2>${s.q.map(([q, a]) => `<h3 style="font-size:17px;margin:14px 0 4px">${q}</h3><p>${a}</p>`).join('')}</div>` }));
  urls.push([U.r(l), rAlts]);
}
// ---------- halal page ----------
const hAlts = Object.fromEntries(Object.keys(HAL).map(l => [l, U.h(l)]));
for (const [l, s] of Object.entries(HAL)) {
  const { pl, nm, cards, home } = local(l), r = RAM[l];
  const groups = HGROUPS.map(g => g.map(id => byId.get(String(id))).filter(i => i && nm(i)).sort((a, b) => a.out - b.out));
  const buy = l === 'de' ? [r.bl[1], r.bl[2], `<a href="${U.s('de')}">Versand nach Österreich und Deutschland</a>`] : r.bl.slice(0, 2);
  write(`${l}/halal/index.html`, page({ l, title: s.t, desc: s.d, url: U.h(l), alts: hAlts,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: s.h, description: s.d, url: SITE + U.h(l), inLanguage: l, about: STORE },
      { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l, mainEntity: s.q.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      crumbs([[l === pl ? T[pl].homeN : 'Arádi Market', home], [s.h, U.h(l)]])],
    body: `<div class="tx"><h1 style="margin:28px 0 12px">${s.h}</h1><p>${s.p}</p><div class="ct"><a class="bt m" href="${U.all(pl)}">${s.all}</a><a class="bt" href="${esc(wa(s.m))}" rel="noopener">${r.w}</a></div></div>
${groups.map((g, n) => g.length ? `<h2>${s.g[n]}</h2>${cards(g)}` : '').join('\n')}
<div class="tx"><h2>${s.b}</h2><ul>${buy.map(x => `<li>${x}</li>`).join('')}</ul>${SEASON ? `<p>🌙 <a href="${U.r(l)}">${r.h}</a></p>` : ''}<h2>${r.f}</h2>${s.q.map(([q, a]) => `<h3 style="font-size:17px;margin:14px 0 4px">${q}</h3><p>${a}</p>`).join('')}</div>` }));
  urls.push([U.h(l), hAlts]);
}
const keep = new Set();
for (const l of LANGS) {
  const t = T[l], mine = items.filter(i => i.name[l]);
  const catList = Object.keys(CATS).filter(c => mine.some(i => i.cats.includes(c)));
  const chips = `<ul class="cs">${catList.map(c => `<li><a href="${U.c(l, c)}">${CATS[c][ci(l)]}</a></li>`).join('')}</ul>`;
  const byStock = a => [...a].sort((x, y) => x.out - y.out || x.name[l].localeCompare(y.name[l], l));
  const aAlts = Object.fromEntries(LANGS.map(k => [k, U.all(k)]));
  write(`${l}/products/index.html`, page({ l, title: t.catT(t.all), desc: t.catD(t.all, mine.length), url: U.all(l), alts: aAlts,
    ld: [crumbs([[t.homeN, t.home], [t.cat, U.all(l)]])], body: `${crumbHtml([[t.homeN, t.home], [t.cat, '']])}<h1>${t.all}</h1>${chips}<ul class="gr">${byStock(mine).map(i => card(i, l)).join('')}</ul>` }));
  urls.push([U.all(l), aAlts]);
  for (const c of catList) {
    const n = CATS[c][ci(l)], list = byStock(mine.filter(i => i.cats.includes(c)));
    const alts = Object.fromEntries(LANGS.filter(k => items.some(i => i.name[k] && i.cats.includes(c))).map(k => [k, U.c(k, c)]));
    const cr = [[t.homeN, t.home], [t.cat, U.all(l)], [n, U.c(l, c)]];
    const f = U.c(l, c).slice(1) + 'index.html'; keep.add(f);
    write(f, page({ l, title: t.catT(n), desc: t.catD(n, list.length), url: U.c(l, c), alts, ld: [crumbs(cr)], body: `${crumbHtml(cr)}<h1>${n}</h1>${chips}<ul class="gr">${list.map(i => card(i, l)).join('')}</ul>` }));
    urls.push([U.c(l, c), alts]);
  }
  for (const i of mine) {
    const n = i.name[l], cn = CATS[i.cats[0]][ci(l)], pr = ft(i.price, l), u = U.p(l, i);
    const alts = Object.fromEntries(LANGS.filter(k => i.name[k]).map(k => [k, U.p(k, i)]));
    const cr = [[t.homeN, t.home], [t.cat, U.all(l)], [cn, U.c(l, i.cats[0])], [n, u]];
    const more = byStock(mine.filter(x => x !== i && x.cats.includes(i.cats[0]) && !x.out)).slice(0, 6);
    const other = l === 'fa' ? i.name.en : i.name.fa;
    const about = i.about ? i.about[1 + ci(l)] : null;
    const ld = { '@context': 'https://schema.org', '@type': 'Product', name: n, ...(about ? { description: about } : {}), sku: String(i.id), category: cn, ...(other ? { alternateName: other } : {}), ...(i.img ? { image: [i.img] } : {}), offers: { '@type': 'Offer', url: SITE + u, price: i.price, priceCurrency: 'HUF', availability: 'https://schema.org/' + (i.out ? 'OutOfStock' : 'InStock'), seller: STORE } };
    const f = u.slice(1) + 'index.html'; keep.add(f);
    write(f, page({ l, title: t.buy(n), desc: t.desc(n, pr, cn) + (i.cool ? '.' : t.descPost), url: u, alts, img: i.img, ld: [ld, crumbs(cr)],
      body: `${crumbHtml(cr)}<div class="pd">${i.img ? `<img class="ph" src="${esc(i.img)}" alt="${esc(n)}" width="800" height="800">` : `<img class="ph np" src="/img/cats/${i.cats[0]}.webp" alt="" width="800" height="800">`}<div><h1>${esc(n)}</h1>${other ? `<p style="color:var(--mut)"><bdi lang="${l === 'fa' ? 'en' : 'fa'}">${esc(other)}</bdi></p>` : ''}<p class="pr">${i.old ? `<s>${ft(i.old, l)}</s>` : ''}${pr}</p><p class="st${i.out ? ' o' : ''}">${i.out ? t.outS : t.inS}</p>${about ? `<p class="ab">${esc(about)}</p>` : ''}<div class="ct"><a class="bt m" href="/shop?lang=${l}&amp;p=${i.id}">${t.order}</a><a class="bt" href="${esc(wa(n + ' ' + SITE + u))}" rel="noopener">${t.wa}</a></div><div class="nt"><p>${t.pick}</p><p>${i.cool ? t.cool : t.post + (i.glass ? ' ' + GLASS_T[l] : '')} <a href="${U.s(l)}">${t.ship}</a></p></div></div></div>${more.length ? `<h2>${t.same}</h2><ul class="gr">${more.map(x => card(x, l)).join('')}</ul>` : ''}` }));
    urls.push([u, alts]);
  }
}
// remove pages of products that no longer exist
for (const l of LANGS) for (const k of ['p', 'c']) {
  const d = path.join(ROOT, l, k); if (!fs.existsSync(d)) continue;
  for (const s of fs.readdirSync(d)) if (!keep.has(`${l}/${k}/${s}/index.html`)) { fs.rmSync(path.join(d, s), { recursive: true }); changed.push(`- ${l}/${k}/${s}`); }
}
write(slugFile, JSON.stringify(slugs, null, 1) + '\n');
write('404.html', page({ l: 'en', title: 'Page not found | Arádi Market', desc: 'This page does not exist.', noindex: true, alts: null,
  body: `<div class="tx" style="padding:48px 0"><h1>Page not found</h1><p>This product or page is no longer here.</p><p lang="hu">Ez az oldal nem található.</p><p lang="fa" dir="rtl">این صفحه پیدا نشد.</p><div class="ct"><a class="bt m" href="/en/products/">All products</a><a class="bt" href="/hu/products/">Összes termék</a><a class="bt" href="/fa/products/">همهٔ محصولات</a></div></div>` }));

// ---------- sitemap ----------
const homeAlts = { en: '/', fa: '/fa/', ar: '/ar/', tr: '/tr/', hu: '/hu/' };
const all = [...Object.values(homeAlts).map(u => [u, homeAlts]), ['/shop', null], ...urls];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  all.map(([u, a]) => `<url><loc>${SITE}${u}</loc>${a ? Object.entries(a).map(([k, v]) => `<xhtml:link rel="alternate" hreflang="${k}" href="${SITE}${v}"/>`).join('') : ''}</url>`).join('\n') + '\n</urlset>\n');
console.log(`${items.length} products, ${all.length} addresses, ${changed.length} files changed`);
for (const l of ['en', 'hu']) { const m = items.filter(i => !i.name[l]); console.log(`no ${l} name yet: ${m.length}`); m.forEach(i => console.log('  ' + i.id + ' ' + i.name.fa)); }
