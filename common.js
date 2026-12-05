(() => {
  'use strict';

  const API = String(window.WBF_API || '').replace(/\/$/, '');

  const WBF = {
    getToken() {
      return localStorage.getItem('wbf_token') || '';
    },

    async api(path, options = {}) {
      if (!API) throw new Error('رابط API غير مضبوط في config.js');

      const headers = { ...(options.headers || {}) };
      const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
      if (!isFormData && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
      }

      const token = WBF.getToken();
      if (token) headers.Authorization = 'Bearer ' + token;

      let response;
      try {
        response = await fetch(API + path, { ...options, headers });
      } catch (error) {
        throw new Error('تعذر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.');
      }

      let data = {};
      try { data = await response.json(); } catch (_) {}
      if (!response.ok) {
        throw new Error(data.error || ('فشل الطلب (' + response.status + ')'));
      }
      return data;
    },

    setSession(data) {
      localStorage.setItem('wbf_token', data.token || '');
      localStorage.setItem('wbf_role', data.role || '');
      localStorage.setItem('wbf_name', data.name || data.display_name || 'WBF Maestro');
      if (data.class_id != null) localStorage.setItem('wbf_class', data.class_id);
      if (data.subject != null) localStorage.setItem('wbf_subject', data.subject);
    },

    clearSession() {
      ['wbf_token', 'wbf_role', 'wbf_name', 'wbf_class', 'wbf_subject']
        .forEach(key => localStorage.removeItem(key));
    }
  };

  // New interface used by the rebuilt Maestro app.js.
  window.WBF = WBF;

  // Backward-compatible globals used by the previous Maestro app.js.
  window.api = (path, options) => WBF.api(path, options);
  window.getToken = () => WBF.getToken();
  window.setSession = data => WBF.setSession(data);
  window.logout = () => {
    WBF.clearSession();
    window.location.reload();
  };
  window.msg = (element, text, good = false) => {
    if (!element) return;
    element.textContent = text;
    element.className = 'message ' + (good ? 'ok' : 'error');
  };
})();
