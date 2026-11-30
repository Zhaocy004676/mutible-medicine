/*!
 * export.js —— 输出《老年多重用药评估表》Word
 * ------------------------------------------------------------------
 * 依赖：app.js 的 window.BeersApp、account.js 的 window.BeersAccount、
 *       docx.js 的 window.BeersDocx。
 * 规则：必须登录本机档案才能使用；未登录时引导登录，其余功能不受影响。
 *       “用药建议及反馈”列按用户要求留空，供药师手写。
 */
(function () {
  'use strict';

  var APP = null, ACC = null, DX = null;
  var stash = null;          /* 当前弹窗录入内容，便于再次打开时保留 */

  function $(s, r) { return (r || document).querySelector(s); }
  function toast(m) { if (APP && APP.toast) APP.toast(m); }

  var CSS = ''
    + '.ex-modal{position:fixed;inset:0;background:rgba(40,10,20,.45);display:flex;align-items:center;justify-content:center;z-index:130;padding:16px}'
    + '.ex-modal[hidden]{display:none !important}'
    + '.ex-card{background:#fff;border-radius:14px;width:100%;max-width:760px;max-height:92vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(60,10,25,.28)}'
    + '.ex-head{display:flex;align-items:center;gap:10px;padding:15px 20px 12px;border-bottom:1px solid #f2e2e8}'
    + '.ex-head h3{margin:0;font-size:15.5px;color:#5b1626;font-weight:800}'
    + '.ex-head .ex-x{margin-left:auto;border:0;background:none;font-size:17px;color:#9b8690;cursor:pointer;line-height:1}'
    + '.ex-body{padding:14px 20px;overflow:auto}'
    + '.ex-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px 12px}'
    + '.ex-field{min-width:0}'
    + '.ex-field label{display:block;font-size:11.5px;color:#7c6670;margin-bottom:4px;font-weight:700}'
    + '.ex-field label i{color:#b3264a;font-style:normal;margin-left:2px}'
    + '.ex-field input{width:100%;min-width:0;font:inherit;font-size:13px;padding:7px 9px;border:1px solid #e6d3da;border-radius:7px;background:#fff;color:#3a2a30;box-sizing:border-box}'
    + '.ex-field input:focus{outline:none;border-color:#b3264a;box-shadow:0 0 0 3px rgba(179,38,74,.1)}'
    + '.ex-field input.bad{border-color:#c81e3b;background:#fdf0f2}'
    + '.ex-static{font-size:13px;padding:7px 9px;color:#5d4950;background:#faf3f5;border:1px dashed #ecd8df;border-radius:7px}'
    + '.ex-sub{display:flex;align-items:center;gap:8px;margin:16px 0 8px}'
    + '.ex-sub b{font-size:12.5px;color:#5b1626}'
    + '.ex-sub span{font-size:11.5px;color:#9b8690}'
    + '.ex-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:2px}'
    + '.ex-tbl{width:100%;border-collapse:collapse;font-size:12px}'
    + '.ex-tbl th{background:#f8ecef;color:#6b4149;font-weight:700;padding:6px 5px;border:1px solid #ecd8df;font-size:11.5px;white-space:nowrap}'
    + '.ex-tbl td{border:1px solid #f0e0e6;padding:3px 4px;vertical-align:middle}'
    + '.ex-tbl td.nm{font-size:12px;color:#3a2a30;padding-left:7px;white-space:nowrap;position:sticky;left:0;background:#fff;z-index:1}'
    + '.ex-tbl th:first-child{position:sticky;left:0;z-index:2}'
    + '.ex-tbl input{width:100%;min-width:0;font:inherit;font-size:12px;padding:5px 6px;border:1px solid transparent;border-radius:5px;background:#fcfafb;box-sizing:border-box}'
    + '.ex-tbl input:hover{border-color:#eddae1}'
    + '.ex-tbl input:focus{outline:none;background:#fff;border-color:#b3264a;box-shadow:0 0 0 2px rgba(179,38,74,.1)}'
    + '.ex-tbl input.bad{background:#fdf0f2;border-color:#c81e3b}'
    + '.ex-tbl th.req::after{content:" *";color:#b3264a}'
    + '.ex-chk{display:flex;gap:8px;align-items:flex-start;margin:12px 0 0;padding:9px 11px;border:1px solid #e6d3da;border-radius:8px;background:#fdf7f9;font-size:12px;color:#6a5a60;line-height:1.6;cursor:pointer}'
    + '.ex-chk input{margin-top:2px;flex:none;accent-color:#8f1636}'
    + '.ex-chk b{color:#8f1636}'
    + '.ex-note{font-size:11.5px;color:#9b8690;line-height:1.65;margin-top:12px;background:#fdf8f9;border-left:3px solid #f0d3dc;padding:8px 10px;border-radius:0 6px 6px 0}'
    + '.ex-foot{display:flex;gap:9px;justify-content:flex-end;padding:12px 20px 16px;border-top:1px solid #f2e2e8}'
    + '.ex-foot button{font:inherit;font-size:13px;padding:9px 16px;border-radius:8px;cursor:pointer;border:1px solid #e6d3da;background:#fff;color:#6a5a60}'
    + '.ex-foot button.go{background:#8f1636;border-color:#8f1636;color:#fff;font-weight:700}'
    + '.ex-foot button.go:hover{background:#a51d40}'
    + '@media (max-width:620px){.ex-grid{grid-template-columns:1fr 1fr}.ex-card{max-height:96vh}'
    + '.ex-tbl{min-width:540px}.ex-tbl td.nm{font-size:11.5px;padding-left:5px}}';

  /* ---------------- DOM ---------------- */
  function buildModal() {
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    var m = document.createElement('div');
    m.className = 'ex-modal';
    m.id = 'exModal';
    m.hidden = true;
    m.innerHTML = '<div class="ex-card">' +
      '<div class="ex-head"><h3>输出《老年多重用药评估表》</h3>' +
      '<button class="ex-x" type="button" id="exClose" title="关闭">✕</button></div>' +
      '<div class="ex-body">' +
      '<div class="ex-grid" id="exGrid"></div>' +
      '<label class="ex-chk"><input type="checkbox" id="exFillAdvice" checked>' +
      '<span>「用药建议及反馈」列自动填入<b>药学干预 + 药学监护 + 可替换药物</b>（「反馈」仍留空供手写）</span></label>' +
      '<div class="ex-sub"><b>三、医嘱单</b><span id="exDrugHint"></span></div>' +
      '<div class="ex-scroll"><table class="ex-tbl" id="exDrugTbl"></table></div>' +
      '<div class="ex-note">评估日期、诊断、性别、筛查结论等由当前页面自动生成。星级 ● 为必填项。' +
      '监护与替代内容参考说明书与共识整理，页内已标注“非原文”。</div>' +
      '</div>' +
      '<div class="ex-foot"><button type="button" id="exCancel">取消</button>' +
      '<button type="button" class="go" id="exGo">生成 Word</button></div>' +
      '</div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    $('#exClose').addEventListener('click', close);
    $('#exCancel').addEventListener('click', close);
    $('#exGo').addEventListener('click', generate);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !m.hidden) close();
    });
  }

  function addButton() {
    var btns = document.querySelector('.btns');
    if (!btns) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn-ghost';
    b.id = 'btnExportForm';
    b.textContent = '输出评估表';
    b.addEventListener('click', open);
    btns.appendChild(b);
  }

  /* ---------------- 打开 / 关闭 ---------------- */
  function open() {
    if (!ACC || !ACC.user()) {
      ACC && ACC.open();
      toast('输出评估表需先登录本机档案（筛查与打印不受影响）');
      return;
    }
    var drugs = APP.drugList();
    if (!drugs.length) { toast('请先选择在用药物，再输出评估表'); return; }
    if (!APP.evaluated()) APP.evaluateNow();

    if (!stash) {
      stash = {
        name: '', age: APP.snapshot().age || '', dept: '', bed: '', mrn: '',
        allergy: APP.snapshot().allergy || '', drugs: {}
      };
    }
    if (!stash.age && APP.snapshot().age) stash.age = APP.snapshot().age;
    if (!stash.allergy && APP.snapshot().allergy) stash.allergy = APP.snapshot().allergy;

    render();
    $('#exModal').hidden = false;
  }

  function close() { $('#exModal').hidden = true; }

  function render() {
    var snap = APP.snapshot();
    var sexLabel = ({ male: '男', female: '女' })[snap.sex] || '未填';

    var grid = '<div class="ex-field"><label>姓名<i>●</i></label><input id="exName" maxlength="20" placeholder="必填" value="' + esc(stash.name) + '"></div>' +
      '<div class="ex-field"><label>性别（自动）</label><div class="ex-static">' + sexLabel + '</div></div>' +
      '<div class="ex-field"><label>年龄（岁）<i>●</i></label><input id="exAge" type="number" min="0" max="120" placeholder="必填" value="' + esc(stash.age) + '"></div>' +
      '<div class="ex-field"><label>科室<i>●</i></label><input id="exDept" maxlength="30" placeholder="如 老年医学科" value="' + esc(stash.dept) + '"></div>' +
      '<div class="ex-field"><label>床号<i>●</i></label><input id="exBed" maxlength="16" placeholder="如 12-3" value="' + esc(stash.bed) + '"></div>' +
      '<div class="ex-field"><label>登记号<i>●</i></label><input id="exMrn" maxlength="30" placeholder="住院号 / 门诊号" value="' + esc(stash.mrn) + '"></div>' +
      '<div class="ex-field" style="grid-column:1/-1"><label>过敏史（选填，留空则表内留白）</label>' +
      '<input id="exAllergy" maxlength="80" placeholder="如 青霉素类过敏；无 → 填“否认”" value="' + esc(stash.allergy) + '"></div>';
    $('#exGrid').innerHTML = grid;

    var drugs = APP.drugList();
    $('#exDrugHint').textContent = '共 ' + drugs.length + ' 种，逐条填写疗程（剂量/频次/途径可留空；手机端可左右滑动）';
    var html = '<thead><tr><th style="width:36%">药品名称</th><th style="width:16%">剂量</th>' +
      '<th style="width:15%">频次</th><th style="width:16%">给药途径</th><th class="req" style="width:17%">疗程</th></tr></thead><tbody>';
    drugs.forEach(function (d, i) {
      var v = stash.drugs[d.id] || {};
      html += '<tr><td class="nm">' + esc(d.cn) + '</td>' +
        '<td><input data-i="' + i + '" data-k="dose" maxlength="20" placeholder="5 mg" value="' + esc(v.dose || '') + '"></td>' +
        '<td><input data-i="' + i + '" data-k="freq" maxlength="16" placeholder="qd" value="' + esc(v.freq || '') + '"></td>' +
        '<td><input data-i="' + i + '" data-k="route" maxlength="16" placeholder="口服" value="' + esc(v.route || '') + '"></td>' +
        '<td><input data-i="' + i + '" data-k="course" maxlength="24" placeholder="如 长期 / 14 天" value="' + esc(v.course || '') + '"></td></tr>';
    });
    $('#exDrugTbl').innerHTML = html + '</tbody>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------------- 校验 ---------------- */
  function collect() {
    var bad = [];
    function val(id) { var n = $('#' + id); return n ? n.value.trim() : ''; }
    var o = {
      name: val('exName'), age: val('exAge'), dept: val('exDept'),
      bed: val('exBed'), mrn: val('exMrn'), allergy: val('exAllergy')
    };
    [['exName', '姓名'], ['exAge', '年龄'], ['exDept', '科室'], ['exBed', '床号'], ['exMrn', '登记号']].forEach(function (p) {
      var n = $('#' + p[0]);
      if (!n.value.trim()) { n.classList.add('bad'); bad.push(p[1]); }
      else n.classList.remove('bad');
    });

    var drugs = APP.drugList();
    var rows = [];
    drugs.forEach(function (d, i) {
      var cell = { id: d.id, cn: d.cn, en: d.en };
      ['dose', 'freq', 'route', 'course'].forEach(function (k) { cell[k] = ''; });
      document.querySelectorAll('#exDrugTbl input[data-i="' + i + '"]').forEach(function (inp) {
        cell[inp.dataset.k] = inp.value.trim();
        if (inp.dataset.k === 'course') {
          if (!inp.value.trim()) { inp.classList.add('bad'); bad.push(d.cn + ' 的疗程'); }
          else inp.classList.remove('bad');
        }
      });
      rows.push(cell);
    });
    o.drugRows = rows;
    var fa = $('#exFillAdvice');
    o.fillAdvice = fa ? fa.checked : true;
    o.bad = bad;
    return o;
  }

  /* ---------------- 生成 Word ---------------- */
  function generate() {
    var o = collect();
    if (o.bad.length) {
      toast('请补全必填项：' + o.bad.slice(0, 3).join('、') + (o.bad.length > 3 ? ' 等 ' + o.bad.length + ' 项' : ''));
      return;
    }
    stash.name = o.name; stash.age = o.age; stash.dept = o.dept;
    stash.bed = o.bed; stash.mrn = o.mrn; stash.allergy = o.allergy;
    o.drugRows.forEach(function (r) { stash.drugs[r.id] = { dose: r.dose, freq: r.freq, route: r.route, course: r.course }; });

    var blob = DX.build(buildBody(o));
    var d = new Date();
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    DX.download(blob, '老年多重用药评估表_' + o.name.replace(/[\\/:*?"<>|\s]/g, '') + '_' + stamp + '.docx');
    close();
    toast('已生成评估表：请查看浏览器下载');
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var W_INFO = [3023, 3023, 3024];
  var W_DRUG = [2800, 1400, 1400, 1400, 2070];
  var W_EVAL = [2600, 4300, 2170];

  function buildBody(o) {
    var snap = APP.snapshot();
    var res = APP.result();
    var sexLabel = ({ male: '男', female: '女' })[snap.sex] || '—';
    var d = new Date();
    var dateStr = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
    var DXp = DX.para, T = DX.table, C = DX.cell, H = DX.h;

    var b = '';
    /* 标题 */
    b += DXp('老年多重用药综合评估', { align: 'center', b: true, sz: 36, font: '黑体', after: 80, line: 320 });
    b += DXp('评估日期：' + dateStr, { align: 'center', sz: 21, after: 200 });

    /* 一、基本信息 */
    b += H('一、基本信息');
    b += T([
      C('姓名：' + o.name, { w: W_INFO[0] }) + C('性别：' + sexLabel, { w: W_INFO[1] }) + C('年龄：' + o.age + ' 岁', { w: W_INFO[2] }),
      C('科室：' + o.dept, { w: W_INFO[0] }) + C('床号：' + o.bed, { w: W_INFO[1] }) + C('登记号：' + o.mrn, { w: W_INFO[2] })
    ], W_INFO);

    /* 二、疾病状态 */
    b += H('二、疾病状态');
    var dz = APP.diseaseLabels().slice();
    var dxFree = (APP.dxText() || '').trim();
    if (dxFree) dz.push(dxFree);
    b += DXp('诊断：' + (dz.length ? dz.join('、') : '（未填写）'), { sz: 21, after: 60 });
    b += DXp('过敏史：' + (o.allergy || '____________________'), { sz: 21, after: 100 });

    /* 三、医嘱单 */
    b += H('三、医嘱单');
    var rows = o.drugRows.map(function (r) {
      return C(r.cn, { w: W_DRUG[0], sz: 19 }) + C(r.dose, { w: W_DRUG[1], sz: 19 }) +
        C(r.freq, { w: W_DRUG[2], sz: 19 }) + C(r.route, { w: W_DRUG[3], sz: 19 }) + C(r.course, { w: W_DRUG[4], sz: 19 });
    });
    /* 不足 7 行时补空行，保持表单观感 */
    for (var i = o.drugRows.length; i < 7; i++) {
      rows.push(C('', { w: W_DRUG[0], sz: 19 }) + C('', { w: W_DRUG[1], sz: 19 }) +
        C('', { w: W_DRUG[2], sz: 19 }) + C('', { w: W_DRUG[3], sz: 19 }) + C('', { w: W_DRUG[4], sz: 19 }));
    }
    var hd = { b: true, align: 'center', fill: 'F6E8EC', sz: 19, keep: true };
    var head = C('药品名称', Object.assign({ w: W_DRUG[0] }, hd)) +
      C('剂量', Object.assign({ w: W_DRUG[1] }, hd)) +
      C('频次', Object.assign({ w: W_DRUG[2] }, hd)) +
      C('给药途径', Object.assign({ w: W_DRUG[3] }, hd)) +
      C('疗程', Object.assign({ w: W_DRUG[4] }, hd));
    b += T([head].concat(rows), W_DRUG);

    /* 四、多重用药综合评估表 */
    b += H('四、多重用药综合评估表');
    var buckets = bucketize(res, APP.allergy ? APP.allergy() : null);
    var W = o.fillAdvice ? [2350, 3500, 3220] : W_EVAL;
    var third = function (b) {
      return C(o.fillAdvice ? adviceText(b) : '', { w: W[2], sz: 17, valign: 'top' });
    };
    var evalRows = [
      C('□ 医嘱合理性\n（适应症、用法用量、给药途径等）', { w: W[0], sz: 19 }) +
      C(buckets.reason.text, { w: W[1], sz: 18, valign: 'top' }) + third(buckets.reason),
      C('□ 多重用药潜在风险评估\n（相互作用、潜在不适当用药等）', { w: W[0], sz: 19 }) +
      C(buckets.multi.text, { w: W[1], sz: 18, valign: 'top' }) + third(buckets.multi),
      C('□ 个体化评估\n（TDM、肝肾功能异常、特殊人群、患者偏好、依从性、其他）', { w: W[0], sz: 19 }) +
      C(buckets.indiv.text, { w: W[1], sz: 18, valign: 'top' }) + third(buckets.indiv),
      C('□ 安全性评估\n（不良反应评估）', { w: W[0], sz: 19 }) +
      C(buckets.safety.text, { w: W[1], sz: 18, valign: 'top' }) + third(buckets.safety)
    ];
    var eh = { b: true, align: 'center', fill: 'F6E8EC', sz: 19, keep: true };
    var ehead = C('项目名称', Object.assign({ w: W[0] }, eh)) +
      C('医嘱', Object.assign({ w: W[1] }, eh)) +
      C('用药建议及反馈', Object.assign({ w: W[2] }, eh));
    b += T([ehead].concat(evalRows), W);

    /* 脚注 */
    b += DXp('评估依据：2023 AGS Beers Criteria®（J Am Geriatr Soc. 2023;71(7):2052-2081）；' +
      '条目按本工具规则自动匹配，仅供药师评估参考，不替代临床判断。', { sz: 16, color: '6B6B6B', after: 40 });
    b += DXp('制表：老年用药风险筛查工具 · 中国医科大学附属第一医院　赵春阳', { sz: 16, color: '6B6B6B' });
    return b;
  }

  /* ---------------- 评估表“医嘱”列自动内容 ---------------- */
  function bucketize(res, alr) {
    var snap = APP.snapshot();
    var empty = '本工具未命中相关条目';
    if (!res) return { reason: empty, multi: empty, indiv: empty, safety: empty };

    var g = { reason: [], multi: [], indiv: [], safety: [] };
    res.findings.forEach(function (f) {
      var k;
      if (f.drugIds.length > 1) k = 'multi';
      else if (f.nonstd) k = 'safety';
      else if (f.table === '表5') k = 'multi';
      else if (f.table === '表6' || f.table === '表8') k = 'indiv';
      else k = 'reason';
      g[k].push(f);
    });

    function lv(arr) {
      var h = arr.filter(function (f) { return f.level === 'high'; }).length;
      var m = arr.filter(function (f) { return f.level === 'mid'; }).length;
      return '高 ' + h + ' · 中 ' + m;
    }
    function names(arr) {
      var seen = {}, out = [];
      arr.forEach(function (f) {
        f.drugLabel.split(' + ').forEach(function (n) {
          if (!seen[n]) { seen[n] = 1; out.push(n); }
        });
      });
      if (out.length > 5) return out.slice(0, 5).join('、') + ' 等 ' + out.length + ' 种';
      return out.join('、');
    }
    function titles(arr, n) {
      var seen = {}, out = [];
      arr.forEach(function (f) {
        if (out.length >= n) return;
        if (seen[f.title]) return;
        seen[f.title] = 1;
        out.push(f.title.length > 26 ? f.title.slice(0, 26) + '…' : f.title);
      });
      return out.join('；');
    }
    function block(arr, extra) {
      if (!arr.length) return extra ? extra : empty;
      var s = '共 ' + arr.length + ' 条（' + lv(arr) + '）';
      s += '\n涉及：' + names(arr);
      var t = titles(arr, 3);
      if (t) s += '\n要点：' + t;
      if (extra) s += '\n' + extra;
      return s;
    }

    /* 个体化评估补充客观数据 */
    var indivExtra = [];
    indivExtra.push('CrCl ' + (snap.crcl || '未填') + ' mL/min；eGFR ' + (snap.egfr || '未填'));
    indivExtra.push('强抗胆碱药 ' + res.metrics.acCount + ' 种；中枢活性 ' + res.metrics.cnsClassCount + ' 类');
    if (res.metrics.acDrugs.length) indivExtra.push('抗胆碱药：' + res.metrics.acDrugs.join('、'));
    indivExtra.push('照护场景：' + (APP.settingLabel() || '—'));

    var supp = res.suppCount;
    var extras = [];
    if (alr && alr.any) {
      extras.push('过敏史交叉提示（非 Beers）：' + alr.matched.map(function (m) {
        return m.label + '→' + (m.hits.length
          ? m.hits.map(function (h) { return h.cn + '（' + ({ high: '避免', mid: '慎用', low: '低风险' })[h.lv] + '）'; }).join('、')
          : '当前用药未含该类别');
      }).join('；'));
    }
    if (supp) extras.push('另有补充提示 ' + supp + ' 条（非 Beers，参考说明书），单独标注、不计入上方等级');
    var safetyExtra = extras.join('\n');

    return {
      reason: { text: block(g.reason), items: g.reason },
      multi: { text: block(g.multi), items: g.multi },
      indiv: { text: block(g.indiv, indivExtra.join('；')), items: g.indiv },
      safety: { text: block(g.safety, safetyExtra), items: g.safety }
    };
  }

  /* 「用药建议及反馈」列：仅生成建议 / 监护 / 可替换，反馈留空 */
  function adviceText(b) {
    if (!b || !b.items || !b.items.length) return '';
    var CR = window.BeersCare;
    var seen = {}, out = [], n = 0;
    b.items.forEach(function (f) {
      if (n >= 3) return;
      var key = f.drugLabel;
      if (seen[key]) return;
      seen[key] = 1;
      n++;
      var line = n + '. ' + cut(f.drugLabel, 18) + '：' + cut(f.advice, 56);
      if (CR && window.BeersApp && window.BeersApp.drugList) {
        var dl = window.BeersApp.drugList();
        var hit = dl.filter(function (d) { return f.drugIds.indexOf(d.id) >= 0; })[0];
        var c = CR.forDrug(hit);
        if (c) {
          line += '\n　监护：' + cut(c.mon, 52);
          var alt = f.alt || c.alt;
          if (alt) line += '\n　可替换：' + cut(alt, 48);
        }
      }
      out.push(line);
    });
    if (b.items.length > n) out.push('（其余 ' + (b.items.length - n) + ' 条见扫码页明细）');
    return out.join('\n');
  }

  function cut(s, n) {
    s = String(s == null ? '' : s);
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    APP = window.BeersApp || null;
    ACC = window.BeersAccount || null;
    DX = window.BeersDocx || null;
    if (!APP || !DX) return;
    buildModal();
    addButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
