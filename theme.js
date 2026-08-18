const THEMES = [
  { id: 'none', label: 'רגיל', colors: ['#e5e5ea', '#f5f5f7'] },
  { id: 'aurora', label: 'אביב', colors: ['#4d9c82', '#5f83a8'] },
  { id: 'sunset', label: 'שקיעה', colors: ['#b8654a', '#c99a4a'] },
  { id: 'ocean', label: 'אוקיינוס', colors: ['#4a7fab', '#3f8a6d'] },
  { id: 'blossom', label: 'פריחה', colors: ['#b06e85', '#8b83b0'] },
  { id: 'forest', label: 'יער', colors: ['#7a9c56', '#5f9c82'] },
  { id: 'sand', label: 'חול', colors: ['#b8925a', '#b8836e'] }
];

const THEME_KEY = 'app-theme';

function setThemeAttribute(themeId) {
  document.querySelectorAll('.themed-bg').forEach(function (el) {
    el.setAttribute('data-theme', themeId);
  });
}

function applyTheme(themeId) {
  setThemeAttribute(themeId);
  localStorage.setItem(THEME_KEY, themeId);
  renderThemeOptions(themeId);
}

function renderThemeOptions(activeId) {
  const container = document.getElementById('theme-options');
  container.innerHTML = '';
  THEMES.forEach(theme => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'theme-option' + (theme.id === activeId ? ' active' : '');
    btn.innerHTML = `
      <div class="theme-swatch" style="background: linear-gradient(135deg, ${theme.colors[0]}, ${theme.colors[1]})"></div>
      <div class="theme-option-label">${theme.label}</div>
    `;
    btn.addEventListener('click', function () {
      applyTheme(theme.id);
    });
    container.appendChild(btn);
  });
}

const DARK_MODE_KEY = 'app-dark-mode';

function applyDarkMode(isDark) {
  document.body.setAttribute('data-mode', isDark ? 'dark' : 'light');
  localStorage.setItem(DARK_MODE_KEY, isDark ? 'true' : 'false');
  document.getElementById('dark-mode-toggle').checked = isDark;
}

const savedTheme = localStorage.getItem(THEME_KEY) || 'none';
setThemeAttribute(savedTheme);
renderThemeOptions(savedTheme);

const savedDarkMode = localStorage.getItem(DARK_MODE_KEY) === 'true';
applyDarkMode(savedDarkMode);

document.getElementById('dark-mode-toggle').addEventListener('change', function (e) {
  applyDarkMode(e.target.checked);
});

document.getElementById('theme-btn').addEventListener('click', function () {
  document.getElementById('theme-picker').classList.remove('app-hidden');
});

document.getElementById('theme-close-btn').addEventListener('click', function () {
  document.getElementById('theme-picker').classList.add('app-hidden');
});

document.getElementById('theme-picker').addEventListener('click', function (e) {
  if (e.target === this) {
    this.classList.add('app-hidden');
  }
});
