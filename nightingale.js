// 历史旅人 · 第五篇 — 南丁格尔 · 看不见的敌人 / Nightingale · The Unseen Enemy (1854–1858)
//
// Not a craft, not a calibration. You investigate a ward, judge testimony against what
// you actually saw, spend eight action points you cannot stretch to cover everything,
// wait a week for the consequences, turn experience into rules, and — only after the war —
// turn the records you bothered to keep into a chart that can argue in front of a committee.
// Four states move together; there is no single score; five endings fall out of where they land.

import { S, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav, t } from './core.js';
import {
  NIGHT_MEASURES, NIGHT_OWNERS, NIGHT_TESTIMONY, NIGHT_CARDS, NIGHT_AREAS,
  nightJudge, nightClassify, nightEnding, config,
} from './logic.js';

export const NIGHT_YEAR = 1854;
const clamp = (v) => Math.max(0, Math.min(100, v));

/* ------------------------------------------------------------------ text */

const T = {
  zh: {
    title: '南丁格尔 · 看不见的敌人',
    sub: '斯库塔里军医院，克里米亚。他们从战场活着回来。',
    bar: '南丁格尔 · 1854',
    stHyg: '病房卫生', stSur: '伤员生存', stTru: '团队信任', stRef: '改革延续',
    // 第一幕
    a1Head: '抵达医院',
    a1Lead: '提着灯走进去。先看三样东西。',
    o_soldier: '刚送到的伤兵', o_soldierT: '伤口已经处理过，可他在发热。不是伤口在杀他。',
    o_water: '一桶饮用水', o_waterT: '水是浑的。桶边的勺子，刚才有人拿它洗过伤口。',
    o_register: '一本残缺的死亡名册', o_registerT: '有名字，没有死因；有日子，没有前后。没法比较。',
    a1Q: '他们从战场活着回来，为什么却死在这里？',
    a1Go: '提灯进去',
    // 第二幕
    a2Head: '提灯夜巡',
    a2Lead: '灯只照亮近处。灯油有限，今夜看不完所有地方。',
    oilLbl: '灯油',
    z_beds: '床铺区', z_water: '水桶区', z_kitchen: '厨房', z_laundry: '洗衣处', z_drain: '排水沟', z_register: '名册桌',
    c_beds: '床位过密、床单潮湿 —— 交叉感染与护理困难。',
    c_water: '饮水混浊、取水器具共用 —— 腹泻与发热病例增多。',
    c_kitchen: '食物不足、汤锅不洁 —— 营养不良与恢复缓慢。',
    c_laundry: '脏床单堆积、缺少热水 —— 污物长期滞留。',
    c_drain: '恶臭、污水回流 —— 病房环境持续恶化。',
    c_register: '死因记录含糊、日期缺失 —— 无法比较死亡原因。',
    a2Hint: '点一个区域去看。听见咳嗽和水桶的地方，往往更要紧。',
    a2Go: '天亮了，回到白天',
    recBoard: '记录板',
    // 第三幕
    a3Head: '互相冲突的证词',
    a3Lead: '四个人，四种说法。用你今夜真正看见的去判断。',
    tm_medic: '军医哈里斯', tmq_medic: '这些人伤得太重，死亡无法避免。',
    tm_nurse: '护士玛丽', tmq_nurse: '换过干净床单的那一排，发热似乎少一些。',
    tm_quarter: '军需官贝内特', tmq_quarter: '物资有限，任何新增工序都会拖慢收治。',
    tm_wounded: '伤员托马斯', tmq_wounded: '我们喝的水和洗伤口的水，来自同一只桶。',
    v_support: '有证据支持', v_verify: '值得进一步验证', v_cant: '目前无法判断',
    fb_good: '你看见过这一点。', fb_over: '你并没真看见——这是猜测，不是证据。', fb_hold: '谨慎。缺的那一眼，你承认了。',
    a3Go: '整理问题优先级',
    // 第四幕
    a4Head: '有限的资源',
    a4Lead: '八个行动点。没有一套能同时满足所有的做法。',
    ptLbl: '行动点',
    m_drain: '清理排水沟', me_drain: '改善整体卫生环境', mc_drain: '短期占用大量人手',
    m_water: '分开饮水与清洗用水', me_water: '降低水源混用风险', mc_water: '需要更多容器和运输',
    m_laundry: '建立洗衣轮班', me_laundry: '提高床单清洁度', mc_laundry: '护理人员更疲劳',
    m_beds: '拉开床位并通风', me_beds: '缓解拥挤和污浊空气', mc_beds: '可收治床位暂时减少',
    m_kitchen: '改善厨房配给', me_kitchen: '提升恢复能力', mc_kitchen: '挤占其他物资预算',
    m_record: '完善死亡记录', me_record: '增强后续判断和改革证据', mc_record: '不会立即降低死亡人数',
    m_nightcare: '增加夜间护理', me_nightcare: '更快发现病情恶化', mc_nightcare: '团队疲劳上升',
    costN: (n) => n + ' 点',
    a4Need: '至少执行一项。',
    a4Go: '就这样安排',
    a4Left: (n) => '剩 ' + n + ' 点',
    // 第五幕
    a5Head: '七日之后',
    a5Lead: '时间走了七天。你当时的选择，现在才显出来。',
    r_fever: '发热病例', r_diarr: '腹泻病例', r_wound: '伤口恢复', r_fatigue: '护理团队疲劳', r_intake: '新收治能力', r_recomp: '死亡记录完整度',
    trUp: '上升', trDown: '下降', trFlat: '持平',
    ev_intake: '新一批伤员抵达，床位再次拥挤。',
    ev_laundry: '洗衣用水不足，干净床单供应中断。',
    ev_withdraw: '军需官要求撤回额外物资。',
    ev_contradict: '两份死亡记录的死因互相矛盾。',
    resp_shift: '临时调配资源', resp_overtime: '请求团队加班', resp_hold: '保持当前制度，承担短期损失',
    respS_shift: '补上最缺的那一块，但别处要让出来。',
    respS_overtime: '病房暂时撑住了，团队更累。',
    respS_hold: '这几天难熬，但制度和人心稳下来。',
    a5Go: '把经验变成规矩',
    // 第六幕
    a6Head: '建立可持续的制度',
    a6Lead: '你不能永远亲自上阵。选两项做过的措施写进病房制度，各派一个负责人。',
    o_nurse: '护士团队', o_medic: '军医', o_quarter: '军需部门', o_clean: '清洁与后勤',
    a6Pick: '选一项措施', a6Owner: '交给谁？',
    a6None: '你实施的措施不足两项，写进制度的规矩会打折扣。',
    a6Go: '定下规矩',
    a6Mis: '没有匹配合适负责人，制度执行会衰减。',
    a6Ok: '交对了人。',
    // 第七幕
    a7Head: '战后整理数据',
    a7Lead: '战争结束了。把每一张记录归类。记录不全的，只能进「原因不明」。',
    b_wound: '战伤死亡', b_disease: '可预防疾病', b_unknown: '原因不明',
    card_r1: '胸部枪伤，当夜死亡。记录完整。',
    card_r2: '高热、腹泻，入院九日后死亡。',
    card_r3: '伤口已愈，发热不退，死因待考。',
    card_r4: '截肢后失血，当夜死亡。',
    card_r5: '只有姓名与日期，其余空白。',
    a7Chart: '生成极区图',
    a7Weak: '记录太少，图里大片空白。证据不足。',
    a7Strong: '零散的记录，慢慢变成了可读的证据。',
    a7Go: '带着这张图去',
    roseLegend1: '蓝：可预防疾病', roseLegend2: '红：战伤', roseLegend3: '灰：原因不明',
    // 第八幕
    a8Head: '说服委员会',
    a8Lead: '选两类材料作为陈述重点。',
    mat_story: '一名伤员的个人故事', mat_stats: '病房前后变化的统计证据', mat_cost: '改革所需成本与执行方案',
    mat_storyS: '让数字保持人的尺度。', mat_statsS: '病房前后，证据最硬的一块。', mat_costS: '让改革走出病房。',
    a8Face: '委员会追问：',
    q_war: '死亡下降，只是因为战争接近结束吗？',
    q_rep: '你的记录，足以代表所有医院吗？',
    q_cost: '改革的成本，由谁承担？',
    ans_war1: '其他医院同期没有下降——差别在措施，不在停战。',
    ans_war2: '带上详细的月份曲线，让图自己说话。',
    ans_war3: '我还不能完全确定，但趋势如此。',
    ans_rep1: '这是一家医院的记录，但它完整到可以核对。',
    ans_rep2: '正因不足，所以我建议把记录标准化。',
    ans_rep3: '暂时不能。这正是要改的。',
    ans_cost1: '比起一批批重新征召的士兵，这些措施更便宜。',
    ans_cost2: '按已实施的范围算，成本有明确清单。',
    ans_cost3: '这不是我一个人能承担的。',
    a8Go: '就这样回应',
    // 结局
    e_system: '从病房到制度', eS_system: '卫生、协作、证据和执行相对平衡，改革得以延续。',
    e_lamp: '一盏未燄的灯', eS_lamp: '病房改善明显，但制度依赖个人，你离开后逐渐衰退。',
    e_testimony: '数字留下证词', eS_testimony: '记录充分、改革获批，但一线团队因过度疲劳付出代价。',
    e_cared: '被照顾的人', eS_cared: '团队信任和生存改善突出，但证据不足，改革难以推广。',
    e_unseen: '尚未看清的敌人', eS_unseen: '关键线索缺失，你看见了问题，却无法充分证明。换一种分配，再试一次。',
    core: '有些敌人没有军旗。看见它们，需要一盏灯；证明它们，需要一张图。',
    histT: '史实边界',
    hist: '战地护理、卫生改革与死亡率下降，来自许多医护人员、后勤人员和官方卫生委员会措施的共同作用；极区图是战后用来整理和传播统计证据的。本篇部分配角为叙事需要而合成。',
    artT: '病房的极区图', artS: '你的战后图表 · 斯库塔里 1858',
    retry: '重新开始本篇', home: '回首页', keep: '收进手记', kept: '已收藏', share: '存为图片', saved: '已收进手记',
    settle: '结算', thumbTag: '1854',
  },
  en: {
    title: 'Nightingale · The Unseen Enemy',
    sub: 'The Barrack Hospital at Scutari, Crimea. They came back alive from the field.',
    bar: 'NIGHTINGALE · 1854',
    stHyg: 'Ward hygiene', stSur: 'Survival', stTru: 'Team trust', stRef: 'Reform',
    a1Head: 'Arrival', a1Lead: 'Carry the lamp in. Look at three things first.',
    o_soldier: 'A newly arrived soldier', o_soldierT: 'His wound is dressed, yet he is feverish. It is not the wound killing him.',
    o_water: 'A pail of drinking water', o_waterT: 'The water is cloudy. The ladle beside it was just used to wash a wound.',
    o_register: 'A broken death register', o_registerT: 'Names, no causes; dates, no order. Nothing can be compared.',
    a1Q: 'They came back alive from the field. Why do they die here?',
    a1Go: 'Trim the wick',
    a2Head: 'The night rounds', a2Lead: 'The lamp lights only what is near. Oil is limited — you cannot see every place tonight.',
    oilLbl: 'Oil',
    z_beds: 'Beds', z_water: 'Water', z_kitchen: 'Kitchen', z_laundry: 'Laundry', z_drain: 'Drain', z_register: 'Register',
    c_beds: 'Beds packed, sheets damp — cross-infection and hard nursing.',
    c_water: 'Cloudy water, a shared ladle — more fever and diarrhoea.',
    c_kitchen: 'Too little food, an unclean pot — poor nutrition, slow recovery.',
    c_laundry: 'Dirty sheets piling up, no hot water — filth lingers.',
    c_drain: 'Stench, sewage backing up — the ward keeps worsening.',
    c_register: 'Vague causes, missing dates — deaths cannot be compared.',
    a2Hint: 'Tap a zone to look. Where you hear coughing and pails is often the more urgent.',
    a2Go: 'Dawn — back to day', recBoard: 'Record board',
    a3Head: 'Conflicting testimony', a3Lead: 'Four people, four claims. Judge them against what you actually saw.',
    tm_medic: 'Surgeon Harris', tmq_medic: 'These men are too badly wounded; death is unavoidable.',
    tm_nurse: 'Nurse Mary', tmq_nurse: 'The row with fresh sheets seems to have less fever.',
    tm_quarter: 'Quartermaster Bennett', tmq_quarter: 'Supplies are limited; any new step slows intake.',
    tm_wounded: 'Thomas, wounded', tmq_wounded: 'The water we drink and the water for our wounds come from one pail.',
    v_support: 'Supported by evidence', v_verify: 'Worth verifying', v_cant: 'Cannot tell yet',
    fb_good: 'You saw this.', fb_over: 'You did not actually see it — that is a guess, not evidence.', fb_hold: 'Cautious. You admit the eye you were missing.',
    a3Go: 'Set the problem priorities',
    a4Head: 'Scarce resources', a4Lead: 'Eight action points. No single plan satisfies everything at once.',
    ptLbl: 'Points',
    m_drain: 'Clear the drains', me_drain: 'Improves overall hygiene', mc_drain: 'Ties up many hands short-term',
    m_water: 'Separate drinking and washing water', me_water: 'Lowers water cross-use', mc_water: 'Needs more vessels and carrying',
    m_laundry: 'A laundry rota', me_laundry: 'Cleaner sheets', mc_laundry: 'Nurses more tired',
    m_beds: 'Spread beds and ventilate', me_beds: 'Eases crowding and foul air', mc_beds: 'Fewer beds for intake, for now',
    m_kitchen: 'Improve kitchen rations', me_kitchen: 'Better recovery', mc_kitchen: 'Squeezes other supply',
    m_record: 'Complete the death records', me_record: 'Stronger later judgment and reform evidence', mc_record: 'No immediate drop in deaths',
    m_nightcare: 'More night nursing', me_nightcare: 'Catch decline sooner', mc_nightcare: 'Team fatigue rises',
    costN: (n) => n + ' pt', a4Need: 'Carry out at least one.', a4Go: 'Commit this plan', a4Left: (n) => n + ' left',
    a5Head: 'Seven days later', a5Lead: 'A week passes. What you chose then shows only now.',
    r_fever: 'Fever cases', r_diarr: 'Diarrhoea cases', r_wound: 'Wound recovery', r_fatigue: 'Team fatigue', r_intake: 'Intake capacity', r_recomp: 'Record completeness',
    trUp: 'up', trDown: 'down', trFlat: 'flat',
    ev_intake: 'A fresh batch of wounded arrives; beds crowd again.',
    ev_laundry: 'Laundry water runs short; clean sheets break off.',
    ev_withdraw: 'The quartermaster demands the extra supplies back.',
    ev_contradict: 'Two death records give contradictory causes.',
    resp_shift: 'Shift resources for now', resp_overtime: 'Ask the team for overtime', resp_hold: 'Hold the system, take the short-term loss',
    respS_shift: 'Patch the weakest spot — but something else gives.', respS_overtime: 'The ward holds; the team is more tired.', respS_hold: 'Hard days, but the system and morale steady.',
    a5Go: 'Turn experience into rules',
    a6Head: 'A system that lasts', a6Lead: 'You cannot work every shift forever. Write two measures into ward rules, each with an owner.',
    o_nurse: 'Nurses', o_medic: 'Surgeon', o_quarter: 'Quartermaster', o_clean: 'Cleaning & logistics',
    a6Pick: 'Pick a measure', a6Owner: 'Give it to whom?', a6None: 'Fewer than two measures were implemented — rules written in will be weaker.', a6Go: 'Set the rules',
    a6Mis: 'No matching owner — the rule decays.', a6Ok: 'The right hands.',
    a7Head: 'Postwar data', a7Lead: 'The war is over. Sort each record. Incomplete ones can only go to “unknown”.',
    b_wound: 'Battle wounds', b_disease: 'Preventable disease', b_unknown: 'Unknown / incomplete',
    card_r1: 'Chest gunshot, died that night. Complete record.',
    card_r2: 'High fever, diarrhoea, died nine days after admission.',
    card_r3: 'Wound healed, fever persisted, cause pending.',
    card_r4: 'Bled out after amputation, died that night.',
    card_r5: 'Only a name and a date, the rest blank.',
    a7Chart: 'Build the polar-area chart', a7Weak: 'Too few records; the chart is mostly blank. Evidence is thin.',
    a7Strong: 'Scattered records slowly become readable evidence.', a7Go: 'Take this chart with you',
    roseLegend1: 'Blue: preventable disease', roseLegend2: 'Red: battle wounds', roseLegend3: 'Grey: unknown',
    a8Head: 'Persuade the committee', a8Lead: 'Choose two kinds of material to lead with.',
    mat_story: 'One wounded man’s story', mat_stats: 'Before/after statistical evidence', mat_cost: 'Reform cost and a plan',
    mat_storyS: 'Keep the numbers human.', mat_statsS: 'The hardest evidence you have.', mat_costS: 'Carry reform out of the ward.',
    a8Face: 'The committee asks:',
    q_war: 'Did deaths fall only because the war was ending?',
    q_rep: 'Are your records enough to represent every hospital?',
    q_cost: 'Who bears the cost of reform?',
    ans_war1: 'Other hospitals did not fall in the same months — the difference is the measures, not the ceasefire.',
    ans_war2: 'Bring the detailed monthly curve and let the chart speak.',
    ans_war3: 'I cannot be fully sure, but the trend is clear.',
    ans_rep1: 'This is one hospital’s record, but complete enough to check.',
    ans_rep2: 'Precisely because it is not, I propose we standardise records.',
    ans_rep3: 'Not yet. That is exactly what must change.',
    ans_cost1: 'Cheaper than conscripting batch after batch of soldiers again.',
    ans_cost2: 'Costed against what was already implemented, with a clear list.',
    ans_cost3: 'This is not for me alone to bear.',
    a8Go: 'Answer that',
    e_system: 'From ward to system', eS_system: 'Hygiene, cooperation, evidence and execution roughly balanced — the reform lasts.',
    e_lamp: 'A lamp still lit', eS_lamp: 'The ward clearly improved, but the system leans on one person and fades once you leave.',
    e_testimony: 'The numbers testify', eS_testimony: 'Records full, reform approved — but the frontline team paid in exhaustion.',
    e_cared: 'The ones cared for', eS_cared: 'Trust and survival improved markedly, but the evidence is thin and reform spreads poorly.',
    e_unseen: 'An enemy not yet seen', eS_unseen: 'Key clues missing: you saw the problem but could not prove it. Try another allocation.',
    core: 'Some enemies carry no flag. To see them you need a lamp; to prove them you need a chart.',
    histT: 'Where the record ends',
    hist: 'Battlefield nursing, sanitary reform and the fall in mortality came from many nurses, orderlies and the official Sanitary Commission together; the polar-area chart was used after the war to organise and spread the statistics. Some supporting characters here are composites for the story.',
    artT: 'The ward’s rose', artS: 'Your postwar chart · Scutari 1858',
    retry: 'Restart this episode', home: 'Home', keep: 'Keep it', kept: 'Kept', share: 'Save image', saved: 'Kept in notebook',
    settle: 'Settlement', thumbTag: '1854',
  },
};

export const nightText = (k, ...a) => {
  const tab = T[S.lang] || T.zh;
  const v = tab[k] != null ? tab[k] : T.zh[k];
  return typeof v === 'function' ? v(...a) : (v == null ? k : v);
};
const z = nightText;

/* ----------------------------------------------------------------- audio */
function tick() { A.tone(1200, 0.03, 'sine', 0.02); }

/* ----------------------------------------------------------------- state */

function freshState() {
  return {
    screen: 'arrive',
    arrived: [], oil: config.ward.oil, clues: [], verdicts: {},
    points: config.ward.points, measures: [], before: null,
    weak: null, event: null, eventResp: null, rules: [], bins: {},
    materials: [], respond: null, selMeasure: null, selCard: null,
    states: { hygiene: 30, survival: 30, trust: 34, reform: 22, records: 20, capacity: 0 },
    ending: null,
  };
}

/* ---------------------------------------------------------------- episode */

export function startNightingale() {
  APP.screen = 'nightingale';
  const st = freshState();

  const set = (d) => {
    for (const k in d) {
      if (k === 'capacity') st.states.capacity += d[k];
      else st.states[k] = clamp(st.states[k] + d[k]);
    }
  };
  const snap = () => Object.assign({}, st.states);

  arrive();

  /* small four-state strip for results / ending */
  function statesHTML(prev) {
    const rows = [['hygiene', 'stHyg'], ['survival', 'stSur'], ['trust', 'stTru'], ['reform', 'stRef']];
    return '<div class="ngstates">' + rows.map(([k, lbl]) => {
      const v = st.states[k];
      const delta = prev ? v - prev[k] : 0;
      const arrow = delta > 1 ? '↗' : delta < -1 ? '↘' : '·';
      const cls = delta > 1 ? 'up' : delta < -1 ? 'down' : '';
      return '<div class="ngst ' + cls + '"><span class="l">' + z(lbl) + '</span>' +
        '<div class="m"><i style="width:' + v.toFixed(0) + '%"></i></div>' +
        '<span class="a">' + arrow + '</span></div>';
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------ 1 arrive */
  function arrive() {
    st.screen = 'arrive';
    const objs = ['soldier', 'water', 'register'];
    const el = mount((root) => {
      root.className = 'screen ng ward';
      root.innerHTML =
        '<div class="ng-head"><div class="kicker">SCUTARI · 1854</div>' +
        '<h2 class="ng-t">' + z('title') + '</h2><p class="ng-p">' + z('sub') + '</p></div>' +
        '<div class="arrivewrap"><canvas id="wardbg" width="330" height="300"></canvas>' +
          objs.map((o, i) => '<button class="obj3" data-o="' + o + '" style="--i:' + i + '">' +
            '<span class="dot"></span><b>' + z('o_' + o) + '</b></button>').join('') +
        '</div>' +
        '<div class="ng-note" id="note">' + z('a1Lead') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a1Go') + '</button></div>';
      bar(root, z('bar'), { dark: true });
      drawWardScene($('#wardbg', root));
    });
    el.querySelectorAll('.obj3').forEach((b) => {
      b.addEventListener('click', () => {
        const o = b.dataset.o;
        if (!st.arrived.includes(o)) { st.arrived.push(o); A.ink(); }
        b.classList.add('on');
        $('#note', el).textContent = z('o_' + o + 'T');
        if (st.arrived.length >= 3) {
          setTimeout(() => {
            if (!el.isConnected) return;
            A.bell();
            $('#note', el).innerHTML = '<b>' + z('a1Q') + '</b>';
            $('#go', el).disabled = false;
          }, 500);
        }
      });
    });
    $('#go', el).addEventListener('click', () => { A.click(); rounds(); });
    APP.driver = { nArrive: (a) => { if (a && a.object && !st.arrived.includes(a.object)) st.arrived.push(a.object); if (st.arrived.length >= 3) rounds(); }, home: () => nav.home() };
  }

  /* ------------------------------------------------------------ 2 rounds */
  function rounds() {
    st.screen = 'rounds';
    const el = mount((root) => {
      root.className = 'screen ng ward';
      root.innerHTML =
        '<div class="ng-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="ng-t">' + z('a2Head') + '</h2><p class="ng-p">' + z('a2Lead') + '</p></div>' +
        '<div class="oilrow"><span>' + z('oilLbl') + '</span><div class="oil" id="oil"></div></div>' +
        '<div class="floorplan" id="plan">' +
          NIGHT_AREAS.map((a) => '<button class="zone" data-z="' + a + '">' +
            '<span class="zi z-' + a + '"></span><b>' + z('z_' + a) + '</b></button>').join('') +
        '</div>' +
        '<div class="recwrap"><div class="reclabel">' + z('recBoard') + '</div><div class="recstrip" id="rec"></div></div>' +
        '<div class="ng-cue" id="cue">' + z('a2Hint') + '</div>' +
        '<div class="footpad"><button class="btn" id="go" disabled>' + z('a2Go') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    const oilEl = $('#oil', el), recEl = $('#rec', el), cueEl = $('#cue', el), goEl = $('#go', el);

    function renderOil() {
      let h = '';
      for (let i = 0; i < config.ward.oil; i++) h += '<i class="' + (i < st.oil ? 'f' : '') + '"></i>';
      oilEl.innerHTML = h;
    }
    function addClue(a) {
      const card = document.createElement('div');
      card.className = 'reccard fadein';
      card.innerHTML = '<b>' + z('z_' + a) + '</b><i>' + z('c_' + a) + '</i>';
      recEl.appendChild(card);
      recEl.scrollLeft = recEl.scrollWidth;
    }
    renderOil();
    goEl.disabled = st.clues.length < 1;

    el.querySelectorAll('.zone').forEach((b) => {
      if (st.clues.includes(b.dataset.z)) b.classList.add('seen');
      b.addEventListener('click', () => {
        const a = b.dataset.z;
        if (st.clues.includes(a) || st.oil <= 0) return;
        st.oil -= 1; st.clues.push(a);
        if (a === 'register') set({ records: 15 });
        b.classList.add('seen'); A.ink();
        addClue(a);
        renderOil();
        goEl.disabled = false;
        cueEl.textContent = z('c_' + a);
        if (st.oil <= 0) { cueEl.textContent = ''; setTimeout(() => { if (el.isConnected) testimony(); }, 650); }
      });
    });
    goEl.addEventListener('click', () => { if (st.clues.length >= 1) { A.paper(); testimony(); } });
    APP.driver = {
      nInspect: (a) => { const ar = a && a.area; if (ar && !st.clues.includes(ar) && st.oil > 0) { st.oil--; st.clues.push(ar); if (ar === 'register') set({ records: 15 }); if (st.oil <= 0) testimony(); } },
      nProceed: () => testimony(), home: () => nav.home(),
    };
  }

  /* --------------------------------------------------------- 3 testimony */
  function testimony() {
    st.screen = 'testimony';
    const ids = Object.keys(NIGHT_TESTIMONY);
    const el = mount((root) => {
      root.className = 'screen ng paperlight';
      root.innerHTML =
        '<div class="ng-head light"><div class="kicker dark">' + z('bar') + '</div>' +
        '<h2 class="ng-t dark">' + z('a3Head') + '</h2><p class="ng-p dark">' + z('a3Lead') + '</p></div>' +
        '<div class="cluechips" id="chips"></div>' +
        '<div class="scroll grow"><div class="testlist">' +
          ids.map((id) => '<div class="testcard" data-id="' + id + '">' +
            '<div class="who"><b>' + z('tm_' + id) + '</b></div>' +
            '<div class="says">「' + z('tmq_' + id) + '」</div>' +
            '<div class="verdicts">' +
              ['support', 'verify', 'cant'].map((v) => '<button class="vb" data-v="' + v + '">' + z('v_' + v) + '</button>').join('') +
            '</div><div class="fb" data-fb></div></div>').join('') +
        '</div></div>' +
        '<div class="footpad"><button class="btn" id="go" disabled>' + z('a3Go') + '</button></div>';
      bar(root, z('bar'));
    });
    const chips = $('#chips', el);
    chips.innerHTML = st.clues.map((a) => '<span class="chip">' + z('z_' + a) + '</span>').join('')
      || '<span class="chip empty">' + (S.lang === 'en' ? 'no clues collected' : '没有收集到线索') + '</span>';
    const goEl = $('#go', el);

    el.querySelectorAll('.testcard').forEach((card) => {
      const id = card.dataset.id;
      card.querySelectorAll('.vb').forEach((b) => {
        b.addEventListener('click', () => {
          if (id in st.verdicts) return;
          const v = b.dataset.v;
          st.verdicts[id] = v;
          const d = nightJudge(NIGHT_TESTIMONY[id], v, st.clues);
          set(d);
          card.querySelectorAll('.vb').forEach((o) => { o.disabled = true; o.classList.toggle('sel', o === b); });
          const tt = NIGHT_TESTIMONY[id];
          const honest = tt.clue ? (st.clues.includes(tt.clue) ? 'support' : 'cant') : 'verify';
          const fb = v === honest ? z('fb_good') : (v === 'support' ? z('fb_over') : z('fb_hold'));
          const fbe = card.querySelector('[data-fb]'); fbe.textContent = fb; fbe.classList.add('on');
          A.ink();
          if (Object.keys(st.verdicts).length >= 4) { goEl.disabled = false; A.bell(); }
        });
      });
    });
    goEl.addEventListener('click', () => { A.paper(); allocate(); });
    APP.driver = {
      nTestimony: (a) => { if (a && a.id && !(a.id in st.verdicts)) { st.verdicts[a.id] = a.verdict; set(nightJudge(NIGHT_TESTIMONY[a.id], a.verdict, st.clues)); if (Object.keys(st.verdicts).length >= 4) allocate(); } },
      home: () => nav.home(),
    };
  }

  /* ---------------------------------------------------------- 4 allocate */
  function allocate() {
    st.screen = 'allocate';
    // Snapshot the ward as it stands BEFORE any resources are spent, so the
    // “seven days later” screen can show the real before/after of this allocation.
    st.before = snap();
    const keys = Object.keys(NIGHT_MEASURES);
    const el = mount((root) => {
      root.className = 'screen ng ward';
      root.innerHTML =
        '<div class="ng-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="ng-t">' + z('a4Head') + '</h2><p class="ng-p">' + z('a4Lead') + '</p></div>' +
        '<div class="ptrow"><span>' + z('ptLbl') + '</span><div class="pts" id="pts"></div><span class="ptleft" id="ptleft"></span></div>' +
        '<div class="scroll grow"><div class="measlist" id="meas">' +
          keys.map((m) => {
            const mm = NIGHT_MEASURES[m];
            return '<button class="meas" data-m="' + m + '"><div class="mtop"><b>' + z('m_' + m) + '</b>' +
              '<span class="mcost">' + z('costN', mm.cost) + '</span></div>' +
              '<div class="meff">+ ' + z('me_' + m) + '</div><div class="mcon">− ' + z('mc_' + m) + '</div></button>';
          }).join('') +
        '</div></div>' +
        '<div class="ng-cue" id="cue">' + z('a4Need') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a4Go') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    const ptsEl = $('#pts', el), leftEl = $('#ptleft', el), goEl = $('#go', el);

    function render() {
      let h = '';
      for (let i = 0; i < config.ward.points; i++) h += '<i class="' + (i < st.points ? 'f' : '') + '"></i>';
      ptsEl.innerHTML = h;
      leftEl.textContent = z('a4Left', st.points);
      el.querySelectorAll('.meas').forEach((b) => {
        const m = b.dataset.m, on = st.measures.includes(m);
        b.classList.toggle('on', on);
        b.classList.toggle('out', !on && st.points < NIGHT_MEASURES[m].cost);
      });
      goEl.disabled = st.measures.length < 1;
    }
    el.querySelectorAll('.meas').forEach((b) => {
      b.addEventListener('click', () => {
        const m = b.dataset.m, mm = NIGHT_MEASURES[m];
        const i = st.measures.indexOf(m);
        if (i >= 0) { st.measures.splice(i, 1); st.points += mm.cost; for (const k in mm.eff) set({ [k]: -mm.eff[k] }); A.click(); }
        else if (st.points >= mm.cost) { st.measures.push(m); st.points -= mm.cost; set(mm.eff); A.ink(); }
        else { toast(S.lang === 'en' ? 'Not enough points.' : '行动点不够。'); return; }
        render();
      });
    });
    render();
    goEl.addEventListener('click', () => { if (st.measures.length >= 1) { A.gong(); commit(); } });
    APP.driver = {
      nAllocate: (a) => { const m = a && a.measure, mm = NIGHT_MEASURES[m]; if (!mm) return; const i = st.measures.indexOf(m); if (i >= 0) { st.measures.splice(i, 1); st.points += mm.cost; for (const k in mm.eff) set({ [k]: -mm.eff[k] }); } else if (st.points >= mm.cost) { st.measures.push(m); st.points -= mm.cost; set(mm.eff); } render(); },
      nCommit: () => { if (st.measures.length >= 1) commit(); }, home: () => nav.home(),
    };
  }

  function commit() {
    const s = st.states;
    const dims = [['survival', s.survival], ['hygiene', s.hygiene], ['trust', s.trust], ['records', s.records]];
    dims.sort((a, b) => a[1] - b[1]);
    st.weak = dims[0][0];
    st.event = { survival: 'intake', hygiene: 'laundry', trust: 'withdraw', records: 'contradict' }[st.weak];
    results();
  }

  /* ----------------------------------------------------------- 5 results */
  function results() {
    st.screen = 'results';
    const b = st.before || snap(), s = st.states;
    const trend = (now, was, invert) => {
      let d = now - was; if (invert) d = -d;
      return d > 2 ? 'up' : d < -2 ? 'down' : 'flat';
    };
    // fever/diarrhoea read inversely off hygiene; wound off survival; etc.
    const rows = [
      ['r_fever', trend(s.hygiene, b.hygiene, true)],
      ['r_diarr', trend(s.hygiene, b.hygiene, true)],
      ['r_wound', trend(s.survival, b.survival, false)],
      ['r_fatigue', trend(s.trust, b.trust, true)],
      ['r_intake', s.capacity < 0 ? 'down' : 'flat'],
      ['r_recomp', trend(s.records, b.records, false)],
    ];
    const el = mount((root) => {
      root.className = 'screen ng ward';
      root.innerHTML =
        '<div class="ng-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="ng-t">' + z('a5Head') + '</h2><p class="ng-p">' + z('a5Lead') + '</p></div>' +
        '<div class="outcomes">' + rows.map(([k, tr]) =>
          '<div class="oc ' + tr + '"><span class="ocl">' + z(k) + '</span>' +
          '<span class="oct">' + (tr === 'up' ? '↗ ' + z('trUp') : tr === 'down' ? '↘ ' + z('trDown') : '· ' + z('trFlat')) + '</span></div>').join('') +
        '</div>' +
        '<div class="eventbox"><div class="evhead">' + (S.lang === 'en' ? 'An incident' : '突发事件') + '</div>' +
          '<p>' + z('ev_' + st.event) + '</p>' +
          '<div class="respopts" id="resp">' +
            ['shift', 'overtime', 'hold'].map((r) => '<button class="resp" data-r="' + r + '"><b>' + z('resp_' + r) + '</b><i>' + z('respS_' + r) + '</i></button>').join('') +
          '</div></div>';
      bar(root, z('bar'), { dark: true });
    });
    el.querySelectorAll('.resp').forEach((btn) => {
      btn.addEventListener('click', () => { A.click(); applyEvent(btn.dataset.r); });
    });
    APP.driver = { nEvent: (a) => applyEvent(a && a.response || 'hold'), home: () => nav.home() };
  }

  function applyEvent(r) {
    const s = st.states; st.eventResp = r;
    if (r === 'shift') {
      set({ [st.weak]: 6 });
      const hi = [['survival', s.survival], ['hygiene', s.hygiene], ['trust', s.trust]].sort((a, b) => b[1] - a[1]);
      set({ [hi[0][0]]: -4 });
    } else if (r === 'overtime') {
      set({ hygiene: 5, survival: 5, trust: -8 });
    } else {
      set({ [st.weak]: -2, trust: 5, reform: 2 });
    }
    institution();
  }

  /* ------------------------------------------------------- 6 institution */
  function institution() {
    st.screen = 'institution';
    const owners = ['nurse', 'medic', 'quarter', 'clean'];
    // Always offer every measure (implemented ones first) so two distinct rules can
    // always be written — picking a measure you never implemented simply earns nothing.
    const impl = st.measures.slice();
    const pool = impl.concat(Object.keys(NIGHT_MEASURES).filter((m) => !impl.includes(m)));
    const el = mount((root) => {
      root.className = 'screen ng paperlight';
      root.innerHTML =
        '<div class="ng-head light"><div class="kicker dark">' + z('bar') + '</div>' +
        '<h2 class="ng-t dark">' + z('a6Head') + '</h2><p class="ng-p dark">' + z('a6Lead') + '</p></div>' +
        (impl.length >= 2 ? '' : '<div class="ng-cue dark">' + z('a6None') + '</div>') +
        '<div class="scroll grow"><div class="rulepick">' +
          '<div class="rpl">' + z('a6Pick') + '</div>' +
          '<div class="mchips" id="mchips">' + pool.map((m) => '<button class="mchip' + (impl.includes(m) ? '' : ' weak') + '" data-m="' + m + '">' + z('m_' + m) + '</button>').join('') + '</div>' +
          '<div class="rpl">' + z('a6Owner') + '</div>' +
          '<div class="ochips" id="ochips">' + owners.map((o) => '<button class="ochip" data-o="' + o + '">' + z('o_' + o) + '</button>').join('') + '</div>' +
          '<div class="rulelist" id="rules"></div>' +
        '</div></div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a6Go') + '</button></div>';
      bar(root, z('bar'));
    });
    let selM = null, selO = null;
    const rulesEl = $('#rules', el), goEl = $('#go', el);
    const mchips = el.querySelectorAll('.mchip'), ochips = el.querySelectorAll('.ochip');
    function tryAdd() {
      if (!selM || !selO) return;
      if (st.rules.length >= 2 || st.rules.some((r) => r.measure === selM)) { return; }
      st.rules.push({ measure: selM, owner: selO });
      const implemented = st.measures.includes(selM);
      const correct = NIGHT_OWNERS[selM] === selO;
      if (implemented && correct) set({ reform: 3, trust: 2 });
      else if (implemented) set({ reform: 1 });
      const ok = implemented && correct;
      const row = document.createElement('div');
      row.className = 'rulerow fadein';
      row.innerHTML = '<b>' + z('m_' + selM) + '</b> → <span>' + z('o_' + selO) + '</span>' +
        '<i class="' + (ok ? 'ok' : 'mis') + '">' + (ok ? z('a6Ok') : z('a6Mis')) + '</i>';
      rulesEl.appendChild(row);
      A.ink();
      el.querySelectorAll('.mchip').forEach((c) => { if (c.dataset.m === selM) { c.disabled = true; c.classList.remove('sel'); } });
      selM = null; selO = null;
      mchips.forEach((c) => c.classList.remove('sel'));
      ochips.forEach((c) => c.classList.remove('sel'));
      if (st.rules.length >= 2) { goEl.disabled = false; A.bell(); mchips.forEach((c) => c.disabled = true); }
    }
    mchips.forEach((c) => c.addEventListener('click', () => { if (c.disabled) return; selM = c.dataset.m; mchips.forEach((o) => o.classList.toggle('sel', o === c)); tick(); tryAdd(); }));
    ochips.forEach((c) => c.addEventListener('click', () => { selO = c.dataset.o; ochips.forEach((o) => o.classList.toggle('sel', o === c)); tick(); tryAdd(); }));
    goEl.addEventListener('click', () => { A.paper(); dataSort(); });
    APP.driver = {
      nRule: (a) => { if (st.rules.length < 2 && a && a.measure && !st.rules.some((r) => r.measure === a.measure)) { st.rules.push({ measure: a.measure, owner: a.owner }); const impl2 = st.measures.includes(a.measure); const corr = NIGHT_OWNERS[a.measure] === a.owner; if (impl2 && corr) set({ reform: 3, trust: 2 }); else if (impl2) set({ reform: 1 }); if (st.rules.length >= 2) dataSort(); } },
      home: () => nav.home(),
    };
  }

  /* ----------------------------------------------------------- 7 data */
  function dataSort() {
    st.screen = 'data';
    const bins = ['wound', 'disease', 'unknown'];
    const el = mount((root) => {
      root.className = 'screen ng paperlight';
      root.innerHTML =
        '<div class="ng-head light"><div class="kicker dark">' + (S.lang === 'en' ? 'AFTER THE WAR · 1858' : '战后 · 1858') + '</div>' +
        '<h2 class="ng-t dark">' + z('a7Head') + '</h2><p class="ng-p dark">' + z('a7Lead') + '</p></div>' +
        '<div class="cardsrow" id="cards">' +
          NIGHT_CARDS.map((c) => '<button class="drec" data-c="' + c.id + '"><i>' + z('card_' + c.id) + '</i></button>').join('') +
        '</div>' +
        '<div class="bins" id="bins">' +
          bins.map((bk) => '<button class="bin b-' + bk + '" data-b="' + bk + '"><b>' + z('b_' + bk) + '</b><span class="bn" data-bn="' + bk + '">0</span></button>').join('') +
        '</div>' +
        '<div class="ng-cue dark" id="cue">' + (S.lang === 'en' ? 'Tap a record, then a bin.' : '先点一张记录，再点一个分类。') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a7Chart') + '</button></div>';
      bar(root, z('bar'));
    });
    const cueEl = $('#cue', el), goEl = $('#go', el);
    let sel = null;
    const counts = { wound: 0, disease: 0, unknown: 0 };
    const cards = el.querySelectorAll('.drec'), binsEls = el.querySelectorAll('.bin');
    cards.forEach((c) => c.addEventListener('click', () => { if (c.classList.contains('done')) return; sel = c.dataset.c; cards.forEach((o) => o.classList.toggle('sel', o === c)); tick(); }));
    binsEls.forEach((bEl) => bEl.addEventListener('click', () => {
      if (!sel) { toast(S.lang === 'en' ? 'Pick a record first.' : '先选一张记录。'); return; }
      const bk = bEl.dataset.b, card = NIGHT_CARDS.find((cc) => cc.id === sel);
      st.bins[sel] = bk;
      set(nightClassify(card, bk, st.states.records));
      counts[bk]++;
      $('[data-bn="' + bk + '"]', el).textContent = counts[bk];
      const cEl = el.querySelector('.drec[data-c="' + sel + '"]');
      cEl.classList.add('done'); cEl.classList.remove('sel');
      A.ink();
      sel = null;
      if (Object.keys(st.bins).length >= NIGHT_CARDS.length) { goEl.disabled = false; A.bell(); cueEl.textContent = ''; }
    }));
    goEl.addEventListener('click', () => { A.gong(); roseReveal(); });
    APP.driver = {
      nClassify: (a) => { if (a && a.card && !(a.card in st.bins)) { const card = NIGHT_CARDS.find((cc) => cc.id === a.card); st.bins[a.card] = a.bin; if (card) set(nightClassify(card, a.bin, st.states.records)); if (Object.keys(st.bins).length >= NIGHT_CARDS.length) roseReveal(); } },
      home: () => nav.home(),
    };
  }

  function roseReveal() {
    st.screen = 'rose';
    const strong = st.states.records >= 45;
    const el = mount((root) => {
      root.className = 'screen ng paperlight';
      root.innerHTML =
        '<div class="ng-head light"><div class="kicker dark">' + (S.lang === 'en' ? 'THE EVIDENCE' : '证据') + '</div>' +
        '<h2 class="ng-t dark">' + z('artT') + '</h2></div>' +
        '<div class="rosewrap"><canvas id="rose" width="360" height="360"></canvas></div>' +
        '<div class="roselegend"><span class="lg b">' + z('roseLegend1') + '</span>' +
          '<span class="lg r">' + z('roseLegend2') + '</span><span class="lg g">' + z('roseLegend3') + '</span></div>' +
        '<div class="ng-cue dark">' + (strong ? z('a7Strong') : z('a7Weak')) + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go">' + z('a7Go') + '</button></div>';
      bar(root, z('bar'));
      animateRose($('#rose', root));
    });
    $('#go', el).addEventListener('click', () => { A.paper(); committee(); });
    APP.driver = { nChart: () => committee(), home: () => nav.home() };
  }

  /* ------------------------------------------------------- 8 committee */
  function committee() {
    st.screen = 'committee';
    const challenge = st.states.records < 45 ? 'rep' : (st.measures.length >= 4 ? 'cost' : 'war');
    const ansKey = { war: 'war', rep: 'rep', cost: 'cost' }[challenge];
    const mats = ['story', 'stats', 'cost'];
    const el = mount((root) => {
      root.className = 'screen ng paperlight';
      root.innerHTML =
        '<div class="ng-head light"><div class="kicker dark">' + z('bar') + '</div>' +
        '<h2 class="ng-t dark">' + z('a8Head') + '</h2><p class="ng-p dark">' + z('a8Lead') + '</p></div>' +
        '<div class="matlist2" id="mats">' +
          mats.map((m) => '<button class="mat2" data-m="' + m + '"><b>' + z('mat_' + m) + '</b><i>' + z('mat_' + m + 'S') + '</i></button>').join('') +
        '</div>' +
        '<div class="facebox" id="face" hidden><div class="evhead">' + z('a8Face') + '</div><p>「' + z('q_' + challenge) + '」</p>' +
          '<div class="ansopts">' +
            [1, 2, 3].map((n) => '<button class="ans" data-a="' + (n - 1) + '">' + z('ans_' + ansKey + n) + '</button>').join('') +
          '</div></div>';
      bar(root, z('bar'));
    });
    const faceEl = $('#face', el);
    el.querySelectorAll('.mat2').forEach((b) => {
      b.addEventListener('click', () => {
        const m = b.dataset.m, i = st.materials.indexOf(m);
        if (i >= 0) { st.materials.splice(i, 1); b.classList.remove('on'); }
        else if (st.materials.length < 2) { st.materials.push(m); b.classList.add('on'); }
        else { toast(S.lang === 'en' ? 'Two at most.' : '最多选两项。'); return; }
        tick();
        faceEl.hidden = st.materials.length < 2;
      });
    });
    el.querySelectorAll('.ans').forEach((b) => {
      b.addEventListener('click', () => {
        if (st.materials.length < 2) return;
        st.respond = +b.dataset.a;
        const s = st.states;
        const strong = st.materials.includes('stats') && s.records >= 45;
        if (strong) set({ reform: 6, trust: 1 }); else set({ reform: 1 });
        A.gong();
        ending();
      });
    });
    APP.driver = {
      nMaterial: (a) => { const m = a && a.id, i = st.materials.indexOf(m); if (i >= 0) st.materials.splice(i, 1); else if (st.materials.length < 2) st.materials.push(m); faceEl.hidden = st.materials.length < 2; },
      nRespond: (a) => { if (st.materials.length >= 2) { st.respond = a && a.choice || 0; const s = st.states; const strong = st.materials.includes('stats') && s.records >= 45; if (strong) set({ reform: 6, trust: 1 }); else set({ reform: 1 }); ending(); } },
      home: () => nav.home(),
    };
  }

  /* --------------------------------------------------------- ending */
  function ending() {
    st.screen = 'ending';
    st.ending = nightEnding(st.states);
    const e = st.ending;
    const retryable = e === 'unseen';
    mount((root) => {
      root.className = 'screen ng ending e-' + e;
      root.innerHTML =
        '<div class="endscroll">' +
          '<div class="endglow"></div>' +
          '<div class="endkick">' + z('settle') + ' · 1858</div>' +
          '<h2 class="endt">' + z('e_' + e) + '</h2>' +
          '<p class="ends">' + z('eS_' + e) + '</p>' +
          statesHTML(null) +
          '<div class="corebox">「' + z('core') + '」</div>' +
          '<div class="eviden"><h4>' + z('histT') + '</h4><p>' + z('hist') + '</p></div>' +
        '</div>' +
        '<div class="artbtns">' +
          '<button class="btn dark sm" id="save">' + z('share') + '</button>' +
          '<button class="btn gold sm" id="keep">' + z('keep') + '</button>' +
        '</div>' +
        '<div class="artbtns" style="padding-top:0">' +
          (retryable ? '<button class="btn dark sm" id="retry">' + z('retry') + '</button>' : '') +
          '<button class="btn dark sm" id="home">' + z('home') + '</button>' +
        '</div>';
      bar(root, z('bar'), { dark: true });
      const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
      drawArtifact(c);
      let kept = false;
      const keep = () => { if (kept) return true; kept = true; return !!saveArtifact(c, { ep: 'nightingale', title: z('artT'), sub: z('artS') }); };
      $('#save', root).addEventListener('click', () => downloadCanvas(c, 'history-traveler-nightingale.png'));
      $('#keep', root).addEventListener('click', (ev) => { if (keep()) { A.bell(); toast(z('saved')); } ev.currentTarget.disabled = true; ev.currentTarget.textContent = z('kept'); });
      $('#home', root).addEventListener('click', () => { keep(); nav.home(); });
      const rt = $('#retry', root); if (rt) rt.addEventListener('click', () => startNightingale());
    });
    APP.driver = { home: () => nav.home(), restart: () => startNightingale() };
  }

  /* ------------------------------------------------------- rose drawing */
  function roseWeights() {
    let wound = 0, disease = 0, unknown = 0;
    for (const id in st.bins) {
      const card = NIGHT_CARDS.find((c) => c.id === id);
      const readable = st.states.records >= (card ? card.need : 999);
      const b = st.bins[id];
      if (b === 'disease' && readable) disease += 1.4;
      else if (b === 'wound' && (readable || card.cat === 'wound')) wound += 1;
      else unknown += 1;
    }
    disease += st.states.records / 40;
    return { wound: wound + 0.4, disease: disease + 0.3, unknown: unknown + 0.3, clarity: clamp(st.states.records) / 100 };
  }

  function drawRose(ctx, W, H, prog) {
    const w = roseWeights();
    const cx = W / 2, cy = H / 2 + 6;
    const total = w.wound + w.disease + w.unknown;
    const base = Math.min(W, H) * 0.40;
    ctx.save();
    ctx.translate(cx, cy);
    const segs = [
      { w: w.disease, col: 'rgba(60,96,150,ALPHA)', edge: 'rgba(60,96,150,0.9)' },
      { w: w.wound, col: 'rgba(150,66,52,ALPHA)', edge: 'rgba(150,66,52,0.9)' },
      { w: w.unknown, col: 'rgba(120,112,96,ALPHA)', edge: 'rgba(120,112,96,0.8)' },
    ];
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      const seg = segs[i % 3];
      const jitter = 0.7 + 0.3 * Math.sin(i * 1.7);
      const r = base * Math.sqrt(seg.w / (total || 1)) * (0.7 + 0.6 * jitter) * prog;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = seg.col.replace('ALPHA', (0.28 + 0.5 * w.clarity).toFixed(2));
      ctx.fill();
      ctx.strokeStyle = seg.edge; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(40,36,28,0.18)';
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(0, 0, base * k / 3, 0, 7); ctx.stroke(); }
    ctx.restore();
  }

  function animateRose(canvas) {
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    let t0 = 0, raf = 0;
    const step = (ts) => {
      if (!canvas.isConnected) { cancelAnimationFrame(raf); return; }
      if (!t0) t0 = ts;
      const p = Math.min(1, (ts - t0) / 1100);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f1e7d0'; ctx.fillRect(0, 0, W, H);
      drawRose(ctx, W, H, p < 0.5 ? p * p * 2 : 1 - (1 - p) * (1 - p) * 2);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function drawArtifact(c) {
    const x = c.getContext('2d'); const W = c.width, H = c.height;
    const serif = '"Songti SC","STSong","SimSun",serif', lat = 'Georgia,serif';
    x.fillStyle = '#f2e8d2'; x.fillRect(0, 0, W, H);
    let seed = 1854 + Math.round(st.states.reform);
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(120,100,70,.04)'; x.fillRect(rnd() * W, rnd() * H, 2, 2); }
    x.strokeStyle = 'rgba(25,23,19,.18)'; x.strokeRect(34, 34, W - 68, H - 68);
    x.fillStyle = '#241f17'; x.font = '48px ' + serif; x.textBaseline = 'alphabetic';
    x.fillText(S.lang === 'en' ? 'The ward’s rose' : '病房的极区图', 70, 130);
    x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '15px ' + lat;
    x.fillText('NIGHTINGALE · SCUTARI · 1854–1858', 72, 162);
    x.strokeStyle = 'rgba(25,23,19,.22)'; x.beginPath(); x.moveTo(70, 184); x.lineTo(W - 70, 184); x.stroke();
    x.save(); x.translate(W / 2 - 450, 300);
    drawRose(x, 900, 620, 1);
    x.restore();
    const rows = [['stHyg', st.states.hygiene], ['stSur', st.states.survival], ['stTru', st.states.trust], ['stRef', st.states.reform]];
    let y = 980;
    rows.forEach(([lbl, v]) => {
      x.fillStyle = 'rgba(60,54,44,.7)'; x.font = '20px ' + serif; x.textAlign = 'left';
      x.fillText(z(lbl), 80, y);
      x.fillStyle = 'rgba(25,23,19,.09)'; x.fillRect(260, y - 16, 500, 12);
      x.fillStyle = '#8a6a35'; x.fillRect(260, y - 16, 500 * clamp(v) / 100, 12);
      y += 40;
    });
    x.fillStyle = '#241f17'; x.font = '30px ' + serif; x.textAlign = 'left';
    x.fillText(z('e_' + (st.ending || nightEnding(st.states))), 80, y + 24);
    const sz = 74, sx = W - 150, sy = y - 20;
    x.fillStyle = '#ac4230'; x.fillRect(sx, sy, sz, sz);
    x.fillStyle = 'rgba(246,232,212,.94)'; x.font = '33px ' + serif; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('旅', sx + sz / 2, sy + sz * 0.3); x.fillText('人', sx + sz / 2, sy + sz * 0.72);
  }
}

/* ------------------------------------------------------------ ward scene */
function drawWardScene(canvas) {
  const x = canvas.getContext('2d'); if (!x) return;
  const W = canvas.width, H = canvas.height;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#141a26'); g.addColorStop(1, '#0a0e16');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(180,150,90,.14)'; x.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const px = W * (0.5 + (i - 1.5) * 0.3);
    x.beginPath(); x.moveTo(px, H); x.lineTo(px, H * 0.42);
    x.quadraticCurveTo(px, H * 0.26, W * 0.5, H * 0.26); x.stroke();
  }
  x.fillStyle = 'rgba(200,180,140,.10)';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    x.fillRect(40 + c * 90, 150 + r * 34, 64, 20);
  }
  const lg = x.createRadialGradient(W / 2, H - 30, 4, W / 2, H - 30, 150);
  lg.addColorStop(0, 'rgba(236,206,146,.55)'); lg.addColorStop(0.5, 'rgba(201,162,75,.16)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = lg; x.fillRect(0, 0, W, H);
}

/* ------------------------------------------------------------ shelf thumb */
export function drawNightThumb(c) {
  const x = c.getContext('2d'); const W = c.width, H = c.height;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#16203a'); g.addColorStop(1, '#090d16');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const cx = W * 0.5, cy = H * 0.52;
  const lg = x.createRadialGradient(cx, cy, 2, cx, cy, W * 0.5);
  lg.addColorStop(0, 'rgba(240,210,150,.9)'); lg.addColorStop(0.4, 'rgba(226,192,122,.3)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = lg; x.beginPath(); x.arc(cx, cy, W * 0.5, 0, 7); x.fill();
  x.fillStyle = '#e2c07a';
  x.beginPath(); x.ellipse(cx, cy, W * 0.08, H * 0.1, 0, 0, 7); x.fill();
  x.strokeStyle = 'rgba(90,70,36,.8)'; x.lineWidth = 1.4; x.stroke();
  x.fillStyle = '#fff6e2'; x.beginPath(); x.arc(cx, cy - H * 0.02, W * 0.03, 0, 7); x.fill();
  x.strokeStyle = '#caa24b'; x.lineWidth = 1.6;
  x.beginPath(); x.arc(cx, cy - H * 0.11, W * 0.07, Math.PI * 0.08, Math.PI * 0.92); x.stroke();
  x.globalAlpha = 0.5;
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2;
    x.fillStyle = i % 2 ? 'rgba(60,96,150,.5)' : 'rgba(150,66,52,.45)';
    x.beginPath(); x.moveTo(W * 0.82, H * 0.84);
    x.arc(W * 0.82, H * 0.84, W * 0.12, a0, a0 + Math.PI / 3); x.closePath(); x.fill();
  }
  x.globalAlpha = 1;
}
