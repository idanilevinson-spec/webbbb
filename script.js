function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

function formatMoney(amount) {
  return '₪' + Number(amount).toLocaleString('he-IL');
}

async function getUserId() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  return user.id;
}

// ---------- Tasks ----------

let tasks = [];

async function fetchTasks() {
  const { data, error } = await supabaseClient.from('tasks').select('*').order('created_at');
  if (error) {
    console.error(error);
    return;
  }
  tasks = data;
  renderTasks();
}

function renderTasks() {
  const list = document.getElementById('task-list');
  list.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.innerHTML = `
      <span class="task-desc">${task.description}</span>
      <span class="task-date">${formatDate(task.date)}</span>
      <span class="task-actions">
        <button class="edit-btn" data-id="${task.id}">✎</button>
        <button class="delete-btn" data-id="${task.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

document.getElementById('task-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const descInput = document.getElementById('task-desc-input');
  const dateInput = document.getElementById('task-date-input');

  const userId = await getUserId();
  const { error } = await supabaseClient.from('tasks').insert({
    user_id: userId,
    description: descInput.value,
    date: dateInput.value
  });

  if (error) {
    alert('שגיאה בהוספת משימה: ' + error.message);
    return;
  }

  descInput.value = '';
  dateInput.value = '';
  fetchTasks();
});

document.getElementById('task-list').addEventListener('click', async function (e) {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את המשימה?')) {
      const { error } = await supabaseClient.from('tasks').delete().eq('id', id);
      if (error) { alert('שגיאה: ' + error.message); return; }
      fetchTasks();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const task = tasks.find(t => t.id === id);
    const newDesc = prompt('תיאור המשימה:', task.description);
    if (newDesc === null) return;
    const newDate = prompt('תאריך יעד (YYYY-MM-DD):', task.date);
    if (newDate === null) return;

    const { error } = await supabaseClient.from('tasks')
      .update({ description: newDesc, date: newDate })
      .eq('id', id);
    if (error) { alert('שגיאה: ' + error.message); return; }
    fetchTasks();
  }
});

// ---------- Clients ----------

let clients = [];
const STATUS_OPTIONS = ['בטיפול', 'ממתין לתשלום', 'סגור'];

function statusClass(status) {
  if (status === 'בטיפול') return 'status-active';
  if (status === 'ממתין לתשלום') return 'status-pending';
  return 'status-closed';
}

async function fetchClients() {
  const { data, error } = await supabaseClient.from('clients').select('*').order('created_at');
  if (error) {
    console.error(error);
    return;
  }
  clients = data;
  renderClients();
}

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
      <div class="client-info">
        <span class="client-name">${client.name}</span>
        ${client.email ? `<span class="client-email">${client.email}</span>` : ''}
      </div>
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

document.getElementById('client-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const nameInput = document.getElementById('client-name-input');
  const emailInput = document.getElementById('client-email-input');
  const statusInput = document.getElementById('client-status-input');

  const userId = await getUserId();
  const { error } = await supabaseClient.from('clients').insert({
    user_id: userId,
    name: nameInput.value,
    email: emailInput.value || null,
    status: statusInput.value
  });

  if (error) {
    alert('שגיאה בהוספת לקוח: ' + error.message);
    return;
  }

  nameInput.value = '';
  emailInput.value = '';
  fetchClients();
});

document.getElementById('client-list').addEventListener('click', async function (e) {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את הלקוח?')) {
      const { error } = await supabaseClient.from('clients').delete().eq('id', id);
      if (error) { alert('שגיאה: ' + error.message); return; }
      fetchClients();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const client = clients.find(c => c.id === id);
    const newName = prompt('שם הלקוח:', client.name);
    if (newName === null) return;
    const newEmail = prompt('אימייל הלקוח (אופציונלי):', client.email || '');
    if (newEmail === null) return;

    const { error } = await supabaseClient.from('clients')
      .update({ name: newName, email: newEmail || null })
      .eq('id', id);
    if (error) { alert('שגיאה: ' + error.message); return; }
    fetchClients();
  }
});

document.getElementById('client-list').addEventListener('change', async function (e) {
  if (!e.target.classList.contains('status-select')) return;
  const id = e.target.dataset.id;

  const { error } = await supabaseClient.from('clients').update({ status: e.target.value }).eq('id', id);
  if (error) { alert('שגיאה: ' + error.message); return; }
  fetchClients();
});

// ---------- Leads ----------

let leads = [];
const SOURCE_OPTIONS = ['אתר אינטרנט', 'המלצה', 'פייסבוק', 'אינסטגרם', 'גוגל', 'אחר'];

async function fetchLeads() {
  const { data, error } = await supabaseClient.from('leads').select('*').order('created_at');
  if (error) {
    console.error(error);
    return;
  }
  leads = data;
  renderLeads();
}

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

document.getElementById('lead-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const nameInput = document.getElementById('lead-name-input');
  const contactInput = document.getElementById('lead-contact-input');
  const sourceInput = document.getElementById('lead-source-input');

  const userId = await getUserId();
  const { error } = await supabaseClient.from('leads').insert({
    user_id: userId,
    name: nameInput.value,
    contact: contactInput.value,
    source: sourceInput.value
  });

  if (error) {
    alert('שגיאה בהוספת ליד: ' + error.message);
    return;
  }

  nameInput.value = '';
  contactInput.value = '';
  fetchLeads();
});

document.getElementById('lead-list').addEventListener('click', async function (e) {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את הליד?')) {
      const { error } = await supabaseClient.from('leads').delete().eq('id', id);
      if (error) { alert('שגיאה: ' + error.message); return; }
      fetchLeads();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const lead = leads.find(l => l.id === id);
    const newName = prompt('שם:', lead.name);
    if (newName === null) return;
    const newContact = prompt('טלפון או מייל:', lead.contact);
    if (newContact === null) return;

    const { error } = await supabaseClient.from('leads')
      .update({ name: newName, contact: newContact })
      .eq('id', id);
    if (error) { alert('שגיאה: ' + error.message); return; }
    fetchLeads();
  }
});

document.getElementById('lead-list').addEventListener('change', async function (e) {
  if (!e.target.classList.contains('source-select')) return;
  const id = e.target.dataset.id;

  const { error } = await supabaseClient.from('leads').update({ source: e.target.value }).eq('id', id);
  if (error) { alert('שגיאה: ' + error.message); return; }
  fetchLeads();
});

// ---------- Transactions ----------

let transactions = [];
const TYPE_OPTIONS = ['הכנסה', 'הוצאה', 'חוב פתוח'];

function typeClass(type) {
  if (type === 'הכנסה') return 'type-income';
  if (type === 'הוצאה') return 'type-expense';
  return 'type-owed';
}

async function fetchTransactions() {
  const { data, error } = await supabaseClient.from('transactions').select('*').order('created_at');
  if (error) {
    console.error(error);
    return;
  }
  transactions = data;
  renderTransactions();
}

function updateSummaryCards() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  let income = 0;
  let expense = 0;
  let owed = 0;

  transactions.forEach(t => {
    const isCurrentMonth = t.date.startsWith(currentMonth);
    if (t.type === 'הכנסה' && isCurrentMonth) income += Number(t.amount);
    if (t.type === 'הוצאה' && isCurrentMonth) expense += Number(t.amount);
    if (t.type === 'חוב פתוח') owed += Number(t.amount);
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
      <span class="transaction-desc">${t.description}</span>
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

document.getElementById('transaction-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  const descInput = document.getElementById('transaction-desc-input');
  const amountInput = document.getElementById('transaction-amount-input');
  const dateInput = document.getElementById('transaction-date-input');
  const typeInput = document.getElementById('transaction-type-input');

  const userId = await getUserId();
  const { error } = await supabaseClient.from('transactions').insert({
    user_id: userId,
    description: descInput.value,
    amount: Number(amountInput.value),
    date: dateInput.value,
    type: typeInput.value
  });

  if (error) {
    alert('שגיאה בהוספת תנועה: ' + error.message);
    return;
  }

  descInput.value = '';
  amountInput.value = '';
  dateInput.value = '';
  fetchTransactions();
});

document.getElementById('transaction-list').addEventListener('click', async function (e) {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את התנועה?')) {
      const { error } = await supabaseClient.from('transactions').delete().eq('id', id);
      if (error) { alert('שגיאה: ' + error.message); return; }
      fetchTransactions();
    }
  }

  if (e.target.classList.contains('edit-btn')) {
    const t = transactions.find(t => t.id === id);
    const newDesc = prompt('תיאור:', t.description);
    if (newDesc === null) return;
    const newAmount = prompt('סכום:', t.amount);
    if (newAmount === null) return;
    const newDate = prompt('תאריך (YYYY-MM-DD):', t.date);
    if (newDate === null) return;

    const { error } = await supabaseClient.from('transactions')
      .update({ description: newDesc, amount: Number(newAmount) || t.amount, date: newDate })
      .eq('id', id);
    if (error) { alert('שגיאה: ' + error.message); return; }
    fetchTransactions();
  }
});

document.getElementById('transaction-list').addEventListener('change', async function (e) {
  if (!e.target.classList.contains('type-select')) return;
  const id = e.target.dataset.id;

  const { error } = await supabaseClient.from('transactions').update({ type: e.target.value }).eq('id', id);
  if (error) { alert('שגיאה: ' + error.message); return; }
  fetchTransactions();
});

// ---------- Load everything after login ----------

function loadAllData() {
  fetchTasks();
  fetchClients();
  fetchLeads();
  fetchTransactions();
}

// ---------- Client view (for non-owner users) ----------

async function loadClientView(email) {
  const greetingEl = document.getElementById('client-greeting');
  const statusEl = document.getElementById('client-status-display');

  const { data, error } = await supabaseClient
    .from('clients')
    .select('*')
    .eq('email', email)
    .maybeSingle();

  if (error || !data) {
    greetingEl.textContent = 'שלום!';
    statusEl.textContent = 'לא נמצא סטטוס משויך לחשבון שלך';
    statusEl.className = 'status';
    return;
  }

  greetingEl.textContent = 'שלום, ' + data.name;
  statusEl.textContent = data.status;
  statusEl.className = 'status ' + statusClass(data.status);
}
