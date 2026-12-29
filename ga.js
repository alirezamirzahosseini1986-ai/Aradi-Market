// Arádi Market - visit statistics (Google Analytics 4). Nothing is loaded and no cookie is set before the visitor accepts.
(function(){
  var ID='G-T2RHQ3S7HQ', KEY='aradi_cookie_ok', wait=[], on=false;
  function get(){ try{ return localStorage.getItem(KEY); }catch(e){ return null; } }
  function set(v){ try{ localStorage.setItem(KEY,v); }catch(e){} }
  window.dataLayer=window.dataLayer||[];
  function push(){ window.dataLayer.push(arguments); }
  window.gtag=function(){ if(on) push.apply(null,arguments); else if(get()!=='no'&&wait.length<50) wait.push(arguments); };
  // only harmless parts of the address are sent (never phone numbers, codes or tokens)
  function cleanUrl(){
    var q=new URLSearchParams(location.search), keep=new URLSearchParams();
    q.forEach(function(v,k){ if(/^utm_(source|medium|campaign|content|term)$|^(gclid|lang|p)$/.test(k)) keep.set(k,v); });
    var s=keep.toString(); return location.origin+location.pathname+(s?'?'+s:'');
  }
  function start(){
    if(on) return; on=true; window['ga-disable-'+ID]=false;
    push('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    push('js',new Date());
    push('config',ID,{page_location:cleanUrl(),page_referrer:document.referrer.split('?')[0],allow_google_signals:false,allow_ad_personalization_signals:false});
    wait.forEach(function(a){ push.apply(null,a); }); wait=[];
    var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID; document.head.appendChild(s);
  }
  function stop(){
    wait=[]; on=false; window['ga-disable-'+ID]=true;
    document.cookie.split(';').forEach(function(c){ var n=c.split('=')[0].trim(); if(/^_ga/.test(n)) ['',';domain=.aradimcf.com'].forEach(function(d){ document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d; }); });
  }
  var T={
    en:['We would like to use Google Analytics cookies to count visits and see which pages are useful. No ads. You can change this at any time.','Accept','Reject','Cookie settings'],
    hu:['Google Analytics sütikkel mérnénk a látogatásokat és azt, mely oldalak hasznosak. Hirdetési célra nem használjuk. A döntését bármikor módosíthatja.','Elfogadom','Elutasítom','Sütibeállítások'],
    fa:['می‌خواهیم با کوکی‌های Google Analytics تعداد بازدیدها و صفحه‌های مفید را بسنجیم. برای تبلیغات استفاده نمی‌شود و هر وقت بخواهید می‌توانید نظرتان را عوض کنید.','قبول می‌کنم','رد می‌کنم','تنظیمات کوکی'],
    de:['Wir möchten mit Cookies von Google Analytics Besuche zählen und sehen, welche Seiten nützlich sind. Keine Werbung. Sie können dies jederzeit ändern.','Akzeptieren','Ablehnen','Cookie-Einstellungen'],
    ar:['نودّ استخدام ملفات تعريف الارتباط من Google Analytics لمعرفة عدد الزيارات والصفحات المفيدة. لا نستخدمها للإعلانات، ويمكنك تغيير اختيارك في أي وقت.','موافق','رفض','إعدادات ملفات تعريف الارتباط'],
    tr:['Ziyaretleri saymak ve hangi sayfaların yararlı olduğunu görmek için Google Analytics çerezlerini kullanmak istiyoruz. Reklam için kullanılmaz. Kararınızı istediğiniz zaman değiştirebilirsiniz.','Kabul et','Reddet','Çerez ayarları']
  };
  var P={en:'Privacy notice',hu:'Adatkezelési tájékoztató',fa:'حریم خصوصی',de:'Datenschutz (Englisch)',ar:'الخصوصية (بالإنجليزية)',tr:'Gizlilik (İngilizce)'};
  function pUrl(l){ return '/'+(l==='hu'||l==='fa'?l:'en')+'/privacy/'; }
  function lang(){ var l=(document.documentElement.lang||'en').slice(0,2); return T[l]?l:'en'; }
  var box, link;
  function paint(){
    var l=lang(), t=T[l], rtl=l==='fa'||l==='ar';
    if(link) link.textContent=t[3];
    if(!box) return;
    box.dir=rtl?'rtl':'ltr'; box.lang=l;
    box.children[0].textContent=t[0]+' '; var a=document.createElement('a'); a.href=pUrl(l); a.textContent=P[l]; a.style.cssText='color:#14663d;text-decoration:underline'; box.children[0].appendChild(a); box.children[1].children[0].textContent=t[1]; box.children[1].children[1].textContent=t[2];
  }
  function show(){
    if(box) return;
    box=document.createElement('div'); box.id='cookieBox'; box.setAttribute('role','region'); box.setAttribute('aria-label','Cookies');
    box.innerHTML='<p></p><div><button type="button"></button><button type="button"></button></div>';
    box.querySelectorAll('button')[0].onclick=function(){ set('yes'); hide(); start(); };
    box.querySelectorAll('button')[1].onclick=function(){ set('no'); hide(); stop(); };
    document.body.appendChild(box); paint();
  }
  function hide(){ if(box){ box.remove(); box=null; } }
  function ready(){
    var st=document.createElement('style');
    st.textContent="@font-face{font-family:VazirC;src:url(/fonts/vazirmatn-arabic.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:U+0600-06FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC}"+
      "#cookieBox{position:fixed;z-index:99999;left:12px;right:12px;bottom:12px;max-width:560px;margin:0 auto;background:#fff;color:#2d2318;border:1px solid #d9cdb8;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);padding:14px 16px;font:14px/1.7 VazirC,Inter,system-ui,sans-serif}"+
      "#cookieBox p{margin:0 0 10px;color:#2d2318;font-size:14px}#cookieBox div{display:flex;gap:10px}#cookieBox button{flex:1;padding:11px;border-radius:10px;border:1px solid #1a7a4a;background:#1a7a4a;color:#fff;font:700 14px VazirC,Inter,system-ui,sans-serif;cursor:pointer}"+
      "#cookieLink{display:block;margin:0 auto;padding:4px 12px 14px;background:none;border:0;color:inherit;opacity:.75;font:12px VazirC,Inter,system-ui,sans-serif;text-decoration:underline;cursor:pointer}";
    document.head.appendChild(st);
    link=document.createElement('button'); link.type='button'; link.id='cookieLink'; link.onclick=function(){ hide(); show(); };
    var a=document.querySelector('.azc'), f=document.querySelector('footer');
    if(a) a.insertAdjacentElement('beforebegin',link); else if(f) f.appendChild(link); else document.body.appendChild(link);
    paint(); new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if(!get()&&self===top) show();
  }
  if(get()==='yes') start();
  if(document.readyState==='complete') ready(); else window.addEventListener('load',ready);
})();
