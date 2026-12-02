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
    document.querySelectorAll('[data-en][data-bn]').forEach((element) => {
      element.textContent = element.dataset[next];
    });
    document.querySelectorAll('[data-en-html][data-bn-html]').forEach((element) => {
      element.innerHTML = element.dataset[next + 'Html'];
    });
    languageButton.textContent = next === 'en' ? 'বাংলা' : 'English';
    languageButton.setAttribute('aria-label', next === 'en' ? 'Switch language to Bangla' : 'Switch language to English');
  }

  function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    themeButton.setAttribute('aria-pressed', String(dark));
  }

  languageButton.setAttribute('aria-label', 'Switch language to Bangla');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-controls', 'nav');
  themeButton.setAttribute('aria-pressed', 'false');

  languageButton.addEventListener('click', () => setLanguage(language === 'en' ? 'bn' : 'en'));
  themeButton.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark');
    setTheme(dark);
    try { localStorage.setItem('advisor-theme', dark ? 'dark' : 'light'); } catch (_) {}
  });
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuButton.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open menu');
    menuButton.textContent = '☰';
  }));
  try {
    setTheme(localStorage.getItem('advisor-theme') === 'dark');
  } catch (_) {
    setTheme(false);
  }
  document.getElementById('year').textContent = new Date().getFullYear();
})();