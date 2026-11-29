/*!
 * Beers 2023 数据层
 * 依据：American Geriatrics Society 2023 updated AGS Beers Criteria®
 * J Am Geriatr Soc. 2023;71(7):2052-2081. doi:10.1111/jgs.18372
 * 结构化整理 Table 2–Table 7，中文名称为临床常用译名，仅供检索匹配。
 */
window.BEERS = (function () {
  'use strict';

  /* ---------------- 药物分组 ---------------- */
  var G = {
    /* 表2 —— 一般应避免 */
    antihist1: {
      label: '第一代抗组胺药', cat: '抗组胺药', ac: true,
      items: [
        ['溴苯那敏', 'Brompheniramine'], ['氯苯那敏', 'Chlorpheniramine'],
        ['赛庚啶', 'Cyproheptadine'], ['茶苯海明', 'Dimenhydrinate'],
        ['苯海拉明（口服）', 'Diphenhydramine'], ['多西拉敏', 'Doxylamine'],
        ['羟嗪', 'Hydroxyzine'], ['美克洛嗪', 'Meclizine'],
        ['异丙嗪', 'Promethazine'], ['曲普利啶', 'Triprolidine']
      ]
    },
    nitrofurantoin: { label: '呋喃妥因', cat: '抗感染药', items: [['呋喃妥因', 'Nitrofurantoin']] },
    aspirin: { label: '阿司匹林', cat: '心血管与抗血栓', items: [['阿司匹林', 'Aspirin']] },
    warfarin: { label: '华法林', cat: '心血管与抗血栓', items: [['华法林', 'Warfarin']] },
    rivaroxaban: { label: '利伐沙班', cat: '心血管与抗血栓', items: [['利伐沙班', 'Rivaroxaban']] },
    dipyridamole: { label: '双嘧达莫（口服短效）', cat: '心血管与抗血栓', items: [['双嘧达莫（口服短效）', 'Dipyridamole oral short-acting']] },
    alpha1: {
      label: '非选择性α1受体阻滞剂', cat: '心血管与抗血栓',
      items: [['多沙唑嗪', 'Doxazosin'], ['哌唑嗪', 'Prazosin'], ['特拉唑嗪', 'Terazosin']]
    },
    clonidine: {
      label: '中枢α激动剂', cat: '心血管与抗血栓',
      items: [['可乐定', 'Clonidine'], ['胍法辛', 'Guanfacine']]
    },
    nifedipine_ir: { label: '硝苯地平（短效/普通片）', cat: '心血管与抗血栓', items: [['硝苯地平（短效/普通片）', 'Nifedipine immediate release']] },
    amiodarone: { label: '胺碘酮', cat: '心血管与抗血栓', items: [['胺碘酮', 'Amiodarone']] },
    dronedarone: { label: '决奈达隆', cat: '心血管与抗血栓', items: [['决奈达隆', 'Dronedarone']] },
    digoxin: { label: '地高辛', cat: '心血管与抗血栓', items: [['地高辛', 'Digoxin']] },

    tca_ac: {
      label: '强抗胆碱能抗抑郁药', cat: '中枢神经系统', ac: true, cns: true,
      items: [
        ['阿米替林', 'Amitriptyline', { also: ['tca'] }],
        ['阿莫沙平', 'Amoxapine', { also: ['tca'] }],
        ['氯米帕明', 'Clomipramine', { also: ['tca'] }],
        ['地昔帕明', 'Desipramine', { also: ['tca'] }],
        ['多塞平 >6 mg/d', 'Doxepin', { also: ['tca'] }],
        ['丙米嗪', 'Imipramine', { also: ['tca'] }],
        ['去甲替林', 'Nortriptyline', { also: ['tca'] }],
        ['帕罗西汀', 'Paroxetine', { also: ['ssri', 'ssri_ac'] }]
      ]
    },
    antipark_ac: {
      label: '强抗胆碱能抗帕金森药', cat: '中枢神经系统', ac: true,
      items: [['苯托品（口服）', 'Benztropine'], ['苯海索', 'Trihexyphenidyl']]
    },
    antipsychotic: {
      label: '抗精神病药（第一/二代）', cat: '中枢神经系统', cns: true,
      items: [
        ['阿立哌唑', 'Aripiprazole', { ac: false }], ['氟哌啶醇', 'Haloperidol'],
        ['奥氮平', 'Olanzapine', { ac: true }], ['喹硫平', 'Quetiapine'],
        ['利培酮', 'Risperidone'], ['氯丙嗪', 'Chlorpromazine', { ac: true }],
        ['氟奋乃静', 'Fluphenazine'], ['奋乃静', 'Perphenazine', { ac: true }],
        ['布瑞哌唑', 'Brexpiprazole'], ['卡利拉嗪', 'Cariprazine'],
        ['氯氮平', 'Clozapine', { ac: true }], ['鲁拉西酮', 'Lurasidone'],
        ['帕利哌酮', 'Paliperidone'], ['匹莫范色林', 'Pimavanserin'],
        ['齐拉西酮', 'Ziprasidone']
      ]
    },
    barbiturate: {
      label: '巴比妥类', cat: '中枢神经系统', cns: true,
      items: [['布他比妥', 'Butalbital'], ['苯巴比妥', 'Phenobarbital'], ['扑米酮', 'Primidone']]
    },
    benzo: {
      label: '苯二氮䓬类', cat: '中枢神经系统', cns: true,
      items: [
        ['阿普唑仑', 'Alprazolam'], ['氯氮䓬', 'Chlordiazepoxide'],
        ['氯巴占', 'Clobazam'], ['氯硝西泮', 'Clonazepam'],
        ['氯氮䓬酸', 'Clorazepate'], ['地西泮', 'Diazepam'],
        ['艾司唑仑', 'Estazolam'], ['劳拉西泮', 'Lorazepam'],
        ['咪达唑仑', 'Midazolam'], ['奥沙西泮', 'Oxazepam'],
        ['替马西泮', 'Temazepam'], ['三唑仑', 'Triazolam']
      ]
    },
    zdrug: {
      label: 'Z 类药物（非苯二氮䓬催眠药）', cat: '中枢神经系统', cns: true,
      items: [['艾司佐匹克隆', 'Eszopiclone'], ['扎来普隆', 'Zaleplon'], ['唑吡坦', 'Zolpidem']]
    },
    meprobamate: { label: '甲丙氨酯', cat: '中枢神经系统', cns: true, items: [['甲丙氨酯', 'Meprobamate']] },
    ergoloid: { label: '氢化麦角碱', cat: '中枢神经系统', items: [['氢化麦角碱（复方麦角毒）', 'Ergoloid mesylates']] },

    androgen: {
      label: '雄激素', cat: '内分泌',
      items: [['甲睾酮', 'Methyltestosterone'], ['睾酮', 'Testosterone']]
    },
    estrogen_systemic: {
      label: '全身雌激素（口服/透皮）', cat: '内分泌',
      items: [['全身雌激素（口服/透皮）', 'Systemic estrogen'], ['雌二醇（口服/贴片）', 'Estradiol oral or patch'], ['结合雌激素（口服）', 'Conjugated estrogens']]
    },
    estrogen_vaginal: {
      label: '阴道局部低剂量雌激素', cat: '内分泌',
      items: [['雌二醇阴道霜/片（低剂量）', 'Low-dose intravaginal estrogen']]
    },
    insulin_sliding: { label: '滑动刻度胰岛素', cat: '内分泌', items: [['滑动刻度胰岛素（仅短/速效按血糖给药）', 'Sliding scale insulin']] },
    sulfonylurea: {
      label: '磺脲类', cat: '内分泌',
      items: [['格列齐特', 'Gliclazide'], ['格列美脲', 'Glimepiride'], ['格列吡嗪', 'Glipizide'], ['格列本脲', 'Glyburide']]
    },
    desiccated_thyroid: { label: '甲状腺干粉', cat: '内分泌', items: [['甲状腺干粉（干燥甲状腺）', 'Desiccated thyroid']] },
    megestrol: { label: '甲地孕酮', cat: '内分泌', items: [['甲地孕酮', 'Megestrol']] },
    growth_hormone: { label: '生长激素', cat: '内分泌', items: [['生长激素', 'Growth hormone']] },

    ppi: {
      label: '质子泵抑制剂（PPI）', cat: '消化系统',
      items: [
        ['右兰索拉唑', 'Dexlansoprazole'], ['埃索美拉唑', 'Esomeprazole'],
        ['兰索拉唑', 'Lansoprazole'], ['奥美拉唑', 'Omeprazole'],
        ['泮托拉唑', 'Pantoprazole'], ['雷贝拉唑', 'Rabeprazole']
      ]
    },
    metoclopramide: { label: '甲氧氯普胺', cat: '消化系统', items: [['甲氧氯普胺', 'Metoclopramide']] },
    antispasmodic: {
      label: '强抗胆碱能胃肠解痉药', cat: '消化系统', ac: true,
      items: [
        ['阿托品（非眼用）', 'Atropine'], ['克利溴铵-氯氮䓬', 'Clidinium-chlordiazepoxide', { also: ['benzo'] }],
        ['双环维林', 'Dicyclomine'], ['后马托品', 'Homatropine'],
        ['莨菪碱', 'Hyoscyamine'], ['东莨菪碱', 'Scopolamine']
      ]
    },
    mineral_oil: { label: '液状石蜡（口服）', cat: '消化系统', items: [['液状石蜡（口服）', 'Mineral oil oral']] },

    desmopressin: { label: '去氨加压素', cat: '泌尿系统', items: [['去氨加压素', 'Desmopressin']] },
    bladder_antimuscarinic: {
      label: '膀胱抗毒蕈碱药', cat: '泌尿系统', ac: true,
      items: [
        ['达非那新', 'Darifenacin'], ['非索罗定', 'Fesoterodine'], ['黄酮哌酯', 'Flavoxate'],
        ['奥昔布宁', 'Oxybutynin'], ['索利那新', 'Solifenacin'], ['托特罗定', 'Tolterodine'], ['曲司氯铵', 'Trospium']
      ]
    },

    nsaid: {
      label: '非选择性 NSAIDs（口服）', cat: '镇痛与肌松',
      items: [
        ['阿司匹林 >325 mg/d', 'Aspirin high dose'], ['双氯芬酸', 'Diclofenac'],
        ['二氟尼柳', 'Diflunisal'], ['依托度酸', 'Etodolac'], ['氟比洛芬', 'Flurbiprofen'],
        ['布洛芬', 'Ibuprofen'], ['吲哚美辛', 'Indomethacin'], ['酮咯酸', 'Ketorolac'],
        ['美洛昔康', 'Meloxicam'], ['萘丁美酮', 'Nabumetone'], ['萘普生', 'Naproxen'],
        ['奥沙普秦', 'Oxaprozin'], ['吡罗昔康', 'Piroxicam'], ['舒林酸', 'Sulindac']
      ]
    },
    nsaid_cox2: { label: 'COX-2 选择性抑制剂', cat: '镇痛与肌松', items: [['塞来昔布', 'Celecoxib']] },
    meperidine: { label: '哌替啶', cat: '镇痛与肌松', cns: true, items: [['哌替啶', 'Meperidine', { also: ['opioid'] }]] },
    muscle_relaxant: {
      label: '骨骼肌松弛剂', cat: '镇痛与肌松', cns: true,
      items: [
        ['卡立普多', 'Carisoprodol'], ['氯唑沙宗', 'Chlorzoxazone'],
        ['环苯扎林', 'Cyclobenzaprine', { ac: true }], ['美他沙酮', 'Metaxalone'],
        ['美索巴莫', 'Methocarbamol'], ['奥芬那君', 'Orphenadrine', { ac: true }]
      ]
    },

    /* 表3 触发用 */
    cilostazol: { label: '西洛他唑', cat: '心血管与抗血栓', items: [['西洛他唑', 'Cilostazol']] },
    dm_quinidine: { label: '右美沙芬-奎尼丁', cat: '中枢神经系统', items: [['右美沙芬-奎尼丁', 'Dextromethorphan-quinidine']] },
    ccb_nonDHP: {
      label: '非二氢吡啶类钙拮抗剂', cat: '心血管与抗血栓',
      items: [['地尔硫䓬', 'Diltiazem'], ['维拉帕米', 'Verapamil']]
    },
    tzd: { label: '噻唑烷二酮类', cat: '内分泌', items: [['吡格列酮', 'Pioglitazone']] },
    achei: {
      label: '胆碱酯酶抑制剂', cat: '中枢神经系统',
      items: [['多奈哌齐', 'Donepezil'], ['加兰他敏', 'Galantamine'], ['利斯的明', 'Rivastigmine']]
    },
    h2ra: {
      label: 'H2 受体拮抗剂', cat: '消化系统',
      items: [['西咪替丁', 'Cimetidine'], ['法莫替丁', 'Famotidine'], ['尼扎替丁', 'Nizatidine']]
    },
    corticosteroid: { label: '糖皮质激素（口服/注射）', cat: '其他', items: [['泼尼松（口服/注射）', 'Oral or parenteral corticosteroid'], ['甲泼尼龙（口服/注射）', 'Methylprednisolone systemic'], ['地塞米松（口服/注射）', 'Dexamethasone systemic']] },
    opioid: {
      label: '阿片类镇痛药', cat: '镇痛与肌松', cns: true,
      items: [
        ['吗啡', 'Morphine'], ['羟考酮', 'Oxycodone'], ['氢可酮', 'Hydrocodone'],
        ['芬太尼', 'Fentanyl'], ['可待因', 'Codeine'], ['氢吗啡酮', 'Hydromorphone'],
        ['美沙酮', 'Methadone'], ['他喷他多', 'Tapentadol'], ['曲马多', 'Tramadol', { also: ['tramadol'] }]
      ]
    },
    antiepileptic: {
      label: '抗癫痫药', cat: '中枢神经系统', cns: true,
      items: [
        ['卡马西平', 'Carbamazepine', { also: ['carb_oxcarb'] }],
        ['奥卡西平', 'Oxcarbazepine', { also: ['carb_oxcarb'] }],
        ['加巴喷丁', 'Gabapentin', { also: ['gabapentinoid'] }],
        ['普瑞巴林', 'Pregabalin', { also: ['gabapentinoid'] }],
        ['左乙拉西坦', 'Levetiracetam'], ['苯妥英', 'Phenytoin', { also: ['phenytoin'] }],
        ['丙戊酸', 'Valproate'], ['拉莫三嗪', 'Lamotrigine'], ['托吡酯', 'Topiramate']
      ]
    },
    ssri: {
      label: 'SSRIs', cat: '中枢神经系统', cns: true,
      items: [
        ['舍曲林', 'Sertraline'], ['西酞普兰', 'Citalopram'],
        ['艾司西酞普兰', 'Escitalopram'], ['氟西汀', 'Fluoxetine'],
        ['帕罗西汀', 'Paroxetine', { also: ['tca_ac'] }], ['氟伏沙明', 'Fluvoxamine']
      ]
    },
    snri: {
      label: 'SNRIs', cat: '中枢神经系统', cns: true,
      items: [['文拉法辛', 'Venlafaxine'], ['度洛西汀', 'Duloxetine'], ['去甲文拉法辛', 'Desvenlafaxine']]
    },
    tca: {
      label: '三环类抗抑郁药（TCA）', cat: '中枢神经系统', cns: true,
      items: [
        ['阿米替林', 'Amitriptyline', { also: ['tca_ac'] }],
        ['氯米帕明', 'Clomipramine', { also: ['tca_ac'] }],
        ['多塞平', 'Doxepin', { also: ['tca_ac'] }],
        ['丙米嗪', 'Imipramine', { also: ['tca_ac'] }],
        ['去甲替林', 'Nortriptyline', { also: ['tca_ac'] }],
        ['地昔帕明', 'Desipramine', { also: ['tca_ac'] }]
      ]
    },
    mirtazapine: { label: '米氮平', cat: '中枢神经系统', cns: true, items: [['米氮平', 'Mirtazapine']] },
    diuretic: {
      label: '利尿剂（任意）', cat: '心血管与抗血栓',
      items: [
        ['呋塞米', 'Furosemide', { also: ['loop'] }], ['托拉塞米', 'Torsemide', { also: ['loop'] }],
        ['布美他尼', 'Bumetanide', { also: ['loop'] }],
        ['氢氯噻嗪', 'Hydrochlorothiazide'], ['吲达帕胺', 'Indapamide'],
        ['螺内酯', 'Spironolactone', { also: ['ksparing'] }],
        ['阿米洛利', 'Amiloride', { also: ['ksparing'] }],
        ['氨苯蝶啶', 'Triamterene', { also: ['ksparing'] }],
        ['依普利酮', 'Eplerenone', { also: ['ksparing'] }]
      ]
    },
    loop: { label: '袢利尿剂', cat: '心血管与抗血栓', items: [['呋塞米', 'Furosemide'], ['托拉塞米', 'Torsemide'], ['布美他尼', 'Bumetanide']] },
    ksparing: { label: '保钾利尿剂', cat: '心血管与抗血栓', items: [['螺内酯', 'Spironolactone'], ['阿米洛利', 'Amiloride'], ['氨苯蝶啶', 'Triamterene'], ['依普利酮', 'Eplerenone']] },

    dabigatran: { label: '达比加群酯', cat: '心血管与抗血栓', items: [['达比加群酯', 'Dabigatran']] },
    antiplatelet_strong: {
      label: '强效 P2Y12 抑制剂', cat: '心血管与抗血栓',
      items: [['普拉格雷', 'Prasugrel'], ['替格瑞洛', 'Ticagrelor']]
    },
    tmp_smx: { label: '复方磺胺甲噁唑（TMP-SMX）', cat: '抗感染药', items: [['复方磺胺甲噁唑', 'Trimethoprim-sulfamethoxazole']] },
    sglt2: {
      label: 'SGLT-2 抑制剂', cat: '内分泌',
      items: [['卡格列净', 'Canagliflozin'], ['达格列净', 'Dapagliflozin'], ['恩格列净', 'Empagliflozin'], ['埃格列净', 'Ertugliflozin']]
    },
    ras: {
      label: 'RAS 抑制剂（ACEI/ARB/ARNI/阿利吉仑）', cat: '心血管与抗血栓',
      items: [
        ['依那普利', 'Enalapril'], ['赖诺普利', 'Lisinopril'], ['雷米普利', 'Ramipril'],
        ['贝那普利', 'Benazepril'], ['卡托普利', 'Captopril'], ['缬沙坦', 'Valsartan'],
        ['氯沙坦', 'Losartan'], ['厄贝沙坦', 'Irbesartan'], ['替米沙坦', 'Telmisartan'],
        ['奥美沙坦', 'Olmesartan'], ['沙库巴曲缬沙坦', 'Sacubitril-valsartan'], ['阿利吉仑', 'Aliskiren']
      ]
    },
    lithium: { label: '锂盐', cat: '中枢神经系统', items: [['碳酸锂', 'Lithium']] },
    theophylline: { label: '茶碱', cat: '呼吸系统', items: [['茶碱', 'Theophylline'], ['氨茶碱', 'Aminophylline']] },
    ciprofloxacin: { label: '环丙沙星', cat: '抗感染药', items: [['环丙沙星', 'Ciprofloxacin']] },
    macrolide: {
      label: '大环内酯类（除阿奇霉素）', cat: '抗感染药',
      items: [['克拉霉素', 'Clarithromycin'], ['红霉素', 'Erythromycin']]
    },
    dofetilide: { label: '多非利特', cat: '心血管与抗血栓', items: [['多非利特', 'Dofetilide']] },
    edoxaban: { label: '依度沙班', cat: '心血管与抗血栓', items: [['依度沙班', 'Edoxaban']] },
    enoxaparin: { label: '依诺肝素', cat: '心血管与抗血栓', items: [['依诺肝素', 'Enoxaparin']] },
    fondaparinux: { label: '磺达肝癸钠', cat: '心血管与抗血栓', items: [['磺达肝癸钠', 'Fondaparinux']] },
    baclofen: { label: '巴氯芬', cat: '镇痛与肌松', items: [['巴氯芬', 'Baclofen']] },
    colchicine: { label: '秋水仙碱', cat: '其他', items: [['秋水仙碱', 'Colchicine']] },
    probenecid: { label: '丙磺舒', cat: '其他', items: [['丙磺舒', 'Probenecid']] },
    gabapentinoid: { label: '加巴喷丁类', cat: '中枢神经系统', items: [['加巴喷丁', 'Gabapentin'], ['普瑞巴林', 'Pregabalin']] }
  };

  function slug(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  var DRUGS = [];
  var seen = {};
  Object.keys(G).forEach(function (key) {
    var g = G[key];
    g.items.forEach(function (it) {
      var cn = it[0], en = it[1], opt = it[2] || {};
      var id = slug(en);
      if (seen[id]) {
        // 同一药物出现在多个分组：合并分组，保留首个显示名
        (opt.also || []).forEach(function (x) { if (seen[id].groups.indexOf(x) < 0) seen[id].groups.push(x); });
        if (seen[id].groups.indexOf(key) < 0) seen[id].groups.push(key);
        return;
      }
      var groups = [key].concat(opt.also || []);
      var rec = {
        id: id, cn: cn, en: en, groups: groups,
        ac: !!(g.ac || opt.ac),
        cns: !!(g.cns || opt.cns),
        cat: g.cat || g.label
      };
      seen[id] = rec;
      DRUGS.push(rec);
    });
  });

  /* ---------------- 疾病 / 综合征 ---------------- */
  var DISEASES = [
    { id: 'hf', label: '心力衰竭', hint: '含 HFrEF / HFpEF，含无症状期' },
    { id: 'syncope', label: '晕厥', hint: '含不明原因晕厥、体位性低血压相关晕厥' },
    { id: 'delirium', label: '谵妄或谵妄高危', hint: '当前谵妄、或住院/术后高危人群' },
    { id: 'dementia', label: '痴呆 / 认知障碍', hint: '含阿尔茨海默病、混合型痴呆、轻度认知损害' },
    { id: 'falls', label: '跌倒史或骨折史', hint: '近 1 年跌倒、脆性骨折' },
    { id: 'parkinson', label: '帕金森病', hint: '含帕金森病精神病' },
    { id: 'ulcer', label: '胃/十二指肠溃疡史', hint: '含溃疡出血史' },
    { id: 'ui_female', label: '女性尿失禁（各型）', hint: '仅女性适用' },
    { id: 'bph', label: '男性下尿路症状 / BPH', hint: '仅男性适用' }
  ];

  /* ---------------- 情境开关 ---------------- */
  var FLAGS = [
    { id: 'aspirin_primary', label: '阿司匹林用于心血管一级预防', def: true, showIf: ['aspirin'], hint: '已确诊 ASCVD（二级预防）请取消勾选' },
    { id: 'warfarin_stable', label: '华法林已长期使用且 INR 控制良好（TTR>70%）', def: false, showIf: ['warfarin'] },
    { id: 'digoxin_high', label: '地高辛剂量 > 0.125 mg/d', def: false, showIf: ['digoxin'] },
    { id: 'ppi_over8', label: 'PPI 已连续使用 > 8 周，且无明确高危指征', def: false, showIf: ['ppi'] },
    { id: 'antipsychotic_behavior', label: '抗精神病药用于痴呆/谵妄行为症状（非药物方案已失败）', def: false, showIf: ['antipsychotic'] },
    { id: 'nitrofurantoin_long', label: '呋喃妥因用于长期抑菌预防', def: false, showIf: ['nitrofurantoin'] },
    { id: 'metoclopramide_long', label: '甲氧氯普胺使用已超过 12 周', def: false, showIf: ['metoclopramide'] },
    { id: 'alpha1_bph', label: 'α1 阻滞剂用于 BPH / 下尿路症状，而非降压', def: false, showIf: ['alpha1'] }
  ];

  /* ---------------- 规则 ---------------- */
  // level: 'high' | 'mid' | 'low'，亦可为函数 (flags) => level
  var R = [];

  function add(o) { R.push(o); }

  /* ===== 表2：一般应避免 ===== */
  add({
    id: 't2-antihist', table: '表2', level: 'high', g: 'antihist1',
    title: '第一代抗组胺药',
    risk: '强抗胆碱能；高龄者清除率下降，作为催眠药易产生耐受；可引起意识模糊、口干、便秘等抗胆碱效应或中毒。抗胆碱能药物累积暴露与跌倒、谵妄、痴呆风险升高相关，即使在中青年人群中亦如此。',
    advice: '一般避免使用；急性严重过敏反应等情形可例外。用药回顾时应评估总抗胆碱负荷，对“年轻老人”与高龄老人同样需谨慎。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-nitrofurantoin', table: '表2', level: function (f) { return f.nitrofurantoin_long ? 'high' : 'mid'; }, g: 'nitrofurantoin',
    title: '呋喃妥因',
    risk: '潜在肺毒性、肝毒性与周围神经病，长期使用尤为突出；存在更安全的替代药物。',
    advice: 'CrCl < 30 mL/min 或需长期抑菌治疗者应避免；单纯急性下尿路感染短疗程使用时需权衡，并核对肾功能。',
    q: '低', s: '强'
  });
  add({
    id: 't2-aspirin', table: '表2', level: function (f) { return f.aspirin_primary ? 'high' : 'low'; }, g: 'aspirin',
    title: '阿司匹林（一级预防）',
    risk: '大出血风险随年龄显著升高；一级预防在老年人中净获益不足、甚至净损害。已长期使用者停用证据较少，但启动期的原则同样适用。',
    advice: '避免新启用阿司匹林作心血管一级预防；已因一级预防长期服用者应讨论停用（去处方）。已确诊 ASCVD 的二级预防仍属适应证，本条目不适用，但需评估出血风险。',
    q: '高', s: '强'
  });
  add({
    id: 't2-warfarin', table: '表2', level: function (f) { return f.warfarin_stable ? 'low' : 'high'; }, g: 'warfarin',
    title: '华法林（NVAF/VTE 起始治疗）',
    risk: '与 DOAC 相比，华法林大出血（尤其颅内出血）风险更高，对非瓣膜性房颤与 VTE 的疗效相近或更低；DOAC 是多数此类患者的首选。',
    advice: '避免以华法林作为非瓣膜性房颤或 VTE 的起始治疗，除非 DOAC 存在禁忌或使用障碍明显。已长期使用、INR 控制良好（TTR>70%）且无不良反应者，可合理继续，无需强行换药。详见原文 Box 1 抗凝汇总框。',
    q: '高', s: '强'
  });
  add({
    id: 't2-rivaroxaban', table: '表2', level: 'high', g: 'rivaroxaban',
    title: '利伐沙班（长期抗凝）',
    risk: '用于 VTE 或非瓣膜性房颤长期治疗时，大出血与消化道出血风险高于其他 DOAC，尤其高于阿哌沙班。',
    advice: '长期治疗优先选择更安全的抗凝药；仅在特殊情形（如需每日一次给药以保障依从性）可考虑保留。所有 DOAC 颅内出血风险均低于华法林；选药与剂量须结合肾功能、适应证与体重。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-dipyridamole', table: '表2', level: 'high', g: 'dipyridamole',
    title: '双嘧达莫（口服短效）',
    risk: '可致体位性低血压；已有更有效的替代药物。静脉剂型用于心脏负荷试验不受此限。',
    advice: '避免口服短效制剂；本条不适用于与阿司匹林组成的长效复方。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-alpha1', table: '表2', level: function (f) { return f.alpha1_bph ? 'low' : 'high'; }, g: 'alpha1',
    title: '非选择性α1受体阻滞剂（降压用）',
    risk: '体位性低血压及相关损害风险高，不作为高血压的常规治疗；替代药物风险/获益更优。',
    advice: '避免作为降压药使用；若用于 BPH 应对患者进行体位性低血压教育与监测。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-clonidine', table: '表2', level: 'high', g: 'clonidine',
    title: '中枢α受体激动剂（降压用）',
    risk: '中枢神经系统不良反应风险高；可致心动过缓与体位性低血压，不作为高血压常规治疗。',
    advice: '避免以可乐定作为高血压一线治疗；其他中枢α激动剂亦不推荐用于降压。停药需缓慢减量以防反跳性高血压。',
    q: '低', s: '强'
  });
  add({
    id: 't2-nifedipine', table: '表2', level: 'high', g: 'nifedipine_ir',
    title: '硝苯地平普通片（短效）',
    risk: '可引起低血压，并有诱发心肌缺血的风险。',
    advice: '避免使用短效制剂；如需钙拮抗剂，改用长效缓释/控释剂型。',
    q: '高', s: '强'
  });
  add({
    id: 't2-amiodarone', table: '表2', level: 'high', g: 'amiodarone',
    title: '胺碘酮（房颤一线）',
    risk: '维持窦律有效，但毒性大于其他用于房颤的抗心律失常药；仅在合并心衰或明显左室肥厚、且优先选择节律控制时，可作一线。',
    advice: '不作为房颤的一线治疗，除非合并心衰或明显左室肥厚。长期使用需监测甲状腺功能、肝功能、肺间质病变、QT 与视觉改变。',
    q: '高', s: '强'
  });
  add({
    id: 't2-dronedarone', table: '表2', level: 'high', g: 'dronedarone',
    title: '决奈达隆',
    risk: '永久性房颤或严重/近期失代偿心衰患者预后更差；HFrEF（LVEF ≤35%）且症状较轻（NYHA I–II）者亦有不良结局报道。',
    advice: '永久性房颤、严重或近期失代偿心衰者避免使用；HFrEF 症状较轻者慎用，并监测心功能与 QT。',
    q: '高', s: '强'
  });
  add({
    id: 't2-digoxin', table: '表2', level: function (f) { return f.digoxin_high ? 'high' : 'mid'; }, g: 'digoxin',
    title: '地高辛（房颤/心衰一线）',
    risk: '房颤：不应作为一线药物，已有更安全有效的控制心室率方案。心衰：获益与风险证据不一致且质量偏低；大剂量不增加获益，反而增加毒性。肾功能下降时清除减少，毒性风险升高，CKD 4–5 期需进一步减量。',
    advice: '不作为房颤或心衰的一线治疗；使用时避免 > 0.125 mg/d。长期使用且为 HFrEF 者停药需谨慎（有停药后结局恶化的有限证据）。监测血药浓度、血钾与肾功能。',
    q: '房颤/心衰：低；剂量 >0.125 mg/d：中等', s: '强'
  });
  add({
    id: 't2-tca-ac', table: '表2', level: 'high', g: 'tca_ac',
    title: '强抗胆碱能抗抑郁药',
    risk: '强抗胆碱、镇静、可致体位性低血压；低剂量多塞平（≤6 mg/d）的安全性接近安慰剂。',
    advice: '避免使用；若因睡眠或神经病理性疼痛考虑低剂量多塞平，需限制在 ≤6 mg/d。',
    q: '高', s: '强'
  });
  add({
    id: 't2-antipark', table: '表2', level: 'high', g: 'antipark_ac',
    title: '强抗胆碱能抗帕金森药',
    risk: '不推荐用于预防或治疗抗精神病药所致锥体外系症状；帕金森病已有更有效的治疗药物。',
    advice: '避免用于药源性 EPS；帕金森病治疗应选择更有效的方案。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-antipsychotic', table: '表2', level: 'high', g: 'antipsychotic',
    title: '抗精神病药',
    risk: '痴呆患者卒中风险增加、认知下降更快、死亡率更高；抗精神病药与死亡率升高的关联独立于痴呆本身。',
    advice: '仅用于 FDA 批准适应证（精神分裂症、双相障碍、帕金森病精神病、重度抑郁辅助治疗、短期止吐）。痴呆或谵妄的行为症状应在有记录的非药物干预失败、且患者对自身或他人构成实质伤害威胁时才使用；一旦使用应定期尝试减量或停药，取最低有效剂量。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-barbiturate', table: '表2', level: 'high', g: 'barbiturate',
    title: '巴比妥类',
    risk: '身体依赖发生率高，对睡眠的获益易产生耐受，低剂量即可过量。',
    advice: '避免使用；长期使用者需在评估后缓慢减量撤药。',
    q: '高', s: '强'
  });
  add({
    id: 't2-benzo', table: '表2', level: 'high', g: 'benzo',
    title: '苯二氮䓬类',
    risk: '存在滥用、误用与成瘾风险；与阿片类合用可致深度镇静、呼吸抑制、昏迷甚至死亡。老年人对苯二氮䓬更敏感、长效制剂代谢减慢，持续使用可致临床显著的躯体依赖；总体增加认知损害、谵妄、跌倒、骨折与机动车事故风险。',
    advice: '避免使用；癫痫、快速眼动睡眠行为障碍、苯二氮䓬戒断、酒精戒断、严重广泛性焦虑及围操作期麻醉可为例外。已在用者建议缓慢减量而非骤停。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-zdrug', table: '表2', level: 'high', g: 'zdrug',
    title: 'Z 类药物',
    risk: '不良事件与苯二氮䓬类似（谵妄、跌倒、骨折、急诊/住院增加、机动车事故），而睡眠潜伏期与总睡眠时间改善有限。',
    advice: '避免使用；优先失眠的认知行为治疗（CBT-I）等非药物方案。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-meprobamate', table: '表2', level: 'high', g: 'meprobamate',
    title: '甲丙氨酯', risk: '身体依赖发生率高，镇静作用强。', advice: '避免使用。', q: '中等', s: '强'
  });
  add({
    id: 't2-ergoloid', table: '表2', level: 'high', g: 'ergoloid',
    title: '氢化麦角碱', risk: '缺乏疗效。', advice: '避免使用。', q: '高', s: '强'
  });
  add({
    id: 't2-androgen', table: '表2', level: 'high', g: 'androgen',
    title: '雄激素',
    risk: '潜在心脏问题；前列腺癌患者存在风险。',
    advice: '避免使用，除非确诊性腺功能减退且有临床症状。使用前评估前列腺癌风险与心血管风险。',
    q: '中等', s: '弱'
  });
  add({
    id: 't2-estrogen', table: '表2', level: 'high', g: 'estrogen_systemic',
    title: '全身雌激素（含孕激素与否）',
    risk: '有致癌潜力（乳腺、子宫内膜）；在老年女性中无心血管与认知保护作用。60 岁及以上启动 HRT，风险大于获益，与心脏病、卒中、血栓及痴呆风险升高相关。',
    advice: '不要新启动全身雌激素（口服片或透皮贴）；已在用者应讨论停用。用于阴道干涩等症状的低剂量阴道雌激素安全有效，见另一条目。',
    q: '口服/贴片：高', s: '强'
  });
  add({
    id: 't2-estrogen-vaginal', table: '表2', level: 'low', g: 'estrogen_vaginal',
    title: '阴道局部低剂量雌激素（允许使用）',
    risk: '证据显示低剂量阴道雌激素治疗阴道干涩安全有效；全身吸收很低。',
    advice: '可用于性交痛、反复下尿路感染及其他阴道萎缩症状（如雌二醇 <25 μg、每周 2 次）。有乳腺癌病史且非激素治疗无效者，应与医生讨论利弊。本条为“可用”提示，不属 PIM。',
    q: '中等', s: '弱'
  });
  add({
    id: 't2-insulin', table: '表2', level: 'high', g: 'insulin_sliding',
    title: '滑动刻度胰岛素',
    risk: '无论何种照护场景，低血糖风险更高，而高血糖管理并无改善。',
    advice: '避免仅用短效/速效胰岛素按当前血糖给药的方案（无基础/长效胰岛素）。本条不适用于含基础或长效胰岛素的方案。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-sulfonylurea', table: '表2', level: 'high', g: 'sulfonylurea',
    title: '磺脲类（全部）',
    risk: '心血管事件、全因死亡与低血糖风险均高于替代药物；可能增加心血管死亡与缺血性卒中。同类中长效药（格列本脲、格列美脲）低血糖持续时间更长。',
    advice: '避免作为一线或二线单药、或联合治疗的加药，除非更安全有效的药物存在明显使用障碍。必须使用时优先短效药（如格列吡嗪），避免长效药（格列本脲、格列美脲）；并加强血糖监测与低血糖教育。',
    q: '低血糖：高；CV 事件与全因死亡：中等；CV 死亡与缺血性卒中：低', s: '强'
  });
  add({
    id: 't2-thyroid', table: '表2', level: 'high', g: 'desiccated_thyroid',
    title: '甲状腺干粉', risk: '心脏效应令人担忧；存在更安全的替代（左甲状腺素）。', advice: '避免使用，改用左甲状腺素并监测 TSH。', q: '低', s: '强'
  });
  add({
    id: 't2-megestrol', table: '表2', level: 'high', g: 'megestrol',
    title: '甲地孕酮', risk: '对体重增加作用甚微；增加血栓事件风险，并可能增加老年人死亡风险。', advice: '避免用于增重；应评估营养不良的可逆原因，优先营养支持。', q: '中等', s: '强'
  });
  add({
    id: 't2-gh', table: '表2', level: 'high', g: 'growth_hormone',
    title: '生长激素', risk: '对体成分改善很小，且与水肿、关节痛、腕管综合征、男性乳房发育及空腹血糖受损相关。',
    advice: '避免使用，除非按循证标准严格确诊、病因明确的生长激素缺乏。', q: '高', s: '强'
  });
  add({
    id: 't2-ppi', table: '表2', level: function (f) { return f.ppi_over8 ? 'high' : 'mid'; }, g: 'ppi',
    title: '质子泵抑制剂（长期常规使用）',
    risk: 'C. difficile 感染、肺炎、消化道恶性肿瘤、骨丢失与骨折风险。',
    advice: '避免连续常规使用超过 8 周；高危患者（口服激素或长期 NSAIDs）、糜烂性食管炎、Barrett 食管、病理性高分泌状态、或确需维持治疗（停药试验失败/H2RA 无效）除外。建议每次复诊评估是否可减量或按需使用。',
    q: 'C. difficile、骨丢失与骨折：高；肺炎与消化道肿瘤：中等', s: '强'
  });
  add({
    id: 't2-metoclopramide', table: '表2', level: function (f) { return f.metoclopramide_long ? 'high' : 'mid'; }, g: 'metoclopramide',
    title: '甲氧氯普胺',
    risk: '可致锥体外系反应，包括迟发性运动障碍；衰弱老人与长期暴露者风险更高。',
    advice: '避免使用，除非胃轻瘫且疗程不超过 12 周（极少数情况除外）。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-antispasmodic', table: '表2', level: 'high', g: 'antispasmodic',
    title: '强抗胆碱能胃肠解痉药', risk: '强抗胆碱能，疗效不确定。',
    advice: '避免使用（阿托品眼用制剂除外）。', q: '中等', s: '强'
  });
  add({
    id: 't2-mineraloil', table: '表2', level: 'high', g: 'mineral_oil',
    title: '液状石蜡（口服）', risk: '有误吸及不良反应风险；存在更安全的替代。',
    advice: '避免口服；便秘优先膳食纤维、渗透性泻药等方案。', q: '中等', s: '强'
  });
  add({
    id: 't2-desmopressin', table: '表2', level: 'high', g: 'desmopressin',
    title: '去氨加压素（夜尿）', risk: '低钠血症风险高；夜尿/夜间多尿已有更安全的替代（含非药物）。',
    advice: '避免用于夜尿或夜间多尿；如必须使用，启动后密切监测血钠。', q: '中等', s: '强'
  });
  add({
    id: 't2-nsaid', table: '表2', level: 'high', g: 'nsaid',
    title: '非选择性 NSAIDs（口服）',
    risk: '高危人群消化道出血或消化性溃疡风险增加，包括 >75 岁、口服或注射糖皮质激素、抗凝药、抗血小板药使用者；加用 PPI 或米索前列醇可降低但不能消除风险。NSAIDs 相关上消化道溃疡、显性出血或穿孔在治疗 3–6 个月者约 1%，1 年者约 2%–4%，并随疗程延长继续上升；还可升高血压、诱发肾损伤。风险与剂量相关。',
    advice: '避免长期使用，除非其他替代无效且可同时使用胃保护剂（PPI 或米索前列醇）。避免与口服/注射激素、抗凝药、抗血小板药短期规律联用，除非替代无效且可加胃保护剂。吲哚美辛与酮咯酸不良反应最多（吲哚美辛中枢不良反应更高），属明确避免。优先对乙酰氨基酚、局部外用制剂与非药物措施。',
    q: '中等', s: '强'
  });
  add({
    id: 't2-meperidine', table: '表2', level: 'high', g: 'meperidine',
    title: '哌替啶', risk: '常用剂量下口服镇痛无效；神经毒性（含谵妄）风险高于其他阿片类；存在更安全的替代。',
    advice: '避免使用。', q: '中等', s: '强'
  });
  add({
    id: 't2-muscle', table: '表2', level: 'high', g: 'muscle_relaxant',
    title: '骨骼肌松弛剂（肌骨疼痛用）',
    risk: '因抗胆碱效应、镇静与骨折风险增加，老年人耐受性差；在老年人可耐受剂量下疗效存疑。',
    advice: '避免用于肌肉骨骼疼痛。本条不适用于痉挛治疗用药（巴氯芬、替扎尼定），但后者亦有明显不良反应。',
    q: '中等', s: '强'
  });

  /* ===== 表3：药物–疾病/综合征 ===== */
  add({ id: 't3-hf-cilostazol', table: '表3', level: 'high', g: 'cilostazol', d: ['hf'], title: '心衰 + 西洛他唑', risk: '可能增加心衰老年人死亡率。', advice: '心衰患者避免使用。', q: '低', s: '强' });
  add({ id: 't3-hf-dmq', table: '表3', level: 'high', g: 'dm_quinidine', d: ['hf'], title: '心衰 + 右美沙芬-奎尼丁', risk: 'QT 间期延长风险；心衰患者应避免。', advice: '心衰患者避免使用。', q: '低', s: '强' });
  add({ id: 't3-hf-ccb', table: '表3', level: 'high', g: 'ccb_nonDHP', d: ['hf'], title: '心衰 + 非二氢吡啶类 CCB', risk: '促进液体潴留、加重心衰；HFrEF 患者避免。', advice: 'HFrEF 患者避免地尔硫䓬、维拉帕米；如确有指征需评估左室功能并密切监测。', q: '中等', s: '强' });
  add({ id: 't3-hf-nsaid', table: '表3', level: 'high', g: 'nsaid', d: ['hf'], title: '心衰 + NSAIDs / COX-2 抑制剂', risk: '促进液体潴留、加重心衰。', advice: '有症状心衰患者避免；无症状心衰需慎用并监测体重、水肿与肾功能。', q: '中等', s: '强' });
  add({ id: 't3-hf-cox2', table: '表3', level: 'high', g: 'nsaid_cox2', d: ['hf'], title: '心衰 + COX-2 抑制剂', risk: '促进液体潴留、加重心衰。', advice: '有症状心衰患者避免；无症状者慎用，监测体重与肾功能。', q: '低', s: '强' });
  add({ id: 't3-hf-tzd', table: '表3', level: 'high', g: 'tzd', d: ['hf'], title: '心衰 + 噻唑烷二酮类', risk: '液体潴留、加重心衰。', advice: '有症状心衰患者避免吡格列酮。', q: '高', s: '强' });
  add({ id: 't3-syncope-antipsych', table: '表3', level: 'high', ids: ['chlorpromazine', 'olanzapine'], d: ['syncope'], title: '晕厥 + 氯丙嗪 / 奥氮平', risk: '增加体位性低血压风险。', advice: '晕厥患者避免使用。', q: '高', s: '弱' });
  add({ id: 't3-syncope-achei', table: '表3', level: 'high', g: 'achei', d: ['syncope'], title: '晕厥 + 胆碱酯酶抑制剂', risk: '胆碱酯酶抑制剂可致心动过缓；晕厥可能由心动过缓引起者应避免。', advice: '评估心率与心律（含动态心电图），如晕厥源于心动过缓应停用。', q: '高', s: '强' });
  add({ id: 't3-syncope-alpha1', table: '表3', level: 'high', g: 'alpha1', d: ['syncope'], title: '晕厥 + 非选择性α1阻滞剂', risk: '引起体位性血压变化。', advice: '晕厥可能由体位性低血压引起者应避免。', q: '高', s: '弱' });
  add({ id: 't3-syncope-tca', table: '表3', level: 'high', ids: ['amitriptyline', 'clomipramine', 'doxepin', 'imipramine'], d: ['syncope'], title: '晕厥 + 叔胺类 TCA', risk: '增加体位性低血压风险。', advice: '晕厥患者避免使用。', q: '高', s: '强' });
  add({ id: 't3-delirium-ac', table: '表3', level: 'high', ac: true, d: ['delirium'], title: '谵妄 + 抗胆碱能药', risk: '可能诱发或加重谵妄。', advice: '存在或高风险谵妄者避免使用；如为必需，尽量减量并监测意识状态。', q: '中等', s: '强' });
  add({ id: 't3-delirium-antipsych', table: '表3', level: 'high', g: 'antipsychotic', d: ['delirium'], title: '谵妄 + 抗精神病药', risk: '可能诱发或加重谵妄；痴呆/谵妄行为症状仅在非药物干预失败且存在实质伤害威胁时使用。', advice: '优先非药物干预（如 DICE 模式）；如使用应定期尝试减停、取最低有效剂量。', q: '中等', s: '强' });
  add({ id: 't3-delirium-benzo', table: '表3', level: 'high', g: 'benzo', d: ['delirium'], title: '谵妄 + 苯二氮䓬类', risk: '可能诱发或加重谵妄。', advice: '避免使用；酒精/苯二氮䓬戒断相关情形除外。', q: '中等', s: '强' });
  add({ id: 't3-delirium-steroid', table: '表3', level: 'high', g: 'corticosteroid', d: ['delirium'], title: '谵妄 + 糖皮质激素（口服/注射）', risk: '可能诱发或加重谵妄（吸入与局部制剂不在此列）。', advice: '如必需，使用最低可能剂量、最短疗程，并监测谵妄。', q: '中等', s: '强' });
  add({ id: 't3-delirium-h2ra', table: '表3', level: 'high', g: 'h2ra', d: ['delirium'], title: '谵妄 + H2 受体拮抗剂', risk: '可能诱发或加重谵妄。', advice: '避免使用；如需抑酸，评估 PPI 的适应证与疗程。', q: '低', s: '强' });
  add({ id: 't3-delirium-zdrug', table: '表3', level: 'high', g: 'zdrug', d: ['delirium'], title: '谵妄 + Z 类药物', risk: '可能诱发或加重谵妄。', advice: '避免使用。', q: '中等', s: '强' });
  add({ id: 't3-delirium-opioid', table: '表3', level: 'high', g: 'opioid', d: ['delirium'], title: '谵妄 + 阿片类', risk: '新证据提示阿片类给药与谵妄相关；疼痛未控制本身亦是谵妄诱因。', advice: '避免在谵妄或高危者中使用；疼痛管理应采用经过验证的评估工具与多模式策略（含非药物），以尽量减少阿片用量。', q: '中等', s: '强' });
  add({ id: 't3-dementia-ac', table: '表3', level: 'high', ac: true, d: ['dementia'], title: '痴呆/认知障碍 + 抗胆碱能药', risk: '中枢不良反应，加重认知损害。', advice: '避免使用；评估总抗胆碱负荷。', q: '中等', s: '强' });
  add({ id: 't3-dementia-antipsych', table: '表3', level: 'high', g: 'antipsychotic', d: ['dementia'], title: '痴呆 + 抗精神病药（长期或按需）', risk: '卒中风险增加、认知下降更快、死亡率更高。', advice: '痴呆行为症状仅在记录在案的非药物干预失败、且患者对自身或他人构成实质伤害威胁时使用；用则定期尝试减停、最低有效剂量。', q: '中等', s: '强' });
  add({ id: 't3-dementia-benzo', table: '表3', level: 'high', g: 'benzo', d: ['dementia'], title: '痴呆 + 苯二氮䓬类', risk: '中枢不良反应，加重认知损害与跌倒。', advice: '避免使用，优先非药物干预。', q: '中等', s: '强' });
  add({ id: 't3-dementia-zdrug', table: '表3', level: 'high', g: 'zdrug', d: ['dementia'], title: '痴呆 + Z 类药物', risk: '中枢不良反应，加重认知损害。', advice: '避免使用，优先 CBT-I 等非药物方案。', q: '中等', s: '强' });
  add({ id: 't3-falls-ac', table: '表3', level: 'high', ac: true, d: ['falls'], title: '跌倒/骨折史 + 抗胆碱能药', risk: '可致共济失调、精神运动功能受损、晕厥或进一步跌倒。', advice: '除非无更安全替代，应避免；同时减少其他增加跌倒风险的中枢活性药物。', q: '高', s: '强' });
  add({ id: 't3-falls-antidep', table: '表3', level: 'high', gs: ['ssri', 'snri', 'tca'], d: ['falls'], title: '跌倒/骨折史 + 抗抑郁药', risk: '跌倒与骨折风险证据不一；较新证据提示 SNRI 可能增加跌倒风险。', advice: '除非无更安全替代应避免；如需使用，同时减少其他中枢活性药物并评估居家环境。', q: '中等', s: '强' });
  add({ id: 't3-falls-antiepileptic', table: '表3', level: 'high', g: 'antiepileptic', d: ['falls'], title: '跌倒/骨折史 + 抗癫痫药', risk: '共济失调、精神运动功能受损，增加跌倒。', advice: '除癫痫与情绪障碍外应避免；使用中监测步态与血药浓度。', q: '高', s: '强' });
  add({ id: 't3-falls-antipsych', table: '表3', level: 'high', g: 'antipsychotic', d: ['falls'], title: '跌倒/骨折史 + 抗精神病药', risk: '镇静、体位性低血压、锥体外系症状，增加跌倒。', advice: '除非无更安全替代应避免；用则最低有效剂量并定期评估。', q: '高', s: '强' });
  add({ id: 't3-falls-benzo', table: '表3', level: 'high', g: 'benzo', d: ['falls'], title: '跌倒/骨折史 + 苯二氮䓬类', risk: '短效制剂并不比长效更安全。', advice: '除非无更安全替代应避免；已在用者缓慢减量。', q: '高', s: '强' });
  add({ id: 't3-falls-zdrug', table: '表3', level: 'high', g: 'zdrug', d: ['falls'], title: '跌倒/骨折史 + Z 类药物', risk: '镇静、跌倒与骨折风险。', advice: '除非无更安全替代应避免。', q: '高', s: '强' });
  add({ id: 't3-falls-opioid', table: '表3', level: 'high', g: 'opioid', d: ['falls'], title: '跌倒/骨折史 + 阿片类', risk: '镇静、头晕，增加跌倒与骨折。', advice: '除严重急性疼痛的镇痛外应避免；采用多模式镇痛减少阿片用量。', q: '中等', s: '强' });
  add({ id: 't3-parkinson-antiemetic', table: '表3', level: 'high', ids: ['metoclopramide', 'prochlorperazine', 'promethazine'], d: ['parkinson'], title: '帕金森病 + 多巴胺拮抗类止吐药', risk: '多巴胺受体拮抗作用可加重帕金森症状。', advice: '避免使用甲氧氯普胺、丙氯拉嗪、异丙嗪；止吐可考虑其他机制药物。', q: '中等', s: '强' });
  add({ id: 't3-parkinson-antipsych', table: '表3', level: 'high', g: 'antipsychotic', exclude: ['clozapine', 'pimavanserin', 'quetiapine'], d: ['parkinson'], title: '帕金森病 + 抗精神病药', risk: '多巴胺受体拮抗作用可加重帕金森症状（氯氮平、匹莫范色林、喹硫平相对不易诱发加重）。', advice: '避免使用其他抗精神病药；帕金森病精神病优先考虑氯氮平、匹莫范色林或小剂量喹硫平，并监测。', q: '中等', s: '强' });
  add({ id: 't3-ulcer-aspirin', table: '表3', level: 'high', g: 'aspirin', d: ['ulcer'], title: '溃疡史 + 阿司匹林', risk: '可加重原有溃疡或导致新发/多发溃疡。', advice: '除非替代无效且可同时使用胃保护剂（PPI 或米索前列醇），应避免。', q: '中等', s: '强' });
  add({ id: 't3-ulcer-nsaid', table: '表3', level: 'high', g: 'nsaid', d: ['ulcer'], title: '溃疡史 + NSAIDs', risk: '可加重原有溃疡或导致新发/多发溃疡。', advice: '除非替代无效且可同时使用胃保护剂（PPI 或米索前列醇），应避免。', q: '中等', s: '强' });
  add({ id: 't3-ui-alpha1', table: '表3', level: 'high', g: 'alpha1', d: ['ui_female'], sex: 'female', title: '女性尿失禁 + α1 阻滞剂', risk: '加重尿失禁。', advice: '女性尿失禁患者避免使用。', q: '中等', s: '强' });
  add({ id: 't3-ui-estrogen', table: '表3', level: 'high', g: 'estrogen_systemic', d: ['ui_female'], sex: 'female', title: '女性尿失禁 + 口服/透皮雌激素', risk: '对尿失禁缺乏疗效（阴道局部制剂不在此列）。', advice: '女性尿失禁患者避免口服/透皮雌激素。', q: '高', s: '强' });
  add({ id: 't3-bph-ac', table: '表3', level: 'high', ac: true, excludeGroups: ['bladder_antimuscarinic'], d: ['bph'], sex: 'male', title: '男性 BPH/LUTS + 强抗胆碱能药', risk: '可降低尿流率并导致尿潴留。', advice: '男性下尿路症状/BPH 患者避免使用（用于尿失禁的抗毒蕈碱药除外）。', q: '中等', s: '强' });

  /* ===== 表4：谨慎使用 ===== */
  add({ id: 't4-dabigatran', table: '表4', level: 'mid', g: 'dabigatran', title: '达比加群酯（长期抗凝）', risk: '与华法林相比消化道出血风险更高；与阿哌沙班相比消化道及大出血风险更高（基于头对头试验与观察性研究/荟萃分析）。', advice: '长期治疗非瓣膜性房颤或 VTE 时，优先选择其他 DOAC（如阿哌沙班）；如选用需评估肾功能、年龄与出血风险。', q: '中等', s: '强' });
  add({ id: 't4-antiplatelet', table: '表4', level: 'mid', g: 'antiplatelet_strong', title: '普拉格雷 / 替格瑞洛', risk: '与氯吡格雷相比大出血风险增加，75 岁及以上尤为明显；部分患者的心血管获益可能抵消该风险。', advice: '谨慎使用，尤其 ≥75 岁；如用普拉格雷，≥75 岁可考虑 5 mg 剂量。评估缺血与出血风险平衡。', q: '中等', s: '强' });
  add({ id: 't4-hyponatremia', table: '表4', level: 'mid', gs: ['mirtazapine', 'snri', 'ssri', 'tca', 'carb_oxcarb', 'antipsychotic', 'diuretic', 'tramadol'], title: '可致 SIADH / 低钠血症的药物', risk: '可能引起或加重 SIADH 或低钠血症（抗抑郁药、卡马西平/奥卡西平、抗精神病药、利尿剂、曲马多）。', advice: '谨慎使用；启动或调整剂量时密切监测血钠，出现乏力、食欲下降、意识改变时及时复查。', q: '中等', s: '强' });
  add({ id: 't4-dmq', table: '表4', level: 'mid', g: 'dm_quinidine', title: '右美沙芬-奎尼丁（痴呆行为症状）', risk: '对痴呆行为症状疗效有限（假性延髓情绪除外）；可能增加跌倒风险，存在临床显著的药物相互作用，心衰患者需谨慎。', advice: '谨慎使用，并评估跌倒风险与相互作用；心衰患者参见表 3。', q: '中等', s: '强' });
  add({ id: 't4-tmpsmx-ras', table: '表4', level: 'mid', g: 'tmp_smx', needs: ['ras'], title: 'TMP-SMX + ACEI/ARB/ARNI（肾功能下降）', risk: '与 ACEI、ARB 或 ARNI 合用且 CrCl 下降时，高钾血症风险增加。', advice: '谨慎使用；合用前后监测血钾与肾功能，CrCl 明显下降时考虑替代抗菌药。', q: '低', s: '强' });
  add({ id: 't4-sglt2', table: '表4', level: 'mid', g: 'sglt2', title: 'SGLT-2 抑制剂', risk: '老年人泌尿生殖道感染风险增加（女性治疗第 1 个月尤甚）；亦见正常血糖性糖尿病酮症酸中毒风险升高。', advice: '谨慎使用；监测泌尿生殖道感染症状与酮症酸中毒征象（恶心、腹痛、乏力、呼吸深快），手术/禁食/急性病期间按规范暂停。', q: '中等', s: '弱' });

  /* ===== 表5：药物–药物相互作用 ===== */
  add({ id: 't5-ras-double', table: '表5', level: 'high', special: 'rasDouble', title: 'RAS 抑制剂 / 保钾利尿剂重复联用', risk: '高钾血症风险增加。', advice: 'CKD 3a 期及以上者，避免常规同时使用 2 种及以上 RAS 抑制剂，或 RAS 抑制剂 + 保钾利尿剂；联用期间监测血钾与肾功能。', q: '中等', s: '强' });
  add({ id: 't5-opioid-benzo', table: '表5', level: 'high', pair: ['opioid', 'benzo'], title: '阿片类 + 苯二氮䓬类', risk: '过量与不良事件风险增加：深度镇静、呼吸抑制、昏迷甚至死亡。', advice: '避免联用；必须联用时取最低剂量、最短疗程，并考虑处方纳洛酮、加强监测。', q: '中等', s: '强' });
  add({ id: 't5-opioid-gaba', table: '表5', level: 'high', pair: ['opioid', 'gabapentinoid'], title: '阿片类 + 加巴喷丁/普瑞巴林', risk: '严重镇静相关不良事件（含呼吸抑制与死亡）风险增加。', advice: '避免联用；仅在阿片转换为加巴喷丁类、或以加巴喷丁类减少阿片剂量时可例外，且全程谨慎。', q: '中等', s: '强' });
  add({ id: 't5-ac-double', table: '表5', level: 'high', special: 'acDouble', title: '≥2 种抗胆碱能药物联用', risk: '认知下降、谵妄、跌倒或骨折风险增加。', advice: '避免；尽量减少抗胆碱能药物数量（参见表 7 清单），并评估总抗胆碱负荷。', q: '中等', s: '强' });
  add({ id: 't5-cns3', table: '表5', level: 'high', special: 'cns3', title: '≥3 类中枢活性药物联用', risk: '≥3 类中枢活性药物（抗癫痫药含加巴喷丁类、抗抑郁药、抗精神病药、苯二氮䓬类、Z 类药物、阿片类、骨骼肌松弛剂）同时使用，跌倒与骨折风险增加。', advice: '避免 3 类及以上中枢活性药物联用；尽量减少中枢活性药物数量，优先非药物方案。', q: '高', s: '强' });
  add({ id: 't5-lithium-ras', table: '表5', level: 'high', pair: ['lithium', 'ras'], title: '锂盐 + ACEI/ARB/ARNI', risk: '锂中毒风险增加。', advice: '避免联用；如必须，监测血锂浓度与肾功能。', q: '中等', s: '强' });
  add({ id: 't5-lithium-loop', table: '表5', level: 'high', pair: ['lithium', 'loop'], title: '锂盐 + 袢利尿剂', risk: '锂中毒风险增加。', advice: '避免联用；如必须，监测血锂浓度，注意容量状态。', q: '中等', s: '强' });
  add({ id: 't5-alpha1-loop', table: '表5', level: 'high', pair: ['alpha1', 'loop'], sex: 'female', title: '女性 + α1 阻滞剂 + 袢利尿剂', risk: '老年女性尿失禁风险增加。', advice: '老年女性避免联用，除非两种药物均有明确指征。', q: '中等', s: '强' });
  add({ id: 't5-phenytoin-tmpsmx', table: '表5', level: 'high', pair: ['phenytoin', 'tmp_smx'], title: '苯妥英 + TMP-SMX', risk: '苯妥英中毒风险增加。', advice: '避免联用；如必须，监测苯妥英浓度与中毒表现（眼震、共济失调、意识改变）。', q: '中等', s: '强' });
  add({ id: 't5-theo-cimetidine', table: '表5', level: 'high', pair: ['theophylline', 'h2ra_cimetidine'], title: '茶碱 + 西咪替丁', risk: '茶碱中毒风险增加。', advice: '避免联用；换用其他 H2RA 或 PPI，并监测茶碱浓度。', q: '中等', s: '强' });
  add({ id: 't5-theo-cipro', table: '表5', level: 'high', pair: ['theophylline', 'ciprofloxacin'], title: '茶碱 + 环丙沙星', risk: '茶碱中毒风险增加。', advice: '避免联用；如必须，减量并监测茶碱浓度与中毒症状。', q: '中等', s: '强' });
  add({ id: 't5-warfarin-amio', table: '表5', level: 'high', pair: ['warfarin', 'amiodarone'], title: '华法林 + 胺碘酮', risk: '出血风险增加。', advice: '尽量避免；必须联用时密切监测 INR 并调整华法林剂量。', q: '中等', s: '强' });
  add({ id: 't5-warfarin-cipro', table: '表5', level: 'high', pair: ['warfarin', 'ciprofloxacin'], title: '华法林 + 环丙沙星', risk: '出血风险增加。', advice: '尽量避免；必须联用时密切监测 INR。', q: '中等', s: '强' });
  add({ id: 't5-warfarin-macro', table: '表5', level: 'high', pair: ['warfarin', 'macrolide'], title: '华法林 + 大环内酯类（不含阿奇霉素）', risk: '出血风险增加。', advice: '尽量避免；必须联用时密切监测 INR，可优先选择阿奇霉素。', q: '中等', s: '强' });
  add({ id: 't5-warfarin-tmpsmx', table: '表5', level: 'high', pair: ['warfarin', 'tmp_smx'], title: '华法林 + TMP-SMX', risk: '出血风险增加。', advice: '尽量避免；必须联用时密切监测 INR。', q: '中等', s: '强' });
  add({ id: 't5-warfarin-ssri', table: '表5', level: 'high', pair: ['warfarin', 'ssri'], title: '华法林 + SSRI', risk: '出血风险增加。', advice: '尽量避免；必须联用时密切监测 INR 及出血征象。', q: '中等', s: '强' });

  /* ===== 表6：肾功能相关 ===== */
  function renal(o) {
    o.table = '表6'; o.renal = o.renal; add(o);
  }
  renal({ id: 'r-cipro', level: 'mid', g: 'ciprofloxacin', renal: { metric: 'crcl', lt: 30, action: 'reduce' }, title: '环丙沙星（CrCl<30）', risk: '中枢不良反应（癫痫、意识模糊）与肌腱断裂风险增加。', advice: '常见感染的治疗剂量在 CrCl < 30 mL/min 时通常需要减量。', q: '中等', s: '强' });
  renal({ id: 'r-nitro', level: 'high', g: 'nitrofurantoin', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '呋喃妥因（CrCl<30）', risk: '肺毒性、肝毒性与周围神经病风险，长期使用尤甚。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '低', s: '强' });
  renal({ id: 'r-tmpsmx-30', level: 'mid', g: 'tmp_smx', renal: { metric: 'crcl', lt: 30, gte: 15, action: 'reduce' }, title: 'TMP-SMX（CrCl 15–29）', risk: '肾功能恶化与高钾血症风险；与 ACEI/ARB/ARNI 合用尤需注意。', advice: 'CrCl 15–29 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-tmpsmx-15', level: 'high', g: 'tmp_smx', renal: { metric: 'crcl', lt: 15, action: 'avoid' }, title: 'TMP-SMX（CrCl<15）', risk: '肾功能恶化与高钾血症风险。', advice: 'CrCl < 15 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-amiloride', level: 'high', g: 'amiloride', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '阿米洛利（CrCl<30）', risk: '高钾血症与低钠血症。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-dabigatran', level: 'high', g: 'dabigatran', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '达比加群（CrCl<30）', risk: 'CrCl < 30 mL/min 缺乏疗效与安全性证据；15–30 mL/min 仅有药代动力学依据的标签剂量。', advice: 'CrCl < 30 mL/min 时避免；CrCl > 30 mL/min 但存在药物相互作用时需调整剂量。', q: '中等', s: '强' });
  renal({ id: 'r-dofetilide-60', level: 'mid', g: 'dofetilide', renal: { metric: 'crcl', lt: 60, gte: 20, action: 'reduce' }, title: '多非利特（CrCl 20–59）', risk: 'QTc 延长与尖端扭转性室速。', advice: 'CrCl 20–59 mL/min 时减量，并监测 QTc。', q: '中等', s: '强' });
  renal({ id: 'r-dofetilide-20', level: 'high', g: 'dofetilide', renal: { metric: 'crcl', lt: 20, action: 'avoid' }, title: '多非利特（CrCl<20）', risk: 'QTc 延长与尖端扭转性室速。', advice: 'CrCl < 20 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-edoxaban-mid', level: 'mid', g: 'edoxaban', renal: { metric: 'crcl', lt: 50, gte: 15, action: 'reduce' }, title: '依度沙班（CrCl 15–50）', risk: '肾功能下降时药物蓄积、出血风险增加。', advice: 'CrCl 15–50 mL/min 时减量；CrCl > 95 mL/min 时避免使用（疗效可能降低）。', q: '中等', s: '强' });
  renal({ id: 'r-edoxaban-low', level: 'high', g: 'edoxaban', renal: { metric: 'crcl', lt: 15, action: 'avoid' }, title: '依度沙班（CrCl<15）', risk: 'CrCl < 30 mL/min 缺乏疗效与安全性证据。', advice: 'CrCl < 15 mL/min 时避免；CrCl 15–50 mL/min 减量。', q: '中等', s: '强' });
  renal({ id: 'r-enoxaparin', level: 'mid', g: 'enoxaparin', renal: { metric: 'crcl', lt: 30, action: 'reduce' }, title: '依诺肝素（CrCl<30）', risk: '出血风险增加。', advice: 'CrCl < 30 mL/min 时减量，并监测抗 Xa 因子（如可及）。', q: '中等', s: '强' });
  renal({ id: 'r-fondaparinux', level: 'high', g: 'fondaparinux', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '磺达肝癸钠（CrCl<30）', risk: '出血风险增加。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-riva-15', level: 'high', g: 'rivaroxaban', renal: { metric: 'crcl', lt: 15, action: 'avoid' }, title: '利伐沙班（CrCl<15）', risk: 'CrCl < 15 mL/min 缺乏疗效与安全性证据。', advice: 'CrCl < 15 mL/min 时避免；CrCl 15–50 mL/min 按适应证减量。', q: '中等', s: '强' });
  renal({ id: 'r-riva-50', level: 'mid', g: 'rivaroxaban', renal: { metric: 'crcl', lt: 50, gte: 15, action: 'reduce' }, title: '利伐沙班（CrCl 15–50）', risk: '肾功能下降时药物蓄积、出血风险增加。', advice: 'CrCl 15–50 mL/min 时按说明书适应证减量。', q: '中等', s: '强' });
  renal({ id: 'r-spirono', level: 'high', g: 'spironolactone', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '螺内酯（CrCl<30）', risk: '高钾血症。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-triamterene', level: 'high', g: 'triamterene', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '氨苯蝶啶（CrCl<30）', risk: '高钾血症与低钠血症。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-baclofen', level: 'high', g: 'baclofen', renal: { metric: 'egfr', lt: 60, action: 'avoid' }, title: '巴氯芬（eGFR<60）', risk: '肾功能不全（eGFR < 60）或长期透析的老年人，需住院的脑病风险增加。', advice: 'eGFR < 60 mL/min 时避免；无法避免时取最低有效剂量，并监测中枢毒性（意识改变）。', q: '中等', s: '强' });
  renal({ id: 'r-duloxetine', level: 'high', g: 'duloxetine', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '度洛西汀（CrCl<30）', risk: '消化道不良反应（恶心、腹泻）增加。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '弱' });
  renal({ id: 'r-gabapentin', level: 'mid', g: 'gabapentin', renal: { metric: 'crcl', lt: 60, action: 'reduce' }, title: '加巴喷丁（CrCl<60）', risk: '中枢不良反应（嗜睡、头晕、意识改变）。', advice: 'CrCl < 60 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-levetiracetam', level: 'mid', g: 'levetiracetam', renal: { metric: 'crcl', lte: 80, action: 'reduce' }, title: '左乙拉西坦（CrCl≤80）', risk: '中枢不良反应。', advice: 'CrCl ≤ 80 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-nsaid', level: 'high', g: 'nsaid', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: 'NSAIDs（CrCl<30）', risk: '急性肾损伤与肾功能进一步恶化风险增加。', advice: 'CrCl < 30 mL/min 时避免使用（含非选择性、COX-2 选择性及非乙酰化水杨酸盐，口服与注射）。', q: '中等', s: '强' });
  renal({ id: 'r-nsaid-cox2', level: 'high', g: 'nsaid_cox2', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: 'COX-2 抑制剂（CrCl<30）', risk: '急性肾损伤与肾功能恶化。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '强' });
  renal({ id: 'r-pregabalin', level: 'mid', g: 'pregabalin', renal: { metric: 'crcl', lt: 60, action: 'reduce' }, title: '普瑞巴林（CrCl<60）', risk: '中枢不良反应。', advice: 'CrCl < 60 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-tramadol', level: 'mid', g: 'tramadol', renal: { metric: 'crcl', lt: 30, action: 'reduce' }, title: '曲马多（CrCl<30）', risk: '中枢不良反应。', advice: '即释剂型减量；缓释剂型避免使用。', q: '低', s: '弱' });
  renal({ id: 'r-cimetidine', level: 'mid', g: 'h2ra_cimetidine', renal: { metric: 'crcl', lt: 50, action: 'reduce' }, title: '西咪替丁（CrCl<50）', risk: '精神状态改变。', advice: 'CrCl < 50 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-famotidine', level: 'mid', g: 'h2ra_famotidine', renal: { metric: 'crcl', lt: 50, action: 'reduce' }, title: '法莫替丁（CrCl<50）', risk: '精神状态改变。', advice: 'CrCl < 50 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-nizatidine', level: 'mid', g: 'h2ra_nizatidine', renal: { metric: 'crcl', lt: 50, action: 'reduce' }, title: '尼扎替丁（CrCl<50）', risk: '精神状态改变。', advice: 'CrCl < 50 mL/min 时减量。', q: '中等', s: '强' });
  renal({ id: 'r-colchicine', level: 'mid', g: 'colchicine', renal: { metric: 'crcl', lt: 30, action: 'reduce' }, title: '秋水仙碱（CrCl<30）', risk: '消化道、神经肌肉与骨髓毒性。', advice: 'CrCl < 30 mL/min 时减量，并监测不良反应。', q: '中等', s: '强' });
  renal({ id: 'r-probenecid', level: 'high', g: 'probenecid', renal: { metric: 'crcl', lt: 30, action: 'avoid' }, title: '丙磺舒（CrCl<30）', risk: '疗效丧失。', advice: 'CrCl < 30 mL/min 时避免使用。', q: '中等', s: '强' });

  /* 别名组：为规则引用提供更细的组 */
  add({ id: '_alias', table: '', level: 'low', g: '__none', title: '', risk: '', advice: '' });

  /* ---------------- 中枢活性药物类别 ---------------- */
  var CNS_CLASSES = [
    { key: 'antiepileptic', label: '抗癫痫药（含加巴喷丁类）', groups: ['antiepileptic', 'gabapentinoid'] },
    { key: 'antidepressant', label: '抗抑郁药', groups: ['tca', 'ssri', 'snri', 'mirtazapine'] },
    { key: 'antipsychotic', label: '抗精神病药', groups: ['antipsychotic'] },
    { key: 'benzo', label: '苯二氮䓬类', groups: ['benzo'] },
    { key: 'zdrug', label: 'Z 类药物', groups: ['zdrug'] },
    { key: 'opioid', label: '阿片类', groups: ['opioid'] },
    { key: 'muscle', label: '骨骼肌松弛剂', groups: ['muscle_relaxant'] }
  ];

  /* 额外分组映射：h2ra 细分、phenytoin 等 */
  var EXTRA_GROUPS = {
    h2ra_cimetidine: ['cimetidine'],
    h2ra_famotidine: ['famotidine'],
    h2ra_nizatidine: ['nizatidine'],
    amiloride: ['amiloride'],
    triamterene: ['triamterene'],
    spironolactone: ['spironolactone'],
    phenytoin: ['phenytoin'],
    gabapentinoid: ['gabapentin', 'pregabalin'],
    carb_oxcarb: ['carbamazepine', 'oxcarbazepine'],
    ksparing: ['spironolactone', 'amiloride', 'triamterene', 'eplerenone'],
    loop: ['furosemide', 'torsemide', 'bumetanide'],
    tramadol: ['tramadol'],
    duloxetine: ['duloxetine'],
    levetiracetam: ['levetiracetam'],
    baclofen: ['baclofen']
  };


  /* ---------------- 表 8：2019 年后移出主表的药物 ---------------- */
  /* [中文名, 英文名, 原所属表, 移出原因, 可考虑替代方向, 是否强抗胆碱] */
  var T8 = [
    ['卡比沙明', 'Carbinoxamine', '表2', '美国使用率低', '变应性鼻炎/荨麻疹：鼻用糖皮质激素、生理盐水冲洗或二代抗组胺（西替利嗪、氯雷他定，按肾功能调整）；避免长期口服第一代抗组胺。', true],
    ['氯马斯汀', 'Clemastine', '表2', '美国使用率低', '同上：优先鼻用糖皮质激素与二代抗组胺；瘙痒可用润肤剂+中效外用激素。', true],
    ['右溴苯那敏', 'Dexbrompheniramine', '表2', '美国已无供应', '同上：改用二代抗组胺或鼻用糖皮质激素。', true],
    ['右氯苯那敏', 'Dexchlorpheniramine', '表2', '美国使用率低', '同上：改用二代抗组胺或鼻用糖皮质激素。', true],
    ['吡拉明（新安替根）', 'Pyrilamine', '表2', '美国已无供应', '同上：改用二代抗组胺或鼻用糖皮质激素。', true],
    ['颠茄生物碱', 'Belladonna alkaloids', '表2', '美国已无供应', '肠道痉挛/腹痛：肠道选择性解痉药（匹维溴铵、薄荷油制剂）与膳食调整；避免全身抗胆碱药。', true],
    ['甲东莨菪碱', 'Methscopolamine', '表2', '美国使用率低', '同上：改用肠道选择性解痉药；评估腹痛的可逆病因。', true],
    ['溴丙胺太林', 'Propantheline', '表2', '美国已无供应', '同上：改用肠道选择性解痉药或按需抑酸方案。', true],
    ['胍那苄', 'Guanabenz', '表2', '美国已无供应', '高血压：改用一线药物（ACEI/ARB、长效 CCB、小剂量噻嗪类），并评估体位性低血压。', false],
    ['甲基多巴', 'Methyldopa', '表2', '美国已无供应', '高血压：改用一线药物；如为妊娠期高血压需专科评估（妊娠期本药仍可用）。', false],
    ['利血平（>0.1 mg/d）', 'Reserpine', '表2', '美国已无供应', '含利血平的复方降压药（如复方利血平氨苯蝶啶片）建议换为一线降压方案；注意抑郁、鼻塞、体位性低血压与低钾。', false],
    ['丙吡胺', 'Disopyramide', '表2', '美国使用率低', '房颤室率控制用 β 阻滞剂或非二氢吡啶类 CCB；避免与 QT 延长药物叠加，评估电解质。', true],
    ['普罗替林', 'Protriptyline', '表2', '美国使用率低', '抑郁：舍曲林、艾司西酞普兰低剂量起始并监测血钠；避免三环类。', true],
    ['曲米帕明', 'Trimipramine', '表2', '美国使用率低', '同上：改用 SSRI 低剂量起始，配合心理治疗。', true],
    ['阿马巴比妥', 'Amobarbital', '表2', '使用率低，仅有注射剂', '失眠：CBT-I；癫痫：按发作类型换用左乙拉西坦、拉莫三嗪等；长期使用者缓慢减量撤药。', false],
    ['布塔巴比妥', 'Butabarbital', '表2', '美国使用率低', '同上：停用巴比妥类，改用非药物睡眠方案。', false],
    ['美佛巴比妥', 'Mephobarbital', '表2', '美国已无供应', '同上。', false],
    ['戊巴比妥', 'Pentobarbital', '表2', '美国已无供应', '同上；癫痫患者需专科调整方案。', false],
    ['司可巴比妥', 'Secobarbital', '表2', '美国已无供应', '同上。', false],
    ['氟西泮', 'Flurazepam', '表2', '美国使用率低', '失眠：CBT-I（睡眠限制、刺激控制）；避免苯二氮䓬类。', false],
    ['夸西泮', 'Quazepam', '表2', '美国使用率低', '同上。', false],
    ['异克舒令', 'Isoxsuprine', '表2', '美国已无供应', '停用；按适应证选择有证据的血管扩张或抗血小板方案，评估下肢动脉病变。', false],
    ['氯磺丙脲', 'Chlorpropamide', '表2', '美国已无供应', '糖尿病：二甲双胍（按 eGFR）或 DPP-4 抑制剂；注意本药半衰期长、易低血糖与 SIADH。', false],
    ['非诺洛芬', 'Fenoprofen', '表2', '美国使用率低', '疼痛：对乙酰氨基酚、外用 NSAID 凝胶、物理治疗；避免口服 NSAIDs。', false],
    ['酮洛芬', 'Ketoprofen', '表2', '美国使用率低', '同上；如需外用制剂注意光敏反应。', false],
    ['甲氯芬那酸', 'Meclofenamate', '表2', '美国使用率低', '同上。', false],
    ['甲芬那酸', 'Mefenamic acid', '表2', '美国使用率低', '同上；避免长期使用，注意消化道与肾功能。', false],
    ['托美丁', 'Tolmetin', '表2', '美国已无供应', '同上。', false],
    ['罗格列酮', 'Rosiglitazone', '表3', '美国已无供应', '心衰患者避免噻唑烷二酮类；优先 SGLT2 抑制剂（心衰获益）、二甲双胍或 DPP-4 抑制剂。', false],
    ['硫利达嗪', 'Thioridazine', '表3', '美国使用率低', '评估晕厥病因（心律、体位、药物）；换用低体位性低血压与 QT 风险的抗精神病药或减量，优先非药物。', false],
    ['雷尼替丁', 'Ranitidine', '表3', '已退出美国市场', '换用法莫替丁（按肾功能减量）或按适应证短期使用 PPI；注意抑酸指征与疗程。', false]
  ];

  T8.forEach(function (t) {
    var id = slug(t[1]);
    if (!DRUGS.some(function (d) { return d.id === id; })) {
      DRUGS.push({
        id: id, cn: t[0], en: t[1], groups: ['table8'],
        ac: !!t[5], cns: false, cat: '已移出主表（表8）'
      });
    }
    add({
      id: 't8-' + id, table: '表8', level: 'mid', ids: [id],
      title: '表 8 条目（原属' + t[2] + '）',
      risk: '该药原列于 ' + t[2] + '（“避免”级），2023 版因' + t[3] + '移出主表。Beers 仍将其视为潜在不适当用药（PIM），移出主表不等于判定安全。',
      advice: '国内如仍在使用，建议按原 ' + t[2] + ' 条目的“避免”要求逐项评估；确需使用应记录理由、缩短疗程并监测。本条目评级沿用原标准，未单独标注证据质量与推荐强度。',
      q: '—（沿用原表评级）', s: '—（沿用原表评级）',
      alt: t[4]
    });
  });


  /* ---------------- 可考虑的替代方向（非 Beers 原文，本工具补充） ---------------- */
  var ALT = {
    't2-antihist': '变应性鼻炎/荨麻疹：鼻用糖皮质激素、生理盐水冲洗或二代抗组胺（西替利嗪、氯雷他定，按肾功能调整）；失眠：CBT-I；眩晕：复位/前庭康复；瘙痒：润肤剂+中效外用激素。',
    't2-nitrofurantoin': '按尿培养选敏感口服药：磷霉素氨丁三醇单剂、β-内酰胺类；反复感染者评估残余尿与阴道萎缩（可局部雌激素），避免长期抑菌。',
    't2-aspirin': '不启动抗血小板，改为危险因素管理（降压、他汀、戒烟、运动、控糖）；已用者讨论停用，无需替代。',
    't2-warfarin': '换用 DOAC（阿哌沙班、艾多沙班、达比加群；按肾功能、体重与相互作用选择）；或继续华法林但强化 INR 管理。',
    't2-rivaroxaban': '优先阿哌沙班（大出血与消化道出血风险较低）；按 CrCl、体重与适应证确定剂量。',
    't2-dipyridamole': '按指征选择抗血小板方案（阿司匹林二级预防、氯吡格雷）；短效双嘧达莫不用于降压。',
    't2-alpha1': '降压改用长效 CCB、ACEI/ARB 或小剂量噻嗪类；BPH 可改用选择性 α1 阻滞剂（坦索罗辛、西洛多辛）并做体位性低血压教育。',
    't2-clonidine': '换用一线降压药（CCB/ACEI/ARB/噻嗪类）；已在用者缓慢减量，防反跳性高血压。',
    't2-nifedipine': '换用长效制剂（氨氯地平、硝苯地平控释片）。',
    't2-amiodarone': '房颤优先控制心室率（β 阻滞剂、非二氢吡啶类 CCB，注意心功能）；确需节律控制可评估导管消融或普罗帕酮（无器质性心脏病者）。',
    't2-dronedarone': '停用；永久性房颤以控制心室率为主，心衰按 GDMT 优化。',
    't2-digoxin': '心室率控制用 β 阻滞剂（心衰可谨慎使用）；心衰按 GDMT（ARNI/ACEI+β 阻滞剂+MRA+SGLT2i）；若保留地高辛，剂量 ≤0.125 mg/d 并监测浓度、血钾与肾功能。',
    't2-tca-ac': '抑郁：舍曲林、艾司西酞普兰低剂量起始并监测血钠；焦虑/失眠：CBT；神经病理性疼痛：度洛西汀（按肾功能）或加巴喷丁类（减量、防跌倒）。',
    't2-antipark': '药源性 EPS：减停致病抗精神病药或换用 EPS 风险较低者（小剂量喹硫平、氯氮平）；帕金森病用左旋多巴制剂。',
    't2-antipsychotic': '优先非药物（DICE：描述行为、排查诱因、环境与照护干预）；必须用药时最低有效剂量、限时，并定期尝试减停。',
    't2-barbiturate': '失眠：CBT-I；癫痫：按发作类型换用左乙拉西坦、拉莫三嗪等；长期使用者缓慢减量撤药。',
    't2-benzo': '失眠：CBT-I（睡眠限制、刺激控制）；焦虑：心理治疗、SSRI/SNRI 低剂量起始并监测血钠；已在用者每 2 周减 25% 缓慢减停。',
    't2-zdrug': 'CBT-I 为一线，配合睡眠卫生与限制卧床时间；褪黑素证据有限，不作常规推荐。',
    't2-meprobamate': '停用；焦虑/失眠按 CBT 与 SSRI 方案处理。',
    't2-ergoloid': '停用（无疗效）；认知症状评估可逆病因，必要时按痴呆规范治疗。',
    't2-androgen': '仅确诊性腺功能减退且有症状时使用；否则以阻力训练与蛋白质补充改善肌力，用药前评估前列腺癌与心血管风险。',
    't2-estrogen': '血管舒缩症状：非激素治疗（低剂量 SSRI/SNRI、CBT、生活方式）；阴道症状：局部低剂量雌激素或阴道保湿剂/润滑剂。',
    't2-insulin': '改为基础-餐时方案或基础胰岛素+校正剂量；简化注射次数、加强血糖监测；HbA1c 目标个体化，优先避免低血糖。',
    't2-sulfonylurea': '二甲双胍（按 eGFR）、DPP-4 抑制剂、SGLT2 抑制剂（注意容量与感染）、GLP-1 受体激动剂（注意胃肠耐受）；必须用磺脲时选短效格列吡嗪并减量。',
    't2-thyroid': '左甲状腺素替代，按 TSH 调整剂量。',
    't2-megestrol': '评估并治疗可逆病因（吞咽、抑郁、药物、口腔问题）；营养支持与阻抗训练；不推荐以激素促食欲。',
    't2-gh': '停用，除非确诊生长激素缺乏；关注营养、肌力与康复训练。',
    't2-ppi': '降阶治疗：抗反流措施（抬高床头、减重、避免睡前进食）；H2RA 替代（按肾功能减量）；长期使用者每 2–4 周减半至最低维持或按需。',
    't2-metoclopramide': '止吐：昂丹司琼（注意 QT）；胃轻瘫：少量多餐、控糖、避免高脂，用药不超过 12 周。',
    't2-antispasmodic': '肠道痉挛：肠道选择性解痉药（匹维溴铵、薄荷油制剂）与膳食调整；避免全身抗胆碱药。',
    't2-mineraloil': '便秘：聚乙二醇、乳果糖等渗透性泻药，配合膳食纤维、饮水与排便训练；避免矿物油误吸。',
    't2-desmopressin': '夜尿：睡前限水、抬高下肢、膀胱训练、下午使用利尿剂；男性 BPH 可评估 α1 阻滞剂（注意体位性低血压）；如必须用去氨加压素，监测血钠。',
    't2-nsaid': '对乙酰氨基酚（每日 ≤3 g）、外用 NSAID 凝胶、物理治疗；必须口服时最低剂量最短疗程+PPI，并监测肾功能与血压。',
    't2-meperidine': '改用吗啡、羟考酮等低剂量阿片（按肾功能调整），配合多模式镇痛（对乙酰氨基酚、区域阻滞、非药物）。',
    't2-muscle': '肌肉骨骼疼痛：物理治疗、热敷、对乙酰氨基酚或外用 NSAID；痉挛用巴氯芬（eGFR<60 避免）或替扎尼定（监测低血压与镇静）。',
    't3-hf-cilostazol': '停用；按指征（PAD/卒中二级预防）评估抗血小板方案，心衰按 GDMT 优化。',
    't3-hf-dmq': '停用；痴呆行为症状用非药物（DICE）；假性延髓情绪须权衡后低剂量使用。',
    't3-hf-ccb': 'HFrEF 换用 β 阻滞剂、ARNI/ACEI、MRA、SGLT2i；血压控制可用氨氯地平或按耐受调整。',
    't3-hf-nsaid': '对乙酰氨基酚、外用 NSAID、非药物镇痛；必须用时最低剂量最短疗程，监测体重、水肿与肾功能。',
    't3-hf-cox2': '优先对乙酰氨基酚或外用制剂；避免长期口服 COX-2 抑制剂。',
    't3-hf-tzd': '换用二甲双胍或 DPP-4 抑制剂；合并心衰优先 SGLT2 抑制剂（有获益）。',
    't3-syncope-antipsych': '评估晕厥病因（心律、体位、药物）；换用低体位性低血压风险的药物或减量，优先非药物。',
    't3-syncope-achei': '评估心率与心律（动态心电图）；如为心动过缓相关晕厥，停用或减量胆碱酯酶抑制剂，并评估是否需起搏。',
    't3-syncope-alpha1': '停用或换药；非药物措施：缓慢起身、弹力袜、充足饮水；必要时评估米多君（注意卧位高血压）。',
    't3-syncope-tca': '换用低体位性低血压风险的抗抑郁药（如舍曲林），低剂量起始并监测立卧位血压。',
    't3-delirium-ac': '停用抗胆碱药；膀胱过度活动可换 β3 激动剂（米拉贝隆，监测血压）；优先非药物谵妄预防。',
    't3-delirium-antipsych': '优先非药物谵妄方案（定向、睡眠、活动、感官辅助、家属参与）；仅在伤害风险时短期低剂量使用并尽快减停。',
    't3-delirium-benzo': '停用；酒精/苯二氮䓬戒断需按方案缓慢减量并监测，避免骤停。',
    't3-delirium-steroid': '最低剂量、最短疗程；如病情允许改为吸入或局部制剂；监测谵妄与血糖。',
    't3-delirium-h2ra': '停用；如需抑酸按适应证短期使用 PPI（注意 C. difficile 与骨折风险）。',
    't3-delirium-zdrug': '停用；睡眠问题用非药物干预（日间活动、限制午睡、夜间环境调整）。',
    't3-delirium-opioid': '优化多模式镇痛（对乙酰氨基酚、区域阻滞、非药物）；必须用阿片时取最低有效剂量并监测意识状态。',
    't3-dementia-ac': '停用抗胆碱药；女性尿失禁可考虑 β3 激动剂或局部雌激素；评估总抗胆碱负荷。',
    't3-dementia-antipsych': '非药物行为干预（DICE）；必须用时最低剂量、限时并定期减停，避免多种抗精神病药联用。',
    't3-dementia-benzo': '缓慢减停，配合 CBT 与睡眠卫生。',
    't3-dementia-zdrug': '停用；CBT-I 与照护环境调整。',
    't3-falls-ac': '停用抗胆碱药，同时减少其他中枢活性药；跌倒综合干预（力量与平衡训练、居家改造、视力与鞋具）。',
    't3-falls-antidep': '优先心理治疗（CBT、行为激活）；必须用药时选半衰期短、抗胆碱弱、低剂量者，并同步跌倒干预。',
    't3-falls-antiepileptic': '癫痫须继续治疗时选对平衡影响较小者并监测浓度；非癫痫适应证（如神经痛）优先其他方案。',
    't3-falls-antipsych': '减量或停用，优先非药物；必须用时最低剂量并加强跌倒预防。',
    't3-falls-benzo': '缓慢减停；CBT-I；防跌倒综合措施。',
    't3-falls-zdrug': '停用；睡眠非药物干预。',
    't3-falls-opioid': '多模式镇痛以降低阿片剂量；避免与镇静药叠加，并做防跌倒教育。',
    't3-parkinson-antiemetic': '止吐选昂丹司琼（监测 QT）或多潘立酮（短期、监测 QT）；避免甲氧氯普胺与吩噻嗪类。',
    't3-parkinson-antipsych': '帕金森病精神病：氯氮平（监测血常规）、匹莫范色林或小剂量喹硫平；避免其他抗精神病药。',
    't3-ulcer-aspirin': '评估是否确需抗血小板；必须用时加 PPI 并监测消化道症状；镇痛不用 NSAIDs。',
    't3-ulcer-nsaid': '对乙酰氨基酚、外用 NSAID、非药物；必须口服时最低剂量+PPI，并评估幽门螺杆菌根除。',
    't3-ui-alpha1': '停用；膀胱训练、盆底肌训练、控制液体与咖啡因；绝经后可用局部雌激素。',
    't3-ui-estrogen': '停用全身雌激素；改用局部雌激素、盆底肌训练与膀胱训练。',
    't3-bph-ac': '换用 β3 激动剂（米拉贝隆）等非抗胆碱方案；评估残余尿与前列腺体积，必要时泌尿外科评估。',
    't5-ras-double': '保留一种 RAS 抑制剂，停用另一种或保钾利尿剂；1–2 周内复查血钾与肌酐。',
    't5-opioid-benzo': '停用其中一种；焦虑用 SSRI/心理治疗，疼痛用多模式镇痛；必须联用时最低剂量并考虑处方纳洛酮。',
    't5-opioid-gaba': '避免叠加；逐步减量（先减阿片或先减加巴喷丁类），监测镇静与呼吸。',
    't5-ac-double': '逐一替换为低抗胆碱替代方案，把抗胆碱药数量降至 ≤1 种。',
    't5-cns3': '逐类评估必要性，优先减停苯二氮䓬/Z 类药物与肌松剂，目标 ≤2 类中枢活性药。',
    't5-lithium-ras': '换用不经 RAS 影响的降压药（CCB、β 阻滞剂），或改用其他心境稳定剂；监测血锂。',
    't5-lithium-loop': '改用噻嗪类（同样升高锂浓度，需监测）或非利尿类降压药；必须联用时监测血锂与容量状态。',
    't5-alpha1-loop': '女性避免联用；改用其他降压与排尿方案，并区分压力性/急迫性尿失禁。',
    't5-phenytoin-tmpsmx': '按药敏换用其他抗菌药；必须联用时监测苯妥英浓度。',
    't5-theo-cimetidine': '换用法莫替丁（按肾功能减量）或 PPI；监测茶碱浓度。',
    't5-theo-cipro': '换用其他抗菌药（如头孢类、阿莫西林克拉维酸）；必须联用时茶碱减量并监测浓度。',
    't5-warfarin-amio': '换用其他抗心律失常药或 DOAC（评估适应证）；必须联用时华法林减量并密切监测 INR。',
    't5-warfarin-cipro': '换用其他抗菌药；必须联用时加强 INR 监测。',
    't5-warfarin-macro': '优先阿奇霉素（相互作用较小）；必须用克拉霉素/红霉素时监测 INR。',
    't5-warfarin-tmpsmx': '换用其他抗菌药；必须联用时监测 INR 与血象。',
    't5-warfarin-ssri': '换用相互作用较小的抗抑郁药（如米氮平，仍须评估）；或加强 INR 与出血监测，必要时加胃保护。',
    'r-nitro': '按 CrCl 选择可用的尿路抗菌药（如磷霉素，按药敏）；避免长期抑菌。',
    'r-tmpsmx-15': '换用其他抗菌药；必须用时按肾功能减量并监测血钾与肌酐。',
    'r-amiloride': '停用保钾利尿剂，改用袢利尿剂或噻嗪类（按肾功能与容量）；监测血钾。',
    'r-dabigatran': '换用阿哌沙班（终末期肾病可用）或按肾功能调整的 DOAC；评估出血风险。',
    'r-dofetilide-20': '停用；房颤节律控制评估导管消融或其他抗心律失常药。',
    'r-edoxaban-low': '换用阿哌沙班或按肾功能选择 DOAC；CrCl>95 时依度沙班疗效可能降低。',
    'r-fondaparinux': '换用按肾功能减量的低分子肝素（依诺肝素）或普通肝素；监测出血。',
    'r-riva-15': '换用阿哌沙班（终末期肾病可用）或按肾功能调整剂量；评估出血风险。',
    'r-spirono': '停用；心衰 MRA 获益需权衡，eGFR 明显下降时改用其他 GDMT 药物并监测血钾。',
    'r-triamterene': '停用，改用袢利尿剂或噻嗪类。',
    'r-baclofen': '减量或停用；痉挛改用替扎尼定（监测血压与镇静）或物理治疗、局部肉毒毒素注射。',
    'r-duloxetine': '换用舍曲林等（按肾功能）或非药物疼痛管理。',
    'r-nsaid': '对乙酰氨基酚、外用 NSAID；避免口服 NSAIDs。',
    'r-nsaid-cox2': '同 NSAIDs：避免口服，改用对乙酰氨基酚或外用制剂。',
    'r-probenecid': '停用；降尿酸评估别嘌醇或非布司他（按肾功能与心血管风险）。'
  };
  R.forEach(function (r) { if (ALT[r.id]) r.alt = ALT[r.id]; });

  return {
    meta: {
      title: '2023 AGS Beers Criteria®',
      journal: 'J Am Geriatr Soc. 2023;71(7):2052–2081',
      doi: '10.1111/jgs.18372',
      pdf: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12478568/pdf/nihms-1965107.pdf',
      version: '2023 版（第 7 次整体更新）'
    },
    drugs: DRUGS,
    diseases: DISEASES,
    flags: FLAGS,
    rules: R.filter(function (r) { return r.id !== '_alias'; }),
    cnsClasses: CNS_CLASSES,
    extraGroups: EXTRA_GROUPS
  };
})();
