/*!
 * account.js —— 本机档案（可选登录 + 病例保存）
 * ------------------------------------------------------------------
 * 纯前端实现，不联网、不上传。数据全部存在本机浏览器 localStorage。
 * 说明：这里的“登录”是本地档案锁，不是安全认证——同一台电脑、同一浏览器
 *       才能看到自己的病例；清除浏览器数据会一并清除。真实患者信息请勿
 *       跨设备同步，如需多人跨设备共用，须改用院内网后端方案。
 * 不登录（访客模式）时，全部筛查、复制、打印功能与之前完全一致。
 */
(function () {
  'use strict';

  var K_USERS = 'beers2023.auth.users';
  var K_SESS = 'beers2023.auth.session';
  var K_CASES = 'beers2023.auth.cases';
  var MAX_CASES = 200;

  var APP = window.BeersApp || null;
  var session = null;   /* 当前登录用户名 */
  var toastT = null;

  /* ---------------- 存储 ---------------- */
  function readJSON(k, def) {
    try {
      var raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : def;
    } catch (e) { return def; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { toast('本机存储写入失败（空间已满或被禁用）'); return false; }
  }
  function users() { return readJSON(K_USERS, {}); }
  function casesAll() { return readJSON(K_CASES, {}); }
  function myCases() {
    var all = casesAll();
    return (session && all[session]) ? all[session] : [];
  }
  function saveMyCases(arr) {
    var all = casesAll();
    if (!session) return false;
    all[session] = arr;
    return writeJSON(K_CASES, all);
  }

  /* ---------------- 口令哈希 ---------------- */
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('00' + b.toString(16)).slice(-2);
    }).join('');
  }
  /* file:// 等非安全上下文没有 crypto.subtle，退化为本地散列，仅作便利锁 */
  function fallbackHash(str) {
    var h1 = 0x811c9dc5, h2 = 0x9e3779b9, i;
    for (i = 0; i < str.length; i++) {
      h1 ^= str.charCodeAt(i); h1 = Math.imul(h1, 16777619) >>> 0;
      h2 = (Math.imul(h2 ^ str.charCodeAt(i), 2246822519) >>> 0);
    }
    return ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8) +
      ('00000000' + (h1 ^ h2).toString(16)).slice(-8) + 'x' + str.length;
  }
  function hashAsync(str) {
    if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
      try {
        return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(hex);
      } catch (e) { /* 落到下面 */ }
    }
    return Promise.resolve(fallbackHash(str));
  }
  function randSalt() {
    var s = '';
    if (window.crypto && window.crypto.getRandomValues) {
      var b = new Uint8Array(8);
      window.crypto.getRandomValues(b);
      s = hex(b.buffer);
    } else {
      s = Math.random().toString(36).slice(2, 10);
    }
    return s;
  }

  /* ---------------- 小工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function $(sel) { return document.querySelector(sel); }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }
  function fmtTime(ts) {
    var d = new Date(ts);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  /* ---------------- 样式 ---------------- */
  var CSS = ''
    + '.acct-btn{font:inherit;font-size:13px;color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:4px 13px;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}'
    + '.acct-btn:hover{background:rgba(255,255,255,.24)}'
    + '.acct-btn b{font-weight:600}'
    + '.acct-btn .dot-ok{width:6px;height:6px;border-radius:50%;background:#8ef0c0}'
    + '.acct-modal{position:fixed;inset:0;background:rgba(40,10,20,.45);display:flex;align-items:center;justify-content:center;z-index:120;padding:18px}'
    + '.acct-modal[hidden]{display:none !important}'
    + '.acct-card{background:#fff;border-radius:16px;width:100%;max-width:520px;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.28);overflow:hidden}'
    + '.acct-head{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid #f0e3e8;background:linear-gradient(135deg,#fdf3f6,#fff)}'
    + '.acct-head h3{margin:0;font-size:16px;color:#8f1636;flex:1}'
    + '.acct-x{border:0;background:transparent;font-size:18px;color:#9b7a83;cursor:pointer;line-height:1;padding:4px 6px;border-radius:6px}'
    + '.acct-x:hover{background:#fbe4ea;color:#8f1636}'
    + '.acct-body{padding:18px 20px;overflow:auto}'
    + '.acct-tabs{display:flex;gap:8px;margin-bottom:14px}'
    + '.acct-tab{flex:1;font:inherit;font-size:13px;padding:8px 0;border-radius:8px;border:1px solid #e6dade;background:#fff;color:#6a5a60;cursor:pointer}'
    + '.acct-tab.on{background:#fbe4ea;border-color:#e3aabd;color:#8f1636;font-weight:600}'
    + '.acct-field{margin-bottom:11px}'
    + '.acct-field label{display:block;font-size:12px;color:#7d6a70;margin-bottom:4px}'
    + '.acct-field input{width:100%;min-width:0;font:inherit;font-size:14px;padding:9px 11px;border:1px solid #e3d7db;border-radius:8px;background:#fff;color:#17202e}'
    + '.acct-field input:focus{outline:0;border-color:#b3264a;box-shadow:0 0 0 3px rgba(179,38,74,.12)}'
    + '.acct-hint{font-size:11.5px;color:#8d7c82;line-height:1.6;margin:10px 0 0}'
    + '.acct-warn{font-size:11.5px;color:#8a5a12;background:#fdf4e3;border:1px dashed #eeddb9;border-radius:8px;padding:9px 11px;margin-top:12px;line-height:1.6}'
    + '.acct-primary{width:100%;font:inherit;font-size:14px;font-weight:600;padding:10px 0;border-radius:9px;border:0;background:#8f1636;color:#fff;cursor:pointer;margin-top:6px}'
    + '.acct-primary:hover{background:#a01a3e}'
    + '.acct-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}'
    + '.acct-row button{font:inherit;font-size:12.5px;padding:7px 12px;border-radius:8px;border:1px solid #e3d7db;background:#fdfbfc;color:#5d4a51;cursor:pointer}'
    + '.acct-row button:hover{background:#fbe4ea;border-color:#e3aabd;color:#8f1636}'
    + '.acct-row button.solid{background:#8f1636;border-color:#8f1636;color:#fff}'
    + '.acct-row button.solid:hover{background:#a01a3e}'
    + '.acct-me{display:flex;align-items:center;gap:9px;font-size:13px;color:#4a3b41;margin-bottom:12px}'
    + '.acct-ava{width:26px;height:26px;border-radius:50%;background:#fbe4ea;color:#8f1636;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}'
    + '.acct-list{border:1px solid #f0e3e8;border-radius:10px;overflow:hidden}'
    + '.acct-item{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid #f6edf0;font-size:12.5px}'
    + '.acct-item:last-child{border-bottom:0}'
    + '.acct-item .t{flex:1;min-width:0}'
    + '.acct-item .t b{display:block;font-size:13px;color:#2c2024;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.acct-item .t span{color:#8d7c82;font-size:11.5px}'
    + '.acct-item button{font:inherit;font-size:11.5px;padding:4px 9px;border-radius:6px;border:1px solid #e3d7db;background:#fff;color:#6a5a60;cursor:pointer;flex:none}'
    + '.acct-item button.load{background:#8f1636;border-color:#8f1636;color:#fff}'
    + '.acct-item button:hover{opacity:.86}'
    + '.acct-empty{font-size:12.5px;color:#8d7c82;text-align:center;padding:22px 10px}'
    + '.acct-foot{font-size:11px;color:#a39097;line-height:1.6;margin-top:14px;padding-top:12px;border-top:1px dashed #f0e3e8}';

  /* ---------------- DOM ---------------- */
  function build() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    var modal = document.createElement('div');
    modal.className = 'acct-modal';
    modal.id = 'acctModal';
    modal.hidden = true;
    modal.innerHTML = '<div class="acct-card">' +
      '<div class="acct-head"><h3 id="acctTitle">本机档案</h3>' +
      '<button class="acct-x" type="button" id="acctClose" title="关闭">✕</button></div>' +
      '<div class="acct-body" id="acctBody"></div></div>';
    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.getElementById('acctClose').addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

    /* 顶栏按钮 */
    var host = document.querySelector('.tb-actions') || document.querySelector('.topbar');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'acct-btn';
    btn.id = 'acctBtn';
    btn.addEventListener('click', openModal);
    host.appendChild(btn);

    /* 左侧保存病例按钮 */
    var btns = document.querySelector('.btns');
    if (btns) {
      var sv = document.createElement('button');
      sv.type = 'button';
      sv.className = 'btn btn-ghost';
      sv.id = 'btnSaveCase';
      sv.textContent = '保存病例';
      sv.addEventListener('click', function () {
        if (!session) {
          openModal();
          toast('请先登录本机档案，再保存病例');
          return;
        }
        saveCase();
        openModal();
      });
      btns.appendChild(sv);
    }
    paintTop();
  }

  function paintTop() {
    var btn = document.getElementById('acctBtn');
    if (!btn) return;
    if (session) {
      btn.innerHTML = '<span class="dot-ok"></span>档案：<b>' + esc(session) + '</b>';
    } else {
      btn.innerHTML = '登录 / 本机档案';
    }
  }

  function openModal() {
    document.getElementById('acctModal').hidden = false;
    render();
  }
  function closeModal() {
    document.getElementById('acctModal').hidden = true;
  }

  /* ---------------- 视图 ---------------- */
  function render() {
    var body = document.getElementById('acctBody');
    var title = document.getElementById('acctTitle');
    if (session) {
      title.textContent = '本机档案 · ' + session;
      body.innerHTML = viewLoggedIn();
      bindLoggedIn();
    } else {
      title.textContent = '登录 / 注册本机档案';
      body.innerHTML = viewAuth();
      bindAuth();
    }
  }

  function viewAuth() {
    return '<div class="acct-tabs">' +
      '<button class="acct-tab on" type="button" data-mode="login">登录</button>' +
      '<button class="acct-tab" type="button" data-mode="reg">新建档案</button>' +
      '</div>' +
      '<div class="acct-field"><label>用户名</label><input id="acctUser" autocomplete="off" placeholder="如：zhaochy" maxlength="24"></div>' +
      '<div class="acct-field"><label>密码</label><input id="acctPass" type="password" placeholder="至少 4 位" maxlength="64"></div>' +
      '<div class="acct-field" id="acctPass2Wrap" style="display:none"><label>确认密码</label><input id="acctPass2" type="password" maxlength="64"></div>' +
      '<button class="acct-primary" type="button" id="acctGo">登录</button>' +
      '<p class="acct-hint">不登录也能正常筛查、复制与打印；登录只是为了把病例按人分开存在本机。</p>' +
      '<div class="acct-warn"><b>数据只在本机：</b>用户名、口令摘要与病例全部保存在本浏览器（localStorage），不上传任何服务器。换设备或清除浏览器数据后不可恢复，请用“导出”备份。</div>' +
      '<p class="acct-foot">说明：这是本地档案锁，不是安全认证；共用电脑时请各自退出登录。真实患者信息请勿跨设备同步。</p>';
  }

  function bindAuth() {
    var mode = 'login';
    var tabs = document.querySelectorAll('.acct-tab');
    function setMode(m) {
      mode = m;
      tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-mode') === m); });
      document.getElementById('acctPass2Wrap').style.display = (m === 'reg') ? '' : 'none';
      document.getElementById('acctGo').textContent = (m === 'reg') ? '创建并登录' : '登录';
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { setMode(t.getAttribute('data-mode')); });
    });
    document.getElementById('acctGo').addEventListener('click', function () {
      var u = (document.getElementById('acctUser').value || '').trim();
      var p = document.getElementById('acctPass').value || '';
      if (!u) { toast('请输入用户名'); return; }
      if (u.length > 24) { toast('用户名过长'); return; }
      if (p.length < 4) { toast('密码至少 4 位'); return; }
      if (mode === 'reg') {
        var p2 = document.getElementById('acctPass2').value || '';
        if (p !== p2) { toast('两次输入的密码不一致'); return; }
        register(u, p);
      } else {
        login(u, p);
      }
    });
    document.getElementById('acctPass').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') document.getElementById('acctGo').click();
    });
  }

  function viewLoggedIn() {
    var list = myCases().slice().sort(function (a, b) { return b.at - a.at; });
    var html = '<div class="acct-me"><span class="acct-ava">' + esc(session.slice(0, 1).toUpperCase()) + '</span>' +
      '<span>已登录：<b>' + esc(session) + '</b>　共 ' + list.length + ' 份病例</span></div>' +
      '<div class="acct-row">' +
      '<button class="solid" type="button" id="acctSaveCase">保存当前病例</button>' +
      '<button type="button" id="acctExport">导出全部</button>' +
      '<button type="button" id="acctImport">导入</button>' +
      '<button type="button" id="acctLogout">退出登录</button>' +
      '</div>';

    if (!list.length) {
      html += '<div class="acct-list"><div class="acct-empty">还没有保存的病例。<br>在左侧录入患者与用药，点击“保存当前病例”。</div></div>';
    } else {
      html += '<div class="acct-list">';
      list.forEach(function (c) {
        html += '<div class="acct-item" data-id="' + esc(c.id) + '">' +
          '<div class="t"><b>' + esc(c.title) + '</b><span>' + fmtTime(c.at) + (c.note ? ' · ' + esc(c.note) : '') + '</span></div>' +
          '<button class="load" type="button" data-act="load">载入</button>' +
          '<button type="button" data-act="del">删除</button>' +
          '</div>';
      });
      html += '</div>';
    }
    html += '<p class="acct-foot">下载的 JSON 含患者信息，请按院内规定保管，勿放微信或公共网盘。</p>';
    return html;
  }

  function bindLoggedIn() {
    document.getElementById('acctSaveCase').addEventListener('click', function () { saveCase(); render(); });
    document.getElementById('acctLogout').addEventListener('click', logout);
    document.getElementById('acctExport').addEventListener('click', exportAll);
    document.getElementById('acctImport').addEventListener('click', importFile);

    document.querySelectorAll('.acct-item button').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.parentNode.getAttribute('data-id');
        if (b.getAttribute('data-act') === 'load') loadCase(id);
        else if (b.getAttribute('data-act') === 'del') delCase(id);
      });
    });
  }

  /* ---------------- 账号 ---------------- */
  function register(u, p) {
    var all = users();
    if (all[u]) { toast('该用户名已存在，请直接登录'); return; }
    var salt = randSalt();
    hashAsync(salt + '|' + p).then(function (h) {
      all = users();
      all[u] = { salt: salt, hash: h, at: Date.now() };
      writeJSON(K_USERS, all);
      setSession(u);
      toast('档案已创建：' + u);
      render();
    });
  }

  function login(u, p) {
    var all = users();
    var rec = all[u];
    if (!rec) { toast('没有这个档案，请先“新建档案”'); return; }
    hashAsync(rec.salt + '|' + p).then(function (h) {
      if (h !== rec.hash) { toast('密码不正确'); return; }
      setSession(u);
      toast('已登录：' + u);
      render();
    });
  }

  function setSession(u) {
    session = u;
    try { localStorage.setItem(K_SESS, u); } catch (e) { }
    paintTop();
  }

  function logout() {
    session = null;
    try { localStorage.removeItem(K_SESS); } catch (e) { }
    paintTop();
    closeModal();
    toast('已退出登录，仍可继续筛查与打印');
  }

  /* ---------------- 病例 ---------------- */
  function saveCase() {
    if (!APP) { toast('页面未就绪'); return; }
    if (!APP.hasData()) { toast('请先录入患者信息或选择药物'); return; }
    var arr = myCases();
    if (arr.length >= MAX_CASES) { toast('本机病例已达 ' + MAX_CASES + ' 份，请先导出后清理'); return; }
    var snap = APP.snapshot();
    var title = APP.title();
    /* 同一天、同标题的重复保存：覆盖最近一条，避免误存出一堆重复 */
    var dup = arr.filter(function (c) { return c.title === title; })[0];
    if (dup) {
      dup.data = snap; dup.at = Date.now();
      toast('已更新同名病例：' + title);
    } else {
      arr.push({ id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: title, at: Date.now(), data: snap });
      toast('已保存：' + title);
    }
    saveMyCases(arr);
  }

  function loadCase(id) {
    var c = myCases().filter(function (x) { return x.id === id; })[0];
    if (!c || !APP) return;
    APP.restore(c.data);
    closeModal();
    APP.toast('已载入：' + c.title);
  }

  function delCase(id) {
    var c = myCases().filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    if (!window.confirm('删除病例“' + c.title + '”？此操作不可恢复。')) return;
    saveMyCases(myCases().filter(function (x) { return x.id !== id; }));
    toast('已删除');
    render();
  }

  function exportAll() {
    var arr = myCases();
    var payload = { tool: 'Beers2023-老年用药风险筛查', user: session, exportedAt: new Date().toISOString(), cases: arr };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'beers病例-' + session + '-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
  }

  function importFile() {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var o = JSON.parse(r.result);
          var incoming = (o && o.cases) ? o.cases : null;
          if (!incoming || !incoming.length) { toast('文件里没有可导入的病例'); return; }
          var arr = myCases();
          var n = 0;
          incoming.forEach(function (c) {
            if (!c || !c.data) return;
            arr.push({
              id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
              title: (c.title || '导入病例'), at: c.at || Date.now(), data: c.data
            });
            n++;
          });
          saveMyCases(arr);
          toast('已导入 ' + n + ' 份病例');
          render();
        } catch (e) { toast('文件格式不正确'); }
      };
      r.readAsText(f);
    });
    inp.click();
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    if (!APP) return;
    try { session = localStorage.getItem(K_SESS) || null; } catch (e) { session = null; }
    if (session && !users()[session]) session = null;
    build();
  }

  /* 供其他模块调用：当前登录用户名（未登录为 null）、打开登录弹窗 */
  window.BeersAccount = {
    user: function () { return session; },
    open: function (hint) { openModal(); if (hint) toast(hint); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
