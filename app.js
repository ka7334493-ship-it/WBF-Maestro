'use strict';

const $ = (id) => document.getElementById(id);
const loginSection = $('login');
const panel = $('panel');
const view = $('view');
const pageTitle = $('pageTitle');
const loginForm = $('loginForm');
const loginBtn = $('loginBtn');
const loginMsg = $('loginMsg');

const TITLES = {
  summary: 'الرئيسية', users: 'إدارة الحسابات', messages: 'رسائل الفصول',
  results: 'النتائج', upload: 'رفع الملفات', library: 'مكتبة الملفات',
  announcements: 'الإعلانات'
};
const CLASS_OPTIONS = '<option value="11">1/1</option><option value="12">1/2</option><option value="13">1/3</option>';
let currentView = 'summary';

function setNotice(el, text, type = '') {
  if (!el) return;
  el.textContent = text || '';
  el.className = 'notice' + (type ? ' ' + type : '');
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
}
function className(id) {
  return ({ '11': '1/1', '12': '1/2', '13': '1/3' })[String(id)] || String(id ?? '');
}
function showPanel() {
  loginSection.classList.add('hidden');
  panel.classList.remove('hidden');
  render(currentView);
}
function showLogin() {
  panel.classList.add('hidden');
  loginSection.classList.remove('hidden');
}

if (localStorage.getItem('wbf_role') === 'admin' && getToken()) showPanel();
else showLogin();

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginBtn.disabled = true;
  setNotice(loginMsg, 'جارٍ التحقق من كلمة المرور...');
  try {
    const result = await api('/api/login', {
      method: 'POST',
      body: JSON.stringify({ role: 'admin', password: $('adminPass').value })
    });
    if (!result.token || result.role !== 'admin') throw new Error('استجابة تسجيل الدخول غير مكتملة');
    setSession(result);
    currentView = 'summary';
    showPanel();
  } catch (error) {
    setNotice(loginMsg, error.message || 'تعذر تسجيل الدخول', 'error');
  } finally {
    loginBtn.disabled = false;
  }
});

$('logout').addEventListener('click', () => {
  logout();
});

$('mainNav').addEventListener('click', (event) => {
  const button = event.target.closest('[data-view]');
  if (!button) return;
  render(button.dataset.view);
});

function setActiveNav(name) {
  document.querySelectorAll('[data-view]').forEach(button => {
    button.classList.toggle('active', button.dataset.view === name);
  });
}

function render(name) {
  currentView = TITLES[name] ? name : 'summary';
  pageTitle.textContent = TITLES[currentView];
  setActiveNav(currentView);
  if (currentView === 'summary') return summary();
  if (currentView === 'users') return users();
  if (currentView === 'messages') return messages();
  if (currentView === 'results') return results();
  if (['upload', 'library', 'announcements'].includes(currentView)) return disabledContent(currentView);
}

function summary() {
  view.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><small>الفصول المرتبطة</small><strong>03</strong></div>
      <div class="stat-card"><small>أنواع الحسابات</small><strong>02</strong></div>
      <div class="stat-card"><small>حالة لوحة الإدارة</small><strong class="success-text">متصلة</strong></div>
    </div>
    <section class="card">
      <div class="section-head"><h2>مرحبًا بك في WBF Maestro</h2><span class="section-kicker">CONTROL CENTER</span></div>
      <p class="muted">من هنا يمكنك إدارة حسابات الطلاب والمدرسين، ومتابعة الرسائل والنتائج في الفصول الثلاثة.</p>
      <div class="class-grid">
        <div class="class-tile"><b>1/1</b><span>الفصل الأول الثانوي</span></div>
        <div class="class-tile"><b>1/2</b><span>الفصل الثاني الثانوي</span></div>
        <div class="class-tile"><b>1/3</b><span>الفصل الثالث الثانوي</span></div>
      </div>
    </section>
    <section class="card"><h2>اختصارات الإدارة</h2><div class="row-actions">
      <button type="button" data-shortcut="users">إدارة الحسابات</button>
      <button type="button" data-shortcut="messages" class="secondary">رسائل الفصول</button>
      <button type="button" data-shortcut="results" class="secondary">متابعة النتائج</button>
    </div></section>`;
  view.querySelectorAll('[data-shortcut]').forEach(button => button.addEventListener('click', () => render(button.dataset.shortcut)));
}

async function users() {
  view.innerHTML = `
    <section class="card">
      <div class="section-head"><h2>إنشاء حساب جديد</h2><span class="section-kicker">NEW ACCOUNT</span></div>
      <form id="userForm">
        <div class="form-grid">
          <div><label for="uRole">نوع الحساب</label><select id="uRole"><option value="student">طالب</option><option value="teacher">مدرس</option></select></div>
          <div><label for="uClass">الفصل</label><select id="uClass">${CLASS_OPTIONS}</select></div>
          <div><label for="uName">اسم المستخدم</label><input id="uName" autocomplete="off" required></div>
          <div><label for="uDisplay">الاسم المعروض</label><input id="uDisplay" required></div>
          <div><label for="uPass">كلمة المرور (4 أحرف على الأقل)</label><input id="uPass" type="password" minlength="4" required></div>
          <div><label for="uSubject">المادة (للمدرسين)</label><input id="uSubject" placeholder="مثال: الرياضيات"></div>
          <div class="full"><button id="createUserBtn" type="submit">إنشاء الحساب</button><div id="uMsg" class="notice" role="status"></div></div>
        </div>
      </form>
    </section>
    <section class="card"><div class="section-head"><h2>الحسابات الحالية</h2><button id="refreshUsers" type="button" class="secondary">تحديث القائمة</button></div><div id="userList" class="empty-state">جارٍ تحميل الحسابات...</div></section>`;

  $('userForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('createUserBtn');
    button.disabled = true;
    setNotice($('uMsg'), 'جارٍ إنشاء الحساب...');
    try {
      await api('/api/users', { method: 'POST', body: JSON.stringify({
        role: $('uRole').value, class_id: $('uClass').value,
        username: $('uName').value.trim(), display_name: $('uDisplay').value.trim(),
        password: $('uPass').value, subject: $('uSubject').value.trim()
      }) });
      $('userForm').reset();
      setNotice($('uMsg'), 'تم إنشاء الحساب بنجاح.', 'ok');
      await loadUsers();
    } catch (error) {
      setNotice($('uMsg'), error.message, 'error');
    } finally { button.disabled = false; }
  });
  $('refreshUsers').addEventListener('click', loadUsers);
  await loadUsers();
}

async function loadUsers() {
  const list = $('userList');
  if (!list) return;
  list.textContent = 'جارٍ تحميل الحسابات...';
  try {
    const data = await api('/api/users');
    const rows = Array.isArray(data.users) ? data.users : [];
    if (!rows.length) { list.className = 'empty-state'; list.textContent = 'لا توجد حسابات مسجلة حتى الآن.'; return; }
    list.className = '';
    list.innerHTML = rows.map(user => `
      <div class="list-row"><div><b>${escapeHTML(user.display_name)}</b>
      <small>${escapeHTML(user.username)} · ${user.role === 'teacher' ? 'مدرس' : 'طالب'} · فصل ${escapeHTML(className(user.class_id))}${user.subject ? ' · ' + escapeHTML(user.subject) : ''}</small></div>
      <div class="row-actions"><button type="button" class="danger" data-delete-user="${escapeHTML(user.id)}">حذف الحساب</button></div></div>`).join('');
    list.querySelectorAll('[data-delete-user]').forEach(button => button.addEventListener('click', () => deleteUser(button.dataset.deleteUser)));
  } catch (error) { list.className = 'empty-state error-text'; list.textContent = error.message; }
}

async function deleteUser(id) {
  if (!confirm('هل تريد حذف هذا الحساب نهائيًا؟')) return;
  try { await api('/api/users/' + encodeURIComponent(id), { method: 'DELETE' }); await loadUsers(); }
  catch (error) { alert(error.message); }
}

async function results() {
  view.innerHTML = `<section class="card"><div class="section-head"><h2>متابعة نتائج الطلاب</h2><span class="section-kicker">EXAM RESULTS</span></div>
    <label for="rClass">اختر الفصل</label><select id="rClass">${CLASS_OPTIONS}</select><button id="showResults" type="button">عرض النتائج</button></section>
    <section class="card"><div id="rList" class="empty-state">اختر الفصل لعرض النتائج.</div></section>`;
  $('showResults').addEventListener('click', loadResults);
  await loadResults();
}

async function loadResults() {
  const list = $('rList'); if (!list) return;
  list.className = 'empty-state'; list.textContent = 'جارٍ تحميل النتائج...';
  try {
    const data = await api('/api/results?class_id=' + encodeURIComponent($('rClass').value));
    const rows = Array.isArray(data.results) ? data.results : [];
    if (!rows.length) { list.textContent = 'لا توجد نتائج لهذا الفصل حتى الآن.'; return; }
    list.className = '';
    list.innerHTML = rows.map(row => `<div class="list-row"><div><b>${escapeHTML(row.display_name)}</b><small>${escapeHTML(row.exam_title)} · فصل ${escapeHTML(className(row.class_id))}</small></div><strong>${escapeHTML(row.score)} / ${escapeHTML(row.total)}</strong></div>`).join('');
  } catch (error) { list.textContent = error.message; }
}

async function messages() {
  view.innerHTML = `<section class="card"><div class="section-head"><h2>رسائل الطلاب والمدرسين</h2><span class="section-kicker">CLASS MESSAGES</span></div>
    <label for="mClass">اختر الفصل</label><select id="mClass">${CLASS_OPTIONS}</select><button id="showMessages" type="button">عرض الرسائل</button></section>
    <section class="card"><div id="mList" class="empty-state">جارٍ تحميل الرسائل...</div></section>`;
  $('showMessages').addEventListener('click', loadMessages);
  await loadMessages();
}

async function loadMessages() {
  const list = $('mList'); if (!list) return;
  list.className = 'empty-state'; list.textContent = 'جارٍ تحميل الرسائل...';
  try {
    const classId = $('mClass').value;
    const data = await api('/api/messages?class_id=' + encodeURIComponent(classId));
    const rows = Array.isArray(data.messages) ? data.messages : [];
    if (!rows.length) { list.textContent = 'لا توجد رسائل في هذا الفصل.'; return; }
    list.className = '';
    list.innerHTML = rows.map(message => {
      const isAdmin = message.sender_id === 'admin';
      const sender = isAdmin ? 'إدارة WBF' : 'حساب رقم ' + String(message.sender_id || '').slice(0, 12);
      return `<article class="message-card"><div class="section-head"><b>${escapeHTML(sender)}</b><span class="message-meta">فصل ${escapeHTML(className(message.class_id))}</span></div>
        <p class="message-body">${escapeHTML(message.body)}</p><div class="message-meta">${escapeHTML(message.created_at || '')}</div>
        ${isAdmin ? '<div class="inline-note">رد الإدارة</div>' : `<div class="reply-box"><label for="reply-${escapeHTML(message.id)}">الرد على صاحب الرسالة</label><textarea id="reply-${escapeHTML(message.id)}" rows="2" placeholder="اكتب ردك هنا"></textarea><button type="button" data-reply="${escapeHTML(message.id)}" data-recipient="${escapeHTML(message.sender_id)}" data-class="${escapeHTML(message.class_id)}">إرسال الرد</button></div>`}
      </article>`;
    }).join('');
    list.querySelectorAll('[data-reply]').forEach(button => button.addEventListener('click', () => replyMessage(button)));
  } catch (error) { list.textContent = error.message; }
}

async function replyMessage(button) {
  const messageId = button.dataset.reply;
  const recipientId = button.dataset.recipient;
  const classId = button.dataset.class;
  const textarea = $('reply-' + messageId);
  const body = textarea?.value.trim();
  if (!body) { alert('اكتب الرد أولًا.'); return; }
  button.disabled = true;
  try {
    // API requires recipient_id to be the original sender's user ID, not the message ID.
    await api('/api/messages', { method: 'POST', body: JSON.stringify({ class_id: classId, recipient_id: recipientId, body }) });
    alert('تم إرسال الرد.');
    await loadMessages();
  } catch (error) { alert(error.message); }
  finally { button.disabled = false; }
}

function disabledContent(name) {
  const labels = { upload: 'رفع الملفات', library: 'مكتبة الملفات', announcements: 'الإعلانات' };
  view.innerHTML = `<section class="card"><div class="section-head"><h2>${labels[name]}</h2><span class="section-kicker">TEMPORARILY DISABLED</span></div>
    <p>هذا القسم متوقف مؤقتًا حسب إعدادات النسخة الحالية. لم نحذف بياناته أو مساراته من الـAPI.</p>
    <p class="inline-note">سيتم تفعيله بعد مراجعة واجهة الرفع والتخزين والإعلانات واختبارها بصورة مستقلة.</p></section>`;
                                                                                                                                                                                                                                                                                                                 }
