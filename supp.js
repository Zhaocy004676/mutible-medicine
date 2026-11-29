/*!
 * 补充提示层（非 Beers 标准）
 * ------------------------------------------------------------------
 * 用途：收录中国老年慢病用药中常见、但 2023 AGS Beers Criteria® 未涵盖的
 *       药物相互作用与不良反应要点，供处方审核时一并核对。
 * 来源：国内药品说明书、【注意事项】【禁忌】【药物相互作用】栏，
 *       以及老年多重用药共识；不是 Beers 原文，未经系统评价。
 * 说明：本文件独立于 data.js。删除 supp.js 或去掉 index.html 中的
 *       <script src="supp.js"> 即可完全回到纯 Beers 版本。
 * 重要：本层内容仅作“提示”，不构成处方建议；一切以现行说明书与
 *       本院药品目录为准，调整用药须由处方医师决定。
 */
window.BEERS_SUPP = (function () {
  'use strict';

  var G = {
    metformin: { label: '二甲双胍', cat: '内分泌', items: [['二甲双胍', 'Metformin']] },
    levothyroxine: { label: '左甲状腺素', cat: '内分泌', items: [['左甲状腺素', 'Levothyroxine']] },
    dpp4: { label: 'DPP-4 抑制剂', cat: '内分泌', items: [['西格列汀', 'Sitagliptin'], ['利格列汀', 'Linagliptin']] },
    acarbose: { label: 'α-糖苷酶抑制剂', cat: '内分泌', items: [['阿卡波糖', 'Acarbose']] },
    insulin_long: { label: '基础胰岛素', cat: '内分泌', items: [['甘精胰岛素', 'Insulin glargine'], ['地特胰岛素', 'Insulin detemir']] },

    statin: {
      label: '他汀类', cat: '心血管与抗血栓',
      items: [['阿托伐他汀', 'Atorvastatin'], ['辛伐他汀', 'Simvastatin'], ['瑞舒伐他汀', 'Rosuvastatin']]
    },
    clopidogrel: { label: '氯吡格雷', cat: '心血管与抗血栓', items: [['氯吡格雷', 'Clopidogrel']] },
    amlodipine: { label: '氨氯地平', cat: '心血管与抗血栓', items: [['氨氯地平', 'Amlodipine']] },
    bb: { label: 'β 受体阻滞剂', cat: '心血管与抗血栓', items: [['美托洛尔', 'Metoprolol'], ['比索洛尔', 'Bisoprolol']] },
    nitrate: {
      label: '硝酸酯类', cat: '心血管与抗血栓',
      items: [['单硝酸异山梨酯', 'Isosorbide mononitrate'], ['硝酸甘油', 'Nitroglycerin']]
    },

    alendronate: { label: '口服双膦酸盐', cat: '骨骼与代谢', items: [['阿仑膦酸钠', 'Alendronate'], ['利塞膦酸钠', 'Risedronate']] },
    calcium: { label: '钙剂', cat: '电解质与营养', items: [['碳酸钙', 'Calcium carbonate'], ['枸橼酸钙', 'Calcium citrate']] },
    iron: { label: '口服铁剂', cat: '电解质与营养', items: [['硫酸亚铁', 'Ferrous sulfate'], ['琥珀酸亚铁', 'Ferrous succinate']] },
    potassium: { label: '补钾制剂', cat: '电解质与营养', items: [['氯化钾', 'Potassium chloride']] },

    licorice: { label: '含甘草制剂', cat: '呼吸系统', items: [['复方甘草片', 'Compound licorice tablets'], ['甘草合剂', 'Licorice mixture']] },
    domperidone: { label: '多潘立酮', cat: '消化系统', items: [['多潘立酮', 'Domperidone']] },
    levofloxacin: { label: '左氧氟沙星', cat: '抗感染药', items: [['左氧氟沙星', 'Levofloxacin']] },

    allopurinol: { label: '别嘌醇', cat: '其他', items: [['别嘌醇', 'Allopurinol']] },
    febuxostat: { label: '非布司他', cat: '其他', items: [['非布司他', 'Febuxostat']] },
    tamsulosin: { label: '坦索罗辛', cat: '泌尿系统', items: [['坦索罗辛', 'Tamsulosin']] },
    finasteride: { label: '5α 还原酶抑制剂', cat: '泌尿系统', items: [['非那雄胺', 'Finasteride'], ['度他雄胺', 'Dutasteride']] },
    /* 高级别抗菌药物 */
    imipenem: { label: '亚胺培南西司他丁', cat: '抗感染药', items: [['亚胺培南西司他丁', 'Imipenem-cilastatin']] },
    meropenem: { label: '美罗培南', cat: '抗感染药', items: [['美罗培南', 'Meropenem']] },
    tigecycline: { label: '替加环素', cat: '抗感染药', items: [['替加环素', 'Tigecycline']] },
    piptazo: { label: '哌拉西林他唑巴坦', cat: '抗感染药', items: [['哌拉西林他唑巴坦', 'Piperacillin-tazobactam']] },
    cefoperazone: { label: '头孢哌酮舒巴坦', cat: '抗感染药', items: [['头孢哌酮舒巴坦', 'Cefoperazone-sulbactam']] },
    ceftriaxone: { label: '头孢曲松', cat: '抗感染药', items: [['头孢曲松', 'Ceftriaxone']] },
    cefotaxime: { label: '头孢噻肟', cat: '抗感染药', items: [['头孢噻肟', 'Cefotaxime']] },

    /* 常用抗病毒药 */
    aciclovir: { label: '阿昔洛韦类', cat: '抗病毒药', items: [['阿昔洛韦', 'Aciclovir'], ['伐昔洛韦', 'Valaciclovir']] },
    ganciclovir: { label: '更昔洛韦', cat: '抗病毒药', items: [['更昔洛韦', 'Ganciclovir']] },
    oseltamivir: { label: '奥司他韦', cat: '抗病毒药', items: [['奥司他韦', 'Oseltamivir']] },
    entecavir: { label: '恩替卡韦', cat: '抗病毒药', items: [['恩替卡韦', 'Entecavir']] },
    ribavirin: { label: '利巴韦林', cat: '抗病毒药', items: [['利巴韦林', 'Ribavirin']] },

    paracetamol: { label: '对乙酰氨基酚', cat: '镇痛与肌松', items: [['对乙酰氨基酚', 'Paracetamol']] },

    ginkgo: { label: '银杏叶提取物', cat: '中成药与植物药', items: [['银杏叶提取物', 'Ginkgo biloba extract']] },
    danshen: { label: '含丹参/三七制剂', cat: '中成药与植物药', items: [['复方丹参滴丸', 'Compound Danshen dripping pills'], ['丹参片', 'Danshen tablets']] }
  };

  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  var DRUGS = [], seen = {};
  Object.keys(G).forEach(function (k) {
    var g = G[k];
    g.items.forEach(function (it) {
      var cn = it[0], en = it[1], id = slug(en);
      if (seen[id]) { if (seen[id].groups.indexOf(k) < 0) seen[id].groups.push(k); return; }
      var rec = { id: id, cn: cn, en: en, groups: [k], ac: false, cns: false, cat: g.cat, supp: true };
      seen[id] = rec; DRUGS.push(rec);
    });
  });

  /* 情境开关（仅用于补充层判断） */
  var FLAGS = [
    { id: 'iv_contrast', label: '近期接受碘造影剂检查（含增强 CT / 冠脉造影）', def: false, showIf: ['metformin'], hint: '补充层：二甲双胍与造影剂' }
  ];

  var R = [];
  function add(o) { o.table = '补充'; o.nonstd = true; o.src = o.src || '药品说明书'; R.push(o); }

  /* ---------- 降糖 ---------- */
  add({
    id: 's-metformin-renal', level: 'high', g: 'metformin', renal: { metric: 'egfr', lt: 30 },
    title: '二甲双胍 · eGFR < 30 ml/min/1.73m²',
    risk: '说明书列为禁忌。肾功能明显下降时二甲双胍蓄积，乳酸酸中毒风险升高，老年患者表现常不典型（乏力、纳差、呼吸深快、意识改变），病死率高。',
    advice: '停用二甲双胍，改用不受肾功能限制或可按 eGFR 调整的降糖方案（如 DPP-4 抑制剂、胰岛素）；已发生急性病、脱水、心衰加重时也应暂停。',
    src: '说明书【禁忌】+ 老年糖尿病共识'
  });
  add({
    id: 's-metformin-contrast', level: 'mid', g: 'metformin', when: function (f) { return !!f.iv_contrast; },
    title: '二甲双胍 · 与碘造影剂',
    risk: '造影剂可致急性肾损伤，使二甲双胍清除减少，诱发乳酸酸中毒；eGFR 越低风险越高。',
    advice: '择期检查前按肾功能暂停二甲双胍（eGFR 30–60 建议提前 48 h），检查后 48–72 h 复查肾功能无恶化再恢复；急诊造影后密切监测。',
    src: '说明书【注意事项】+ 造影剂使用共识'
  });
  add({
    id: 's-sita-su', level: 'mid', pair: ['dpp4', 'sulfonylurea'],
    title: 'DPP-4 抑制剂 + 磺脲类',
    risk: '两类药物均促胰岛素分泌，联用低血糖风险叠加；老年、低体重、eGFR 下降者更明显。',
    advice: '联用时磺脲类起始减量 10%–50%（按血糖与肾功能），加强自我血糖监测；反复低血糖优先停用磺脲类。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-acarbose', level: 'low', g: 'acarbose',
    title: '阿卡波糖 · 使用要点',
    risk: '主要不良反应为腹胀、排气增多、腹泻，老年人可因进食减少而加重营养不良；单用不引起低血糖，但与磺脲类/胰岛素联用时可发生。低血糖时蔗糖纠正无效。',
    advice: '随第一口饭嚼服；低血糖须口服葡萄糖（不可用蔗糖/果汁）；eGFR < 25 不建议使用；反复腹胀、体重下降者评估是否继续。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-sglt2-loop', level: 'mid', pair: ['sglt2', 'loop'],
    title: 'SGLT-2 抑制剂 + 袢利尿剂',
    risk: '渗透性利尿叠加，老年易出现容量不足、体位性低血压、肾前性 AKI；感染、禁食、手术期间有正常血糖性酮症酸中毒（euDKA）风险。',
    advice: '评估容量状态，必要时减少利尿剂剂量；出现恶心、呕吐、腹痛、乏力时查血酮；择期手术前 3–4 天暂停。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-glargine-bb', level: 'mid', pair: ['insulin_long', 'bb'],
    title: '基础胰岛素 + β 受体阻滞剂',
    risk: 'β 受体阻滞剂可掩盖心悸、震颤等低血糖交感症状，仅保留出汗，使低血糖被漏诊；老年认知障碍者更难识别。',
    advice: '加强空腹与夜间血糖监测，教育家属识别非典型表现；优先选择低血糖风险小的基础胰岛素方案并个体化目标。',
    src: '说明书【药物相互作用】'
  });

  /* ---------- 甲状腺 / 骨代谢 / 电解质 ---------- */
  add({
    id: 's-levo-calcium', level: 'mid', pair: ['levothyroxine', 'calcium'],
    title: '左甲状腺素 + 钙剂',
    risk: '钙剂在肠道与左甲状腺素形成难溶复合物，吸收减少，TSH 回升、替代不足。',
    advice: '两药间隔至少 4 h（左甲状腺素晨起空腹服用，钙剂放至午/晚餐后）；调整后 6–8 周复查 TSH。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-levo-iron', level: 'mid', pair: ['levothyroxine', 'iron'],
    title: '左甲状腺素 + 口服铁剂',
    risk: '铁剂显著降低左甲状腺素吸收，是老年贫血患者 TSH 波动、乏力加重的常见原因。',
    advice: '间隔至少 4 h 服用；补铁期间复查 TSH 并据结果调整剂量。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-levo-ppi', level: 'low', pair: ['levothyroxine', 'ppi'],
    title: '左甲状腺素 + 质子泵抑制剂',
    risk: '胃内酸度下降使部分剂型溶出与吸收减少，长期 PPI 使用者可能需要更高剂量。',
    advice: '监测 TSH；必要时改用液体剂型或调整服药时间，避免与 PPI 同服。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-levo-start', level: 'low', g: 'levothyroxine',
    title: '左甲状腺素 · 老年起始剂量',
    risk: '老年尤其合并冠心病、房颤者，足量起始可诱发心绞痛、心律失常；过量长期使用增加房颤与骨质疏松风险。',
    advice: '起始 12.5–25 μg/d，每 4–6 周按 TSH 递增；合并冠心病者更慢；避免与豆制品、高纤维同服。',
    src: '说明书【用法用量】+ 老年甲状腺共识'
  });
  add({
    id: 's-alen-renal', level: 'mid', g: 'alendronate', renal: { metric: 'egfr', lt: 35 },
    title: '口服双膦酸盐 · eGFR < 35',
    risk: '肾功能明显下降时药物蓄积，低钙血症与肾损害风险增加；说明书不建议该人群使用。',
    advice: '暂缓或改用其他机制的抗骨质疏松方案（如地舒单抗，需评估低钙与颌骨坏死风险）；先纠正低钙与维生素 D 不足。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-alen-use', level: 'low', g: 'alendronate',
    title: '口服双膦酸盐 · 服用方法与食管风险',
    risk: '服药后平卧或饮水不足可致食管炎、食管溃疡；与钙剂、铁剂、抗酸药同服则吸收显著下降。',
    advice: '晨起空腹以 200 ml 白水整片吞服，服药后保持直立或行走至少 30 min，当日首次进食前不服其他药物；与钙/铁/抗酸药间隔 ≥ 2 h；食管狭窄、不能直立、吞咽困难者禁用。',
    src: '说明书【用法用量】【禁忌】'
  });
  add({
    id: 's-alen-calcium', level: 'low', pair: ['alendronate', 'calcium'],
    title: '口服双膦酸盐 + 钙剂',
    risk: '同服时两者相互结合，双膦酸盐吸收率可降至极低，抗骨质疏松效果丧失。',
    advice: '钙剂与双膦酸盐间隔至少 2 h（建议钙剂随餐、双膦酸盐晨起空腹）。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-potassium-ksparing', level: 'mid', pair: ['potassium', 'ksparing'],
    title: '补钾制剂 + 保钾利尿剂',
    risk: '血钾叠加升高，老年合并 eGFR 下降、脱水或糖尿病者更易发生高钾血症，可致乏力、心律失常甚至心脏骤停。',
    advice: '避免常规联用；确需补钾时从小剂量开始并在 1 周内复查血钾与肾功能；与 ACEI/ARB、复方甘草片同用时风险进一步升高。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-calcium-thiazide', level: 'low', pair: ['calcium', 'loop'],
    title: '钙剂 + 利尿剂',
    risk: '噻嗪类减少尿钙排泄，与钙剂联用可致高钙血症（乏力、便秘、意识改变、心律失常）；袢利尿剂则相反，易致低钙。',
    advice: '钙剂日元素钙不超过 600 mg（分次）；联用噻嗪类时监测血钙，联用袢利尿剂时监测血钙与血镁。',
    src: '说明书【药物相互作用】'
  });

  /* ---------- 他汀 / 抗血小板 / 心血管 ---------- */
  add({
    id: 's-statin-macro', level: 'high', pair: ['statin', 'macrolide'],
    title: '他汀类 + 大环内酯类（克拉霉素/红霉素）',
    risk: 'CYP3A4 被强抑制，辛伐他汀、阿托伐他汀血药浓度成倍升高，肌痛、肌酸激酶升高、横纹肌溶解风险显著增加；辛伐他汀与克拉霉素属禁忌合用。',
    advice: '优先改用阿奇霉素（相互作用小）或非 CYP3A4 依赖的抗菌药；确需联用时暂停他汀 3–5 天，或辛伐他汀换为瑞舒伐他汀/普伐他汀。',
    src: '说明书【禁忌】【药物相互作用】'
  });
  add({
    id: 's-statin-ccb', level: 'mid', pair: ['statin', 'ccb_nonDHP'],
    title: '辛伐他汀 + 维拉帕米/地尔硫䓬',
    risk: '非二氢吡啶类钙拮抗剂抑制 CYP3A4，辛伐他汀暴露升高，肌病风险增加；与维拉帕米合用时辛伐他汀限量 10 mg/d。',
    advice: '辛伐他汀减至 ≤10 mg/d 或改用瑞舒伐他汀；出现肌痛、乏力、深色尿时查 CK 并停药。',
    src: '说明书【用法用量】【药物相互作用】'
  });
  add({
    id: 's-statin-amio', level: 'mid', pair: ['statin', 'amiodarone'],
    title: '辛伐他汀 + 胺碘酮',
    risk: '胺碘酮抑制 CYP3A4，辛伐他汀肌病风险升高，说明书限定合用时辛伐他汀不超过 20 mg/d。',
    advice: '辛伐他汀减至 ≤20 mg/d，或换用不经 CYP3A4 代谢的他汀；监测肌痛与 CK。',
    src: '说明书【用法用量】'
  });
  add({
    id: 's-clopi-ppi', level: 'mid', pair: ['clopidogrel', 'ppi'],
    title: '氯吡格雷 + 奥美拉唑/埃索美拉唑',
    risk: '强效 CYP2C19 抑制剂减少氯吡格雷活性代谢物生成，抗血小板作用减弱，支架内血栓与心血管事件风险可能升高。',
    advice: '需胃保护时优先选泮托拉唑或雷贝拉唑（相互作用弱）；高危患者可评估改用替格瑞洛（出血风险更高，需权衡）。',
    src: '说明书【药物相互作用】+ 抗血小板共识'
  });
  add({
    id: 's-dapt', level: 'mid', pair: ['clopidogrel', 'aspirin'],
    title: '氯吡格雷 + 阿司匹林（双联抗血小板）',
    risk: '出血风险叠加，老年尤其合并肾功能下降、低体重、既往消化道出血者，颅内与消化道出血明显增加。',
    advice: '严格限定适应证与疗程（支架术后按方案，多数 6–12 个月后降阶为单药）；常规加用 PPI；监测黑便、瘀斑、血红蛋白。',
    src: '说明书【注意事项】+ 双联抗血小板共识'
  });
  add({
    id: 's-clopi-oac', level: 'high', pair: ['clopidogrel', 'warfarin'],
    title: '氯吡格雷 + 口服抗凝药（三联抗栓）',
    risk: '三联抗栓（抗凝 + 双联抗血小板）在老年人群中大出血风险成倍增加，颅内出血后果严重。',
    advice: '仅在支架术后短期（通常 ≤1 个月，按出血风险个体化）使用三联，随后改为抗凝 + 单一抗血小板；加用 PPI，控制血压，定期评估 HAS-BLED。',
    src: '说明书【注意事项】+ 房颤抗栓共识'
  });
  add({
    id: 's-bb-ccb', level: 'high', pair: ['bb', 'ccb_nonDHP'],
    title: 'β 受体阻滞剂 + 维拉帕米/地尔硫䓬',
    risk: '负性变时、负性传导与负性肌力作用叠加，可致严重心动过缓、房室传导阻滞、低血压，HFrEF 患者可诱发心衰失代偿。',
    advice: '一般避免联用；必须联用时减量并监测心率、血压与心电图，静息心率 <55 次/分或出现头晕、黑矇时停药。',
    src: '说明书【注意事项】【禁忌】'
  });
  add({
    id: 's-aml-statin', level: 'low', pair: ['amlodipine', 'statin'],
    title: '氨氯地平 + 辛伐他汀',
    risk: '氨氯地平抑制 CYP3A4，辛伐他汀暴露升高，说明书限定合用时辛伐他汀不超过 20 mg/d。',
    advice: '辛伐他汀 ≤20 mg/d，或改用阿托伐他汀/瑞舒伐他汀；出现肌痛时查 CK。',
    src: '说明书【用法用量】'
  });
  add({
    id: 's-nitrate', level: 'low', g: 'nitrate',
    title: '硝酸酯类 · 耐药与禁忌',
    risk: '持续给药产生耐受，抗心绞痛效果下降；与 PDE5 抑制剂（西地那非等）合用可致严重低血压，属绝对禁忌。',
    advice: '保证每日 8–12 h 无硝酸酯间期（如夜间停用）；处方前询问是否使用 PDE5 抑制剂或相关中成药/保健品；避免突然停药诱发反跳。',
    src: '说明书【注意事项】【禁忌】'
  });

  /* ---------- 甘草 / 消化 / 抗菌 ---------- */
  add({
    id: 's-licorice', level: 'mid', g: 'licorice',
    title: '含甘草制剂 · 假性醛固酮增多',
    risk: '甘草酸抑制 11β-HSD2，产生盐皮质激素样作用：低钾血症、水钠潴留、高血压、水肿、乏力，老年人可诱发心律失常与肌无力；长期含服/大剂量更明显。',
    advice: '避免长期使用；用药期间监测血压、血钾；合并高血压、心衰、肾病者慎用；已出现低钾时停用并补钾。',
    src: '说明书【注意事项】+ 甘草制剂安全性文献'
  });
  add({
    id: 's-licorice-digoxin', level: 'high', pair: ['licorice', 'digoxin'],
    title: '含甘草制剂 + 地高辛',
    risk: '甘草致低钾、低镁，显著增强地高辛毒性，可诱发严重室性心律失常；老年肾功能下降时风险更高。',
    advice: '避免联用；必须使用时监测血钾、血镁与地高辛浓度，必要时补钾镁并降低地高辛剂量。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-domperidone', level: 'mid', g: 'domperidone',
    title: '多潘立酮 · QT 延长',
    risk: '可延长 QT 间期，老年、心脏病、电解质紊乱者发生室性心律失常（含 TdP）风险升高；说明书建议 60 岁以上及日剂量 >30 mg 慎用。',
    advice: '小剂量、短期使用（成人 10 mg tid，餐前）；用药前查心电图与血钾，避免与强 CYP3A4 抑制剂、其他 QT 延长药合用；出现心悸、晕厥即停。',
    src: '说明书【注意事项】【禁忌】'
  });
  add({
    id: 's-domp-macro', level: 'high', pair: ['domperidone', 'macrolide'],
    title: '多潘立酮 + 克拉霉素/红霉素',
    risk: 'CYP3A4 抑制使多潘立酮浓度大幅升高，QT 延长与 TdP 风险显著增加；说明书列为禁忌合用。',
    advice: '禁止联用；需促动力时改用莫沙必利（仍需评估 QT）或调整抗感染方案。',
    src: '说明书【禁忌】'
  });
  add({
    id: 's-levo-su', level: 'mid', pair: ['levofloxacin', 'sulfonylurea'],
    title: '左氧氟沙星 + 磺脲类/胰岛素',
    risk: '氟喹诺酮类可致血糖紊乱（低血糖或高血糖），与磺脲类联用时严重低血糖已有报道，老年与肾功能下降者风险更高。',
    advice: '用药期间加强血糖监测，必要时暂时减少磺脲类剂量；出现出汗、心悸、意识改变时立即测血糖。',
    src: '说明书【注意事项】【药物相互作用】'
  });
  add({
    id: 's-levo-qt', level: 'high', pair: ['levofloxacin', 'amiodarone'],
    title: '左氧氟沙星 + 胺碘酮',
    risk: '两者均延长 QT 间期，叠加后 TdP 风险明显升高，尤其合并低钾、心动过缓、结构性心脏病时。',
    advice: '避免联用，改用不影响 QT 的抗菌药（如头孢类，按药敏）；必须联用时监测心电图与血钾镁。',
    src: '说明书【注意事项】【药物相互作用】'
  });
  add({
    id: 's-levo-warfarin', level: 'mid', pair: ['levofloxacin', 'warfarin'],
    title: '左氧氟沙星 + 华法林',
    risk: '可增强华法林抗凝作用并抑制肠道菌群合成维生素 K，INR 升高、出血风险增加。',
    advice: '开始与停用抗菌药后 3–5 天内各测一次 INR，必要时调整华法林剂量；观察牙龈出血、黑便、皮下瘀斑。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-levo-cation', level: 'low', pair: ['levofloxacin', 'calcium'],
    title: '左氧氟沙星 + 钙/铁/镁制剂',
    risk: '多价金属离子与喹诺酮螯合，抗菌药吸收显著减少，可能导致治疗失败。',
    advice: '左氧氟沙星与钙剂、铁剂、含镁抗酸药间隔至少 2 h（抗酸药建议间隔 2–4 h）。',
    src: '说明书【药物相互作用】'
  });

  /* ---------- 其他慢病用药 ---------- */
  add({
    id: 's-allopurinol', level: 'mid', g: 'allopurinol',
    title: '别嘌醇 · 超敏反应与剂量',
    risk: '可致重症药疹（SJS/TEN），汉族 HLA-B*5801 携带率高，风险显著；肾功能下降时蓄积，皮疹与肝损更常见。起始即足量易诱发痛风发作。',
    advice: '有条件者用药前查 HLA-B*5801（阳性禁用）；按 eGFR 减量（eGFR 15–30 建议 ≤100 mg/d）；从小剂量起始并预防性抗炎；出现皮疹立即停药。',
    src: '说明书【注意事项】+ 痛风共识'
  });
  add({
    id: 's-febuxostat', level: 'mid', g: 'febuxostat',
    title: '非布司他 · 心血管风险',
    risk: '大型研究提示合并心血管疾病者心血管死亡风险可能升高；老年、eGFR < 30 者需慎用。',
    advice: '合并明确 CVD 者优先别嘌醇（按 HLA 与肾功能）；必须使用时告知风险并监测胸痛、气促；eGFR < 30 减量并密切随访。',
    src: '说明书【注意事项】+ 痛风共识'
  });
  add({
    id: 's-tamsulosin', level: 'mid', g: 'tamsulosin',
    title: '坦索罗辛 · 体位性低血压与眼科风险',
    risk: '首剂及加量时可致体位性低血压、晕厥、跌倒；与降压药、PDE5 抑制剂联用时加重。长期使用可致术中虹膜松软综合征（IFIS）。',
    advice: '睡前服药、缓慢起身；与降压药联用时监测立卧位血压；白内障手术前告知眼科医生用药史。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-finasteride', level: 'low', g: 'finasteride',
    title: '5α 还原酶抑制剂 · PSA 判读',
    risk: '使 PSA 测定值降低约 50%，可能掩盖前列腺癌；也可致性欲下降、勃起功能障碍、乳房胀痛。',
    advice: '解读 PSA 时按用药时长乘以 2；每年直肠指检与 PSA 联合评估；出现乳房肿块需排查。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-ginkgo-warfarin', level: 'mid', pair: ['ginkgo', 'warfarin'],
    title: '银杏叶提取物 + 华法林',
    risk: '银杏内酯抑制血小板活化因子，与华法林或抗血小板药联用增加出血风险，INR 可升高。',
    advice: '尽量避免联用；必须使用时加密 INR 监测，术前 7 天停用，观察出血征象。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-danshen-warfarin', level: 'mid', pair: ['danshen', 'warfarin'],
    title: '丹参/三七制剂 + 华法林',
    risk: '丹参酮、三七皂苷可影响华法林代谢与血小板功能，INR 波动（先升高后降低）已有报道。',
    advice: '联用时每周监测 INR 至稳定，记录中成药开始/停用时间；避免自行加用同类活血中成药。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-paracetamol', level: 'low', g: 'paracetamol',
    title: '对乙酰氨基酚 · 总量与重复用药',
    risk: '超量致肝损伤，老年人营养不良、饮酒、肝功能下降时阈值更低；复方感冒药、镇痛复方中常已含该成分，易重复累加。',
    advice: '日总量不超过 3 g（老年、肝病、低体重 ≤2 g）；核对所有复方制剂成分；连续使用 >5 天复评，监测肝功能。',
    src: '说明书【注意事项】'
  });

  /* ---------- 高级别抗菌药物 ---------- */
  add({
    id: 's-imipenem-valproate', level: 'high', pair: ['imipenem', 'valproate'],
    title: '亚胺培南西司他丁 + 丙戊酸',
    risk: '碳青霉烯类显著降低丙戊酸血药浓度（可达 60%–70%），癫痫控制失效甚至发作，已有致死性病例报道；说明书列为不宜合用。',
    advice: '避免联用；必须使用碳青霉烯时改用左乙拉西坦等替代抗癫痫药（需按肾功能调整），并在换药期监测发作。',
    src: '说明书【药物相互作用】+ 抗癫痫药物共识'
  });
  add({
    id: 's-meropenem-valproate', level: 'high', pair: ['meropenem', 'valproate'],
    title: '美罗培南 + 丙戊酸',
    risk: '同碳青霉烯类机制，丙戊酸浓度迅速下降，癫痫发作风险升高。',
    advice: '避免联用；改用其他抗癫痫药并监测，抗菌方案尽量选择非碳青霉烯类。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-imipenem-cns', level: 'mid', g: 'imipenem',
    title: '亚胺培南西司他丁 · 中枢神经不良反应',
    risk: '癫痫、肌阵挛、意识模糊与谵妄风险高于其他 β-内酰胺类，随剂量与肾功能下降而升高；老年、既往卒中/癫痫、脑病变者更易发生。',
    advice: '按 CrCl 减量（CrCl 20–40 每 8–12 h 一次，<20 减半并延长间隔），单次不超过 500 mg；出现肌阵挛、意识改变时停药并评估。',
    src: '说明书【注意事项】【用法用量】'
  });
  add({
    id: 's-ganciclovir-imipenem', level: 'high', pair: ['ganciclovir', 'imipenem'],
    title: '更昔洛韦 + 亚胺培南',
    risk: '说明书提示两者联用癫痫发作风险增加，机制与中枢兴奋性升高有关。',
    advice: '避免联用；确需抗 CMV 治疗时，改用美罗培南等中枢风险较低的方案，或加强脑电与临床监测。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-tigecycline', level: 'mid', g: 'tigecycline',
    title: '替加环素 · 疗效与安全性',
    risk: '恶心、呕吐常见，老年易致进食减少与电解质紊乱；FDA 曾警示重症感染、血流感染中死亡率可能升高；可致肝酶升高、低纤维蛋白原与凝血异常。',
    advice: '限用于说明书适应证（复杂腹腔感染、复杂皮肤软组织感染、社区获得性肺炎），不作为菌血症首选；监测肝功能、凝血与电解质。',
    src: '说明书【注意事项】+ 抗菌药物临床应用指导原则'
  });
  add({
    id: 's-tigecycline-warfarin', level: 'mid', pair: ['tigecycline', 'warfarin'],
    title: '替加环素 + 华法林',
    risk: '可升高 INR 并降低凝血因子，出血风险增加；广谱抗菌药同时抑制肠道菌群合成维生素 K。',
    advice: '联用期间每 2–3 天监测 INR，必要时下调华法林剂量；观察出血征象。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-piptazo', level: 'mid', g: 'piptazo',
    title: '哌拉西林他唑巴坦 · 剂量与电解质',
    risk: '主要经肾排泄，肾功能下降时蓄积，可致血小板减少、出血倾向与神经毒性；含钠负荷较高，心衰、高血压、限钠者易致水肿与血压升高。',
    advice: '按 CrCl 调整剂量与间隔（CrCl ≤40 需延长间隔），监测血小板、肌酐与电解质；心衰患者计算每日钠负荷。',
    src: '说明书【用法用量】【注意事项】'
  });
  add({
    id: 's-cefoperazone-warfarin', level: 'high', pair: ['cefoperazone', 'warfarin'],
    title: '头孢哌酮舒巴坦 + 华法林',
    risk: '头孢哌酮含 NMTT 侧链，抑制维生素 K 环氧化物还原酶，可致低凝血酶原血症与出血；与华法林叠加后消化道出血、颅内出血风险显著升高。',
    advice: '避免联用或改用其他头孢/非 β-内酰胺方案；必须联用时监测 INR 与凝血酶原时间，必要时补充维生素 K1。',
    src: '说明书【注意事项】【药物相互作用】'
  });
  add({
    id: 's-cefoperazone-alcohol', level: 'mid', g: 'cefoperazone',
    title: '头孢哌酮 · 双硫仑样反应',
    risk: '与乙醇（包括含醇中成药、藿香正气水、口服液、酊剂、含醇漱口水）接触可致面部潮红、心悸、胸闷、血压下降，老年心血管病患者后果较重。',
    advice: '用药期间及停药后 7 天内禁酒及含醇制剂；处方前询问饮酒史与自服中成药；出现反应按双硫仑样反应处理。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-ceftriaxone', level: 'mid', g: 'ceftriaxone',
    title: '头孢曲松 · 配伍与胆道沉积',
    risk: '禁与含钙静脉输液（葡萄糖酸钙、复方氯化钠）同瓶或经同一管路输注，可形成不溶性沉淀；长期使用可致胆泥、假性胆结石与腹泻。',
    advice: '含钙输液前后需冲管；右上腹痛、黄疸时查肝胆超声；疗程尽量缩短，按感染部位选药。',
    src: '说明书【禁忌】【注意事项】'
  });
  add({
    id: 's-ceftriaxone-warfarin', level: 'mid', pair: ['ceftriaxone', 'warfarin'],
    title: '头孢曲松 + 华法林',
    risk: '抑制肠道菌群维生素 K 合成并可能影响华法林代谢，INR 升高、出血风险增加。',
    advice: '用药开始与停药后 3–5 天各监测一次 INR，必要时调整剂量。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-cefotaxime-renal', level: 'mid', g: 'cefotaxime',
    title: '头孢噻肟 · 肾功能调整',
    risk: '主要经肾排泄，肾功能下降时蓄积，可致脑病、肌阵挛与惊厥；大剂量或与肾毒性药联用时更明显。',
    advice: '按 CrCl 减量（CrCl <20 剂量减半），监测肌酐与神经系统症状；避免与氨基糖苷类、强利尿剂同时大剂量使用。',
    src: '说明书【用法用量】【注意事项】'
  });

  /* ---------- 常用抗病毒药 ---------- */
  add({
    id: 's-aciclovir-renal', level: 'mid', g: 'aciclovir', renal: { metric: 'crcl', lt: 25 },
    title: '阿昔洛韦类 · CrCl < 25',
    risk: '经肾排泄，肾功能下降时蓄积，可致结晶性肾病、急性肾损伤，以及意识模糊、幻觉、肌阵挛等神经毒性；老年脱水或快速静脉给药时风险更高。',
    advice: '按 CrCl 减量并延长间隔（CrCl 10–25 每 12 h 一次），给药前后充分水化、缓慢输注（≥1 h），监测肌酐与意识状态；口服伐昔洛韦同样需按肾功能调整。',
    src: '说明书【用法用量】【注意事项】'
  });
  add({
    id: 's-aciclovir-nsaid', level: 'mid', pair: ['aciclovir', 'nsaid'],
    title: '阿昔洛韦类 + NSAIDs',
    risk: 'NSAIDs 减少肾血流并竞争肾小管排泄，与阿昔洛韦联用可加重肾损伤，老年、容量不足者风险更高。',
    advice: '避免联用；需镇痛时改用对乙酰氨基酚；必须联用时监测肌酐并保证水化。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-ganciclovir', level: 'mid', g: 'ganciclovir',
    title: '更昔洛韦 · 骨髓抑制与肾毒性',
    risk: '中性粒细胞减少、血小板减少常见，老年骨髓储备差更易发生；肾毒性可致肌酐升高，且与剂量、合并肾毒药相关。',
    advice: '治疗前及每周复查血常规与肌酐；按 CrCl 减量；中性粒细胞 <0.5×10⁹/L 或血小板 <25×10⁹/L 时停药并处理。',
    src: '说明书【注意事项】【用法用量】'
  });
  add({
    id: 's-ganciclovir-marrow', level: 'high', pair: ['ganciclovir', 'tmp_smx'],
    title: '更昔洛韦 + 复方磺胺甲噁唑',
    risk: '两者均抑制骨髓，联用后中性粒细胞与血小板下降风险叠加，可致严重感染或出血。',
    advice: '尽量避免联用；必须联用时每周 2 次血常规，必要时减量或加用粒细胞集落刺激因子。',
    src: '说明书【注意事项】'
  });
  add({
    id: 's-oseltamivir', level: 'mid', g: 'oseltamivir',
    title: '奥司他韦 · 神经精神事件与肾功能',
    risk: '可出现谵妄、幻觉、行为异常（多在用药早期），老年人常被误判为“基础病加重”；恶心呕吐可致脱水与电解质紊乱；肾功能下降时需减量。',
    advice: '用药 48 h 内密切观察意识与行为改变，与家属交代；CrCl 30–60 减量至 30 mg bid，<30 减至 30 mg qd；呕吐明显者补液并查电解质。',
    src: '说明书【注意事项】【用法用量】'
  });
  add({
    id: 's-entecavir', level: 'low', g: 'entecavir',
    title: '恩替卡韦 · 服用与停药风险',
    risk: '需空腹服用（餐前或餐后 2 h），与食物同服吸收明显下降；失代偿肝病者乳酸酸中毒风险升高；自行停药可致肝炎急性加重。',
    advice: '固定时间空腹服用；治疗期间监测肝功能、HBV DNA 与乳酸；不可自行停药，停药后至少随访 6 个月。',
    src: '说明书【用法用量】【注意事项】'
  });
  add({
    id: 's-ribavirin-warfarin', level: 'mid', pair: ['ribavirin', 'warfarin'],
    title: '利巴韦林 + 华法林',
    risk: '可降低华法林抗凝效果，INR 下降、血栓风险升高；停药后又可反弹。',
    advice: '开始与停用利巴韦林后每周监测 INR，直至稳定；避免自行调整华法林剂量。',
    src: '说明书【药物相互作用】'
  });
  add({
    id: 's-ribavirin', level: 'mid', g: 'ribavirin',
    title: '利巴韦林 · 溶血性贫血',
    risk: '剂量相关性溶血性贫血，老年合并冠心病、脑血管病者可诱发心绞痛、心衰加重或脑供血不足；亦有致畸性。',
    advice: '治疗前评估血红蛋白与心血管状态，治疗 2 周内密切复查血常规；血红蛋白下降 >2 g/dL 时减量，<10 g/dL 停药；育龄期须严格避孕。',
    src: '说明书【注意事项】'
  });

  return {
    groups: G, drugs: DRUGS, flags: FLAGS, rules: R, version: 'supp-2',
    /* 供配对使用的别名组：复用 data.js 中已有药物 */
    extraGroups: { valproate: ['valproate'] }
  };
})();
