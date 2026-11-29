const API=window.WBF_API;function getToken(){return localStorage.getItem('wbf_token')||''}
async function api(path,opts={}){const headers={'Content-Type':'application/json',...(opts.headers||{})};if(getToken())headers.Authorization='Bearer '+getToken();const r=await fetch(API+path,{...opts,headers});let d={};try{d=await r.json()}catch{}if(!r.ok)throw Error(d.error||'تعذر الاتصال بالخادم');return d;}
function setSession(d){localStorage.setItem('wbf_token',d.token);localStorage.setItem('wbf_role',d.role);localStorage.setItem('wbf_name',d.name||'');localStorage.setItem('wbf_class',d.class_id||'');localStorage.setItem('wbf_subject',d.subject||'');}
function logout(){['wbf_token','wbf_role','wbf_name','wbf_class','wbf_subject'].forEach(k=>localStorage.removeItem(k));location.reload()}
function msg(el,text,good=false){el.textContent=text;el.className='message '+(good?'ok':'error')}
