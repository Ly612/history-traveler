// 历史旅人 · Chapter 7 — Wright Brothers · Twelve Seconds (Kitty Hawk, 1903)
// Bug-fix pass per design/WRIGHT_BROTHERS_BUGFIX_SPEC.md (+ layout fix: the fly and
// training screens are a flex column [band][canvas stage][sticks][buttons] so panels
// never overlap and the sticks always receive the touch).
// Physics and autopilot live in logic.js (one model for browser and simulator).

import {
  WRIGHT, wrightModel, wrightWind, wrightNextGust, wrightInitFlight, wrightStep,
  wrightAuto, wrightDiagnose, wrightResult, wrightApplyMod, wrightMedals,
  WRIGHT_MODS, createDailyWindSeed,
} from './logic.js';
import { S, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav } from './core.js';

const en = () => S.lang === 'en';
const K = (zh, e) => (en() ? e : zh);
const pct = (v) => Math.round(Math.max(0, Math.min(1, v)) * 100);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clamp01 = (v) => clamp(v, 0, 1);

/* --------------------------------------------------------------- text */

const TX = {
  title: ['莱特兄弟 · 十二秒', 'Wright Brothers · Twelve Seconds'],
  sub: ['风不会托住你。控制才会。', 'The wind will not hold you. Control will.'],
  bar: ['莱特兄弟 · 1903', 'WRIGHT BROTHERS · 1903'],
  introK: ['KILL DEVIL HILLS · 1901', 'KILL DEVIL HILLS · 1901'],
  introL: ['先飞一次旧的。稳住机翼。', 'Fly the old glider first. Hold the wings level.'],
  introLine: ['不是你。是我们的数字错了。', 'It is not you. It is our numbers that were wrong.'],
  introGo: ['记下这次失败', 'Write down the failure'],
  tunnelK: ['风洞 · 1901', 'WIND TUNNEL · 1901'],
  tunnelH: ['把弯度和迎角调到一起。', 'Find a camber and an angle that work together.'],
  tunnelS: ['目标：阻力不越过红线，升力最高。', 'Goal: stay under the red drag line and lift as much as you can.'],
  camber: ['弯度', 'Camber'], angle: ['迎角', 'Angle'], lift: ['升力', 'Lift'], drag: ['阻力', 'Drag'],
  fan: ['开风机', 'Run the fan'], keepSample: ['存下这组', 'Save this one'],
  tunnelNext: ['去装配', 'To the workshop'],
  asmK: ['装配 · 1903 Flyer', 'ASSEMBLY · 1903 FLYER'],
  asmH: ['四项，每项三档。', 'Four choices, three settings each.'],
  asmS: ['稳定、均衡、灵敏都能飞，手感不同。', 'Stable, balanced and agile can all fly — differently.'],
  pStable: ['稳定型', 'Stable'], pBalanced: ['均衡型', 'Balanced'], pAgile: ['灵敏型', 'Agile'],
  lift0: ['离地能力', 'Liftoff'], stab: ['稳定性', 'Stability'], resp: ['操纵响应', 'Response'], thrust: ['推进效率', 'Thrust'],
  asmNext: ['开始训练', 'To training'],
  trainK: ['操控训练', 'CONTROL PRACTICE'],
  trainH: ['先证明你会操作。', 'Show you can fly it first.'],
  trainS: ['左拇指横滚，右拇指俯仰：向下拖抬机头，松手回中。', 'Left thumb: roll. Right thumb: pitch — drag down to raise the nose, release to centre.'],
  trainRoll: ['向左、再向右压低机翼，各回到水平', 'Bank left, then right, returning level each time'],
  trainPitch: ['抬头、然后低头，各回中', 'Nose up, then nose down, centring each time'],
  trainStable: ['在阵风中稳住 3 秒', 'Hold steady for 3 s in the gusts'],
  trainAuto: ['看它自己做一遍', 'Watch it once'],
  trainSlow: ['降低操控速度', 'Gentler controls'],
  trainSlowOn: ['标准操控', 'Standard controls'],
  trainGo: ['进入第一次试飞', 'To the first attempt'],
  trainNeed: ['完成三项后解锁', 'Finish all three to unlock'],
  readyK: ['第 {n} 次试飞', 'ATTEMPT {n}'],
  readyH: ['发射轨道已对准。', 'The rail is lined up.'],
  readyS: ['计时从离地那一刻开始。撑满十二秒。', 'The clock starts at liftoff. Stay up for twelve seconds.'],
  attempts: ['试飞', 'attempts'], parts: ['维修件', 'parts'], daylight: ['日照', 'daylight'],
  wind: ['风', 'Wind'], gustIn: ['阵风约 {s} 秒后', 'Gust in ~{s}s'],
  launch: ['发射', 'Launch'],
  flyL: ['横滚', 'ROLL'], flyR: ['俯仰', 'PITCH'],
  stallW: ['失速', 'STALL'], rollWarn: ['向另一侧轻推', 'Ease the other way'],
  oscWarn: ['小幅输入，提前回中', 'Small inputs, centre early'],
  flyTip: ['松手回中', 'Release to re-centre'],
  diagK: ['回放与诊断', 'REPLAY & DIAGNOSIS'],
  diagH: ['刚才发生了什么？', 'What just happened?'],
  diagS: ['选最主要的一个问题。卡片引用的是这次飞行的真实遥测。', 'Pick the main problem. Each card cites this flight’s real telemetry.'],
  diagOk: ['判断对了。', 'That was the main fault.'],
  diagNo: ['这一项也在，但不是主因。', 'That is there too, but not the main cause.'],
  repair: ['去改装', 'To the workshop'],
  modK: ['快速改装', 'QUICK MODIFICATION'],
  modH: ['还有 {p} 点维修件。', '{p} repair parts left.'],
  modS: ['一次结构调整消耗 2 点。也可以不改。', 'A structural change costs 2. Or change nothing.'],
  continue: ['下一步', 'Continue'],
  skipMod: ['不改，直接再来', 'Change nothing'],
  pred: ['预计：', 'Expected: '],
  resWinK: ['十二秒', 'TWELVE SECONDS'],
  resWinH: ['不是风把它吹起来的。', 'The wind did not lift it.'],
  resWinS: ['是我们让它留在了空中。', 'We kept it in the air.'],
  resLoseK: ['今天的四次用完了', 'FOUR ATTEMPTS GONE'],
  resLoseH: ['今天没有留下来。', 'It did not stay up today.'],
  resLoseS: ['但你已经知道它为什么没有留下来。', 'But you know why it did not.'],
  resFreeK: ['自由试飞', 'FREE FLIGHT'],
  resFreeH: ['这一轮留在空中了。', 'It stayed up this time.'],
  resFreeS: ['自由试飞不写入故事成败。', 'Free flight does not change the story result.'],
  bestTime: ['最长受控', 'Best controlled'], bestDist: ['最远', 'Farthest'],
  vsHist: ['历史首飞：12 秒 · 120 英尺；第四次：59 秒 · 852 英尺。', 'History: 12 s · 120 ft first flight; 59 s · 852 ft fourth.'],
  m_liftoff: ['第一次离地', 'First liftoff'], m_twelve: ['十二秒', 'Twelve seconds'],
  m_eightfiftytwo: ['852 英尺', '852 feet'], m_firsttry: ['一次就懂', 'First-try'],
  m_nowood: ['不换一根木条', 'Not a stick changed'], m_lighthand: ['轻手飞行员', 'Light hand'],
  after: ['改写边界', 'Where the record ends'],
  afterT: ['四次试飞、风洞次数和即时改装都为可玩而压缩。当天不可能随意更换所有结构。', 'The four attempts, tunnel runs and instant rebuilds are compressed for play; not every structure could be swapped on the day.'],
  saveSheet: ['存为试验页', 'Save the sheet'], saved: ['已收进手记', 'Kept'],
  free: ['自由试飞', 'Free flight'], retry: ['保留设计重开', 'Restart keeping design'],
  retryBal: ['均衡设定重开', 'Restart balanced'], home: ['回首页', 'Home'],
  o_flew: ['留在空中', 'Stayed up'], o_stall: ['抬头失速', 'Nose-up stall'],
  o_wingtip: ['翼尖触地', 'Wingtip strike'], o_hard: ['硬着地', 'Hard landing'], o_short: ['没撑住', 'Came down short'],
  mod_trim_elevator: ['缩小升降舵行程', 'Shorten the elevator'],
  mod_add_warp: ['加大机翼扭转', 'More wing warp'],
  mod_reinforce: ['加固翼尖', 'Reinforce the tips'],
  mod_reprop: ['修改桨距', 'Repitch the propeller'],
  mod_rudder: ['调整方向舵联动', 'Link the rudder'],
  why_elevator: ['升降舵过于灵敏，一直拉就抬得过高。', 'The elevator is too touchy; holding it pulls the nose too high.'],
  why_pio: ['你一拉一压反复纠正，越修越晃。', 'You kept reversing the stick; the correction made the swing worse.'],
  why_warp: ['机翼扭转偏小，一阵风就歪了。', 'Wing warp is small; a gust tips it over.'],
  why_thrust: ['推力不够，速度与高度留不住。', 'Not enough thrust to keep speed and height.'],
  why_approach: ['落地前压得太急，下沉率太大。', 'You pushed over too hard before landing.'],
  pred_trim_elevator: ['抬头变慢、失速风险下降；拉起反应变钝。', 'slower nose-up, lower stall risk; duller response.'],
  pred_add_warp: ['横滚更灵敏；阵风里更容易过度修正。', 'quicker roll; easier to over-correct in gusts.'],
  pred_reinforce: ['翼尖更耐触地、结构损伤更少；推力略降。', 'tougher tips, less damage; slightly less thrust.'],
  pred_reprop: ['推力与速度提高；发动机负荷更大。', 'more thrust and speed; higher engine load.'],
  pred_rudder: ['侧滑减少、更协调；转向略慢。', 'less sideslip, better coordination; slower turn-in.'],
};
const X = (k) => { const v = TX[k]; if (!v) return k; return en() ? v[1] : v[0]; };
const XN = (k, n) => X(k).replace('{n}', n).replace('{s}', n).replace('{p}', n);

export const wrightText = (k) => X(k);

/* ------------------------------------------------------------- drawing */

export function drawWrightThumb(c) {
  const x = c.getContext('2d');
  const W = c.width, H = c.height, k = Math.min(W, H) / 200;
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1a2433'); sky.addColorStop(0.55, '#3d4b5c'); sky.addColorStop(1, '#6c6a63');
  x.fillStyle = sky; x.fillRect(0, 0, W, H);
  x.fillStyle = '#5b564a';
  x.beginPath(); x.moveTo(0, H * 0.74); x.quadraticCurveTo(W * 0.35, H * 0.64, W * 0.7, H * 0.76);
  x.quadraticCurveTo(W * 0.9, H * 0.82, W, H * 0.78); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(226,192,122,.55)'; x.lineWidth = 1.4 * k;
  x.beginPath(); x.moveTo(W * 0.06, H * 0.9); x.lineTo(W * 0.62, H * 0.68); x.stroke();
  x.strokeStyle = 'rgba(226,192,122,.3)'; x.lineWidth = 0.8 * k;
  for (let i = 0; i < 6; i++) { const u = i / 6; x.beginPath(); x.moveTo(W * (0.06 + 0.56 * u), H * (0.9 - 0.22 * u)); x.lineTo(W * (0.07 + 0.56 * u), H * (0.94 - 0.22 * u)); x.stroke(); }
  const px = W * 0.62, py = H * 0.46, s = (W / 200) * 1.15;
  x.save(); x.translate(px, py); x.rotate(-0.08);
  x.strokeStyle = '#efe4cc'; x.lineWidth = 1.6 * s; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-30 * s, 6 * s); x.lineTo(30 * s, 6 * s); x.stroke();
  x.beginPath(); x.moveTo(-26 * s, -8 * s); x.lineTo(26 * s, -8 * s); x.stroke();
  for (const sx of [-18, -4, 12, 22]) { x.beginPath(); x.moveTo(sx * s, -8 * s); x.lineTo(sx * s, 6 * s); x.stroke(); }
  x.beginPath(); x.moveTo(-34 * s, 0); x.lineTo(-24 * s, 0); x.stroke();
  x.beginPath(); x.moveTo(-34 * s, -6 * s); x.lineTo(-34 * s, 6 * s); x.stroke();
  x.fillStyle = 'rgba(226,192,122,.9)'; x.beginPath(); x.arc(30 * s, 0, 3 * s, 0, 7); x.fill();
  x.restore();
  x.strokeStyle = 'rgba(238,226,201,.22)'; x.lineWidth = 0.8 * k;
  for (let i = 0; i < 5; i++) { const yy = H * (0.3 + i * 0.06); x.beginPath(); x.moveTo(W * 0.1, yy); x.lineTo(W * (0.3 + i * 0.05), yy - 4 * k); x.stroke(); }
}

/* --------------------------------------------------------------- state */

function freshState(seed) {
  return {
    seed: seed || 19031217, mode: 'story', stage: 'intro',
    design: { camber: 2, elevatorTravel: 2, wingWarp: 2, propellerPitch: 2, rudderLink: 2, reinforcement: 0 },
    res: { attempts: WRIGHT.attempts, repairParts: WRIGHT.repairParts, daylight: WRIGHT.daylight },
    tunnel: { samples: [], selected: null, tested: false, camber: 2, angle: 2 },
    flight: null, attempt: 0, modCount: 0, gentle: true,
    attempts: [], diagnosis: [], diagnosisPick: null,
    prevAttempt: null, lastResult: null, pendingPrediction: null,
    best: { controlledTime: 0, distance: 0, maxAlt: 0, outcome: null },
    completed: false, runWon: false, trainingDone: false,
    training: null, slow: false, autoUntil: 0,
    _cleanupInput: null, _setFlightInput: null, _finished: null,
  };
}

function freshTraining(design) {
  const m = wrightModel(design);
  return { rollL: 0, rollR: 0, pUp: 0, pDown: 0, stableT: 0, trim: m.trim, done: false };
}

/* ---------------------------------------------------------------- screens */

export function startWright() {
  APP.screen = 'wr_intro';
  const st = freshState();
  let raf = 0;

  const stopRaf = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const setScreen = (s) => { st.stage = s; APP.screen = 'wr_' + s; };
  const cleanupFlight = () => {
    stopRaf();
    if (st._cleanupInput) { try { st._cleanupInput(); } catch (e) {} st._cleanupInput = null; }
    st._setFlightInput = null;
  };
  const safeHome = () => { cleanupFlight(); nav.home(); };

  /* ---- intro ---- */
  function showIntro() {
    cleanupFlight(); setScreen('intro');
    mount((root) => {
      root.className = 'screen wr wr-paper';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + X('introK') + '</div>' +
          '<h2 class="wr-h">' + X('introL') + '</h2></div>' +
        '<div class="wr-stage"><canvas id="wrIntro" width="720" height="420"></canvas></div>' +
        '<p class="wr-say">“' + X('introLine') + '”</p>' +
        '<div class="wr-foot"><button class="btn wr-btn" id="wrGo">' + X('introGo') + '</button></div>';
      bar(root, X('bar'));
      drawIntro($('#wrIntro', root));
      $('#wrGo', root).addEventListener('click', () => { A.paper(); showTunnel(); });
    });
    APP.driver = { finish_intro: showTunnel, home: safeHome };
  }

  function drawIntro(c) {
    if (!c) return;
    const x = c.getContext('2d'), W = c.width, H = c.height;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    function frame() {
      if (!c.isConnected) return;
      const local = reduce ? 2.2 : ((performance.now() - t0) / 1000) % 6;
      const sag = 0.5 + local * 0.09;
      const sky = x.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1b2534'); sky.addColorStop(1, '#6b675e');
      x.fillStyle = sky; x.fillRect(0, 0, W, H);
      x.fillStyle = '#575246';
      x.beginPath(); x.moveTo(0, H * 0.8); x.quadraticCurveTo(W * 0.4, H * 0.7, W, H * 0.84); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
      x.save(); x.translate(W * (0.28 + local * 0.05), H * (0.5 + sag * 0.12)); x.rotate(0.05 + local * 0.03);
      x.strokeStyle = '#efe4cc'; x.lineWidth = 3; x.lineCap = 'round';
      x.beginPath(); x.moveTo(-90, 12); x.lineTo(90, 12); x.stroke();
      x.beginPath(); x.moveTo(-80, -16); x.lineTo(80, -16); x.stroke();
      for (const sx of [-64, -24, 24, 64]) { x.beginPath(); x.moveTo(sx, -16); x.lineTo(sx, 12); x.stroke(); }
      x.beginPath(); x.moveTo(-100, 0); x.lineTo(-80, 0); x.stroke();
      x.beginPath(); x.moveTo(-100, -14); x.lineTo(-100, 14); x.stroke();
      x.restore();
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---- wind tunnel ---- */
  function tunnelScore(camber, angle) {
    const lift = clamp01(0.30 + 0.22 * (camber - 1) + 0.28 * (angle - 1));
    const stall = angle === 3 && camber === 3;
    const drag = clamp01(0.16 + 0.17 * (camber - 1) + 0.20 * (angle - 1) + (stall ? 0.30 : 0));
    return { lift, drag, stall };
  }

  function showTunnel() {
    cleanupFlight(); setScreen('tunnel');
    mount((root) => {
      root.className = 'screen wr wr-dark';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + X('tunnelK') + '</div>' +
          '<h2 class="wr-h">' + X('tunnelH') + '</h2><p class="wr-p">' + X('tunnelS') + '</p></div>' +
        '<div class="wr-stage"><canvas id="wrTun" width="720" height="360"></canvas></div>' +
        '<div class="wr-tunrow">' + seg('cam', X('camber'), ['平缓', '均衡', '深弯'], ['Flat', 'Even', 'Deep'], st.tunnel.camber) + '</div>' +
        '<div class="wr-tunrow">' + seg('ang', X('angle'), ['小', '中', '大'], ['Low', 'Mid', 'High'], st.tunnel.angle) + '</div>' +
        '<div class="wr-gauges" id="wrGauges"></div>' +
        '<div class="wr-tbtns"><button class="btn wr-btn sm" id="wrFan">' + X('fan') + '</button>' +
          '<button class="btn wr-btn sm dark" id="wrSave" disabled>' + X('keepSample') + '</button></div>' +
        '<div class="wr-samples" id="wrSamples"></div>' +
        '<div class="wr-foot"><button class="btn wr-btn" id="wrNext" disabled>' + X('tunnelNext') + '</button></div>';
      bar(root, X('bar'), { dark: true });
      paintTunnel($('#wrTun', root)); renderGauges(root); renderSamples(root);
      const fan = $('#wrFan', root), save = $('#wrSave', root), next = $('#wrNext', root);
      root.querySelectorAll('[data-cam]').forEach((b) => b.addEventListener('click', () => {
        A.click(); st.tunnel.camber = +b.dataset.cam; st.tunnel.tested = false; save.disabled = true; syncSeg(root); renderGauges(root); paintTunnel($('#wrTun', root));
      }));
      root.querySelectorAll('[data-ang]').forEach((b) => b.addEventListener('click', () => {
        A.click(); st.tunnel.angle = +b.dataset.ang; st.tunnel.tested = false; save.disabled = true; syncSeg(root); renderGauges(root); paintTunnel($('#wrTun', root));
      }));
      fan.addEventListener('click', () => { A.tone(180, 0.6, 'sine', 0.05, 120); st.tunnel.tested = true; save.disabled = false; renderGauges(root); paintTunnel($('#wrTun', root)); });
      save.addEventListener('click', () => {
        if (st.tunnel.samples.length >= 3) return;
        A.paper();
        st.tunnel.samples.push({ id: 's' + (st.tunnel.samples.length + 1), camber: st.tunnel.camber, angle: st.tunnel.angle });
        st.tunnel.selected = st.tunnel.samples[st.tunnel.samples.length - 1].id;
        renderSamples(root); next.disabled = false; save.disabled = true;
      });
      next.addEventListener('click', () => { A.click(); applyAirfoil(); showAssembly(); });
    });
    APP.driver = {
      wind_test: (a) => {
        st.tunnel.camber = a.camber || 2; st.tunnel.angle = a.angle || 2; st.tunnel.tested = true;
        if (st.tunnel.samples.length < 3) st.tunnel.samples.push({ id: 's' + (st.tunnel.samples.length + 1), camber: st.tunnel.camber, angle: st.tunnel.angle });
        st.tunnel.selected = st.tunnel.samples[st.tunnel.samples.length - 1].id;
      },
      select_airfoil: (a) => { const s = st.tunnel.samples.find((v) => v.id === a.sampleId) || st.tunnel.samples[0]; if (s) { st.tunnel.selected = s.id; st.tunnel.camber = s.camber; } applyAirfoil(); showAssembly(); },
      home: safeHome,
    };
  }

  function seg(kind, label, zh3, en3, cur) {
    const arr = en() ? en3 : zh3;
    const attr = kind === 'cam' ? 'cam' : 'ang';
    return '<div class="wr-seg"><span>' + label + '</span>' +
      arr.map((v, i) => '<button data-' + attr + '="' + (i + 1) + '" class="' + (cur === i + 1 ? 'on' : '') + '">' + v + '</button>').join('') + '</div>';
  }
  function syncSeg(root) {
    root.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('on', +b.dataset.cam === st.tunnel.camber));
    root.querySelectorAll('[data-ang]').forEach((b) => b.classList.toggle('on', +b.dataset.ang === st.tunnel.angle));
  }
  function applyAirfoil() { const s = st.tunnel.samples.find((v) => v.id === st.tunnel.selected) || st.tunnel.samples[0]; if (s) st.design.camber = s.camber; }
  function barRow(label, v, tone) {
    return '<div class="wr-bar ' + tone + '"><span>' + label + '</span><i style="width:' + pct(v) + '%"></i></div>';
  }
  function renderGauges(root) {
    const g = $('#wrGauges', root); if (!g) return;
    const s = tunnelScore(st.tunnel.camber, st.tunnel.angle);
    g.innerHTML = barRow(X('lift'), s.lift, 'good') + barRow(X('drag'), s.drag, s.drag > 0.62 ? 'bad' : 'neutral') +
      (s.stall ? '<div class="wr-warn">' + K('迎角过大，机翼开始失速。', 'Too much angle — the wing stalls.') + '</div>' : '');
  }
  function renderSamples(root) {
    const box = $('#wrSamples', root); if (!box) return;
    if (!st.tunnel.samples.length) { box.innerHTML = '<div class="wr-none">' + K('还没有存下任何方案。', 'Nothing saved yet.') + '</div>'; return; }
    box.innerHTML = st.tunnel.samples.map((s, i) => {
      const sc = tunnelScore(s.camber, s.angle);
      return '<button class="wr-sample ' + (st.tunnel.selected === s.id ? 'sel' : '') + '" data-s="' + s.id + '">' +
        '<b>' + (en() ? 'Sample ' : '方案 ') + (i + 1) + '</b>' +
        '<span>' + X('camber') + ' ' + s.camber + ' · ' + X('angle') + ' ' + s.angle + '</span>' +
        '<i>' + X('lift') + ' ' + pct(sc.lift) + ' / ' + X('drag') + ' ' + pct(sc.drag) + '</i></button>';
    }).join('');
    box.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
      A.click(); st.tunnel.selected = b.dataset.s; renderSamples(root);
      const next = $('#wrNext', root); if (next) next.disabled = false;
    }));
  }
  function paintTunnel(c) {
    if (!c) return;
    const x = c.getContext('2d'), W = c.width, H = c.height;
    x.fillStyle = '#0e1520'; x.fillRect(0, 0, W, H);
    const s = tunnelScore(st.tunnel.camber, st.tunnel.angle);
    const cx = W * 0.5, cy = H * 0.58, chord = W * 0.46;
    const thick = 18 + st.tunnel.camber * 10;
    const ang = (st.tunnel.angle - 2) * 0.16;
    for (let i = 0; i < 7; i++) {
      const yy = cy - thick - 42 + i * (thick * 2 + 84) / 6;
      x.beginPath(); x.strokeStyle = s.stall ? 'rgba(200,120,90,.5)' : 'rgba(180,205,230,.28)'; x.lineWidth = 1;
      for (let px = 0; px <= W; px += 8) {
        const defl = Math.exp(-Math.pow((px - cx) / (chord * 0.5), 2)) * (s.stall ? 34 : 16) * (1 - i / 8) * Math.sign(yy - cy || 1);
        const y2 = yy + defl + Math.sin(px * 0.05 + i) * 2;
        if (px === 0) x.moveTo(px, y2); else x.lineTo(px, y2);
      }
      x.stroke();
    }
    x.save(); x.translate(cx, cy); x.rotate(ang);
    x.beginPath();
    x.moveTo(-chord / 2, 0);
    x.quadraticCurveTo(-chord * 0.1, -thick, chord * 0.28, -thick * 0.4);
    x.quadraticCurveTo(chord * 0.5, 0, chord * 0.28, thick * 0.35);
    x.quadraticCurveTo(-chord * 0.1, thick * 0.5, -chord / 2, 0);
    x.closePath();
    x.fillStyle = 'rgba(201,162,75,.22)'; x.fill();
    x.strokeStyle = 'rgba(226,192,122,.85)'; x.lineWidth = 1.6; x.stroke();
    x.strokeStyle = 'rgba(238,226,201,.18)'; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(-chord / 2, 0); x.lineTo(chord / 2, 0); x.stroke(); x.restore();
    if (s.stall) { x.fillStyle = 'rgba(200,120,90,.85)'; x.font = '600 15px Georgia,serif'; x.textAlign = 'center'; x.fillText('SEPARATION', cx + chord * 0.32, cy - thick - 18); x.textAlign = 'left'; }
  }

  /* ---- assembly ---- */
  function presets() {
    return {
      stable: { camber: 3, elevatorTravel: 1, wingWarp: 1, propellerPitch: 2 },
      balanced: { camber: 2, elevatorTravel: 2, wingWarp: 2, propellerPitch: 2 },
      agile: { camber: 1, elevatorTravel: 3, wingWarp: 3, propellerPitch: 3 },
    };
  }
  function attrsOf(d) {
    const m = wrightModel(d);
    return {
      liftoff: clamp01(0.30 + (d.camber - 1) * 0.26 + (m.thrust - 0.9) * 1.2),
      stab: clamp01(0.82 - (d.wingWarp - 1) * 0.22 - (d.elevatorTravel - 1) * 0.10 + (d.reinforcement ? 0.12 : 0)),
      resp: clamp01(0.25 + (d.elevatorTravel - 1) * 0.28 + (d.wingWarp - 1) * 0.24),
      thrust: clamp01((m.thrust - 0.84) / 0.34),
    };
  }
  function cfgRow(key, label, zh3, en3, cur) {
    const arr = en() ? en3 : zh3;
    return '<div class="wr-cfg" data-cfg="' + key + '"><span>' + label + '</span><div>' +
      arr.map((v, i) => '<button data-val="' + (i + 1) + '" class="' + (cur === i + 1 ? 'on' : '') + '">' + v + '</button>').join('') + '</div></div>';
  }
  function renderAttrs(root) {
    const box = $('#wrAttrs', root); if (!box) return;
    const a = attrsOf(st.design);
    box.innerHTML = barRow(X('lift0'), a.liftoff, 'neutral') + barRow(X('stab'), a.stab, 'neutral') +
      barRow(X('resp'), a.resp, 'neutral') + barRow(X('thrust'), a.thrust, 'neutral');
  }
  function showAssembly() {
    cleanupFlight(); setScreen('assembly');
    const d = st.design;
    mount((root) => {
      root.className = 'screen wr wr-dark';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + X('asmK') + '</div>' +
          '<h2 class="wr-h">' + X('asmH') + '</h2><p class="wr-p">' + X('asmS') + '</p></div>' +
        '<div class="wr-presets">' + [['stable', X('pStable')], ['balanced', X('pBalanced')], ['agile', X('pAgile')]].map((p) =>
          '<button class="wr-preset" data-p="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' +
        '<div class="wr-scrollw"><div class="wr-attrs" id="wrAttrs"></div>' +
          cfgRow('camber', X('camber'), ['平缓', '均衡', '深弯'], ['Flat', 'Even', 'Deep'], d.camber) +
          cfgRow('elevatorTravel', K('升降舵行程', 'Elevator'), ['小', '中', '大'], ['Short', 'Mid', 'Long'], d.elevatorTravel) +
          cfgRow('wingWarp', K('机翼扭转', 'Wing warp'), ['小', '中', '大'], ['Low', 'Mid', 'High'], d.wingWarp) +
          cfgRow('propellerPitch', K('桨距', 'Prop pitch'), ['低', '中', '高'], ['Low', 'Mid', 'High'], d.propellerPitch) +
        '</div>' +
        '<div class="wr-foot"><button class="btn wr-btn" id="wrNext">' + X('asmNext') + '</button></div>';
      bar(root, X('bar'), { dark: true });
      renderAttrs(root);
      root.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
        A.click(); Object.assign(st.design, presets()[b.dataset.p]); syncCfg(root); renderAttrs(root);
      }));
      root.querySelectorAll('[data-cfg]').forEach((row) => {
        row.querySelectorAll('[data-val]').forEach((b) => b.addEventListener('click', () => {
          A.click(); st.design[row.dataset.cfg] = +b.dataset.val; syncCfg(root); renderAttrs(root);
        }));
      });
      $('#wrNext', root).addEventListener('click', () => { A.click(); showTraining(); });
    });
    APP.driver = {
      configure: (a) => {
        const d2 = a.design || {};
        ['camber', 'elevatorTravel', 'wingWarp', 'propellerPitch', 'rudderLink'].forEach((k) => { if (Number.isFinite(d2[k])) st.design[k] = clamp(Math.round(d2[k]), 1, 3); });
        showTraining();
      },
      home: safeHome,
    };
  }
  function syncCfg(root) {
    root.querySelectorAll('[data-cfg]').forEach((row) => {
      const cur = st.design[row.dataset.cfg];
      row.querySelectorAll('[data-val]').forEach((b) => b.classList.toggle('on', +b.dataset.val === cur));
    });
  }

  /* ---- control pads (shared markup) ---- */
  function padHTML() {
    return '<div class="wr-pad wr-left"><div class="wr-stick"><i class="wr-stick-knob"></i><span class="wr-axis">◀ ▶</span></div>' +
        '<b>' + X('flyL') + '</b><small>A / D</small></div>' +
      '<div class="wr-pad wr-right"><div class="wr-stick"><i class="wr-stick-knob"></i><span class="wr-axis">▲ ▼</span></div>' +
        '<b>' + X('flyR') + '</b><small>W / S · ' + X('flyTip') + '</small></div>';
  }

  /* ---- training ---- */
  function showTraining() {
    cleanupFlight(); setScreen('training');
    st.slow = false; st.autoUntil = 0;
    st.training = st.trainingDone ? null : freshTraining(st.design);
    mount((root) => {
      root.className = 'screen wr wr-fly wp-train';
      root.innerHTML =
        '<div class="wr-topband">' +
          '<div class="wr-k">' + X('trainK') + '</div>' +
          '<div class="wr-tip">' + X('trainH') + ' <small>' + X('trainS') + '</small></div>' +
          '<div class="wr-check" id="wrCheck">' +
            '<div data-c="roll"><i></i><span>' + X('trainRoll') + '</span></div>' +
            '<div data-c="pitch"><i></i><span>' + X('trainPitch') + '</span></div>' +
            '<div data-c="stable"><i></i><span>' + X('trainStable') + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="wr-stagewrap"><canvas id="wrScene" class="wr-canvas"></canvas><div class="wr-tip2" id="wrStallTip"></div></div>' +
        '<div class="wr-ctrl">' + padHTML() + '</div>' +
        '<div class="wr-foot"><button class="btn wr-btn sm dark" id="wrAuto">' + X('trainAuto') + '</button>' +
          '<button class="btn wr-btn sm dark" id="wrSlow">' + X('trainSlow') + '</button>' +
          '<button class="btn wr-btn" id="wrGo" disabled>' + X('trainNeed') + '</button></div>';
      bar(root, X('bar'), { dark: true });
      runPractice(root, $('#wrScene', root), $('#wrStallTip', root));
      const go = $('#wrGo', root);
      $('#wrAuto', root).addEventListener('click', () => { A.boot(); st.autoUntil = performance.now() + 4200; });
      $('#wrSlow', root).addEventListener('click', (e) => { A.click(); st.slow = !st.slow; e.target.textContent = st.slow ? X('trainSlowOn') : X('trainSlow'); });
      go.addEventListener('click', () => { if (go.disabled) return; stopRaf(); A.click(); showReady(); });
      if (st.trainingDone) { go.disabled = false; go.textContent = X('trainGo'); setChecks(root, { rollL: 2, rollR: 2, pUp: 2, pDown: 2, stableT: 3 }, true); }
    });
    APP.driver = {
      finish_training: () => { if (!st.trainingDone) return; stopRaf(); showReady(); },
      home: safeHome,
    };
  }

  function setChecks(root, tr, done) {
    const box = $('#wrCheck', root); if (!box) return;
    box.querySelector('[data-c="roll"]').classList.toggle('done', tr.rollL === 2 && tr.rollR === 2);
    box.querySelector('[data-c="pitch"]').classList.toggle('done', tr.pUp === 2 && tr.pDown === 2);
    box.querySelector('[data-c="stable"]').classList.toggle('done', tr.stableT >= 3);
    const go = $('#wrGo', root);
    if (done && go && go.disabled) { go.disabled = false; go.textContent = X('trainGo'); A.bell(); }
  }

  function trainUpdate(tr, f) {
    if (tr.done) return;
    if (f.roll < -10 && tr.rollL === 0) tr.rollL = 1;
    if (tr.rollL === 1 && Math.abs(f.roll) < 4) tr.rollL = 2;
    if (f.roll > 10 && tr.rollR === 0) tr.rollR = 1;
    if (tr.rollR === 1 && Math.abs(f.roll) < 4) tr.rollR = 2;
    const dA = f.aoa - tr.trim;
    if (dA > 3 && tr.pUp === 0) tr.pUp = 1;
    if (tr.pUp === 1 && Math.abs(dA) < 2 && f.stallT < 0.3) tr.pUp = 2;
    if (dA < -3 && tr.pDown === 0) tr.pDown = 1;
    if (tr.pDown === 1 && Math.abs(dA) < 2) tr.pDown = 2;
    const rollOk = tr.rollL === 2 && tr.rollR === 2, pitchOk = tr.pUp === 2 && tr.pDown === 2;
    if (rollOk && pitchOk && Math.abs(f.roll) < 12 && f.alt > WRIGHT.floor && f.stallT < 0.2) tr.stableT += WRIGHT.dt;
    else tr.stableT = Math.max(0, tr.stableT - WRIGHT.dt * 2);
    if (tr.stableT >= 3) { tr.done = true; }
  }

  function runPractice(root, cvs, stallEl) {
    if (!cvs) return;
    stopRaf();
    const f = wrightInitFlight(st.design, 99, st.seed);
    f.alt = 0.62; f.vy = 0.05; f.roll = 0; f.rollVel = 0;
    const input = { pitch: 0, roll: 0 };
    const keys = { up: false, down: false, left: false, right: false };
    let acc = 0, last = 0;
    const STEP = WRIGHT.dt;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanup = bindAllInput(root, input, keys, false);
    st._cleanupInput = cleanup;
    const tick = (ts) => {
      if (!root.isConnected) { cleanup(); raf = 0; return; }
      if (!last) last = ts;
      const dt = Math.min(0.1, (ts - last) / 1000); last = ts; acc += dt;
      const auto = performance.now() < st.autoUntil;
      let eff = effInput(input, keys, st.slow);
      while (acc >= STEP) {
        eff = auto ? wrightAuto(f, st.design) : effInput(input, keys, st.slow);
        wrightStep(f, st.design, eff, STEP);
        acc -= STEP;
        if (f.over) { f.over = false; f.alt = 0.62; f.vy = 0.05; f.ctrlT = 0; f.stallT = 0; f.roll = 0; f.rollVel = 0; }
        else if (!auto && st.training) trainUpdate(st.training, f);
      }
      paintScene(cvs, f, st.design, eff, reduce);
      syncSticks(root, eff.roll, eff.pitch);
      if (stallEl) stallEl.textContent = f.stallT > 0.25 ? X('stallW') : '';
      if (st.training) { setChecks(root, st.training, st.training.done); if (st.training.done) st.trainingDone = true; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  /* ---- launch brief ---- */
  function showReady() {
    cleanupFlight(); setScreen('ready');
    st.flight = null;
    const n = st.attempt + 1;
    const g = wrightNextGust(st.attempt, 0);
    mount((root) => {
      root.className = 'screen wr wr-dark';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + XN('readyK', n) + '</div>' +
          '<h2 class="wr-h">' + X('readyH') + '</h2><p class="wr-p">' + X('readyS') + '</p></div>' +
        '<div class="wr-res"><div><b>' + st.res.attempts + '</b><span>' + X('attempts') + '</span></div>' +
          '<div><b>' + st.res.repairParts + '</b><span>' + X('parts') + '</span></div>' +
          '<div><b>' + st.res.daylight + '</b><span>' + X('daylight') + '</span></div></div>' +
        '<div class="wr-windcard"><span>' + X('wind') + '</span><b>' + K('西北风', 'NW') + ' 27 mph</b><i>' + XN('gustIn', Math.round(g)) + '</i></div>' +
        (st.pendingPrediction ? '<p class="wr-pred">' + X('pred') + X('pred_' + st.pendingPrediction) + '</p>' : '') +
        '<div class="wr-sum" id="wrSum"></div>' +
        '<div class="wr-foot"><button class="btn wr-btn" id="wrGo">' + X('launch') + '</button></div>';
      bar(root, X('bar'), { dark: true });
      const a = attrsOf(st.design);
      $('#wrSum', root).innerHTML = barRow(X('lift0'), a.liftoff, 'neutral') + barRow(X('stab'), a.stab, 'neutral') + barRow(X('resp'), a.resp, 'neutral');
      $('#wrGo', root).addEventListener('click', () => { A.boot(); launch(); });
    });
    APP.driver = { launch: () => launch(), home: safeHome };
  }

  function launch() {
    if (st.stage === 'flight' || (st.flight && !st.flight.over) || st.res.attempts <= 0) return;
    st.stage = 'flight';
    st.attempt += 1;
    st.res.attempts = Math.max(0, st.res.attempts - 1);
    st.flight = wrightInitFlight(st.design, st.attempt - 1, st.seed);
    st._finished = null;
    showFlight();
  }

  /* ---- flight ---- */
  function showFlight() {
    cleanupFlight(); setScreen('flight');
    mount((root) => {
      root.className = 'screen wr wr-fly';
      root.innerHTML =
        '<div class="wr-stagewrap">' +
          '<div class="wr-hud">' +
            '<div class="wr-clock"><span id="wrTime">0.0</span><i>/ ' + WRIGHT.winTime + '</i></div>' +
            '<div class="wr-alt" id="wrAlt">0 ft</div>' +
            '<div class="wr-msg" id="wrMsg" aria-live="polite"></div>' +
            '<button class="wr-exit" id="wrQuit" aria-label="exit">×</button>' +
          '</div>' +
          '<canvas id="wrScene" class="wr-canvas"></canvas>' +
          '<div class="wr-dbg" id="wrDbg" hidden></div>' +
        '</div>' +
        '<div class="wr-ctrl">' + padHTML() + '</div>';
      runFlight(root, $('#wrScene', root));
      $('#wrQuit', root).addEventListener('click', () => { A.click(); finishFlight(); });
    });
    APP.driver = {
      flight_input: (a) => { if (st._setFlightInput) st._setFlightInput(a); },
      finish_flight: () => finishFlight(),
      home: safeHome,
    };
  }

  function runFlight(root, cvs) {
    if (!cvs) return;
    stopRaf();
    const f = st.flight;
    const input = { pitch: 0, roll: 0 };
    const keys = { up: false, down: false, left: false, right: false };
    const timeEl = $('#wrTime', root), altEl = $('#wrAlt', root), msgEl = $('#wrMsg', root), dbg = $('#wrDbg', root);
    let acc = 0, last = 0, dbgOn = /wrdebug/.test(location.search);
    const STEP = WRIGHT.dt;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cleanup = bindAllInput(root, input, keys, true);
    const onDbg = (e) => { if (e.code === 'Backquote' || e.key === '`') dbgOn = !dbgOn; };
    window.addEventListener('keydown', onDbg);
    st._cleanupInput = () => { cleanup(); window.removeEventListener('keydown', onDbg); };
    st._setFlightInput = (a) => { input.pitch = clamp(+a.pitch || 0, -1, 1); input.roll = clamp(+a.roll || 0, -1, 1); input._auto = true; };

    const tick = (ts) => {
      if (!root.isConnected) { if (st._cleanupInput) st._cleanupInput(); st._cleanupInput = null; st._setFlightInput = null; raf = 0; return; }
      if (!last) last = ts;
      const dt = Math.min(0.1, (ts - last) / 1000); last = ts; acc += dt;
      let eff = effInput(input, keys, false);
      while (acc >= STEP && !f.over) {
        eff = effInput(input, keys, false);
        wrightStep(f, st.design, eff, STEP);
        acc -= STEP;
        if (!input._auto) { if (!input._holdPitch) input.pitch *= 0.82; if (!input._holdRoll) input.roll *= 0.86; }
      }
      paintScene(cvs, f, st.design, eff, reduce);
      syncSticks(root, eff.roll, eff.pitch);
      if (timeEl) timeEl.textContent = f.ctrlT.toFixed(1);
      if (altEl) altEl.textContent = Math.max(0, Math.round((f.alt - 0.07) / 0.9 * 30)) + ' ft';
      if (msgEl) {
        const gust = wrightNextGust(f.attempt, f.t);
        if (f.stallT > 0.25) { msgEl.textContent = X('stallW'); msgEl.className = 'wr-msg bad'; }
        else if (Math.abs(f.roll) > WRIGHT.rollDanger + 6) { msgEl.textContent = X('rollWarn'); msgEl.className = 'wr-msg bad'; }
        else if (f.pio >= 3 && f.t < 9) { msgEl.textContent = X('oscWarn'); msgEl.className = 'wr-msg warn'; }
        else if (gust < 1.2) { msgEl.textContent = K('阵风', 'GUST'); msgEl.className = 'wr-msg warn'; }
        else { msgEl.textContent = ''; msgEl.className = 'wr-msg'; }
      }
      if (dbg) {
        dbg.hidden = !dbgOn;
        if (dbgOn) dbg.textContent = 'pitch ' + eff.pitch.toFixed(2) + '  roll ' + eff.roll.toFixed(2) + '\naoa ' + f.aoa.toFixed(1) + '  roll° ' + f.roll.toFixed(1) + '\nalt ' + f.alt.toFixed(2) + '  v ' + f.v.toFixed(2) + '\nstall ' + f.stallT.toFixed(2) + '  gust ' + wrightWind(f.seed, f.attempt, f.t).gust.toFixed(2) + '\nyaw ' + f.yawSlip.toFixed(2) + '  dmg ' + f.damage.toFixed(2);
      }
      if (f.over) { finishFlight(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  // Shared by training and flight: pointer pads + keyboard, returns a single cleanup.
  function bindAllInput(root, input, keys, flight) {
    const left = $('.wr-left', root), right = $('.wr-right', root);
    const captured = [];
    const attach = (el, axis) => {
      if (!el) return;
      let id = null, sx = 0, sy = 0;
      const down = (e) => {
        try { el.setPointerCapture(e.pointerId); captured.push([el, e.pointerId]); } catch (err) {}
        id = e.pointerId; sx = e.clientX; sy = e.clientY; el.classList.add('active'); e.preventDefault();
      };
      const move = (e) => {
        if (id !== e.pointerId) return;
        const r = el.getBoundingClientRect();
        if (axis === 'x') { input.roll = clamp((e.clientX - sx) / (r.width * 0.30), -1, 1); input._holdRoll = true; }
        else { input.pitch = clamp((e.clientY - sy) / (r.height * 0.32), -1, 1); input._holdPitch = true; }
        e.preventDefault();
      };
      const up = (e) => {
        if (id !== e.pointerId) return; id = null;
        if (axis === 'x') { input.roll = 0; input._holdRoll = false; } else { input.pitch = 0; input._holdPitch = false; }
        el.classList.remove('active');
        try { el.releasePointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      };
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el._wrDetach = () => {
        el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        el.classList.remove('active');
      };
    };
    attach(left, 'x'); attach(right, 'y');

    const reset = () => { input.pitch = 0; input.roll = 0; input._holdPitch = false; input._holdRoll = false; keys.up = keys.down = keys.left = keys.right = false; };
    const kd = (e) => {
      const k = e.key;
      if (k === 'w' || k === 'W' || k === 'ArrowUp') { keys.up = true; if (flight) e.preventDefault(); }
      if (k === 's' || k === 'S' || k === 'ArrowDown') { keys.down = true; if (flight) e.preventDefault(); }
      if (k === 'a' || k === 'A' || k === 'ArrowLeft') { keys.left = true; if (flight) e.preventDefault(); }
      if (k === 'd' || k === 'D' || k === 'ArrowRight') { keys.right = true; if (flight) e.preventDefault(); }
      if (k === ' ') { reset(); }
    };
    const ku = (e) => {
      const k = e.key;
      if (k === 'w' || k === 'W' || k === 'ArrowUp') keys.up = false;
      if (k === 's' || k === 'S' || k === 'ArrowDown') keys.down = false;
      if (k === 'a' || k === 'A' || k === 'ArrowLeft') keys.left = false;
      if (k === 'd' || k === 'D' || k === 'ArrowRight') keys.right = false;
    };
    const vis = () => { if (document.hidden) reset(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    window.addEventListener('blur', reset); document.addEventListener('visibilitychange', vis);
    return () => {
      if (left && left._wrDetach) left._wrDetach();
      if (right && right._wrDetach) right._wrDetach();
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', reset); document.removeEventListener('visibilitychange', vis);
      for (const [el, id] of captured) { try { el.releasePointerCapture(id); } catch (err) {} }
      reset();
    };
  }

  function effInput(input, keys, slow) {
    let p = input.pitch, r = input.roll;
    if (keys.up) p = 1; if (keys.down) p = -1; if (keys.left) r = -1; if (keys.right) r = 1;
    if (slow) { p *= 0.55; r *= 0.55; }
    return { pitch: clamp(p, -1, 1), roll: clamp(r, -1, 1) };
  }

  function syncSticks(root, roll, pitch) {
    const l = $('.wr-left .wr-stick-knob', root), r = $('.wr-right .wr-stick-knob', root);
    if (l) l.style.transform = 'translate(' + (clamp(roll, -1, 1) * 28).toFixed(1) + 'px,0)';
    if (r) r.style.transform = 'translate(0,' + (clamp(pitch, -1, 1) * 28).toFixed(1) + 'px)';
    const lp = $('.wr-left', root), rp = $('.wr-right', root);
    if (lp) lp.classList.toggle('active', Math.abs(roll) > 0.06);
    if (rp) rp.classList.toggle('active', Math.abs(pitch) > 0.06);
  }

  /* ---- scene ---- */
  function paintScene(c, f, design, input, reduce) {
    if (!c) return;
    const r = c.getBoundingClientRect();
    if (r.width < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) {
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    }
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = r.width, H = r.height;
    const horizon = H * 0.60;
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#1c2736'); sky.addColorStop(0.6, '#4a5666'); sky.addColorStop(1, '#7b776c');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);

    x.save(); x.translate(W / 2, horizon); x.rotate(-f.roll * Math.PI / 180 * 0.35); x.translate(-W / 2, -horizon);
    x.fillStyle = '#5e594d';
    x.beginPath(); x.moveTo(-W, horizon + 6);
    for (let i = 0; i <= 8; i++) { const px = (i / 8) * W; x.lineTo(px, horizon - Math.sin(i * 0.9) * 8 - 4); }
    x.lineTo(W * 2, H * 2); x.lineTo(-W, H * 2); x.closePath(); x.fill();
    x.fillStyle = '#4b463c';
    x.beginPath(); x.moveTo(-W, horizon + 40); x.quadraticCurveTo(W * 0.5, horizon + 20, W * 2, horizon + 46); x.lineTo(W * 2, H * 2); x.lineTo(-W, H * 2); x.closePath(); x.fill();
    x.restore();

    const alt = Math.max(0, f.alt);
    const planeY = horizon - 18 - Math.min(alt, 1.6) / 1.6 * (horizon - 54);
    x.fillStyle = 'rgba(10,14,20,' + (0.5 * (1 - Math.min(1, alt / 1.2))).toFixed(2) + ')';
    x.beginPath(); x.ellipse(W * 0.42, horizon + 56, 44 * (0.5 + alt * 0.2), 7, 0, 0, 7); x.fill();
    drawPlane(x, W * 0.42, planeY, 1, f.roll, input ? input.pitch : 0, input ? input.roll : 0, f.stallT, reduce ? 0 : f.t);
    const gust = Math.abs(wrightWind(f.seed, f.attempt, f.t).gust);
    if (gust > 0.12) {
      x.strokeStyle = 'rgba(238,226,201,' + Math.min(0.5, gust * 1.2).toFixed(2) + ')';
      x.lineWidth = 1;
      for (let i = 0; i < 6; i++) { const yy = H * (0.3 + i * 0.07); x.beginPath(); x.moveTo(W * 0.02, yy); x.lineTo(W * (0.22 + i * 0.04), yy - 6); x.stroke(); }
    }
  }

  function drawPlane(x, px, py, s, rollDeg, pitchIn, rollIn, stallT, clock) {
    x.save(); x.translate(px, py); x.rotate(rollDeg * Math.PI / 180 * 0.95);
    const warp = clamp(rollIn || 0, -1, 1) * 6;
    const flap = stallT > 0.25 ? Math.sin(clock * 40) * 2.4 : 0;
    x.strokeStyle = '#efe4cc'; x.lineWidth = 2.4 * s; x.lineCap = 'round'; x.lineJoin = 'round';
    x.beginPath(); x.moveTo(-52 * s, 16 * s + warp); x.lineTo(52 * s, 16 * s - warp); x.stroke();
    x.beginPath(); x.moveTo(-50 * s, -14 * s + warp + flap); x.lineTo(50 * s, -14 * s - warp + flap); x.stroke();
    x.lineWidth = 1.4 * s;
    for (const sx of [-38, -14, 14, 38]) { x.beginPath(); x.moveTo(sx * s, -14 * s + flap); x.lineTo(sx * s, 16 * s); x.stroke(); }
    x.lineWidth = 2 * s; x.beginPath(); x.moveTo(-60 * s, 2 * s); x.lineTo(46 * s, 6 * s); x.stroke();
    x.save(); x.translate(50 * s, 4 * s); x.rotate(-clamp(pitchIn || 0, -1, 1) * 0.5);
    x.beginPath(); x.moveTo(-8 * s, 0); x.lineTo(-8 * s, -9 * s); x.stroke(); x.restore();
    x.beginPath(); x.moveTo(-60 * s, 2 * s); x.lineTo(-70 * s, -8 * s); x.stroke();
    x.beginPath(); x.moveTo(-58 * s, 2 * s); x.lineTo(-68 * s, 10 * s); x.stroke();
    x.fillStyle = 'rgba(226,192,122,.95)'; x.beginPath(); x.arc(50 * s, 4 * s, 3.2 * s, 0, 7); x.fill();
    x.strokeStyle = 'rgba(226,192,122,.4)'; x.lineWidth = 1 * s;
    x.beginPath(); x.ellipse(50 * s, 4 * s, 2 * s, 11 * s, 0, 0, 7); x.stroke();
    x.restore();
  }

  /* ---- finalize / diagnosis ---- */
  function finishFlight() {
    stopRaf();
    if (st._cleanupInput) { try { st._cleanupInput(); } catch (e) {} st._cleanupInput = null; }
    st._setFlightInput = null;
    const f = st.flight;
    if (!f) { showReady(); return; }
    if (st._finished === f) return;
    st._finished = f;
    if (!f.over) { f.over = true; f.outcome = f.ctrlT >= WRIGHT.winTime ? 'flew' : 'short'; }
    const res = wrightResult(f, st.design);
    st.prevAttempt = st.lastResult;
    st.lastResult = res;
    st.attempts.push(res);
    st.diagnosis = wrightDiagnose(f, st.design);
    if (f.maxAoa > wrightModel(st.design).stallAoa + 2 || f.maxRoll > 24) st.gentle = false;
    if (res.controlledTime > st.best.controlledTime) st.best = { controlledTime: res.controlledTime, distance: res.distance, maxAlt: res.maxAlt, outcome: res.outcome };
    else if (res.distance > st.best.distance) st.best.distance = res.distance;
    if (res.won) { st.runWon = true; if (st.mode === 'story') st.completed = true; showResult(); }
    else showDiagnosis();
  }

  function evidence(id, res) {
    if (id === 'elevator') return K('迎角峰值 ' + res.maxAoa + '°，失速阈值 ' + res.stallAoa + '°', 'peak AoA ' + res.maxAoa + '°, stall at ' + res.stallAoa + '°');
    if (id === 'warp') return K('横滚峰值 ' + res.maxRoll + '°', 'peak roll ' + res.maxRoll + '°');
    if (id === 'pio') return K('俯仰反向修正 ' + res.pio + ' 次', res.pio + ' stick reversals');
    if (id === 'thrust') return K('最大高度 ' + Math.round(res.maxAlt * 100) + '% · 距离 ' + res.distance + ' ft', 'max alt ' + Math.round(res.maxAlt * 100) + '% · ' + res.distance + ' ft');
    return K('下沉率过大', 'sink rate too high');
  }

  function showDiagnosis() {
    cleanupFlight(); setScreen('diagnosis');
    const res = st.lastResult, prev = st.prevAttempt;
    let pick = null;
    const excluded = st.diagnosis[2];
    const cmp = prev ? ('<div class="wr-cmp">' +
      cmpItem(K('横滚峰值', 'peak roll'), prev.maxRoll + '°', res.maxRoll + '°') +
      cmpItem(K('迎角峰值', 'peak AoA'), prev.maxAoa + '°', res.maxAoa + '°') +
      cmpItem(K('受控时间', 'controlled'), prev.controlledTime.toFixed(1) + 's', res.controlledTime.toFixed(1) + 's') + '</div>') : '';
    mount((root) => {
      root.className = 'screen wr wr-paper';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + X('diagK') + '</div>' +
          '<h2 class="wr-h">' + X('diagH') + '</h2><p class="wr-p">' + X('diagS') + '</p></div>' +
        '<div class="wr-stage"><canvas id="wrReplay" width="720" height="280"></canvas></div>' +
        '<div class="wr-outcome">' + X('o_' + (res.outcome || 'short')) + ' · ' + res.controlledTime.toFixed(1) + 's · ' + res.distance + ' ft</div>' +
        cmp +
        '<div class="wr-cards" id="wrCards">' + st.diagnosis.map((id, i) =>
          '<button class="wr-card ' + (id === excluded ? 'excluded' : '') + '" data-c="' + id + '"><b>' + String.fromCharCode(65 + i) + '</b>' +
          '<span><strong>' + X('why_' + id) + '</strong><em>' + (id === excluded ? K('遥测未显示', 'not in the telemetry') + ' · ' : '') + evidence(id, res) + '</em></span></button>').join('') + '</div>' +
        '<div class="wr-verdict" id="wrVerdict"></div>' +
        '<div class="wr-foot"><button class="btn wr-btn" id="wrNext" disabled>' + X('repair') + '</button></div>';
      bar(root, X('bar'));
      drawReplay($('#wrReplay', root), res.tele || []);
      const next = $('#wrNext', root);
      root.querySelectorAll('.wr-card').forEach((b) => b.addEventListener('click', () => {
        A.click(); pick = b.dataset.c;
        root.querySelectorAll('.wr-card').forEach((o) => o.classList.toggle('sel', o === b));
        const ok = pick === st.diagnosis[0];
        $('#wrVerdict', root).textContent = ok ? X('diagOk') + ' ' + evidence(pick, res) : X('diagNo');
        next.disabled = false;
      }));
      next.addEventListener('click', () => { A.click(); st.diagnosisPick = pick; showModify(); });
    });
    APP.driver = { diagnose: (a) => { st.diagnosisPick = a.cause || st.diagnosis[0]; showModify(); }, home: safeHome };
  }

  function cmpItem(label, before, after) {
    return '<div><span>' + label + '</span><b>' + before + ' → ' + after + '</b></div>';
  }

  function drawReplay(c, tele) {
    if (!c) return;
    const x = c.getContext('2d'), W = c.width, H = c.height;
    x.fillStyle = '#f2e8d2'; x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(25,23,19,.18)'; x.lineWidth = 1; x.strokeRect(20, 20, W - 40, H - 40);
    x.beginPath(); x.moveTo(40, H - 40); x.lineTo(W - 40, H - 40); x.stroke();
    x.fillStyle = 'rgba(40,36,28,.6)'; x.font = '13px Georgia,serif';
    x.fillText(K('高度', 'ALTITUDE'), 34, 44);
    if (!tele || !tele.length) return;
    const maxT = Math.max(1, tele[tele.length - 1].t);
    const maxA = Math.max(0.4, ...tele.map((p) => p.alt));
    x.beginPath();
    tele.forEach((p, i) => {
      const px = 44 + (p.t / maxT) * (W - 90);
      const py = (H - 44) - (Math.max(0, p.alt) / maxA) * (H - 100);
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    });
    x.strokeStyle = '#8a4a34'; x.lineWidth = 2; x.stroke();
    tele.forEach((p) => {
      if (!p.stall) return;
      const px = 44 + (p.t / maxT) * (W - 90);
      const py = (H - 44) - (Math.max(0, p.alt) / maxA) * (H - 100);
      x.fillStyle = 'rgba(172,66,48,.55)'; x.beginPath(); x.arc(px, py, 3, 0, 7); x.fill();
    });
  }

  /* ---- modify ---- */
  function showModify() {
    cleanupFlight(); setScreen('modification');
    mount((root) => {
      root.className = 'screen wr wr-dark';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + X('modK') + '</div>' +
          '<h2 class="wr-h">' + XN('modH', st.res.repairParts) + '</h2><p class="wr-p">' + X('modS') + '</p></div>' +
        '<div class="wr-mods" id="wrMods">' + WRIGHT_MODS.map((m) =>
          '<button class="wr-mod" data-m="' + m + '" ' + (st.res.repairParts < 2 ? 'disabled' : '') + '>' +
            '<span><b>' + X('mod_' + m) + '</b><small>' + X('pred_' + m) + '</small></span><i>-2</i></button>').join('') + '</div>' +
        '<div class="wr-foot"><button class="btn wr-btn sm dark" id="wrSkip">' + X('skipMod') + '</button>' +
          '<button class="btn wr-btn" id="wrGo">' + X('continue') + '</button></div>';
      bar(root, X('bar'), { dark: true });
      let did = false;
      root.querySelectorAll('.wr-mod').forEach((b) => b.addEventListener('click', () => {
        if (did || st.res.repairParts < 2) return;
        A.paper(); did = true;
        st.design = wrightApplyMod(st.design, b.dataset.m);
        st.res.repairParts -= 2; st.modCount += 1; st.pendingPrediction = b.dataset.m;
        root.querySelectorAll('.wr-mod').forEach((o) => { o.disabled = true; });
        b.classList.add('done');
        toast(X('pred_' + b.dataset.m));
      }));
      $('#wrGo', root).addEventListener('click', () => { A.click(); afterModify(); });
      $('#wrSkip', root).addEventListener('click', () => { A.click(); afterModify(); });
    });
    APP.driver = {
      modify: (a) => { if (WRIGHT_MODS.includes(a.modification) && st.res.repairParts >= 2) { st.design = wrightApplyMod(st.design, a.modification); st.res.repairParts -= 2; st.modCount += 1; st.pendingPrediction = a.modification; } afterModify(); },
      continue: () => afterModify(),
      home: safeHome,
    };
  }

  function afterModify() {
    if (st.mode === 'free') { st.res.attempts = 1; st.flight = null; showReady(); return; }
    if (st.res.attempts > 0) showReady(); else showResult();
  }

  /* ---- result ---- */
  function showResult() {
    cleanupFlight(); setScreen('result');
    const won = st.runWon;
    const free = st.mode !== 'story';
    const b = st.best;
    const medals = wrightMedals({ best: st.best, completed: st.completed, attempts: st.attempts, modCount: st.modCount, gentle: st.gentle });
    const kick = won ? (free ? X('resFreeK') : X('resWinK')) : X('resLoseK');
    const head = won ? (free ? X('resFreeH') : X('resWinH')) : X('resLoseH');
    const sub = won ? (free ? X('resFreeS') : X('resWinS')) : X('resLoseS');
    mount((root) => {
      root.className = 'screen wr wr-paper';
      root.innerHTML =
        '<div class="wr-head"><div class="wr-k">' + kick + '</div><h2 class="wr-h">' + head + '</h2><p class="wr-p">' + sub + '</p></div>' +
        '<div class="wr-stage"><canvas id="wrSheet" width="720" height="620"></canvas></div>' +
        '<div class="wr-best"><div><b>' + b.controlledTime.toFixed(1) + 's</b><span>' + X('bestTime') + '</span></div>' +
          '<div><b>' + b.distance + 'ft</b><span>' + X('bestDist') + '</span></div></div>' +
        '<p class="wr-hist">' + X('vsHist') + '</p>' +
        '<div class="wr-medals">' + (medals.length ? medals.map((m) => '<span class="wr-medal">' + X('m_' + m) + '</span>').join('') : '<span class="wr-none">' + K('还没有勋章。', 'No medals yet.') + '</span>') + '</div>' +
        '<div class="wr-after"><h4>' + X('after') + '</h4><p>' + X('afterT') + '</p></div>' +
        '<div class="wr-foot"><div class="wr-rbtns">' +
          '<button class="btn wr-btn sm dark" id="wrSave">' + X('saveSheet') + '</button>' +
          '<button class="btn wr-btn sm dark" id="wrFree">' + X('free') + '</button>' +
        '</div><div class="wr-rbtns">' +
          '<button class="btn wr-btn sm dark" id="wrRetry">' + X('retry') + '</button>' +
          '<button class="btn wr-btn sm dark" id="wrRetryBal">' + X('retryBal') + '</button>' +
        '</div><div class="wr-rbtns"><button class="btn wr-btn sm dark" id="wrHome">' + X('home') + '</button></div></div>';
      bar(root, X('bar'));
      const sheet = $('#wrSheet', root);
      drawSheet(sheet, { won, best: b, design: st.design, medals, seed: st.seed });
      let kept = false;
      $('#wrSave', root).addEventListener('click', () => {
        if (!kept) { kept = true; const item = saveArtifact(sheet, { ep: 'wright', title: X('title'), sub: X('sub') }); if (item) { A.bell(); toast(X('saved')); } }
        downloadCanvas(sheet, 'history-traveler-wright.png');
      });
      $('#wrFree', root).addEventListener('click', () => { A.click(); startFree(); });
      $('#wrRetry', root).addEventListener('click', () => { A.click(); restartStory(true); });
      $('#wrRetryBal', root).addEventListener('click', () => { A.click(); restartStory(false); });
      $('#wrHome', root).addEventListener('click', safeHome);
    });
    APP.driver = {
      free_flight: () => startFree(),
      restart_attempts: () => restartStory(true),
      home: safeHome,
    };
  }

  function startFree() {
    st.mode = 'free'; st.seed = createDailyWindSeed(new Date().toISOString().slice(0, 10));
    st.res.attempts = 1; st.runWon = false; st.flight = null;
    st.diagnosis = []; st.lastResult = null; st.prevAttempt = null; st.attempts = [];
    showReady();
  }
  function restartStory(keepDesign) {
    st.mode = 'story';
    st.res = { attempts: WRIGHT.attempts, repairParts: WRIGHT.repairParts, daylight: WRIGHT.daylight };
    st.attempt = 0; st.attempts = []; st.modCount = 0; st.gentle = true;
    st.diagnosis = []; st.diagnosisPick = null; st.lastResult = null; st.prevAttempt = null;
    st.pendingPrediction = null; st.runWon = false; st.flight = null;
    if (!keepDesign) st.design = { camber: 2, elevatorTravel: 2, wingWarp: 2, propellerPitch: 2, rudderLink: 2, reinforcement: 0 };
    showReady();
  }

  function drawSheet(c, o) {
    if (!c) return;
    const x = c.getContext('2d'), W = c.width, H = c.height;
    const rnd = HTArt.mulberry32(o.seed || 7);
    x.fillStyle = '#f3ead6'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 240; i++) { x.strokeStyle = rnd() > 0.5 ? 'rgba(120,100,70,.05)' : 'rgba(255,252,242,.3)'; x.beginPath(); const px = rnd() * W, py = rnd() * H; x.moveTo(px, py); x.lineTo(px + 8, py + (rnd() - 0.5) * 2); x.stroke(); }
    x.strokeStyle = 'rgba(25,23,19,.16)'; x.strokeRect(24, 24, W - 48, H - 48);
    x.fillStyle = '#241f17'; x.font = '40px Georgia,serif'; x.fillText(X('title'), 52, 88);
    x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '13px Georgia,serif'; x.fillText('KITTY HAWK · 17 DEC 1903', 54, 114);
    const cx0 = 54, cy0 = 150, cw = W - 108, ch = 180;
    x.strokeStyle = 'rgba(25,23,19,.2)'; x.strokeRect(cx0, cy0, cw, ch);
    x.strokeStyle = 'rgba(25,23,19,.12)'; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(cx0, cy0 + ch * i / 4); x.lineTo(cx0 + cw, cy0 + ch * i / 4); x.stroke(); }
    x.beginPath(); x.strokeStyle = '#8a4a34'; x.lineWidth = 2.4;
    for (let i = 0; i <= 40; i++) {
      const px = cx0 + (i / 40) * cw;
      const rise = Math.sin((i / 40) * Math.PI) * Math.min(1, (o.best.controlledTime || 2) / 12) * 0.86;
      const py = cy0 + ch - rise * ch;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.stroke();
    x.fillStyle = 'rgba(40,36,28,.8)'; x.font = '15px Georgia,serif';
    const lines = [X('camber') + ' ' + o.design.camber + '  ·  ' + K('升降舵', 'Elevator') + ' ' + o.design.elevatorTravel,
      K('机翼扭转', 'Warp') + ' ' + o.design.wingWarp + '  ·  ' + K('桨距', 'Pitch') + ' ' + o.design.propellerPitch];
    lines.forEach((s, i) => x.fillText(s, 54, 366 + i * 24));
    x.fillStyle = '#241f17'; x.font = '30px Georgia,serif';
    x.fillText((o.best.controlledTime || 0).toFixed(1) + ' s', 54, 440);
    x.font = '15px Georgia,serif'; x.fillStyle = 'rgba(60,54,44,.6)';
    x.fillText((o.best.distance || 0) + ' ft  ·  ' + (o.won ? X('o_flew') : X('o_' + (o.best.outcome || 'short'))), 54, 466);
    x.fillStyle = 'rgba(40,36,28,.75)'; x.font = '14px Georgia,serif';
    (o.medals || []).forEach((m, i) => x.fillText('· ' + X('m_' + m), 54, 498 + i * 22));
    const sz = 60, sx = W - 96, sy = H - 104;
    x.fillStyle = '#ac4230'; x.fillRect(sx, sy, sz, sz);
    x.fillStyle = 'rgba(246,232,212,.92)'; x.font = '24px Georgia,serif'; x.textAlign = 'center';
    x.fillText('旅', sx + sz / 2, sy + 26); x.fillText('人', sx + sz / 2, sy + 50); x.textAlign = 'left';
  }

  showIntro();
}
