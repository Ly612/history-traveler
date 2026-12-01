// 历史旅人 · History Traveler — historical data, print scoring and a deterministic session
// model of the episode flow (used by openmotion_game_simulate). The browser game imports
// the night data, the print scorer and the daily code from here.

export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 30, serverTick: true };

// Stable episode ids. The daily question rotates across these, in this order.
export const EPISODE_IDS = ['galileo', 'hokusai', 'zhangheng'];

export const config = {
  timeLimit: 1800,            // ticks before an idle session closes (60 s at 30 tps)
  wagerNight: 4,              // index of the night after which the player circles a guess
  print: { offsetMax: 26 },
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
    phase: 'playing', result: null, score: 0, tick: ctx.tick, startTick: ctx.tick,
  };
}

export function validateAction(state, playerId, action, ctx) {
  if (!action || typeof action !== 'object' || !state.players[playerId]) return false;
  if (action.type === 'restart') return !!state.result;
  if (state.result) return false;
  const g = state.episode === 'galileo', h = state.episode === 'hokusai', z = state.episode === 'zhangheng';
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
      state.screen = action.episode === 'galileo' ? 'galileo' : action.episode === 'hokusai' ? 'register' : 'level';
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
  if (state.screen === 'register') return { type: 'register', offset: 0 };
  if (state.screen === 'blue') return { type: 'blue', value: 'bero' };
  if (state.screen === 'carve') return { type: 'carve', value: 'claw' };
  if (state.screen === 'press') return { type: 'press', coverage: 1 };
  if (state.screen === 'pull') return { type: 'pull' };
  return null;
}

export function referenceRoute() {
  const ctx = { tick: 0, now: 0 };
  let s = setup(ctx, ['player-1']);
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
  return { phase: state.result || state.phase, screen: state.screen, episode: state.episode, night: state.night, wager: state.wager, claim: state.claim, evidence: state.evidence, answer: state.answer, zhang: state.zhang, score: state.score, tick: state.tick };
}
