// 历史旅人 · 第六篇 — 洛芙莱斯 · 第一段程序 / Ada Lovelace · The First Program (1843)
//
// You sequence punch-cards, watch a number move between Store and Mill, find the one
// mis-placed card by following a dependency chain, make the program loop, then imagine
// what else a machine could weave. Four process metrics, no single score, four non-ranked
// titles. The metrics and the title live in logic.js so the browser and the simulator agree.

import { S, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav, t } from './core.js';
import { lovelaceTitle, laceMetrics, LACE_IMAG } from './logic.js';

export const LACE_YEAR = 1843;
const clamp = (v) => Math.max(0, Math.min(100, v));

/* ------------------------------------------------------------------ text */

const T = {
  zh: {
    title: '洛芙莱斯 · 第一段程序',
    sub: '伦敦，1843。机器还没建成，她先写下它该怎样思考数字。',
    bar: '洛芙莱斯 · 1843',
    mOrder: '指令秩序', mTrace: '变量追踪', mDebug: '错误定位', mImag: '机器想象',
    step: '单步', cont: '连续', // run buttons
    next: '继续', done: '完成',
    // 1 loom
    a1Head: '花纹与指令',
    a1Lead: '织机按卡片织出花纹。把四张卡排对，再拉手柄。',
    lc_up: '提针', lc_down: '落针', lc_left: '向左重复', lc_right: '向右重复',
    a1Swap: '点两张卡交换位置。',
    a1Wrong: '两张卡放反了——花纹错了一处。',
    a1Pull: '拉手柄',
    a1Ok: '花纹对了。卡片保存指令，顺序决定结果。',
    a1Go: '那么，机器能否织出一串计算？',
    // 2 parts
    a2Head: '认识分析机',
    a2Lead: '仓库存变量，磨坊做运算，读卡器按序读卡。试一次：取 V1、取 V2，送入磨坊相乘，把 12 存回 V3。',
    a2Store: '仓库 Store', a2Mill: '磨坊 Mill', a2Reader: '读卡器',
    a2c1: '取 V1', a2c2: '取 V2', a2c3: '× 相乘', a2c4: '存入 V3',
    a2Seq: 'V1 → 磨坊 ← V2 → V3',
    a2Need: '按顺序点四张卡。',
    a2Ok: '铜珠滑进 V3：12。',
    a2Bad: '铜珠进了别的抽屉。结果还在，只是放错了地方。',
    // 3 arrange
    a3Head: '把公式拆成步骤',
    a3Lead: 'Note G 草稿。把一条表达式拆成四个机器步骤（不要求你手算伯努利数）。',
    a3Slots: '点一张卡，再点一个步骤位。方卡是变量，圆角是运算，燕尾是去向。',
    a3Picked: '已选中「{c}」——现在点一个步骤位放进它。',
    a3Empty: '先从下面选一张卡。',
    a3Target: '目标',
    a3Need: '每个步骤需要：变量 · 运算 · 去向。',
    a3Ok: '四个步骤排好了。',
    a3Hint: '每一步的结果，是下一步的输入。',
    step1: 'V1 × V2 → V4', step2: 'V4 − V3 → V5', step3: 'V5 ÷ V2 → V6', step4: '保留 V6',
    // 4 run
    a4Head: '第一次运行',
    a4Lead: '拉下手柄，读卡器逐张执行。上层是当前卡，中间是磨坊，下层是仓库。',
    a4Card: '当前卡', a4Check: '校验',
    a4Mismatch: '校验两边对不上。一组齿轮停在了错的位置。',
    a4Ada: '「机器没有猜错。是我们的指令让它走到了这里。」',
    a4Go: '沿数字找错',
    // 5 debug
    a5Head: '沿着数字找错误',
    a5Lead: '点最后那个错结果，看它依赖哪些变量。',
    a5Trace: '高亮依赖链',
    a5Chain: '结果 ← V6 ← V5 ← V4',
    a5Found: '这一步把结果存进了 V7，下一步却从 V6 取数。',
    a5Expect: '预期：存入 V6 · 实际：存入 V7——轨迹在这里断了。',
    a5Fix: '把「存入 V7」换成「存入 V6」',
    a5Pick: '找到那张放错的去向卡。',
    a5Hint: '先看下一张卡要从哪个抽屉取数，再找是谁该把结果放进去。',
    a5Ok: '轨迹接上了。从出错那一步继续。',
    a5Go: '从此步继续',
    // 6 loop
    a6Head: '让程序循环',
    a6Lead: '加两张控制卡：计数器加 1；未到次数返回第 2 步。',
    a6Return2: '返回第 2 步', a6Return1: '返回第 1 步', a6Count: '计数器 + 1',
    a6Pick: '把返回卡放到正确的边界。',
    a6Run: '运行循环',
    a6Runaway: '循环返回位置错了，它停不下来。拉制动杆。',
    a6Brake: '拉制动杆',
    a6Fix: '把返回边界改成「返回第 2 步」。',
    a6Ok: '计数轮一格格前进，上一轮的结果成了这一轮的输入。',
    a6Go: '机器只能算数字吗？',
    round: (n) => '第 ' + n + ' 轮',
    // 7 imagine
    a7Head: '机器只能计算数字吗？',
    a7Lead: '程序在纸上跑通了。若一种关系能写成规则，机器或许就能处理它。',
    im_music: '音符', im_musicS: '音高、时值和重复关系。',
    im_pattern: '织物图案', im_patternS: '颜色、位置和重复关系。',
    im_text: '字母序列', im_textS: '字符、次序和替换关系。',
    a7Place: '把 3 张关系卡放进读卡器。',
    a7Proj: '想象层',
    a7Go: '署名与发表',
    a7Note: '这不是说分析机当时真的演奏了音乐——而是她对通用符号处理的设想。',
    // 8 sign
    a8Head: '署名与发表',
    a8Lead: '按顺序装订三份文稿。',
    doc_men: '梅纳布雷亚的原文', doc_tr: '洛芙莱斯的英译', doc_notes: 'A—G 注释与 Note G 操作表',
    a8Order: '原文 → 译文 → 注释。点一份，再点装订位。',
    a8Cover: '封面署名 A.A.L.',
    a8Go: '发表',
    // ending
    endKick: '结算 · 1843',
    tt_arranger: '卡片编排者', ts_arranger: '很少调整就把操作序列排好了。',
    tt_tracer: '齿轮追踪者', ts_tracer: '擅长沿变量轨迹定位错误。',
    tt_patient: '耐心调试者', ts_patient: '经过多次修正，最终让程序跑起来。',
    tt_weaver: '符号织梦者', ts_weaver: '深入探索了机器处理数字之外的可能。',
    core: '机器还没有建成，程序却已经在纸上运行。',
    histT: '史实手记',
    h1: '1843 年，洛芙莱斯翻译了梅纳布雷亚关于巴贝奇分析机的文章，并加上篇幅远超原文的 A—G 注释。Note G 里有一张计算伯努利数的操作表。',
    h2: 'Store（仓库）存变量，Mill（磨坊）做运算，打孔卡控制操作与数据——这个打孔卡思想来自雅卡尔织机，她用「织出代数图案」来形容它。',
    h3: '分析机在两人生前并未完整建成，所以这里的运行是纸面推演，不是真机器已经启动。',
    h4: '「第一位程序员」这个称号仍有讨论：Note G 的操作表常被当作早期计算机程序的重要例子，但具体贡献如何划分，历史研究仍有争论。巴贝奇提供了分析机的设计、机械结构和程序草稿，这一点不应被抹去。',
    h5: '游戏里的四张纹样卡、四步操作表、单一的预设错误，都是为了能玩而做的简化。',
    // share
    shareTitle: '我让一台尚未建成的机器运行了',
    shareImag: (k) => ({ music: '音乐', pattern: '图案', text: '文字' }[k] || '音乐'),
    shareLine: (fix, imag) => '我修正了 ' + fix + ' 张卡，让 1843 年的程序在纸上跑通。如果机器不只处理数字，我选择让它' + (imag === 'pattern' ? '编织图案' : imag === 'text' ? '推演文字' : '编织音乐') + '。',
    artT: '第一段程序', artS: '你的操作表 · 伦敦 1843',
    retry: '重新开始本篇', home: '回首页', keep: '收进手记', kept: '已收藏', share: '存为图片', saved: '已收进手记',
    fixN: (n) => '修正 ' + n + ' 次', streakN: (n) => '最长连对 ' + n + ' 步',
  },
  en: {
    title: 'Ada Lovelace · The First Program',
    sub: 'London, 1843. Before the machine was built, she wrote how it should think about numbers.',
    bar: 'LOVELACE · 1843',
    mOrder: 'Instruction order', mTrace: 'Variable tracing', mDebug: 'Error finding', mImag: 'Machine imagination',
    step: 'Step', cont: 'Run', next: 'Continue', done: 'Done',
    a1Head: 'Pattern and instruction',
    a1Lead: 'The loom weaves by cards. Order the four cards, then pull the handle.',
    lc_up: 'Needle up', lc_down: 'Needle down', lc_left: 'Repeat left', lc_right: 'Repeat right',
    a1Swap: 'Tap two cards to swap them.',
    a1Wrong: 'Two cards are reversed — the pattern breaks in one spot.',
    a1Pull: 'Pull the handle',
    a1Ok: 'The pattern is right. Cards hold the instruction; order decides the result.',
    a1Go: 'So — could a machine weave a calculation?',
    a2Head: 'The Analytical Engine',
    a2Lead: 'The Store holds variables, the Mill does arithmetic, the reader reads cards in order. Try it: take V1, take V2, send to the Mill to multiply, store 12 into V3.',
    a2Store: 'Store', a2Mill: 'Mill', a2Reader: 'Card reader',
    a2c1: 'Take V1', a2c2: 'Take V2', a2c3: '× multiply', a2c4: 'Store V3',
    a2Seq: 'V1 → Mill ← V2 → V3',
    a2Need: 'Tap the four cards in order.',
    a2Ok: 'A brass bead slides into V3: 12.',
    a2Bad: 'The bead went to the wrong drawer. The result is there — just in the wrong place.',
    a3Head: 'Break the formula into steps',
    a3Lead: 'A Note G draft. Break one expression into four machine steps (you are not asked to compute Bernoulli numbers by hand).',
    a3Slots: 'Tap a card, then tap a step slot. Square = variable, rounded = operation, dovetail = destination.',
    a3Picked: '“{c}” is selected — now tap a step slot to place it.',
    a3Empty: 'Choose a card below first.',
    a3Target: 'Target',
    a3Need: 'Each step needs: variable · operation · destination.',
    a3Ok: 'The four steps are in order.',
    a3Hint: 'Each step’s result is the next step’s input.',
    step1: 'V1 × V2 → V4', step2: 'V4 − V3 → V5', step3: 'V5 ÷ V2 → V6', step4: 'Keep V6',
    a4Head: 'The first run',
    a4Lead: 'Pull the handle; the reader executes card by card. Top: the current card. Middle: the Mill. Bottom: the Store.',
    a4Card: 'Current card', a4Check: 'Checksum',
    a4Mismatch: 'The two sides of the checksum do not match. A set of gears has stopped in the wrong place.',
    a4Ada: '“The machine did not guess wrong. Our instructions led it here.”',
    a4Go: 'Trace the error',
    a5Head: 'Follow the numbers to the error',
    a5Lead: 'Tap the wrong final result to see which variables it depends on.',
    a5Trace: 'Highlight the chain',
    a5Chain: 'result ← V6 ← V5 ← V4',
    a5Found: 'This step stored its result into V7, but the next step reads from V6.',
    a5Expect: 'Expected: store into V6 · Actual: stored into V7 — the chain breaks here.',
    a5Fix: 'Replace “Store V7” with “Store V6”',
    a5Pick: 'Find the mis-placed destination card.',
    a5Hint: 'See which drawer the next card reads from, then find who should put the result there.',
    a5Ok: 'The chain reconnects. Continue from the step that failed.',
    a5Go: 'Continue from here',
    a6Head: 'Make the program loop',
    a6Lead: 'Add two control cards: counter + 1; if the count is not reached, return to step 2.',
    a6Return2: 'Return to step 2', a6Return1: 'Return to step 1', a6Count: 'Counter + 1',
    a6Pick: 'Place the return card on the correct boundary.',
    a6Run: 'Run the loop',
    a6Runaway: 'The return is on the wrong boundary; it will not stop. Pull the brake.',
    a6Brake: 'Pull the brake',
    a6Fix: 'Set the boundary to “Return to step 2”.',
    a6Ok: 'The counter wheel clicks forward; last round’s result becomes this round’s input.',
    a6Go: 'Can a machine compute only numbers?',
    round: (n) => 'Round ' + n,
    a7Head: 'Can a machine compute only numbers?',
    a7Lead: 'The program ran on paper. If a relation can be written as a rule, perhaps the machine can handle it.',
    im_music: 'Notes', im_musicS: 'Pitch, duration and repetition.',
    im_pattern: 'Woven pattern', im_patternS: 'Colour, position and repetition.',
    im_text: 'Letters', im_textS: 'Character, order and substitution.',
    a7Place: 'Put 3 relation cards into the reader.',
    a7Proj: 'Imagination',
    a7Go: 'Sign and publish',
    a7Note: 'Not that the engine actually played music — this is her conjecture about general symbol processing.',
    a8Head: 'Sign and publish',
    a8Lead: 'Bind the three documents in order.',
    doc_men: 'Menabrea’s original', doc_tr: 'Lovelace’s translation', doc_notes: 'Notes A–G and the Note G table',
    a8Order: 'original → translation → notes. Tap one, then the binding slot.',
    a8Cover: 'Cover signed A.A.L.',
    a8Go: 'Publish',
    endKick: 'SETTLEMENT · 1843',
    tt_arranger: 'Card arranger', ts_arranger: 'Few adjustments to complete the sequence.',
    tt_tracer: 'Gear tracer', ts_tracer: 'Located errors by following the variable chain.',
    tt_patient: 'Patient debugger', ts_patient: 'Got the program running after several corrections.',
    tt_weaver: 'Symbol weaver', ts_weaver: 'Explored what the machine could do beyond numbers.',
    core: 'The machine was not yet built, yet the program already ran on paper.',
    histT: 'History notes',
    h1: 'In 1843 Lovelace translated Menabrea’s article on Babbage’s Analytical Engine and added Notes A–G, far longer than the original. Note G holds a table for computing Bernoulli numbers.',
    h2: 'The Store holds variables, the Mill does arithmetic, punch-cards control operations and data — an idea from the Jacquard loom. She described the engine as “weaving algebraic patterns”.',
    h3: 'The Analytical Engine was never completely built in their lifetimes, so the running here is paper reasoning, not a real machine started up.',
    h4: 'The title “first programmer” is still debated: the Note G table is often cited as an important early example of a computer program, but how the specific contributions divide is still discussed. Babbage supplied the engine’s design, mechanism and program drafts, which should not be erased.',
    h5: 'The four pattern cards, the four-step table and the single preset error are simplifications made so it can be played.',
    shareTitle: 'I ran a machine that was never built',
    shareImag: (k) => ({ music: 'music', pattern: 'pattern', text: 'text' }[k] || 'music'),
    shareLine: (fix, imag) => 'I fixed ' + fix + ' card(s) and ran an 1843 program on paper. If the machine handled more than numbers, I chose ' + (imag === 'pattern' ? 'to weave patterns' : imag === 'text' ? 'to transform text' : 'to weave music') + '.',
    artT: 'The First Program', artS: 'Your operation table · London 1843',
    retry: 'Restart this episode', home: 'Home', keep: 'Keep it', kept: 'Kept', share: 'Save image', saved: 'Kept in notebook',
    fixN: (n) => n + ' fix(es)', streakN: (n) => 'longest run ' + n + ' steps',
  },
};

export const laceText = (k, ...a) => {
  const tab = T[S.lang] || T.zh;
  const v = tab[k] != null ? tab[k] : T.zh[k];
  return typeof v === 'function' ? v(...a) : (v == null ? k : v);
};
const z = laceText;

/* ----------------------------------------------------------------- audio */
function cardSnd() { A.noiseHit(0.05, 900, 1.4, 0.05); A.tone(420, 0.05, 'square', 0.015); }
function gear(n) { A.tone(180 + (n || 0) * 40, 0.12, 'sawtooth', 0.02); }
function bead() { A.tone(880, 0.08, 'sine', 0.03, 620); A.noiseHit(0.04, 1600, 2, 0.02); }

/* ----------------------------------------------------------------- state */

function freshState() {
  return {
    screen: 'weave',
    corr: 0, misreads: 0, traceUsed: false, loopOk: null,
    imagKind: null, imagExplored: 0, demoOk: null, arranged: null,
    streak: 0,
    order: 40, trace: 35, debug: 35, imag: 30, title: null,
  };
}

/* ---------------------------------------------------------------- episode */

export function startLovelace() {
  APP.screen = 'lovelace';
  const st = freshState();
  const set = (d) => { for (const k in d) st[k] = clamp(st[k] + d[k]); };

  weave();

  function headHTML(head, lead) {
    return '<div class="la-head"><div class="kicker">LONDON · 1843</div>' +
      '<h2 class="la-t">' + head + '</h2><p class="la-p">' + lead + '</p></div>';
  }

  /* ------------------------------------------------------------ 1 loom */
  function weave() {
    st.screen = 'weave';
    const correct = ['up', 'down', 'left', 'right'];
    let slots = ['up', 'left', 'down', 'right'];   // two swapped
    let sel = -1, woven = false;
    const el = mount((root) => {
      root.className = 'screen la loomroom';
      root.innerHTML = headHTML(z('a1Head'), z('a1Lead')) +
        '<div class="loomwrap"><canvas id="loomc" width="320" height="200"></canvas></div>' +
        '<div class="cardrow" id="slots"></div>' +
        '<div class="la-cue" id="cue">' + z('a1Swap') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go">' + z('a1Pull') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    const cueEl = $('#cue', el), goEl = $('#go', el), loomc = $('#loomc', el);
    function render() {
      $('#slots', el).innerHTML = slots.map((c, i) =>
        '<button class="lcard sq' + (sel === i ? ' sel' : '') + '" data-i="' + i + '"><b>' + z('lc_' + c) + '</b></button>').join('');
      el.querySelectorAll('.lcard').forEach((b) => b.addEventListener('click', () => {
        const i = +b.dataset.i; cardSnd();
        if (sel < 0) { sel = i; }
        else if (sel === i) { sel = -1; }
        else { const tmp = slots[sel]; slots[sel] = slots[i]; slots[i] = tmp; sel = -1; }
        render(); drawLoom();
      }));
    }
    function ok() { return slots.every((c, i) => c === correct[i]); }
    function drawLoom() {
      const x = loomc.getContext('2d'); const W = 320, H = 200;
      x.clearRect(0, 0, W, H);
      x.fillStyle = '#1a2320'; x.fillRect(0, 0, W, H);
      // warp threads
      x.strokeStyle = 'rgba(201,162,75,.18)';
      for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(20 + i * 18, 16); x.lineTo(20 + i * 18, H - 16); x.stroke(); }
      // petals woven from the card order
      const good = ok();
      for (let r = 0; r < 4; r++) {
        const c = slots[r];
        const cy = 40 + r * 38;
        const bad = c !== correct[r];
        x.fillStyle = bad ? 'rgba(150,66,52,.8)' : 'rgba(201,162,75,.85)';
        const dir = c === 'left' ? -1 : c === 'right' ? 1 : 0;
        for (let p = 0; p < 6; p++) {
          const px = 50 + p * 40 + dir * 8;
          const up = c === 'up' ? -6 : c === 'down' ? 6 : 0;
          x.beginPath(); x.ellipse(px, cy + up, 9, 5, dir * 0.4, 0, 7); x.fill();
        }
      }
      cueEl.textContent = good ? z('a1Ok') : (woven ? z('a1Wrong') : z('a1Swap'));
      goEl.textContent = good && woven ? z('a1Go') : z('a1Pull');
    }
    render(); drawLoom();
    goEl.addEventListener('click', () => {
      A.paper(); woven = true;
      if (ok()) { bead(); setTimeout(() => { if (el.isConnected) parts(); }, 400); }
      else { gear(1); drawLoom(); }
    });
    APP.driver = { lLoom: () => parts(), home: () => nav.home() };
  }

  /* ------------------------------------------------------------ 2 parts */
  function parts() {
    st.screen = 'parts';
    const order = ['c1', 'c2', 'c3', 'c4'];
    let done = [];
    const el = mount((root) => {
      root.className = 'screen la engine';
      root.innerHTML = headHTML(z('a2Head'), z('a2Lead')) +
        '<div class="enginewrap"><canvas id="engc" width="330" height="210"></canvas>' +
          '<div class="seqlbl">' + z('a2Seq') + '</div></div>' +
        '<div class="cardrow" id="cards">' +
          order.map((c) => '<button class="lcard rc" data-c="' + c + '"><b>' + z('a2' + c) + '</b></button>').join('') +
        '</div>' +
        '<div class="la-cue" id="cue">' + z('a2Need') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('next') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    const engc = $('#engc', el), cueEl = $('#cue', el), goEl = $('#go', el);
    let v3 = null, badPlace = false;
    function drawEngine(active) {
      const x = engc.getContext('2d'); const W = 330, H = 210;
      x.clearRect(0, 0, W, H);
      x.fillStyle = '#10171b'; x.fillRect(0, 0, W, H);
      // store drawers V1..V4
      const vals = { V1: 4, V2: 3, V3: v3, V4: null };
      ['V1', 'V2', 'V3', 'V4'].forEach((v, i) => {
        const dx = 20 + i * 52;
        x.fillStyle = 'rgba(201,162,75,.10)'; x.strokeStyle = 'rgba(201,162,75,.4)'; x.lineWidth = 1;
        x.fillRect(dx, 150, 44, 44); x.strokeRect(dx, 150, 44, 44);
        x.fillStyle = 'rgba(238,226,201,.55)'; x.font = '10px Georgia,serif'; x.textAlign = 'center';
        x.fillText(v, dx + 22, 146);
        if (vals[v] != null) { x.fillStyle = '#e2c07a'; x.font = '18px Georgia,serif'; x.fillText(vals[v], dx + 22, 178); }
      });
      // mill (gear) centre-top
      x.save(); x.translate(W / 2, 70);
      x.strokeStyle = active === 'c3' ? '#e2c07a' : 'rgba(201,162,75,.5)'; x.lineWidth = 3;
      for (let g = 0; g < 2; g++) {
        const rr = 26 - g * 10;
        x.beginPath();
        for (let a = 0; a < 12; a++) { const an = a / 12 * 7; x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
        x.closePath(); x.stroke();
      }
      x.restore();
      x.fillStyle = 'rgba(238,226,201,.5)'; x.font = '10px Georgia,serif'; x.textAlign = 'center';
      x.fillText(z('a2Mill'), W / 2, 112);
      x.fillText(z('a2Store'), W / 2, 208);
    }
    drawEngine(null);
    el.querySelectorAll('.lcard').forEach((b) => b.addEventListener('click', () => {
      const c = b.dataset.c;
      if (done.includes(c)) return;
      const expected = order[done.length];
      done.push(c);
      b.classList.add('used'); cardSnd(); gear(done.length);
      if (c !== expected) badPlace = true;
      drawEngine(c);
      if (done.length >= 4) {
        if (!badPlace) { v3 = 12; bead(); cueEl.textContent = z('a2Ok'); }
        else { v3 = null; cueEl.textContent = z('a2Bad'); }
        drawEngine(null); goEl.disabled = false;
      }
    }));
    goEl.addEventListener('click', () => { A.paper(); st.demoOk = !badPlace; if (!badPlace) set({ order: 8, trace: 8 }); else st.misreads++; arrange(); });
    APP.driver = { lDemo: (a) => { st.demoOk = !!(a && a.ok); if (st.demoOk) set({ order: 8, trace: 8 }); else st.misreads++; arrange(); }, home: () => nav.home() };
  }

  /* ---------------------------------------------------------- 3 arrange */
  function arrange() {
    st.screen = 'arrange';
    // four target steps; the player fills each step with var/op/dest in order
    const steps = ['step1', 'step2', 'step3', 'step4'];
    let placed = 0;
    const el = mount((root) => {
      root.className = 'screen la paperlace';
      root.innerHTML = headHTML(z('a3Head'), z('a3Lead')) +
        '<div class="la-cue dark">' + z('a3Slots') + '</div>' +
        '<div class="steplist" id="steps">' +
          steps.map((s, i) => '<button class="stepslot" data-i="' + i + '"><span class="sn">' + (i + 1) + '</span>' +
            '<span class="sv" data-sv="' + i + '">—</span></button>').join('') +
        '</div>' +
        '<div class="bank" id="bank">' +
          steps.map((s) => '<button class="lcard dove" data-s="' + s + '"><b>' + z(s) + '</b></button>').join('') +
        '</div>' +
        '<div class="la-cue dark" id="cue">' + z('a3Need') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('next') + '</button></div>';
      bar(root, z('bar'));
    });
    const cueEl = $('#cue', el), goEl = $('#go', el);
    let sel = null, ok = true;
    el.querySelectorAll('.bank .lcard').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('used')) return;
      sel = b; el.querySelectorAll('.bank .lcard').forEach((o) => o.classList.toggle('sel', o === b)); cardSnd();
      // QA: say what to do with the card that is now selected
      cueEl.textContent = z('a3Picked').replace('{c}', z(b.dataset.s));
    }));
    el.querySelectorAll('.stepslot').forEach((slot) => slot.addEventListener('click', () => {
      if (!sel || slot.classList.contains('full')) { if (!sel) toast(z('a3Empty')); return; }
      const i = +slot.dataset.i;
      $('[data-sv="' + i + '"]', el).textContent = z(sel.dataset.s);
      slot.classList.add('full');
      if (sel.dataset.s !== steps[i]) ok = false;
      sel.classList.add('used'); sel.classList.remove('sel'); sel = null;
      placed++; gear(placed);
      cueEl.textContent = placed >= 4 ? '' : z('a3Need');
      if (placed >= 4) { st.arranged = ok; cueEl.textContent = ok ? z('a3Ok') : z('a3Hint'); goEl.disabled = false; }
    }));
    goEl.addEventListener('click', () => { A.paper(); if (st.arranged) set({ order: 12 }); else { set({ order: -6 }); st.misreads++; } runProg(); });
    APP.driver = { lArrange: (a) => { st.arranged = !!(a && a.ok); if (st.arranged) set({ order: 12 }); else { set({ order: -6 }); st.misreads++; } runProg(); }, home: () => nav.home() };
  }

  /* ------------------------------------------------------------ 4 run */
  function runProg() {
    st.screen = 'run';
    // a program of 5 steps; step 4 writes to V7 while step 5 reads V6 -> mismatch
    const prog = [
      { card: 'V1 × V2 → V4', dst: 'V4' },
      { card: 'V4 − V3 → V5', dst: 'V5' },
      { card: 'V5 ÷ V2 → V6', dst: 'V7' },   // the planted error
      { card: 'read V6 → Mill', dst: 'V6' },
      { card: 'checksum', dst: '≠' },
    ];
    let pc = 0, running = false, raf = 0;
    const el = mount((root) => {
      root.className = 'screen la engine';
      root.innerHTML = headHTML(z('a4Head'), z('a4Lead')) +
        '<div class="runlayers">' +
          '<div class="rl card"><span class="rll">' + z('a4Card') + '</span><b id="curcard">—</b></div>' +
          '<div class="rl mill"><canvas id="millc" width="300" height="70"></canvas></div>' +
          '<div class="rl store" id="store"></div>' +
        '</div>' +
        '<div class="checkbar" id="check"><span>' + z('a4Check') + '</span><b id="ca">—</b><i>vs</i><b id="cb">—</b></div>' +
        '<div class="runctl"><button class="btn dark sm" id="stepb">' + z('step') + '</button>' +
          '<button class="btn dark sm" id="contb">' + z('cont') + '</button></div>' +
        '<div class="la-cue" id="cue"></div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a4Go') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    const curEl = $('#curcard', el), storeEl = $('#store', el), cueEl = $('#cue', el), goEl = $('#go', el);
    const vals = { V1: 4, V2: 3, V3: 1, V4: null, V5: null, V6: null, V7: null };
    function drawStore() {
      storeEl.innerHTML = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7'].map((v) =>
        '<div class="drawer' + (prog[pc - 1] && prog[pc - 1].dst === v ? ' hit' : '') + '"><span>' + v + '</span><b>' + (vals[v] == null ? '' : vals[v]) + '</b></div>').join('');
    }
    function drawMill() {
      const x = $('#millc', el).getContext('2d'); x.clearRect(0, 0, 300, 70);
      x.save(); x.translate(150, 35); x.strokeStyle = running ? '#e2c07a' : 'rgba(201,162,75,.5)'; x.lineWidth = 2;
      const rot = running ? performance.now() / 200 : 0;
      for (let g = -1; g <= 1; g += 2) {
        x.save(); x.translate(g * 34, 0); x.rotate(rot * g);
        x.beginPath(); for (let a = 0; a < 10; a++) { const an = a / 10 * 7; x.lineTo(Math.cos(an) * 16, Math.sin(an) * 16); } x.closePath(); x.stroke();
        x.restore();
      }
      x.restore();
    }
    function stepOnce() {
      if (pc >= prog.length) return false;
      const s = prog[pc];
      curEl.textContent = s.card;
      if (s.dst === 'V4') vals.V4 = vals.V1 * vals.V2;
      else if (s.dst === 'V5') vals.V5 = vals.V4 - vals.V3;
      else if (s.dst === 'V7') vals.V7 = Math.round((vals.V5 / vals.V2) * 10) / 10;  // wrong drawer
      else if (s.dst === 'V6') { /* reads V6 which is still empty */ }
      pc++; gear(pc); drawStore();
      if (pc >= prog.length) {
        const a = vals.V6, b = vals.V7;
        $('#ca', el).textContent = a == null ? '∅' : a;
        $('#cb', el).textContent = b == null ? '∅' : b;
        $('#check', el).classList.add('bad');
        cueEl.innerHTML = z('a4Mismatch') + '<br><span class="ada">' + z('a4Ada') + '</span>';
        goEl.disabled = false;
        return false;
      }
      return true;
    }
    drawStore(); drawMill();
    function loop() { if (!el.isConnected) return; drawMill(); raf = requestAnimationFrame(loop); }
    raf = requestAnimationFrame(loop);
    $('#stepb', el).addEventListener('click', () => { running = false; stepOnce(); });
    $('#contb', el).addEventListener('click', () => {
      running = true;
      const tickRun = () => { if (!el.isConnected) return; if (stepOnce()) setTimeout(tickRun, 420); else running = false; };
      tickRun();
    });
    goEl.addEventListener('click', () => { cancelAnimationFrame(raf); A.paper(); debugStage(); });
    APP.driver = { lRun: () => { cancelAnimationFrame(raf); debugStage(); }, home: () => nav.home() };
  }

  /* ---------------------------------------------------------- 5 debug */
  function debugStage() {
    st.screen = 'debug';
    let traced = false, fails = 0, fixed = false;
    const el = mount((root) => {
      root.className = 'screen la paperlace';
      root.innerHTML = headHTML(z('a5Head'), z('a5Lead')) +
        '<div class="tracewrap"><canvas id="tracec" width="330" height="150"></canvas></div>' +
        '<button class="btn dark sm" id="traceb" style="margin:0 20px">' + z('a5Trace') + '</button>' +
        '<div class="dcards" id="dcards"></div>' +
        '<div class="la-cue dark" id="cue">' + z('a5Pick') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a5Go') + '</button></div>';
      bar(root, z('bar'));
    });
    const cueEl = $('#cue', el), goEl = $('#go', el), tracec = $('#tracec', el);
    const dests = [
      { id: 'd4', label: 'V4 → 存入 V4', en: 'V4 → Store V4', wrong: false },
      { id: 'd5', label: 'V5 → 存入 V5', en: 'V5 → Store V5', wrong: false },
      { id: 'd7', label: 'V6 → 存入 V7', en: 'V6 → Store V7', wrong: true },
    ];
    function drawTrace() {
      const x = tracec.getContext('2d'); x.clearRect(0, 0, 330, 150);
      const nodes = [['result', 270, 30], ['V6', 190, 30], ['V5', 110, 30], ['V4', 30, 30], ['V7', 190, 110]];
      x.font = '12px Georgia,serif'; x.textAlign = 'center';
      // edges
      x.strokeStyle = traced ? '#c9a24b' : 'rgba(40,36,28,.3)'; x.lineWidth = traced ? 2 : 1;
      const line = (a, b, broken) => { x.save(); if (broken) x.setLineDash([4, 4]); x.beginPath(); x.moveTo(nodes[a][1], nodes[a][2]); x.lineTo(nodes[b][1], nodes[b][2]); x.stroke(); x.restore(); };
      line(0, 1, false); line(1, 2, true); line(2, 3, false);
      if (traced) { x.strokeStyle = '#96442f'; line(1, 4, false); }
      nodes.forEach(([lbl, nx, ny], i) => {
        x.fillStyle = (i === 4) ? '#96442f' : (i === 1 && traced) ? '#c9a24b' : 'rgba(40,36,28,.75)';
        x.beginPath(); x.arc(nx, ny, 15, 0, 7); x.fill();
        x.fillStyle = '#f1e7d0'; x.fillText(lbl === 'result' ? (S.lang === 'en' ? 'res' : '果') : lbl, nx, ny + 4);
      });
      if (traced) { x.fillStyle = '#96442f'; x.font = '10px sans-serif'; x.fillText(z('a5Found'), 165, 140); }
    }
    function renderCards() {
      $('#dcards', el).innerHTML = dests.map((d) =>
        '<button class="lcard dove' + (d.wrong && fixed ? ' fixed' : '') + '" data-id="' + d.id + '"><b>' +
        (d.wrong && fixed ? (S.lang === 'en' ? 'V6 → Store V6' : 'V6 → 存入 V6') : (S.lang === 'en' ? d.en : d.label)) + '</b></button>').join('');
      el.querySelectorAll('#dcards .lcard').forEach((b) => b.addEventListener('click', () => {
        if (fixed) return;
        const d = dests.find((x) => x.id === b.dataset.id);
        cardSnd();
        if (d.wrong) {
          fixed = true; st.corr += 1;
          if (traced) { st.traceUsed = true; set({ trace: 10, debug: 15 }); } else set({ debug: 3 });
          cueEl.textContent = z('a5Ok'); goEl.disabled = false; renderCards(); bead();
        } else {
          fails++; gear(1);
          cueEl.textContent = fails >= 2 ? z('a5Hint') : z('a5Pick');
        }
      }));
    }
    drawTrace(); renderCards();
    $('#traceb', el).addEventListener('click', () => {
      traced = true; drawTrace(); $('#traceb', el).disabled = true;
      // QA: show expected vs actual destination, not just “it broke”
      cueEl.innerHTML = z('a5Found') + '<br><b>' + z('a5Expect') + '</b>';
    });
    goEl.addEventListener('click', () => { A.paper(); loopStage(); });
    APP.driver = {
      lDebug: (a) => { st.corr += 1; if (a && a.trace) { st.traceUsed = true; set({ trace: 10, debug: 15 }); } else set({ debug: 3 }); loopStage(); },
      home: () => nav.home(),
    };
  }

  /* ------------------------------------------------------------ 6 loop */
  function loopStage() {
    st.screen = 'loop';
    let placedReturn = null, braked = false, ran = false;
    const el = mount((root) => {
      root.className = 'screen la engine';
      root.innerHTML = headHTML(z('a6Head'), z('a6Lead')) +
        '<div class="loopwrap"><canvas id="loopc" width="320" height="150"></canvas></div>' +
        '<div class="la-cue" id="cue">' + z('a6Pick') + '</div>' +
        '<div class="cardrow" id="ctl">' +
          '<button class="lcard rc used"><b>' + z('a6Count') + '</b></button>' +
          '<button class="lcard dove" data-r="1"><b>' + z('a6Return1') + '</b></button>' +
          '<button class="lcard dove" data-r="2"><b>' + z('a6Return2') + '</b></button>' +
        '</div>' +
        '<div class="runctl"><button class="btn dark sm" id="runb" disabled>' + z('a6Run') + '</button>' +
          '<button class="btn dark sm" id="brakeb" disabled>' + z('a6Brake') + '</button></div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a6Go') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    const cueEl = $('#cue', el), goEl = $('#go', el), runb = $('#runb', el), brakeb = $('#brakeb', el), loopc = $('#loopc', el);
    let round = 0, raf = 0, runaway = false;
    function draw() {
      const x = loopc.getContext('2d'); x.clearRect(0, 0, 320, 150);
      x.fillStyle = '#10171b'; x.fillRect(0, 0, 320, 150);
      // counter wheel
      x.save(); x.translate(60, 75); x.strokeStyle = '#c9a24b'; x.lineWidth = 2;
      x.beginPath(); x.arc(0, 0, 34, 0, 7); x.stroke();
      for (let i = 0; i < 8; i++) { const a = i / 8 * 7 - round * 0.6; x.beginPath(); x.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); x.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); x.stroke(); }
      x.fillStyle = '#e2c07a'; x.font = '20px Georgia,serif'; x.textAlign = 'center'; x.fillText(Math.min(round, 9), 0, 7);
      x.restore();
      // worn executed cards
      for (let i = 0; i < Math.min(round, 5); i++) {
        x.fillStyle = 'rgba(201,162,75,' + (0.5 - i * 0.06) + ')';
        x.fillRect(130 + i * 30, 60, 24, 30);
      }
      x.fillStyle = 'rgba(238,226,201,.5)'; x.font = '11px Georgia,serif'; x.textAlign = 'left';
      x.fillText(z('round', round), 120, 120);
    }
    draw();
    el.querySelectorAll('#ctl .dove').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('#ctl .dove').forEach((o) => o.classList.remove('sel'));
      b.classList.add('sel'); placedReturn = +b.dataset.r; cardSnd(); runb.disabled = false;
      cueEl.textContent = z('a6Run');
    }));
    runb.addEventListener('click', () => {
      ran = true;
      if (placedReturn === 2) {
        // correct: count up to target
        let r = 0; const go = () => { if (!el.isConnected) return; r++; round = r; gear(r); draw(); if (r < 5) setTimeout(go, 240); else { cueEl.textContent = z('a6Ok'); st.loopOk = true; set({ order: 8 }); goEl.disabled = false; } };
        go();
      } else {
        // runaway
        runaway = true; brakeb.disabled = false; runb.disabled = true;
        cueEl.textContent = z('a6Runaway');
        const go = () => { if (!el.isConnected || !runaway) return; round++; gear(2); draw(); raf = setTimeout(go, 150); };
        go();
      }
    });
    brakeb.addEventListener('click', () => {
      runaway = false; clearTimeout(raf); braked = true; st.corr += 1;
      brakeb.disabled = true; cueEl.textContent = z('a6Fix');
      // reset so the player picks the right boundary
      round = 0; draw();
      el.querySelectorAll('#ctl .dove').forEach((o) => { o.classList.remove('sel'); });
      placedReturn = null; runb.disabled = true;
    });
    goEl.addEventListener('click', () => { A.paper(); imagine(); });
    APP.driver = {
      lBrake: () => { st.corr += 1; },
      lLoop: (a) => { st.loopOk = !!(a && a.ok); if (st.loopOk) set({ order: 8 }); else { set({ order: -4 }); st.misreads++; } imagine(); },
      home: () => nav.home(),
    };
  }

  /* --------------------------------------------------------- 7 imagine */
  function imagine() {
    st.screen = 'imagine';
    let placed = 0;
    const el = mount((root) => {
      root.className = 'screen la imagine';
      root.innerHTML = headHTML(z('a7Head'), z('a7Lead')) +
        '<div class="imrow" id="im">' +
          LACE_IMAG.map((k) => '<button class="imcard" data-k="' + k + '"><canvas width="110" height="64"></canvas>' +
            '<b>' + z('im_' + k) + '</b><i>' + z('im_' + k + 'S') + '</i></button>').join('') +
        '</div>' +
        '<div class="projwrap"><canvas id="proj" width="320" height="120"></canvas><span class="projl">' + z('a7Proj') + '</span></div>' +
        '<div class="la-cue" id="cue">' + z('a7Place') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a7Go') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });
    el.querySelectorAll('.imcard canvas').forEach((c, i) => drawImIcon(c, LACE_IMAG[i]));
    const cueEl = $('#cue', el), goEl = $('#go', el), proj = $('#proj', el);
    el.querySelectorAll('.imcard').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      el.querySelectorAll('.imcard').forEach((o) => o.classList.toggle('on', o === b));
      if (st.imagKind !== k) { st.imagExplored++; set({ imag: st.imagExplored === 1 ? 8 : 5 }); }
      st.imagKind = k; placed = 3; cardSnd(); bead();
      drawProjection(proj, k);
      cueEl.textContent = z('a7Note'); goEl.disabled = false;
    }));
    goEl.addEventListener('click', () => { A.gong(); sign(); });
    APP.driver = {
      lImagine: (a) => { const k = a && a.kind; if (st.imagKind !== k) { st.imagExplored++; set({ imag: st.imagExplored === 1 ? 8 : 5 }); } st.imagKind = k; },
      lProject: () => sign(), home: () => nav.home(),
    };
  }

  /* ------------------------------------------------------------ 8 sign */
  function sign() {
    st.screen = 'sign';
    const docs = ['men', 'tr', 'notes'];
    let bound = [];
    const el = mount((root) => {
      root.className = 'screen la paperlace';
      root.innerHTML = headHTML(z('a8Head'), z('a8Lead')) +
        '<div class="la-cue dark">' + z('a8Order') + '</div>' +
        '<div class="bindslot" id="bind"><span>A.A.L.</span><div class="bstack" id="stack"></div></div>' +
        '<div class="cardrow" id="docs">' +
          docs.map((d) => '<button class="lcard doc" data-d="' + d + '"><b>' + z('doc_' + d) + '</b></button>').join('') +
        '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('a8Go') + '</button></div>';
      bar(root, z('bar'));
    });
    const goEl = $('#go', el), stackEl = $('#stack', el);
    el.querySelectorAll('#docs .lcard').forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('used')) return;
      const d = b.dataset.d;
      bound.push(d); b.classList.add('used'); cardSnd();
      const row = document.createElement('div'); row.className = 'bound'; row.textContent = z('doc_' + d);
      stackEl.appendChild(row);
      if (bound.length >= 3) { goEl.disabled = false; A.bell(); }
    }));
    goEl.addEventListener('click', () => { A.gong(); ending(); });
    APP.driver = { lBind: () => ending(), home: () => nav.home() };
  }

  /* --------------------------------------------------------- ending */
  function ending() {
    st.screen = 'ending';
    st.title = lovelaceTitle(st);
    const m = laceMetrics(st);
    const ttl = st.title;
    mount((root) => {
      root.className = 'screen la ending t-' + ttl;
      root.innerHTML =
        '<div class="endscroll">' +
          '<div class="endkick">' + z('endKick') + '</div>' +
          '<h2 class="endt">' + z('tt_' + ttl) + '</h2>' +
          '<p class="ends">' + z('ts_' + ttl) + '</p>' +
          metricsHTML(m) +
          '<div class="corebox">「' + z('core') + '」</div>' +
          '<details class="histnote"><summary>' + z('histT') + '</summary>' +
            '<p>' + z('h1') + '</p><p>' + z('h2') + '</p><p>' + z('h3') + '</p><p>' + z('h4') + '</p><p>' + z('h5') + '</p></details>' +
        '</div>' +
        '<div class="artbtns">' +
          '<button class="btn dark sm" id="save">' + z('share') + '</button>' +
          '<button class="btn gold sm" id="keep">' + z('keep') + '</button>' +
        '</div>' +
        '<div class="artbtns" style="padding-top:0">' +
          '<button class="btn dark sm" id="retry">' + z('retry') + '</button>' +
          '<button class="btn dark sm" id="home">' + z('home') + '</button>' +
        '</div>';
      bar(root, z('bar'), { dark: true });
      const c = document.createElement('canvas'); c.width = 900; c.height = 1200;
      drawShareCard(c, m);
      let kept = false;
      const keep = () => { if (kept) return true; kept = true; return !!saveArtifact(c, { ep: 'lovelace', title: z('artT'), sub: z('artS') }); };
      $('#save', root).addEventListener('click', () => downloadCanvas(c, 'history-traveler-lovelace.png'));
      $('#keep', root).addEventListener('click', (ev) => { if (keep()) { A.bell(); toast(z('saved')); } ev.currentTarget.disabled = true; ev.currentTarget.textContent = z('kept'); });
      $('#home', root).addEventListener('click', () => { keep(); nav.home(); });
      $('#retry', root).addEventListener('click', () => startLovelace());
    });
    APP.driver = { home: () => nav.home(), restart: () => startLovelace() };
  }

  function metricsHTML(m) {
    const rows = [['order', 'mOrder'], ['trace', 'mTrace'], ['debug', 'mDebug'], ['imag', 'mImag']];
    return '<div class="lmetrics">' + rows.map(([k, lbl]) =>
      '<div class="lm"><span class="l">' + z(lbl) + '</span><div class="mb"><i style="width:' + m[k].toFixed(0) + '%"></i></div></div>').join('') + '</div>';
  }

  /* --------------------------------------------------- imagination art */
  function drawImIcon(c, kind) {
    const x = c.getContext('2d'); x.clearRect(0, 0, 110, 64);
    x.fillStyle = '#141a2c'; x.fillRect(0, 0, 110, 64);
    x.strokeStyle = '#8f7fd8'; x.fillStyle = '#c9a24b'; x.lineWidth = 1.5;
    if (kind === 'music') {
      x.strokeStyle = 'rgba(143,127,216,.6)';
      for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(10, 16 + i * 10); x.lineTo(100, 16 + i * 10); x.stroke(); }
      [[24, 36], [44, 26], [64, 46], [84, 30]].forEach(([nx, ny]) => { x.beginPath(); x.ellipse(nx, ny, 5, 3.5, -0.3, 0, 7); x.fill(); });
    } else if (kind === 'pattern') {
      for (let r = 0; r < 4; r++) for (let col = 0; col < 7; col++) { x.fillStyle = (r + col) % 2 ? '#c9a24b' : '#8f7fd8'; x.fillRect(12 + col * 12, 10 + r * 11, 9, 9); }
    } else {
      x.fillStyle = '#c9a24b'; x.font = '18px Georgia,serif'; x.textAlign = 'center';
      'ABCD'.split('').forEach((ch, i) => x.fillText(ch, 24 + i * 20, 40));
      x.strokeStyle = 'rgba(143,127,216,.7)'; x.beginPath(); x.moveTo(16, 50); x.lineTo(96, 50); x.stroke();
    }
  }
  function drawProjection(c, kind) {
    const x = c.getContext('2d'); const W = 320, H = 120; x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(60,40,110,.5)'); g.addColorStop(1, 'rgba(20,16,40,.9)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#a99be8'; x.fillStyle = '#e2c07a';
    if (kind === 'music') {
      for (let i = 0; i < 5; i++) { x.globalAlpha = 0.4; x.beginPath(); x.moveTo(14, 24 + i * 16); x.lineTo(W - 14, 24 + i * 16); x.stroke(); }
      x.globalAlpha = 1;
      for (let i = 0; i < 12; i++) { const nx = 24 + i * 24, ny = 30 + ((i * 5) % 5) * 15; x.beginPath(); x.ellipse(nx, ny, 5, 3.6, -0.3, 0, 7); x.fill(); }
    } else if (kind === 'pattern') {
      for (let r = 0; r < 5; r++) for (let col = 0; col < 13; col++) { x.globalAlpha = 0.85; x.fillStyle = ((r * 2 + col) % 3 === 0) ? '#c9a24b' : ((r + col) % 2 ? '#8f7fd8' : '#3c6096'); x.fillRect(12 + col * 23, 10 + r * 20, 18, 16); }
      x.globalAlpha = 1;
    } else {
      x.font = '22px Georgia,serif'; x.textAlign = 'center';
      const seq = 'ADA → BEB → CFC';
      x.fillText(seq, W / 2, 50); x.globalAlpha = 0.6; x.strokeStyle = '#a99be8';
      x.beginPath(); x.moveTo(30, 70); x.lineTo(W - 30, 70); x.stroke(); x.globalAlpha = 1;
      x.font = '14px Georgia,serif'; x.fillStyle = '#a99be8'; x.fillText('f(x) = next letter', W / 2, 96);
    }
  }

  function drawShareCard(c, m) {
    const x = c.getContext('2d'); const W = c.width, H = c.height;
    const serif = '"Songti SC","STSong","SimSun",serif', lat = 'Georgia,serif';
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#15202a'); g.addColorStop(1, '#0c1016');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(201,162,75,.3)'; x.lineWidth = 2; x.strokeRect(34, 34, W - 68, H - 68);
    x.fillStyle = '#e2c07a'; x.font = '46px ' + serif; x.textBaseline = 'alphabetic';
    x.fillText(z('shareTitle'), 66, 130);
    x.fillStyle = 'rgba(201,162,75,.7)'; x.font = '15px ' + lat;
    x.fillText('ADA LOVELACE · LONDON · 1843', 68, 164);
    // punch-card motif
    x.save(); x.translate(66, 220);
    for (let r = 0; r < 4; r++) for (let col = 0; col < 18; col++) {
      const on = ((r * 3 + col * 2) % 5) < 2;
      x.fillStyle = on ? '#c9a24b' : 'rgba(201,162,75,.12)';
      x.fillRect(col * 42, r * 42, 26, 26);
    }
    x.restore();
    // title + metrics
    x.fillStyle = '#f1e7d0'; x.font = '34px ' + serif; x.fillText(z('tt_' + st.title), 66, 470);
    const rows = [['mOrder', m.order], ['mTrace', m.trace], ['mDebug', m.debug], ['mImag', m.imag]];
    let y = 540;
    rows.forEach(([lbl, v]) => {
      x.fillStyle = 'rgba(238,226,201,.7)'; x.font = '20px ' + serif; x.textAlign = 'left'; x.fillText(z(lbl), 70, y);
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(280, y - 16, 500, 12);
      x.fillStyle = '#c9a24b'; x.fillRect(280, y - 16, 500 * v / 100, 12);
      y += 42;
    });
    x.fillStyle = 'rgba(238,226,201,.8)'; x.font = '22px ' + serif; x.textAlign = 'left';
    wrap(x, z('shareLine', st.corr, st.imagKind || 'music'), 70, y + 20, W - 140, 34);
    // seal
    const sz = 74, sx = W - 150, sy = H - 150;
    x.fillStyle = '#ac4230'; x.fillRect(sx, sy, sz, sz);
    x.fillStyle = 'rgba(246,232,212,.94)'; x.font = '33px ' + serif; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('旅', sx + sz / 2, sy + sz * 0.3); x.fillText('人', sx + sz / 2, sy + sz * 0.72);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillStyle = 'rgba(201,162,75,.6)'; x.font = '18px ' + lat;
    x.fillText('HISTORY TRAVELER · 历史旅人', 70, H - 70);
  }
  function wrap(x, text, px, py, maxw, lh) {
    const words = String(text).split('');
    let line = '', yy = py;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i];
      if (x.measureText(test).width > maxw && line) { x.fillText(line, px, yy); line = words[i]; yy += lh; }
      else line = test;
    }
    if (line) x.fillText(line, px, yy);
  }
}

/* ------------------------------------------------------------ shelf thumb */
export function drawLaceThumb(c) {
  const x = c.getContext('2d'); const W = c.width, H = c.height;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2630'); g.addColorStop(1, '#0c1016');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // punch card with holes
  x.save(); x.translate(W * 0.5, H * 0.5); x.rotate(-0.06);
  x.fillStyle = '#e9dcbe';
  x.beginPath();
  const cw = W * 0.56, ch = H * 0.42;
  x.moveTo(-cw / 2 + 10, -ch / 2); x.lineTo(cw / 2, -ch / 2); x.lineTo(cw / 2, ch / 2); x.lineTo(-cw / 2, ch / 2); x.lineTo(-cw / 2, -ch / 2 + 10); x.closePath(); x.fill();
  x.fillStyle = '#1a1206';
  for (let r = 0; r < 3; r++) for (let col = 0; col < 6; col++) { if (((r * 2 + col * 3) % 5) < 2) { x.beginPath(); x.arc(-cw / 2 + 14 + col * (cw / 6.5), -ch / 2 + 14 + r * (ch / 3.4), W * 0.018, 0, 7); x.fill(); } }
  x.restore();
  // brass gear corner
  x.save(); x.translate(W * 0.80, H * 0.80); x.strokeStyle = '#c9a24b'; x.lineWidth = 2;
  x.beginPath(); for (let a = 0; a < 10; a++) { const an = a / 10 * 7; x.lineTo(Math.cos(an) * W * 0.11, Math.sin(an) * W * 0.11); } x.closePath(); x.stroke();
  x.restore();
}
