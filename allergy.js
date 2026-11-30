/*!
 * allergy.js —— 通用项目：过敏史交叉过敏提示（非 Beers，参考说明书/共识）
 * ------------------------------------------------------------------
 * 用法：
 *   BeersAllergy.evaluate('头孢曲松过敏', [{id:'x',cn:'头孢曲松',en:'Ceftriaxone'}])
 *   → { matched:[{...}], empty:false }
 * 设计原则：
 *   1. 只做“提示”，不给处方结论；每条都标注交叉机制与处理路径。
 *   2. 参考清单不依赖当前用药，便于处方前核对（“较为全面”）。
 *   3. 全部内容标注“非 Beers 原文”，不参与 Beers 风险等级。
 */
(function (root) {
  'use strict';

  /* 交叉等级：high 避免 / mid 慎用需评估 / low 交叉风险低 */
  var ALLERGENS = [
    {
      id: 'penicillin',
      label: '青霉素类过敏',
      kw: ['青霉素', '盘尼西林', '阿莫西林', '氨苄西林', '哌拉西林', '美洛西林', '替卡西林',
        'penicillin', 'amoxicillin', 'ampicillin', 'piperacillin'],
      mech: '主要抗原决定簇为 β-内酰胺环打开的青霉噻唑基；交叉反应更多取决于侧链（R1）结构是否相同。',
      advice: '同一药物及同侧链药物禁用；严重速发型反应（过敏性休克、喉头水肿、支气管痉挛）者，头孢与碳青霉烯需权衡，必要时皮试或换用非 β-内酰胺类。',
      groups: [
        { lv: 'high', title: '同类药物（禁用）', drugs: ['青霉素 G', '青霉素 V', '苄星青霉素', '普鲁卡因青霉素', '苄青霉素'] },
        { lv: 'high', title: '侧链相同或高度相似（交叉风险高，视为禁用）', drugs: ['氨苄西林', '阿莫西林', '阿莫西林克拉维酸', '氨苄西林舒巴坦', '哌拉西林', '哌拉西林他唑巴坦', '美洛西林', '替卡西林'] },
        { lv: 'mid', title: '头孢菌素：一代与部分二代侧链相似，交叉率约 1%–2%', drugs: ['头孢氨苄', '头孢拉定', '头孢羟氨苄', '头孢唑林', '头孢噻吩', '头孢克洛', '头孢呋辛'] },
        { lv: 'low', title: '三代/四代头孢、碳青霉烯、单环：交叉率 <1%–2%，非严重过敏者可谨慎使用', drugs: ['头孢曲松', '头孢噻肟', '头孢他啶', '头孢哌酮', '头孢吡肟', '亚胺培南', '美罗培南', '厄他培南', '氨曲南'] },
        { lv: 'mid', title: 'β-内酰胺酶抑制剂（本身亦可致敏）', drugs: ['舒巴坦', '他唑巴坦', '克拉维酸'] }
      ]
    },
    {
      id: 'cephalosporin',
      label: '头孢菌素类过敏',
      kw: ['头孢', 'cef', 'ceph', 'cephalosporin', '先锋'],
      mech: '交叉反应主要看 C-7 位（R1）侧链是否与其他头孢或青霉素相同，而非“第几代”。',
      advice: '先确认具体品种与反应类型：仅皮疹者可按侧链差异选药并观察；速发型/严重反应者避免同侧链药物，必要时皮试或换非 β-内酰胺类。含 N-甲基硫四氮唑（MTDT）侧链者另需注意低凝血酶原血症与双硫仑样反应。',
      groups: [
        { lv: 'high', title: '同一品种（禁用）', drugs: ['头孢曲松', '头孢噻肟', '头孢哌酮', '头孢哌酮舒巴坦', '头孢他啶', '头孢唑林', '头孢呋辛', '头孢克洛', '头孢氨苄', '头孢拉定', '头孢吡肟', '头孢西丁', '头孢美唑', '头孢米诺', '拉氧头孢', '头孢孟多', '头孢替安'] },
        { lv: 'high', title: 'R1 侧链相同/相近（交叉风险高，通常避免）',
          note: '头孢曲松 ↔ 头孢噻肟（同含甲氧肟基）；头孢他啶 ↔ 氨曲南；头孢呋辛 ↔ 头孢呋辛酯',
          drugs: ['头孢曲松', '头孢噻肟', '头孢他啶', '氨曲南', '头孢呋辛', '头孢呋辛酯'] },
        { lv: 'mid', title: '其他头孢菌素（侧链不同，风险相对低，需评估后使用）', drugs: ['头孢唑林', '头孢氨苄', '头孢拉定', '头孢克洛', '头孢吡肟', '头孢西丁', '头孢美唑', '头孢米诺'] },
        { lv: 'mid', title: '青霉素类（若同时有青霉素过敏史则按青霉素条目处理）', drugs: ['青霉素 G', '阿莫西林', '氨苄西林', '哌拉西林'] },
        { lv: 'low', title: '碳青霉烯类：与头孢交叉率低（<1%），严重速发型过敏者仍需谨慎', drugs: ['亚胺培南', '美罗培南', '厄他培南'] },
        { lv: 'mid', title: '含 MTDT 侧链（低凝血酶原 / 双硫仑样反应，与过敏无关但常同时出现）', drugs: ['头孢哌酮', '头孢哌酮舒巴坦', '头孢孟多', '头孢替安', '头孢美唑', '头孢米诺', '拉氧头孢'] }
      ]
    },
    {
      id: 'sulfonamide',
      label: '磺胺类 / 含磺酰基药物过敏',
      kw: ['磺胺', '磺酰', 'sulfa', 'sulfonamide', 'sulfamethoxazole', '复方新诺明'],
      mech: '致敏基团为 -SO₂NH₂（磺胺基）。含该结构的非抗菌药同样可能诱发交叉过敏（并非所有“含硫”药物都相关）。',
      advice: '避免所有含磺胺基药物；确有需要时口服激发/脱敏仅限专科评估。磺酰脲类、噻嗪类、袢利尿剂、塞来昔布、乙酰唑胺、丙磺舒均需重新评估。',
      groups: [
        { lv: 'high', title: '磺胺类抗菌药（禁用）', drugs: ['磺胺甲噁唑', '复方磺胺甲噁唑', '磺胺嘧啶', '磺胺嘧啶银', '柳氮磺吡啶', '磺胺多辛', '氨苯砜'] },
        { lv: 'high', title: '磺酰脲类降糖药（交叉过敏证据较明确）', drugs: ['格列本脲', '格列美脲', '格列吡嗪', '格列齐特', '格列喹酮', '氯磺丙脲'] },
        { lv: 'mid', title: '噻嗪类 / 噻嗪样利尿剂', drugs: ['氢氯噻嗪', '氯噻酮', '吲达帕胺', '美托拉宗'] },
        { lv: 'mid', title: '袢利尿剂（呋塞米、布美他尼、托拉塞米，含磺胺基）', drugs: ['呋塞米', '布美他尼', '托拉塞米'] },
        { lv: 'mid', title: '碳酸酐酶抑制剂', drugs: ['乙酰唑胺', '醋甲唑胺'] },
        { lv: 'mid', title: '其他含磺胺基药物', drugs: ['塞来昔布', '丙磺舒', '磺达肝癸钠'] }
      ]
    },
    {
      id: 'sulfur',
      label: '含硫原子药物（广义）过敏',
      kw: ['含硫', '硫原子', '硫', 'sulfur', 'thio', '巯基'],
      mech: '“含硫”是结构特征而非单一抗原决定簇：磺胺基（-SO₂NH₂）、巯基（-SH）、硫醚（-S-）、硫杂环（噻吩/噻唑/MTDT）致敏机制各不相同，交叉反应不能一概而论，需按具体基团判断。',
      advice: '先明确是哪类含硫结构过敏：磺胺基过敏→按磺胺条目处理；巯基类（卡托普利、青霉胺、甲巯咪唑）→同类互换需谨慎；硫醚/硫杂环→多无明确交叉，可小剂量试用并观察。切勿仅因“含硫”就停用全部药物。',
      groups: [
        { lv: 'high', title: '磺胺基（-SO₂NH₂）类', note: '与上一条“磺胺类过敏”同源，交叉最明确', drugs: ['复方磺胺甲噁唑', '磺胺嘧啶', '柳氮磺吡啶', '格列本脲', '格列美脲', '格列吡嗪', '格列齐特', '氢氯噻嗪', '吲达帕胺', '呋塞米', '托拉塞米', '布美他尼', '乙酰唑胺', '塞来昔布', '丙磺舒'] },
        { lv: 'mid', title: '巯基（-SH）/ 硫脲类', note: '同类药物间可能交叉（皮疹、粒细胞缺乏、ANCA 相关血管炎）', drugs: ['卡托普利', '青霉胺', '甲巯咪唑', '丙硫氧嘧啶', '乙酰半胱氨酸', '谷胱甘肽'] },
        { lv: 'mid', title: '硫杂环 / 硫醚', note: '噻吩并吡啶（抗血小板）与苯并咪唑硫醚（PPI）多无彼此交叉', drugs: ['氯吡格雷', '普拉格雷', '替格瑞洛', '噻氯匹定', '奥美拉唑', '埃索美拉唑', '兰索拉唑', '泮托拉唑', '雷贝拉唑', '右兰索拉唑'] },
        { lv: 'mid', title: '含 MTDT 侧链头孢（硫杂环）', drugs: ['头孢哌酮', '头孢哌酮舒巴坦', '头孢孟多', '头孢替安', '头孢美唑', '头孢米诺'] },
        { lv: 'mid', title: '嘌呤类含硫药物（硫唑嘌呤、巯嘌呤）', drugs: ['硫唑嘌呤', '巯嘌呤', '别嘌醇'] },
        { lv: 'low', title: '无机硫酸盐 / 含硫辅料（硫酸亚铁、硫酸镁、硫酸鱼精蛋白）：与上述基团无关', drugs: ['硫酸亚铁', '硫酸镁', '硫酸鱼精蛋白'] }
      ]
    },
    {
      id: 'nsaid',
      label: '阿司匹林 / NSAIDs 过敏',
      kw: ['阿司匹林', '阿斯匹林', 'NSAID', 'nsaid', '布洛芬', '解热镇痛', '非甾体', 'aspirin', 'ibuprofen', ' COX'],
      mech: '多为 COX-1 抑制相关的类效应（非免疫性），表现为哮喘-鼻息肉-阿司匹林不耐受（AERD）、荨麻疹/血管性水肿；也可能为单一药物的免疫性过敏。',
      advice: 'AERD 者避免所有非选择性 NSAIDs 及高剂量阿司匹林；确需抗血小板时可行阿司匹林脱敏。选择性 COX-2 抑制剂（塞来昔布）多数可耐受，但需专科评估。',
      groups: [
        { lv: 'high', title: '非选择性 NSAIDs（类效应，通常全部避免）', drugs: ['阿司匹林', '阿司匹林 >325 mg/d', '布洛芬', '双氯芬酸', '萘普生', '吲哚美辛', '美洛昔康', '吡罗昔康', '酮咯酸', '氟比洛芬', '萘丁美酮', '舒林酸', '依托度酸', '奥沙普秦', '二氟尼柳', '酮洛芬', '非诺洛芬', '甲芬那酸', '甲氯芬那酸', '托美丁'] },
        { lv: 'mid', title: '选择性 COX-2 抑制剂（多数可耐受，需评估）', drugs: ['塞来昔布', '依托考昔'] },
        { lv: 'low', title: '对乙酰氨基酚：通常可安全使用（每日 ≤3 g）', drugs: ['对乙酰氨基酚'] }
      ]
    },
    {
      id: 'contrast',
      label: '碘造影剂过敏',
      kw: ['造影剂', '碘', 'contrast', 'iodine', '碘海醇', '碘克沙醇'],
      mech: '为对造影剂分子的反应，与“海鲜过敏”“碘过敏”无明确关联；既往造影剂反应是最强的预测因素。',
      advice: '记录既往反应类型与所用品种；再次检查前预防用药（糖皮质激素+抗组胺）、改用低渗/等渗造影剂，并备抢救。含碘消毒剂、含碘药物（胺碘酮、碘化钾）与之无交叉。',
      groups: [
        { lv: 'mid', title: '含碘对比剂（需预防用药与替代方案评估）', drugs: ['碘海醇', '碘克沙醇', '碘佛醇', '碘普罗胺', '泛影葡胺'] },
        { lv: 'low', title: '含碘药物：与造影剂反应无交叉', drugs: ['胺碘酮', '碘化钾', '左甲状腺素'] }
      ]
    }
  ];

  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ''); }

  /* 名称匹配：双向包含，避免“头孢曲松”被“头孢”误配 */
  function nameHit(drugCn, drugEn, target) {
    var t = norm(target), cn = norm(drugCn), en = norm(drugEn || '');
    if (!t) return false;
    if (cn === t || en === t) return true;
    if (t.length >= 3 && (cn.indexOf(t) >= 0 || en.indexOf(t) >= 0)) return true;
    if (cn.length >= 3 && t.indexOf(cn) >= 0) return true;
    return false;
  }

  /**
   * @param {string} text  过敏史自由文本
   * @param {Array}  drugs 当前用药 [{id,cn,en}]
   */
  function evaluate(text, drugs) {
    var t = norm(text);
    var list = drugs || [];
    var out = { text: String(text || ''), matched: [], any: false };

    if (!t) return out;

    ALLERGENS.forEach(function (a) {
      var hitKw = a.kw.filter(function (k) { return t.indexOf(norm(k)) >= 0; });
      if (!hitKw.length) return;
      /* 去掉被更长命中词包含的短词，避免“含硫 / 硫”重复展示 */
      hitKw = hitKw.filter(function (k) {
        return !hitKw.some(function (o) { return o !== k && norm(o).length > norm(k).length && norm(o).indexOf(norm(k)) >= 0; });
      });

      var hits = [], seen = {};
      a.groups.forEach(function (g) {
        g.drugs.forEach(function (dn) {
          list.forEach(function (d) {
            if (seen[d.id]) return;
            if (nameHit(d.cn, d.en, dn)) {
              seen[d.id] = 1;
              hits.push({ id: d.id, cn: d.cn, en: d.en, lv: g.lv, group: g.title });
            }
          });
        });
      });

      out.matched.push({
        id: a.id, label: a.label, hitKw: hitKw, mech: a.mech, advice: a.advice,
        groups: a.groups, hits: hits,
        top: hits.reduce(function (m, h) {
          var o = { high: 0, mid: 1, low: 2 };
          return (m === null || o[h.lv] < o[m]) ? h.lv : m;
        }, null)
      });
    });

    out.any = out.matched.length > 0;
    var uniq = {}, worst = null, ord = { high: 0, mid: 1, low: 2 };
    out.matched.forEach(function (m) {
      m.hits.forEach(function (h) {
        uniq[h.id] = 1;
        if (worst === null || ord[h.lv] < ord[worst]) worst = h.lv;
      });
    });
    out.uniqCount = Object.keys(uniq).length;
    out.worst = worst;
    out.hitCount = out.matched.reduce(function (s, m) { return s + m.hits.length; }, 0);
    return out;
  }

  root.BeersAllergy = { evaluate: evaluate, allergens: ALLERGENS };
})(window);
