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
      <span class="task-actions task-actions-wide">
        <button class="ics-btn" data-id="${task.id}" title="הורד תזכורת">🔔</button>
        <button class="gcal-btn" data-id="${task.id}" title="הוסף ל-Google Calendar"><i class="ti ti-calendar-plus"></i></button>
        <button class="edit-btn" data-id="${task.id}">✎</button>
        <button class="delete-btn" data-id="${task.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

function downloadTaskReminder(task) {
  const dateStr = task.date.replace(/-/g, '');
  const start = dateStr + 'T090000';
  const end = dateStr + 'T093000';
  const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const summary = task.description.replace(/[\r\n]+/g, ' ');

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Cashly//Tasks//HE',
    'BEGIN:VEVENT',
    'UID:' + task.id + '@cashly.app',
    'DTSTAMP:' + now,
    'DTSTART:' + start,
    'DTEND:' + end,
    'SUMMARY:' + summary,
    'BEGIN:VALARM',
    'TRIGGER:-PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:תזכורת: ' + summary,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tazkoret-' + task.id + '.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function openTaskInGoogleCalendar(task) {
  const dateStr = task.date.replace(/-/g, '');
  const dates = dateStr + 'T090000/' + dateStr + 'T093000';
  const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + '&text=' + encodeURIComponent(task.description)
    + '&dates=' + dates
    + '&ctz=Asia/Jerusalem'
    + '&details=' + encodeURIComponent('תזכורת ממערכת Cashly');
  window.open(url, '_blank');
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
  const target = e.target.closest('button');
  if (!target) return;
  const id = target.dataset.id;
  if (!id) return;

  if (target.classList.contains('ics-btn')) {
    const task = tasks.find(t => t.id === id);
    downloadTaskReminder(task);
    return;
  }

  if (target.classList.contains('gcal-btn')) {
    const task = tasks.find(t => t.id === id);
    openTaskInGoogleCalendar(task);
    return;
  }

  if (target.classList.contains('delete-btn')) {
    if (confirm('למחוק את המשימה?')) {
      const { error } = await supabaseClient.from('tasks').delete().eq('id', id);
      if (error) { alert('שגיאה: ' + error.message); return; }
      fetchTasks();
    }
  }

  if (target.classList.contains('edit-btn')) {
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
      return `<option value="${option}" ${selected}>${translateEnum(option)}</option>`;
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
      return `<option value="${option}" ${selected}>${translateEnum(option)}</option>`;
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
      return `<option value="${option}" ${selected}>${translateEnum(option)}</option>`;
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
  renderIncomeExpenseDetails();
}

function renderDetailList(listId, items) {
  const list = document.getElementById(listId);
  list.innerHTML = '';
  items.forEach(t => {
    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.innerHTML = `
      <span class="transaction-desc">${t.description}</span>
      <span class="transaction-amount">${formatMoney(t.amount)}</span>
      <span class="transaction-date">${formatDate(t.date)}</span>
      <span class="task-actions">
        <button class="edit-btn" data-id="${t.id}">✎</button>
        <button class="delete-btn" data-id="${t.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

function renderIncomeExpenseDetails() {
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const incomeTx = transactions.filter(t => t.type === 'הכנסה');
  const expenseTx = transactions.filter(t => t.type === 'הוצאה');

  const sum = list => list.reduce((total, t) => total + Number(t.amount), 0);
  const monthOnly = list => list.filter(t => t.date.startsWith(currentMonth));

  document.getElementById('income-month-total').textContent = formatMoney(sum(monthOnly(incomeTx)));
  document.getElementById('income-alltime-total').textContent = formatMoney(sum(incomeTx));
  document.getElementById('expense-month-total').textContent = formatMoney(sum(monthOnly(expenseTx)));
  document.getElementById('expense-alltime-total').textContent = formatMoney(sum(expenseTx));

  renderDetailList('income-detail-list', incomeTx);
  renderDetailList('expense-detail-list', expenseTx);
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

async function handleTransactionListClick(e) {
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
}

document.getElementById('transaction-list').addEventListener('click', handleTransactionListClick);
document.getElementById('income-detail-list').addEventListener('click', handleTransactionListClick);
document.getElementById('expense-detail-list').addEventListener('click', handleTransactionListClick);

document.getElementById('transaction-list').addEventListener('change', async function (e) {
  if (!e.target.classList.contains('type-select')) return;
  const id = e.target.dataset.id;

  const { error } = await supabaseClient.from('transactions').update({ type: e.target.value }).eq('id', id);
  if (error) { alert('שגיאה: ' + error.message); return; }
  fetchTransactions();
});

// ---------- Documents (invoices / receipts) ----------

let documents = [];
let currentBusinessType = 'exempt';

const DOC_TYPE_OPTIONS = {
  exempt: [
    { value: 'receipt', label: 'קבלה' },
    { value: 'transaction_invoice', label: 'חשבונית עסקה' }
  ],
  licensed: [
    { value: 'tax_invoice_receipt', label: 'חשבונית מס/קבלה' },
    { value: 'transaction_invoice', label: 'חשבונית עסקה' }
  ],
  company: [
    { value: 'tax_invoice_receipt', label: 'חשבונית מס/קבלה' },
    { value: 'transaction_invoice', label: 'חשבונית עסקה' }
  ]
};

const DOC_TYPE_LABELS = {
  receipt: 'קבלה',
  transaction_invoice: 'חשבונית עסקה',
  tax_invoice_receipt: 'חשבונית מס/קבלה'
};

function populateDocTypeOptions() {
  const select = document.getElementById('doc-type-input');
  const options = DOC_TYPE_OPTIONS[currentBusinessType] || DOC_TYPE_OPTIONS.exempt;
  select.innerHTML = options.map(o => `<option value="${o.value}">${translateEnum(o.value)}</option>`).join('');
  updateDocTotals();
}

function addDocItemRow() {
  const lang = localStorage.getItem('app-lang') || 'he';
  const dict = TRANSLATIONS[lang];
  const row = document.createElement('div');
  row.className = 'doc-item-row';
  row.innerHTML = `
    <input type="text" class="doc-item-desc" placeholder="${dict.placeholder_item_desc}" required>
    <input type="number" class="doc-item-amount" placeholder="${dict.placeholder_amount}" min="0" step="1" required>
    <button type="button" class="doc-item-remove">✕</button>
  `;
  document.getElementById('doc-items').appendChild(row);
}

document.getElementById('doc-add-item-btn').addEventListener('click', addDocItemRow);

document.getElementById('doc-items').addEventListener('click', function (e) {
  if (e.target.classList.contains('doc-item-remove')) {
    e.target.closest('.doc-item-row').remove();
    updateDocTotals();
  }
});

document.getElementById('doc-items').addEventListener('input', function (e) {
  if (e.target.classList.contains('doc-item-amount')) {
    updateDocTotals();
  }
});

function updateDocTotals() {
  const amounts = [...document.querySelectorAll('.doc-item-amount')].map(input => Number(input.value) || 0);
  const subtotal = amounts.reduce((sum, a) => sum + a, 0);
  const vatRate = currentBusinessType === 'exempt' ? 0 : 0.18;
  const vat = subtotal * vatRate;
  const total = subtotal + vat;

  document.getElementById('doc-subtotal').textContent = formatMoney(subtotal);
  document.getElementById('doc-vat').textContent = formatMoney(vat);
  document.getElementById('doc-total').textContent = formatMoney(total);
  document.getElementById('doc-vat-row').style.display = vatRate > 0 ? 'flex' : 'none';
}

async function fetchDocuments() {
  const { data, error } = await supabaseClient.from('documents').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error(error);
    return;
  }
  documents = data;
  renderDocuments();
}

function renderDocuments() {
  const list = document.getElementById('document-list');
  list.innerHTML = '';
  documents.forEach(doc => {
    const li = document.createElement('li');
    li.className = 'document-item';
    li.innerHTML = `
      <span class="doc-number">#${doc.doc_number}</span>
      <span class="doc-client">${doc.client_name}</span>
      <span class="doc-type-badge">${translateEnum(doc.doc_type)}</span>
      <span class="doc-total-amount">${formatMoney(doc.total)}</span>
      <span class="doc-date">${formatDate(doc.issue_date)}</span>
      <span class="task-actions">
        <button class="print-btn" data-id="${doc.id}">🖨</button>
        <button class="delete-btn" data-id="${doc.id}">🗑</button>
      </span>
    `;
    list.appendChild(li);
  });
}

document.getElementById('document-form').addEventListener('submit', async function (e) {
  e.preventDefault();

  const clientName = document.getElementById('doc-client-name').value;
  const docType = document.getElementById('doc-type-input').value;
  const issueDate = document.getElementById('doc-date-input').value;
  const notes = document.getElementById('doc-notes').value;
  const clientContact = document.getElementById('doc-client-contact').value;
  const clientAddress = document.getElementById('doc-client-address').value;
  const referenceNumber = document.getElementById('doc-reference').value;
  const dueDate = document.getElementById('doc-due-date').value;

  const items = [...document.querySelectorAll('.doc-item-row')].map(row => ({
    description: row.querySelector('.doc-item-desc').value,
    amount: Number(row.querySelector('.doc-item-amount').value) || 0
  }));

  if (items.length === 0) {
    alert('יש להוסיף לפחות פריט אחד');
    return;
  }

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const vatRate = currentBusinessType === 'exempt' ? 0 : 0.18;
  const vatAmount = subtotal * vatRate;
  const total = subtotal + vatAmount;

  const { data: existing, error: fetchError } = await supabaseClient
    .from('documents')
    .select('doc_number')
    .eq('doc_type', docType)
    .order('doc_number', { ascending: false })
    .limit(1);

  if (fetchError) {
    alert('שגיאה: ' + fetchError.message);
    return;
  }

  const nextNumber = existing.length > 0 ? existing[0].doc_number + 1 : 1;
  const userId = await getUserId();

  const { error } = await supabaseClient.from('documents').insert({
    user_id: userId,
    doc_number: nextNumber,
    doc_type: docType,
    client_name: clientName,
    items: items,
    subtotal: subtotal,
    vat_amount: vatAmount,
    total: total,
    issue_date: issueDate,
    notes: notes || null,
    client_contact: clientContact || null,
    client_address: clientAddress || null,
    reference_number: referenceNumber || null,
    due_date: dueDate || null
  });

  if (error) {
    alert('שגיאה בהפקת המסמך: ' + error.message);
    return;
  }

  document.getElementById('doc-client-name').value = '';
  document.getElementById('doc-client-contact').value = '';
  document.getElementById('doc-client-address').value = '';
  document.getElementById('doc-reference').value = '';
  document.getElementById('doc-due-date').value = '';
  document.getElementById('doc-items').innerHTML = '';
  addDocItemRow();
  document.getElementById('doc-notes').value = '';
  updateDocTotals();
  fetchDocuments();
});

document.getElementById('document-list').addEventListener('click', async function (e) {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains('delete-btn')) {
    if (confirm('למחוק את המסמך? (שים לב: המספר לא יחזור לשימוש במסמך אחר)')) {
      const { error } = await supabaseClient.from('documents').delete().eq('id', id);
      if (error) { alert('שגיאה: ' + error.message); return; }
      fetchDocuments();
    }
  }

  if (e.target.classList.contains('print-btn')) {
    printDocument(id);
  }
});

async function printDocument(id) {
  const doc = documents.find(d => d.id === id);
  if (!doc) return;

  const { data: { user } } = await supabaseClient.auth.getUser();
  const metadata = user.user_metadata || {};
  const businessName = metadata.business_name || metadata.username || '';
  const taxId = metadata.tax_id || '';
  const address = metadata.business_address || '';
  const phone = metadata.business_phone || '';
  const tagline = metadata.tagline || '';
  const logoUrl = metadata.logo_url || '';

  const lang = localStorage.getItem('app-lang') || 'he';
  const dict = TRANSLATIONS[lang];
  const dir = lang === 'he' ? 'rtl' : 'ltr';
  const textAlignStart = lang === 'he' ? 'right' : 'left';
  const textAlignEnd = lang === 'he' ? 'left' : 'right';
  const docTypeLabel = translateEnum(doc.doc_type);

  const itemsHtml = doc.items.map(item => `
    <tr>
      <td>${item.description}</td>
      <td>${formatMoney(item.amount)}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html lang="${lang}" dir="${dir}">
    <head>
      <meta charset="UTF-8">
      <title>${docTypeLabel} ${dict.print_number} ${doc.doc_number}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; color: #1d1d1f; }
        .doc-header { display: flex; align-items: center; gap: 14px; margin-bottom: 4px; }
        .doc-header img { max-height: 60px; max-width: 160px; object-fit: contain; }
        h1 { margin: 0; }
        .tagline { color: #888; font-size: 13px; margin-bottom: 20px; }
        .doc-meta { color: #666; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        th, td { text-align: ${textAlignStart}; padding: 8px; border-bottom: 1px solid #ddd; }
        .totals { margin-top: 16px; text-align: ${textAlignEnd}; }
        .totals div { margin-bottom: 4px; }
        .grand-total { font-size: 20px; font-weight: bold; }
        .doc-footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #eee; color: #aaa; font-size: 11px; text-align: center; }
      </style>
    </head>
    <body>
      <div class="doc-header">
        ${logoUrl ? `<img src="${logoUrl}" alt="logo">` : ''}
        <h1>${docTypeLabel}</h1>
      </div>
      ${tagline ? `<div class="tagline">${tagline}</div>` : ''}
      <div class="doc-meta">
        ${dict.print_number}: ${doc.doc_number} | ${dict.print_date}: ${formatDate(doc.issue_date)}
        ${doc.reference_number ? ' | ' + dict.print_reference + ': ' + doc.reference_number : ''}
        ${doc.due_date ? ' | ' + dict.print_due + ': ' + formatDate(doc.due_date) : ''}
      </div>
      <div><strong>${dict.print_issuer}:</strong> ${businessName}${taxId ? ' | ' + dict.print_tax_id + ': ' + taxId : ''}</div>
      <div>${address}${phone ? ' | ' + dict.print_phone + ': ' + phone : ''}</div>
      <hr>
      <div><strong>${dict.print_to}:</strong> ${doc.client_name}</div>
      ${doc.client_contact ? `<div>${doc.client_contact}</div>` : ''}
      ${doc.client_address ? `<div>${doc.client_address}</div>` : ''}
      <table>
        <thead><tr><th>${dict.print_description}</th><th>${dict.print_amount}</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <div class="totals">
        <div>${dict.print_subtotal}: ${formatMoney(doc.subtotal)}</div>
        ${doc.vat_amount > 0 ? `<div>${dict.print_vat}: ${formatMoney(doc.vat_amount)}</div>` : ''}
        <div class="grand-total">${dict.print_total}: ${formatMoney(doc.total)}</div>
      </div>
      ${doc.notes ? `<div>${dict.print_notes}: ${doc.notes}</div>` : ''}
      <div class="doc-footer">${dict.print_footer}</div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 300);
}

async function initDocumentsData() {
  const { data: { user } } = await supabaseClient.auth.getUser();
  const metadata = user.user_metadata || {};
  currentBusinessType = metadata.business_type || 'exempt';
  populateDocTypeOptions();

  const logoPreview = document.getElementById('doc-logo-preview');
  if (metadata.logo_url) {
    logoPreview.src = metadata.logo_url;
    logoPreview.classList.remove('app-hidden');
  }

  const dateInput = document.getElementById('doc-date-input');
  if (!dateInput.value) {
    dateInput.value = new Date().toISOString().slice(0, 10);
  }
  if (document.querySelectorAll('.doc-item-row').length === 0) {
    addDocItemRow();
  }

  fetchDocuments();
}

document.getElementById('doc-logo-input').addEventListener('change', async function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const preview = document.getElementById('doc-logo-preview');
  preview.src = URL.createObjectURL(file);
  preview.classList.remove('app-hidden');

  const { data: { user } } = await supabaseClient.auth.getUser();
  const ext = file.name.split('.').pop();
  const path = user.id + '/logo.' + ext;

  const { error: uploadError } = await supabaseClient.storage
    .from('logos')
    .upload(path, file, { upsert: true });

  if (uploadError) {
    alert('שגיאה בהעלאת הלוגו: ' + uploadError.message);
    return;
  }

  const { data: publicUrlData } = supabaseClient.storage.from('logos').getPublicUrl(path);
  const logoUrl = publicUrlData.publicUrl + '?t=' + Date.now();

  const { error } = await supabaseClient.auth.updateUser({
    data: { ...user.user_metadata, logo_url: logoUrl }
  });

  if (error) {
    alert('שגיאה בשמירת הלוגו: ' + error.message);
  }
});

// ---------- Load everything after login ----------

function loadAllData() {
  fetchTasks();
  fetchClients();
  fetchLeads();
  fetchTransactions();
  initDocumentsData();
}

// ---------- Client view (for non-owner users) ----------

async function loadClientView(email) {
  const greetingPrefixEl = document.getElementById('client-greeting-prefix');
  const greetingNameEl = document.getElementById('client-greeting-name');
  const statusEl = document.getElementById('client-status-display');

  const { data, error } = await supabaseClient
    .from('clients')
    .select('*')
    .eq('email', email)
    .maybeSingle();

  if (error || !data) {
    greetingPrefixEl.textContent = 'שלום!';
    greetingNameEl.textContent = '';
    statusEl.textContent = 'לא נמצא סטטוס משויך לחשבון שלך';
    statusEl.className = 'status';
    return;
  }

  greetingPrefixEl.textContent = 'שלום, ';
  greetingNameEl.textContent = data.name;
  statusEl.textContent = data.status;
  statusEl.className = 'status ' + statusClass(data.status);
}
