const STORAGE_KEY = 'tasks';

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return [
    { id: 1, desc: 'לשלוח חשבונית ללקוח', date: '2026-08-16' },
    { id: 2, desc: 'לשלם ארנונה', date: '2026-08-20' },
    { id: 3, desc: 'פגישה עם רואה חשבון', date: '2026-08-22' }
  ];
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

let tasks = loadTasks();

function renderTasks() {
  const list = document.getElementById('task-list');
  list.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.innerHTML = `
      <span class="task-desc">${task.desc}</span>
      <span class="task-date">${formatDate(task.date)}</span>
      <span class="task-actions">
        <button class="edit-btn" data-id="${task.id}">✎</button>
        <button class="delete-btn" data-id="${task.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

document.getElementById('task-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const descInput = document.getElementById('task-desc-input');
  const dateInput = document.getElementById('task-date-input');

  const newTask = {
    id: Date.now(),
    desc: descInput.value,
    date: dateInput.value
  };
  tasks.push(newTask);
  saveTasks(tasks);
  renderTasks();

  descInput.value = '';
  dateInput.value = '';
});

document.getElementById('task-list').addEventListener('click', function (e) {
  const id = Number(e.target.dataset.id);
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את המשימה?')) {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks(tasks);
      renderTasks();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const task = tasks.find(t => t.id === id);
    const newDesc = prompt('תיאור המשימה:', task.desc);
    if (newDesc === null) return;
    const newDate = prompt('תאריך יעד (YYYY-MM-DD):', task.date);
    if (newDate === null) return;
    task.desc = newDesc;
    task.date = newDate;
    saveTasks(tasks);
    renderTasks();
  }
});

renderTasks();

const CLIENTS_KEY = 'clients';

function loadClients() {
  const saved = localStorage.getItem(CLIENTS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return [
    { id: 1, name: 'דנה כהן', status: 'בטיפול' },
    { id: 2, name: 'משה לוי', status: 'ממתין לתשלום' },
    { id: 3, name: 'רותם עמר', status: 'סגור' }
  ];
}

function saveClients(clients) {
  localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
}

const STATUS_OPTIONS = ['בטיפול', 'ממתין לתשלום', 'סגור'];

function statusClass(status) {
  if (status === 'בטיפול') return 'status-active';
  if (status === 'ממתין לתשלום') return 'status-pending';
  return 'status-closed';
}

let clients = loadClients();

function renderClients() {
  const list = document.getElementById('client-list');
  list.innerHTML = '';
  clients.forEach(client => {
    const li = document.createElement('li');
    li.className = 'client-item';

    const optionsHtml = STATUS_OPTIONS.map(option => {
      const selected = option === client.status ? 'selected' : '';
      return `<option value="${option}" ${selected}>${option}</option>`;
    }).join('');

    li.innerHTML = `
      <span class="client-name">${client.name}</span>
      <select class="status status-select ${statusClass(client.status)}" data-id="${client.id}">
        ${optionsHtml}
      </select>
      <span class="task-actions">
        <button class="edit-btn" data-id="${client.id}">✎</button>
        <button class="delete-btn" data-id="${client.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

document.getElementById('client-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const nameInput = document.getElementById('client-name-input');
  const statusInput = document.getElementById('client-status-input');

  clients.push({
    id: Date.now(),
    name: nameInput.value,
    status: statusInput.value
  });
  saveClients(clients);
  renderClients();

  nameInput.value = '';
});

document.getElementById('client-list').addEventListener('click', function (e) {
  const id = Number(e.target.dataset.id);
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את הלקוח?')) {
      clients = clients.filter(c => c.id !== id);
      saveClients(clients);
      renderClients();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const client = clients.find(c => c.id === id);
    const newName = prompt('שם הלקוח:', client.name);
    if (newName === null) return;
    client.name = newName;
    saveClients(clients);
    renderClients();
  }
});

document.getElementById('client-list').addEventListener('change', function (e) {
  if (!e.target.classList.contains('status-select')) return;

  const id = Number(e.target.dataset.id);
  const client = clients.find(c => c.id === id);
  client.status = e.target.value;
  saveClients(clients);
  renderClients();
});

renderClients();

const LEADS_KEY = 'leads';

function loadLeads() {
  const saved = localStorage.getItem(LEADS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return [
    { id: 1, name: 'אבי שרון', contact: '052-1234567', source: 'אתר אינטרנט' },
    { id: 2, name: 'נועה גולן', contact: 'noa.golan@email.com', source: 'המלצה' },
    { id: 3, name: 'עידן ברק', contact: '054-9876543', source: 'פייסבוק' }
  ];
}

function saveLeads(leads) {
  localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
}

const SOURCE_OPTIONS = ['אתר אינטרנט', 'המלצה', 'פייסבוק', 'אינסטגרם', 'גוגל', 'אחר'];

let leads = loadLeads();

function renderLeads() {
  const list = document.getElementById('lead-list');
  list.innerHTML = '';
  leads.forEach(lead => {
    const li = document.createElement('li');
    li.className = 'lead-item';

    const optionsHtml = SOURCE_OPTIONS.map(option => {
      const selected = option === lead.source ? 'selected' : '';
      return `<option value="${option}" ${selected}>${option}</option>`;
    }).join('');

    li.innerHTML = `
      <div class="lead-info">
        <span class="lead-name">${lead.name}</span>
        <span class="lead-contact">${lead.contact}</span>
      </div>
      <select class="lead-source source-select" data-id="${lead.id}">
        ${optionsHtml}
      </select>
      <span class="task-actions">
        <button class="edit-btn" data-id="${lead.id}">✎</button>
        <button class="delete-btn" data-id="${lead.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

document.getElementById('lead-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const nameInput = document.getElementById('lead-name-input');
  const contactInput = document.getElementById('lead-contact-input');
  const sourceInput = document.getElementById('lead-source-input');

  leads.push({
    id: Date.now(),
    name: nameInput.value,
    contact: contactInput.value,
    source: sourceInput.value
  });
  saveLeads(leads);
  renderLeads();

  nameInput.value = '';
  contactInput.value = '';
  sourceInput.value = '';
});

document.getElementById('lead-list').addEventListener('click', function (e) {
  const id = Number(e.target.dataset.id);
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את הליד?')) {
      leads = leads.filter(l => l.id !== id);
      saveLeads(leads);
      renderLeads();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const lead = leads.find(l => l.id === id);
    const newName = prompt('שם:', lead.name);
    if (newName === null) return;
    const newContact = prompt('טלפון או מייל:', lead.contact);
    if (newContact === null) return;
    lead.name = newName;
    lead.contact = newContact;
    saveLeads(leads);
    renderLeads();
  }
});

document.getElementById('lead-list').addEventListener('change', function (e) {
  if (!e.target.classList.contains('source-select')) return;

  const id = Number(e.target.dataset.id);
  const lead = leads.find(l => l.id === id);
  lead.source = e.target.value;
  saveLeads(leads);
  renderLeads();
});

renderLeads();

const TRANSACTIONS_KEY = 'transactions';
const TYPE_OPTIONS = ['הכנסה', 'הוצאה', 'חוב פתוח'];

function loadTransactions() {
  const saved = localStorage.getItem(TRANSACTIONS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return [
    { id: 1, desc: 'תשלום מלקוח - דנה כהן', amount: 5000, date: '2026-08-05', type: 'הכנסה' },
    { id: 2, desc: 'תשלום מלקוח - משה לוי', amount: 7500, date: '2026-08-12', type: 'הכנסה' },
    { id: 3, desc: 'שכירות משרד', amount: 3000, date: '2026-08-01', type: 'הוצאה' },
    { id: 4, desc: 'ציוד משרדי', amount: 5300, date: '2026-08-10', type: 'הוצאה' },
    { id: 5, desc: 'רותם עמר - חשבונית ממתינה', amount: 1200, date: '2026-08-14', type: 'חוב פתוח' }
  ];
}

function saveTransactions(transactions) {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}

function typeClass(type) {
  if (type === 'הכנסה') return 'type-income';
  if (type === 'הוצאה') return 'type-expense';
  return 'type-owed';
}

function formatMoney(amount) {
  return '₪' + amount.toLocaleString('he-IL');
}

let transactions = loadTransactions();

function updateSummaryCards() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  let income = 0;
  let expense = 0;
  let owed = 0;

  transactions.forEach(t => {
    const isCurrentMonth = t.date.startsWith(currentMonth);
    if (t.type === 'הכנסה' && isCurrentMonth) income += t.amount;
    if (t.type === 'הוצאה' && isCurrentMonth) expense += t.amount;
    if (t.type === 'חוב פתוח') owed += t.amount;
  });

  document.getElementById('income-amount').textContent = formatMoney(income);
  document.getElementById('expense-amount').textContent = formatMoney(expense);
  document.getElementById('owed-amount').textContent = formatMoney(owed);
}

function renderTransactions() {
  const list = document.getElementById('transaction-list');
  list.innerHTML = '';
  transactions.forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';

    const optionsHtml = TYPE_OPTIONS.map(option => {
      const selected = option === t.type ? 'selected' : '';
      return `<option value="${option}" ${selected}>${option}</option>`;
    }).join('');

    li.innerHTML = `
      <span class="transaction-desc">${t.desc}</span>
      <span class="transaction-amount">${formatMoney(t.amount)}</span>
      <span class="transaction-date">${formatDate(t.date)}</span>
      <select class="transaction-type type-select ${typeClass(t.type)}" data-id="${t.id}">
        ${optionsHtml}
      </select>
      <span class="task-actions">
        <button class="edit-btn" data-id="${t.id}">✎</button>
        <button class="delete-btn" data-id="${t.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
  updateSummaryCards();
}

document.getElementById('transaction-form').addEventListener('submit', function (e) {
  e.preventDefault();
  const descInput = document.getElementById('transaction-desc-input');
  const amountInput = document.getElementById('transaction-amount-input');
  const dateInput = document.getElementById('transaction-date-input');
  const typeInput = document.getElementById('transaction-type-input');

  transactions.push({
    id: Date.now(),
    desc: descInput.value,
    amount: Number(amountInput.value),
    date: dateInput.value,
    type: typeInput.value
  });
  saveTransactions(transactions);
  renderTransactions();

  descInput.value = '';
  amountInput.value = '';
  dateInput.value = '';
});

document.getElementById('transaction-list').addEventListener('click', function (e) {
  const id = Number(e.target.dataset.id);
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את התנועה?')) {
      transactions = transactions.filter(t => t.id !== id);
      saveTransactions(transactions);
      renderTransactions();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const t = transactions.find(t => t.id === id);
    const newDesc = prompt('תיאור:', t.desc);
    if (newDesc === null) return;
    const newAmount = prompt('סכום:', t.amount);
    if (newAmount === null) return;
    const newDate = prompt('תאריך (YYYY-MM-DD):', t.date);
    if (newDate === null) return;
    t.desc = newDesc;
    t.amount = Number(newAmount) || t.amount;
    t.date = newDate;
    saveTransactions(transactions);
    renderTransactions();
  }
});

document.getElementById('transaction-list').addEventListener('change', function (e) {
  if (!e.target.classList.contains('type-select')) return;

  const id = Number(e.target.dataset.id);
  const t = transactions.find(t => t.id === id);
  t.type = e.target.value;
  saveTransactions(transactions);
  renderTransactions();
});

renderTransactions();
