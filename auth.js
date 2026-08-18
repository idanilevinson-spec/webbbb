const OWNER_EMAIL = 'idani.levinson@gmail.com';

const authScreenEl = document.getElementById('auth-screen');
const appEl = document.getElementById('app');
const clientViewEl = document.getElementById('client-view');

function friendlyNameFromEmail(email) {
  const localPart = email.split('@')[0];
  return localPart
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

let currentUser = null;

function updateSidebarUser(user) {
  currentUser = user;
  const metadata = user.user_metadata || {};
  const name = metadata.username || friendlyNameFromEmail(user.email);
  const lang = localStorage.getItem('app-lang') || 'he';

  document.getElementById('sidebar-username-name').textContent = name;
  document.getElementById('sidebar-avatar').textContent = name.charAt(0).toUpperCase();
  document.getElementById('sidebar-business').textContent = metadata.business_name || '';

  const today = new Date().toLocaleDateString(TRANSLATIONS[lang].date_locale, { day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('sidebar-date').textContent = today;
}

function showApp(user) {
  authScreenEl.style.display = 'none';
  clientViewEl.classList.add('app-hidden');
  appEl.classList.remove('app-hidden');
  updateSidebarUser(user);
  loadAllData();
}

function showClientView(email) {
  authScreenEl.style.display = 'none';
  appEl.classList.add('app-hidden');
  clientViewEl.classList.remove('app-hidden');
  loadClientView(email);
}

function showAuth() {
  appEl.classList.add('app-hidden');
  clientViewEl.classList.add('app-hidden');
  authScreenEl.style.display = 'flex';
}

supabaseClient.auth.onAuthStateChange(function (event, session) {
  if (session) {
    if (session.user.email === OWNER_EMAIL) {
      showApp(session.user);
    } else {
      showClientView(session.user.email);
    }
  } else {
    showAuth();
  }
});

document.getElementById('show-signup').addEventListener('click', function (e) {
  e.preventDefault();
  document.getElementById('login-box').style.display = 'none';
  document.getElementById('signup-box').style.display = 'block';
});

document.getElementById('show-login').addEventListener('click', function (e) {
  e.preventDefault();
  document.getElementById('signup-box').style.display = 'none';
  document.getElementById('login-box').style.display = 'block';
});

document.getElementById('login-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('login-error');

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  errorEl.textContent = error ? 'שגיאה: ' + error.message : '';
});

document.getElementById('signup-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const username = document.getElementById('signup-username').value;
  const businessName = document.getElementById('signup-business').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const errorEl = document.getElementById('signup-error');

  const { error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: {
      data: {
        username: username,
        business_name: businessName || null
      }
    }
  });
  errorEl.textContent = error ? 'שגיאה: ' + error.message : 'נרשמת בהצלחה! אפשר להתחבר עכשיו.';
});

document.getElementById('edit-profile-btn').addEventListener('click', async function () {
  const { data: { user } } = await supabaseClient.auth.getUser();
  const metadata = user.user_metadata || {};

  document.getElementById('profile-username').value = metadata.username || friendlyNameFromEmail(user.email);
  document.getElementById('profile-business-name').value = metadata.business_name || '';
  document.getElementById('profile-business-type').value = metadata.business_type || 'exempt';
  document.getElementById('profile-tax-id').value = metadata.tax_id || '';
  document.getElementById('profile-address').value = metadata.business_address || '';
  document.getElementById('profile-phone').value = metadata.business_phone || '';
  document.getElementById('profile-tagline').value = metadata.tagline || '';
  document.getElementById('profile-error').textContent = '';

  document.getElementById('profile-modal').classList.remove('app-hidden');
});

document.getElementById('profile-close-btn').addEventListener('click', function () {
  document.getElementById('profile-modal').classList.add('app-hidden');
});

document.getElementById('profile-modal').addEventListener('click', function (e) {
  if (e.target === this) {
    this.classList.add('app-hidden');
  }
});

document.getElementById('profile-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const errorEl = document.getElementById('profile-error');
  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  const { data: { user } } = await supabaseClient.auth.getUser();
  const existingLogoUrl = (user.user_metadata && user.user_metadata.logo_url) || null;

  const { data, error } = await supabaseClient.auth.updateUser({
    data: {
      username: document.getElementById('profile-username').value,
      business_name: document.getElementById('profile-business-name').value || null,
      business_type: document.getElementById('profile-business-type').value,
      tax_id: document.getElementById('profile-tax-id').value || null,
      business_address: document.getElementById('profile-address').value || null,
      business_phone: document.getElementById('profile-phone').value || null,
      tagline: document.getElementById('profile-tagline').value || null,
      logo_url: existingLogoUrl
    }
  });

  submitBtn.disabled = false;

  if (error) {
    errorEl.textContent = 'שגיאה: ' + error.message;
    return;
  }

  updateSidebarUser(data.user);
  currentBusinessType = data.user.user_metadata.business_type || 'exempt';
  populateDocTypeOptions();
  document.getElementById('profile-modal').classList.add('app-hidden');
});

document.getElementById('logout-btn').addEventListener('click', async function () {
  await supabaseClient.auth.signOut();
});

document.getElementById('client-logout-btn').addEventListener('click', async function () {
  await supabaseClient.auth.signOut();
});
