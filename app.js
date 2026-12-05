const byId = id => document.getElementById(id);
const loginPanel = byId('login');
const panel = byId('panel');
const view = byId('view');
const loginBtn = byId('loginBtn');
const adminPass = byId('adminPass');
const loginMsg = byId('loginMsg');
const logoutBtn = byId('logout');

if (localStorage.getItem('wbf_role') === 'admin' && getToken()) {
  loginPanel.classList.add('hidden');
  panel.classList.remove('hidden');
  render('summary');
}

loginBtn.addEventListener('click', async () => {
  loginBtn.disabled = true;
  loginMsg.textContent = 'جارٍ التحقق...';
  try {
    const data = await api('/api/login', {
      method: 'POST',
      body: JSON.stringify({ role: 'admin', password: adminPass.value })
    });
    setSession(data);
    loginPanel.classList.add('hidden');
    panel.classList.remove('hidden');
    render('summary');
  } catch (error) {
    msg(loginMsg, error.message);
  } finally {
    loginBtn.disabled = false;
  }
});

adminPass.addEventListener('keydown', event => {
  if (event.key === 'Enter') loginBtn.click();
});
logoutBtn.addEventListener('click', logout);
document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => render(button.dataset.view));
});

function render(section) {
  if (section === 'summary') {
    view.innerHTML = '<div class="card"><h1>أهلًا بالمايسترو</h1><p>لوحة موحّدة لإدارة الطلاب والمدرسين ومحتوى الفصول الثلاثة من مكان واحد.</p><div class="grid"><div class="card"><h2>1/1</h2><p>موقع الفصل الأول</p></div><div class="card"><h2>1/2</h2><p>موقع الفصل الثاني</p></div><div class="card"><h2>1/3</h2><p>موقع الفصل الثالث</p></div></div><p class="muted">استخدم الأقسام من القائمة لإدارة الحسابات والنتائج والرسائل. رفع الملفات والإعلانات معطلان مؤقتًا.</p></div>';
  } else if (section === 'users') {
    users();
  } else if (['upload', 'library', 'announcements'].includes(section)) {
    disabledSection(section);
  } else if (section === 'results') {
    results();
  } else if (section === 'messages') {
    messages();
  }
}

async function users() {
  view.innerHTML = '<section class="card"><h2>إنشاء حساب</h2><form id="userForm"><label>نوع الحساب</label><select id="uRole"><option value="student">طالب</option><option value="teacher">مدرس</option></select><label>الفصل</label><select id="uClass"><option value="11">1/1</option><option value="12">1/2</option><option value="13">1/3</option></select><label>اسم المستخدم (بالإنجليزية يفضل)</label><input id="uName" required><label>الاسم المعروض</label><input id="uDisplay" required><label>كلمة المرور (4 أحرف أو أكثر)</label><input id="uPass" minlength="4" required><label>المادة (للمدرسين)</label><input id="uSubject" placeholder="رياضيات"><button type="submit">إضافة الحساب</button><div id="uMsg"></div></form></section><section class="card"><h2>الحسابات الحالية</h2><div id="userList">جارٍ التحميل...</div></section>';
  byId('userForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = byId('uMsg');
    try {
      await api('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          role: byId('uRole').value,
          class_id: byId('uClass').value,
          username: byId('uName').value.trim(),
          display_name: byId('uDisplay').value.trim(),
          password: byId('uPass').value,
          subject: byId('uSubject').value.trim()
        })
      });
      msg(status, 'تم إنشاء الحساب', true);
      form.reset();
      loadUsers();
    } catch (error) {
      msg(status, error.message);
    }
  });
  loadUsers();
}

async function loadUsers() {
  const list = byId('userList');
  if (!list) return;
  try {
    const data = await api('/api/users');
    list.innerHTML = data.users.length
      ? data.users.map(user => `<div class="file-row"><div><b>${esc(user.display_name)}</b><div class="muted">${esc(user.username)} · ${user.role === 'student' ? 'طالب' : 'مدرس'} · فصل ${className(user.class_id)} ${user.subject ? '· ' + esc(user.subject) : ''}</div></div><button class="danger" type="button" onclick="deleteUser('${esc(user.id)}')">حذف</button></div>`).join('')
      : 'لا توجد حسابات حتى الآن.';
  } catch (error) {
    list.textContent = error.message;
  }
}

async function deleteUser(userId) {
  if (!confirm('حذف الحساب؟')) return;
  try {
    await api('/api/users/' + encodeURIComponent(userId), { method: 'DELETE' });
    loadUsers();
  } catch (error) {
    alert(error.message);
  }
}

async function results() {
  view.innerHTML = '<section class="card"><h2>متابعة النتائج</h2><label>الفصل</label><select id="rClass"><option value="11">1/1</option><option value="12">1/2</option><option value="13">1/3</option></select><button id="showResults" type="button">عرض</button><div id="rList"></div></section>';
  byId('showResults').addEventListener('click', loadResults);
  loadResults();
}

async function loadResults() {
  const list = byId('rList');
  if (!list) return;
  try {
    const data = await api('/api/results?class_id=' + byId('rClass').value);
    list.innerHTML = data.results.length
      ? data.results.map(result => `<div class="file-row"><div><b>${esc(result.display_name)}</b><div class="muted">${esc(result.exam_title)} · ${result.score}/${result.total}</div></div></div>`).join('')
      : 'لا توجد نتائج بعد.';
  } catch (error) {
    list.textContent = error.message;
  }
}

async function messages() {
  view.innerHTML = '<section class="card"><h2>رسائل الفصول</h2><label>الفصل</label><select id="mClass"><option value="11">1/1</option><option value="12">1/2</option><option value="13">1/3</option></select><button id="showMessages" type="button">عرض</button><div id="mList"></div></section>';
  byId('showMessages').addEventListener('click', loadMessages);
  loadMessages();
}

async function loadMessages() {
  const list = byId('mList');
  if (!list) return;
  try {
    const data = await api('/api/messages?class_id=' + byId('mClass').value);
    list.innerHTML = data.messages.length
      ? data.messages.map(message => {
          const reply = message.sender_id === 'admin' ? '' : `<textarea id="reply_${esc(message.id)}" placeholder="اكتب الرد"></textarea><button type="button" onclick="replyMessage('${esc(message.id)}','${esc(message.class_id)}','${esc(message.sender_id)}')">رد على ${esc(message.sender_name || 'صاحب الرسالة')}</button>`;
          return `<article class="card"><b>${esc(message.sender_name || 'رسالة')}</b><p>${esc(message.body)}</p><small>${esc(message.created_at || '')}</small>${reply}</article>`;
        }).join('')
      : 'لا توجد رسائل.';
  } catch (error) {
    list.textContent = error.message;
  }
}

async function replyMessage(messageId, classId, recipientId) {
  const field = byId('reply_' + messageId);
  const body = field?.value.trim() || '';
  if (!body) {
    alert('اكتب الرد أولًا');
    return;
  }
  try {
    await api('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ class_id: classId, recipient_id: recipientId, body })
    });
    alert('تم إرسال الرد');
    loadMessages();
  } catch (error) {
    alert(error.message);
  }
}

function disabledSection(section) {
  const names = { upload: 'رفع الملفات', library: 'مكتبة الملفات', announcements: 'الإعلانات' };
  view.innerHTML = `<section class="card"><h2>${names[section]}</h2><p class="muted">هذا القسم معطل مؤقتًا في إعداد WBF الحالي. سيتم تفعيله بعد تجهيز واختبار خدمة التخزين والإعلانات.</p></section>`;
}

function className(id) {
  return ({ 11: '1/1', 12: '1/2', 13: '1/3' })[id] || id;
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

window.deleteUser = deleteUser;
window.replyMessage = replyMessage;
            
