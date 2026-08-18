const LANG_KEY = 'app-lang';

function applyLanguage(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
  localStorage.setItem(LANG_KEY, lang);

  const dict = TRANSLATIONS[lang];

  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    const key = el.getAttribute('data-i18n');
    if (dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key] !== undefined) {
      el.placeholder = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
    const key = el.getAttribute('data-i18n-title');
    if (dict[key] !== undefined) {
      el.title = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
    const key = el.getAttribute('data-i18n-aria');
    if (dict[key] !== undefined) {
      el.setAttribute('aria-label', dict[key]);
    }
  });

  document.querySelectorAll('[data-i18n-enum]').forEach(function (el) {
    el.textContent = translateEnum(el.value);
  });

  document.querySelectorAll('.lang-switch-btn').forEach(function (btn) {
    btn.textContent = dict.lang_switch_btn;
  });

  refreshDynamicContent();
}

function toggleLanguage() {
  const current = localStorage.getItem(LANG_KEY) || 'he';
  applyLanguage(current === 'he' ? 'en' : 'he');
}

function refreshDynamicContent() {
  if (typeof renderClients === 'function' && typeof clients !== 'undefined') renderClients();
  if (typeof renderLeads === 'function' && typeof leads !== 'undefined') renderLeads();
  if (typeof renderTransactions === 'function' && typeof transactions !== 'undefined') renderTransactions();
  if (typeof renderDocuments === 'function' && typeof documents !== 'undefined') renderDocuments();
  if (typeof populateDocTypeOptions === 'function') populateDocTypeOptions();
  if (typeof renderThemeOptions === 'function') {
    const savedTheme = localStorage.getItem('app-theme') || 'none';
    renderThemeOptions(savedTheme);
  }
}

document.querySelectorAll('.lang-switch-btn').forEach(function (btn) {
  btn.addEventListener('click', toggleLanguage);
});

const savedLang = localStorage.getItem(LANG_KEY) || 'he';
applyLanguage(savedLang);
