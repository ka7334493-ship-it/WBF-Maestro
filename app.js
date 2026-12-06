(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = (path, options = {}) => window.WBF.api(path, options);
  const setSession = data => window.WBF.setSession(data);
  const clearSession = () => window.WBF.clearSession();
  const getToken = () => window.WBF.getToken();
  const TITLES = { summary:'الرئيسية', users:'إدارة الحسابات', messages:'رسائل الفصول', results:'نتائج الطلاب', upload:'رفع الملفات', library:'مكتبة الملفات', announcements:'الإعلانات' };
  const SUBTITLES = { summary:'نظرة عامة على منظومة WBF', users:'إنشاء ومتابعة حسابات الطلاب والمدرسين', messages:'متابعة رسائل الفصول والرد عليها', results:'متابعة درجات ونتائج الطلاب', upload:'رفع الملفات', library:'مكتبة الملفات', announcements:'إعلانات المنظومة' };
  const CLASS_OPTIONS = '<option value="11">1/1</option><option value="12">1/2</option><option value="13">1/3</option>';
  let currentView = 'summary';
  let cachedUsers = [];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const className = id => ({'11':'1/1','12':'1/2','13':'1/3'}[String(id)] || String(id ?? 'غير محدد'));
  function notice(el, text, type='') { if (!el) return; el.textContent = text || ''; el.className = 'notice' + (type ? ' ' + type : ''); }
  function showLogin() { $('panel').classList.add('hidden'); $('login').classList.remove('hidden'); }
  function showPanel() { $('login').classList.add('hidden'); $('panel').classList.remove('hidden'); render(currentView); }
  function setNav(name) { document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === name)); }
  function render(name) {
    currentView = TITLES[name] ? name : 'summary';
    $('pageTitle').textContent = TITLES[currentView]; $('pageSubtitle').textContent = SUBTITLES[currentView]; setNav(currentView);
    if (currentView === 'summary') return summary();
    if (currentView === 'users') return usersView();
    if (currentView === 'messages') return messagesView();
    if (currentView === 'results') return resultsView();
    if (currentView === 'announcements') return announcementsView();
    return disabledView(currentView);
  }
  async function summary() {
    $('view').innerHTML = '<div class="stats-grid"><div class="stat-card"><small>الفصول المرتبطة</small><strong>03</strong></div><div class="stat-card"><small>أنواع الحسابات</small><strong>02</strong></div><div class="stat-card"><small>حالة لوحة الإدارة</small><strong class="success-text">متصلة</strong></div></div><section class="card"><div class="section-head"><h2>مرحبًا بك في WBF Maestro</h2><span class="section-kicker">CONTROL CENTER</span></div><p class="muted">من هنا يمكنك إدارة حسابات الطلاب والمدرسين، ومتابعة رسائل الفصول ونتائجهم.</p><div class="class-grid"><div class="class-tile"><b>1/1</b><span>الفصل الأول الثانوي</span></div><div class="class-tile"><b>1/2</b><span>الفصل الثاني الثانوي</span></div><div class="class-tile"><b>1/3</b><span>الفصل الثالث الثانوي</span></div></div></section><section class="card"><h2>اختصارات الإدارة</h2><div class="row-actions"><button data-shortcut="users">إدارة الحسابات</button><button class="secondary" data-shortcut="messages">رسائل الفصول</button><button class="secondary" data-shortcut="results">متابعة النتائج</button></div></section>';
    $('view').querySelectorAll('[data-shortcut]').forEach(b => b.addEventListener('click', () => render(b.dataset.shortcut)));
    try { const d = await api('/api/users'); cachedUsers = Array.isArray(d.users) ? d.users : []; const stats = $('view').querySelectorAll('.stat-card strong'); if (stats[1]) stats[1].textContent = new Set(cachedUsers.map(x=>x.role)).size || '02'; } catch { /* dashboard remains usable */ }
  }
  async function usersView() {
    $('view').innerHTML = `<section class="card"><div class="section-head"><h2>إنشاء حساب جديد</h2><span class="section-kicker">NEW ACCOUNT</span></div><form id="userForm"><div class="form-grid"><div><label for="uRole">نوع الحساب</label><select id="uRole"><option value="student">طالب</option><option value="teacher">مدرس</option></select></div><div><label for="uClass">الفصل</label><select id="uClass">${CLASS_OPTIONS}</select></div><div><label for="uName">اسم المستخدم</label><input id="uName" autocomplete="off" required></div><div><label for="uDisplay">الاسم المعروض</label><input id="uDisplay" required></div><div><label for="uPass">كلمة المرور (4 أحرف على الأقل)</label><input id="uPass" type="password" minlength="4" required></div><div><label for="uSubject">المادة (للمدرسين)</label><input id="uSubject" placeholder="مثال: الرياضيات"></div><div class="full"><button id="createUserBtn" type="submit">إنشاء الحساب</button><div id="uMsg" class="notice" role="status"></div></div></div></form></section><section class="card"><div class="section-head"><h2>الحسابات الحالية</h2><button id="refreshUsers" class="secondary" type="button">تحديث القائمة</button></div><div id="userList" class="empty-state">جارٍ تحميل الحسابات...</div></section>`;
    $('userForm').addEventListener('submit', async e => { e.preventDefault(); const b=$('createUserBtn'); b.disabled=true; notice($('uMsg'),'جارٍ إنشاء الحساب...'); try { await api('/api/users',{method:'POST',body:JSON.stringify({role:$('uRole').value,class_id:$('uClass').value,username:$('uName').value.trim(),display_name:$('uDisplay').value.trim(),password:$('uPass').value,subject:$('uSubject').value.trim()})}); $('userForm').reset(); notice($('uMsg'),'تم إنشاء الحساب بنجاح.','ok'); await loadUsers(); } catch(err) { notice($('uMsg'),err.message,'error'); } finally { b.disabled=false; } });
    $('refreshUsers').addEventListener('click',loadUsers); await loadUsers();
  }
  async function loadUsers() {
    const list=$('userList'); if(!list)return; list.className='empty-state'; list.textContent='جارٍ تحميل الحسابات...';
    try { const d=await api('/api/users'); cachedUsers=Array.isArray(d.users)?d.users:[]; if(!cachedUsers.length){list.textContent='لا توجد حسابات مسجلة حتى الآن.';return;} list.className=''; list.innerHTML=cachedUsers.map(u=>`<div class="list-row"><div><b>${esc(u.display_name)}</b><small>${esc(u.username)} · ${u.role==='teacher'?'مدرس':'طالب'} · فصل ${esc(className(u.class_id))}${u.subject?' · '+esc(u.subject):''} · ${u.enabled?'نشط':'معطل'}</small></div><div class="row-actions"><button class="danger" type="button" data-delete-user="${esc(u.id)}">حذف الحساب</button></div></div>`).join(''); list.querySelectorAll('[data-delete-user]').forEach(b=>b.addEventListener('click',()=>deleteUser(b.dataset.deleteUser))); }
    catch(err){list.textContent=err.message;list.className='empty-state error-text';}
  }
  async function deleteUser(id) { if(!confirm('هل تريد حذف هذا الحساب نهائيًا؟'))return; try{await api('/api/users/'+encodeURIComponent(id),{method:'DELETE'});await loadUsers();}catch(e){alert(e.message);} }
  async function resultsView() { $('view').innerHTML=`<section class="card"><div class="section-head"><h2>متابعة نتائج الطلاب</h2><span class="section-kicker">EXAM RESULTS</span></div><div class="toolbar"><div><label for="rClass">اختر الفصل</label><select id="rClass">${CLASS_OPTIONS}</select></div><button id="showResults" type="button">عرض النتائج</button></div></section><section class="card"><div id="rList" class="empty-state">جارٍ تحميل النتائج...</div></section>`; $('showResults').addEventListener('click',loadResults); await loadResults(); }
  async function loadResults() { const list=$('rList');if(!list)return;list.className='empty-state';list.textContent='جارٍ تحميل النتائج...';try{const d=await api('/api/results?class_id='+encodeURIComponent($('rClass').value));const rows=Array.isArray(d.results)?d.results:[];if(!rows.length){list.textContent='لا توجد نتائج لهذا الفصل حتى الآن.';return;}list.className='';list.innerHTML=rows.map(r=>`<div class="list-row"><div><b>${esc(r.display_name||'طالب')}</b><small>${esc(r.exam_title||'امتحان')} · ${esc(r.created_at||'')}</small></div><strong>${esc(r.score)} / ${esc(r.total)}</strong></div>`).join('');}catch(e){list.textContent=e.message;}}
  async function messagesView() { $('view').innerHTML=`<section class="card"><div class="section-head"><h2>رسائل الطلاب والمدرسين</h2><span class="section-kicker">CLASS MESSAGES</span></div><div class="toolbar"><div><label for="mClass">اختر الفصل</label><select id="mClass">${CLASS_OPTIONS}</select></div><button id="showMessages" type="button">عرض الرسائل</button></div></section><section class="card"><div id="mList" class="empty-state">جارٍ تحميل الرسائل...</div></section>`; $('showMessages').addEventListener('click',loadMessages); await loadMessages(); }
  async function loadMessages() { const list=$('mList');if(!list)return;list.className='empty-state';list.textContent='جارٍ تحميل الرسائل...';try{const cls=$('mClass').value;const [md,ud]=await Promise.all([api('/api/messages?class_id='+encodeURIComponent(cls)),api('/api/users')]);const messages=Array.isArray(md.messages)?md.messages:[];cachedUsers=Array.isArray(ud.users)?ud.users:[];if(!messages.length){list.textContent='لا توجد رسائل في هذا الفصل.';return;}const byId=new Map(cachedUsers.map(u=>[String(u.id),u]));list.className='';list.innerHTML=messages.map(m=>{const admin=m.sender_id==='admin';const user=byId.get(String(m.sender_id));const sender=admin?'إدارة WBF':(user?.display_name||user?.username||'مستخدم');const recipient=byId.get(String(m.recipient_id));const directed=m.recipient_id?`<span class="badge">إلى: ${esc(recipient?.display_name||'حساب')}</span>`:'';return `<article class="message-card"><div class="section-head"><b>${esc(sender)}</b><span class="message-meta">فصل ${esc(className(m.class_id))} ${directed}</span></div><p class="message-body">${esc(m.body)}</p><div class="message-meta">${esc(m.created_at||'')}</div>${admin?'<div class="inline-note">رد صادر من الإدارة</div>':`<div class="reply-box"><label for="reply-${esc(m.id)}">الرد على ${esc(sender)}</label><textarea id="reply-${esc(m.id)}" rows="2" placeholder="اكتب ردك هنا"></textarea><button type="button" data-reply="${esc(m.id)}" data-recipient="${esc(m.sender_id)}" data-class="${esc(m.class_id)}">إرسال الرد</button></div>`}</article>`;}).join('');list.querySelectorAll('[data-reply]').forEach(b=>b.addEventListener('click',()=>replyMessage(b)));}catch(e){list.textContent=e.message;}}
  async function replyMessage(button) { const body=$('reply-'+button.dataset.reply)?.value.trim();if(!body){alert('اكتب الرد أولًا.');return;}button.disabled=true;try{await api('/api/messages',{method:'POST',body:JSON.stringify({class_id:button.dataset.class,recipient_id:button.dataset.recipient,body})});alert('تم إرسال الرد بنجاح.');await loadMessages();}catch(e){alert(e.message);}finally{button.disabled=false;} }
  async function announcementsView() {
    $('view').innerHTML = `<section class="card">
      <div class="section-head"><h2>نشر إعلان جديد</h2><span class="section-kicker">NEW ANNOUNCEMENT</span></div>
      <form id="announcementForm">
        <div class="form-grid">
          <div><label for="aClass">الفصل المستهدف</label><select id="aClass"><option value="all">كل الفصول</option>${CLASS_OPTIONS}</select></div>
          <div><label for="aTitle">عنوان الإعلان</label><input id="aTitle" maxlength="160" required></div>
          <div class="full"><label for="aBody">نص الإعلان</label><textarea id="aBody" rows="4" maxlength="5000" required></textarea></div>
          <div class="full"><button id="publishAnnouncement" type="submit">نشر الإعلان</button><div id="aMsg" class="notice" role="status"></div></div>
        </div>
      </form>
    </section>
    <section class="card"><div class="section-head"><h2>الإعلانات المنشورة</h2><button id="refreshAnnouncements" class="secondary" type="button">تحديث القائمة</button></div>
      <div class="toolbar"><div><label for="aFilter">عرض الإعلانات</label><select id="aFilter"><option value="all">كل الفصول</option>${CLASS_OPTIONS}</select></div></div>
      <div id="announcementList" class="empty-state">جارٍ تحميل الإعلانات...</div>
    </section>`;
    $('announcementForm').addEventListener('submit', async e => {
      e.preventDefault();
      const button = $('publishAnnouncement');
      button.disabled = true;
      notice($('aMsg'), 'جارٍ نشر الإعلان...');
      try {
        await api('/api/announcements', { method: 'POST', body: JSON.stringify({
          class_id: $('aClass').value,
          title: $('aTitle').value.trim(),
          body: $('aBody').value.trim()
        }) });
        $('announcementForm').reset();
        notice($('aMsg'), 'تم نشر الإعلان بنجاح.', 'ok');
        $('aFilter').value = $('aClass').value;
        await loadAnnouncements();
      } catch (err) {
        notice($('aMsg'), err.message, 'error');
      } finally {
        button.disabled = false;
      }
    });
    $('refreshAnnouncements').addEventListener('click', loadAnnouncements);
    $('aFilter').addEventListener('change', loadAnnouncements);
    await loadAnnouncements();
  }
  async function loadAnnouncements() {
    const list = $('announcementList');
    if (!list) return;
    list.className = 'empty-state';
    list.textContent = 'جارٍ تحميل الإعلانات...';
    try {
      const cls = $('aFilter').value;
      const d = await api('/api/announcements?class_id=' + encodeURIComponent(cls));
      const rows = Array.isArray(d.announcements) ? d.announcements : [];
      if (!rows.length) {
        list.textContent = 'لا توجد إعلانات منشورة لهذا الاختيار.';
        return;
      }
      list.className = '';
      list.innerHTML = rows.map(item => `<article class="message-card">
        <div class="section-head"><b>${esc(item.title)}</b><span class="badge">${item.class_id === 'all' ? 'كل الفصول' : 'فصل ' + esc(className(item.class_id))}</span></div>
        <p class="message-body">${esc(item.body).replace(/\\n/g, '<br>')}</p>
        <div class="message-meta">${esc(item.created_at || '')}</div>
      </article>`).join('');
    } catch (err) {
      list.textContent = err.message;
      list.className = 'empty-state error-text';
    }
  }
  function disabledView(name) { const labels={upload:'رفع الملفات',library:'مكتبة الملفات',announcements:'الإعلانات'}; $('view').innerHTML=`<section class="card"><div class="section-head"><h2>${labels[name]}</h2><span class="badge red">متوقف مؤقتًا</span></div><div class="disabled-panel"><strong>هذا القسم غير متاح حاليًا</strong><p class="muted">تم إبقاء القسم معطّلًا حسب خطة تشغيل WBF الحالية. لم نحذف بياناته أو مساراته من الخادم.</p></div></section>`; }
  $('loginForm').addEventListener('submit',async e=>{e.preventDefault();const button=$('loginBtn');button.disabled=true;notice($('loginMsg'),'جارٍ التحقق من كلمة المرور...');try{const d=await api('/api/login',{method:'POST',body:JSON.stringify({role:'admin',password:$('adminPass').value})});if(!d.token||d.role!=='admin')throw new Error('استجابة تسجيل الدخول غير مكتملة');setSession(d);currentView='summary';showPanel();}catch(err){notice($('loginMsg'),err.message,'error');}finally{button.disabled=false;}});
  $('logout').addEventListener('click',()=>{clearSession();showLogin();$('adminPass').value='';});
  $('mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)render(b.dataset.view);});
  if(localStorage.getItem('wbf_role')==='admin'&&getToken())showPanel();else showLogin();
})();
