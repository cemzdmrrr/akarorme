(() => {
  const id = 'G-4MQE7916X2';
  const key = 'akar-analytics-v1';
  const labels = {
    tr: ['Google Analytics çerezleriyle ziyaretçilerin bizi nasıl bulduğunu ve hangi sayfaları gezdiğini ölçmemize izin verir misiniz?', 'Kabul et', 'Reddet', 'Çerez tercihi'],
    en: ['May we use Google Analytics cookies to understand how you find us and which pages you visit?', 'Accept', 'Decline', 'Cookie settings'],
    ar: ['هل تسمح باستخدام ملفات تعريف ارتباط Google Analytics لمعرفة كيف وجدتنا والصفحات التي تزورها؟', 'قبول', 'رفض', 'إعدادات ملفات الارتباط'],
    zh: ['是否允许我们使用 Google Analytics Cookie 来了解您如何找到我们及浏览了哪些页面？', '接受', '拒绝', 'Cookie 设置']
  };
  const lang = location.pathname.split('/')[1];
  if (!Object.hasOwn(labels, lang) || document.getElementById(key)) return;
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* default off */ }
  const box = document.createElement('aside');
  box.id = key;
  box.lang = lang;
  box.dir = lang === 'ar' ? 'rtl' : 'ltr';
  box.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:9999;max-width:min(420px,92vw);background:white;color:#18242c;border-radius:10px;box-shadow:0 3px 24px #0003;font:14px/1.5 system-ui';
  document.body.append(box);
  function button(index, action) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = labels[lang][index];
    el.style.cssText = 'margin:5px;padding:7px 12px;border:1px solid #596670;border-radius:6px;cursor:pointer';
    el.onclick = action;
    box.append(el);
  }
  function show() {
    box.replaceChildren();
    const note = document.createElement('p');
    note.style.padding = '14px';
    note.textContent = labels[lang][0];
    box.append(note);
    button(1, () => save('yes'));
    button(2, () => save('no'));
  }
  function save(value) {
    try { localStorage.setItem(key, value); } catch { /* session only */ }
    if (choice === 'yes' && value === 'no') {
      window['ga-disable-' + id] = true;
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=akarorme.com';
        document.cookie = name + '=; Max-Age=0; Path=/';
      }
    }
    choice = value;
    render();
  }
  function render() {
    if (!['yes', 'no'].includes(choice)) return show();
    box.replaceChildren();
    button(3, show);
    if (choice !== 'yes' || location.hostname !== 'www.akarorme.com') return;
    window['ga-disable-' + id] = false;
    if (document.getElementById(id)) return;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const tag = document.createElement('script');
    tag.id = id;
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  render();
})();
