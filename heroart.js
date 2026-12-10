// 历史旅人 — the home hero.
//
// A corridor of centuries: receding paper apertures, a warm glow at the far end, and
// seven era objects hung along the axis at different depths — nearest (bottom) is the
// Flyer of 1903, then the lamp of 1854, the punch-card of 1843, the wave of 1831,
// Jupiter of 1610, the bronze vessel of 132, and the light at 105, the furthest point
// you can still see. Dust drifts upward, always toward the light.

export function playHero(canvas) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};

  let W = 0, H = 0, dpr = 1, raf = 0, ro = null, dead = false;
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const motes = [];
  for (let i = 0; i < 34; i++) {
    motes.push({
      u: Math.random(),
      v: Math.random(),
      z: 0.15 + Math.random() * 0.85,
      s: 0.5 + Math.random() * 1.3,
      sp: 0.6 + Math.random() * 1.8,
      ph: Math.random() * Math.PI * 2,
    });
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return false;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function halo(x, y, r, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(232,201,138,' + a.toFixed(3) + ')');
    g.addColorStop(1, 'rgba(232,201,138,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }

  // 1903 — the Flyer leaving the rail
  function flyerIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy); c.rotate(-0.12);
    c.strokeStyle = 'rgba(242,230,204,' + a.toFixed(3) + ')';
    c.lineWidth = Math.max(0.8, 1.1 * s); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-12 * s, 4 * s); c.lineTo(12 * s, 4 * s); c.stroke();
    c.beginPath(); c.moveTo(-10 * s, -4 * s); c.lineTo(10 * s, -4 * s); c.stroke();
    for (const sx of [-6, -1, 4, 8]) { c.beginPath(); c.moveTo(sx * s, -4 * s); c.lineTo(sx * s, 4 * s); c.stroke(); }
    c.beginPath(); c.moveTo(-14 * s, 0); c.lineTo(-10 * s, 0); c.stroke();
    c.fillStyle = 'rgba(232,201,138,' + a.toFixed(3) + ')';
    c.beginPath(); c.arc(12 * s, 0, 1.6 * s, 0, 7); c.fill();
    c.restore();
  }

  // 1854 — the lamp
  function lanternIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy);
    c.strokeStyle = 'rgba(242,230,204,' + a.toFixed(3) + ')';
    c.lineWidth = Math.max(0.9, 1.1 * s);
    c.beginPath(); c.arc(0, -9 * s, 5 * s, Math.PI * 0.12, Math.PI * 0.88); c.stroke();
    c.fillStyle = 'rgba(232,201,138,' + a.toFixed(3) + ')';
    c.beginPath(); c.ellipse(0, 0, 5.4 * s, 6.6 * s, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(120,92,40,' + (a * 0.9).toFixed(3) + ')';
    c.lineWidth = Math.max(0.8, 1 * s); c.stroke();
    c.fillStyle = 'rgba(255,246,226,' + Math.min(1, a + 0.25).toFixed(3) + ')';
    c.beginPath(); c.arc(0, -0.5 * s, 2.1 * s, 0, 7); c.fill();
    c.restore();
  }

  // 1843 — a punch-card in the reader, threaded with a brass gear
  function punchIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy);
    c.rotate(-0.10);
    c.strokeStyle = 'rgba(242,230,204,' + a.toFixed(3) + ')';
    c.lineWidth = Math.max(0.8, 1.05 * s);
    c.strokeRect(-11 * s, -6.4 * s, 22 * s, 12.8 * s);
    c.strokeStyle = 'rgba(242,230,204,' + (a * 0.7).toFixed(3) + ')';
    c.beginPath(); c.moveTo(-11 * s, 2.4 * s); c.lineTo(-6.4 * s, -6.4 * s); c.stroke();
    c.fillStyle = 'rgba(232,201,138,' + a.toFixed(3) + ')';
    for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) {
      if (((r * 3 + k * 2) % 4) < 2) { c.beginPath(); c.arc((-7.6 + k * 3.9) * s, (-2.2 + r * 4.4) * s, Math.max(0.5, 0.75 * s), 0, 7); c.fill(); }
    }
    c.strokeStyle = 'rgba(232,201,138,' + (a * 0.9).toFixed(3) + ')';
    c.lineWidth = Math.max(0.6, 0.8 * s);
    c.beginPath();
    for (let k = 0; k < 8; k++) { const an = k / 8 * 7; c.lineTo(9.5 * s + Math.cos(an) * 4.2 * s, 4.2 * s + Math.sin(an) * 4.2 * s); }
    c.closePath(); c.stroke();
    c.restore();
  }

  // 1831 — the wave
  function waveIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy);
    c.strokeStyle = 'rgba(242,230,204,' + a.toFixed(3) + ')';
    c.lineWidth = Math.max(0.9, 1.25 * s);
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 0; k < 3; k++) {
      const off = (k - 1) * 4.0 * s;
      c.beginPath();
      c.moveTo(-12 * s, 5 * s + off);
      c.bezierCurveTo(-6 * s, 5 * s + off - 9 * s, 1 * s, 5 * s + off - 13 * s, 10 * s, 3.2 * s + off);
      c.stroke();
    }
    c.fillStyle = 'rgba(232,201,138,' + a.toFixed(3) + ')';
    for (let k = 0; k < 4; k++) {
      c.beginPath(); c.arc((1.6 + k * 2.3) * s, (-7.6 + k * 1.1) * s, Math.max(0.6, 0.85 * s), 0, 7); c.fill();
    }
    c.restore();
  }

  // 1610 — Jupiter and the four points
  function jupiterIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy);
    c.strokeStyle = 'rgba(242,230,204,' + a.toFixed(3) + ')';
    c.lineWidth = Math.max(0.9, 1.15 * s);
    c.beginPath(); c.arc(0, 0, 4.4 * s, 0, 7); c.stroke();
    c.globalAlpha = 0.5;
    c.beginPath(); c.arc(0, 0, 8.8 * s, 0, 7); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(232,201,138,' + a.toFixed(3) + ')';
    [-6.6, -3.0, 3.2, 6.8].forEach((px, i) => {
      c.beginPath(); c.arc(px * s, (i % 2 ? 1.2 : -0.9) * s, Math.max(0.65, 0.95 * s), 0, 7); c.fill();
    });
    c.restore();
  }

  // 132 — the bronze vessel
  function vesselIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy);
    c.strokeStyle = 'rgba(242,230,204,' + a.toFixed(3) + ')';
    c.lineWidth = Math.max(0.9, 1.15 * s);
    c.beginPath();
    c.moveTo(-9 * s, -1.5 * s);
    c.lineTo(9 * s, -1.5 * s);
    c.lineTo(7 * s, 7.5 * s);
    c.lineTo(-7 * s, 7.5 * s);
    c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(-10 * s, -3.5 * s); c.lineTo(10 * s, -3.5 * s); c.stroke();
    c.fillStyle = 'rgba(232,201,138,' + a.toFixed(3) + ')';
    for (let k = 0; k < 4; k++) {
      c.beginPath(); c.arc((-7.4 + k * 4.9) * s, -5.4 * s, Math.max(0.6, 0.8 * s), 0, 7); c.fill();
      c.beginPath(); c.arc((-5.2 + k * 3.4) * s, 1.6 * s, Math.max(0.4, 0.55 * s), 0, 7); c.fill();
    }
    c.restore();
  }

  // 105 — three sheets of paper
  function paperIcon(ox, oy, s, a) {
    c.save(); c.translate(ox, oy);
    for (let k = 0; k < 3; k++) {
      const off = (k - 1) * 3.0 * s;
      c.strokeStyle = 'rgba(242,230,204,' + (a * (0.9 - k * 0.16)).toFixed(3) + ')';
      c.lineWidth = Math.max(0.8, 1.0 * s);
      c.strokeRect(-10 * s + off, -6.5 * s + off, 20 * s, 13 * s);
    }
    c.restore();
  }

  function draw(t) {
    c.clearRect(0, 0, W, H);

    const cx = W * 0.46;
    const baseY = H * 0.70;
    const topY = H * 0.23;
    const span = baseY - topY;

    const gy = topY - H * 0.05;
    const pulse = 0.13 + 0.045 * Math.sin(t * 0.55);
    const g = c.createRadialGradient(cx, gy, 0, cx, gy, W * 0.60);
    g.addColorStop(0, 'rgba(236,206,146,' + pulse.toFixed(3) + ')');
    g.addColorStop(0.32, 'rgba(201,162,75,' + (pulse * 0.40).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(16,22,38,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    for (let i = 0; i < 6; i++) {
      const p = i / 5;
      const e = p * p * 0.62 + p * 0.38;
      const w = W * (0.56 - 0.46 * e);
      const h = span * (1.05 - 0.74 * e);
      const y = baseY - span * e + Math.sin(t * 0.45 + i * 0.8) * 1.2 * (1 - e);
      c.strokeStyle = 'rgba(201,162,75,' + (0.05 + 0.10 * e).toFixed(3) + ')';
      c.lineWidth = 1;
      c.strokeRect(cx - w / 2, y - h, w, h);
    }

    // far to near: paper(105) → vessel(132) → jupiter(1610) → wave(1831) →
    // punch-card(1843) → lamp(1854) → Flyer(1903)
    const ERAS = [
      { p: 0.95, icon: paperIcon },
      { p: 0.80, icon: vesselIcon },
      { p: 0.63, icon: jupiterIcon },
      { p: 0.46, icon: waveIcon },
      { p: 0.31, icon: punchIcon },
      { p: 0.16, icon: lanternIcon },
      { p: 0.02, icon: flyerIcon },
    ];
    for (let i = 0; i < ERAS.length; i++) {
      const it = ERAS[i];
      const e = it.p * it.p * 0.62 + it.p * 0.38;
      const y = baseY - span * e + Math.sin(t * 0.38 + i * 1.7) * 2.2 * (1 - e);
      const s = (1 - 0.64 * e) * (W / 390);
      const a = 0.30 + 0.58 * (1 - e);
      halo(cx, y, 26 * s, a * (it.icon === lanternIcon ? 0.26 : 0.16));
      it.icon(cx, y, s, a);
    }

    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      const yy = ((m.v - t * 0.012 * m.sp) % 1 + 1) % 1;
      const px = m.u * W + Math.sin(t * 0.5 + m.ph) * 5 * m.z;
      const py = H * (0.14 + yy * 0.78);
      c.fillStyle = 'rgba(232,201,138,' + (0.06 + 0.22 * m.z).toFixed(3) + ')';
      c.beginPath(); c.arc(px, py, m.s * (0.55 + 0.45 * m.z), 0, 7); c.fill();
    }

    c.strokeStyle = 'rgba(201,162,75,0.30)';
    c.lineWidth = 1;
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const px = (i / 48) * W;
      const py = H - 1.5 + Math.sin(i * 0.7 + t * 0.3) * 0.7;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
  }

  function teardown() {
    dead = true;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (ro) { ro.disconnect(); ro = null; }
    window.removeEventListener('resize', onWinResize);
  }

  function onWinResize() {
    if (!canvas.isConnected) { teardown(); return; }
    if (resize() && reduce) draw(0);
  }

  function start() {
    if (reduce) { draw(0); return; }
    raf = requestAnimationFrame(tick);
  }

  function tick(ts) {
    if (dead || !canvas.isConnected) { teardown(); return; }
    draw(ts / 1000);
    raf = requestAnimationFrame(tick);
  }

  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      if (!canvas.isConnected) { teardown(); return; }
      if (resize() && reduce) draw(0);
    });
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', onWinResize);
  }

  if (!resize()) {
    requestAnimationFrame(() => {
      if (dead || !canvas.isConnected) return;
      if (resize()) start();
    });
    return teardown;
  }
  start();

  return teardown;
}
