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
  }

  languageButton.addEventListener('click', () => setLanguage(language === 'en' ? 'bn' : 'en'));
  themeButton.addEventListener('click', () => {
    const dark = document.body.classList.toggle('dark');
    themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    try { localStorage.setItem('advisor-theme', dark ? 'dark' : 'light'); } catch (_) {}
  });
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.textContent = open ? '×' : '☰';
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.textContent = '☰';
  }));
  try {
    if (localStorage.getItem('advisor-theme') === 'dark') document.body.classList.add('dark');
  } catch (_) {}
  document.getElementById('year').textContent = new Date().getFullYear();
})();