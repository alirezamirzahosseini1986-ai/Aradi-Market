// Privacy notice + company details (/hu|en|fa/privacy/). Change the date when the text changes.
// Every statement describes what the shop really does; update it when a service is added or removed.
export const COMPANY = { name: 'Avicenna European Exhibition Events Kft.', seat: '1089 Budapest, Orczy út 3-5.', reg: '01-09-390012', tax: '27436042-2-42', shop: '1094 Budapest, Balázs Béla utca 39.', tel: '+36 70 594 5722' };
const C = COMPANY, b = s => `<bdi dir="ltr">${s}</bdi>`, tel = `<a href="tel:+36705945722" dir="ltr" style="white-space:nowrap">${C.tel}</a>`;
const list = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const dl = a => `<table class="pv">${a.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</table>`;
const NAIH = `<a href="https://naih.hu" rel="noopener">naih.hu</a>`;

export const PRIVACY = {
  hu: { t: 'Adatkezelési tájékoztató és cégadatok | Arádi Market', d: 'Milyen adatokat kezel az Arádi Market, miért, meddig, és hogyan kérheti a törlésüket. Az üzemeltető cég adatai.', h: 'Adatkezelési tájékoztató és cégadatok', up: 'Hatályos: 2026. december 29-től',
    p: 'Csak annyi adatot kérünk, amennyi a rendeléshez, a kiszállításhoz és a klubtagsághoz kell. Az adatait nem adjuk el.',
    s: [
      ['Ki kezeli az adatokat?', dl([['Cég', b(C.name)], ['Székhely', C.seat], ['Cégjegyzékszám', b(C.reg)], ['Adószám', b(C.tax)], ['Üzlet', `Arádi Market, ${C.shop}`], ['Telefon, WhatsApp', tel], ['Tárhelyszolgáltató', 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA']])],
      ['Milyen adatokat kezelünk, és miért?', list([
        '<b>Rendelés:</b> név, telefonszám, cím, a rendelt termékek, az időpont, a fizetés módja és a megjegyzés. Ezek nélkül nem tudjuk teljesíteni a rendelést. Jogalap: szerződés teljesítése.',
        '<b>Számviteli bizonylatok:</b> a vásárlás adatai. Jogalap: jogi kötelezettség.',
        '<b>Vásárlói klub:</b> név, telefonszám, e-mail, cím és születésnap, valamint a pontok és a vásárlások. A nem, a családi állapot, az évforduló, a foglalkozás, a kedvenc termékek és a „honnan hallott rólunk” megadása nem kötelező. Jogalap: az Ön hozzájárulása.',
        '<b>Klubüzenetek:</b> ajánlatok és születésnapi ajándék Telegramon vagy e-mailben. Jogalap: hozzájárulás, amelyet bármikor visszavonhat.',
        '<b>Ajándékkártya és meghívás:</b> a vásárló neve és telefonszáma, a megajándékozott neve, az üzenet és a meghívókód. Jogalap: szerződés teljesítése.',
        '<b>Belépés:</b> egyszer használatos kód és a készülékén tárolt belépési azonosító.',
        '<b>WhatsApp, telefon:</b> amit Ön megír vagy elmond nekünk, például postai rendeléskor.'])],
      ['Kik kaphatják meg az adatokat?', '<p>Csak azok, akikre a szolgáltatáshoz szükség van:</p>' + list([
        '<b>Supabase:</b> a rendelések és a klubtagok adatbázisa, frankfurti (EU) szerveren.',
        '<b>GitHub:</b> a weboldal tárhelye.',
        '<b>Telegram:</b> az üzlet itt kap értesítést az új rendelésekről, és itt kap üzenetet Ön is, ha összekapcsolta a Telegramját.',
        '<b>Brevo:</b> e-mailek küldése.',
        '<b>WhatsApp (Meta):</b> ha WhatsAppon ír nekünk.',
        '<b>Futár, posta vagy fuvarozó cég:</b> a kézbesítéshez szükséges név, cím és telefonszám.',
        '<b>OpenStreetMap:</b> a szállítási cím helyének kereséséhez a cím, név nélkül.',
        '<b>Revolut, Wise:</b> ha így fizet. Bankkártyaadatot a weboldal nem kér és nem tárol.',
        '<b>Google Fonts, Google Maps, jsDelivr, Unsplash:</b> betűtípust, térképet, programkódot és képet töltenek be, ezért látják az IP-címét.',
        '<b>Könyvelő és hatóság:</b> ha jogszabály előírja.']) + '<p>E szolgáltatók egy része az Európai Gazdasági Térségen kívül, például az USA-ban is kezelhet adatot. Ilyenkor a GDPR V. fejezete szerinti garanciák, például általános szerződési feltételek vagy megfelelőségi határozat alapján történik a továbbítás.</p>'],
      ['Meddig őrizzük meg?', list(['Számviteli bizonylatok: 8 évig (2000. évi C. törvény 169. §).', 'A rendelés többi adata: legfeljebb 5 évig, az esetleges igények elévüléséig.', 'Klubtagság: amíg tag, vagy amíg nem kéri a törlést.', 'Belépési kód: 10 percig érvényes.', 'Statisztikai sütik: legfeljebb 2 évig, vagy amíg vissza nem vonja a hozzájárulást.'])],
      ['Sütik és a böngészőben tárolt adatok', '<p>A bolt működéséhez a böngészője megjegyzi például a belépést és a beállításait. Ehhez nem kérünk hozzájárulást, mert a szolgáltatáshoz szükséges.</p><p>A Google Analytics csak akkor indul el, ha az „Elfogadom” gombot választja. Látogatásokat és rendelési eseményeket mér, hirdetésre nem használjuk, nevet és telefonszámot nem küldünk neki. A döntését az oldal alján, a „Sütibeállítások” gombbal módosíthatja.</p>'],
      ['Az Ön jogai', `<p>Kérheti, hogy megmutassuk, kijavítsuk, töröljük vagy átadjuk az adatait, korlátozzuk a kezelésüket, és tiltakozhat is ellene. A hozzájárulását bármikor visszavonhatja; ez a korábbi adatkezelést nem érinti.</p>${list([`Hívjon vagy írjon WhatsAppon: ${tel}, vagy küldjön levelet a székhelyünkre. Egy hónapon belül válaszolunk.`, 'A Telegram-üzeneteket a /stop paranccsal állíthatja le.'])}<p>Panaszt tehet a Nemzeti Adatvédelmi és Információszabadság Hatóságnál (1055 Budapest, Falk Miksa utca 9-11., <bdi dir="ltr" style="white-space:nowrap">+36 1 391 1400</bdi>, ${NAIH}), vagy bírósághoz fordulhat.</p>`],
      ['Változások', '<p>Ha változik az adatkezelés, ezt az oldalt frissítjük. A magyar, az angol és a perzsa változat eltérése esetén a magyar az irányadó.</p>']] },
  en: { t: 'Privacy notice and company details | Arádi Market', d: 'Which data Arádi Market keeps, why, for how long, and how to have it deleted. Details of the company that runs the shop.', h: 'Privacy notice and company details', up: 'In force from 29 December 2026',
    p: 'We ask only for the data needed for your order, its delivery and club membership. We do not sell your data.',
    s: [
      ['Who is responsible for your data?', dl([['Company', b(C.name)], ['Registered seat', b(C.seat)], ['Company registration no.', b(C.reg)], ['Tax number', b(C.tax)], ['Shop', b(`Arádi Market, ${C.shop}`)], ['Phone, WhatsApp', tel], ['Website hosting', 'GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA']])],
      ['What data do we use, and why?', list([
        '<b>Orders:</b> name, phone number, address, products, time, payment method and your note. We cannot fulfil an order without them. Legal basis: performance of a contract.',
        '<b>Accounting records:</b> details of the purchase. Legal basis: legal obligation.',
        '<b>Customer club:</b> name, phone number, e-mail, address and birthday, plus your points and purchases. Gender, marital status, anniversary, occupation, favourite products and how you heard about us are optional. Legal basis: your consent.',
        '<b>Club messages:</b> offers and a birthday gift by Telegram or e-mail. Legal basis: consent, which you can withdraw at any time.',
        '<b>Gift cards and invitations:</b> the buyer’s name and phone number, the recipient’s name, the message and the invite code. Legal basis: performance of a contract.',
        '<b>Signing in:</b> a one-time code and a sign-in token stored on your device.',
        '<b>WhatsApp and phone:</b> whatever you write or tell us, for example when ordering by post.'])],
      ['Who can receive the data?', '<p>Only those needed to provide the service:</p>' + list([
        '<b>Supabase:</b> database of orders and club members, on a server in Frankfurt (EU).',
        '<b>GitHub:</b> hosting of the website.',
        '<b>Telegram:</b> the shop is notified of new orders here, and you receive messages here if you connected your Telegram.',
        '<b>Brevo:</b> sending e-mails.',
        '<b>WhatsApp (Meta):</b> if you write to us on WhatsApp.',
        '<b>Courier, post or cargo company:</b> the name, address and phone number needed for delivery.',
        '<b>OpenStreetMap:</b> the delivery address without a name, to find it on the map.',
        '<b>Revolut, Wise:</b> if you pay this way. The website never asks for or stores bank card details.',
        '<b>Google Fonts, Google Maps, jsDelivr, Unsplash:</b> they load fonts, the map, program code and a picture, so they see your IP address.',
        '<b>Accountant and authorities:</b> where the law requires it.']) + '<p>Some of these providers may also process data outside the European Economic Area, for example in the USA. Such transfers rely on the safeguards in Chapter V of the GDPR, such as standard contractual clauses or an adequacy decision.</p>'],
      ['How long do we keep it?', list(['Accounting records: 8 years (section 169 of Hungarian Act C of 2000).', 'Other order data: up to 5 years, until possible claims expire.', 'Club membership: while you are a member, or until you ask us to delete it.', 'Sign-in code: valid for 10 minutes.', 'Statistics cookies: up to 2 years, or until you withdraw your consent.'])],
      ['Cookies and data stored in your browser', '<p>To make the shop work, your browser remembers things such as your sign-in and settings. This needs no consent because the service depends on it.</p><p>Google Analytics starts only if you choose “Accept”. It counts visits and order events, is not used for ads, and we do not send it names or phone numbers. You can change your choice with “Cookie settings” at the bottom of the page.</p>'],
      ['Your rights', `<p>You can ask us to show, correct, delete or hand over your data or to limit its use, and you can object to its use. You can withdraw your consent at any time; this does not affect earlier use.</p>${list([`Call us or write on WhatsApp: ${tel}, or send a letter to our registered seat. We answer within one month.`, 'To stop Telegram messages, send /stop to the bot.'])}<p>You can complain to the Hungarian data protection authority, NAIH (<bdi dir="ltr" style="white-space:nowrap">1055 Budapest, Falk Miksa utca 9-11.</bdi>, <bdi dir="ltr" style="white-space:nowrap">+36 1 391 1400</bdi>, ${NAIH}), or to the authority of your own EU country, or go to court.</p>`],
      ['Changes', '<p>We update this page when our use of data changes. If the Hungarian, English and Persian versions differ, the Hungarian one applies.</p>']] },
  fa: { t: 'حریم خصوصی و مشخصات شرکت | آرادی مارکت', d: 'آرادی مارکت چه اطلاعاتی را، چرا و تا چه زمانی نگه می‌دارد و چطور می‌توانید حذف آن را بخواهید. مشخصات شرکت گردانندهٔ فروشگاه.', h: 'حریم خصوصی و مشخصات شرکت', up: 'معتبر از ۲۹ دسامبر ۲۰۲۶',
    p: 'فقط اطلاعاتی را می‌گیریم که برای سفارش، ارسال و عضویت در باشگاه لازم است. اطلاعات شما را به کسی نمی‌فروشیم.',
    s: [
      ['مسئول نگهداری اطلاعات کیست؟', dl([['شرکت', b(C.name)], ['نشانی ثبتی', b(C.seat)], ['شمارهٔ ثبت شرکت', b(C.reg)], ['شمارهٔ مالیاتی', b(C.tax)], ['فروشگاه', b(`Arádi Market, ${C.shop}`)], ['تلفن و واتساپ', tel], ['میزبان وب‌سایت', b('GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA')]])],
      ['چه اطلاعاتی را و چرا می‌گیریم؟', list([
        '<b>سفارش:</b> نام، شمارهٔ تلفن، نشانی، کالاها، زمان تحویل، روش پرداخت و یادداشت شما. بدون این‌ها نمی‌توانیم سفارش را انجام دهیم. مبنای قانونی: اجرای قرارداد.',
        '<b>اسناد حسابداری:</b> اطلاعات خرید. مبنای قانونی: الزام قانون.',
        '<b>باشگاه مشتریان:</b> نام، شمارهٔ تلفن، ایمیل، نشانی و تاریخ تولد، به‌همراه امتیازها و خریدها. جنسیت، وضعیت تأهل، سالگرد ازدواج، شغل، کالاهای دلخواه و اینکه از کجا با ما آشنا شدید، اختیاری است. مبنای قانونی: رضایت شما.',
        '<b>پیام‌های باشگاه:</b> پیشنهادها و هدیهٔ تولد در تلگرام یا ایمیل. مبنای قانونی: رضایت شما که هر وقت بخواهید می‌توانید پس بگیرید.',
        '<b>کارت هدیه و دعوت دوستان:</b> نام و تلفن خریدار، نام گیرنده، متن پیام و کد دعوت. مبنای قانونی: اجرای قرارداد.',
        '<b>ورود به حساب:</b> کد یک‌بارمصرف و نشانهٔ ورود که در دستگاه شما ذخیره می‌شود.',
        '<b>واتساپ و تلفن:</b> هر چه برای ما می‌نویسید یا می‌گویید، مثلاً هنگام سفارش پستی.'])],
      ['اطلاعات به چه کسانی می‌رسد؟', '<p>فقط به کسانی که برای انجام کار لازم‌اند:</p>' + list([
        `<b>${b('Supabase')}:</b> پایگاه دادهٔ سفارش‌ها و اعضای باشگاه، روی سروری در فرانکفورت (اتحادیهٔ اروپا).`,
        `<b>${b('GitHub')}:</b> میزبانی وب‌سایت.`,
        '<b>تلگرام:</b> خبر سفارش تازه در تلگرام به فروشگاه می‌رسد و اگر تلگرامتان را وصل کرده باشید، پیام‌های شما هم آنجا می‌آید.',
        `<b>${b('Brevo')}:</b> فرستادن ایمیل.`,
        '<b>واتساپ (متا):</b> اگر در واتساپ به ما پیام بدهید.',
        '<b>پیک، پست یا شرکت کارگو:</b> نام، نشانی و تلفن لازم برای تحویل.',
        `<b>${b('OpenStreetMap')}:</b> نشانی تحویل، بدون نام، برای پیدا کردن آن روی نقشه.`,
        `<b>${b('Revolut')} و ${b('Wise')}:</b> اگر با آن‌ها پرداخت کنید. وب‌سایت هیچ‌وقت اطلاعات کارت بانکی را نمی‌خواهد و ذخیره نمی‌کند.`,
        `<b>${b('Google Fonts')}، ${b('Google Maps')}، ${b('jsDelivr')} و ${b('Unsplash')}:</b> فونت، نقشه، کد برنامه و تصویر را بارگذاری می‌کنند و به همین دلیل نشانی آی‌پی شما را می‌بینند.`,
        '<b>حسابدار و مراجع رسمی:</b> در مواردی که قانون بخواهد.']) + '<p>بعضی از این شرکت‌ها ممکن است اطلاعات را بیرون از منطقهٔ اقتصادی اروپا، مثلاً در آمریکا، هم پردازش کنند. این انتقال بر پایهٔ ضمانت‌های فصل پنجم مقررات حفاظت از دادهٔ اروپا (GDPR) انجام می‌شود، مانند شرایط قراردادی استاندارد یا تصمیم کفایت.</p>'],
      ['تا چه زمانی نگه می‌داریم؟', list(['اسناد حسابداری: ۸ سال (مادهٔ ۱۶۹ قانون حسابداری مجارستان، قانون C سال ۲۰۰۰).', 'بقیهٔ اطلاعات سفارش: حداکثر ۵ سال، تا پایان مهلت ادعاهای احتمالی.', 'عضویت باشگاه: تا وقتی عضو هستید یا تا وقتی حذف آن را بخواهید.', 'کد ورود: ۱۰ دقیقه اعتبار دارد.', 'کوکی‌های آمار: حداکثر ۲ سال، یا تا وقتی رضایتتان را پس بگیرید.'])],
      ['کوکی‌ها و اطلاعات داخل مرورگر', '<p>برای کار کردن فروشگاه، مرورگر شما چیزهایی مثل ورود به حساب و تنظیمات را به یاد می‌سپارد. این بخش رضایت جداگانه نمی‌خواهد، چون خدمات به آن وابسته است.</p><p>آمار گوگل (Google Analytics) فقط وقتی روشن می‌شود که «قبول می‌کنم» را بزنید. تعداد بازدیدها و رویدادهای سفارش را می‌شمارد، برای تبلیغات استفاده نمی‌شود و نام و شمارهٔ تلفن را به آن نمی‌فرستیم. با «تنظیمات کوکی» در پایین صفحه می‌توانید نظرتان را عوض کنید.</p>'],
      ['حقوق شما', `<p>می‌توانید بخواهید اطلاعاتتان را ببینید، اصلاح، حذف یا دریافت کنید، استفاده از آن را محدود کنیم، یا به استفاده از آن اعتراض کنید. رضایتتان را هر وقت بخواهید می‌توانید پس بگیرید؛ این کار روی استفادهٔ پیش از آن اثری ندارد.</p>${list([`تماس بگیرید یا در واتساپ پیام بدهید: ${tel}، یا به نشانی ثبتی شرکت نامه بفرستید. حداکثر تا یک ماه پاسخ می‌دهیم.`, `برای قطع پیام‌های تلگرام، ${b('/stop')} را برای ربات بفرستید.`])}<p>می‌توانید به سازمان حفاظت از دادهٔ مجارستان (NAIH) شکایت کنید: <bdi dir="ltr" style="white-space:nowrap">1055 Budapest, Falk Miksa utca 9-11.</bdi>، <bdi dir="ltr" style="white-space:nowrap">+36 1 391 1400</bdi>، ${NAIH}. شکایت به سازمان مشابه در کشور اروپایی محل زندگی خودتان یا مراجعه به دادگاه هم ممکن است.</p>`],
      ['تغییرات', '<p>اگر شیوهٔ استفاده از اطلاعات تغییر کند، این صفحه را به‌روز می‌کنیم. اگر متن مجاری، انگلیسی و فارسی با هم فرق داشته باشد، متن مجاری معتبر است.</p>']] },
};
