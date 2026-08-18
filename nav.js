const PAGES = ['dashboard', 'clients', 'tasks', 'leads', 'finance', 'income', 'expenses', 'documents'];

function showPage(page) {
  if (!PAGES.includes(page)) page = 'dashboard';

  PAGES.forEach(p => {
    document.getElementById('page-' + p).classList.toggle('page-hidden', p !== page);
  });

  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
}

document.querySelectorAll('.sidebar-link').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    window.location.hash = this.dataset.page;
    closeSidebar();
  });
});

window.addEventListener('hashchange', function () {
  showPage(window.location.hash.replace('#', ''));
});

showPage(window.location.hash.replace('#', '') || 'dashboard');

function openSidebar() {
  document.getElementById('sidebar').classList.add('sidebar-open');
  document.getElementById('sidebar-backdrop').classList.add('sidebar-backdrop-visible');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('sidebar-open');
  document.getElementById('sidebar-backdrop').classList.remove('sidebar-backdrop-visible');
}

document.getElementById('sidebar-toggle-btn').addEventListener('click', openSidebar);
document.getElementById('sidebar-backdrop').addEventListener('click', closeSidebar);
