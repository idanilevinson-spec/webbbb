const OWNER_EMAIL = 'idani.levinson@gmail.com';

const authScreenEl = document.getElementById('auth-screen');
const appEl = document.getElementById('app');
const clientViewEl = document.getElementById('client-view');

function showApp() {
  authScreenEl.style.display = 'none';
  clientViewEl.classList.add('app-hidden');
  appEl.classList.remove('app-hidden');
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
      showApp();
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
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const errorEl = document.getElementById('signup-error');

  const { error } = await supabaseClient.auth.signUp({ email, password });
  errorEl.textContent = error ? 'שגיאה: ' + error.message : 'נרשמת בהצלחה! אפשר להתחבר עכשיו.';
});

document.getElementById('logout-btn').addEventListener('click', async function () {
  await supabaseClient.auth.signOut();
});

document.getElementById('client-logout-btn').addEventListener('click', async function () {
  await supabaseClient.auth.signOut();
});
