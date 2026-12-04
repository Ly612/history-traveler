// Episode 2 — Hokusai, Edo, c. 1831. Register, choose the blue, carve or not, press.

import { scoreHokusai } from './logic.js';
import { S, t, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav } from './core.js';

export function startHokusai() {
  APP.screen = 'hokusai';
  const seed = 1831;
  const st = { claw: 'claw', blue: 'bero', reg: 14, press: 0 };

  function shell(inner) {
    return mount((root) => {
      root.className = 'screen hk';
      root.innerHTML = inner;
      bar(root, t('hBar'), { dark: true });
    });
  }

  function stepRegister() {
    // The two L-marks the paper must land on are drawn as DOM targets over the board, at
    // exactly the place the paper's own corner marks reach when it is centred — so
    // “Aligned” is shown only when the two pairs of marks visibly coincide. (QA P0: the
    // old build showed Aligned while the paper was still clearly off the marks.)
    const el = shell(
      '<div class="stage">' +
        '<div class="lead">' + t('hReg') + '</div>' +
        '<div class="sub">' + t('hRegS') + '</div>' +
        '<div class="boardwrap"><div class="board" id="board">' +
          '<svg class="block" viewBox="0 0 330 330" preserveAspectRatio="none">' +
            '<rect x="0" y="0" width="330" height="330" fill="#0c1220"/>' +
            '<path d="M18 300 C 40 240 44 170 78 120 C 108 76 150 60 190 66 C 220 70 232 88 224 104 C 216 120 196 122 184 112 C 174 104 178 92 188 90" fill="none" stroke="rgba(238,226,201,.42)" stroke-width="2"/>' +
            '<path d="M18 300 C 40 240 44 170 78 120" fill="none" stroke="rgba(238,226,201,.2)" stroke-width="10"/>' +
            '<text x="165" y="318" text-anchor="middle" font-size="9" fill="rgba(238,226,201,.25)" font-family="Georgia,serif">KEN-TO · 1831</text>' +
          '</svg>' +
          '<div class="regtarget tl" id="tgtTL"></div>' +
          '<div class="regtarget br" id="tgtBR"></div>' +
          '<div class="paperlayer" id="paper">' +
            '<div class="regmark" style="left:12px;top:12px"></div>' +
            '<div class="regmark" style="right:12px;bottom:12px;transform:rotate(180deg)"></div>' +
            '<div class="regarrow" id="arrow"></div>' +
            '<div class="regok" id="regok">' + t('hRegOk') + '</div>' +
          '</div>' +
        '</div></div>' +
      '</div>' +
      '<div class="footpad"><button class="btn gold" id="go" disabled>' + t('hRegGo') + '</button></div>'
    );
    const board = $('#board', el), paper = $('#paper', el), okEl = $('#regok', el), go = $('#go', el);
    const arrow = $('#arrow', el), tgtTL = $('#tgtTL', el), tgtBR = $('#tgtBR', el);
    const bw = board.getBoundingClientRect().width || 320;
    const pw = bw * 0.78;
    const perfect = (bw - pw) / 2;

    // place the two targets where the paper's corner marks sit when aligned
    const mk = 16;
    tgtTL.style.left = (perfect + 12) + 'px'; tgtTL.style.top = (perfect + 12) + 'px';
    tgtBR.style.left = (perfect + pw - 12 - mk) + 'px'; tgtBR.style.top = (perfect + pw - 12 - mk) + 'px';

    let dx = perfect + (Math.random() > 0.5 ? 1 : -1) * (26 + Math.random() * 14);
    let dy = perfect + (Math.random() > 0.5 ? 1 : -1) * (22 + Math.random() * 14);
    const TOL = 10;   // honest, fair hit radius in board px

    function place() {
      paper.style.left = dx + 'px';
      paper.style.top = dy + 'px';
      const ex = dx - perfect, ey = dy - perfect;   // signed offset from aligned
      const d = Math.hypot(ex, ey);
      const ok = d < TOL;
      st.reg = Math.min(26, d);
      okEl.classList.toggle('on', ok);
      go.disabled = !ok;
      go.textContent = ok ? t('hRegGo') : t('hRegGo');
      tgtTL.classList.toggle('hit', ok); tgtBR.classList.toggle('hit', ok);
      // arrow points the way the paper must move to align (toward the marks)
      if (ok || d < 2) { arrow.style.opacity = '0'; }
      else {
        arrow.style.opacity = '1';
        arrow.style.transform = 'translate(-50%,-50%) rotate(' + (Math.atan2(-ey, -ex) * 180 / Math.PI) + 'deg)';
      }
      if (ok && go.disabled === false) { /* snap feel */ }
    }
    // first paint: snap feedback only once when it enters tolerance
    let wasOk = false;
    const place2 = () => {
      place();
      const nowOk = !go.disabled;
      if (nowOk && !wasOk) A.tone(720, 0.12, 'square', 0.025);
      wasOk = nowOk;
    };
    place2();

    let drag = false, lx = 0, ly = 0;
    paper.addEventListener('pointerdown', (e) => {
      drag = true; lx = e.clientX; ly = e.clientY;
      paper.classList.add('grabbing');
      try { paper.setPointerCapture(e.pointerId); } catch (err) {}
      A.paper();
    });
    paper.addEventListener('pointermove', (e) => {
      if (!drag) return;
      dx += e.clientX - lx; dy += e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      const lim = bw - pw;
      dx = Math.max(-20, Math.min(lim + 20, dx));
      dy = Math.max(-20, Math.min(lim + 20, dy));
      place2();
    });
    const up = () => {
      drag = false; paper.classList.remove('grabbing');
      // light magnetic snap when released near the marks
      if (Math.hypot(dx - perfect, dy - perfect) < TOL + 7) { dx = perfect; dy = perfect; place2(); }
    };
    paper.addEventListener('pointerup', up);
    paper.addEventListener('pointercancel', up);

    go.addEventListener('click', () => { if (go.disabled) return; A.paper(); stepBlue(); });
    APP.driver = {
      register: (a) => { dx = perfect + (a.offset == null ? 0 : a.offset); dy = perfect; place2(); go.disabled = false; stepBlue(); },
    };
  }

  function stepBlue() {
    st.blue = 'ai';
    const el = shell(
      '<div class="stage">' +
        '<div class="lead">' + t('hBlue') + '</div>' +
        '<div class="sub">' + t('hBlueS') + '</div>' +
        '<div class="grow"></div>' +
        '<div class="swatches">' +
          '<button class="sw sel" data-b="ai"><canvas width="200" height="112"></canvas><b>' + t('hBlueAI') + '</b><i>' + t('hBlueAIs') + '</i></button>' +
          '<button class="sw" data-b="bero"><canvas width="200" height="112"></canvas><b>' + t('hBlueBE') + '</b><i>' + t('hBlueBEs') + '</i></button>' +
          '<button class="sw" data-b="sumi"><canvas width="200" height="112"></canvas><b>' + t('hBlueSU') + '</b><i>' + t('hBlueSUs') + '</i></button>' +
        '</div>' +
        '<div class="grow"></div>' +
      '</div>' +
      '<div class="footpad"><button class="btn gold" id="go">' + t('hBlueGo') + '</button></div>'
    );
    el.querySelectorAll('.sw').forEach((sw) => {
      HTArt.drawGlyph($('canvas', sw), { blue: sw.dataset.b, claw: st.claw });
      sw.addEventListener('click', () => {
        A.click();
        el.querySelectorAll('.sw').forEach((o) => o.classList.toggle('sel', o === sw));
        st.blue = sw.dataset.b;
      });
    });
    $('#go', el).addEventListener('click', () => { A.paper(); stepCarve(); });
    APP.driver = { blue: (a) => { st.blue = a.value || 'bero'; stepCarve(); } };
  }

  function stepCarve() {
    st.claw = 'claw';
    const el = shell(
      '<div class="stage">' +
        '<div class="lead">' + t('hCarve') + '</div>' +
        '<div class="sub">' + t('hCarveS') + '</div>' +
        '<div class="grow"></div>' +
        '<div class="carveopts">' +
          '<button class="cv sel" data-c="claw"><canvas width="200" height="140"></canvas><b>' + t('hClaw') + '</b><i>' + t('hClawS') + '</i></button>' +
          '<button class="cv" data-c="plain"><canvas width="200" height="140"></canvas><b>' + t('hPlain') + '</b><i>' + t('hPlainS') + '</i></button>' +
        '</div>' +
        '<div class="grow"></div>' +
      '</div>' +
      '<div class="footpad"><button class="btn gold" id="go">' + t('hCarveGo') + '</button></div>'
    );
    el.querySelectorAll('.cv').forEach((cv) => {
      HTArt.drawGlyph($('canvas', cv), { blue: st.blue, claw: cv.dataset.c });
      cv.addEventListener('click', () => {
        A.click();
        el.querySelectorAll('.cv').forEach((o) => o.classList.toggle('sel', o === cv));
        st.claw = cv.dataset.c;
      });
    });
    $('#go', el).addEventListener('click', () => { A.ink(); stepPress(); });
    APP.driver = { carve: (a) => { st.claw = a.value || 'claw'; stepPress(); } };
  }

  function stepPress() {
    const el = shell(
      '<div class="stage">' +
        '<div class="lead">' + t('hPress') + '</div>' +
        '<div class="sub">' + t('hPressS') + '</div>' +
        '<div class="presspad"><div class="presssheet" id="sheet">' +
          '<canvas id="pressc" width="600" height="800"></canvas>' +
          '<div class="baren" id="baren"></div>' +
        '</div></div>' +
      '</div>' +
      '<div class="meter"><i id="meter"></i></div>' +
      '<div class="meterlbl"><span>INK</span><span id="pct">0%</span></div>' +
      '<div class="footpad"><button class="btn gold" id="go" disabled>' + t('hPressLow') + '</button></div>'
    );
    const sheet = $('#sheet', el), cvs = $('#pressc', el), baren = $('#baren', el);
    const meter = $('#meter', el), pct = $('#pct', el), go = $('#go', el);

    const W = 600, H = 800;
    const printC = document.createElement('canvas'); printC.width = W; printC.height = H;
    HTArt.drawPrint(printC, { blue: st.blue, claw: st.claw, reg: st.reg, press: 1, seed: seed, caption: ' ', caption2: '' });
    const maskC = document.createElement('canvas'); maskC.width = W; maskC.height = H;
    const mctx = maskC.getContext('2d');
    const vctx = cvs.getContext('2d');
    const cols = 12, rows = 16;
    const grid = new Uint8Array(cols * rows);
    let covered = 0, last = null, pressing = false;

    function paint(x, y, r) {
      const g = mctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.72, 'rgba(255,255,255,.92)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      mctx.fillStyle = g;
      mctx.beginPath(); mctx.arc(x, y, r, 0, Math.PI * 2); mctx.fill();
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          if (grid[cy * cols + cx]) continue;
          const px = (cx + 0.5) * (W / cols), py = (cy + 0.5) * (H / rows);
          if (Math.hypot(px - x, py - y) < r * 0.92) { grid[cy * cols + cx] = 1; covered++; }
        }
      }
      const cov = covered / (cols * rows);
      st.press = cov;
      meter.style.width = Math.min(100, cov * 100) + '%';
      pct.textContent = Math.round(cov * 100) + '%';
      const enough = cov >= 0.42;
      go.disabled = !enough;
      go.textContent = enough ? t('hPressGo') : t('hPressLow');
    }

    function frame() {
      if (!cvs.isConnected) return;
      vctx.clearRect(0, 0, W, H);
      vctx.fillStyle = '#efe4cc';
      vctx.fillRect(0, 0, W, H);
      vctx.save();
      vctx.globalAlpha = 0.13;
      vctx.drawImage(printC, 0, 0);
      vctx.restore();
      vctx.save();
      vctx.drawImage(maskC, 0, 0);
      vctx.globalCompositeOperation = 'source-in';
      vctx.drawImage(printC, 0, 0);
      vctx.restore();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    function toLocal(e) {
      const r = cvs.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
    }
    function moveBaren(e) {
      const sb = sheet.getBoundingClientRect();
      baren.style.left = (e.clientX - sb.left) + 'px';
      baren.style.top = (e.clientY - sb.top) + 'px';
    }

    sheet.addEventListener('pointerdown', (e) => {
      pressing = true;
      try { sheet.setPointerCapture(e.pointerId); } catch (err) {}
      baren.classList.add('on');
      A.startScrub();
      moveBaren(e);
      const p = toLocal(e);
      paint(p.x, p.y, 54);
      last = p;
    });
    sheet.addEventListener('pointermove', (e) => {
      moveBaren(e);
      if (!pressing) return;
      const p = toLocal(e);
      const d = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0;
      const r = d > 46 ? 26 : d > 24 ? 38 : 54;   // rubbing fast lays a thinner band of ink
      if (last) {
        const steps = Math.max(1, Math.min(6, Math.round(d / 14)));
        for (let i = 1; i <= steps; i++) paint(last.x + (p.x - last.x) * i / steps, last.y + (p.y - last.y) * i / steps, r);
      } else paint(p.x, p.y, r);
      last = p;
      A.scrubLevel(0.02 + Math.min(0.07, d / 1000));
    });
    const stop = () => { pressing = false; baren.classList.remove('on'); A.stopScrub(); last = null; };
    sheet.addEventListener('pointerup', stop);
    sheet.addEventListener('pointercancel', stop);

    go.addEventListener('click', () => { A.gong(); goArtifact(scoreHokusai(st)); });

    APP.driver = {
      press: (a) => {
        for (let y = 40; y < H; y += 56) for (let x = 40; x < W; x += 56) paint(x, y, 62);
        st.press = Math.max(0.45, a.coverage || 0.9);
        go.disabled = false;
        go.click();
      },
    };
  }

  function goArtifact(s) {
    APP.screen = 'artifact';
    const blueName = st.blue === 'ai' ? t('hBlueAI') : st.blue === 'sumi' ? t('hBlueSU') : t('hBlueBE');
    const clawName = st.claw === 'claw' ? t('hClaw') : t('hPlain');
    mount((root) => {
      root.className = 'screen artscr';
      root.innerHTML =
        '<div class="artstage"><canvas id="artc" width="900" height="1200"></canvas></div>' +
        '<div class="artcap"><div class="t">' + t('artH') + '</div><div class="s">' + t('artHS') + ' · ' + s.grade + '</div></div>' +
        '<div class="artbtns">' +
          '<button class="btn dark sm" id="save">' + t('share') + '</button>' +
          '<button class="btn gold sm" id="keep">' + t('keep') + '</button>' +
        '</div>' +
        '<div class="artbtns" style="padding-top:0">' +
          '<button class="btn dark sm" id="hist">' + t('history') + '</button>' +
          '<button class="btn dark sm" id="home">' + t('homeBtn') + '</button>' +
        '</div>';
      bar(root, '1831');
      const c = $('#artc', root);
      HTArt.drawPrint(c, {
        blue: st.blue, claw: st.claw, reg: st.reg, press: st.press, seed: seed,
        caption: 'YOUR PRINT · EDO 1831',
        caption2: blueName + ' · ' + clawName + ' · ' + Math.round((st.reg / 26) * 100) + '% off',
      });
      let kept = false;
      const keep = () => { if (kept) return null; kept = true; return saveArtifact(c, { ep: 'hokusai', title: t('artH'), sub: t('artHS') }); };
      $('#save', root).addEventListener('click', () => downloadCanvas(c, 'history-traveler-hokusai.png'));
      $('#keep', root).addEventListener('click', (ev) => {
        if (keep()) { A.bell(); toast(t('saved')); }
        ev.target.disabled = true; ev.target.textContent = t('kept');
      });
      $('#hist', root).addEventListener('click', () => { keep(); goHistory(s); });
      $('#home', root).addEventListener('click', () => { keep(); nav.home(); });
    });
    APP.driver = { home: () => nav.home(), history: () => goHistory(s) };
  }

  function goHistory(s) {
    APP.screen = 'reveal';
    mount((root) => {
      root.className = 'screen reveal';
      root.innerHTML =
        '<div class="revbody">' +
          '<h2>' + t('hrTitle') + '</h2>' +
          '<div class="sub">EDO · c. 1831</div>' +
          '<p>' + t('hr1') + '</p><p>' + t('hr2') + '</p><p>' + t('hr3') + '</p><p>' + t('hr4') + '</p>' +
          '<div class="scorebox"><b>' + s.grade + '</b><span>' + t('scoreLine', s.value, 100) + '</span></div>' +
          '<div class="eviden"><h4>' + t('evT') + '</h4><p>' + t('hrEv') + '</p></div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="home">' + t('homeBtn') + '</button></div>';
      bar(root, 'HOKUSAI');
      $('#home', root).addEventListener('click', () => nav.home());
    });
    APP.driver = { home: () => nav.home() };
  }

  stepRegister();
}
