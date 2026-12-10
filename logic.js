// 历史旅人 · History Traveler — historical data, scoring and a deterministic session
// model of every episode (used by openmotion_game_simulate). The browser game imports
// the night data, the scorers, the paper model, the Nightingale/Lovelace/Wright models
// and the daily code.

export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 30, serverTick: true };

export const EPISODE_IDS = ['galileo', 'hokusai', 'zhangheng', 'cailun', 'nightingale', 'lovelace', 'wright'];

export const config = {
  timeLimit: 1800,
  wagerNight: 4,
  print: { offsetMax: 26 },
  paper: { budget: 12, slots: 10 },
  ward: { oil: 6, points: 8 },
};

export const GALILEO_NIGHTS = [
  { id: 'n1', label: '1610 · I · 7',  en: '7 Jan 1610',  cloudy: false, moons: [ { id: 'a', x: -3.00 }, { id: 'b', x: -1.90 }, { id: 'c', x: -1.05 } ] },
  { id: 'n2', label: '1610 · I · 8',  en: '8 Jan 1610',  cloudy: false, moons: [ { id: 'a', x: -2.35 }, { id: 'b', x: 1.25 }, { id: 'c', x: 2.55 } ] },
  { id: 'n3', label: '1610 · I · 9',  en: '9 Jan 1610',  cloudy: true,  moons: [] },
  { id: 'n4', label: '1610 · I · 10', en: '10 Jan 1610', cloudy: false, moons: [ { id: 'a', x: -4.05 }, { id: 'b', x: -1.45 }, { id: 'c', x: 2.05 }, { id: 'd', x: 3.35 } ] },
  { id: 'n5', label: '1610 · I · 12', en: '12 Jan 1610', cloudy: false, moons: [ { id: 'a', x: 1.15 } ] },
  { id: 'n6', label: '1610 · I · 13', en: '13 Jan 1610', cloudy: false, moons: [ { id: 'a', x: -4.60 }, { id: 'b', x: -2.30 }, { id: 'c', x: 2.15 }, { id: 'd', x: 3.95 } ] },
];

export const WAGERS = ['one', 'back', 'unsure'];
export const CLAIMS = ['stars', 'orbit', 'lens'];
export const ANSWERS = ['a1', 'a2', 'a3'];

export function scoreHokusai(h) {
  const reg = h.reg == null ? config.print.offsetMax : h.reg;
  const align = Math.max(0, 1 - reg / config.print.offsetMax);
  const press = Math.max(0, Math.min(1, h.press || 0));
  const value = align * 45 + press * 45 + 10;
  const grade = value >= 92 ? '甲' : value >= 80 ? '乙' : value >= 66 ? '丙' : '丁';
  return { align, press, value: Math.round(value), grade, reg };
}

/* ------------------------------------------------------------ paper mill */

export const CAI_MATS = {
  bark: { cost: 2, s: 1.00, f: 0.30, imp: 0.06, max: 10 },
  hemp: { cost: 2, s: 0.78, f: 0.92, imp: 0.05, max: 4 },
  rag:  { cost: 1, s: 0.52, f: 0.62, imp: 0.22, max: 10 },
  net:  { cost: 1, s: 0.80, f: 0.22, imp: 0.72, max: 10 },
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));

export function caiRecipe(r) {
  const rr = r || {};
  let n = 0, cost = 0, s = 0, f = 0, imp = 0, kinds = 0;
  for (const k of Object.keys(CAI_MATS)) {
    const c = rr[k] || 0, m = CAI_MATS[k];
    if (c > 0) kinds += 1;
    n += c; cost += c * m.cost; s += c * m.s; f += c * m.f; imp += c * m.imp;
  }
  if (!n) return { n: 0, cost: 0, kinds: 0, S: 0, F: 0, imp: 0, cheap: 0, unit: 0 };
  const unit = cost / n;
  return { n, cost, kinds, S: s / n, F: f / n, imp: imp / n, cheap: clamp01(2 - unit), unit };
}

export function caiSheet(R, ps, over, form, press, timing) {
  const even = clamp01(form && form.even != null ? form.even : 0.6);
  const thick = clamp01(form && form.thick != null ? form.thick : 0.5);
  const strength = clamp01(0.30 + 0.60 * R.S + 0.22 * (ps * 0.55 + press * 0.45)
    - 0.42 * over - 0.30 * R.imp * (1 - even) - 0.26 * (1 - timing));
  const writable = clamp01(0.20 + 0.62 * R.F + 0.26 * ps - 0.30 * R.imp * (0.5 + 0.5 * (1 - even))
    - 0.34 * Math.abs(thick - 0.5) * 2);
  const holey = (thick < 0.30 ? 0.45 : 0) + R.imp * 0.5 + (1 - even) * 0.45 > 0.62;
  const torn = strength < 0.46 || timing < 0.34;
  const q = clamp01(0.45 * strength + 0.55 * writable) * (holey ? 0.72 : 1) * (torn ? 0.6 : 1);
  return { even, thick, strength, writable, holey, torn, bleed: writable < 0.55, q };
}

export function caiMetrics(state) {
  const ps = (state.cai && state.cai.pulls) || [];
  if (!ps.length) return { single: 0, stable: 0, cheap: 0 };
  const single = Math.max(...ps.map((p) => p.q));
  const th = ps.map((p) => p.thick), ev = ps.map((p) => p.even);
  const sd = (arr) => {
    const m = arr.reduce((a, b) => a + b, 0) / arr.length;
    return Math.sqrt(arr.reduce((a, b) => a + (b - m) * (b - m), 0) / arr.length);
  };
  const avgQ = ps.reduce((a, p) => a + p.q, 0) / ps.length;
  const stable = clamp01(1 - (sd(th) * 2.4 + sd(ev) * 1.4)) * (0.6 + 0.4 * avgQ);
  const R = caiRecipe(state.cai.recipe);
  const cheap = clamp01(R.cheap * 0.75 + avgQ * 0.25);
  return { single: clamp01(single), stable: clamp01(stable), cheap: clamp01(cheap) };
}

/* ----------------------------------------------------- Nightingale (1854) */

export const NIGHT_AREAS = ['beds', 'water', 'kitchen', 'laundry', 'drain', 'register'];

export const NIGHT_MEASURES = {
  drain:     { cost: 3, eff: { hygiene: 22, trust: -6 } },
  water:     { cost: 2, eff: { hygiene: 14, survival: 6 } },
  laundry:   { cost: 2, eff: { hygiene: 12, trust: -7 } },
  beds:      { cost: 2, eff: { hygiene: 10, survival: 10, capacity: -8 } },
  kitchen:   { cost: 2, eff: { survival: 16, hygiene: -2 } },
  record:    { cost: 1, eff: { records: 18 } },
  nightcare: { cost: 2, eff: { survival: 14, trust: -8 } },
};

export const NIGHT_OWNERS = {
  drain: 'clean', water: 'quarter', laundry: 'nurse', beds: 'clean',
  kitchen: 'quarter', record: 'nurse', nightcare: 'nurse',
};

export const NIGHT_TESTIMONY = {
  medic:   { clue: null,      honest: 'verify' },
  nurse:   { clue: 'laundry', honest: 'support' },
  quarter: { clue: null,      honest: 'verify' },
  wounded: { clue: 'water',   honest: 'support' },
};

export const NIGHT_CARDS = [
  { id: 'r1', cat: 'wound',   need: 0 },
  { id: 'r2', cat: 'disease', need: 35 },
  { id: 'r3', cat: 'disease', need: 55 },
  { id: 'r4', cat: 'wound',   need: 25 },
  { id: 'r5', cat: 'unknown', need: 999 },
];

const clampS = (v) => Math.max(0, Math.min(100, v));
function nightAdd(s, eff) {
  for (const k in eff) {
    if (k === 'capacity') s.capacity = (s.capacity || 0) + eff[k];
    else s[k] = clampS((s[k] || 0) + eff[k]);
  }
}
function nightNeg(eff) { const o = {}; for (const k in eff) o[k] = -eff[k]; return o; }

export function nightJudge(t, verdict, clues) {
  const hasClue = t.clue ? clues.includes(t.clue) : false;
  const honest = t.clue ? (hasClue ? 'support' : 'cant') : 'verify';
  if (verdict === honest) return { trust: 5, reform: 1 };
  if (verdict === 'support' && honest !== 'support') return { trust: -5 };
  return { trust: 1, reform: 1 };
}

export function nightClassify(card, bin, records) {
  const readable = records >= card.need;
  if (card.cat === 'unknown') return bin === 'unknown' ? { reform: 2 } : { reform: -2 };
  if (!readable) return bin === 'unknown' ? { reform: 1 } : { reform: -2 };
  return bin === card.cat ? { reform: 5 } : { reform: -3 };
}

export function nightEnding(s) {
  const h = s.hygiene, su = s.survival, tr = s.trust, rf = s.reform;
  if (rf < 30) return 'unseen';
  if (h >= 48 && su >= 48 && tr >= 48 && rf >= 48) return 'system';
  if (rf >= 52 && tr < 46) return 'testimony';
  if (tr >= 50 && su >= 46 && rf < 52) return 'cared';
  return 'lamp';
}

function nightInit() {
  return {
    arrived: [], oil: config.ward.oil, clues: [], verdicts: {},
    points: config.ward.points, measures: [], capacity: 0,
    weak: null, event: null, eventResp: null, rules: [], bins: {},
    materials: [], respond: null,
    states: { hygiene: 30, survival: 30, trust: 34, reform: 22, records: 20 },
    ending: null,
  };
}

/* ------------------------------------------------------- Lovelace (1843) */

export const LACE_IMAG = ['music', 'pattern', 'text'];

function laceInit() {
  return {
    corr: 0, misreads: 0, traceUsed: false, loopOk: null,
    imagKind: null, imagExplored: 0, demoOk: null, arranged: null,
    order: 40, trace: 35, debug: 35, imag: 30, title: null,
  };
}

export function lovelaceTitle(l) {
  if (l.imagExplored >= 2) return 'weaver';
  if (l.corr >= 2) return 'patient';
  if (l.traceUsed && l.debug >= 48) return 'tracer';
  return 'arranger';
}

export function laceMetrics(l) {
  return { order: clampS(l.order), trace: clampS(l.trace), debug: clampS(l.debug), imag: clampS(l.imag) };
}

/* --------------------------------------------------------- Wright (1903) */
// One pure flight model, shared by wright.js (browser) and this file (simulator).
// Angles are DEGREES throughout (pitch/aoa and roll), so the drawn attitude and the
// judged thresholds use the same unit. Roll is a target-angle + damped-velocity model:
// full stick reaches ~17 deg in 0.6 s and ~30 deg in 1.2 s, and eases back on release.

export const WRIGHT = {
  attempts: 4, repairParts: 6, daylight: 4,
  winTime: 12,
  floor: 0.14,
  dt: 0.1,
  maxT: 40,
  rollDanger: 26,     // controlled roll limit (deg)
  rollCrash: 55,      // wingtip strike threshold (deg)
  history: { time: 12, distance: 120, fourth: 852 },
};

const wclamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Design choices -> handling numbers.
export function wrightModel(d) {
  const c = d.camber, e = d.elevatorTravel, w = d.wingWarp, p = d.propellerPitch, r = d.rudderLink || 2;
  const reinforce = d.reinforcement ? 1 : 0;
  return {
    trim: 6 - 0.4 * (c - 2),
    pitchMax: 8 + 1.6 * (e - 2),
    stallAoa: 12 - 1.0 * (c - 2),
    pitchResp: 2.0 + 0.5 * (e - 2),
    climbMax: 0.62 * (1 - 0.04 * reinforce),
    maxRoll: 34 + 7 * (w - 2),
    rollResponse: 3.0 + 0.8 * w,
    rollDamp: 2.6 - 0.25 * w,
    gustRoll: 18 + 4 * (w - 2),
    thrust: (1.00 + 0.08 * (p - 2)) * (1 - 0.04 * reinforce),
    coordination: 0.45 + r * 0.2,
    reinforce,
  };
}

const GUST_TIMES = [[3.0], [3.5, 6.5], [4.0, 7.5], [2.5, 5.5, 8.5]];
export function wrightNextGust(attempt, t) {
  const times = GUST_TIMES[Math.min(attempt, 3)] || [];
  let best = Infinity;
  for (const g of times) { const d = g - t; if (d > 0 && d < best) best = d; }
  return best;
}

export function wrightWind(seed, attempt, t) {
  const sway = Math.sin((t + attempt * 1.7 + seed * 0.013) * 0.9) * 0.10;
  const times = GUST_TIMES[Math.min(attempt, 3)] || [];
  let gust = 0;
  for (let i = 0; i < times.length; i++) {
    const d = t - times[i];
    if (d > -1.2 && d < 1.3) gust += Math.exp(-d * d * 3) * 0.42 * ((attempt + i) % 2 ? 1 : -1);
  }
  return { gust: sway + gust, upcoming: wrightNextGust(attempt, t) };
}

export function wrightInitFlight(design, attempt, seed) {
  const m = wrightModel(design);
  return {
    t: 0, v: 1.10, alt: 0.07, vy: 0.22, pitch: m.trim, roll: 0, rollVel: 0, yawSlip: 0,
    aoa: m.trim, stallT: 0, dist: 0, ctrlT: 0, maxAlt: 0.07, maxRoll: 0, maxAoa: m.trim,
    maxYaw: 0, pio: 0, lastIp: 0, damage: 0, over: false, outcome: null,
    tele: [], attempt, seed,
  };
}

function wrightClassify(f, m) {
  if (f.ctrlT >= WRIGHT.winTime) return 'flew';
  if (f.maxAoa > m.stallAoa + 1) return 'stall';
  if (f.maxRoll >= 40) return 'wingtip';
  if (f.vy < -0.55) return 'hard';
  return 'short';
}

// One physics step. input = { pitch:-1..1, roll:-1..1 } (pitch +1 = nose up).
export function wrightStep(f, design, input, dt) {
  if (f.over) return f;
  const m = wrightModel(design);
  const wind = wrightWind(f.seed, f.attempt, f.t);
  const ip = wclamp((input && input.pitch) || 0, -1, 1);
  const ir = wclamp((input && input.roll) || 0, -1, 1);

  // --- pitch / angle of attack ---
  f.aoa = m.trim + ip * m.pitchMax;
  let targetClimb;
  if (f.aoa > m.stallAoa) { f.stallT += dt; targetClimb = -0.55; }
  else { f.stallT = Math.max(0, f.stallT - dt * 0.6); targetClimb = ip * m.climbMax; }
  f.vy += (targetClimb - f.vy) * Math.min(1, m.pitchResp * dt);
  f.vy *= 0.99;
  f.alt += f.vy * dt;

  // --- roll: target angle + damped velocity ---
  const targetRoll = ir * m.maxRoll + wind.gust * m.gustRoll;
  f.rollVel += (targetRoll - f.roll) * m.rollResponse * dt;
  f.rollVel *= Math.exp(-m.rollDamp * dt);
  f.roll += f.rollVel * dt;
  f.roll = wclamp(f.roll, -72, 72);

  // --- rudder linkage / adverse yaw ---
  const adverse = ir * 0.65 * (1 - m.coordination);
  f.yawSlip += adverse * dt;
  f.yawSlip *= Math.exp(-(1.2 + m.coordination) * dt);

  // --- speed: thrust eased, damage and sideslip drag ---
  f.v += (m.thrust - 0.05 * f.damage - f.v) * Math.min(1, 0.8 * dt);
  f.v -= Math.abs(f.yawSlip) * 0.35 * dt;
  f.v = wclamp(f.v, 0.25, 1.9);
  f.dist += f.v * dt * 12;

  // --- pilot-induced oscillation ---
  const sgn = ip > 0.25 ? 1 : ip < -0.25 ? -1 : 0;
  if (sgn && f.lastIp && sgn !== f.lastIp) f.pio += 1;
  if (sgn) f.lastIp = sgn;

  f.t += dt;
  f.maxAlt = Math.max(f.maxAlt, f.alt);
  f.maxRoll = Math.max(f.maxRoll, Math.abs(f.roll));
  f.maxAoa = Math.max(f.maxAoa, f.aoa);
  f.maxYaw = Math.max(f.maxYaw, Math.abs(f.yawSlip));

  const controlled = f.alt > WRIGHT.floor && f.stallT < 0.5 && Math.abs(f.roll) < WRIGHT.rollDanger;
  if (controlled) f.ctrlT += dt;
  else if (f.alt > WRIGHT.floor && f.stallT >= 0.5) f.ctrlT = Math.max(0, f.ctrlT - dt * 0.5);

  if (f.tele.length < 400 && (f.tele.length === 0 || f.t - f.tele[f.tele.length - 1].t >= 0.1)) {
    f.tele.push({ t: +f.t.toFixed(2), alt: +f.alt.toFixed(3), pitch: +f.aoa.toFixed(2), roll: +f.roll.toFixed(2), v: +f.v.toFixed(3), stall: f.stallT > 0.3 });
  }

  if (f.ctrlT >= WRIGHT.winTime) { f.over = true; f.outcome = 'flew'; }
  else if (f.alt <= 0 && f.t > 0.3) {
    f.over = true;
    f.outcome = wrightClassify(f, m);
    f.damage = Math.min(1, f.damage + (m.reinforce ? 0.05 : 0.09));
  } else if (Math.abs(f.roll) >= WRIGHT.rollCrash) {
    f.over = true; f.outcome = 'wingtip';
    f.damage = Math.min(1, f.damage + (m.reinforce ? 0.06 : 0.13));
  } else if (f.t >= WRIGHT.maxT) { f.over = true; f.outcome = wrightClassify(f, m); }
  return f;
}

// Stabilising controller (autopilot and training hint).
export function wrightAuto(f, design) {
  const wind = wrightWind(f.seed, f.attempt, f.t);
  const targetAlt = 0.72;
  const ip = wclamp(1.1 * (targetAlt - f.alt) - 1.5 * f.vy, -1, 1);
  const ir = wclamp(-f.roll * 0.06 - wind.gust * 0.35, -1, 1);
  return { pitch: ip, roll: ir };
}

// Three diagnosis ids: the main cause, a real secondary, and a plausible-but-excluded
// candidate the telemetry rules out. Never an unrelated fault.
export function wrightDiagnose(f, design) {
  const m = wrightModel(design);
  const stall = f.outcome === 'stall' || f.maxAoa > m.stallAoa + 0.5;
  const rollBad = f.maxRoll > 16 || f.outcome === 'wingtip';
  const pioBad = f.pio >= 3;
  const short = f.outcome === 'short' || f.maxAlt < 0.3;
  const hard = f.outcome === 'hard';
  const main = stall ? 'elevator' : rollBad ? 'warp' : hard ? 'approach' : short ? 'thrust' : pioBad ? 'pio' : 'elevator';
  const pool = ['elevator', 'warp', 'pio', 'thrust', 'approach'].filter((x) => x !== main);
  const evidence = { warp: rollBad, pio: pioBad, thrust: short, approach: hard, elevator: stall };
  let secondary = null;
  for (const id of pool) { if (evidence[id]) { secondary = id; break; } }
  if (!secondary) secondary = pool[0];
  const excluded = pool.find((id) => id !== secondary && !evidence[id]) || pool.find((id) => id !== secondary);
  return [main, secondary, excluded].filter(Boolean).slice(0, 3);
}

export function wrightResult(f, design) {
  const m = wrightModel(design || { camber: 2, elevatorTravel: 2, wingWarp: 2, propellerPitch: 2, rudderLink: 2, reinforcement: 0 });
  return {
    outcome: f.outcome,
    controlledTime: +f.ctrlT.toFixed(2),
    distance: Math.round(f.dist),
    maxAlt: +f.maxAlt.toFixed(2),
    maxRoll: Math.round(f.maxRoll),
    maxAoa: +f.maxAoa.toFixed(1),
    stallAoa: +m.stallAoa.toFixed(1),
    maxYaw: +f.maxYaw.toFixed(2),
    damage: +f.damage.toFixed(2),
    pio: f.pio,
    tele: f.tele.slice(),
    won: f.outcome === 'flew' || f.ctrlT >= WRIGHT.winTime,
  };
}

export const WRIGHT_MODS = ['trim_elevator', 'add_warp', 'reinforce', 'reprop', 'rudder'];

export function wrightApplyMod(design, mod) {
  const d = Object.assign({}, design);
  if (mod === 'trim_elevator') d.elevatorTravel = wclamp(d.elevatorTravel - 1, 1, 3);
  else if (mod === 'add_warp') d.wingWarp = wclamp(d.wingWarp + 1, 1, 3);
  else if (mod === 'reinforce') d.reinforcement = 1;
  else if (mod === 'reprop') d.propellerPitch = wclamp(d.propellerPitch + 1, 1, 3);
  else if (mod === 'rudder') d.rudderLink = wclamp(d.rudderLink + 1, 1, 3);
  return d;
}

export function wrightMedals(W) {
  const m = [], b = W.best;
  if (b.controlledTime >= 4) m.push('liftoff');
  if (W.completed) m.push('twelve');
  if (b.distance >= WRIGHT.history.fourth) m.push('eightfiftytwo');
  if (W.completed && W.attempts.length <= 1) m.push('firsttry');
  if (W.completed && (W.modCount || 0) === 0) m.push('nowood');
  if (W.completed && (W.gentle !== false)) m.push('lighthand');
  return m;
}

export function createDailyWindSeed(dateStr) {
  let h = 0; const s = String(dateStr || '1903-12-17');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 100000;
}

function wrightInit() {
  return {
    stage: 'intro', mode: 'story', seed: 19031217,
    design: { camber: 2, elevatorTravel: 2, wingWarp: 2, propellerPitch: 2, rudderLink: 2, reinforcement: 0 },
    resources: { attempts: WRIGHT.attempts, repairParts: WRIGHT.repairParts, daylight: WRIGHT.daylight },
    tunnel: { samples: [], selected: null, tested: false },
    flight: null, attempt: 0, modCount: 0, gentle: true,
    attempts: [], diagnosis: [], diagnosisPick: null, trainingDone: false,
    best: { controlledTime: 0, distance: 0, maxAlt: 0, outcome: null },
    medals: [], completed: false, lastResult: null,
  };
}

function wrightFinishFlight(state) {
  const W = state.wright, f = W.flight;
  const res = wrightResult(f, W.design);
  W.attempts.push({ attempt: W.attempt, outcome: res.outcome, controlledTime: res.controlledTime, distance: res.distance, maxAlt: res.maxAlt, maxRoll: res.maxRoll, maxAoa: res.maxAoa, pio: res.pio });
  W.lastResult = res;
  W.diagnosis = wrightDiagnose(f, W.design);
  if (f.maxAoa > wrightModel(W.design).stallAoa + 2 || f.maxRoll > 24) W.gentle = false;
  if (res.controlledTime > W.best.controlledTime) W.best = { controlledTime: res.controlledTime, distance: res.distance, maxAlt: res.maxAlt, outcome: res.outcome };
  else if (res.distance > W.best.distance) W.best.distance = res.distance;

  if (res.won) {
    if (W.mode === 'story') W.completed = true;
    W.stage = 'result'; W.medals = wrightMedals(W);
    state.score = Math.round(res.controlledTime * 10 + res.distance / 10);
    state.result = 'win'; state.phase = 'win'; state.screen = 'wright';
  } else {
    W.stage = 'diagnosis';
  }
}

export function dayNumber(dateStr) {
  const t = Date.parse(dateStr + 'T00:00:00Z');
  const base = Date.parse('2024-01-01T00:00:00Z');
  return Math.max(1, Math.floor((t - base) / 86400000) + 1);
}

export function dailyCode(dateStr) {
  const n = dayNumber(dateStr);
  return { n, episode: EPISODE_IDS[(n - 1) % EPISODE_IDS.length] };
}

// ---------- deterministic session ----------

export function setup(ctx, players) {
  const id = (players && players[0]) || 'player-1';
  const records = {};
  for (const n of GALILEO_NIGHTS) records[n.id] = { taps: [], cloud: false };
  return {
    selfId: id, players: { [id]: { id, x: 0, z: 0, connected: true } },
    episode: null, screen: 'home', night: 0, aimed: false, tapped: [], records,
    wager: null, claim: null, evidence: [], answer: null,
    hoku: { carve: null, blue: null, reg: null, press: null },
    zhang: { align: null, records: [], dir: null, submit: null },
    cai: { opened: false, recipe: null, ps: 0, over: 0, form: null, press: 0, timing: 0, boost: null, pulls: [], pick: null },
    nite: nightInit(),
    lace: laceInit(),
    wright: wrightInit(),
    phase: 'playing', result: null, score: 0, tick: ctx.tick, startTick: ctx.tick,
  };
}

export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return !!state.result;
  if (state.result) return false;
  const g = state.episode === 'galileo', h = state.episode === 'hokusai', z = state.episode === 'zhangheng';
  const c = state.episode === 'cailun', nn = state.episode === 'nightingale', l = state.episode === 'lovelace';
  const wr = state.episode === 'wright';
  const sc = state.screen;
  const N = state.nite, L = state.lace, W = state.wright;
  switch (action.type) {
    case 'begin': return EPISODE_IDS.includes(action.episode);
    case 'aim': return g && sc === 'galileo' && !state.aimed;
    case 'tap': return g && sc === 'galileo' && state.aimed;
    case 'record': {
      if (!(g && sc === 'galileo')) return false;
      const n = GALILEO_NIGHTS[state.night];
      if (n.cloudy) return true;
      return state.tapped.length >= (state.night === GALILEO_NIGHTS.length - 1 ? 2 : 1);
    }
    case 'wager': return g && sc === 'wager' && WAGERS.includes(action.choice);
    case 'judge': return g && sc === 'judge' && CLAIMS.includes(action.choice);
    case 'evidence': return g && sc === 'evidence' && Array.isArray(action.nights) && action.nights.length === 2
      && action.nights[0] !== action.nights[1] && action.nights.every(id => GALILEO_NIGHTS.some(n => n.id === id));
    case 'answer': return g && sc === 'answer' && ANSWERS.includes(action.choice);
    case 'register': return h && sc === 'register';
    case 'blue': return h && sc === 'blue';
    case 'carve': return h && sc === 'carve';
    case 'press': return h && sc === 'press';
    case 'pull': return h && sc === 'pull';
    case 'level': return z && sc === 'level' && Number.isFinite(action.align);
    case 'disturb': return z && sc === 'disturb' && (action.choice === 'record' || action.choice === 'ignore');
    case 'find': return z && sc === 'find' && Number.isInteger(action.dragon) && action.dragon >= 0 && action.dragon < 8;
    case 'direction': return z && sc === 'report' && Number.isInteger(action.direction) && action.direction >= 0 && action.direction < 8;
    case 'report': return z && sc === 'report' && typeof action.submit === 'boolean';
    case 'caiOpen': return c && sc === 'opening';
    case 'caiRecipe': {
      if (!(c && sc === 'recipe') || !action.recipe || typeof action.recipe !== 'object') return false;
      const R = caiRecipe(action.recipe);
      return R.n >= 2 && R.n <= config.paper.slots && R.kinds >= 2 && R.cost <= config.paper.budget;
    }
    case 'caiPound': return c && sc === 'pound' && Number.isFinite(action.pos);
    case 'caiForm': return c && sc === 'form' && Number.isFinite(action.even) && Number.isFinite(action.thick);
    case 'caiPress': return c && sc === 'press';
    case 'caiAdjust': return c && sc === 'trial';
    case 'caiBatch': return c && sc === 'adjust';
    case 'caiPick': return c && sc === 'choice' && ['single', 'stable', 'cheap'].includes(action.pick);
    case 'nArrive': return nn && sc === 'n_arrive' && ['soldier', 'water', 'register'].includes(action.object);
    case 'nInspect': return nn && sc === 'n_rounds' && NIGHT_AREAS.includes(action.area) && N.oil > 0 && !N.clues.includes(action.area);
    case 'nProceed': return nn && sc === 'n_rounds' && N.clues.length >= 1;
    case 'nTestimony': return nn && sc === 'n_testimony' && NIGHT_TESTIMONY[action.id] && ['support', 'verify', 'cant'].includes(action.verdict) && !(action.id in N.verdicts);
    case 'nAllocate': return nn && sc === 'n_allocate' && NIGHT_MEASURES[action.measure]
      && (N.measures.includes(action.measure) || N.points >= NIGHT_MEASURES[action.measure].cost);
    case 'nCommit': return nn && sc === 'n_allocate' && N.measures.length >= 1;
    case 'nEvent': return nn && sc === 'n_event' && ['shift', 'overtime', 'hold'].includes(action.response);
    case 'nRule': return nn && sc === 'n_rule' && NIGHT_MEASURES[action.measure]
      && ['nurse', 'medic', 'quarter', 'clean'].includes(action.owner)
      && N.rules.length < 2 && !N.rules.some(r => r.measure === action.measure);
    case 'nClassify': return nn && sc === 'n_data' && NIGHT_CARDS.some(cc => cc.id === action.card)
      && ['wound', 'disease', 'unknown'].includes(action.bin) && !(action.card in N.bins);
    case 'nMaterial': return nn && sc === 'n_committee' && ['story', 'stats', 'cost'].includes(action.id)
      && (N.materials.includes(action.id) || N.materials.length < 2);
    case 'nRespond': return nn && sc === 'n_committee' && [0, 1, 2].includes(action.choice) && N.materials.length >= 2;
    case 'lLoom': return l && sc === 'l_weave';
    case 'lDemo': return l && sc === 'l_parts' && typeof action.ok === 'boolean';
    case 'lArrange': return l && sc === 'l_arrange' && typeof action.ok === 'boolean';
    case 'lRun': return l && sc === 'l_run';
    case 'lDebug': return l && sc === 'l_debug' && typeof action.trace === 'boolean';
    case 'lBrake': return l && sc === 'l_loop';
    case 'lLoop': return l && sc === 'l_loop' && typeof action.ok === 'boolean';
    case 'lImagine': return l && sc === 'l_imagine' && LACE_IMAG.includes(action.kind);
    case 'lProject': return l && sc === 'l_imagine' && !!L.imagKind;
    case 'lBind': return l && sc === 'l_sign';
    case 'finish_intro': return wr && W.stage === 'intro';
    case 'wind_test': return wr && W.stage === 'tunnel';
    case 'select_airfoil': return wr && W.stage === 'tunnel';
    case 'configure': return wr && W.stage === 'assembly';
    case 'finish_training': return wr && W.stage === 'training';
    case 'launch': return wr && W.stage === 'ready' && W.resources.attempts > 0;
    case 'flight_input': return wr && W.stage === 'flight' && !!W.flight && !W.flight.over;
    case 'finish_flight': return wr && W.stage === 'flight';
    case 'diagnose': return wr && W.stage === 'diagnosis' && typeof action.cause === 'string';
    case 'modify': return wr && W.stage === 'modify';
    case 'continue': return wr && (W.stage === 'modify' || W.stage === 'diagnosis');
    case 'restart_attempts': return wr && W.stage === 'result';
    case 'free_flight': return wr && W.stage === 'result';
    case 'home': return true;
    default: return false;
  }
}

export function applyAction(state, playerId, action, ctx) {
  if (playerId === null) {
    if (action.type !== 'tick' || state.result) return state;
    state.tick = ctx.tick;
    if (ctx.tick - state.startTick > config.timeLimit) { state.result = 'loss'; state.phase = 'loss'; }
    return state;
  }
  if (!validateAction(state, playerId, action, ctx)) return state;
  const night = GALILEO_NIGHTS[Math.min(state.night, GALILEO_NIGHTS.length - 1)];
  const nextNight = () => {
    state.night += 1; state.aimed = false; state.tapped = [];
    state.screen = state.night >= GALILEO_NIGHTS.length ? 'judge' : 'galileo';
  };
  const N = state.nite, L = state.lace, W = state.wright;
  switch (action.type) {
    case 'restart': return setup(ctx, [playerId]);
    case 'begin':
      state.episode = action.episode;
      state.screen = action.episode === 'galileo' ? 'galileo'
        : action.episode === 'hokusai' ? 'register'
        : action.episode === 'zhangheng' ? 'level'
        : action.episode === 'cailun' ? 'opening'
        : action.episode === 'nightingale' ? 'n_arrive'
        : action.episode === 'wright' ? 'wright' : 'l_weave';
      break;
    case 'aim': state.aimed = true; break;
    case 'tap':
      if (night.moons.some(m => m.id === action.moon) && !state.tapped.includes(action.moon)) state.tapped.push(action.moon);
      break;
    case 'record':
      state.records[night.id] = { taps: state.tapped.slice(), cloud: night.cloudy };
      if (state.night === config.wagerNight && !state.wager) state.screen = 'wager';
      else nextNight();
      break;
    case 'wager': state.wager = action.choice; nextNight(); break;
    case 'judge': state.claim = action.choice; state.screen = 'evidence'; break;
    case 'evidence': state.evidence = action.nights.slice(); state.screen = 'answer'; break;
    case 'answer':
      state.answer = action.choice;
      state.score = Object.values(state.records).reduce((s, r) => s + r.taps.length, 0);
      state.result = 'win'; state.phase = 'win'; state.screen = 'artifact';
      break;
    case 'register': state.hoku.reg = action.offset; state.screen = 'blue'; break;
    case 'blue': state.hoku.blue = action.value; state.screen = 'carve'; break;
    case 'carve': state.hoku.carve = action.value; state.screen = 'press'; break;
    case 'press': state.hoku.press = action.coverage; state.screen = 'pull'; break;
    case 'pull':
      state.score = scoreHokusai(state.hoku).value;
      state.result = 'win'; state.phase = 'win'; state.screen = 'artifact';
      break;
    case 'level': state.zhang.align = action.align; state.screen = 'disturb'; break;
    case 'disturb':
      state.zhang.records.push(action.choice);
      state.screen = state.zhang.records.length >= 3 ? 'find' : 'disturb';
      break;
    case 'find': state.screen = 'report'; state.zhang.dir = null; break;
    case 'direction': state.zhang.dir = action.direction; break;
    case 'report':
      state.zhang.submit = action.submit;
      state.score = Math.round((state.zhang.align || 0) * 40
        + (state.zhang.records.filter(r => r === 'ignore').length / 3) * 20
        + (state.zhang.dir === 7 ? 25 : 0)
        + (action.submit ? 15 : 0));
      state.result = 'win'; state.phase = 'win'; state.screen = 'artifact';
      break;
    case 'caiOpen': state.cai.opened = true; state.screen = 'recipe'; break;
    case 'caiRecipe': state.cai.recipe = Object.assign({ bark: 0, hemp: 0, rag: 0, net: 0 }, action.recipe); state.screen = 'pound'; break;
    case 'caiPound': {
      const R = caiRecipe(state.cai.recipe);
      const halfW = Math.max(0.06, 0.17 - 0.10 * R.imp);
      const d = Math.abs(clamp01(action.pos) - 0.58);
      state.cai.ps = clamp01(1 - d / (halfW * 2.2));
      state.cai.over = clamp01((clamp01(action.pos) - (0.58 + halfW)) * 1.1);
      state.screen = 'form';
      break;
    }
    case 'caiForm': state.cai.form = { even: clamp01(action.even), thick: clamp01(action.thick) }; state.screen = 'press'; break;
    case 'caiPress': {
      const force = clamp01(Number.isFinite(action.force) ? action.force : 0.63);
      const LO = 0.52, HI = 0.74;
      const inBand = force >= LO && force <= HI;
      state.cai.press = inBand ? 1 - Math.abs(force - (LO + HI) / 2) / ((HI - LO) / 2) * 0.5
        : clamp01(1 - Math.abs(force - (LO + HI) / 2) * 2.2);
      state.cai.timing = clamp01(Number.isFinite(action.timing) ? action.timing : 0.9);
      state.screen = 'trial';
      break;
    }
    case 'caiAdjust': state.cai.boost = ['pound', 'form', 'press'].includes(action.boost) ? action.boost : null; state.screen = 'adjust'; break;
    case 'caiBatch': {
      const R = caiRecipe(state.cai.recipe);
      const f = state.cai.form || { even: 0.7, thick: 0.5 };
      const jit = [[0.022, -0.012], [-0.016, 0.010], [0.004, -0.005]];
      state.cai.pulls = jit.map(([de, dt]) => {
        let even = f.even + de, thick = f.thick + dt;
        let ps = state.cai.ps, over = state.cai.over, press = state.cai.press, timing = state.cai.timing;
        if (state.cai.boost === 'pound') { ps = clamp01(ps + 0.18); over = over * 0.5; }
        if (state.cai.boost === 'form') { even = clamp01(even + 0.18); }
        if (state.cai.boost === 'press') { press = clamp01(press + 0.2); timing = clamp01(timing + 0.15); }
        const sh = caiSheet(R, ps, over, { even: clamp01(even), thick: clamp01(thick) }, press, timing);
        return { even: sh.even, thick: sh.thick, q: sh.q };
      });
      state.screen = 'choice';
      break;
    }
    case 'caiPick': {
      state.cai.pick = action.pick;
      const m = caiMetrics(state);
      state.score = Math.round(clamp01(m[action.pick]) * 100);
      state.result = 'win'; state.phase = 'win'; state.screen = 'artifact';
      break;
    }
    /* ---------- Nightingale ---------- */
    case 'nArrive':
      if (!N.arrived.includes(action.object)) N.arrived.push(action.object);
      if (N.arrived.length >= 3) state.screen = 'n_rounds';
      break;
    case 'nInspect':
      N.oil -= 1; N.clues.push(action.area);
      if (action.area === 'register') N.states.records = clampS(N.states.records + 15);
      if (N.oil <= 0) state.screen = 'n_testimony';
      break;
    case 'nProceed': state.screen = 'n_testimony'; break;
    case 'nTestimony':
      N.verdicts[action.id] = action.verdict;
      nightAdd(N.states, nightJudge(NIGHT_TESTIMONY[action.id], action.verdict, N.clues));
      if (Object.keys(N.verdicts).length >= 4) state.screen = 'n_allocate';
      break;
    case 'nAllocate': {
      const mm = NIGHT_MEASURES[action.measure];
      const i = N.measures.indexOf(action.measure);
      if (i >= 0) { N.measures.splice(i, 1); N.points += mm.cost; nightAdd(N.states, nightNeg(mm.eff)); }
      else { N.measures.push(action.measure); N.points -= mm.cost; nightAdd(N.states, mm.eff); }
      break;
    }
    case 'nCommit': {
      const s = N.states;
      const dims = [['survival', s.survival], ['hygiene', s.hygiene], ['trust', s.trust], ['records', s.records]];
      dims.sort((a, b) => a[1] - b[1]);
      N.weak = dims[0][0];
      N.event = { survival: 'intake', hygiene: 'laundry', trust: 'withdraw', records: 'contradict' }[N.weak];
      state.screen = 'n_event';
      break;
    }
    case 'nEvent': {
      const s = N.states; N.eventResp = action.response;
      if (action.response === 'shift') {
        nightAdd(s, { [N.weak]: 6 });
        const hi = [['survival', s.survival], ['hygiene', s.hygiene], ['trust', s.trust]].sort((a, b) => b[1] - a[1]);
        nightAdd(s, { [hi[0][0]]: -4 });
      } else if (action.response === 'overtime') {
        nightAdd(s, { hygiene: 5, survival: 5, trust: -8 });
      } else {
        nightAdd(s, { [N.weak]: -2, trust: 5, reform: 2 });
      }
      state.screen = 'n_rule';
      break;
    }
    case 'nRule': {
      N.rules.push({ measure: action.measure, owner: action.owner });
      const implemented = N.measures.includes(action.measure);
      const correct = NIGHT_OWNERS[action.measure] === action.owner;
      if (implemented && correct) nightAdd(N.states, { reform: 3, trust: 2 });
      else if (implemented) nightAdd(N.states, { reform: 1 });
      if (N.rules.length >= 2) state.screen = 'n_data';
      break;
    }
    case 'nClassify': {
      N.bins[action.card] = action.bin;
      const card = NIGHT_CARDS.find(cc => cc.id === action.card);
      if (card) nightAdd(N.states, nightClassify(card, action.bin, N.states.records));
      if (Object.keys(N.bins).length >= NIGHT_CARDS.length) state.screen = 'n_committee';
      break;
    }
    case 'nMaterial': {
      const i = N.materials.indexOf(action.id);
      if (i >= 0) N.materials.splice(i, 1);
      else if (N.materials.length < 2) N.materials.push(action.id);
      break;
    }
    case 'nRespond': {
      const s = N.states; N.respond = action.choice;
      const strong = N.materials.includes('stats') && s.records >= 45;
      if (strong) nightAdd(s, { reform: 6, trust: 1 });
      else nightAdd(s, { reform: 1 });
      N.ending = nightEnding(s);
      state.score = Math.round((s.hygiene + s.survival + s.trust + s.reform) / 4);
      state.result = 'win'; state.phase = 'win'; state.screen = 'n_ending';
      break;
    }
    /* ---------- Lovelace ---------- */
    case 'lLoom': state.screen = 'l_parts'; break;
    case 'lDemo':
      L.demoOk = action.ok;
      if (action.ok) { L.order = clampS(L.order + 8); L.trace = clampS(L.trace + 8); }
      else { L.misreads += 1; }
      state.screen = 'l_arrange';
      break;
    case 'lArrange':
      L.arranged = action.ok;
      if (action.ok) L.order = clampS(L.order + 12);
      else { L.order = clampS(L.order - 6); L.misreads += 1; }
      state.screen = 'l_run';
      break;
    case 'lRun': state.screen = 'l_debug'; break;
    case 'lDebug':
      L.corr += 1;
      if (action.trace) { L.traceUsed = true; L.trace = clampS(L.trace + 10); L.debug = clampS(L.debug + 15); }
      else { L.debug = clampS(L.debug + 3); }
      state.screen = 'l_loop';
      break;
    case 'lBrake': L.corr += 1; break;
    case 'lLoop':
      L.loopOk = action.ok;
      if (action.ok) L.order = clampS(L.order + 8);
      else { L.order = clampS(L.order - 4); L.misreads += 1; }
      state.screen = 'l_imagine';
      break;
    case 'lImagine':
      if (L.imagKind !== action.kind) { L.imagExplored += 1; L.imag = clampS(L.imag + (L.imagExplored === 1 ? 8 : 5)); }
      L.imagKind = action.kind;
      break;
    case 'lProject': state.screen = 'l_sign'; break;
    case 'lBind': {
      L.title = lovelaceTitle(L);
      const m = laceMetrics(L);
      state.score = Math.round((m.order + m.trace + m.debug + m.imag) / 4);
      state.result = 'win'; state.phase = 'win'; state.screen = 'l_ending';
      break;
    }
    /* ---------- Wright ---------- */
    case 'finish_intro': W.stage = 'tunnel'; break;
    case 'wind_test': {
      const camber = wclamp(Math.round(action.camber || 2), 1, 3);
      const angle = wclamp(Math.round(action.angle || 2), 1, 3);
      if (W.tunnel.samples.length < 3) W.tunnel.samples.push({ id: 's' + (W.tunnel.samples.length + 1), camber, angle });
      W.tunnel.tested = true;
      break;
    }
    case 'select_airfoil': {
      const s = W.tunnel.samples.find((x) => x.id === action.sampleId) || W.tunnel.samples[0] || { camber: 2 };
      W.tunnel.selected = s.id || null;
      W.design.camber = wclamp(s.camber || 2, 1, 3);
      W.stage = 'assembly';
      break;
    }
    case 'configure': {
      const d = action.design || {};
      ['camber', 'elevatorTravel', 'wingWarp', 'propellerPitch', 'rudderLink'].forEach((k) => {
        if (Number.isFinite(d[k])) W.design[k] = wclamp(Math.round(d[k]), 1, 3);
      });
      if (d.reinforcement != null) W.design.reinforcement = d.reinforcement ? 1 : 0;
      W.stage = 'training';
      break;
    }
    case 'finish_training': W.trainingDone = true; W.stage = 'ready'; break;
    case 'launch':
      if (W.stage !== 'ready' || W.resources.attempts <= 0) break;
      W.attempt += 1;
      W.resources.attempts -= 1;
      W.flight = wrightInitFlight(W.design, W.attempt - 1, W.seed);
      W.stage = 'flight';
      break;
    case 'flight_input': {
      const f = W.flight;
      if (!f || f.over) break;
      const dur = wclamp(Number.isFinite(action.duration) ? action.duration : WRIGHT.dt, 0.05, 1.0);
      const steps = Math.max(1, Math.round(dur / WRIGHT.dt));
      const input = { pitch: action.pitch, roll: action.roll };
      for (let i = 0; i < steps && !f.over; i++) wrightStep(f, W.design, input, WRIGHT.dt);
      if (f.over) wrightFinishFlight(state);
      break;
    }
    case 'finish_flight': {
      const f = W.flight;
      if (f && !f.over) { f.over = true; f.outcome = f.ctrlT >= WRIGHT.winTime ? 'flew' : 'short'; }
      if (f) wrightFinishFlight(state);
      break;
    }
    case 'diagnose': W.diagnosisPick = action.cause; W.stage = 'modify'; break;
    case 'modify':
    case 'continue': {
      if (W.stage === 'diagnosis') W.stage = 'modify';
      if (action.type === 'modify' && WRIGHT_MODS.includes(action.modification) && W.resources.repairParts >= 2) {
        W.design = wrightApplyMod(W.design, action.modification);
        W.resources.repairParts -= 2;
        W.modCount += 1;
      }
      if (W.resources.attempts > 0) W.stage = 'ready';
      else {
        W.stage = 'result';
        W.medals = wrightMedals(W);
        state.score = Math.round(W.best.controlledTime * 10 + W.best.distance / 10);
        state.result = W.completed ? 'win' : 'loss';
        state.phase = state.result; state.screen = 'wright';
      }
      break;
    }
    case 'restart_attempts':
      W.resources.attempts = WRIGHT.attempts; W.resources.repairParts = WRIGHT.repairParts;
      W.resources.daylight = WRIGHT.daylight; W.attempt = 0; W.attempts = [];
      W.modCount = 0; W.gentle = true; W.diagnosis = []; W.diagnosisPick = null;
      W.lastResult = null; W.flight = null; W.mode = 'story';
      W.stage = 'ready'; state.result = null; state.phase = 'playing';
      break;
    case 'free_flight':
      W.mode = 'free'; W.stage = 'ready'; W.resources.attempts = 1;
      W.completed = false; W.attempt = 0; W.attempts = []; W.modCount = 0; W.diagnosis = [];
      W.lastResult = null; W.flight = null;
      state.result = null; state.phase = 'playing';
      break;
    case 'home': break;
    default: break;
  }
  return state;
}

export function isGameOver(state) {
  return { over: !!state.result, winners: state.result === 'win' ? [state.selfId] : [] };
}

export function viewFor(state) { return { ...state, rules: config }; }

export function pilot(state) {
  if (!state.episode) return { type: 'begin', episode: 'galileo' };
  if (state.episode === 'galileo') {
    const night = GALILEO_NIGHTS[Math.min(state.night, GALILEO_NIGHTS.length - 1)];
    if (state.screen === 'galileo') {
      if (night.cloudy) return { type: 'record' };
      if (!state.aimed) return { type: 'aim' };
      const next = night.moons.find(m => !state.tapped.includes(m.id));
      return next ? { type: 'tap', moon: next.id } : { type: 'record' };
    }
    if (state.screen === 'wager') return { type: 'wager', choice: 'back' };
    if (state.screen === 'judge') return { type: 'judge', choice: 'orbit' };
    if (state.screen === 'evidence') return { type: 'evidence', nights: ['n1', 'n2'] };
    if (state.screen === 'answer') return { type: 'answer', choice: 'a1' };
    return null;
  }
  if (state.episode === 'zhangheng') {
    if (state.screen === 'level') return { type: 'level', align: 1 };
    if (state.screen === 'disturb') return { type: 'disturb', choice: 'ignore' };
    if (state.screen === 'find') return { type: 'find', dragon: 7 };
    if (state.screen === 'report') return { type: state.zhang.dir == null ? 'direction' : 'report', direction: 7, submit: true };
    return null;
  }
  if (state.episode === 'cailun') {
    const s = state.screen;
    if (s === 'opening') return { type: 'caiOpen' };
    if (s === 'recipe') return { type: 'caiRecipe', recipe: { bark: 2, hemp: 2, rag: 2, net: 2 } };
    if (s === 'pound') return { type: 'caiPound', pos: 0.58 };
    if (s === 'form') return { type: 'caiForm', even: 0.9, thick: 0.52 };
    if (s === 'press') return { type: 'caiPress', force: 0.63, timing: 0.92 };
    if (s === 'trial') return { type: 'caiAdjust', boost: 'form' };
    if (s === 'adjust') return { type: 'caiBatch' };
    if (s === 'choice') return { type: 'caiPick', pick: 'stable' };
    return null;
  }
  if (state.episode === 'nightingale') {
    const s = state.screen, N = state.nite;
    if (s === 'n_arrive') { const want = ['soldier', 'water', 'register'].find(o => !N.arrived.includes(o)); return { type: 'nArrive', object: want }; }
    if (s === 'n_rounds') { const want = NIGHT_AREAS.find(a => !N.clues.includes(a)); return want ? { type: 'nInspect', area: want } : { type: 'nProceed' }; }
    if (s === 'n_testimony') { const id = Object.keys(NIGHT_TESTIMONY).find(k => !(k in N.verdicts)); const t = NIGHT_TESTIMONY[id]; const honest = t.clue ? (N.clues.includes(t.clue) ? 'support' : 'cant') : 'verify'; return { type: 'nTestimony', id, verdict: honest }; }
    if (s === 'n_allocate') {
      const plan = ['water', 'beds', 'kitchen', 'record'];
      const want = plan.find(m => !N.measures.includes(m) && N.points >= NIGHT_MEASURES[m].cost);
      return want ? { type: 'nAllocate', measure: want } : { type: 'nCommit' };
    }
    if (s === 'n_event') return { type: 'nEvent', response: 'hold' };
    if (s === 'n_rule') {
      const want = N.measures.find(m => !N.rules.some(r => r.measure === m));
      const m = want || Object.keys(NIGHT_MEASURES).find(k => !N.rules.some(r => r.measure === k));
      return { type: 'nRule', measure: m, owner: NIGHT_OWNERS[m] };
    }
    if (s === 'n_data') { const card = NIGHT_CARDS.find(cc => !(cc.id in N.bins)); const readable = N.states.records >= card.need; return { type: 'nClassify', card: card.id, bin: readable ? card.cat : 'unknown' }; }
    if (s === 'n_committee') { if (N.materials.length < 2) { const want = ['stats', 'cost', 'story'].find(m => !N.materials.includes(m)); return { type: 'nMaterial', id: want }; } return { type: 'nRespond', choice: 1 }; }
    return null;
  }
  if (state.episode === 'lovelace') {
    const s = state.screen, L = state.lace;
    if (s === 'l_weave') return { type: 'lLoom' };
    if (s === 'l_parts') return { type: 'lDemo', ok: true };
    if (s === 'l_arrange') return { type: 'lArrange', ok: true };
    if (s === 'l_run') return { type: 'lRun' };
    if (s === 'l_debug') return { type: 'lDebug', trace: false };
    if (s === 'l_loop') return { type: 'lLoop', ok: true };
    if (s === 'l_imagine') return L.imagKind ? { type: 'lProject' } : { type: 'lImagine', kind: 'music' };
    if (s === 'l_sign') return { type: 'lBind' };
    return null;
  }
  if (state.episode === 'wright') {
    const W = state.wright;
    switch (W.stage) {
      case 'intro': return { type: 'finish_intro' };
      case 'tunnel': return W.tunnel.tested ? { type: 'select_airfoil', sampleId: (W.tunnel.samples[0] || {}).id } : { type: 'wind_test', camber: 2, angle: 2 };
      case 'assembly': return { type: 'configure', design: { camber: 2, elevatorTravel: 2, wingWarp: 2, propellerPitch: 2 } };
      case 'training': return { type: 'finish_training' };
      case 'ready': return { type: 'launch' };
      case 'flight': return Object.assign({ type: 'flight_input', duration: 0.3 }, wrightAuto(W.flight, W.design));
      case 'diagnosis': return { type: 'diagnose', cause: (W.diagnosis && W.diagnosis[0]) || 'elevator' };
      case 'modify': return { type: 'continue' };
      default: return null;
    }
  }
  if (state.screen === 'register') return { type: 'register', offset: 0 };
  if (state.screen === 'blue') return { type: 'blue', value: 'bero' };
  if (state.screen === 'carve') return { type: 'carve', value: 'claw' };
  if (state.screen === 'press') return { type: 'press', coverage: 1 };
  if (state.screen === 'pull') return { type: 'pull' };
  return null;
}

export function referenceRoute(episode) {
  const ep = episode || 'galileo';
  const ctx = { tick: 0, now: 0 };
  let s = setup(ctx, ['player-1']);
  if (ep !== 'galileo') {
    ctx.tick = 1;
    s = applyAction(s, s.selfId, { type: 'begin', episode: ep }, ctx);
  }
  const route = [];
  for (let tick = 1; tick <= 1200 && !s.result; tick++) {
    ctx.tick = tick;
    const a = pilot(s);
    if (a) { route.push({ fromTick: tick, toTick: tick, action: a }); s = applyAction(s, s.selfId, a, ctx); }
    s = applyAction(s, null, { type: 'tick' }, ctx);
  }
  return route.slice(0, 1000);
}

export function summarize(state) {
  return { phase: state.result || state.phase, screen: state.screen, episode: state.episode, night: state.night, wager: state.wager, claim: state.claim, evidence: state.evidence, answer: state.answer, zhang: state.zhang, cai: state.cai, nite: state.nite, lace: state.lace, wright: state.wright, score: state.score, tick: state.tick };
}
