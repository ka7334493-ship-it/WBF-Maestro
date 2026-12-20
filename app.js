(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = (path, options = {}) => window.WBF.api(path, options);
  const setSession = data => window.WBF.setSession(data);
  const clearSession = () => window.WBF.clearSession();
  const getToken = () => window.WBF.getToken();
  const TITLES = { summary:'الرئيسية', activity:'نشاط المنظومة', createUser:'إضافة حسابات', accounts:'الحسابات المسجلة', ai:'WBF AI', aiLibrary:'المكتبة المركزية للذكاء الاصطناعي', results:'نتائج الطلاب', exams:'إدارة الامتحانات', upload:'رفع ملفات PDF', videoUpload:'رفع الفيديوهات', library:'مكتبة الملفات', announcements:'الإعلانات' };
  const SUBTITLES = { summary:'نظرة عامة على منظومة WBF', activity:'متابعة النشاط والإحصائيات العامة للمنظومة', createUser:'إنشاء حسابات الطلاب والمدرسين', accounts:'عرض الحسابات المسجلة وإدارتها', ai:'مساعد ذكي لتنظيم العمل والأفكار داخل المنظومة', aiLibrary:'إدارة ملفات المعرفة وتوزيعها على المساعدين الثلاثة', results:'متابعة درجات ونتائج الطلاب', exams:'إدارة الامتحانات وحذفها من جميع الحسابات', upload:'رفع ملفات PDF', videoUpload:'إضافة فيديوهات YouTube', library:'مكتبة الملفات', announcements:'إعلانات المنظومة' };
  const CLASS_OPTIONS = '<option value="11">1/1</option><option value="12">1/2</option><option value="13">1/3</option>';
  let currentView = 'summary';
  let cachedUsers = [];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const className = id => ({'11':'1/1','12':'1/2','13':'1/3'}[String(id)] || String(id ?? 'غير محدد'));
  function notice(el, text, type='') { if (!el) return; el.textContent = text || ''; el.className = 'notice' + (type ? ' ' + type : ''); }
  function showLogin() { $('panel').classList.add('hidden'); $('login').classList.remove('hidden'); }
  function showPanel() { $('login').classList.add('hidden'); $('panel').classList.remove('hidden'); render(currentView); refreshAdminNotifications(); clearInterval(window.adminNotificationTimer); window.adminNotificationTimer=setInterval(refreshAdminNotifications,45000); }
  function setNav(name) { document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === name)); }
  function render(name) {
    currentView = TITLES[name] ? name : 'summary';
    $('pageTitle').textContent = TITLES[currentView]; $('pageSubtitle').textContent = SUBTITLES[currentView]; setNav(currentView);
    if (currentView === 'summary') return summary();
    if (currentView === 'activity') return activityView();
    if (currentView === 'createUser') return createUserView();
    if (currentView === 'accounts') return accountsView();
    if (currentView === 'ai') return aiView();
    if (currentView === 'aiLibrary') return aiKnowledgeLibraryView();
    if (currentView === 'results') return resultsView();
    if (currentView === 'exams') return examsView();
    if (currentView === 'upload') return uploadView();
    if (currentView === 'videoUpload') return videoUploadView();
    if (currentView === 'library') return libraryView();
    if (currentView === 'announcements') return announcementsView();
    return disabledView(currentView);
  }
  async function summary() {
    $('view').innerHTML = '<section class="dashboard-hero"><div class="hero-orbit hero-orbit-one"></div><div class="hero-orbit hero-orbit-two"></div><div class="hero-copy"><span class="hero-kicker"><i></i> WBF CONTROL CENTER</span><h2 id="heroGreeting">أهلًا بك في مايسترو</h2><p>كل أدوات إدارة منظومة WBF في مكان واحد.</p><div class="hero-meta"><span id="heroDate">—</span><b id="heroClock">--:--</b></div></div><div class="hero-mark-large"><span>W</span><i></i></div></section><section class="quick-actions-section"><div class="section-head"><h2>اختصارات سريعة</h2><span class="section-kicker">QUICK ACTIONS</span></div><div class="quick-actions"><button type="button" class="quick-action" data-quick-view="createUser"><span class="quick-icon">＋</span><span><b>إضافة حساب</b><small>طالب أو مدرس</small></span><span class="quick-arrow">←</span></button><button type="button" class="quick-action" data-quick-view="ai"><span class="quick-icon">✦</span><span><b>WBF AI</b><small>مساعدك الذكي</small></span><span class="quick-arrow">←</span></button><button type="button" class="quick-action" data-quick-view="exams"><span class="quick-icon">▣</span><span><b>الامتحانات</b><small>إدارة الامتحانات</small></span><span class="quick-arrow">←</span></button><button type="button" class="quick-action" data-quick-view="announcements"><span class="quick-icon">◉</span><span><b>نشر إعلان</b><small>لكل المنظومة</small></span><span class="quick-arrow">←</span></button></div></section><section class="card overview-card"><div class="section-head"><div><span class="section-kicker">LIVE OVERVIEW</span><h2>مؤشرات الأداء</h2></div><span class="live-chip"><i></i> متابعة مباشرة</span></div><div class="stats-grid"><div class="stat-card"><small>الطلاب المستخدمون</small><strong id="statStudents">—</strong></div><div class="stat-card"><small>نتائج 90% فأكثر</small><strong id="statAbove90">—</strong></div><div class="stat-card"><small>درجات نهائية</small><strong id="statFullMarks">—</strong></div><div class="stat-card"><small>متوسط درجات الامتحانات</small><strong id="statAverage">—</strong></div><div class="stat-card"><small>المستوى الدراسي العام</small><strong id="statLevel">—</strong></div><div class="stat-card"><small>عدد محاولات الامتحان</small><strong id="statAttempts">—</strong></div></div></section><section class="card"><div class="section-head"><div><span class="section-kicker">ANNOUNCEMENTS</span><h2>الإعلانات المصوّرة</h2></div></div><div id="adminImageAds" class="admin-image-ads">جارٍ تحميل الإعلانات المصوّرة...</div></section>';
    document.querySelectorAll('[data-quick-view]').forEach(button=>button.addEventListener('click',()=>render(button.dataset.quickView)));
    const updateHeroClock=()=>{
      const now=new Date(),greeting=now.getHours()<12?'صباح الخير':now.getHours()<18?'نهارك سعيد':'مساء الخير';
      const greet=$('heroGreeting'),date=$('heroDate'),clock=$('heroClock');
      if(greet)greet.textContent=(now.getHours()<12?'صباح الخير يا قائد':'مساء الخير يا قائد');
      if(date)date.textContent=now.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
      if(clock)clock.textContent=now.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
    };
    updateHeroClock();
    clearInterval(window.adminHeroClockTimer);
    window.adminHeroClockTimer=setInterval(updateHeroClock,30000);
    try {
      const [d,u] = await Promise.all([api('/api/admin/stats'),api('/api/users')]);
      cachedUsers = Array.isArray(u.users) ? u.users : [];
      const put = (id,value) => { const el=$(id); if(el) el.textContent=value; };
      put('statStudents',d.students ?? 0);
      put('statAbove90',d.above90 ?? 0);
      put('statFullMarks',d.fullMarks ?? 0);
      put('statAverage',d.attempts ? (d.averagePercent+'%') : 'لا توجد نتائج');
      put('statLevel',d.academicLevel || 'لا توجد بيانات');
      put('statAttempts',d.attempts ?? 0);
    } catch(err) {
      const view=$('view'); if(view)view.insertAdjacentHTML('beforeend','<p class="notice error">تعذر تحميل الإحصائيات: '+esc(err.message)+'</p>');
    }
    await loadAdminImageAds();
  }
  async function activityView() {
    $('view').innerHTML = '<section class="dashboard-hero activity-hero"><div class="hero-copy"><span class="hero-kicker"><i></i> WBF ANALYTICS</span><h2>نشاط المنظومة</h2><p>تابع مؤشرات التفاعل والاهتمامات داخل فصول WBF.</p></div><div class="hero-mark-large"><span>↗</span><i></i></div></section><section class="card activity-card"><div class="section-head"><div><span class="section-kicker">ENGAGEMENT</span><h2>مؤشرات النشاط</h2></div><span class="live-chip"><i></i> بيانات المنظومة</span></div><div class="class-grid activity-grid"><div class="class-tile"><span>أكثر شخص نشاطًا</span><b id="statActiveName">جارٍ التحميل...</b><small id="statActiveCount" class="muted">—</small></div><div class="class-tile"><span>المادة الأكثر تفضيلًا</span><b id="statPreferred">جارٍ التحميل...</b><small id="statPreferredCount" class="muted">—</small></div><div class="class-tile"><span>الفصول المرتبطة</span><b>3</b><small>1/1 · 1/2 · 1/3</small></div></div></section>';
    try {
      const d=await api('/api/admin/stats');
      const put=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
      put('statActiveName',d.mostActive?.name || 'لا يوجد نشاط بعد');
      put('statActiveCount',d.mostActive ? ('@'+d.mostActive.username+' · '+d.mostActive.activity+' نشاط') : 'لا توجد بيانات نشاط');
      put('statPreferred',d.preferredSubject || 'لا توجد بيانات');
      put('statPreferredCount',d.preferredSubjectCount ? (d.preferredSubjectCount+' طالب') : 'لم يحدد الطلاب مادة مفضلة بعد');
    } catch(err) {
      $('view').insertAdjacentHTML('beforeend','<p class="notice error">تعذر تحميل نشاط المنظومة: '+esc(err.message)+'</p>');
    }
  }
  async function createUserView() {
    $('view').innerHTML = '<section class="card"><div class="section-head"><h2>إضافة حساب جديد</h2><span class="section-kicker">CREATE ACCOUNT</span></div><div class="row-actions account-tabs"><button type="button" class="account-tab active" data-account-role="student">إضافة طالب</button><button type="button" class="account-tab secondary" data-account-role="teacher">إضافة مدرس</button></div><div id="accountFormArea"></div></section>';
    document.querySelectorAll('[data-account-role]').forEach(btn=>btn.addEventListener('click',()=>renderAccountForm(btn.dataset.accountRole)));
    renderAccountForm('student');
  }
  async function accountsView() {
    $('view').innerHTML = '<section class="card"><div class="section-head"><h2>الحسابات المسجلة</h2><button id="refreshUsers" class="secondary" type="button">تحديث القائمة</button></div><div id="userList" class="empty-state">جارٍ تحميل الحسابات...</div></section>';
    $('refreshUsers').addEventListener('click',loadUsers);
    await loadUsers();
  }
  function renderAccountForm(role) {
    document.querySelectorAll('[data-account-role]').forEach(btn=>{const active=btn.dataset.accountRole===role;btn.classList.toggle('active',active);btn.classList.toggle('secondary',!active);});
    const classField = role==='student' ? '<div><label for="uClass">الفصل الأساسي</label><select id="uClass">' + CLASS_OPTIONS + '</select></div>' : '<div class="full"><label>الفصول التي يدرس بها</label><div class="row-actions"><label><input type="checkbox" class="teacher-class" value="11" checked> 1/1</label><label><input type="checkbox" class="teacher-class" value="12"> 1/2</label><label><input type="checkbox" class="teacher-class" value="13"> 1/3</label></div><small class="muted">اختر فصلًا واحدًا أو أكثر؛ لن يظهر للمدرس حقل فصل أساسي.</small></div>';
    $('accountFormArea').innerHTML = '<form id="userForm"><div class="form-grid">' + classField + '<div><label for="uName">اسم المستخدم</label><input id="uName" autocomplete="off" required></div><div><label for="uDisplay">اسم الطالب/المدرس</label><input id="uDisplay" required></div><div><label for="uPass">كلمة المرور (4 أحرف على الأقل)</label><input id="uPass" type="password" minlength="4" required></div>' + (role==='teacher'?'<div class="full"><label for="uSubject">المادة التي يدرسها</label><input id="uSubject" maxlength="100" placeholder="مثال: الرياضيات" required></div>':'') + '<div class="full"><button id="createUserBtn" type="submit">إنشاء حساب ' + (role==='teacher'?'المدرس':'الطالب') + '</button><div id="uMsg" class="notice" role="status"></div></div></div></form>';
    $('userForm').addEventListener('submit',async e=>{e.preventDefault();const btn=$('createUserBtn');btn.disabled=true;notice($('uMsg'),'جارٍ إنشاء الحساب...');try{const selectedClasses=role==='teacher'?[...document.querySelectorAll('.teacher-class:checked')].map(x=>x.value):[];if(role==='teacher'&&!selectedClasses.length)throw new Error('اختر فصلًا واحدًا على الأقل للمدرس.');const assignedClass=role==='teacher'?selectedClasses[0]:$('uClass').value;await api('/api/users',{method:'POST',body:JSON.stringify({role,class_id:assignedClass,class_ids:role==='teacher'?selectedClasses:undefined,username:$('uName').value.trim(),display_name:$('uDisplay').value.trim(),password:$('uPass').value,subject:role==='teacher'?$('uSubject').value.trim():''})});$('userForm').reset();notice($('uMsg'),'تم إنشاء الحساب بنجاح.','ok');await loadUsers();}catch(err){notice($('uMsg'),err.message,'error');}finally{btn.disabled=false;}});
  }
  async function loadUsers() {
    const list=$('userList'); if(!list)return; list.className='empty-state'; list.textContent='جارٍ تحميل الحسابات...';
    try { const d=await api('/api/users'); cachedUsers=Array.isArray(d.users)?d.users:[]; if(!cachedUsers.length){list.textContent='لا توجد حسابات مسجلة حتى الآن.';return;} list.className=''; list.innerHTML=cachedUsers.map(u=>{const classes=u.role==='teacher'?(u.teacher_classes||u.class_id).split(',').map(className).join('، '):className(u.class_id);const profile=u.role==='student'?['phone','age','birthday','preferred_subject','future_track','bio'].filter(k=>u[k]).map(k=>({phone:'الهاتف',age:'العمر',birthday:'الميلاد',preferred_subject:'المادة المفضلة',future_track:'المسار',bio:'نبذة'}[k]+': '+u[k])).join(' · '):'';return `<div class="list-row"><div><b>${esc(u.display_name)}</b><small>${esc(u.username)} · ${u.role==='teacher'?'مدرس':'طالب'} · ${u.role==='teacher'?'الفصول: ':'فصل '}${esc(classes)}${u.subject?' · '+esc(u.subject):''} · ${u.enabled?'نشط':'معطل'}</small>${profile?`<small class="muted">${esc(profile)}</small>`:''}</div><div class="row-actions">${u.role==='student'?'<button class="secondary" type="button" data-revoke-sessions="'+esc(u.id)+'">إنهاء جلسات الدخول</button>':''}<button class="danger" type="button" data-delete-user="${esc(u.id)}">حذف الحساب</button></div></div>`;}).join(''); list.querySelectorAll('[data-delete-user]').forEach(b=>b.addEventListener('click',()=>deleteUser(b.dataset.deleteUser))); list.querySelectorAll('[data-revoke-sessions]').forEach(b=>b.addEventListener('click',()=>revokeUserSessions(b.dataset.revokeSessions))); }
    catch(err){list.textContent=err.message;list.className='empty-state error-text';}
  }
  async function revokeUserSessions(id) {
    const user=cachedUsers.find(u=>u.id===id);
    if(!user||user.role!=='student')return;
    if(!confirm('إنهاء جلسات دخول '+user.display_name+' على جميع الأجهزة؟ سيحتاج الطالب إلى تسجيل الدخول مرة أخرى.'))return;
    try{await api('/api/users/'+encodeURIComponent(id)+'/sessions',{method:'DELETE'});alert('تم إنهاء جلسات دخول الطالب.');}
    catch(e){alert(e.message||'تعذر إنهاء الجلسات.');}
  }
  async function deleteUser(id) { if(!confirm('هل تريد حذف هذا الحساب نهائيًا؟'))return; try{await api('/api/users/'+encodeURIComponent(id),{method:'DELETE'});await loadUsers();}catch(e){alert(e.message);} }
  async function resultsView() { $('view').innerHTML=`<section class="card"><div class="section-head"><h2>متابعة نتائج الطلاب</h2><span class="section-kicker">EXAM RESULTS</span></div><div class="toolbar"><div><label for="rClass">اختر الفصل</label><select id="rClass">${CLASS_OPTIONS}</select></div><button id="showResults" type="button">عرض النتائج</button></div></section><section class="card"><div id="rList" class="empty-state">جارٍ تحميل النتائج...</div></section>`; $('showResults').addEventListener('click',loadResults); await loadResults(); }
  async function examsView() {
    $('view').innerHTML=`<section class="card"><div class="section-head"><h2>إدارة امتحانات المنظومة</h2><span class="section-kicker">GLOBAL EXAM CONTROL</span></div><p class="muted">هذا الإجراء يحذف جميع الامتحانات من الفصول الثلاثة، ويزيل معها محاولات الطلاب ونتائجها من حسابات الطلبة والمدرسين والإدارة.</p><div class="toolbar"><button id="clearAllExams" type="button" class="danger">حذف كل الامتحانات من الجميع</button></div><p id="clearExamsMsg" class="notice" role="status" aria-live="polite"></p></section>`;
    $('clearAllExams').addEventListener('click',clearAllExams);
  }
  async function clearAllExams() {
    if(!confirm('تأكيد حذف جميع الامتحانات من الفصول الثلاثة؟ سيتم حذف النتائج ومحاولات الطلاب المرتبطة بها نهائيًا، ولا يمكن التراجع.')) return;
    const button=$('clearAllExams'),status=$('clearExamsMsg');
    if(button) button.disabled=true;
    try {
      const data=await api('/api/exams/clear',{method:'DELETE'});
      notice(status,'تم حذف '+(data.deleted_exams??0)+' امتحان و'+(data.deleted_results??0)+' نتيجة ومحاولة مرتبطة به.','ok');
    } catch(error) {
      notice(status,error.message||'تعذر حذف الامتحانات.','error');
    } finally {
      if(button) button.disabled=false;
    }
  }
  async function loadResults() { const list=$('rList');if(!list)return;list.className='empty-state';list.textContent='جارٍ تحميل النتائج...';try{const d=await api('/api/results?class_id='+encodeURIComponent($('rClass').value));const rows=Array.isArray(d.results)?d.results:[];if(!rows.length){list.textContent='لا توجد نتائج لهذا الفصل حتى الآن.';return;}list.className='';list.innerHTML=rows.map(r=>`<div class="list-row"><div><b>${esc(r.display_name||'طالب')}</b><small>${esc(r.exam_title||'امتحان')} · ${esc(r.created_at||'')}</small></div><strong>${esc(r.score)} / ${esc(r.total)}</strong></div>`).join('');}catch(e){list.textContent=e.message;}}
  const API = String(window.WBF_API || '').replace(/\/$/, '');
  let maestroAiMessages = [];let maestroAiErrorMessage="";let maestroAiBusy=false;let maestroAiAbortController=null;
  async function streamWbfAI(messages,onText,signal){
    const response=await fetch(API+'/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+getToken()},body:JSON.stringify({messages,stream:true}),signal});
    if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.error||'تعذر تشغيل WBF AI ('+response.status+').');}
    if(!response.body||typeof response.body.getReader!=='function')throw Error('المتصفح لا يدعم عرض الرد المباشر.');
    const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',answer='';
    const readLine=line=>{if(!line.startsWith('data:'))return;const raw=line.slice(5).trim();if(!raw||raw==='[DONE]')return;let data;try{data=JSON.parse(raw)}catch(e){return}const part=typeof data.response==='string'?data.response:typeof data.text==='string'?data.text:'';if(part){answer+=part;onText(answer)}};
    while(true){const item=await reader.read();buffer+=decoder.decode(item.value||new Uint8Array(),{stream:!item.done});const lines=buffer.split(/\r?\n/);buffer=lines.pop()||'';lines.forEach(readLine);if(item.done){if(buffer)readLine(buffer);break;}}
    return answer;
  }
  function aiView() {
    $('view').innerHTML = '<section class="card wbf-ai-card"><header class="wbf-ai-welcome"><div class="wbf-ai-orb">AI</div><div><b>WBF AI</b><p>مساعد لطيف يساعدك في أفكار المنظومة وتنظيم العمل.</p></div><button type="button" id="maestroAiClear" class="wbf-ai-clear">محادثة جديدة</button></header><div id="maestroAiMessages" class="wbf-ai-messages"></div><div id="maestroAiError" class="wbf-ai-error"></div><form id="maestroAiForm" class="wbf-ai-compose"><textarea id="maestroAiInput" rows="1" maxlength="5000" placeholder="اكتب سؤالك أو طلبك..." required></textarea><button id="maestroAiStop" class="wbf-ai-stop" type="button" hidden>إيقاف</button><button id="maestroAiSend" type="submit">إرسال</button></form><div class="wbf-ai-footnote">لا ترسل كلمات مرور أو بيانات شخصية. راجع المعلومات المهمة قبل اعتمادها.</div></section>';
    $('maestroAiError').textContent=maestroAiErrorMessage;$('maestroAiSend').disabled=maestroAiBusy;$('maestroAiStop').hidden=!maestroAiBusy;
    const list=$('maestroAiMessages');
    if(!maestroAiMessages.length){const welcome=document.createElement('div');welcome.className='wbf-ai-bubble assistant';welcome.textContent='أهلاً يا قائد! أنا WBF AI. أقدر أساعدك في التخطيط، ترتيب الأفكار، وصياغة المحتوى التعليمي.';list.appendChild(welcome);
      const prompts=document.createElement('div');prompts.className='wbf-ai-prompts';['اقترح تطويرًا للمنظومة','اكتب إعلانًا تعليميًا','ساعدني في تنظيم مهمة'].forEach(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{$('maestroAiInput').value=label;$('maestroAiInput').focus()};prompts.appendChild(b)});list.appendChild(prompts);}
    maestroAiMessages.forEach((m,i)=>{const el=document.createElement('div');el.className='wbf-ai-bubble '+m.role;el.dataset.aiIndex=String(i);if(maestroAiBusy&&i===maestroAiMessages.length-1&&m.role==='assistant')el.classList.add('is-streaming');el.textContent=m.content;list.appendChild(el)});list.scrollTop=list.scrollHeight;
    $('maestroAiClear').onclick=()=>{if(maestroAiAbortController)maestroAiAbortController.abort();maestroAiAbortController=null;maestroAiBusy=false;maestroAiMessages=[];aiView()};
    $('maestroAiStop').onclick=()=>maestroAiAbortController?.abort();
    $('maestroAiForm').addEventListener('submit',sendMaestroAiMessage);
  }
  async function sendMaestroAiMessage(e){
    e.preventDefault();const input=$('maestroAiInput'),content=input.value.trim();if(!content||maestroAiBusy)return;
    maestroAiMessages.push({role:'user',content},{role:'assistant',content:''});const answerIndex=maestroAiMessages.length-1;input.value='';maestroAiErrorMessage='';maestroAiBusy=true;aiView();
    const bubble=$('maestroAiMessages')?.querySelector('[data-ai-index="'+answerIndex+'"]');maestroAiAbortController=new AbortController();
    try{const answer=await streamWbfAI(maestroAiMessages.slice(-12),text=>{maestroAiMessages[answerIndex].content=text;if(bubble){bubble.textContent=text;$('maestroAiMessages').scrollTop=$('maestroAiMessages').scrollHeight}},maestroAiAbortController.signal);if(!answer.trim())throw Error('المساعد لم يُرجع إجابة واضحة.');maestroAiMessages[answerIndex].content=answer;}
    catch(err){if(err.name==='AbortError'){if(!maestroAiMessages[answerIndex].content)maestroAiMessages[answerIndex].content='تم إيقاف الرد.';}else{maestroAiMessages.pop();maestroAiErrorMessage=err.message||'تعذر الاتصال بالمساعد.';}}
    finally{maestroAiBusy=false;maestroAiAbortController=null;aiView();}
  }



  let aiKnowledgeDocuments=[];
  let aiKnowledgeEditingId="";
  let aiKnowledgeActiveTab="overview";
  const aiKnowledgeRoleLabels={student:"مساعد الطلبة",teacher:"مساعد المعلمين",admin:"مساعد المايسترو"};
  async function aiKnowledgeLibraryView(){
    $('view').innerHTML='<section class="ai-hub-head"><div><span class="section-kicker">WBF AI KNOWLEDGE HUB</span><h2>المكتبة المركزية للذكاء الاصطناعي</h2><p>مركز واحد لإدارة المعرفة وتوزيعها على المساعدين الثلاثة.</p></div><div class="ai-hub-head-mark">WBF<br><b>AI</b></div></section>'+
    '<nav class="ai-hub-tabs" aria-label="أقسام المكتبة"><button type="button" data-ai-tab="overview" class="active">نظرة عامة</button><button type="button" data-ai-tab="files">ملفات المعرفة</button><button type="button" data-ai-tab="editor">إضافة معرفة</button></nav>'+
    '<div id="aiKnowledgePanel" class="ai-hub-panel"><div class="ai-hub-loading">جارٍ تحميل بيانات المكتبة...</div></div>';
    $('aiKnowledgePanel').addEventListener('click',handleAiKnowledgePanelAction);
    $('aiKnowledgePanel').addEventListener('submit',saveAiKnowledgeDocument);
    $('aiKnowledgePanel').addEventListener('change',handleAiKnowledgePanelChange);
    $('view').querySelector('.ai-hub-tabs').addEventListener('click',event=>{const tab=event.target.closest('[data-ai-tab]');if(tab)switchAiKnowledgeTab(tab.dataset.aiTab);});
    await loadAiKnowledgeDocuments();
  }
  async function loadAiKnowledgeDocuments(){
    const panel=$('aiKnowledgePanel');if(!panel)return;
    try{const data=await api('/api/ai/knowledge');aiKnowledgeDocuments=Array.isArray(data.documents)?data.documents:[];renderAiKnowledgeTab();}
    catch(error){panel.innerHTML='<div class="ai-hub-empty"><b>تعذر تحميل المكتبة</b><p>'+esc(error.message||'راجع اتصال الخادم ثم حاول مرة أخرى.')+'</p><button type="button" data-ai-refresh>إعادة المحاولة</button></div>';}
  }
  function switchAiKnowledgeTab(tab){
    if(!['overview','files','editor'].includes(tab))return;
    aiKnowledgeActiveTab=tab;
    document.querySelectorAll('.ai-hub-tabs [data-ai-tab]').forEach(button=>button.classList.toggle('active',button.dataset.aiTab===tab));
    renderAiKnowledgeTab();
  }
  function renderAiKnowledgeTab(){
    const panel=$('aiKnowledgePanel');if(!panel)return;
    if(aiKnowledgeActiveTab==='overview')renderAiKnowledgeOverview(panel);
    else if(aiKnowledgeActiveTab==='files')renderAiKnowledgeFiles(panel);
    else renderAiKnowledgeEditor(panel);
  }
  function renderAiKnowledgeOverview(panel){
    const roles=['student','teacher','admin'];
    const cards=roles.map(role=>{
      const docs=aiKnowledgeDocuments.filter(doc=>String(doc.targets||'').split(',').includes(role));
      return '<article class="ai-hub-assistant"><div class="ai-hub-assistant-icon">'+(role==='student'?'ط':role==='teacher'?'م':'ق')+'</div><div><h3>'+aiKnowledgeRoleLabels[role]+'</h3><p>'+docs.length+' ملف معرفة مخصص</p></div><button type="button" class="ai-hub-text-button" data-ai-filter-role="'+role+'">عرض الملفات</button></article>';
    }).join('');
    panel.innerHTML='<div class="ai-hub-overview-top"><div><span class="section-kicker">LIBRARY OVERVIEW</span><h3>إدارة المعرفة من مكان واحد</h3><p>اختار المساعد اللي عايز تدير محتواه، أو انتقل مباشرة لملفات المكتبة.</p></div><button type="button" data-ai-tab="editor" class="ai-hub-primary">+ إضافة ملف معرفة</button></div>'+
    '<div class="ai-hub-stats"><article><span>إجمالي الملفات</span><b>'+aiKnowledgeDocuments.length+'</b></article><article><span>إجمالي المقاطع المفهرسة</span><b>'+aiKnowledgeDocuments.reduce((sum,d)=>sum+Number(d.chunk_count||0),0).toLocaleString('ar-EG')+'</b></article><article><span>المساعدون</span><b>3</b></article></div>'+
    '<div class="ai-hub-section-title"><div><h3>المساعدون</h3><p>كل مساعد له مجموعة معرفة مستقلة.</p></div></div><div class="ai-hub-assistant-grid">'+cards+'</div>'+
    '<div class="ai-hub-tip"><b>طريقة العمل</b><span>أضف ملف TXT، ثم حدد المساعد الذي سيستخدم محتواه. الطالب لن يرى ملفات المعلمين أو المايسترو.</span></div>';
  }
  function renderAiKnowledgeFiles(panel,filterRole=""){
    const rows=aiKnowledgeDocuments.filter(doc=>!filterRole||String(doc.targets||'').split(',').includes(filterRole));
    panel.innerHTML='<div class="ai-hub-page-head"><div><span class="section-kicker">KNOWLEDGE FILES</span><h3>ملفات المعرفة</h3><p>كل الملفات الموجودة وتوزيعها على المساعدين.</p></div><button type="button" data-ai-tab="editor" class="ai-hub-primary">+ إضافة ملف</button></div>'+
    '<div class="ai-hub-filter"><label for="aiKnowledgeRoleFilter">عرض ملفات</label><select id="aiKnowledgeRoleFilter"><option value="">كل المساعدين</option><option value="student" '+(filterRole==='student'?'selected':'')+'>مساعد الطلبة</option><option value="teacher" '+(filterRole==='teacher'?'selected':'')+'>مساعد المعلمين</option><option value="admin" '+(filterRole==='admin'?'selected':'')+'>مساعد المايسترو</option></select><button type="button" data-ai-refresh class="ai-hub-secondary">تحديث</button></div>'+
    (rows.length?'<div class="ai-hub-table-wrap"><table class="ai-hub-table"><thead><tr><th>اسم الملف</th><th>المساعد المخصص</th><th>المقاطع</th><th>الإجراءات</th></tr></thead><tbody>'+rows.map(doc=>'<tr><td><b>'+esc(doc.title)+'</b><small>'+esc(doc.description||'بدون وصف')+'</small></td><td>'+String(doc.targets||'').split(',').filter(Boolean).map(role=>'<span class="ai-hub-tag">'+aiKnowledgeRoleLabels[role]+'</span>').join(' ')+'</td><td>'+Number(doc.chunk_count||0).toLocaleString('ar-EG')+'</td><td><div class="ai-hub-actions"><button type="button" data-ai-edit="'+esc(doc.id)+'">تعديل</button><button type="button" class="delete" data-ai-delete="'+esc(doc.id)+'">حذف</button></div></td></tr>').join('')+'</tbody></table></div>':'<div class="ai-hub-empty"><b>لا توجد ملفات هنا حتى الآن</b><p>ابدأ بإضافة أول ملف معرفة للمساعد المحدد.</p><button type="button" data-ai-tab="editor">إضافة ملف معرفة</button></div>');
  }
  function renderAiKnowledgeEditor(panel){
    panel.innerHTML='<div class="ai-hub-page-head"><div><span class="section-kicker">'+(aiKnowledgeEditingId?'EDIT KNOWLEDGE':'ADD KNOWLEDGE')+'</span><h3>'+(aiKnowledgeEditingId?'تعديل ملف معرفة':'إضافة ملف معرفة جديد')+'</h3><p>حمّل ملف TXT أو الصق النص، ثم اختر المساعدين المسموح لهم باستخدامه.</p></div></div>'+
    '<form id="aiKnowledgeForm" class="ai-hub-editor"><div class="ai-hub-editor-fields"><label>اسم الملف<input id="aiKnowledgeTitle" maxlength="140" placeholder="مثال: منهج الرياضيات - الصف الأول الثانوي" required></label><label>وصف الملف <small>(اختياري)</small><input id="aiKnowledgeDescription" maxlength="500" placeholder="المادة والصف ومحتوى الملف"></label></div>'+
    '<div class="ai-hub-upload"><div class="ai-hub-upload-symbol">TXT</div><div><b>استيراد ملف نصي</b><p>اختر ملف TXT من جهازك، وسيتم وضع محتواه في المحرر.</p></div><label class="ai-hub-file-button">اختيار ملف<input id="aiKnowledgeFile" type="file" accept=".txt,text/plain" hidden></label></div>'+
    '<label class="ai-hub-content-label">محتوى المعرفة<textarea id="aiKnowledgeText" maxlength="500000" rows="12" placeholder="اكتب المحتوى هنا أو استورد ملف TXT..." required></textarea><small>الحد الأقصى 500 ألف حرف لكل ملف.</small></label>'+
    '<div class="ai-hub-target-box"><div><b>توزيع المعرفة</b><p>حدد المساعد أو المساعدين الذين يمكنهم البحث داخل هذا الملف.</p></div><div class="ai-hub-target-options"><label><input type="checkbox" name="aiKnowledgeTarget" value="student"> مساعد الطلبة</label><label><input type="checkbox" name="aiKnowledgeTarget" value="teacher"> مساعد المعلمين</label><label><input type="checkbox" name="aiKnowledgeTarget" value="admin"> مساعد المايسترو</label></div></div>'+
    '<div class="ai-hub-form-footer"><span id="aiKnowledgeMessage" role="status"></span><div><button type="button" class="ai-hub-secondary" data-ai-tab="files">إلغاء</button><button id="aiKnowledgeSave" type="submit" class="ai-hub-primary">'+(aiKnowledgeEditingId?'حفظ التعديلات':'حفظ الملف وتوزيعه')+'</button></div></div></form>';
    if(aiKnowledgeEditingId){
      const doc=aiKnowledgeDocuments.find(item=>item.id===aiKnowledgeEditingId);
      if(doc){$('aiKnowledgeTitle').value=doc.title||'';$('aiKnowledgeDescription').value=doc.description||'';document.querySelectorAll('[name="aiKnowledgeTarget"]').forEach(x=>x.checked=String(doc.targets||'').split(',').includes(x.value));}
      api('/api/ai/knowledge/'+encodeURIComponent(aiKnowledgeEditingId)).then(data=>{if(aiKnowledgeEditingId===(data.document||{}).id&&$('aiKnowledgeText'))$('aiKnowledgeText').value=data.document.content||'';}).catch(error=>notice($('aiKnowledgeMessage'),error.message||'تعذر تحميل محتوى الملف.','error'));
    }
  }
  async function handleAiKnowledgePanelChange(event){
    if(event.target.id==='aiKnowledgeRoleFilter'){renderAiKnowledgeFiles($('aiKnowledgePanel'),event.target.value);return;}
    if(event.target.id==='aiKnowledgeFile'){
      const file=event.target.files?.[0];if(!file)return;
      if(file.size>500000){alert('حجم الملف أكبر من 500 كيلوبايت. قسّم الملف إلى ملفات أصغر.');event.target.value='';return;}
      try{const content=await file.text();$('aiKnowledgeText').value=content;if(!$('aiKnowledgeTitle').value.trim())$('aiKnowledgeTitle').value=file.name.replace(/\.txt$/i,'');notice($('aiKnowledgeMessage'),'تم استيراد الملف النصي. راجع المحتوى ثم احفظ.','success');}
      catch(error){notice($('aiKnowledgeMessage'),'تعذرت قراءة الملف النصي.','error');}
    }
  }
  async function handleAiKnowledgePanelAction(event){
    const tab=event.target.closest('[data-ai-tab]'),refresh=event.target.closest('[data-ai-refresh]'),filter=event.target.closest('[data-ai-filter-role]'),edit=event.target.closest('[data-ai-edit]'),remove=event.target.closest('[data-ai-delete]');
    if(tab){switchAiKnowledgeTab(tab.dataset.aiTab);return;}
    if(refresh){await loadAiKnowledgeDocuments();return;}
    if(filter){aiKnowledgeActiveTab='files';document.querySelectorAll('.ai-hub-tabs [data-ai-tab]').forEach(button=>button.classList.toggle('active',button.dataset.aiTab==='files'));renderAiKnowledgeFiles($('aiKnowledgePanel'),filter.dataset.aiFilterRole);return;}
    if(edit){aiKnowledgeEditingId=edit.dataset.aiEdit;switchAiKnowledgeTab('editor');return;}
    if(remove){if(!confirm('هل تريد حذف ملف المعرفة نهائيًا؟'))return;remove.disabled=true;try{await api('/api/ai/knowledge/'+encodeURIComponent(remove.dataset.aiDelete),{method:'DELETE'});if(aiKnowledgeEditingId===remove.dataset.aiDelete)aiKnowledgeEditingId='';await loadAiKnowledgeDocuments();}catch(error){alert(error.message||'تعذر حذف الملف.');remove.disabled=false;}}
  }
  async function saveAiKnowledgeDocument(event){
    if(event.target.id!=='aiKnowledgeForm')return;
    event.preventDefault();const button=$('aiKnowledgeSave'),file=$('aiKnowledgeFile')?.files?.[0];let content=$('aiKnowledgeText').value;
    if(file){try{content=await file.text();}catch(error){notice($('aiKnowledgeMessage'),'تعذرت قراءة الملف النصي.','error');return;}}
    const targets=[...document.querySelectorAll('[name="aiKnowledgeTarget"]:checked')].map(x=>x.value);
    if(!targets.length){notice($('aiKnowledgeMessage'),'حدد مساعدًا واحدًا على الأقل.','error');return;}
    if(!content.trim()){notice($('aiKnowledgeMessage'),'محتوى الملف فارغ.','error');return;}
    if(content.length>500000){notice($('aiKnowledgeMessage'),'النص أكبر من 500 ألف حرف.','error');return;}
    button.disabled=true;notice($('aiKnowledgeMessage'),'جارٍ حفظ الملف وتجهيز مقاطعه على الخادم...');
    try{const payload={title:$('aiKnowledgeTitle').value.trim(),description:$('aiKnowledgeDescription').value.trim(),content,targets};const path=aiKnowledgeEditingId?'/api/ai/knowledge/'+encodeURIComponent(aiKnowledgeEditingId):'/api/ai/knowledge';await api(path,{method:aiKnowledgeEditingId?'PUT':'POST',body:JSON.stringify(payload)});aiKnowledgeEditingId='';await loadAiKnowledgeDocuments();switchAiKnowledgeTab('files');}
    catch(error){notice($('aiKnowledgeMessage'),error.message||'تعذر حفظ الملف.','error');button.disabled=false;}
  }

function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' بايت';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' كيلوبايت';
    return (n / (1024 * 1024)).toFixed(1) + ' ميجابايت';
  }

let wbfPdfJsPromise = null;
let wbfTesseractPromise = null;
async function loadWbfExternalScript(urls, ready, label) {
  let lastError = null;
  for (const url of urls) {
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        let settled = false;
        const finish = (error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (error) {
            script.remove();
            reject(error);
          } else {
            resolve();
          }
        };
        const timer = setTimeout(() => finish(new Error("انتهت مهلة تحميل " + label)), 25000);
        script.async = true;
        script.src = url;
        script.onload = () => ready() ? finish() : finish(new Error("لم تعمل مكتبة " + label + " بعد التحميل"));
        script.onerror = () => finish(new Error("تعذر تحميل " + label + " من المصدر الحالي"));
        document.head.appendChild(script);
      });
      if (ready()) return url;
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error("تعذر تحميل " + label + ". تحقق من اتصال الإنترنت ثم أعد المحاولة." + (lastError?.message ? " (" + lastError.message + ")" : ""));
}

async function ensureWbfPdfJs() {
  if (window.pdfjsLib) return window.pdfjsLib;
  if (!wbfPdfJsPromise) wbfPdfJsPromise = (async () => {
    const loadedFrom = await loadWbfExternalScript([
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
      "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"
    ], () => !!window.pdfjsLib, "قارئ PDF");
    const lib = window.pdfjsLib;
    lib.GlobalWorkerOptions.workerSrc = loadedFrom.includes("cdnjs")
      ? "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
      : "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    return lib;
  })().catch(error => { wbfPdfJsPromise = null; throw error; });
  return wbfPdfJsPromise;
}

async function ensureWbfOcr() {
  if (window.Tesseract) return window.Tesseract;
  if (!wbfTesseractPromise) wbfTesseractPromise = (async () => {
    await loadWbfExternalScript([
      "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js",
      "https://unpkg.com/tesseract.js@5/dist/tesseract.min.js"
    ], () => !!window.Tesseract, "محرك OCR");
    return window.Tesseract;
  })().catch(error => { wbfTesseractPromise = null; throw error; });
  return wbfTesseractPromise;
}

async function indexWbfPdf(fileId, onProgress = () => {}) {
  let pdf = null, loadingTask = null, ocrWorker = null;
  try {
    await api("/api/ai/index/start", { method: "POST", body: JSON.stringify({ file_id: fileId }) });
    onProgress("جارٍ تحميل مكتبة قراءة PDF...");
    const lib = await ensureWbfPdfJs();
    const apiBase = String(window.WBF_API || window.WBF_CONFIG?.API_URL || (typeof API !== "undefined" ? API : "")).replace(/\/$/, "");
    const tokenValue = typeof getToken === "function" ? getToken() : (typeof token !== "undefined" ? token : "");
    if (!apiBase || !tokenValue) throw new Error("تعذر تحديد رابط الخادم أو جلسة الدخول.");

    onProgress("تم تجهيز القارئ — جارٍ الاتصال بالملف...");
    loadingTask = lib.getDocument({
      url: apiBase + "/api/files/" + encodeURIComponent(fileId) + "/download",
      httpHeaders: { Authorization: "Bearer " + tokenValue },
      rangeChunkSize: 1024 * 1024,
      disableStream: true,
      disableAutoFetch: true
    });
    loadingTask.onProgress = progress => {
      const loaded = Number(progress?.loaded || 0);
      const total = Number(progress?.total || 0);
      const percent = total > 0 ? Math.min(100, Math.round(loaded * 100 / total)) : 0;
      onProgress(total > 0
        ? "تحميل ملف PDF: " + percent + "% (" + formatBytes(loaded) + " من " + formatBytes(total) + ")"
        : "جارٍ تحميل ملف PDF: " + formatBytes(loaded));
    };
    pdf = await loadingTask.promise;
    if (!pdf || !Number.isInteger(pdf.numPages) || pdf.numPages < 1) throw new Error("الملف لا يحتوي على صفحات PDF قابلة للقراءة.");

    let batch = [], saved = 0, ocrPages = 0;
    const flushBatch = async () => {
      if (!batch.length) return;
      const sending = batch;
      const result = await api("/api/ai/index/chunk", {
        method: "POST",
        body: JSON.stringify({ file_id: fileId, chunks: sending })
      });
      const accepted = Number(result.saved || 0);
      if (!Number.isFinite(accepted) || accepted !== sending.length) throw new Error("الخادم لم يؤكد حفظ كل مقاطع الفهرسة.");
      saved += accepted;
      batch = [];
      onProgress("تم حفظ " + saved + " مقطعًا — جارٍ متابعة الفهرسة...");
    };
    const addPageText = async (pageNumber, pageText) => {
      const clean = String(pageText || "").replace(/\s+/g, " ").trim();
      for (let offset = 0, chunkIndex = 0; offset < clean.length; offset += 1400, chunkIndex++) {
        batch.push({ page_number: pageNumber, chunk_index: chunkIndex, content: clean.slice(offset, offset + 1400) });
        if (batch.length >= 8) await flushBatch();
      }
    };

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      let page = null, canvas = null, pageText = "";
      try {
        page = await pdf.getPage(pageNumber);
        const textContent = await page.getTextContent();
        pageText = textContent.items.map(item => item.str || "").join(" ").replace(/\s+/g, " ").trim();
        const meaningfulCharacters = (pageText.match(/[\p{L}\p{N}]/gu) || []).length;
        const needsOcr = pageText.length < 45 || meaningfulCharacters < Math.min(60, pageText.length * 0.25);

        if (needsOcr) {
          if (!ocrWorker) {
            onProgress("الملف يحتوي على صفحات مصوّرة — جارٍ تجهيز OCR...");
            const Tesseract = await ensureWbfOcr();
            ocrWorker = await Tesseract.createWorker("ara+eng+fra", 1, {
              langPath: "https://tessdata.projectnaptha.com/4.0.0",
              logger: message => {
                const status = String(message.status || "");
                const percent = Number.isFinite(message.progress) ? " " + Math.round(message.progress * 100) + "%" : "";
                if (status.includes("language")) onProgress("تحميل بيانات لغات OCR..." + percent);
                else if (status.includes("tesseract")) onProgress("تجهيز محرك OCR..." + percent);
                else if (status.includes("recognizing")) onProgress("استخراج النص من الصفحة " + pageNumber + "..." + percent);
                else if (status) onProgress("تجهيز OCR: " + status + percent);
              }
            });
          }
          onProgress("OCR للصفحة " + pageNumber + " من " + pdf.numPages + "...");
          const baseViewport = page.getViewport({ scale: 1 });
          const scale = Math.min(1.35, 2600 / Math.max(baseViewport.width, baseViewport.height));
          const viewport = page.getViewport({ scale: Math.max(0.75, scale) });
          canvas = document.createElement("canvas");
          const context = canvas.getContext("2d", { willReadFrequently: true });
          if (!context) throw new Error("تعذر تجهيز مساحة معالجة OCR.");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await page.render({ canvasContext: context, viewport }).promise;
          const recognized = await ocrWorker.recognize(canvas);
          const ocrText = String(recognized?.data?.text || "").trim();
          const ocrMeaningfulCharacters = (ocrText.match(/[\p{L}\p{N}]/gu) || []).length;
          const currentQuality = meaningfulCharacters / Math.max(1, pageText.length);
          const ocrQuality = ocrMeaningfulCharacters / Math.max(1, ocrText.length);
          if (ocrMeaningfulCharacters > meaningfulCharacters || (ocrMeaningfulCharacters > 10 && ocrQuality > currentQuality + 0.08)) pageText = ocrText;
          ocrPages++;
        }
      } finally {
        if (canvas) { canvas.width = 0; canvas.height = 0; }
        if (page) page.cleanup();
      }
      await addPageText(pageNumber, pageText);
      onProgress("معالجة الصفحة " + pageNumber + " من " + pdf.numPages + " — OCR لعدد " + ocrPages + " صفحة — تم حفظ " + saved + " مقطعًا...");
    }

    await flushBatch();
    if (!saved) throw new Error("لم يتم العثور على نص قابل للفهرسة. قد يكون الملف فارغًا أو محميًا أو جودته غير مناسبة للقراءة.");
    const completed = await api("/api/ai/index/complete", {
      method: "POST",
      body: JSON.stringify({ file_id: fileId, page_count: pdf.numPages })
    });
    return { ok: true, pages: completed.page_count || pdf.numPages, chunks: completed.chunk_count || saved, ocr_pages: ocrPages };
  } catch (error) {
    const message = error?.message || "تعذرت فهرسة الملف.";
    try { await api("/api/ai/index/fail", { method: "POST", body: JSON.stringify({ file_id: fileId, error: message }) }); } catch (_) {}
    return { ok: false, error: message };
  } finally {
    try { if (ocrWorker) await ocrWorker.terminate(); } catch (_) {}
    try { if (pdf) await pdf.destroy(); else if (loadingTask) await loadingTask.destroy(); } catch (_) {}
  }
}

  async function uploadView(){ $('view').innerHTML='<section class="card"><h2>رفع ملفات PDF إلى المكتبة المركزية</h2><p class="muted">هذا القسم مخصص لملفات PDF فقط.</p><form id="fileUploadForm"><select id="fSubject" required><option value="">اختر المادة</option><option>اللغة العربية</option><option>اللغة الإنجليزية</option><option>الرياضيات</option><option>العلوم المتكاملة</option><option>التاريخ</option><option>الفلسفة والمنطق</option><option>اللغة الفرنسية</option><option>التربية الدينية</option><option>البرمجة</option></select><select id="fCategory"><option>كتب الوزارة</option><option>الأداء الصفي</option><option>الأداء المنزلي</option><option>الملخصات والمراجعة</option><option>الامتحانات</option></select><input id="fTitle" maxlength="180" required placeholder="اسم الملف الظاهر"><label for="fFile">ملف PDF حتى 1 جيجابايت</label><input id="fFile" type="file" accept=".pdf,application/pdf" required><small id="fFileInfo" class="muted">لم يتم اختيار ملف.</small><button id="startUpload" type="submit">رفع إلى المكتبة المركزية</button><div id="uploadProgressWrap" class="upload-progress hidden"><span id="uploadProgressText">جاهز</span><b id="uploadPercent">0%</b><progress id="uploadProgress" max="100" value="0"></progress></div><div id="uploadMsg" class="notice"></div></form></section>'; $('fFile').addEventListener('change',()=>{const f=$('fFile').files[0];$('fFileInfo').textContent=f?f.name+' · '+formatBytes(f.size):'لم يتم اختيار ملف.';}); $('fileUploadForm').addEventListener('submit',uploadFile); }
  async function videoUploadView(){ $('view').innerHTML='<section class="card"><h2>رفع فيديو تعليمي</h2><p class="muted">أضف رابط YouTube وصورة مصغّرة ووصفًا ليظهر الفيديو للطلاب.</p><form id="videoUploadForm"><select id="vSubject" required><option value="">اختر المادة</option><option>اللغة العربية</option><option>اللغة الإنجليزية</option><option>الرياضيات</option><option>العلوم المتكاملة</option><option>التاريخ</option><option>الفلسفة والمنطق</option><option>اللغة الفرنسية</option><option>التربية الدينية</option><option>البرمجة</option></select><input id="vTitle" maxlength="180" required placeholder="عنوان الفيديو"><input id="vUrl" type="url" dir="ltr" required placeholder="رابط YouTube"><textarea id="vDescription" rows="4" maxlength="1200" required placeholder="وصف محتوى الفيديو"></textarea><label for="vThumbnail">الصورة المصغّرة JPG أو PNG أو WEBP — حتى 5 ميجابايت</label><input id="vThumbnail" type="file" accept="image/jpeg,image/png,image/webp" required><small id="vThumbnailInfo" class="muted">لم يتم اختيار صورة.</small><button id="saveVideo" type="submit">إضافة الفيديو</button><div id="videoUploadMsg" class="notice"></div></form></section>'; $('vThumbnail').addEventListener('change',()=>{const f=$('vThumbnail').files[0];$('vThumbnailInfo').textContent=f?f.name+' · '+formatBytes(f.size):'لم يتم اختيار صورة.';}); $('videoUploadForm').addEventListener('submit',async e=>{e.preventDefault();const f=$('vThumbnail').files[0];if(!f)return notice($('videoUploadMsg'),'اختر صورة مصغّرة.','error');if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size<1||f.size>5*1024*1024)return notice($('videoUploadMsg'),'اختر صورة JPG أو PNG أو WEBP لا تتجاوز 5 ميجابايت.','error');const u=$('vUrl').value.trim();if(!(u.includes('youtube.com')||u.includes('youtu.be')))return notice($('videoUploadMsg'),'أدخل رابط YouTube صحيحًا.','error');const data=new FormData();data.append('subject',$('vSubject').value);data.append('title',$('vTitle').value.trim());data.append('description',$('vDescription').value.trim());data.append('video_url',u);data.append('thumbnail',f);const b=$('saveVideo');b.disabled=true;notice($('videoUploadMsg'),'جارٍ الرفع...');try{await api('/api/videos',{method:'POST',body:data});notice($('videoUploadMsg'),'تمت إضافة الفيديو بنجاح.','ok');$('videoUploadForm').reset();$('vThumbnailInfo').textContent='لم يتم اختيار صورة.';}catch(err){notice($('videoUploadMsg'),err.message||'فشل رفع الفيديو.','error');}finally{b.disabled=false;}}); }
  async function uploadFile(e) {
    e.preventDefault();
    const file = $('fFile').files && $('fFile').files[0];
    if (!file) return notice($('uploadMsg'), 'اختر ملف PDF أولًا.', 'error');
    if (!file.name.toLowerCase().endsWith('.pdf') || file.size < 1 || file.size > 1073741824) {
      return notice($('uploadMsg'), 'اختر ملف PDF صالحًا لا يتجاوز 1 جيجابايت.', 'error');
    }
    const firstBytes = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    if (new TextDecoder().decode(firstBytes) !== '%PDF-') {
      return notice($('uploadMsg'), 'الملف المحدد ليس ملف PDF صالحًا.', 'error');
    }
    const button = $('startUpload');
    const progressWrap = $('uploadProgressWrap');
    const progress = $('uploadProgress');
    const percent = $('uploadPercent');
    const progressText = $('uploadProgressText');
    button.disabled = true;
    progressWrap.classList.remove('hidden');
    progress.value = 0;
    percent.textContent = '0%';
    progressText.textContent = 'بدء تجهيز الملف...';
    notice($('uploadMsg'), 'جارٍ بدء عملية الرفع...');
    try {
      const init = await api('/api/files/init', { method: 'POST', body: JSON.stringify({
        class_id: 'all',
        subject: $('fSubject').value.trim(),
        category: $('fCategory').value,
        title: $('fTitle').value.trim(),
        size: file.size,
        mime: 'application/pdf'
      }) });
      if (!init.upload_id || !Number.isSafeInteger(Number(init.part_size)) || Number(init.part_size) < 1) {
        throw new Error('استجابة بدء الرفع من الخادم غير مكتملة.');
      }
      const partSize = Number(init.part_size);
      const totalParts = Math.ceil(file.size / partSize);
      const parts = [];
      for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
        const start = (partNumber - 1) * partSize;
        const end = Math.min(start + partSize, file.size);
        const buffer = await file.slice(start, end).arrayBuffer();
        progressText.textContent = 'رفع الجزء ' + partNumber + ' من ' + totalParts;
        const result = await api('/api/files/part', {
          method: 'PUT',
          headers: {
            'X-Upload-Id': init.upload_id,
            'X-Part-Number': String(partNumber),
            'Content-Type': 'application/octet-stream'
          },
          body: buffer
        });
        if (!result.etag) throw new Error('لم يستلم النظام تأكيد الجزء رقم ' + partNumber + '.');
        parts.push({ part_number: partNumber, etag: result.etag });
        const done = Math.round((partNumber / totalParts) * 100);
        progress.value = done;
        percent.textContent = done + '%';
      }
      progressText.textContent = 'جارٍ اعتماد الملف في المكتبة...';
      const completed = await api('/api/files/complete', {
        method: 'POST',
        body: JSON.stringify({ upload_id: init.upload_id, parts })
      });
      progressText.textContent = 'اكتمل الرفع — جارٍ تجهيز محتوى الملف للذكاء الاصطناعي...';
      const indexed = await indexWbfPdf(completed.file_id, text => { progressText.textContent = text; });
      progress.value = 100;
      percent.textContent = '100%';
      progressText.textContent = indexed.ok ? 'اكتمل الرفع والفهرسة' : 'اكتمل الرفع — الفهرسة تحتاج متابعة';
      notice($('uploadMsg'), indexed.ok ? 'تم رفع الملف وفهرسة محتواه. أصبح WBF AI قادرًا على البحث فيه.' : 'تم رفع الملف بنجاح، لكن تعذرت فهرسته: ' + indexed.error, indexed.ok ? 'ok' : 'error');
      $('fileUploadForm').reset();
      $('fFileInfo').textContent = 'لم يتم اختيار ملف.';
    } catch (err) {
      progressText.textContent = 'لم يكتمل الرفع';
      notice($('uploadMsg'), err.message || 'حدث خطأ أثناء رفع الملف.', 'error');
    } finally {
      button.disabled = false;
    }
  }
  async function libraryView() {
    $('view').innerHTML = '<section class="card"><div class="section-head"><h2>إدارة مكتبة المحتوى</h2><span class="section-kicker">CENTRAL MEDIA CONTROL</span></div><p class="muted">تحكم كامل في ملفات PDF والفيديوهات المرفوعة إلى مكتبة WBF. الحذف نهائي ويزيل الملف من التخزين.</p><div class="toolbar"><div><label for="libraryClass">تصفية ملفات PDF حسب الفصل</label><select id="libraryClass"><option value="all">كل الملفات</option>'+CLASS_OPTIONS+'</select></div><button id="refreshLibrary" type="button">تحديث المكتبة</button></div><div class="library-search"><label for="librarySearch">بحث في الملفات والفيديوهات</label><input id="librarySearch" type="search" placeholder="اكتب اسم الملف أو المادة أو عنوان الفيديو..."></div></section><section class="card"><div class="section-head"><h2>ملفات PDF</h2><span class="section-kicker" id="pdfCount">0 ملف</span></div><div class="toolbar"><label><input id="selectAllPdfs" type="checkbox"> تحديد كل ملفات PDF الظاهرة</label><div class="row-actions"><button id="deleteSelectedPdfs" class="danger" type="button">حذف المحدد</button><button id="deleteAllPdfs" class="danger" type="button">حذف كل ملفات PDF</button></div></div><div id="libraryList" class="empty-state">جارٍ تحميل الملفات...</div></section><section class="card"><div class="section-head"><h2>الفيديوهات</h2><span class="section-kicker" id="videoCount">0 فيديو</span></div><div class="toolbar"><label><input id="selectAllVideos" type="checkbox"> تحديد كل الفيديوهات الظاهرة</label><div class="row-actions"><button id="deleteSelectedVideos" class="danger" type="button">حذف المحدد</button><button id="deleteAllVideos" class="danger" type="button">حذف كل الفيديوهات</button></div></div><div id="videoLibraryList" class="empty-state">جارٍ تحميل الفيديوهات...</div></section>';
    $('libraryClass').addEventListener('change',loadLibrary);
    $('refreshLibrary').addEventListener('click',loadLibrary);
    $('librarySearch').addEventListener('input',filterLibrary);
    $('selectAllPdfs').addEventListener('change',e=>document.querySelectorAll('[data-select-pdf]').forEach(x=>x.checked=e.target.checked));
    $('selectAllVideos').addEventListener('change',e=>document.querySelectorAll('[data-select-video]').forEach(x=>x.checked=e.target.checked));
    $('deleteSelectedPdfs').addEventListener('click',()=>bulkDeleteMedia('pdf',selectedIds('pdf')));
    $('deleteSelectedVideos').addEventListener('click',()=>bulkDeleteMedia('video',selectedIds('video')));
    $('deleteAllPdfs').addEventListener('click',()=>deleteAllMedia('pdf'));
    $('deleteAllVideos').addEventListener('click',()=>deleteAllMedia('video'));
    await loadLibrary();
  }
  let libraryFiles = [];
  let libraryVideos = [];
  let libraryIndexStates = new Map();
  let indexingLibraryFiles = new Map();
  async function loadLibrary() {
    const list=$('libraryList'), videoList=$('videoLibraryList');
    if(!list||!videoList)return;
    list.className='empty-state';list.textContent='جارٍ تحميل الملفات...';
    videoList.className='empty-state';videoList.textContent='جارٍ تحميل الفيديوهات...';
    try {
      const cls=$('libraryClass').value;
      const [fd,vd,ix]=await Promise.all([
        api('/api/files?class_id='+encodeURIComponent(cls)),
        api('/api/videos'),
        api('/api/ai/index/files').catch(()=>({files:[]}))
      ]);
      libraryFiles=Array.isArray(fd.files)?fd.files:[];
      libraryVideos=Array.isArray(vd.videos)?vd.videos:[];
      libraryIndexStates=new Map((Array.isArray(ix.files)?ix.files:[]).map(item=>[String(item.id),item]));
      filterLibrary();
    } catch(err) {
      list.textContent=err.message||'تعذر تحميل المكتبة.';
      list.className='empty-state error-text';
      videoList.textContent=err.message||'تعذر تحميل الفيديوهات.';
      videoList.className='empty-state error-text';
    }
  }
  function filterLibrary() {
    const list=$('libraryList'),videoList=$('videoLibraryList');
    if(!list||!videoList)return;
    const q=($('librarySearch')?.value||'').trim().toLowerCase();
    const cls=$('libraryClass')?.value||'all';
    const files=libraryFiles.filter(f=>(cls==='all'||f.class_id===cls||(f.class_id==='all'&&String(f.target_classes||'').split(',').includes(cls)))&&[f.title,f.subject,f.category].some(v=>String(v||'').toLowerCase().includes(q)));
    const videos=libraryVideos.filter(v=>[v.title,v.subject,v.description,v.video_url].some(x=>String(x||'').toLowerCase().includes(q)));
    $('pdfCount').textContent=files.length+' ملف';
    $('videoCount').textContent=videos.length+' فيديو';
    if(!files.length){list.className='empty-state';list.textContent=libraryFiles.length?'لا توجد نتائج مطابقة للبحث أو الفصل.':'لا توجد ملفات PDF مرفوعة.';}
    else {
      list.className='file-list';
      list.innerHTML=files.map(f=>{const targets=f.class_id==='all'?String(f.target_classes||'').split(',').filter(Boolean):[String(f.class_id)];const index=libraryIndexStates.get(String(f.id));const state=index?.index_status||'pending';const busy=indexingLibraryFiles.has(String(f.id));const stateText=busy?'قيد الفهرسة...':state==='ready'?'مفهرس':state==='failed'?'فشلت الفهرسة — يمكن إعادة المحاولة':'لم تتم الفهرسة';const actionText=busy?'جارٍ الفهرسة':state==='ready'?'إعادة الفهرسة':state==='failed'?'إعادة المحاولة':'فهرسة الكتاب';return '<article class="file-row"><label><input type="checkbox" data-select-pdf value="'+esc(f.id)+'" aria-label="تحديد الملف"></label><div class="file-icon">PDF</div><div class="file-info"><b>'+esc(f.title)+'</b><small>'+esc(f.subject)+' · '+esc(f.category)+' · '+formatBytes(f.size)+'</small><small>الفصول: '+(targets.length?targets.map(className).join('، '):'غير منشور')+' · '+esc(f.created_at||'')+'</small><small data-index-state="'+esc(f.id)+'" class="muted">'+stateText+'</small><div class="index-progress '+(busy?'is-active':'')+'" data-index-progress="'+esc(f.id)+'" '+(busy?'':'hidden')+'><div class="index-progress-top"><span class="index-spinner" aria-hidden="true"></span><span data-index-progress-label="'+esc(f.id)+'">'+(busy?'جارٍ تجهيز الفهرسة...':'')+'</span><b data-index-percent="'+esc(f.id)+'">0%</b></div><div class="index-progress-track"><i data-index-bar="'+esc(f.id)+'" style="width:0%"></i></div></div><div class="publish-targets">'+['11','12','13'].map(c=>'<label><input type="checkbox" data-target-file="'+esc(f.id)+'" value="'+c+'" '+(targets.includes(c)?'checked':'')+'> فصل '+className(c)+'</label>').join('')+'<button type="button" data-save-targets="'+esc(f.id)+'">حفظ توزيع الفصول</button></div></div><div class="file-actions"><button type="button" data-index-file="'+esc(f.id)+'" '+(busy?'disabled':'')+'>'+actionText+'</button><button type="button" data-download-file="'+esc(f.id)+'">تحميل</button><button type="button" class="danger" data-delete-file="'+esc(f.id)+'">حذف</button></div></article>';}).join('');
      list.querySelectorAll('[data-index-file]').forEach(b=>b.addEventListener('click',()=>indexSingleLibraryFile(b.dataset.indexFile)));
      list.querySelectorAll('[data-save-targets]').forEach(b=>b.addEventListener('click',()=>saveFileTargets(b.dataset.saveTargets)));
      list.querySelectorAll('[data-download-file]').forEach(b=>b.addEventListener('click',()=>downloadFile(b.dataset.downloadFile)));
      list.querySelectorAll('[data-delete-file]').forEach(b=>b.addEventListener('click',()=>deleteFile(b.dataset.deleteFile)));
    }
    if(!videos.length){videoList.className='empty-state';videoList.textContent=libraryVideos.length?'لا توجد نتائج مطابقة للبحث.':'لا توجد فيديوهات مرفوعة.';}
    else {
      videoList.className='file-list';
      const base=String(window.WBF_API||window.WBF_CONFIG?.API_URL||'').replace(/\/$/,'');
      videoList.innerHTML=videos.map(v=>'<article class="file-row"><label><input type="checkbox" data-select-video value="'+esc(v.id)+'" aria-label="تحديد الفيديو"></label><img src="'+esc(base+String(v.thumbnail_url||''))+'" alt="صورة الفيديو" loading="lazy" style="width:92px;height:66px;object-fit:cover;border-radius:10px" onerror="this.style.display=\'none\'"><div class="file-info"><b>'+esc(v.title)+'</b><small>'+esc(v.subject)+' · '+esc(v.created_at||'')+'</small><small>'+esc(v.description||'')+'</small><a href="'+esc(v.video_url)+'" target="_blank" rel="noopener">فتح الفيديو على YouTube</a></div><div class="file-actions"><button type="button" class="danger" data-delete-video="'+esc(v.id)+'">حذف</button></div></article>').join('');
      videoList.querySelectorAll('[data-delete-video]').forEach(b=>b.addEventListener('click',()=>deleteVideo(b.dataset.deleteVideo)));
    }
    $('selectAllPdfs').checked=false;$('selectAllVideos').checked=false;
  }
  function selectedIds(kind){return [...document.querySelectorAll(kind==='pdf'?'[data-select-pdf]:checked':'[data-select-video]:checked')].map(x=>x.value);}
  function visibleMediaIds(kind){
    const q=($('librarySearch')?.value||'').trim().toLowerCase();
    if(kind==='pdf'){const cls=$('libraryClass')?.value||'all';return libraryFiles.filter(f=>(cls==='all'||f.class_id===cls||(f.class_id==='all'&&String(f.target_classes||'').split(',').includes(cls)))&&[f.title,f.subject,f.category].some(v=>String(v||'').toLowerCase().includes(q))).map(f=>String(f.id));}
    return libraryVideos.filter(v=>[v.title,v.subject,v.description,v.video_url].some(x=>String(x||'').toLowerCase().includes(q))).map(v=>String(v.id));
  }
  async function deleteAllMedia(kind){
    try{
      let ids=[];
      if(kind==='pdf'){
        const data=await api('/api/files?class_id=all');
        ids=(Array.isArray(data.files)?data.files:[]).map(x=>String(x.id));
      }else{
        const data=await api('/api/videos');
        ids=(Array.isArray(data.videos)?data.videos:[]).map(x=>String(x.id));
      }
      await bulkDeleteMedia(kind,ids,true);
    }catch(err){alert(err.message||'تعذر جلب قائمة المحتوى قبل الحذف.');}
  }
  async function bulkDeleteMedia(kind,ids,all=false){
    const unique=[...new Set(ids.map(String))];
    if(!unique.length){alert('لا توجد عناصر محددة للحذف.');return;}
    const label=kind==='pdf'?'ملف PDF':'فيديو';
    const prompt=all?'تأكيد حذف جميع '+(kind==='pdf'?'ملفات PDF':'الفيديوهات')+' ('+unique.length+' عنصر) نهائيًا؟ سيتم حذفها من التخزين أيضًا.':'تأكيد حذف '+unique.length+' '+label+' محدد نهائيًا؟ سيتم حذفها من التخزين أيضًا.';
    if(!confirm(prompt+' لا يمكن التراجع عن الحذف.'))return;
    const buttons=[$('deleteSelectedPdfs'),$('deleteSelectedVideos'),$('deleteAllPdfs'),$('deleteAllVideos')].filter(Boolean);
    buttons.forEach(b=>b.disabled=true);
    let ok=0,failed=[];
    try{
      for(const id of unique){
        try{await api((kind==='pdf'?'/api/files/':'/api/videos/')+encodeURIComponent(id),{method:'DELETE'});ok++;}
        catch(e){failed.push(id+': '+(e.message||'فشل الحذف'));}
      }
      await loadLibrary();
      alert('اكتمل الحذف: '+ok+' عنصر.'+(failed.length?'\nتعذر حذف '+failed.length+' عنصر:\n'+failed.slice(0,5).join('\n'):''));
    }finally{buttons.forEach(b=>b.disabled=false);}
  }
  async function indexSingleLibraryFile(id) {
    const file=libraryFiles.find(item=>String(item.id)===String(id));
    if(!file||indexingLibraryFiles.has(String(id)))return;
    const key=String(id);
    const button=document.querySelector('[data-index-file="'+CSS.escape(key)+'"]');
    const status=document.querySelector('[data-index-state="'+CSS.escape(key)+'"]');
    indexingLibraryFiles.set(key,true);
    filterLibrary();
    const updateProgress=(message,percent)=>{
      const current=document.querySelector('[data-index-state="'+CSS.escape(key)+'"]');
      const label=document.querySelector('[data-index-progress-label="'+CSS.escape(key)+'"]');
      const bar=document.querySelector('[data-index-bar="'+CSS.escape(key)+'"]');
      const value=document.querySelector('[data-index-percent="'+CSS.escape(key)+'"]');
      const wrap=document.querySelector('[data-index-progress="'+CSS.escape(key)+'"]');
      if(current)current.textContent=message;
      if(label)label.textContent=message;
      if(Number.isFinite(percent)){
        const safe=Math.max(0,Math.min(100,percent));
        if(bar)bar.style.width=safe+'%';
        if(value)value.textContent=Math.round(safe)+'%';
      }
      if(wrap)wrap.classList.add('is-active');
    };
    updateProgress('جارٍ تجهيز الفهرسة...',0);
    try {
      const result=await indexWbfPdf(key,message=>{
        const downloadMatch=String(message).match(/تحميل ملف PDF:\s*(\d{1,3})%/);
        const match=String(message).match(/الصفحة\s+(\d+)\s+من\s+(\d+)/);
        const percent=downloadMatch?Number(downloadMatch[1]):match?Math.round(Number(match[1])/Math.max(1,Number(match[2]))*100):undefined;
        updateProgress(message,percent);
      });
      if(!result.ok)throw new Error(result.error||'تعذرت فهرسة الكتاب.');
      libraryIndexStates.set(key,{id:key,index_status:'ready',page_count:result.pages,chunk_count:result.chunks});
      alert('تمت فهرسة "'+file.title+'" بنجاح. عدد الصفحات: '+result.pages+'، وعدد المقاطع: '+result.chunks+'، وصفحات OCR: '+result.ocr_pages+'.');
    } catch(error) {
      libraryIndexStates.set(key,{id:key,index_status:'failed',error_message:error.message||'تعذرت الفهرسة'});
      alert('تعذرت فهرسة "'+file.title+'": '+(error.message||'حدث خطأ غير معروف.'));
    } finally {
      indexingLibraryFiles.delete(key);
      filterLibrary();
    }
  }
  async function saveFileTargets(id) {
    const targets=[...document.querySelectorAll('[data-target-file="'+CSS.escape(id)+'"]:checked')].map(x=>x.value);
    try { await api('/api/files/'+encodeURIComponent(id)+'/assign',{method:'POST',body:JSON.stringify({target_classes:targets})}); await loadLibrary(); alert(targets.length?'تم تحديث توزيع الملف على الفصول.':'تم إلغاء نشر الملف من الفصول.'); }
    catch(err){alert(err.message||'تعذر تحديث توزيع الملف.');}
  }
  async function downloadFile(id) {
    try {
      const base = String(window.WBF_API || '').replace(/\/$/, '');
      const response = await fetch(base + '/api/files/' + encodeURIComponent(id) + '/download', {headers: { Authorization: 'Bearer ' + getToken() }});
      if (!response.ok) {let data={};try{data=await response.json();}catch(_){}throw new Error(data.error||'تعذر تحميل الملف ('+response.status+')');}
      const blob=await response.blob(),file=libraryFiles.find(x=>String(x.id)===String(id));
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(file?.title||'WBF-file')+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch(err){alert(err.message||'تعذر تحميل الملف.');}
  }
  async function deleteFile(id) {
    const file=libraryFiles.find(x=>String(x.id)===String(id));
    if(!confirm('هل تريد حذف الملف "'+(file?.title||'')+'" نهائيًا من المكتبة والتخزين؟'))return;
    try{await api('/api/files/'+encodeURIComponent(id),{method:'DELETE'});await loadLibrary();}
    catch(err){alert(err.message||'تعذر حذف الملف.');}
  }
  async function deleteVideo(id) {
    const video=libraryVideos.find(x=>String(x.id)===String(id));
    if(!confirm('هل تريد حذف الفيديو "'+(video?.title||'')+'" وصورته المصغرة نهائيًا؟'))return;
    try{await api('/api/videos/'+encodeURIComponent(id),{method:'DELETE'});await loadLibrary();}
    catch(err){alert(err.message||'تعذر حذف الفيديو.');}
  }
  async function uploadAdminAnnouncementImage(file) {
    if(!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size<1 || file.size>5*1024*1024) throw new Error('اختر صورة JPG أو PNG أو WEBP لا تتجاوز 5 ميجابايت.');
    const apiUrl=window.WBF_API || '';
    const r=await fetch(apiUrl+'/api/announcements/image',{method:'POST',headers:{Authorization:'Bearer '+getToken(),'Content-Type':file.type},body:file});
    const d=await r.json().catch(()=>({}));
    if(!r.ok) throw new Error(d.error||'تعذر رفع صورة الإعلان');
    return d.image_id;
  }
  async function loadAdminAnnouncementImages(root) {
    if(!root)return;
    const apiUrl=window.WBF_CONFIG?.API_URL || window.WBF_CONFIG?.API || '';
    for(const img of root.querySelectorAll('[data-announcement-image]')) {
      if(img.dataset.loaded)continue;img.dataset.loaded='1';
      try { const r=await fetch(apiUrl+'/api/announcements/'+encodeURIComponent(img.dataset.announcementImage)+'/image',{headers:{Authorization:'Bearer '+getToken()}});if(!r.ok)throw new Error();img.src=URL.createObjectURL(await r.blob()); }
      catch { img.remove(); }
    }
  }
  let adminNotifications=[];
  const adminSeenKey='wbf_admin_seen';
  async function refreshAdminNotifications() {
    if(!getToken())return;
    try {
      const ad=await api('/api/announcements?class_id=all');
      adminNotifications=(ad.announcements||[]).filter(x=>!x.image_url).map(x=>({...x,kind:'إعلان نصي',sortAt:x.created_at||''})).sort((a,b)=>String(b.sortAt).localeCompare(String(a.sortAt)));
      const latest=adminNotifications[0]?.id||adminNotifications[0]?.created_at||'';
      const seen=localStorage.getItem(adminSeenKey);
      const dot=$('adminBellDot');if(dot)dot.hidden=!(latest&&latest!==seen);
      const list=$('adminNotificationList');
      if(list)list.innerHTML=adminNotifications.length?adminNotifications.map(n=>'<article class="admin-notice-card admin-alert"><small>'+esc(n.kind)+'</small><b>'+esc(n.title||'')+'</b><p class="admin-notice-body">'+esc(n.body||'')+'</p><small class="admin-notice-meta">'+esc(n.sender_name||'')+' · '+esc(n.created_at||'')+'</small></article>').join(''):'<p class="muted">لا توجد إعلانات نصية حاليًا.</p>';
    } catch(err) { const list=$('adminNotificationList');if(list)list.textContent='تعذر تحميل الإعلانات: '+err.message; }
  }
  function toggleAdminNotifications() {
    const panel=$('adminNotificationPanel');if(!panel)return;panel.hidden=!panel.hidden;
    if(!panel.hidden){const latest=adminNotifications[0]?.id||adminNotifications[0]?.created_at||'';if(latest)localStorage.setItem(adminSeenKey,latest);const dot=$('adminBellDot');if(dot)dot.hidden=true;}
  }
  async function loadAdminImageAds() {
    const area=$('adminImageAds');if(!area)return;
    try {
      const d=await api('/api/announcements?class_id=all'),rows=(d.announcements||[]).filter(x=>x.image_url).slice(0,8);
      area.innerHTML=rows.length?rows.map(x=>'<article class="admin-image-ad"><img data-announcement-image="'+esc(x.id)+'" alt="صورة إعلان" loading="lazy"><div><b>'+esc(x.title||'إعلان مصوّر')+'</b><small>'+esc(x.sender_name||'مستخدم')+' · '+esc(x.created_at||'')+'</small></div></article>').join(''):'<p class="muted">لا توجد إعلانات مصوّرة حاليًا.</p>';
      await loadAdminAnnouncementImages(area);
    } catch(err) { area.textContent=err.message; }
  }
  async function announcementsView() {
    $('view').innerHTML = `<section class="card">
      <div class="section-head"><h2>نشر إعلان جديد</h2><span class="section-kicker">NEW ANNOUNCEMENT</span></div>
      <form id="announcementForm">
        <div class="form-grid">
          <div><label for="aClass">النطاق</label><select id="aClass"><option value="all">كل مستخدمي المنظومة</option>${CLASS_OPTIONS}</select></div>
          <div><label for="aTitle">عنوان الإعلان</label><input id="aTitle" maxlength="160"></div>
          <div class="full"><label for="aBody">نص الإعلان</label><textarea id="aBody" rows="4" maxlength="5000"></textarea></div>
          <div class="full"><label for="aImage">صورة البوستر (اختياري · حتى 5 ميجابايت)</label><input id="aImage" type="file" accept="image/jpeg,image/png,image/webp"></div>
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
      const button=$('publishAnnouncement');button.disabled=true;notice($('aMsg'),'جارٍ نشر الإعلان...');
      try {
        const title=$('aTitle').value.trim(),body=$('aBody').value.trim(),file=$('aImage').files?.[0];
        if(!title&&!body&&!file)throw new Error('اكتب نص الإعلان أو أرفق صورة.');
        const image_id=file?await uploadAdminAnnouncementImage(file):null;
        await api('/api/announcements',{method:'POST',body:JSON.stringify({class_id:$('aClass').value,title,body,image_id})});
        $('announcementForm').reset();notice($('aMsg'),'تم نشر الإعلان باسم قائد المنظومة.','ok');$('aFilter').value=$('aClass').value;await loadAnnouncements();
      } catch(err) { notice($('aMsg'),err.message,'error'); }
      finally { button.disabled=false; }
    });
    $('refreshAnnouncements').addEventListener('click',loadAnnouncements);
    $('aFilter').addEventListener('change',loadAnnouncements);
    await loadAnnouncements();
  }
  async function loadAnnouncements() {
    const list=$('announcementList');if(!list)return;list.className='empty-state';list.textContent='جارٍ تحميل الإعلانات...';
    try {
      const cls=$('aFilter').value,d=await api('/api/announcements?class_id='+encodeURIComponent(cls)),rows=Array.isArray(d.announcements)?d.announcements:[];
      if(!rows.length){list.textContent='لا توجد إعلانات منشورة لهذا الاختيار.';return;}
      list.className='';
      list.innerHTML=rows.map(item=>'<article class="admin-notice-card">'+(item.image_url?'<img class="admin-announcement-poster" data-announcement-image="'+esc(item.id)+'" alt="صورة الإعلان" loading="lazy">':'')+'<div class="section-head"><b>'+esc(item.title||'إعلان')+'</b><span class="badge">'+(item.class_id==='all'?'كل مستخدمي WBF':'فصل '+esc(className(item.class_id)))+'</span></div><p class="admin-notice-body">'+esc(item.body||'').replace(/\\n/g,'<br>')+'</p><div class="admin-notice-meta">'+esc(item.sender_name||'قائد المنظومة')+' · '+esc(item.created_at||'')+'</div>'+'<div class="row-actions"><button type="button" class="danger" data-delete-announcement="'+esc(item.id)+'">حذف الإعلان</button></div>'+'</article>').join('');
      await loadAdminAnnouncementImages(list);
      list.querySelectorAll('[data-delete-announcement]').forEach(btn=>btn.addEventListener('click',()=>deleteAnnouncement(btn.dataset.deleteAnnouncement)));
    } catch(err) { list.textContent=err.message;list.className='empty-state error-text'; }
  }
  async function deleteAnnouncement(id) {
    if(!confirm('هل تريد حذف هذا الإعلان نهائيًا؟ بصفتك قائد المنظومة يمكنك حذف إعلان أي مستخدم.'))return;
    try { await api('/api/announcements/'+encodeURIComponent(id),{method:'DELETE'});await loadAnnouncements();notice($('aMsg'),'تم حذف الإعلان.','ok'); }
    catch(err) { alert(err.message||'تعذر حذف الإعلان.'); }
  }
  function disabledView(name) { const labels={upload:'رفع الملفات',library:'مكتبة الملفات',announcements:'الإعلانات'}; $('view').innerHTML=`<section class="card"><div class="section-head"><h2>${labels[name]}</h2><span class="badge red">متوقف مؤقتًا</span></div><div class="disabled-panel"><strong>هذا القسم غير متاح حاليًا</strong><p class="muted">تم إبقاء القسم معطّلًا حسب خطة تشغيل WBF الحالية. لم نحذف بياناته أو مساراته من الخادم.</p></div></section>`; }
  function playAdminSound(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=window.__wbfAudioCtx||(window.__wbfAudioCtx=new C());if(ctx.state==='suspended')ctx.resume();const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;osc.type='sine';osc.frequency.setValueAtTime(470,now);osc.frequency.exponentialRampToValueAtTime(350,now+.08);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.1);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+.11);}catch(e){}}
  document.addEventListener('click',e=>{if(e.target.closest('button,.nav-item,.logout-btn'))playAdminSound();});
  $('loginForm').addEventListener('submit',async e=>{e.preventDefault();const button=$('loginBtn');button.disabled=true;notice($('loginMsg'),'جارٍ التحقق من كلمة المرور...');try{const d=await api('/api/login',{method:'POST',body:JSON.stringify({role:'admin',password:$('adminPass').value})});if(!d.token||d.role!=='admin')throw new Error('استجابة تسجيل الدخول غير مكتملة');setSession(d);currentView='summary';showPanel();}catch(err){notice($('loginMsg'),err.message,'error');}finally{button.disabled=false;}});
  $('logout').addEventListener('click',()=>{clearInterval(window.adminNotificationTimer);clearSession();showLogin();$('adminPass').value='';});
  const adminSidebar=document.querySelector('.sidebar');
  const adminShade=$('adminSideShade');
  const closeAdminMenu=()=>{adminSidebar?.classList.remove('mobile-open');adminShade?.classList.remove('show');};
  $('adminMenuToggle')?.addEventListener('click',()=>{adminSidebar?.classList.toggle('mobile-open');adminShade?.classList.toggle('show');});
  adminShade?.addEventListener('click',closeAdminMenu);
  $('adminBell')?.addEventListener('click',toggleAdminNotifications); $('adminBellClose')?.addEventListener('click',toggleAdminNotifications);
  $('mainNav').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){render(b.dataset.view);closeAdminMenu();}});

  // Fail closed: every fresh page load starts at the password screen.
  // The dashboard is revealed only after /api/login returns a valid admin token.
  clearSession();
  showLogin();
})();