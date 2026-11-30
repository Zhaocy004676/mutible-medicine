/*!
 * Beers 2023 老年用药风险筛查 —— UI 层
 */
(function () {
  'use strict';

  var D = window.BEERS;
  var E = window.BeersEngine;
  var CR = window.BeersCare || null;

  /* 合并补充层（非 Beers）：药物、开关与规则；supp.js 缺失时自动跳过 */
  var SUPP = window.BEERS_SUPP || null;
  if (SUPP) {
    D.drugs = D.drugs.concat(SUPP.drugs);
    D.rules = D.rules.concat(SUPP.rules);
    D.flags = D.flags.concat(SUPP.flags);
    if (SUPP.extraGroups) D.extraGroups = Object.assign({}, D.extraGroups, SUPP.extraGroups);
  }

  var LS_KEY = 'beers2023.case.v1';

  var CATS = ['全部', '抗组胺药', '心血管与抗血栓', '中枢神经系统', '内分泌', '消化系统', '镇痛与肌松', '泌尿系统', '抗感染药', '抗病毒药', '呼吸系统', '骨骼与代谢', '电解质与营养', '中成药与植物药', '其他', '已移出主表（表8）'];
  var CAT_ALIAS = { '抗组胺药': '抗组胺药', '心血管与抗血栓': '心血管与抗血栓' };

  var lastRes = null;   /* 最近一次评估结果，供评估表导出使用 */

  var state = {
    age: '', sex: '', setting: 'outpatient',
    crcl: '', egfr: '',
    diseases: [], drugs: [], flags: {},
    allergy: '', dxText: '',
    cat: '全部', query: '', evaluated: false, supp: true
  };

  /* 过敏史快捷标签：点一下把关键词填进过敏史 */
  var ALLERGY_TAGS = [
    ['青霉素类', '青霉素'], ['头孢类', '头孢'], ['磺胺类', '磺胺'],
    ['含硫药物', '含硫药物'], ['阿司匹林/NSAIDs', '阿司匹林'], ['碘造影剂', '碘造影剂']
  ];

  /* ---------- 工具 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        age: state.age, sex: state.sex, setting: state.setting,
        crcl: state.crcl, egfr: state.egfr,
        diseases: state.diseases, drugs: state.drugs, flags: state.flags, supp: state.supp,
        allergy: state.allergy, dxText: state.dxText
      }));
    } catch (e) { /* 忽略存储失败 */ }
  }
  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      Object.keys(o).forEach(function (k) {
        if (k in state) state[k] = o[k];
      });
    } catch (e) { /* 忽略 */ }
  }

  function drugById(id) {
    for (var i = 0; i < D.drugs.length; i++) if (D.drugs[i].id === id) return D.drugs[i];
    return null;
  }
  function selectedDrugs() {
    return state.drugs.map(drugById).filter(Boolean);
  }
  function hasGroup(g) {
    return selectedDrugs().some(function (d) { return d.allGroups && d.allGroups.indexOf(g) >= 0 || d.groups.indexOf(g) >= 0; });
  }

  /* ---------- 初始化 ---------- */
  function enrich() {
    D.drugs.forEach(function (d) {
      d.allGroups = d.groups.slice();
      Object.keys(D.extraGroups).forEach(function (g) {
        if (D.extraGroups[g].indexOf(d.id) >= 0 && d.allGroups.indexOf(g) < 0) d.allGroups.push(g);
      });
    });
  }

  function init() {
    enrich();
    load();
    renderDiseaseChips();
    renderCatChips();
    renderDrugList();
    renderSelected();
    renderFlags();
    renderPatientInputs();
    bind();
    if (state.evaluated) evaluateNow();
  }

  function renderPatientInputs() {
    $('#age').value = state.age;
    $('#sex').value = state.sex;
    $('#setting').value = state.setting;
    $('#crcl').value = state.crcl;
    $('#egfr').value = state.egfr;
    var at = $('#allergyText'), dt = $('#dxText');
    if (at) at.value = state.allergy || '';
    if (dt) dt.value = state.dxText || '';
    renderAllergyTags();
  }

  function renderAllergyTags() {
    var box = $('#allergyChips');
    if (!box) return;
    box.innerHTML = '';
    ALLERGY_TAGS.forEach(function (p) {
      var b = el('button', 'mini', esc(p[0]));
      b.type = 'button';
      b.title = '填入“' + p[1] + '”';
      b.addEventListener('click', function () {
        var t = state.allergy || '';
        if (t.indexOf(p[1]) < 0) t = t ? t.replace(/[、,，]\s*$/, '') + '、' + p[1] : p[1];
        state.allergy = t;
        var at = $('#allergyText');
        if (at) at.value = t;
        save(); refreshAllergy();
      });
      box.appendChild(b);
    });
  }

  function renderDiseaseChips() {
    var box = $('#diseaseChips');
    box.innerHTML = '';
    D.diseases.forEach(function (dz) {
      var on = state.diseases.indexOf(dz.id) >= 0;
      var b = el('button', 'chip' + (on ? ' on' : ''), '<span class="chip-t">' + esc(dz.label) + '</span><span class="chip-h">' + esc(dz.hint) + '</span>');
      b.type = 'button';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () {
        var i = state.diseases.indexOf(dz.id);
        if (i >= 0) state.diseases.splice(i, 1); else state.diseases.push(dz.id);
        renderDiseaseChips(); save(); autoEval();
      });
      box.appendChild(b);
    });
  }

  function renderCatChips() {
    var box = $('#catChips');
    box.innerHTML = '';
    CATS.forEach(function (c) {
      var b = el('button', 'mini' + (state.cat === c ? ' on' : ''), esc(c));
      b.type = 'button';
      b.addEventListener('click', function () {
        state.cat = c; renderCatChips(); renderDrugList();
      });
      box.appendChild(b);
    });
  }

  function renderDrugList() {
    var list = $('#drugList');
    var q = state.query.trim().toLowerCase();
    var frag = document.createDocumentFragment();
    var n = 0;

    D.drugs.slice().sort(function (a, b) { return a.cn.localeCompare(b.cn, 'zh'); }).forEach(function (d) {
      if (state.cat !== '全部' && d.cat !== state.cat) return;
      if (q) {
        var hay = (d.cn + ' ' + d.en + ' ' + d.id).toLowerCase();
        if (hay.indexOf(q) < 0) return;
      }
      n++;
      var on = state.drugs.indexOf(d.id) >= 0;
      var row = el('label', 'drug-row' + (on ? ' on' : ''));
      row.innerHTML =
        '<input type="checkbox" ' + (on ? 'checked' : '') + '>' +
        '<span class="drug-cn">' + esc(d.cn) + '</span>' +
        '<span class="drug-en">' + esc(d.en) + '</span>' +
        (d.ac ? '<span class="tag tag-ac">抗胆碱</span>' : '');
      var cb = row.querySelector('input');
      cb.addEventListener('change', function () {
        row.classList.toggle('on', cb.checked);
        var i = state.drugs.indexOf(d.id);
        if (cb.checked && i < 0) state.drugs.push(d.id);
        if (!cb.checked && i >= 0) state.drugs.splice(i, 1);
        renderSelected(); renderFlags(); save(); autoEval();
      });
      frag.appendChild(row);
    });

    if (!n) frag.appendChild(el('div', 'empty-hint', '没有匹配的药物，试试中文名或英文名（如 "多奈哌齐" / "donepezil"）。'));
    list.innerHTML = '';
    list.appendChild(frag);
    $('#drugCountHint').textContent = n + ' 个结果';
  }

  function renderSelected() {
    var box = $('#selectedDrugs');
    box.innerHTML = '';
    var items = selectedDrugs();
    $('#selCount').textContent = items.length;

    if (!items.length) {
      box.appendChild(el('span', 'empty-hint', '尚未选择药物'));
      return;
    }
    items.forEach(function (d) {
      var c = el('span', 'sel-chip', esc(d.cn) + '<button type="button" aria-label="移除">×</button>');
      c.querySelector('button').addEventListener('click', function () {
        var i = state.drugs.indexOf(d.id);
        if (i >= 0) state.drugs.splice(i, 1);
        renderSelected(); renderDrugList(); renderFlags(); save(); autoEval();
      });
      box.appendChild(c);
    });
  }

  function renderFlags() {
    var wrap = $('#flagWrap');
    var box = $('#flags');
    box.innerHTML = '';
    var any = false;
    D.flags.forEach(function (f) {
      var visible = f.showIf.some(hasGroup);
      if (!visible) return;
      any = true;
      if (!(f.id in state.flags)) state.flags[f.id] = f.def;
      var row = el('label', 'flag-row');
      row.innerHTML = '<input type="checkbox" ' + (state.flags[f.id] ? 'checked' : '') + '><span>' + esc(f.label) +
        (f.hint ? '<em>' + esc(f.hint) + '</em>' : '') + '</span>';
      var cb = row.querySelector('input');
      cb.addEventListener('change', function () {
        state.flags[f.id] = cb.checked; save(); autoEval();
      });
      box.appendChild(row);
    });
    wrap.style.display = any ? '' : 'none';
  }

  function autoEval() {
    if (state.evaluated) evaluateNow();
  }

  /* ---------- 评估 ---------- */
  function evaluateNow() {
    state.evaluated = true;
    var data = D;
    if (!state.supp && SUPP) {
      data = Object.assign({}, D, {
        rules: D.rules.filter(function (r) { return !r.nonstd; })
      });
    }
    var res = E.evaluate({
      age: numOrNull(state.age),
      sex: state.sex,
      setting: state.setting,
      crcl: numOrNull(state.crcl),
      egfr: numOrNull(state.egfr),
      diseases: state.diseases.slice(),
      drugs: state.drugs.slice(),
      flags: state.flags
    }, data);
    renderResults(res);
    $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function numOrNull(v) {
    if (v === '' || v == null) return null;
    var n = Number(v);
    return isNaN(n) ? null : n;
  }

  var VERDICT = {
    high: {
      tag: '高风险',
      line: '发现 Beers“避免”级别用药问题',
      sub: '以下条目属 2023 AGS Beers Criteria 中“一般情况下应避免”或疾病/相互作用明确禁忌的用药，建议优先处理。'
    },
    mid: {
      tag: '中风险',
      line: '存在需谨慎使用或加强监测的条目',
      sub: '未命中“避免”级标准，但存在需谨慎使用、需按肾功能减量或需加强监测的条目，建议在本轮用药重整中逐项确认。'
    },
    low: {
      tag: '低风险',
      line: '未发现需要干预的 Beers 条目',
      sub: '仅存在“可继续使用”类说明性提示，或完全未命中标准。仍需常规用药审核（适应证、剂量、疗程、相互作用、依从性）。'
    }
  };

  function renderResults(res) {
    lastRes = res;
    var box = $('#results');
    var v = VERDICT[res.overall];
    var html = '';

    /* 结论卡 */
    html += '<div class="verdict ' + res.overall + '">' +
      '<div class="verdict-left">' +
      '<div class="verdict-tag">' + v.tag + '</div>' +
      '<div class="verdict-num"><b>' + res.stdCount + '</b><span>条 Beers 命中</span></div>' +
      '</div>' +
      '<div class="verdict-body">' +
      '<h2>' + v.line + '</h2>' +
      '<p>' + v.sub + '</p>' +
      '<div class="verdict-counts">' +
      '<span class="c-high">高 ' + res.counts.high + '</span>' +
      '<span class="c-mid">中 ' + res.counts.mid + '</span>' +
      '<span class="c-low">低 ' + res.counts.low + '</span>' +
      (res.suppCount ? '<span class="c-supp">补充提示 ' + res.suppCount + ' 条</span>' : '') +
      '</div>' +
      (res.suppCount ? '<p class="verdict-supp">其中 ' + res.suppCount + ' 条为<b>非 Beers 的补充提示</b>（参考说明书），最高等级：' + E.LEVEL_LABEL[res.suppCounts.high ? 'high' : (res.suppCounts.mid ? 'mid' : 'low')] + '；不计入上方 Beers 风险等级。</p>' : '') +
      '</div></div>';

    /* 指标 */
    html += '<div class="metrics">' +
      metric('审核药物', res.metrics.drugCount + ' 种') +
      metric('强抗胆碱药', res.metrics.acCount + ' 种', res.metrics.acCount >= 2 ? 'warn' : '') +
      metric('中枢活性类别', res.metrics.cnsClassCount + ' 类', res.metrics.cnsClassCount >= 3 ? 'warn' : '') +
      metric('肾功能', res.metrics.renalApplied ? '已纳入' : '未填写', res.metrics.renalApplied ? '' : 'muted') +
      '</div>';

    /* 通用项目：过敏史交叉提示（与 Beers 无关，单独成卡） */
    html += allergyCardHtml();

    /* 提示 */
    if (res.notes.length) {
      html += '<div class="notes">';
      res.notes.forEach(function (n) {
        html += '<div class="note ' + n.level + '"><span class="dot"></span>' + esc(n.text) + '</div>';
      });
      html += '</div>';
    }

    /* 结果列表 */
    if (!res.findings.length) {
      html += '<div class="blank">' +
        '<div class="blank-icon">✓</div>' +
        '<h3>没有命中 Beers 2023 的明确条目</h3>' +
        '<p>这不等于“完全安全”。建议继续核对：药物适应证与疗程、剂量是否随肾功能/体重调整、重复用药、潜在但未列入 Beers 的相互作用，以及患者的治疗目标与预期寿命。</p>' +
        '</div>';
    } else {
      html += '<div class="sec-head"><h3>条目明细</h3><span class="sec-sub">按风险等级排序，点击卡片可展开</span>' +
        '<button class="mini" id="toggleAll" type="button" style="margin-left:auto">展开全部</button></div>';
      groupFindings(res.findings).forEach(function (g, i) { html += groupCard(g, i); });
    }

    /* 干预清单 */
    var acts = buildActions(res);
    if (acts.length) {
      html += '<div class="sec-head"><h3>药学干预清单</h3><span class="sec-sub">可直接复制到药历 / 交给处方医师</span></div>';
      html += '<div class="actions">';
      acts.forEach(function (a, i) {
        html += '<div class="action"><span class="num">' + (i + 1) + '</span><div class="a-body">' +
          '<div class="a-drug">' + esc(a.drug) + (a.level ? '<i class="lv ' + a.level + '">' + E.LEVEL_LABEL[a.level] + '</i>' : '') +
          (a.count > 1 ? '<span class="a-cnt">' + (a.combo ? '联合用药' : a.count + ' 条标准') + '</span>' : '') + '</div>' +
          '<div class="a-text">' + esc(a.text) + '</div></div></div>';
      });
      html += '</div>';
      html += '<div class="action-tools"><button class="btn ghost small" id="copyActions" type="button">复制干预清单</button>' +
        '<button class="btn ghost small" id="copyReport" type="button">复制完整报告</button>' +
        '<button class="btn ghost small" id="printBtn2" type="button">打印 / 存为 PDF</button></div>';
    }

    /* 方法学 */
    html += methodsBlock();

    box.innerHTML = html;

    /* 折叠 */
    box.querySelectorAll('.finding-head').forEach(function (h) {
      h.addEventListener('click', function () {
        h.parentNode.classList.toggle('collapsed');
      });
    });

    var ta = $('#toggleAll');
    if (ta) ta.addEventListener('click', function () {
      var all = document.querySelectorAll('#results .finding');
      var expand = ta.textContent === '展开全部';
      all.forEach(function (n) { n.classList.toggle('collapsed', !expand); });
      ta.textContent = expand ? '收起全部' : '展开全部';
    });

    var cp = $('#copyActions');
    if (cp) cp.addEventListener('click', function () { copyText(actionsText(res)); });
    var cr = $('#copyReport');
    if (cr) cr.addEventListener('click', function () { copyText(reportText(res)); });
    var pb = $('#printBtn2');
    if (pb) pb.addEventListener('click', function () { window.print(); });
  }

  /* ---------- 通用项目：过敏史交叉提示 ---------- */
  function allergyCardHtml() {
    var A = window.BeersAllergy;
    if (!A) return '';
    var text = (state.allergy || '').trim();
    var r = A.evaluate(text, selectedDrugs());

    var head = '<div class="al-head"><span class="al-title">过敏史 · 交叉过敏提示</span>' +
      '<span class="al-sub">通用项目 · 非 Beers 原文，参考说明书与共识整理</span>' +
      (r.any ? '<span class="lv ' + (r.worst || 'low') + '">' +
        (r.uniqCount ? '命中当前用药 ' + r.uniqCount + ' 种' : '当前用药未命中') + '</span>' : '') +
      '</div>';

    if (!text) {
      return '<div class="al-card" id="allergyCard">' + head +
        '<div class="al-mech" style="margin-bottom:0">尚未填写过敏史。填写后自动核对：青霉素 / 头孢类交叉、磺胺与含硫药物、阿司匹林-NSAIDs、碘造影剂等。</div>' +
        '</div>';
    }

    if (!r.any) {
      return '<div class="al-card" id="allergyCard">' + head +
        '<div class="al-mech">已记录：<b>' + esc(text) + '</b></div>' +
        '<div class="al-ok">未识别到可自动核对的药物类别（支持：青霉素类、头孢菌素类、磺胺/含磺酰基、含硫原子药物、阿司匹林/NSAIDs、碘造影剂）。请人工核对具体品种与反应类型。</div>' +
        '</div>';
    }

    var body = r.matched.map(function (m) {
      var hits = m.hits.length
        ? '<div class="al-hits">' + m.hits.map(function (h) {
            return '<div class="al-hit"><span class="lv ' + h.lv + '">' + ({ high: '避免', mid: '慎用', low: '低风险' })[h.lv] + '</span>' +
              ' <b>' + esc(h.cn) + '</b> <span>· ' + esc(h.group) + '</span></div>';
          }).join('') + '</div>'
        : '<div class="al-hits"><div class="al-ok">当前用药中未包含该类别药物</div></div>';

      var groups = m.groups.map(function (g) {
        return '<div class="al-g"><span class="lv ' + g.lv + '">' + ({ high: '高', mid: '中', low: '低' })[g.lv] + '</span><b>' + esc(g.title) + '</b>' +
          (g.note ? '<br><i>' + esc(g.note) + '</i>' : '') +
          '<br><i>' + esc(g.drugs.join('、')) + '</i></div>';
      }).join('');
      var n = m.groups.reduce(function (s, g) { return s + g.drugs.length; }, 0);

      return '<div class="al-item">' +
        '<div class="al-name">' + esc(m.label) +
        m.hitKw.map(function (k) { return '<span class="al-kw">识别：' + esc(k) + '</span>'; }).join('') +
        '</div>' +
        '<div class="al-mech">' + esc(m.mech) + '</div>' + hits +
        '<div class="al-adv">' + esc(m.advice) + '</div>' +
        '<details class="al-more"><summary>该类完整核对清单（' + m.groups.length + ' 组 / ' + n + ' 种，打印时不显示）</summary>' + groups + '</details>' +
        '</div>';
    }).join('');

    return '<div class="al-card" id="allergyCard">' + head + body + '</div>';
  }

  function refreshAllergy() {
    var old = document.getElementById('allergyCard');
    if (!old) return;
    var html = allergyCardHtml();
    if (!html) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    old.parentNode.replaceChild(tmp.firstChild, old);
  }

  function metric(label, value, cls) {
    return '<div class="metric ' + (cls || '') + '"><span class="m-label">' + esc(label) + '</span><span class="m-value">' + esc(value) + '</span></div>';
  }

  var LV_ORDER = { high: 0, mid: 1, low: 2 };

  function groupFindings(fs) {
    var map = {}, order = [];
    fs.forEach(function (f) {
      var key = f.drugIds.length === 1 ? 'd:' + f.drugIds[0] : 'c:' + f.ruleId + ':' + f.drugIds.join(',');
      if (!map[key]) {
        map[key] = { key: key, items: [], label: f.drugLabel, en: f.drugEn, level: f.level };
        order.push(key);
      }
      map[key].items.push(f);
      if (LV_ORDER[f.level] < LV_ORDER[map[key].level]) map[key].level = f.level;
    });
    return order.map(function (k) { return map[k]; }).sort(function (a, b) {
      if (LV_ORDER[a.level] !== LV_ORDER[b.level]) return LV_ORDER[a.level] - LV_ORDER[b.level];
      return a.label.localeCompare(b.label, 'zh');
    });
  }

  /* 药学监护 + 可替换药物：优先用已整理条目，缺失时回落到 care.js */
  function careOf(f) {
    if (!CR) return null;
    var d = f.drugIds && f.drugIds.length ? drugById(f.drugIds[0]) : null;
    return CR.forDrug(d);
  }

  function careBlock(f) {
    var c = careOf(f);
    if (!c) return '';
    var alt = f.alt || c.alt;
    var html = '<div class="f-block care"><h4>药学监护<span class="nonorig">非原文 · ' + esc(c.src) + '</span></h4><p>' + esc(c.mon) + '</p></div>';
    if (alt) {
      html += '<div class="f-block alt"><h4>可替换药物 / 替代方向<span class="nonorig">' +
        (f.alt ? '非原文 · 本工具补充' : '非原文 · ' + esc(c.src)) + '</span></h4><p>' + esc(alt) + '</p></div>';
    }
    return html;
  }

  function groupCard(g, i) {
    var head = '<span class="f-title"><b>' + esc(g.label) + '</b>' + (g.en ? '<em>' + esc(g.en) + '</em>' : '') + '</span>' +
      (g.items.length > 1 ? '<span class="cnt">' + g.items.length + ' 条</span>' : '') +
      '<span class="lv ' + g.level + '">' + E.LEVEL_LABEL[g.level] + '</span>' +
      '<span class="caret">▾</span>';
    var body = g.items.map(function (f) {
      return '<div class="crit">' +
        '<div class="crit-head">' + (f.nonstd
          ? '<span class="tbl supp">补充 · 非标准</span>'
          : '<span class="tbl">' + esc(f.table) + '</span>') + '<span class="crit-title">' + esc(f.title) + '</span></div>' +
        (f.extra ? '<div class="f-extra">' + esc(f.extra) + '</div>' : '') +
        '<div class="f-block"><h4>风险</h4><p>' + esc(f.risk) + '</p></div>' +
        '<div class="f-block advice"><h4>药学干预</h4><p>' + esc(f.advice) + '</p></div>' +
        careBlock(f) +
        (f.nonstd
          ? '<div class="f-foot supp-foot"><span>来源：<b>' + esc(f.src || '药品说明书') + '</b>（非 Beers 原文，未经系统评价）</span></div>'
          : '<div class="f-foot"><span>证据质量：<b>' + esc(f.q || '—') + '</b></span><span>推荐强度：<b>' + esc(f.s || '—') + '</b></span></div>') +
        '</div>';
    }).join('');
    return '<article class="finding ' + g.level + ' collapsed" data-i="' + i + '">' +
      '<div class="finding-head">' + head + '</div>' +
      '<div class="finding-body">' + body + '</div>' +
      '</article>';
  }

  function buildActions(res) {
    var map = {}, order = [], combos = [];
    res.findings.forEach(function (f) {
      if (f.level === 'low') return;
      if (f.drugIds.length > 1) {
        combos.push({ drug: f.drugLabel, level: f.level, text: f.advice + actionTail(f), count: f.drugIds.length, combo: true });
        return;
      }
      var id = f.drugIds[0];
      var pref = f.nonstd ? '【补充·说明书】' : '';
      var txt = pref + f.advice + actionTail(f);
      if (!map[id]) { map[id] = { drug: f.drugLabel, level: f.level, text: txt, count: 1, combo: false }; order.push(id); return; }
      map[id].count++;
      if (LV_ORDER[f.level] < LV_ORDER[map[id].level]) map[id].level = f.level;
      if (!f.nonstd && map[id].text.indexOf('【补充·说明书】') === 0) map[id].text = txt;
    });
    var arr = order.map(function (id) { return map[id]; }).concat(combos);
    return arr.sort(function (a, b) { return LV_ORDER[a.level] - LV_ORDER[b.level]; });
  }

  /* 干预清单尾部：追加药学监护与可替换药物（非原文，单独标注） */
  function actionTail(f) {
    var c = careOf(f);
    if (!c) return '';
    var alt = f.alt || c.alt;
    var s = '　【监护】' + c.mon;
    if (alt) s += '　【可替换】' + alt;
    return s;
  }

  function actionsText(res) {
    var acts = buildActions(res);
    var lines = ['【Beers 2023 药学干预清单】' + new Date().toLocaleString('zh-CN')];
    acts.forEach(function (a, i) { lines.push((i + 1) + '. ' + a.drug + '：' + a.text); });
    return lines.join('\n');
  }

  function reportText(res) {
    var v = VERDICT[res.overall];
    var lines = [];
    lines.push('【Beers 2023 老年潜在不适当用药筛查报告】');
    lines.push('生成时间：' + new Date().toLocaleString('zh-CN'));
    lines.push('患者：' + (state.age || '—') + ' 岁 / ' + ({ male: '男', female: '女' }[state.sex] || '未填') +
      ' / CrCl ' + (state.crcl || '未填') + ' / eGFR ' + (state.egfr || '未填'));
    lines.push('疾病：' + (state.diseases.map(function (id) {
      var dz = D.diseases.filter(function (x) { return x.id === id; })[0];
      return dz ? dz.label : id;
    }).join('、') || '未选择'));
    lines.push('用药：' + (selectedDrugs().map(function (d) { return d.cn; }).join('、') || '未选择'));
    if ((state.allergy || '').trim()) lines.push('过敏史：' + state.allergy.trim());
    var alr = (window.BeersAllergy && (state.allergy || '').trim())
      ? window.BeersAllergy.evaluate(state.allergy, selectedDrugs()) : null;
    if (alr && alr.any) {
      alr.matched.forEach(function (m) {
        lines.push('交叉过敏提示（非 Beers）：' + m.label + ' → ' +
          (m.hits.length ? m.hits.map(function (h) { return h.cn + '（' + ({ high: '避免', mid: '慎用', low: '低风险' })[h.lv] + '：' + h.group + '）'; }).join('；')
            : '当前用药未包含该类别'));
      });
    }
    lines.push('');
    lines.push('结论：' + v.tag + '（高 ' + res.counts.high + ' / 中 ' + res.counts.mid + ' / 低 ' + res.counts.low + '）');
    if (res.suppCount) lines.push('补充提示（非 Beers，参考说明书）：' + res.suppCount + ' 条，未计入上述等级');
    lines.push('');
    res.findings.forEach(function (f, i) {
      lines.push((i + 1) + '. [' + (f.nonstd ? '补充·非标准' : f.table) + '][' + E.LEVEL_LABEL[f.level] + '] ' + f.drugLabel + ' — ' + f.title);
      lines.push('   风险：' + f.risk);
      lines.push('   干预：' + f.advice);
      var cc = careOf(f);
      if (cc) {
        lines.push('   监护（非原文）：' + cc.mon);
        var aa = f.alt || cc.alt;
        if (aa) lines.push('   可替换药物（非原文）：' + aa);
      }
      lines.push(f.nonstd
        ? '   来源：' + (f.src || '药品说明书') + '（非 Beers 原文，未经系统评价）'
        : '   证据质量：' + (f.q || '—') + '；推荐强度：' + (f.s || '—'));
    });
    lines.push('');
    lines.push('说明：本工具基于 2023 AGS Beers Criteria 结构化整理，仅供用药审核与教学参考，不替代临床判断；标准针对美国药品市场，国内应用需结合本地药品说明书与可及性。');
    return lines.join('\n');
  }

  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { toast('已复制到剪贴板'); }, function () { fallbackCopy(t); });
    } else fallbackCopy(t);
  }
  function fallbackCopy(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制到剪贴板'); } catch (e) { toast('复制失败，请手动选择文本'); }
    document.body.removeChild(ta);
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }

  function methodsBlock() {
    return '<details class="methods">' +
      '<summary>方法与分级说明（建议阅读）</summary>' +
      '<div class="m-body">' +
      '<p><b>本工具如何给出风险等级：</b>Beers 标准本身不作风险分级，本工具依据条目所属表格与推荐强度做如下映射，仅为本工具的呈现规则。</p>' +
      '<table class="m-table">' +
      '<thead><tr><th>等级</th><th>对应情形</th></tr></thead><tbody>' +
      '<tr><td class="lv high">高</td><td>表 2“一般情况下应避免”条目；表 3 疾病/综合征下应避免；表 5 应避免的药物–药物相互作用；表 6 中“避免”级肾功能条目</td></tr>' +
      '<tr><td class="lv mid">中</td><td>表 4“谨慎使用”；表 6 中“减量”级条目；单一强抗胆碱药或 2 类中枢活性药物的负荷提示；多重用药提示</td></tr>' +
      '<tr><td class="lv low">低</td><td>未命中任何条目，或属于“可继续使用”的说明性提示（如低剂量阴道雌激素）</td></tr>' +
      '</tbody></table>' +
      '<p><b>总等级判定：</b>取所有 Beers 条目中的最高等级；只要有 1 条“高”即判为高风险。</p>' +
      '<p><b>补充提示层（非 Beers）：</b>本工具另收 ' + (SUPP ? SUPP.rules.length : 0) + ' 条常见老年慢病与感染用药要点（二甲双胍、左甲状腺素、口服双膦酸盐、他汀、氯吡格雷、β 阻滞剂与维拉帕米/地尔硫䓬、复方甘草片、多潘立酮、左氧氟沙星、别嘌醇、坦索罗辛、银杏/丹参制剂，以及高级别抗菌药物（亚胺培南、美罗培南、替加环素、哌拉西林他唑巴坦、头孢哌酮舒巴坦、头孢曲松、头孢噻肟）与常用抗病毒药（阿昔洛韦类、更昔洛韦、奥司他韦、恩替卡韦、利巴韦林），内容取自国内药品说明书【禁忌】【注意事项】【药物相互作用】栏与老年多重用药共识，<b>不属于 Beers 标准，未经系统评价</b>。补充条目单独标注“补充 · 非标准”，以虚线标签区分，<b>不参与</b> Beers 总等级计算；可按需关闭。使用时须核对现行说明书与本院药品目录。</p>' +
      '<p><b>重要限定：</b>①“避免”不等于绝对禁用——在充分评估获益大于风险并经共享决策后仍可使用；②标准不适用于安宁疗护与临终关怀；③部分条目区分“新启用”与“长期继续使用”（如华法林、阿司匹林、PPI），情境开关仅作粗判；④表 6 以 CrCl 为主，巴氯芬采用 eGFR；⑤标准为美国制定，国内药物可及性与剂量需结合本地说明书。</p>' +
      '<p class="src">数据来源：2023 American Geriatrics Society Beers Criteria® Update Expert Panel. J Am Geriatr Soc. 2023;71(7):2052–2081. doi:10.1111/jgs.18372（Table 2–Table 7）。</p>' +
      '</div></details>';
  }

  /* ---------- 事件 ---------- */
  function bind() {
    $('#age').addEventListener('input', function (e) { state.age = e.target.value; save(); autoEval(); });
    $('#sex').addEventListener('change', function (e) { state.sex = e.target.value; save(); autoEval(); });
    $('#setting').addEventListener('change', function (e) { state.setting = e.target.value; save(); autoEval(); });
    $('#crcl').addEventListener('input', function (e) { state.crcl = e.target.value; save(); autoEval(); });
    $('#egfr').addEventListener('input', function (e) { state.egfr = e.target.value; save(); autoEval(); });

    var at = $('#allergyText');
    if (at) {
      var atT = null;
      at.addEventListener('input', function (e) {
        state.allergy = e.target.value; save();
        clearTimeout(atT);
        atT = setTimeout(refreshAllergy, 220);
      });
    }
    var dt = $('#dxText');
    if (dt) {
      dt.addEventListener('input', function (e) { state.dxText = e.target.value; save(); });
    }

    $('#drugSearch').addEventListener('input', function (e) {
      state.query = e.target.value; renderDrugList();
    });

    $('#btnEval').addEventListener('click', function () {
      if (!state.drugs.length) { toast('请先选择至少 1 种药物'); }
      evaluateNow();
    });
    $('#btnClear').addEventListener('click', function () {
      state.age = ''; state.sex = ''; state.setting = 'outpatient';
      state.crcl = ''; state.egfr = ''; state.diseases = []; state.drugs = [];
      state.flags = {}; state.evaluated = false; state.supp = true;
      state.allergy = ''; state.dxText = '';
      var cs2 = $('#chkSupp'); if (cs2) cs2.checked = true;
      renderPatientInputs(); renderDiseaseChips(); renderSelected(); renderDrugList(); renderFlags();
      $('#results').innerHTML = '<div class="placeholder"><div class="ph-icon">☰</div><h2>等待评估</h2><p>在左侧填写患者特征与用药，点击“评估风险”后在此显示命中条目、风险等级与药学干预建议。</p></div>';
      save();
    });
    $('#btnDemo').addEventListener('click', loadDemo);
    $('#btnPrint').addEventListener('click', function () { window.print(); });

    var qb = $('#btnQr');
    if (qb) {
      qb.addEventListener('click', showQr);
      $('#qrClose').addEventListener('click', function () { $('#qrModal').hidden = true; });
      $('#qrModal').addEventListener('click', function (e) { if (e.target.id === 'qrModal') this.hidden = true; });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#qrModal').hidden = true; });
    }

    var cs = $('#chkSupp');
    if (cs) {
      cs.checked = state.supp !== false;
      cs.addEventListener('change', function () {
        state.supp = cs.checked; save(); autoEval();
      });
    }

    var calcBtn = $('#btnCalc');
    calcBtn.addEventListener('click', function () {
      var box = $('#calcBox');
      box.style.display = box.style.display === 'none' || !box.style.display ? 'block' : 'none';
    });
    $('#calcGo').addEventListener('click', calcRenal);
  }

  function calcRenal() {
    var age = numOrNull($('#cAge').value), wt = numOrNull($('#cWeight').value), scr = numOrNull($('#cScr').value);
    var sex = $('#cSex').value;
    if (!age || !wt || !scr) { toast('请填写年龄、体重与血肌酐'); return; }
    var crcl = ((140 - age) * wt) / (0.818 * scr);
    if (sex === 'female') crcl *= 0.85;
    crcl = Math.round(crcl * 10) / 10;
    state.crcl = crcl;
    $('#crcl').value = crcl;
    $('#calcOut').textContent = 'Cockcroft-Gault：CrCl ≈ ' + crcl + ' mL/min（' + (sex === 'female' ? '女性，已乘 0.85' : '男性') + '）';
    save(); autoEval();
  }

  function showQr() {
    var url = location.href.split('#')[0];
    var box = $('#qrBox');
    $('#qrUrl').textContent = url;
    if (location.protocol === 'file:') {
      box.innerHTML = '<p class="qr-warn">当前是本地文件方式打开（file://），二维码无法被手机访问。部署到 GitHub Pages 或其他网址后再点此按钮，二维码会自动生成为当前网址。</p>';
    } else if (window.qrcode) {
      var q = window.qrcode(0, 'M');
      q.addData(url); q.make();
      box.innerHTML = '<img alt="本页二维码" src="' + q.createDataURL(6, 12) + '">';
    } else {
      box.innerHTML = '<p class="qr-warn">二维码组件未加载，请确认 qrcode.js 与 index.html 在同一目录。</p>';
    }
    $('#qrModal').hidden = false;
  }

  function loadDemo() {
    state.age = 82; state.sex = 'female'; state.setting = 'outpatient';
    state.crcl = 38; state.egfr = 40;
    state.diseases = ['hf', 'dementia', 'falls', 'delirium'];
    state.drugs = ['diphenhydramine', 'alprazolam', 'digoxin', 'warfarin', 'omeprazole',
      'ibuprofen', 'terazosin', 'donepezil', 'furosemide', 'zolpidem', 'sertraline', 'reserpine',
      'metformin', 'levothyroxine', 'calcium-carbonate', 'clopidogrel', 'metoprolol', 'compound-licorice-tablets'];
    state.supp = true;
    var csd = $('#chkSupp'); if (csd) csd.checked = true;
    state.flags = { digoxin_high: true, ppi_over8: true };
    state.evaluated = true;
    renderPatientInputs(); renderDiseaseChips(); renderSelected(); renderDrugList(); renderFlags();
    evaluateNow();
  }

  /* ---------- 对外接口（供 account.js 使用） ---------- */
  window.BeersApp = {
    snapshot: function () {
      return {
        age: state.age, sex: state.sex, setting: state.setting,
        crcl: state.crcl, egfr: state.egfr,
        diseases: state.diseases.slice(),
        drugs: state.drugs.slice(),
        flags: JSON.parse(JSON.stringify(state.flags || {})),
        supp: state.supp !== false,
        allergy: state.allergy || '', dxText: state.dxText || ''
      };
    },
    restore: function (p) {
      if (!p) return;
      state.age = p.age || ''; state.sex = p.sex || ''; state.setting = p.setting || 'outpatient';
      state.crcl = (p.crcl == null ? '' : p.crcl); state.egfr = (p.egfr == null ? '' : p.egfr);
      state.diseases = (p.diseases || []).slice();
      state.drugs = (p.drugs || []).filter(function (id) { return !!drugById(id); });
      state.flags = p.flags || {};
      state.supp = p.supp !== false;
      state.allergy = p.allergy || ''; state.dxText = p.dxText || '';
      var cs = $('#chkSupp'); if (cs) cs.checked = state.supp;
      state.evaluated = true;
      renderPatientInputs(); renderDiseaseChips(); renderSelected(); renderDrugList(); renderFlags();
      evaluateNow();
      save();
    },
    evaluate: evaluateNow,
    toast: toast,
    title: function () {
      var d = selectedDrugs();
      return (state.age ? state.age + ' 岁' : '年龄未填') +
        ({ male: ' 男', female: ' 女' }[state.sex] || '') +
        ' · ' + d.length + ' 种药 · ' + state.diseases.length + ' 项疾病';
    },
    hasData: function () { return !!(state.drugs.length || state.age || state.diseases.length); },
    result: function () { return lastRes; },
    drugList: function () {
      return selectedDrugs().map(function (d) {
        return { id: d.id, cn: d.cn, en: d.en, ac: !!d.ac, cat: d.cat || '' };
      });
    },
    diseaseLabels: function () {
      return state.diseases.map(function (id) {
        var dz = D.diseases.filter(function (x) { return x.id === id; })[0];
        return dz ? dz.label : id;
      });
    },
    settingLabel: function () {
      var s = $('#setting');
      return s ? (s.options[s.selectedIndex] || {}).text || '' : '';
    },
    evaluated: function () { return !!lastRes; },
    allergy: function () {
      var A = window.BeersAllergy;
      return A ? A.evaluate(state.allergy || '', selectedDrugs()) : null;
    },
    dxText: function () { return state.dxText || ''; },
    evaluateNow: evaluateNow
  };

  document.addEventListener('DOMContentLoaded', init);
})();
