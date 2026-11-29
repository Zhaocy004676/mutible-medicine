/*!
 * Beers 2023 匹配引擎（纯逻辑，不依赖 DOM）
 */
(function (root) {
  'use strict';

  function has(obj, k) { return Object.prototype.hasOwnProperty.call(obj, k); }

  function buildIndex(data) {
    var byId = {}, byGroup = {};
    data.drugs.forEach(function (d) {
      byId[d.id] = d;
      var gs = d.groups.slice();
      Object.keys(data.extraGroups).forEach(function (g) {
        if (data.extraGroups[g].indexOf(d.id) >= 0 && gs.indexOf(g) < 0) gs.push(g);
      });
      d.allGroups = gs;
      gs.forEach(function (g) {
        (byGroup[g] = byGroup[g] || []).push(d);
      });
    });
    return { byId: byId, byGroup: byGroup };
  }

  var LEVEL_ORDER = { high: 0, mid: 1, low: 2 };
  var LEVEL_LABEL = { high: '高', mid: '中', low: '低' };
  var TABLE_ORDER = { '表2': 0, '表3': 1, '表4': 2, '表5': 3, '表6': 4, '表8': 5, '补充': 6 };

  function diseaseAllowed(diseaseId, state, data) {
    if (diseaseId === 'ui_female') return state.sex === 'female';
    if (diseaseId === 'bph') return state.sex === 'male';
    return true;
  }

  function evaluate(state, data) {
    var idx = buildIndex(data);
    var selected = state.drugs.map(function (id) { return idx.byId[id]; }).filter(Boolean);
    var selIds = {};
    selected.forEach(function (d) { selIds[d.id] = true; });

    var findings = [];
    var notes = [];
    var renalSkipped = 0;

    function groupHas(g) { return (idx.byGroup[g] || []).some(function (d) { return selIds[d.id]; }); }
    function groupList(g) { return (idx.byGroup[g] || []).filter(function (d) { return selIds[d.id]; }); }

    function ruleCandidates(rule) {
      var out = [], seen = {};
      function push(d) { if (d && !seen[d.id]) { seen[d.id] = 1; out.push(d); } }
      if (rule.g) groupList(rule.g).forEach(push);
      if (rule.gs) rule.gs.forEach(function (g) { groupList(g).forEach(push); });
      if (rule.ids) rule.ids.forEach(function (id) { if (selIds[id]) push(idx.byId[id]); });
      if (rule.ac) selected.forEach(function (d) { if (d.ac) push(d); });
      if (rule.exclude) out = out.filter(function (d) { return rule.exclude.indexOf(d.id) < 0; });
      if (rule.excludeGroups) out = out.filter(function (d) {
        return !rule.excludeGroups.some(function (g) { return d.allGroups.indexOf(g) >= 0; });
      });
      return out;
    }

    function levelOf(rule) {
      return typeof rule.level === 'function' ? rule.level(state.flags || {}) : rule.level;
    }

    function passConditions(rule) {
      if (rule.d && rule.d.length) {
        var hit = rule.d.some(function (dz) {
          return state.diseases.indexOf(dz) >= 0 && diseaseAllowed(dz, state, data);
        });
        if (!hit) return false;
      }
      if (rule.sex && state.sex !== rule.sex) return false;
      if (rule.needs && !rule.needs.every(groupHas)) return false;
      if (rule.when && !rule.when(state.flags || {})) return false;
      if (rule.renal) {
        var v = rule.renal.metric === 'egfr' ? state.egfr : state.crcl;
        if (v === null || v === undefined || v === '' || isNaN(v)) { renalSkipped++; return false; }
        var hit2 = (rule.renal.lt != null) ? v < rule.renal.lt : v <= rule.renal.lte;
        if (!hit2) return false;
        if (rule.renal.gte != null && v < rule.renal.gte) return false;
        if (rule.renal.lteMax != null && v > rule.renal.lteMax) return false;
      }
      return true;
    }

    data.rules.forEach(function (rule) {
      if (!rule.title) return;
      if (!passConditions(rule)) return;

      /* 特殊组合规则 */
      if (rule.special === 'rasDouble') {
        var ras = groupList('ras').length, ksp = groupList('ksparing').length;
        if (ras >= 2 || (ras >= 1 && ksp >= 1)) {
          findings.push(make(rule, groupList('ras').concat(groupList('ksparing'))));
        }
        return;
      }
      if (rule.special === 'acDouble') {
        var acs = selected.filter(function (d) { return d.ac; });
        if (acs.length >= 2) findings.push(make(rule, acs));
        return;
      }
      if (rule.special === 'cns3') {
        var cls = [];
        data.cnsClasses.forEach(function (c) {
          var has = c.groups.some(groupHas);
          if (has) cls.push(c.label);
        });
        if (cls.length >= 3) {
          var involved = selected.filter(function (d) {
            return data.cnsClasses.some(function (c) {
              return c.groups.some(function (g) { return d.allGroups.indexOf(g) >= 0; });
            });
          });
          var f = make(rule, involved);
          f.extra = '涉及 ' + cls.length + ' 类：' + cls.join('、');
          findings.push(f);
        }
        return;
      }
      if (rule.pair) {
        var a = groupList(rule.pair[0]), b = groupList(rule.pair[1]);
        if (a.length && b.length) {
          var pairDrugs = [a[0], b[0]];
          var pf = make(rule, pairDrugs);
          pf.pairLabel = a[0].cn + ' + ' + b[0].cn;
          findings.push(pf);
        }
        return;
      }

      /* 常规单药规则 */
      var cands = ruleCandidates(rule);
      if (!cands.length) return;
      cands.forEach(function (d) { findings.push(make(rule, [d])); });
    });

    function make(rule, drugs) {
      var lv = levelOf(rule);
      return {
        ruleId: rule.id,
        table: rule.table,
        level: lv,
        levelLabel: LEVEL_LABEL[lv],
        drugIds: drugs.map(function (d) { return d.id; }),
        drugLabel: drugs.map(function (d) { return d.cn; }).join(' + '),
        drugEn: drugs.map(function (d) { return d.en; }).join(' + '),
        title: rule.title,
        risk: rule.risk,
        advice: rule.advice,
        q: rule.q,
        s: rule.s,
        alt: rule.alt || '',
        nonstd: !!rule.nonstd,
        src: rule.src || '',
        extra: ''
      };
    }

    /* 去重：同一规则 + 同一药物组合 */
    var seenKey = {}, unique = [];
    findings.forEach(function (f) {
      var k = f.ruleId + '|' + f.drugIds.join(',');
      if (!seenKey[k]) { seenKey[k] = 1; unique.push(f); }
    });
    findings = unique;

    findings.sort(function (x, y) {
      if (LEVEL_ORDER[x.level] !== LEVEL_ORDER[y.level]) return LEVEL_ORDER[x.level] - LEVEL_ORDER[y.level];
      if (TABLE_ORDER[x.table] !== TABLE_ORDER[y.table]) return (TABLE_ORDER[x.table] || 0) - (TABLE_ORDER[y.table] || 0);
      return x.drugIds.join(',').localeCompare(y.drugIds.join(','));
    });

    /* 指标 */
    var acDrugs = selected.filter(function (d) { return d.ac; });
    var cnsCls = [];
    data.cnsClasses.forEach(function (c) { if (c.groups.some(groupHas)) cnsCls.push(c.label); });

    var counts = { high: 0, mid: 0, low: 0 };
    var suppCounts = { high: 0, mid: 0, low: 0 };
    var suppCount = 0;
    findings.forEach(function (f) {
      if (f.nonstd) { suppCounts[f.level]++; suppCount++; } else { counts[f.level]++; }
    });

    /* 总等级只由 Beers 条目决定；补充提示单独呈现，不与标准混算 */
    var overall = counts.high > 0 ? 'high' : (counts.mid > 0 ? 'mid' : 'low');
    if (!counts.high && !counts.mid && !counts.low) overall = 'low';

    /* 附加提示（非 Beers 条目） */
    if (state.drugs.length >= 5) {
      notes.push({ kind: 'poly', level: 'mid', text: '多重用药（当前 ' + state.drugs.length + ' 种）：建议每 6 个月进行一次结构化用药重整，逐项确认适应证、剂量与疗程。' });
    }
    if (acDrugs.length === 1) {
      notes.push({ kind: 'ac', level: 'mid', text: '存在 1 种强抗胆碱能药物（' + acDrugs[0].cn + '）：虽未构成"≥2 种联用"，仍应评估其对认知与跌倒风险的个体影响。' });
    }
    if (cnsCls.length === 2) {
      notes.push({ kind: 'cns', level: 'mid', text: '已使用 2 类中枢活性药物：优先非药物方案，避免增加至 3 类。' });
    }
    if (renalSkipped > 0 && !state.crcl && !state.egfr && state.drugs.length) {
      notes.push({ kind: 'renal', level: 'low', text: '有 ' + renalSkipped + ' 条肾功能相关标准因缺少 CrCl/eGFR 数据未能评估，建议补充后复评。' });
    }
    if (state.setting === 'hospice') {
      notes.push({ kind: 'setting', level: 'low', text: '安宁疗护/临终关怀场景：Beers 标准明确不适用于该人群，本结果仅供其他场景参考。' });
    }
    if (!selected.length) {
      notes.push({ kind: 'empty', level: 'low', text: '尚未选择药物。' });
    }

    return {
      findings: findings,
      counts: counts,
      suppCounts: suppCounts,
      suppCount: suppCount,
      stdCount: findings.length - suppCount,
      overall: overall,
      overallLabel: LEVEL_LABEL[overall],
      metrics: {
        drugCount: selected.length,
        acCount: acDrugs.length,
        acDrugs: acDrugs.map(function (d) { return d.cn; }),
        cnsClassCount: cnsCls.length,
        cnsClasses: cnsCls,
        renalApplied: !!(state.crcl || state.egfr)
      },
      notes: notes,
      state: state
    };
  }

  root.BeersEngine = { evaluate: evaluate, LEVEL_LABEL: LEVEL_LABEL };
})(window);
