(() => {
  'use strict';
  const API = String(window.WBF_API || '').replace(/\/$/, '');
  window.WBF = {
    getToken() { return localStorage.getItem('wbf_token') || ''; },
    async api(path, options = {}) {
      if (!API) throw new Error('رابط API غير مضبوط');
      const headers = { ...(options.headers || {}) };
      if (!(options.body instanceof FormData) && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
      const token = this.getToken();
      if (token) headers.Authorization = 'Bearer ' + token;
      let response;
      try { response = await fetch(API + path, { ...options, headers }); }
      catch { throw new Error('تعذر الاتصال بالخادم. تحقق من الإنترنت وحاول مرة أخرى.'); }
      let data = {};
      try { data = await response.json(); } catch { /* non-JSON response */ }
      if (!response.ok) throw new Error(data.error || ('فشل الطلب (' + response.status + ')'));
      return data;
    },
    setSession(data) {
      localStorage.setItem('wbf_token', data.token);
      localStorage.setItem('wbf_role', data.role || '');
      localStorage.setItem('wbf_name', data.name || 'WBF Maestro');
    },
    clearSession() {
      ['wbf_token','wbf_role','wbf_name','wbf_class','wbf_subject'].forEach(k => localStorage.removeItem(k));
    }
  };
})();
