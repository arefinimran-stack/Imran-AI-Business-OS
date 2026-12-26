(() => {
  const languageButton = document.getElementById('language');
  const themeButton = document.getElementById('theme');
  const menuButton = document.getElementById('menu');
  const nav = document.getElementById('nav');
  let language = 'en';

  function setLanguage(next) {
    language = next;
    document.documentElement.lang = next;
    document.body.classList.toggle('bn', next === 'bn');
    document.querySelectorAll('[data-en][data-bn]').forEach((el) => {
      if (el === languageButton) return;
      el.textContent = el.dataset[next];
    });
    document.querySelectorAll('[data-en-html][data-bn-html]').forEach((el) => {
      el.innerHTML = el.dataset[next + 'Html'];
    });
    document.querySelectorAll('[data-en-placeholder][data-bn-placeholder]').forEach((el) => {
      el.placeholder = el.dataset[next + 'Placeholder'];
    });
    languageButton.textContent = next === 'en' ? 'বাংলা' : 'English';
    languageButton.setAttribute('aria-label', next === 'en' ? 'বাংলা — Switch language to Bangla' : 'English — Switch language to English');
    try { localStorage.setItem('advisor-language', next); } catch (_) {}
  }

  function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    themeButton.setAttribute('aria-label', dark ? '◐ Switch to light theme' : '◐ Switch to dark theme');
    themeButton.setAttribute('aria-pressed', String(dark));
    try { localStorage.setItem('advisor-theme', dark ? 'dark' : 'light'); } catch (_) {}
  }

  function saveContact() {
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Arefin;Imran;;;',
      'FN:Imran Arefin',
      'ORG:THE ADVISOR',
      'TITLE:Advocate, Supreme Court of Bangladesh',
      'TEL;TYPE=CELL:+8801711103403',
      'EMAIL:arefin.imran@gmail.com',
      'URL:https://the-advisor-web.vercel.app/',
      'NOTE:DRMC Batch 2005',
      'END:VCARD'
    ].join('\r\n');
    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Imran-Arefin-THE-ADVISOR.vcf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-controls', 'nav');
  languageButton.addEventListener('click', () => setLanguage(language === 'en' ? 'bn' : 'en'));
  themeButton.addEventListener('click', () => setTheme(!document.body.classList.contains('dark')));
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? '× Close menu' : '☰ Open menu');
    menuButton.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  }));
  document.querySelectorAll('[data-service]').forEach((link) => link.addEventListener('click', () => {
    const serviceSelect = document.querySelector('#service-request-form select[name="service"]');
    if (serviceSelect) serviceSelect.value = link.dataset.service;
    try { sessionStorage.setItem('advisor-service', link.dataset.service); } catch (_) {}
  }));
  document.getElementById('save-contact')?.addEventListener('click', saveContact);
  try {
    setTheme(localStorage.getItem('advisor-theme') === 'dark');
    setLanguage(localStorage.getItem('advisor-language') === 'bn' ? 'bn' : 'en');
  } catch (_) {
    setTheme(false);
    setLanguage('en');
  }

  // Live editorial additions to the featured services strip. Only published posts are linked.
  async function loadFeaturedArticles() {
    const track = document.getElementById('featured-flow-track');
    const status = document.getElementById('featured-flow-status');
    if (!track || !window.supabase?.createClient) return;
    try {
      const client = window.supabase.createClient('https://efdkkegrcxjjuuigecbf.supabase.co', 'sb_publishable_s2UyJyiMyE_Z7dz6Z9EN9A_hAirQFdo', { auth: { persistSession: false, autoRefreshToken: false } });
      const { data, error } = await client.from('advisor_lounge_posts').select('id,title,category').eq('status','published').order('published_at',{ascending:false}).limit(6);
      if (error || !data?.length) { if (status) status.textContent = 'Legal Lounge articles are being prepared. Published insights will appear in this strip.'; return; }
      const groups = [...track.querySelectorAll('.featured-flow-group')];
      const makeArticle = (article) => {
        const link = document.createElement('a');
        link.href = './article.html?id=' + encodeURIComponent(article.id);
        const small = document.createElement('small'); small.textContent = 'LATEST INSIGHT · ' + String(article.category || 'LEGAL AWARENESS').toUpperCase();
        const title = document.createElement('strong'); title.textContent = article.title;
        const arrow = document.createElement('span'); arrow.textContent = '↗';
        link.append(small,title,arrow); return link;
      };
      const first = groups[0];
      data.forEach(article => first.append(makeArticle(article)));
      const clone = first.cloneNode(true); clone.setAttribute('aria-hidden','true'); clone.querySelectorAll('a').forEach(link => link.setAttribute('tabindex','-1'));
      groups[1]?.replaceWith(clone);
      if (status) status.textContent = data.length + ' latest published insight' + (data.length === 1 ? '' : 's') + ' · Select any title to read.';
    } catch (_) { if (status) status.textContent = 'Latest published insights will appear here when available.'; }
  }
  loadFeaturedArticles();
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();