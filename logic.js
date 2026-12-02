// 历史旅人 · History Traveler — historical data, print scoring and a deterministic session
// model of the episode flow (used by openmotion_game_simulate). The browser game imports
// the night data, the print scorer, the paper model and the daily code from here.

export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 30, serverTick: true };

// Stable episode ids. The daily question rotates across these, in this order.
export const EPISODE_IDS = ['galileo', 'hokusai', 'zhangheng', 'cailun'];

export const config = {
  timeLimit: 1800,            // ticks before an idle session closes (60 s at 30 tps)
  wagerNight: 4,              // index of the night after which the player circles a guess
  print: { offsetMax: 26 },
  paper: { budget: 12, slots: 10 },
};

// Positions in Jupiter diameters along the east–west line (negative = west).
// A compressed, playable rearrangement of January 1610 — not a transcription of the notebook.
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

// Same numbers as cailun.js. Cheap materials are plentiful; fine ones are rationed.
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

// Three pulls off the same vat. The point of the episode is that one good sheet is not a batch.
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

export function dayNumber(dateStr) {
  const t = Date.parse(dateStr + 'T00:00:00Z');
  const base = Date.parse('2024-01-01T00:00:00Z');
  return Math.max(1, Math.floor((t - base) / 86400000) + 1);
}

// Same day always gives the same episode; the cycle is the full episode list, not a
// hard-coded pair, so a new episode joins the rotation by being added to EPISODE_IDS.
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
    phase: 'playing', result: null, score: 0, tick: ctx.tick, startTick: ctx.tick,
  };
}

export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return !!state.result;
  if (state.result) return false;
  const g = state.episode === 'galileo', h = state.episode === 'hokusai', z = state.episode === 'zhangheng';
  const c = state.episode === 'cailun';
  const sc = state.screen;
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
  switch (action.type) {
    case 'restart': return setup(ctx, [playerId]);
    case 'begin':
      state.episode = action.episode;
      state.screen = action.episode === 'galileo' ? 'galileo'
        : action.episode === 'hokusai' ? 'register'
        : action.episode === 'zhangheng' ? 'level' : 'opening';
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
    case 'level':
      state.zhang.align = action.align;
      state.screen = 'disturb';
      break;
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
    case 'caiOpen':
      state.cai.opened = true;
      state.screen = 'recipe';
      break;
    case 'caiRecipe':
      state.cai.recipe = Object.assign({ bark: 0, hemp: 0, rag: 0, net: 0 }, action.recipe);
      state.screen = 'pound';
      break;
    case 'caiPound': {
      // The zone narrows as impurities rise, exactly as it does in the workshop.
      const R = caiRecipe(state.cai.recipe);
      const halfW = Math.max(0.06, 0.17 - 0.10 * R.imp);
      const d = Math.abs(clamp01(action.pos) - 0.58);
      state.cai.ps = clamp01(1 - d / (halfW * 2.2));
      state.cai.over = clamp01((clamp01(action.pos) - (0.58 + halfW)) * 1.1);
      state.screen = 'form';
      break;
    }
    case 'caiForm':
      state.cai.form = { even: clamp01(action.even), thick: clamp01(action.thick) };
      state.screen = 'press';
      break;
    case 'caiPress': {
      const force = clamp01(Number.isFinite(action.force) ? action.force : 0.63);
      const LO = 0.52, HI = 0.74;
      const inBand = force >= LO && force <= HI;
      state.cai.press = inBand
        ? 1 - Math.abs(force - (LO + HI) / 2) / ((HI - LO) / 2) * 0.5
        : clamp01(1 - Math.abs(force - (LO + HI) / 2) * 2.2);
      state.cai.timing = clamp01(Number.isFinite(action.timing) ? action.timing : 0.9);
      state.screen = 'trial';
      break;
    }
    case 'caiAdjust':
      state.cai.boost = ['pound', 'form', 'press'].includes(action.boost) ? action.boost : null;
      state.screen = 'adjust';
      break;
    case 'caiBatch': {
      const R = caiRecipe(state.cai.recipe);
      const f = state.cai.form || { even: 0.7, thick: 0.5 };
      // Deterministic pull-to-pull variation: a real vat never gives three identical sheets.
      const jit = [[0.022, -0.012], [-0.016, 0.010], [0.004, -0.005]];
      state.cai.pulls = jit.map(([de, dt]) => {
        let even = f.even + de, thick = f.thick + dt;
        let ps = state.cai.ps, over = state.cai.over;
        let press = state.cai.press, timing = state.cai.timing;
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
  return { phase: state.result || state.phase, screen: state.screen, episode: state.episode, night: state.night, wager: state.wager, claim: state.claim, evidence: state.evidence, answer: state.answer, zhang: state.zhang, cai: state.cai, score: state.score, tick: state.tick };
}
