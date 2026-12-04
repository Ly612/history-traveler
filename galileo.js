// Episode 1 — Galileo, Padua, January 1610.
// Aim, ink what you see, lay last night's sketch over tonight's sky, circle a guess on
// night five, find the second point yourself on night six, then argue from two sketches.

import { GALILEO_NIGHTS as N } from './logic.js';
import { S, t, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav } from './core.js';

const LAST = N.length - 1;
const WAGER_NIGHT = 4;
const FIRST6 = 'c';   // the point that is there when night six opens (same side as night five's)
const SECOND6 = 'b';  // the one the player has to notice: across Jupiter, faint
const yoff = (id) => (id === 'b' ? 5 : id === 'c' ? -4 : 0);
const dateOf = (n) => (S.lang === 'en' ? n.en.replace(' 1610', '') : n.label.replace('1610 · I · ', '1月') + '日');

function sketch(n, r) {
  const cx = 120, y = 24, u = 22;
  let s = '<svg viewBox="0 0 240 40" xmlns="http://www.w3.org/2000/svg">' +
    '<line x1="6" y1="' + y + '" x2="234" y2="' + y + '" stroke="rgba(40,36,28,.22)"/>' +
    '<circle cx="' + cx + '" cy="' + y + '" r="4.6" fill="rgba(40,36,28,.82)"/>';
  if (n.cloudy) {
    s += '<path d="M24 14 q10 -6 20 0 q10 6 20 0 q10 -6 20 0" stroke="rgba(40,36,28,.35)" fill="none"/>' +
      '<path d="M150 30 q10 -6 20 0 q10 6 20 0 q10 -6 20 0" stroke="rgba(40,36,28,.35)" fill="none"/>';
    if (r && r.cloud) s += '<text x="206" y="16" font-size="10" fill="rgba(40,36,28,.6)" text-anchor="middle">' + t('cloudWord') + '</text>';
  } else {
    ((r && r.taps) || []).forEach((id) => {
      const m = n.moons.find((mm) => mm.id === id);
      if (!m) return;
      const x = cx + m.x * u;
      s += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 9) + '" stroke="rgba(40,36,28,.3)"/>' +
        '<circle cx="' + x + '" cy="' + (y - 11) + '" r="2.9" fill="rgba(30,27,22,.92)"/>';
    });
  }
  return s + '</svg>';
}
const skrow = (n, r) => '<div class="skrow"><span>' + dateOf(n) + '</span>' + sketch(n, r) + '</div>';

export function startGalileo() {
  APP.screen = 'galileo';
  const st = {
    night: 0, phase: 'aim', taps: {}, records: {}, vis: {},
    wager: null, claim: null, evidence: [], answer: null, revealed: false, overlay: false,
    tx: 0, ty: 0, jx: 0, jy: 0, lock: 0, drift: 0, lastT: 0, moved: false,
  };
  let port = 340, looping = false, dragging = false, lastX = 0, lastY = 0;
  const moonEls = {};

  const el = mount((root) => {
    root.className = 'screen gx';
    root.innerHTML =
      '<div class="nightbar" id="nb"></div>' +
      '<div class="skywrap"><div class="sky"><div class="inner"></div></div>' +
        '<div class="eyepiece"><div class="ring"></div><div class="cross"></div><div class="ghost" id="ghost"></div></div>' +
        '<div class="steady"><i></i></div>' +
        '<div class="skyhint"></div>' +
        '<div class="aimhint" id="aimhint"><span class="hand">✋</span><span id="aimtxt"></span></div>' +
        '<div class="cloudveil"></div>' +
        '<div class="note" id="note" hidden></div>' +
      '</div>' +
      '<div class="chiprow"><button class="chip" id="ov" hidden></button></div>' +
      '<div class="railstrip"><div class="rail"><div class="axis"></div><div class="jup"></div></div></div>' +
      '<div class="ledger" id="ledger"></div>' +
      '<div class="footpad"><button class="btn gold" id="mainBtn" disabled></button></div>';
    bar(root, t('gxBar'), { dark: true });
  });

  const skyEl = $('.sky', el), innerEl = $('.inner', el), ringEl = $('.ring', el);
  const steadyEl = $('.steady', el), hintEl = $('.skyhint', el), railEl = $('.rail', el);
  const mainBtn = $('#mainBtn', el), ledger = $('#ledger', el), veil = $('.cloudveil', el);
  const ghostEl = $('#ghost', el), noteEl = $('#note', el), ovBtn = $('#ov', el);
  const aimHint = $('#aimhint', el), aimTxt = $('#aimtxt', el);

  const measure = () => { const r = skyEl.getBoundingClientRect(); if (r.width > 120) port = r.width; };
  measure();
  window.addEventListener('resize', measure);
  const scale = () => port * 0.072;                       // px per Jupiter diameter in the eyepiece
  const railUnit = () => (railEl.getBoundingClientRect().width || port) * 0.5 / 6.5;

  innerEl.style.cssText = 'position:absolute;width:300%;height:300%;left:-100%;top:-100%';
  (function stars() {
    const rnd = HTArt.mulberry32(1610);
    for (let i = 0; i < 130; i++) {
      const s = document.createElement('div');
      s.className = 'star';
      const sz = rnd() > 0.9 ? 2.2 : 1.3;
      s.style.width = sz + 'px'; s.style.height = sz + 'px';
      s.style.left = (rnd() * 100) + '%';
      s.style.top = (rnd() * 100) + '%';
      s.style.opacity = (0.15 + rnd() * 0.6).toFixed(2);
      innerEl.appendChild(s);
    }
  })();
  const jup = document.createElement('div');
  jup.className = 'jupiter';
  innerEl.appendChild(jup);

  const applyTransform = () => { innerEl.style.transform = 'translate(' + st.tx + 'px,' + st.ty + 'px)'; };
  const setHint = (txt) => { hintEl.textContent = txt; };
  const alive = () => el.isConnected;

  // QA P0: while aiming, say whether Jupiter is getting closer to the ring, and hide the
  // “drag the sky” coach mark once the player starts dragging.
  function aimFeedback() {
    if (st.phase !== 'aim') { aimHint.classList.add('hide'); return; }
    const dist = Math.hypot(st.jx + st.tx, st.jy + st.ty);   // 0 = Jupiter centred in the ring
    const near = dist < 70;
    ringEl.classList.toggle('near', dist < 40);
    if (!st.moved) {
      aimHint.classList.remove('hide');
      aimTxt.textContent = S.lang === 'en' ? 'Drag the sky' : '拖动星空';
    } else {
      aimHint.classList.remove('hide');
      aimTxt.textContent = dist < 34
        ? (S.lang === 'en' ? 'Hold it steady' : '稳住')
        : near
          ? (S.lang === 'en' ? 'Closer…' : '快了…')
          : (S.lang === 'en' ? 'Bring Jupiter to the ring' : '把木星拖进圆环');
    }
  }

  function layoutSky() {
    st.jx = (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.12) * port;
    st.jy = (Math.random() > 0.5 ? 1 : -1) * (0.16 + Math.random() * 0.1) * port;
    st.tx = 0; st.ty = 0;
    st.drift = (Math.random() > 0.5 ? 1 : -1) * 0.022 * port;
    jup.style.left = 'calc(50% + ' + st.jx + 'px)';
    jup.style.top = 'calc(50% + ' + st.jy + 'px)';
    applyTransform();
  }

  function renderNightbar() {
    let h = '';
    for (let i = 0; i < N.length; i++) h += '<i class="' + (i < st.night ? 'on' : i === st.night ? 'now' : '') + '"></i>';
    h += '<span>' + t('night', Math.min(st.night + 1, N.length)) + ' / ' + t('ofN') + '</span>';
    $('#nb', el).innerHTML = h;
  }

  function renderLedger() {
    ledger.innerHTML = N.map((n, i) => {
      const r = st.records[n.id];
      let pips = '';
      if (r && r.cloud) pips = '<b>' + t('cloudWord') + '</b>';
      else if (r) pips = r.taps.map(() => '<i></i>').join('');
      return '<div class="row' + (r ? ' done' : '') + '">' + (pips ? '<div class="pips">' + pips + '</div>' : '<b>' + (i + 1) + '</b>') + '</div>';
    }).join('');
  }

  /* ---- last sketched night, laid over tonight ---- */
  function prevSketch() {
    for (let i = st.night - 1; i >= 0; i--) {
      const r = st.records[N[i].id];
      if (r && !r.cloud && r.taps.length) return { n: N[i], r };
    }
    return null;
  }
  function renderOverlay() {
    ghostEl.innerHTML = '';
    railEl.querySelectorAll('.gdot').forEach((d) => d.remove());
    const p = prevSketch();
    ovBtn.hidden = !(p && st.phase === 'measure');
    if (!p) return;
    ovBtn.textContent = st.overlay ? t('overlayOff') : t('overlayOn', dateOf(p.n));
    ovBtn.classList.toggle('on', st.overlay);
    if (!st.overlay || st.phase !== 'measure') return;
    p.r.taps.forEach((id) => {
      const m = p.n.moons.find((mm) => mm.id === id);
      if (!m) return;
      const g = document.createElement('div');
      g.className = 'gmark';
      g.style.left = 'calc(50% + ' + (m.x * scale()) + 'px)';
      g.style.top = 'calc(50% + ' + yoff(id) + 'px)';
      ghostEl.appendChild(g);
      const d = document.createElement('div');
      d.className = 'gdot';
      d.style.left = 'calc(50% + ' + (m.x * railUnit()) + 'px)';
      railEl.appendChild(d);
    });
    const lb = document.createElement('div');
    lb.className = 'glabel';
    lb.textContent = '◌ ' + dateOf(p.n);
    ghostEl.appendChild(lb);
  }
  ovBtn.addEventListener('click', () => {
    st.overlay = !st.overlay;
    ovBtn.classList.remove('pulse');
    A.paper();
    renderOverlay();
  });

  /* ---- tonight's points ---- */
  function clearMoons() {
    Object.keys(moonEls).forEach((k) => { if (moonEls[k].parentNode) moonEls[k].parentNode.removeChild(moonEls[k]); delete moonEls[k]; });
    railEl.querySelectorAll('.dot').forEach((d) => d.remove());
    st.vis = {};
  }
  function placeMoons(night) {
    clearMoons();
    night.moons.forEach((m) => {
      const d = document.createElement('div');
      d.className = 'moon';
      d.style.left = 'calc(50% + ' + (st.jx + m.x * scale()) + 'px)';
      d.style.top = 'calc(50% + ' + (st.jy + yoff(m.id)) + 'px)';
      innerEl.appendChild(d);
      moonEls[m.id] = d;
    });
  }
  function showMoon(id, slow) {
    const d = moonEls[id];
    if (!d || st.vis[id]) return;
    st.vis[id] = true;
    if (slow) d.classList.add('slow');
    requestAnimationFrame(() => d.classList.add('on'));
  }
  function emergeSecond() {
    if (!alive() || st.night !== LAST || st.phase !== 'measure') return;
    showMoon(SECOND6, true);
  }

  function updateMain() {
    if (st.phase !== 'measure') return;
    const n = Object.keys(st.taps).length;
    if (st.night === LAST && !st.revealed) { mainBtn.disabled = true; mainBtn.textContent = t('look'); return; }
    mainBtn.disabled = n === 0;
    mainBtn.textContent = n ? t('recN', n) : t('rec');
  }

  function tapMoon(id) {
    if (st.phase !== 'measure' || st.taps[id] || !st.vis[id]) return;
    const night = N[st.night];
    const m = night.moons.find((mm) => mm.id === id);
    if (!m) return;
    st.taps[id] = true;
    A.ink();
    moonEls[id].classList.remove('slow');
    moonEls[id].classList.add('ink');
    const rd = document.createElement('div');
    rd.className = 'dot ink';
    rd.style.left = 'calc(50% + ' + (m.x * railUnit()) + 'px)';
    railEl.appendChild(rd);

    const count = Object.keys(st.taps).length;
    if (st.night === LAST) {
      if (!st.revealed && count >= 2) revealSecond();
      else if (!st.revealed) setTimeout(emergeSecond, 1400);
    } else if (st.night === 1 && count === night.moons.length && !st.overlay && prevSketch()) {
      setHint(t('sameQ'));
      ovBtn.classList.add('pulse');
    }
    updateMain();
  }

  // The second point on the last night IS the reveal: no result page explains it.
  function revealSecond() {
    st.revealed = true;
    A.bell();
    setHint('');
    const key = st.wager === 'one' ? 'rv1' : st.wager === 'back' ? 'rv2' : 'rv3';
    const em = $('em', noteEl);
    if (em) em.textContent = t(key);
    noteEl.classList.add('done', 'r-' + (st.wager || 'unsure'));
    N[LAST].moons.forEach((m, i) => {
      setTimeout(() => { if (alive() && st.night === LAST && st.phase === 'measure') showMoon(m.id, true); }, 900 + i * 500);
    });
  }

  skyEl.addEventListener('click', (e) => {
    if (st.phase !== 'measure') return;
    const r = skyEl.getBoundingClientRect();
    const ox = e.clientX - (r.left + r.width / 2), oy = e.clientY - (r.top + r.height / 2);
    let best = null, bd = 30;
    N[st.night].moons.forEach((m) => {
      if (!st.vis[m.id] || st.taps[m.id]) return;
      const d = Math.hypot(ox - m.x * scale(), oy - yoff(m.id));
      if (d < bd) { bd = d; best = m.id; }
    });
    if (best) tapMoon(best);
  });

  /* ---- aiming ---- */
  function loop(ts) {
    if (!alive() || st.phase !== 'aim') { looping = false; return; }
    const dt = Math.min(0.05, st.lastT ? (ts - st.lastT) / 1000 : 0.016);
    st.lastT = ts;
    if (!dragging) {
      const lim = port * 0.5;
      st.tx = Math.max(-lim, Math.min(lim, st.tx + st.drift * dt));
      st.ty = Math.max(-lim, Math.min(lim, st.ty + st.drift * 0.4 * dt));
      applyTransform();
    }
    const inside = Math.hypot(st.jx + st.tx, st.jy + st.ty) < 34;
    st.lock = inside ? Math.min(1.2, st.lock + dt) : Math.max(0, st.lock - dt * 1.6);
    steadyEl.classList.toggle('on', st.lock > 0.02);
    steadyEl.firstElementChild.style.width = Math.min(100, (st.lock / 1.15) * 100) + '%';
    ringEl.classList.toggle('lock', inside);
    aimFeedback();
    if (st.lock >= 1.15) { looping = false; lockOn(); return; }
    requestAnimationFrame(loop);
  }
  function startLoop() { if (!looping) { looping = true; st.lastT = 0; requestAnimationFrame(loop); } }

  function lockOn() {
    if (st.phase !== 'aim') return;
    st.phase = 'locked';
    aimHint.classList.add('hide');
    steadyEl.classList.remove('on');
    A.tone(660, 0.5, 'sine', 0.04);
    ringEl.classList.add('lock');
    const sx = st.tx, sy = st.ty, tgx = -st.jx, tgy = -st.jy, t0 = performance.now();
    (function ease() {
      const k = Math.min(1, (performance.now() - t0) / 300), e = 1 - Math.pow(1 - k, 3);
      st.tx = sx + (tgx - sx) * e; st.ty = sy + (tgy - sy) * e;
      applyTransform();
      if (k < 1) requestAnimationFrame(ease); else enterMeasure();
    })();
  }

  function enterMeasure() {
    const night = N[st.night];
    st.phase = 'measure';
    ringEl.classList.remove('near');
    aimHint.classList.add('hide');
    placeMoons(night);
    if (st.night === LAST) {
      showMoon(FIRST6);
      setHint(t('n6hint'));
      setTimeout(emergeSecond, 5200);
    } else {
      night.moons.forEach((m) => showMoon(m.id));
      setHint(night.moons.length === 1 ? t('one') : t('tap'));
    }
    renderOverlay();
    updateMain();
  }

  skyEl.addEventListener('pointerdown', (e) => {
    if (st.phase !== 'aim') return;
    dragging = true;
    st.moved = true;
    skyEl.classList.add('grabbing');
    lastX = e.clientX; lastY = e.clientY;
    try { skyEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  skyEl.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const lim = port * 0.5;
    st.tx = Math.max(-lim, Math.min(lim, st.tx + e.clientX - lastX));
    st.ty = Math.max(-lim, Math.min(lim, st.ty + e.clientY - lastY));
    lastX = e.clientX; lastY = e.clientY;
    applyTransform();
    aimFeedback();
  });
  const endDrag = () => { dragging = false; skyEl.classList.remove('grabbing'); };
  skyEl.addEventListener('pointerup', endDrag);
  skyEl.addEventListener('pointercancel', endDrag);

  /* ---- recording, the wager, moving on ---- */
  mainBtn.addEventListener('click', () => {
    A.boot();
    const night = N[st.night];
    if (st.phase === 'cloud') {
      st.records[night.id] = { taps: [], cloud: true };
      A.paper();
      nextNight();
    } else if (st.phase === 'measure' && !mainBtn.disabled) {
      st.records[night.id] = { taps: Object.keys(st.taps), cloud: false };
      A.paper();
      renderLedger();
      if (st.night === WAGER_NIGHT && !st.wager) showWager(); else nextNight();
    }
  });

  let wagerDone = null;
  function showWager() {
    st.phase = 'wager';
    mainBtn.disabled = true;
    let pick = null;
    const p = document.createElement('div');
    p.className = 'slip';
    p.innerHTML =
      '<div class="kicker">' + dateOf(N[WAGER_NIGHT]) + '</div>' +
      '<h3>' + t('wagerT') + '</h3><p>' + t('wagerS') + '</p>' +
      ['one', 'back', 'unsure'].map((v, i) => '<button class="opt" data-v="' + v + '"><b>' + t('w' + (i + 1)) + '</b></button>').join('') +
      '<button class="btn" id="wgo" disabled>' + t('wagerGo') + '</button>';
    el.appendChild(p);
    requestAnimationFrame(() => p.classList.add('on'));
    const go = $('#wgo', p);
    p.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
      A.click();
      pick = b.dataset.v;
      p.querySelectorAll('.opt').forEach((o) => o.classList.toggle('sel', o === b));
      go.disabled = false;
    }));
    wagerDone = (choice) => {
      wagerDone = null;
      st.wager = choice;
      A.ink();
      p.classList.remove('on');
      setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, 420);
      nextNight();
    };
    go.addEventListener('click', () => { if (pick && wagerDone) wagerDone(pick); });
  }

  function nextNight() {
    st.night += 1;
    st.taps = {};
    st.lock = 0;
    st.overlay = false;
    st.moved = false;
    clearMoons();
    veil.classList.remove('on');
    ringEl.classList.remove('lock');
    ovBtn.classList.remove('pulse');
    renderLedger();
    if (st.night >= N.length) { st.phase = 'done'; goJudge(); return; }
    beginNight();
  }

  function beginNight() {
    const night = N[st.night];
    renderNightbar();
    mainBtn.disabled = true;
    mainBtn.textContent = t('rec');
    layoutSky();
    if (night.cloudy) {
      // a gap in the record, not a mini-game
      st.phase = 'cloud';
      aimHint.classList.add('hide');
      veil.classList.add('on');
      setHint(t('cloudNone'));
      mainBtn.disabled = false;
      mainBtn.textContent = t('cloudRec');
      renderOverlay();
      return;
    }
    if (st.night === LAST && st.wager) {
      const wi = ['one', 'back', 'unsure'].indexOf(st.wager) + 1;
      noteEl.innerHTML = '<small>' + t('noteHead') + '</small><span class="w">' + t('w' + wi) + '</span><em></em>';
      noteEl.hidden = false;
    }
    st.phase = 'aim';
    setHint(t('aim'));
    renderOverlay();
    aimFeedback();
    startLoop();
  }

  renderLedger();
  beginNight();

  const forceAim = () => { if (st.phase === 'aim') { st.moved = true; st.tx = -st.jx; st.ty = -st.jy; applyTransform(); looping = false; lockOn(); } };
  APP.driver = {
    aim: forceAim,
    tap: (a) => { if (a.moon && !st.vis[a.moon] && st.phase === 'measure') showMoon(a.moon); tapMoon(a.moon || 'a'); },
    overlay: () => ovBtn.click(),
    record: () => { if (st.phase === 'measure' && st.night === LAST) st.revealed = true; updateMain(); mainBtn.click(); },
    wager: (a) => { if (wagerDone) wagerDone(a.choice || 'back'); },
  };

  /* ================= the argument ================= */

  const rec = (n) => st.records[n.id] || { taps: [], cloud: n.cloudy };

  function goJudge() {
    APP.screen = 'judge';
    let pick = null;
    mount((root) => {
      root.className = 'screen paper';
      root.innerHTML =
        '<div class="sheethead"><h2>' + t('artG') + '</h2><span>1610 · PADUA</span></div>' +
        '<div class="sheetbody">' +
          '<div class="plotrows">' + N.map((n) => skrow(n, rec(n))).join('') + '</div>' +
          '<div class="qcard"><p class="q">' + t('jQ') + '</p>' +
            ['stars', 'orbit', 'lens'].map((v, i) => '<button class="opt" data-v="' + v + '"><b>' + t('j' + (i + 1) + 't') + '</b><i>' + t('j' + (i + 1) + 's') + '</i></button>').join('') +
          '</div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="next" disabled>' + t('cont') + '</button></div>';
      bar(root, 'YOUR SHEETS');
      const next = $('#next', root);
      root.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
        A.click();
        pick = b.dataset.v;
        root.querySelectorAll('.opt').forEach((o) => o.classList.toggle('sel', o === b));
        next.disabled = false;
      }));
      next.addEventListener('click', () => { A.click(); st.claim = pick; goEvidence(); });
    });
    APP.driver = { judge: (a) => { st.claim = a.choice || 'orbit'; goEvidence(); } };
  }

  function goEvidence() {
    APP.screen = 'evidence';
    let sel = [];
    mount((root) => {
      root.className = 'screen paper';
      root.innerHTML =
        '<div class="sheetbody" style="padding-top:6px">' +
          '<p class="lead2">' + t('evPick') + '</p><p class="sub2">' + t('evPickS') + '</p>' +
          '<div class="evlist">' + N.map((n) => '<button class="evcard" data-id="' + n.id + '">' + skrow(n, rec(n)) + '</button>').join('') + '</div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="next" disabled>' + t('evGo') + ' · 0/2</button></div>';
      bar(root, t('c_' + st.claim));
      const next = $('#next', root);
      root.querySelectorAll('.evcard').forEach((b) => b.addEventListener('click', () => {
        A.paper();
        const id = b.dataset.id;
        if (sel.includes(id)) sel = sel.filter((x) => x !== id);
        else { sel.push(id); if (sel.length > 2) sel.shift(); }
        root.querySelectorAll('.evcard').forEach((o) => o.classList.toggle('sel', sel.includes(o.dataset.id)));
        next.disabled = sel.length !== 2;
        next.textContent = t('evGo') + ' · ' + sel.length + '/2';
      }));
      next.addEventListener('click', () => { A.click(); st.evidence = sel.slice(); goSkeptic(); });
    });
    APP.driver = { evidence: (a) => { st.evidence = (a.nights || ['n1', 'n2']).slice(0, 2); goSkeptic(); } };
  }

  function pairNights() {
    return N.filter((n) => st.evidence.includes(n.id));
  }
  function skepticLine(a, b) {
    const ra = rec(a), rb = rec(b);
    if (a.cloudy || b.cloudy) return t('skCloud');
    if (ra.taps.length !== rb.taps.length) return t('skCount', ra.taps.length, rb.taps.length);
    const sig = (n, r) => r.taps.map((id) => ((n.moons.find((m) => m.id === id) || { x: 0 }).x < 0 ? 'w' : 'e')).sort().join('');
    return sig(a, ra) !== sig(b, rb) ? t('skSide') : t('skSame');
  }

  function goSkeptic() {
    APP.screen = 'answer';
    const pair = pairNights();
    let pick = null;
    mount((root) => {
      root.className = 'screen paper';
      root.innerHTML =
        '<div class="sheetbody" style="padding-top:6px">' +
          '<div class="pair">' + pair.map((n) => skrow(n, rec(n))).join('') + '</div>' +
          '<p class="say"><small>' + t('skeptic') + '</small>' + skepticLine(pair[0], pair[1]) + '</p>' +
          '<p class="say"><small>' + t('skeptic') + '</small>' + t('fq_' + st.claim) + '</p>' +
          [1, 2, 3].map((i) => '<button class="opt" data-v="a' + i + '"><b>' + t('fa_' + st.claim + i) + '</b></button>').join('') +
        '</div>' +
        '<div class="footpad"><button class="btn" id="next" disabled>' + t('answerGo') + '</button></div>';
      bar(root, t('c_' + st.claim));
      const next = $('#next', root);
      root.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
        A.click();
        pick = b.dataset.v;
        root.querySelectorAll('.opt').forEach((o) => o.classList.toggle('sel', o === b));
        next.disabled = false;
      }));
      next.addEventListener('click', () => { A.click(); st.answer = pick; goReveal(); });
    });
    APP.driver = { answer: (a) => { st.answer = a.choice || 'a1'; goReveal(); } };
  }

  const claimLine = () => (st.claim === 'stars' && st.answer === 'a1' ? t('c_changed') : t('c_' + st.claim));
  const answerLine = () => t('fa_' + st.claim + st.answer.slice(1));
  function closing() {
    if (st.answer === 'a3') return t('cl_unsure');
    if (st.claim === 'orbit') return t('cl_orbit');
    if (st.claim === 'stars') return t(st.answer === 'a1' ? 'cl_stars1' : 'cl_stars2');
    return t('cl_lens');
  }

  function goReveal() {
    APP.screen = 'reveal';
    const wi = ['one', 'back', 'unsure'].indexOf(st.wager) + 1;
    mount((root) => {
      root.className = 'screen reveal';
      root.innerHTML =
        '<div class="revbody">' +
          '<h2>' + t('rTitle') + '</h2>' +
          '<div class="sub">PADUA · JANUARY 1610</div>' +
          '<p>' + closing() + '</p>' +
          '<div class="argbox"><h4>' + t('argT') + '</h4><dl>' +
            '<dt>' + t('argClaim') + '</dt><dd>' + claimLine() + '</dd>' +
            '<dt>' + t('argEv') + '</dt><dd>' + pairNights().map(dateOf).join(' · ') + '</dd>' +
            '<dt>' + t('argAns') + '</dt><dd>' + answerLine() + '</dd>' +
            (wi ? '<dt>' + t('argWager') + '</dt><dd>' + t('w' + wi) + '</dd>' : '') +
          '</dl></div>' +
          '<p>' + t('r1') + '</p><p>' + t('r2') + '</p><p>' + t('r3') + '</p>' +
          '<div class="eviden"><h4>' + t('evT') + '</h4><p>' + t('ev1') + '</p></div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="take">' + t('take') + '</button></div>';
      bar(root, 'SIDEREUS NUNCIUS');
      $('#take', root).addEventListener('click', () => { A.gong(); goArtifact(); });
    });
    APP.driver = { artifact: goArtifact };
  }

  function goArtifact() {
    APP.screen = 'artifact';
    const marked = N.map((n) => (st.evidence.includes(n.id) ? Object.assign({}, n, { label: '◉ ' + n.label, en: '◉ ' + n.en }) : n));
    mount((root) => {
      root.className = 'screen artscr';
      root.innerHTML =
        '<div class="artstage"><canvas id="artc" width="900" height="1200"></canvas></div>' +
        '<div class="artcap"><div class="t">' + t('artG') + '</div><div class="s">' + t('artGS') + '</div></div>' +
        '<div class="artbtns">' +
          '<button class="btn dark sm" id="save">' + t('share') + '</button>' +
          '<button class="btn gold sm" id="keep">' + t('keep') + '</button>' +
        '</div>' +
        '<div class="artbtns" style="padding-top:0">' +
          '<button class="btn dark sm" id="hist">' + t('origin') + '</button>' +
          '<button class="btn dark sm" id="home">' + t('homeBtn') + '</button>' +
        '</div>';
      bar(root, '1610');
      const c = $('#artc', root);
      HTArt.drawSheet(c, {
        nights: marked, records: st.records, conclusion: claimLine(), subline: answerLine(),
        lang: S.lang, title: t('artG'), seed: 1610 + st.evidence.join('').length + Object.keys(st.records).length,
      });
      let kept = false;
      const keep = () => { if (kept) return null; kept = true; return saveArtifact(c, { ep: 'galileo', title: t('artG'), sub: t('artGS') }); };
      $('#save', root).addEventListener('click', () => downloadCanvas(c, 'history-traveler-galileo.png'));
      $('#keep', root).addEventListener('click', (ev) => {
        if (keep()) { A.bell(); toast(t('saved')); }
        ev.target.disabled = true; ev.target.textContent = t('kept');
      });
      $('#hist', root).addEventListener('click', goReveal);
      $('#home', root).addEventListener('click', () => { keep(); nav.home(); });
    });
    APP.driver = { home: () => nav.home() };
  }
}
