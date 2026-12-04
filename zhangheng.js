// 历史旅人 · 第三集 — 张衡 · 龙口落下 / Zhang Heng · The Falling Pearl, Luoyang c. 132 CE
//
// The instrument tells you that something has already happened far away. It does not
// predict anything: by the time a mouth opens, the ground has already moved.
//
// Level the tripod → sort three local disturbances → find the one empty mouth →
// read the bearing and decide whether to send a memorial → a courier settles it.

import { S, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav, t } from './core.js';

export const ZHANG_YEAR = 132;
export const PERFECT = 7;            // 西北 — 陇西 lies to the north-west of Luoyang

const DIRS = [
  { zh: '北', en: 'N' }, { zh: '东北', en: 'NE' }, { zh: '东', en: 'E' }, { zh: '东南', en: 'SE' },
  { zh: '南', en: 'S' }, { zh: '西南', en: 'SW' }, { zh: '西', en: 'W' }, { zh: '西北', en: 'NW' },
];
const dname = (i) => (S.lang === 'en' ? DIRS[i].en : DIRS[i].zh);

/* ------------------------------------------------------------------ text */

const ZT = {
  zh: {
    title: '张衡 · 龙口落下',
    sub: '洛阳，阳嘉元年。八条龙，八只蟾蜀，一个你听不见的远方。',
    bar: '张衡 · 132',
    t1: '调平',
    p1: '地动仪立在台基上。先把三条腿调平——让悬锤落进中间那个圈。哪只腿偏高，那只旁边会标出来。',
    k1: '左前', k2: '右前', k3: '后',
    kHigh: '↑ 偏高', kLow: '↓ 偏低', kOk: '✓ 平',
    cue0: '悬锤在偏。',
    cue1: '快了。稳住它。',
    cue2: '平了。别动。',
    b1: '校准完成',
    evHead: (n) => '第 ' + n + ' 次响动',
    evLead: '有响动。看住龙首。',
    evTap: '点任一龙首，看它的振动记录。',
    evFoot: '方位与长短，是唯一的凭据。',
    readDurLong: '数息',
    readDurShort: '一瞬',
    read: (d, r, dur) => '<b>' + d + '</b> · 波纹 ' + r + ' 道 · ' + dur,
    recBtn: '记下',
    ignBtn: '忽略',
    fHead: '龙口',
    fLead: '尊身振了一下，声音很短。',
    fTap: '哪一龙吐了珠？点它。',
    fWrong: '口中还有珠。',
    fRight: '空口。蟾蜀衔住了。',
    fFoot: '一龙发机，而七首不动。',
    fGo: '寻其方面',
    rHead: '奔报',
    rLead: '震在何方？',
    rSub: '寻其方面，乃知震之所在。',
    rFoot: '先指出方位。',
    send: '上奔',
    hold: '不奔',
    mHead: '五日之后',
    mQuote: '「尝一龙机发而地不觉动，京师学者咸怪其无征。后数日驿至，果地震陇西，于是皆服其妙。」',
    mSrc: '《后汉书 · 张衡传》',
    mOkIn: '你报的方位对了，也上了奔。陇西在洛阳西北——驿使一到，满朝都说这器灵。',
    mOkOut: '方位对了，你没有上奔。驿使走后，这一页还在你手里。',
    mBadIn: (d) => '你报的是' + d + '。陇西在西北——器没骗你，是读数上错了那么一格。',
    mBadOut: (d) => '你报的是' + d + '，也没上奔。五日之后驿使自陇西来，山摇地动，你已错过。',
    take: '取下这一页',
    kept: '已收进手记',
    artT: '龙口落下',
    artS: '你的手记 · 洛阳 132',
    origin: '这器的来历',
    sGrade: (g, v) => '评级 ' + g + ' · ' + v,
    rTitle: '阳嘉元年，他造了这台器。',
    r1: '《后汉书》说：以精铜铸成，员径八尺，形似酒尊，中有都柱，倦行八道；外有八龙，首衔铜丸，下有蟾蜀，张口承之。',
    r2: '如有地动，尊则振，龙机发而吐丸，蟾蜀衔之。虽一龙发机，而七首不动，寻其方面，乃知震之所在。',
    r3: '它不是预测。龙口张开的时候，几百里外的地已经动过了。它比快马先到，这就是它的全部本事。',
    r4: '今天洛阳的台基上已经看不到它。你手里的这一页，是你自己调平、自己筛掉噪声、自己读数得来的。',
    evT: '史实边界',
    ev1: '原器已不存，所有存世图像都是后人复原。「员径八尺」的尺寸、内部「都柱」「倦行八道」的具体构造，至今没有定论。游戏里的三个旋钮、八龙方位与驿使天数，是为了能玩而做的推演。',
    rightMark: '忽略',
    wrongMark: '误记',
  },
  en: {
    title: 'Zhang Heng · The Falling Pearl',
    sub: 'Luoyang, first year of Yangjia. Eight dragons, eight toads, and a distance you cannot hear.',
    bar: 'ZHANG HENG · 132',
    t1: 'Level it',
    p1: 'The instrument stands on its platform. Level the three feet until the plumb sits inside the ring. Each foot shows whether it is high or low.',
    k1: 'front L', k2: 'front R', k3: 'back',
    kHigh: '↑ high', kLow: '↓ low', kOk: '✓ level',
    cue0: 'The plumb is off.',
    cue1: 'Nearly. Hold it.',
    cue2: 'Level. Do not move.',
    b1: 'Set it',
    evHead: (n) => 'Disturbance ' + n,
    evLead: 'Something moved. Watch the mouths.',
    evTap: 'Tap any dragon to read its record.',
    evFoot: 'Bearing and duration are the only evidence.',
    readDurLong: 'long',
    readDurShort: 'an instant',
    read: (d, r, dur) => '<b>' + d + '</b> · ' + r + ' ripples · ' + dur,
    recBtn: 'Write it down',
    ignBtn: 'Let it go',
    fHead: 'The mouth',
    fLead: 'The vessel knocked once. The sound was short.',
    fTap: 'Which dragon let its pearl fall? Tap it.',
    fWrong: 'Its pearl is still in the mouth.',
    fRight: 'Empty. The toad has it.',
    fFoot: 'One mouth opened. Seven did not.',
    fGo: 'Read the bearing',
    rHead: 'The memorial',
    rLead: 'Where did the ground move?',
    rSub: 'Seek its bearing, and you know where the shock was.',
    rFoot: 'Choose a bearing first.',
    send: 'Send the memorial',
    hold: 'Say nothing',
    mHead: 'Five days later',
    mQuote: '“Once a dragon fired while no one felt the ground move; the scholars of the capital called it empty. A few days later a courier arrived: there had been an earthquake in Longxi. Then they believed.”',
    mSrc: 'Book of the Later Han · Life of Zhang Heng',
    mOkIn: 'You read the bearing right and sent word. Longxi lies north-west of Luoyang — when the courier came, the court called the vessel divine.',
    mOkOut: 'You read the bearing right but sent nothing. After the courier left, the page was still in your hand.',
    mBadIn: (d) => 'You reported ' + d + '. Longxi lies north-west — the vessel did not lie to you; you were one notch off the dial.',
    mBadOut: (d) => 'You reported ' + d + ' and said nothing. Five days later the courier came from Longxi, where the hills had shaken, and you had already let it pass.',
    take: 'Take this page',
    kept: 'Kept in notebook',
    artT: 'The Falling Pearl',
    artS: 'Your notebook · Luoyang 132',
    origin: 'The history',
    sGrade: (g, v) => 'Grade ' + g + ' · ' + v,
    rTitle: 'In the first year of Yangjia, he built the vessel.',
    r1: 'The Book of the Later Han describes it: cast in fine bronze, eight chi across, shaped like a wine vessel, with a central pillar and eight channels; eight dragons outside, each holding a bronze ball, and eight toads below with open mouths.',
    r2: 'When the ground moved, the vessel shook, a mechanism released, and a ball fell into a toad’s mouth. One mouth opened; seven stayed still. Read the bearing, and you knew where the shock had been.',
    r3: 'It did not predict. By the time a mouth opened, the ground hundreds of li away had already moved. It only outran the horses — that was the whole of its power.',
    r4: 'The instrument is gone from the platform now. This page is what you levelled, filtered and read yourself.',
    evT: 'Where the record ends',
    ev1: 'The original is lost; every surviving image is a later reconstruction. The eight-chi diameter and the inner pillar and channels are still disputed. The three levelling screws, the bearings and the courier’s timing here are reconstruction to make it playable.',
    rightMark: 'let go',
    wrongMark: 'wrong',
  },
};

export const zhangText = (k, ...a) => {
  const tab = ZT[S.lang] || ZT.zh;
  const v = tab[k] != null ? tab[k] : ZT.zh[k];
  return typeof v === 'function' ? v(...a) : (v == null ? k : v);
};
const z = zhangText;

/* -------------------------------------------------------------- geometry */

const CX = 160, CY = 236, RX = 84, RY = 20;   // the dragon ring
const DROP = 58;                             // pearl falls straight down into its toad

function ringPos(i, dy) {
  const a = -Math.PI / 2 + i * Math.PI / 4;
  return {
    x: CX + Math.cos(a) * RX,
    y: CY + Math.sin(a) * RY + (dy || 0),
    rot: Math.atan2(Math.sin(a) * RY, Math.cos(a) * RX) * 180 / Math.PI,
    a,
  };
}
const toadPos = (i) => ringPos(i, DROP + 8);

const HEAD = 'M -17,-10 Q -3,-14 11,-9 L 21,-4 L 20,3 L 11,6 Q -3,12 -17,9 Q -21,0 -17,-10 Z';
const TOAD = 'M -16,6 Q -18,-3 -8,-6 Q 0,-10 8,-6 Q 18,-3 16,6 Q 7,11 0,11 Q -7,11 -16,6 Z';

function toadGroup(i, opt, front) {
  const p = toadPos(i);
  const lit = opt.litToad === i;
  return '<g' + (front ? ' class="fronttoad"' : '') + ' transform="translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')">' +
    '<path class="toad' + (lit ? ' lit' : '') + '" d="' + TOAD + '"/>' +
    '<ellipse cx="0" cy="-4" rx="5.4" ry="2.2" fill="rgba(0,0,0,.65)"/>' +
    '<circle class="seated' + (lit ? ' on' : '') + '" cy="-2" r="3"/>' +
    '</g>';
}

function vesselSVG(o) {
  const opt = o || {};
  const pick = !!opt.pick;
  let s = '<svg class="vessel" viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg">';
  s += '<defs>' +
    '<linearGradient id="zvb" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="#7a5f2e"/><stop offset=".55" stop-color="#4c3a1c"/><stop offset="1" stop-color="#2e2310"/>' +
    '</linearGradient>' +
    '<radialGradient id="zvl" cx=".35" cy=".28" r=".82">' +
    '<stop offset="0" stop-color="#8d6f38"/><stop offset="1" stop-color="#3b2d14"/>' +
    '</radialGradient>' +
    '</defs>';

  s += '<ellipse cx="160" cy="316" rx="132" ry="40" fill="#16130d" stroke="#33291a" stroke-width="1"/>';
  s += '<ellipse cx="160" cy="312" rx="118" ry="30" fill="#1d1911"/>';

  for (let i = 0; i < 8; i++) s += toadGroup(i, opt, false);

  s += '<g id="vtilt">';
  s += '<path class="body" d="M104 236 Q160 186 216 236 Z" fill="url(#zvl)"/>';
  s += '<path class="body" d="M96 236 L224 236 L214 300 Q160 313 106 300 Z" fill="url(#zvb)"/>';
  s += '<ellipse cx="160" cy="236" rx="64" ry="13" class="rim"/>';
  s += '<ellipse cx="160" cy="236" rx="50" ry="9" fill="rgba(0,0,0,.45)"/>';
  s += '<path d="M110 276 Q160 288 210 276" fill="none" stroke="rgba(226,192,122,.2)" stroke-width="1.3"/>';

  for (let i = 0; i < 8; i++) {
    const p = ringPos(i, 0);
    const lit = opt.litHead === i;
    s += '<g class="drg' + (pick ? ' pick' : '') + (lit ? ' lit' : '') + '" data-i="' + i + '" ' +
      'transform="translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ') rotate(' + p.rot.toFixed(1) + ')">' +
      '<path class="ripple" d="M0,0 m-20,0 a 20,20 0 1,0 40,0 a 20,20 0 1,0 -40,0"/>' +
      '<path class="horn" d="M -6,-9 L -12,-18 L -1,-12"/>' +
      '<path class="head" d="' + HEAD + '"/>' +
      '<path class="jaw" d="M 11,5 Q 19,6 21,2"/>' +
      '<circle class="eye" cx="4" cy="-3" r="1.7"/>' +
      '</g>';
  }
  s += '</g>';

  // every mouth holds a pearl until one falls
  for (let i = 0; i < 8; i++) {
    if (opt.fallAt === i) continue;
    const p = ringPos(i, 0);
    s += '<circle class="pearl" cx="' + p.x.toFixed(1) + '" cy="' + (p.y + 12).toFixed(1) + '" r="3.4"/>';
  }

  // the toad that catches it is redrawn in front, so the vessel never hides it
  if (opt.front != null) {
    s += '<g class="catch" style="opacity:0;transition:opacity .4s ease">' + toadGroup(opt.front, { litToad: opt.front }, true) + '</g>';
  }

  if (opt.pendulum) {
    s += '<g id="bob"><line class="plumb" x1="160" y1="204" x2="160" y2="242"/>' +
      '<circle class="bob" cx="160" cy="246" r="5.5"/></g>';
    s += '<circle id="zone" class="zone" cx="160" cy="246" r="20"/>';
  }

  return s + '</svg>';
}

function compassSVG(sel) {
  const R = 112;
  let s = '<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg">';
  s += '<circle cx="150" cy="150" r="132" fill="none" stroke="rgba(201,162,75,.16)"/>';
  s += '<circle cx="150" cy="150" r="74" fill="none" stroke="rgba(201,162,75,.1)"/>';
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4;
    const x = 150 + Math.cos(a) * R, y = 150 + Math.sin(a) * R;
    s += '<g class="zd' + (sel === i ? ' sel' : '') + '" data-i="' + i + '">' +
      '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="25"/>' +
      '<text x="' + x.toFixed(1) + '" y="' + (y + 5).toFixed(1) + '">' + dname(i) + '</text></g>';
  }
  s += '<text x="150" y="146" text-anchor="middle" font-size="10" fill="rgba(238,226,201,.38)" font-family="Georgia,serif" letter-spacing="2">LUOYANG</text>';
  s += '<text x="150" y="162" text-anchor="middle" font-size="8" fill="rgba(238,226,201,.26)" font-family="Georgia,serif">c. 132 CE</text>';
  return s + '</svg>';
}

/* ------------------------------------------------------------- thumbnail */

export function drawZhangThumb(c) {
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.fillStyle = '#0a0d12'; x.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.56, R = W * 0.30;
  x.strokeStyle = 'rgba(201,162,75,.35)'; x.lineWidth = 1;
  x.beginPath(); x.ellipse(cx, cy, R, R * 0.30, 0, 0, 7); x.stroke();
  x.fillStyle = '#4c3a1c';
  x.beginPath(); x.ellipse(cx, cy - R * 0.05, R * 0.62, R * 0.30, 0, 0, 7); x.fill();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4;
    const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R * 0.30;
    x.fillStyle = i === PERFECT ? '#d8b169' : '#8a6a35';
    x.beginPath(); x.arc(px, py, W * 0.045, 0, 7); x.fill();
  }
  const a = -Math.PI / 2 + PERFECT * Math.PI / 4;
  x.fillStyle = '#e8c887';
  x.beginPath(); x.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.30 + W * 0.13, W * 0.026, 0, 7); x.fill();
}

/* ---------------------------------------------------------------- episode */

const EVENTS = [
  { order: [4, 3, 5, 2, 6, 1, 7, 0], ripple: 2, long: false, peak: 0.5 },
  { order: [2], ripple: 1, long: false, peak: 0.95 },
  { order: [0, 1, 2, 3, 4, 5, 6, 7], ripple: 2, long: false, peak: 1 },
];

const CORNERS = [Math.PI / 2, Math.PI / 2 + 2 * Math.PI / 3, Math.PI / 2 + 4 * Math.PI / 3];
const BIAS = [0.62, 0.41, 0.55];
const GAIN = [0.82, 1.0, 1.18];

function clack() { A.noiseHit(0.09, 850, 1.3, 0.1); A.tone(150, 0.16, 'square', 0.03, 90); }
function bronze(g) {
  A.tone(392, 1.1, 'triangle', 0.045 * (g || 1));
  A.tone(587, 0.8, 'sine', 0.02 * (g || 1));
  A.tone(784, 0.5, 'sine', 0.008 * (g || 1));
}
function soft() { A.noiseHit(0.07, 1400, 1.6, 0.03); }

export function startZhangHeng() {
  APP.screen = 'zhangheng';
  const st = {
    stage: 'level',
    h: BIAS.map((b) => Math.min(1, Math.max(0, b + (Math.random() - 0.5) * 0.52))),
    align: 0.5, ev: 0, rec: [], fired: PERFECT,
    dir: null, submit: null, score: 0, grade: '丙',
  };

  levelStage();

  function tiltVec() {
    let x = 0, y = 0;
    for (let i = 0; i < 3; i++) {
      const d = (st.h[i] - BIAS[i]) * GAIN[i];
      x += Math.cos(CORNERS[i]) * d;
      y += Math.sin(CORNERS[i]) * d;
    }
    return { x: x * 168, y: y * 168 };
  }

  // How much each foot contributes to the current tilt: a positive value means raising
  // this foot would worsen it (it is already too high). Used for the per-foot hint.
  function footError(i) {
    const v = tiltVec();
    const ux = Math.cos(CORNERS[i]) * GAIN[i], uy = Math.sin(CORNERS[i]) * GAIN[i];
    return (v.x * ux + v.y * uy);   // >0 → this foot is high, <0 → low
  }

  /* ---------------------------------------------------------- stage 1 */
  function levelStage() {
    st.stage = 'level';
    let raf = 0, stable = 0, last = 0, finished = false;

    const el = mount((root) => {
      root.className = 'screen zh';
      root.innerHTML =
        '<div class="zh-head"><div class="kicker">LUOYANG · c. 132 CE</div>' +
        '<h2 class="zh-t">' + z('t1') + '</h2><p class="zh-p">' + z('p1') + '</p></div>' +
        '<div class="zh-stage" id="stg">' + vesselSVG({ pendulum: true }) + '</div>' +
        '<div class="zh-knobs" id="knobs">' +
          [0, 1, 2].map((i) =>
            '<div class="knob" data-i="' + i + '"><div class="ktrack"><div class="kthumb"></div></div>' +
            '<span>' + z('k' + (i + 1)) + '</span><div class="kdir" data-dir="' + i + '"></div></div>').join('') +
        '</div>' +
        '<div class="zh-meter"><i id="mt"></i></div>' +
        '<div class="zh-cue" id="cue">' + z('cue0') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('b1') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });

    const stg = $('#stg', el), cue = $('#cue', el), go = $('#go', el), mt = $('#mt', el);
    const vt = $('#vtilt', stg), bob = $('#bob', stg), zone = $('#zone', stg);
    const dirEls = [0, 1, 2].map((i) => el.querySelector('.kdir[data-dir="' + i + '"]'));

    function paint() {
      const v = tiltVec();
      const mag = Math.hypot(v.x, v.y);
      if (vt) vt.setAttribute('transform', 'translate(' + (v.x * 0.2).toFixed(2) + ',' + (v.y * 0.2).toFixed(2) + ')');
      if (bob) bob.setAttribute('transform', 'translate(' + (-v.x * 0.6).toFixed(2) + ',' + (-v.y * 0.6).toFixed(2) + ')');
      const ok = mag < 20;
      if (zone) zone.classList.toggle('ok', ok);
      if (mt) mt.style.width = Math.max(0, Math.min(100, 100 - (mag / 168) * 100)) + '%';
      // per-foot hint (QA P0): tell the player which screw is high or low
      for (let i = 0; i < 3; i++) {
        const e = footError(i);
        const d = dirEls[i];
        if (!d) continue;
        if (ok) { d.textContent = z('kOk'); d.classList.add('ok'); }
        else { d.textContent = e > 6 ? z('kHigh') : e < -6 ? z('kLow') : z('kOk'); d.classList.toggle('ok', Math.abs(e) <= 6); }
      }
      return { mag, ok };
    }

    el.querySelectorAll('.knob').forEach((k) => {
      const i = Number(k.dataset.i), thumb = $('.kthumb', k);
      const place = () => { thumb.style.top = ((1 - st.h[i]) * 54 + 2) + 'px'; };
      place();
      let drag = false, ly = 0;
      k.addEventListener('pointerdown', (e) => {
        drag = true; ly = e.clientY;
        k.classList.add('glowing');
        try { k.setPointerCapture(e.pointerId); } catch (err) {}
        A.tone(220, 0.05, 'square', 0.012);
      });
      k.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dy = e.clientY - ly;
        ly = e.clientY;
        st.h[i] = Math.min(1, Math.max(0, st.h[i] - dy / 54));
        place();
      });
      const up = () => { drag = false; k.classList.remove('glowing'); };
      k.addEventListener('pointerup', up);
      k.addEventListener('pointercancel', up);
    });

    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      const r = paint();
      st.align = Math.max(0, Math.min(1, 1 - r.mag / 168));
      bronze(1);
      go.disabled = false;
      setTimeout(() => { if (el.isConnected) toDisturb(); }, 640);
    }

    go.addEventListener('click', () => {
      A.boot();
      const r = paint();
      st.align = Math.max(0, Math.min(1, 1 - r.mag / 168));
      toDisturb();
    });

    function loop(ts) {
      if (!el.isConnected || finished) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      const r = paint();
      if (r.ok) {
        stable += dt;
        if (stable > 0.35) cue.textContent = z('cue1');
        if (stable > 0.75) cue.textContent = z('cue2');
        if (stable > 1.25) { finish(); return; }
      } else {
        stable = 0;
        cue.textContent = z('cue0');
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    APP.driver = {
      level: (a) => {
        const quality = Number.isFinite(a.align) ? Math.max(0, Math.min(1, a.align)) : 1;
        for (let k = 0; k < 40; k++) {
          const v = tiltVec();
          const m2 = v.x * v.x + v.y * v.y;
          if (m2 < 0.01) break;
          for (let i = 0; i < 3; i++) {
            const ux = Math.cos(CORNERS[i]) * GAIN[i], uy = Math.sin(CORNERS[i]) * GAIN[i];
            const step = (v.x * ux + v.y * uy) / m2;
            st.h[i] = Math.min(1, Math.max(0, st.h[i] - step * 0.35 * (0.4 + quality)));
          }
        }
        const r = paint();
        st.align = Math.max(0, Math.min(1, 1 - r.mag / 168));
        if (el.isConnected) toDisturb();
      },
    };
  }

  /* ---------------------------------------------------------- stage 2 */
  function toDisturb() {
    st.stage = 'disturb';
    const ev = EVENTS[st.ev];
    if (!ev) return toFind();
    let picked = false;

    const el = mount((root) => {
      root.className = 'screen zh';
      root.innerHTML =
        '<div class="zh-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="zh-t">' + z('evHead', st.ev + 1) + ' / 3</h2>' +
        '<p class="zh-p">' + z('evLead') + '</p></div>' +
        '<div class="zh-stage" id="stg">' + vesselSVG({ pick: true }) + '</div>' +
        '<div class="zh-read" id="read">' + z('evTap') + '</div>' +
        '<div class="zh-acts">' +
          '<button class="btn ghost" id="ign" style="border-color:rgba(238,226,201,.35);color:var(--paper)">' + z('ignBtn') + '</button>' +
          '<button class="btn gold" id="rec">' + z('recBtn') + '</button>' +
        '</div>' +
        '<div class="footpad" style="padding-top:10px"><div class="zh-cue">' + z('evFoot') + '</div></div>';
      bar(root, z('bar'), { dark: true });
    });

    const stg = $('#stg', el), read = $('#read', el);

    setTimeout(() => {
      if (!el.isConnected) return;
      stg.classList.add('shake');
      setTimeout(() => stg.classList.remove('shake'), 340);
      ev.order.forEach((i, k) => {
        setTimeout(() => {
          if (!el.isConnected) return;
          const g = stg.querySelector('.drg[data-i="' + i + '"]');
          if (!g) return;
          const rip = g.querySelector('.ripple');
          if (rip) { rip.classList.remove('go'); void rip.getBoundingClientRect(); rip.classList.add('go'); }
          g.classList.add('lit');
          setTimeout(() => g.classList.remove('lit'), 240);
          if (k === 0) bronze(0.7 * ev.peak); else soft();
        }, 420 + k * 105);
      });
    }, 520);

    stg.addEventListener('click', (e) => {
      const g = e.target.closest('.drg');
      if (!g) return;
      A.tone(520, 0.08, 'sine', 0.02);
      read.innerHTML = z('read', dname(Number(g.dataset.i)), ev.ripple, ev.long ? z('readDurLong') : z('readDurShort'));
    });

    const commit = (choice) => {
      if (picked) return;
      picked = true;
      st.rec.push(choice);
      A.paper();
      st.ev += 1;
      if (st.ev >= EVENTS.length) toFind(); else toDisturb();
    };
    $('#ign', el).addEventListener('click', () => commit('ignore'));
    $('#rec', el).addEventListener('click', () => commit('record'));

    APP.driver = { disturb: (a) => commit(a.choice === 'record' ? 'record' : 'ignore') };
  }

  /* ---------------------------------------------------------- stage 3 */
  function toFind() {
    st.stage = 'find';
    let found = false;

    const el = mount((root) => {
      root.className = 'screen zh';
      root.innerHTML =
        '<div class="zh-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="zh-t">' + z('fHead') + '</h2><p class="zh-p">' + z('fLead') + '</p></div>' +
        '<div class="zh-stage" id="stg">' +
          vesselSVG({ pick: true, fallAt: st.fired, front: st.fired }) +
        '</div>' +
        '<div class="zh-read" id="read">' + z('fTap') + '</div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('fGo') + '</button>' +
        '<div class="zh-cue">' + z('fFoot') + '</div></div>';
      bar(root, z('bar'), { dark: true });
    });

    const stg = $('#stg', el);
    const svgEl = stg.querySelector('svg');
    const read = $('#read', el), go = $('#go', el);
    const fireG = stg.querySelector('.drg[data-i="' + st.fired + '"]');
    const catchG = stg.querySelector('.catch');
    const p = ringPos(st.fired, 0);

    // the pearl leaves the mouth early and lands quickly: miss it and you must search
    const pearl = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pearl.setAttribute('class', 'pearl');
    pearl.setAttribute('cx', p.x.toFixed(1));
    pearl.setAttribute('cy', (p.y + 12).toFixed(1));
    pearl.setAttribute('r', '3.6');
    pearl.style.transition = 'transform .8s cubic-bezier(.55,0,.8,.45), opacity .3s';
    if (svgEl) svgEl.appendChild(pearl);

    setTimeout(() => {
      if (!el.isConnected) return;
      stg.classList.add('shake');
      setTimeout(() => stg.classList.remove('shake'), 300);
      if (fireG) fireG.classList.add('lit');
      bronze(0.85);
      setTimeout(() => {
        if (!el.isConnected) return;
        pearl.style.transform = 'translateY(' + DROP + 'px)';
        clack();
        setTimeout(() => {
          if (!el.isConnected) return;
          pearl.style.opacity = '0';
          if (catchG) catchG.style.opacity = '1';
          if (fireG) fireG.classList.remove('lit');
        }, 820);
      }, 380);
    }, 700);

    stg.addEventListener('click', (e) => {
      const g = e.target.closest('.drg');
      if (!g || g.closest('.drg') !== g) return;
      const i = Number(g.dataset.i);
      if (i === st.fired) {
        if (found) return;
        found = true;
        bronze(1);
        g.classList.add('lit');
        read.innerHTML = '<b>' + dname(i) + '</b> · ' + z('fRight');
        go.disabled = false;
      } else {
        soft();
        read.innerHTML = '<b>' + dname(i) + '</b> · ' + z('fWrong');
      }
    });
    go.addEventListener('click', () => { if (found) toReport(); });

    APP.driver = {
      find: (a) => { if (Number(a.dragon) === st.fired && !found) { found = true; go.disabled = false; toReport(); } },
    };
  }

  /* ---------------------------------------------------------- stage 4 */
  function toReport() {
    st.stage = 'report';
    let dir = null;

    const el = mount((root) => {
      root.className = 'screen zh';
      root.innerHTML =
        '<div class="zh-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="zh-t">' + z('rLead') + '</h2><p class="zh-p">' + z('rSub') + '</p></div>' +
        '<div class="zh-stage"><div class="compass" id="cmp">' + compassSVG(null) + '</div></div>' +
        '<div class="zh-acts" id="acts" style="opacity:.32;pointer-events:none">' +
          '<button class="btn ghost" id="hold" style="border-color:rgba(238,226,201,.35);color:var(--paper)">' + z('hold') + '</button>' +
          '<button class="btn gold" id="send">' + z('send') + '</button>' +
        '</div>' +
        '<div class="footpad"><div class="zh-cue" id="cue">' + z('rFoot') + '</div></div>';
      bar(root, z('bar'), { dark: true });
    });

    const cmp = $('#cmp', el), acts = $('#acts', el), cue = $('#cue', el);
    cmp.addEventListener('click', (e) => {
      const g = e.target.closest('.zd');
      if (!g) return;
      A.click();
      dir = Number(g.dataset.i);
      cmp.innerHTML = compassSVG(dir);
      acts.style.opacity = '1';
      acts.style.pointerEvents = '';
      cue.textContent = dname(dir) + ' · ' + (S.lang === 'en' ? 'send it, or hold it back.' : '报上去，还是压下来。');
    });

    const finish = (submit) => {
      if (dir == null) return;
      st.dir = dir;
      st.submit = submit;
      score();
      toMessenger();
    };
    $('#send', el).addEventListener('click', () => finish(true));
    $('#hold', el).addEventListener('click', () => finish(false));

    APP.driver = {
      direction: (a) => {
        dir = Number(a.direction);
        if (!(dir >= 0 && dir < 8)) dir = PERFECT;
        cmp.innerHTML = compassSVG(dir);
        acts.style.opacity = '1'; acts.style.pointerEvents = '';
      },
      report: (a) => finish(!!a.submit),
    };
  }

  function score() {
    const ring = (a, b) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d); };
    const near = st.dir != null && ring(st.dir, PERFECT) === 1;
    const correct = st.dir === PERFECT;
    const greens = st.rec.filter((r) => r === 'ignore').length;
    const v = st.align * 40 + (greens / 3) * 20 + (correct ? 25 : near ? 8 : 0) + (st.submit ? 15 : 0);
    st.score = Math.round(v);
    st.grade = v >= 88 ? '甲' : v >= 74 ? '乙' : v >= 58 ? '丙' : '丁';
  }

  /* ---------------------------------------------------------- stage 5 */
  function toMessenger() {
    st.stage = 'messenger';
    const ok = st.dir === PERFECT;
    const line = ok ? (st.submit ? z('mOkIn') : z('mOkOut'))
      : (st.submit ? z('mBadIn', dname(st.dir)) : z('mBadOut', dname(st.dir)));

    mount((root) => {
      root.className = 'screen paper';
      root.innerHTML =
        '<div class="letter">' +
          '<h2>' + z('mHead') + '</h2>' +
          '<div class="sub">' + z('mSrc') + '</div>' +
          '<p class="quote">' + z('mQuote') + '</p>' +
          '<p>' + line + '</p>' +
          '<div class="verdict"><b>' + st.grade + '</b><span>' + z('sGrade', st.grade, st.score) + '</span></div>' +
          '<div class="eviden" style="margin-top:8px"><h4>' + z('evT') + '</h4><p>' + z('ev1') + '</p></div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="take">' + z('take') + '</button></div>';
      bar(root, '132 CE');
      $('#take', root).addEventListener('click', () => { A.gong(); toArtifact(); });
    });
    APP.driver = { artifact: () => toArtifact() };
  }

  /* --------------------------------------------------------- artifact */
  function toArtifact() {
    st.stage = 'artifact';
    mount((root) => {
      root.className = 'screen artscr';
      root.innerHTML =
        '<div class="artstage"><canvas id="artc" width="900" height="1200"></canvas></div>' +
        '<div class="artcap"><div class="t">' + z('artT') + '</div><div class="s">' + z('artS') + '</div></div>' +
        '<div class="artbtns">' +
          '<button class="btn dark sm" id="save">' + t('share') + '</button>' +
          '<button class="btn gold sm" id="keep">' + t('keep') + '</button>' +
        '</div>' +
        '<div class="artbtns" style="padding-top:0">' +
          '<button class="btn dark sm" id="hist">' + z('origin') + '</button>' +
          '<button class="btn dark sm" id="home">' + t('homeBtn') + '</button>' +
        '</div>';
      bar(root, '132 CE');
      const c = $('#artc', root);
      drawChronicle(c, st);
      let kept = false;
      const keep = () => { if (kept) return null; kept = true; return saveArtifact(c, { ep: 'zhangheng', title: z('artT'), sub: z('artS') }); };
      $('#save', root).addEventListener('click', () => downloadCanvas(c, 'history-traveler-zhangheng.png'));
      $('#keep', root).addEventListener('click', (ev) => {
        if (keep()) { A.bell(); toast(t('saved')); }
        ev.target.disabled = true; ev.target.textContent = t('kept');
      });
      $('#hist', root).addEventListener('click', () => { keep(); toReveal(); });
      $('#home', root).addEventListener('click', () => { keep(); nav.home(); });
    });
    APP.driver = { home: () => nav.home(), history: () => toReveal() };
  }

  function toReveal() {
    st.stage = 'reveal';
    mount((root) => {
      root.className = 'screen reveal';
      root.innerHTML =
        '<div class="revbody">' +
          '<h2>' + z('rTitle') + '</h2>' +
          '<div class="sub">LUOYANG · c. 132 CE</div>' +
          '<p>' + z('r1') + '</p><p>' + z('r2') + '</p><p>' + z('r3') + '</p><p>' + z('r4') + '</p>' +
          '<div class="eviden"><h4>' + z('evT') + '</h4><p>' + z('ev1') + '</p></div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="home">' + t('homeBtn') + '</button></div>';
      bar(root, 'HOU HAN SHU');
      $('#home', root).addEventListener('click', () => nav.home());
    });
    APP.driver = { home: () => nav.home() };
  }
}

/* ------------------------------------------------------------ the page */

function paper(ctx, W, H, rnd) {
  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, '#f2e8d2'); g.addColorStop(0.55, '#eee2c8'); g.addColorStop(1, '#e4d5b6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) {
    const x = rnd() * W, y = rnd() * H, len = 2 + rnd() * 9;
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(120,100,70,.045)' : 'rgba(255,252,242,.34)';
    ctx.lineWidth = 0.6 + rnd();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + (rnd() - 0.5) * 1.5); ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 110;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(150,120,70,.05)');
    rg.addColorStop(1, 'rgba(150,120,70,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(90,70,40,.15)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

function drawChronicle(c, st) {
  const W = c.width, H = c.height;
  const x = c.getContext('2d');
  const rnd = (typeof HTArt !== 'undefined' && HTArt.mulberry32)
    ? HTArt.mulberry32(132 + st.score)
    : (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  const serif = '"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
  const sans = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';
  const lat = 'Georgia,"Times New Roman",serif';
  const en = S.lang === 'en';

  x.clearRect(0, 0, W, H);
  paper(x, W, H, rnd);
  x.strokeStyle = 'rgba(25,23,19,.16)'; x.lineWidth = 1; x.strokeRect(30, 30, W - 60, H - 60);

  x.fillStyle = '#241f17'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = '46px ' + serif;
  x.fillText(en ? 'The Falling Pearl' : '龙口落下', 66, 130);
  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '13px ' + lat;
  x.fillText('ZHANG HENG · LUOYANG · c. 132 CE', 68, 160);
  x.strokeStyle = 'rgba(25,23,19,.25)';
  x.beginPath(); x.moveTo(66, 182); x.lineTo(834, 182); x.stroke();

  const cx = 450, cy = 470, R = 176;
  x.strokeStyle = 'rgba(40,36,28,.22)'; x.lineWidth = 1;
  x.beginPath(); x.arc(cx, cy, R + 30, 0, 7); x.stroke();
  x.beginPath(); x.arc(cx, cy, R * 0.42, 0, 7); x.stroke();
  x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fillStyle = 'rgba(40,36,28,.75)'; x.fill();

  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4;
    const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
    const fired = i === PERFECT;
    const reported = i === st.dir;
    if (fired) {
      x.beginPath(); x.arc(px, py, 30, 0, 7);
      x.strokeStyle = 'rgba(172,66,48,.85)'; x.lineWidth = 2; x.stroke();
      x.beginPath(); x.arc(px, py, 4.5, 0, 7); x.fillStyle = '#ac4230'; x.fill();
    }
    if (reported && !fired) {
      x.beginPath(); x.arc(px, py, 30, 0, 7);
      x.strokeStyle = 'rgba(40,36,28,.4)'; x.lineWidth = 1.5; x.stroke();
    }
    x.fillStyle = fired ? '#ac4230' : 'rgba(40,36,28,.7)';
    x.font = (fired ? '22px ' : '19px ') + serif;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(en ? DIRS[i].en : DIRS[i].zh, px, py);
  }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillStyle = 'rgba(40,36,28,.45)'; x.font = '12px ' + lat;
  x.fillText('LUOYANG', cx, cy - 6);
  x.fillText('c. 132 CE', cx, cy + 14);

  const y = 720;
  x.strokeStyle = 'rgba(25,23,19,.2)';
  x.beginPath(); x.moveTo(66, y - 34); x.lineTo(834, y - 34); x.stroke();
  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '11px ' + lat; x.textAlign = 'left';
  x.fillText('WHAT CAME BEFORE', 66, y - 50);

  EVENTS.forEach((ev, i) => {
    const choice = st.rec[i];
    const good = choice === 'ignore';
    const label = en ? ['Cart past the gate', 'Smith at the wall', 'A short tremor'][i]
      : ['车马过门', '工匠敲壁', '一次短震'][i];
    x.fillStyle = 'rgba(40,36,28,.8)'; x.font = '18px ' + serif;
    x.fillText(label, 74, y + i * 40);
    x.fillStyle = good ? 'rgba(60,54,44,.5)' : '#ac4230';
    x.font = '13px ' + sans;
    x.textAlign = 'right';
    x.fillText(choice ? (good ? z('rightMark') : z('wrongMark')) : '—', 826, y + i * 40);
    x.textAlign = 'left';
  });

  const cy2 = y + 168;
  x.strokeStyle = 'rgba(25,23,19,.22)';
  x.beginPath(); x.moveTo(66, cy2 - 30); x.lineTo(834, cy2 - 30); x.stroke();
  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '11px ' + lat;
  x.fillText(en ? 'WHAT I REPORTED' : '我报的', 66, cy2 - 46);
  x.fillStyle = '#241f17'; x.font = '34px ' + serif;
  const dirTxt = st.dir == null ? '—' : dname(st.dir);
  x.fillText(en ? ('The shock was ' + dirTxt + '.') : ('震在' + dirTxt + '。'), 66, cy2 + 8);
  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '15px ' + sans;
  x.fillText(st.submit ? (en ? 'A memorial was sent.' : '已奔。') : (en ? 'No memorial was sent.' : '未奔。'), 66, cy2 + 44);
  x.font = '13px ' + sans;
  x.fillStyle = st.dir === PERFECT ? 'rgba(60,54,44,.5)' : '#ac4230';
  x.fillText(st.dir === PERFECT
    ? (en ? 'Longxi lies north-west. It held.' : '陇西在西北。器没有错。')
    : (en ? 'Longxi lies north-west of Luoyang.' : '陇西在洛阳西北。'), 66, cy2 + 70);

  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '11px ' + lat; x.textAlign = 'right';
  x.fillText('GRADE', 834, cy2 - 46);
  x.fillStyle = '#241f17'; x.font = '42px ' + serif;
  x.fillText(st.grade, 834, cy2 + 6);
  x.textAlign = 'left';

  const sz = 74, sx = 744, sy = cy2 + 92;
  x.fillStyle = '#ac4230'; x.fillRect(sx, sy, sz, sz);
  x.fillStyle = 'rgba(246,232,212,.94)'; x.font = '33px ' + serif;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('旅', sx + sz / 2, sy + sz * 0.29);
  x.fillText('人', sx + sz / 2, sy + sz * 0.72);
}
