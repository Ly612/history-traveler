/* 历史旅人 · History Traveler — procedural artifact art.
   Everything the player decides is drawn here, so the print and the notebook
   page really are theirs: blue, claw, registration offset, ink coverage. */
(function (global) {
  'use strict';

  const SERIF = '"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
  const SANS = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';
  const LAT = 'Georgia,"Times New Roman",serif';

  const BLUES = {
    ai:   { deep: '#17324c', mid: '#2f5c82', light: '#4a7ba3', ink: '#12233a' },
    bero: { deep: '#123a66', mid: '#1b4f86', light: '#3f84bd', ink: '#0e2c50' },
    sumi: { deep: '#1d232c', mid: '#38414f', light: '#596576', ink: '#171b22' },
  };

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function paper(ctx, w, h, rnd, tone) {
    const g = ctx.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, tone || '#f2e8d2');
    g.addColorStop(0.55, '#eee2c8');
    g.addColorStop(1, '#e6d7b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // fibres
    ctx.save();
    for (let i = 0; i < 520; i++) {
      const x = rnd() * w, y = rnd() * h, len = 2 + rnd() * 10;
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(120,100,70,.045)' : 'rgba(255,252,242,.35)';
      ctx.lineWidth = 0.6 + rnd();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + (rnd() - 0.5) * 1.6); ctx.stroke();
    }
    // foxing stains
    for (let i = 0; i < 5; i++) {
      const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 110;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, 'rgba(150,120,70,.055)');
      rg.addColorStop(1, 'rgba(150,120,70,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // vignette
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(90,70,40,.16)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  /* ---------------------------------------------------------------- print */

  const CREST = [
    [96, 640], [112, 560], [140, 480], [176, 408], [220, 344],
    [272, 292], [330, 254], [390, 230], [436, 218], [472, 224],
    [498, 246], [510, 278], [508, 310], [492, 334], [466, 348],
    [434, 352], [404, 344],
  ];

  function waveBody(ctx, S) {
    const s = S;
    ctx.beginPath();
    ctx.moveTo(-40 * s, 1220 * s);
    ctx.bezierCurveTo(6 * s, 1130 * s, 30 * s, 960 * s, 56 * s, 820 * s);
    ctx.bezierCurveTo(80 * s, 700 * s, 96 * s, 600 * s, 130 * s, 500 * s);
    ctx.bezierCurveTo(160 * s, 410 * s, 200 * s, 322 * s, 272 * s, 268 * s);
    ctx.bezierCurveTo(330 * s, 224 * s, 396 * s, 206 * s, 446 * s, 232 * s);
    ctx.bezierCurveTo(492 * s, 256 * s, 516 * s, 300 * s, 506 * s, 340 * s);
    ctx.bezierCurveTo(496 * s, 378 * s, 460 * s, 396 * s, 424 * s, 390 * s);
    ctx.bezierCurveTo(388 * s, 384 * s, 362 * s, 402 * s, 354 * s, 436 * s);
    ctx.bezierCurveTo(344 * s, 476 * s, 358 * s, 528 * s, 380 * s, 588 * s);
    ctx.bezierCurveTo(406 * s, 660 * s, 444 * s, 782 * s, 472 * s, 920 * s);
    ctx.bezierCurveTo(494 * s, 1030 * s, 508 * s, 1130 * s, 516 * s, 1220 * s);
    ctx.closePath();
  }

  function bandPath(ctx, s, dy, k) {
    ctx.beginPath();
    ctx.moveTo((60 + k * 8) * s, (860 + dy) * s);
    ctx.bezierCurveTo((100 + k * 6) * s, (700 + dy) * s, (140 + k * 10) * s, (520 + dy) * s, (216 + k * 14) * s, (392 + dy) * s);
    ctx.bezierCurveTo((282 + k * 16) * s, (284 + dy) * s, (356 + k * 14) * s, (252 + dy) * s, (420 + k * 8) * s, (258 + dy) * s);
  }

  function clawFinger(ctx, x, y, len, ang, w, col) {
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    const cx = x + Math.cos(ang - 0.55) * len * 0.55;
    const cy = y + Math.sin(ang - 0.55) * len * 0.6;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.5, y - w * 0.2);
    ctx.quadraticCurveTo(cx - w * 0.35, cy, ex, ey);
    ctx.quadraticCurveTo(cx + w * 0.45, cy + 6, x + w * 0.5, y + w * 0.2);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    // barb
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + 26, cy + 16, cx + 34, cy + 30);
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
  }

  function drawPrint(canvas, o) {
    const W = canvas.width, H = canvas.height;
    const s = W / 900;
    const ctx = canvas.getContext('2d');
    const rnd = mulberry32(o.seed || 7);
    const blue = BLUES[o.blue] || BLUES.bero;
    const claw = o.claw !== 'plain';
    const press = o.press == null ? 0.85 : o.press;
    const reg = o.reg == null ? 6 : o.reg;
    const off = (reg / 26) * 5.4 * s * (o.regSign || 1);

    ctx.clearRect(0, 0, W, H);
    paper(ctx, W, H, rnd);

    // washi margin
    ctx.save();
    ctx.strokeStyle = 'rgba(25,23,19,.18)';
    ctx.lineWidth = 1 * s;
    ctx.strokeRect(26 * s, 26 * s, W - 52 * s, H - 52 * s);
    ctx.restore();

    // sky wash
    const sky = ctx.createLinearGradient(0, 0, 0, 1000 * s);
    sky.addColorStop(0, 'rgba(214,199,168,.55)');
    sky.addColorStop(0.55, 'rgba(232,219,192,.35)');
    sky.addColorStop(1, 'rgba(240,230,206,0)');
    ctx.fillStyle = sky; ctx.fillRect(30 * s, 30 * s, W - 60 * s, 1010 * s);

    // pale cloud bands
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const y = (120 + i * 96) * s;
      const g = ctx.createLinearGradient(0, y, W, y);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(30 * s, y, W - 60 * s, (34 + i * 6) * s);
    }
    ctx.restore();

    // Fuji
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(470 * s, 966 * s);
    ctx.quadraticCurveTo(560 * s, 930 * s, 636 * s, 782 * s);
    ctx.quadraticCurveTo(650 * s, 758 * s, 664 * s, 782 * s);
    ctx.quadraticCurveTo(742 * s, 930 * s, 828 * s, 966 * s);
    ctx.closePath();
    const fg = ctx.createLinearGradient(636 * s, 770 * s, 636 * s, 966 * s);
    fg.addColorStop(0, '#5a6b80'); fg.addColorStop(0.6, '#48586c'); fg.addColorStop(1, '#3d4b5d');
    ctx.fillStyle = fg; ctx.fill();
    // snow cap
    ctx.beginPath();
    ctx.moveTo(600 * s, 856 * s);
    ctx.quadraticCurveTo(618 * s, 828 * s, 636 * s, 782 * s);
    ctx.quadraticCurveTo(650 * s, 758 * s, 664 * s, 782 * s);
    ctx.quadraticCurveTo(686 * s, 830 * s, 704 * s, 858 * s);
    ctx.lineTo(690 * s, 852 * s); ctx.lineTo(678 * s, 866 * s); ctx.lineTo(664 * s, 850 * s);
    ctx.lineTo(650 * s, 868 * s); ctx.lineTo(636 * s, 852 * s); ctx.lineTo(620 * s, 866 * s);
    ctx.closePath();
    ctx.fillStyle = '#f6efdd'; ctx.fill();
    ctx.restore();

    // boats
    function boat(x, y, rot, sc) {
      ctx.save();
      ctx.translate(x * s, y * s); ctx.rotate(rot); ctx.scale(sc * s, sc * s);
      ctx.beginPath();
      ctx.moveTo(-52, 0);
      ctx.quadraticCurveTo(-26, -13, 0, -9);
      ctx.quadraticCurveTo(28, -13, 54, 0);
      ctx.quadraticCurveTo(24, 11, 0, 9);
      ctx.quadraticCurveTo(-26, 11, -52, 0);
      ctx.closePath();
      ctx.fillStyle = '#2c3644'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-46, -2);
      ctx.quadraticCurveTo(0, -15, 48, -2);
      ctx.strokeStyle = 'rgba(238,226,201,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(i * 8.6, -6, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = '#1d2530'; ctx.fill();
      }
      ctx.restore();
    }
    boat(596, 1002, -0.06, 0.7);
    boat(716, 1046, -0.14, 0.62);
    boat(838, 1082, -0.2, 0.5);

    /* ---- the wave ---- */
    ctx.save();

    // colour block, offset by the registration error
    ctx.save();
    ctx.translate(off, off * 0.55);
    waveBody(ctx, s);
    const wg = ctx.createLinearGradient(120 * s, 200 * s, 520 * s, 1100 * s);
    wg.addColorStop(0, blue.light);
    wg.addColorStop(0.35, blue.mid);
    wg.addColorStop(1, blue.deep);
    ctx.fillStyle = wg;
    ctx.fill();

    // striations inside the body
    ctx.save();
    waveBody(ctx, s);
    ctx.clip();
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      const dy = 46 + i * 74;
      ctx.moveTo((-20 + i * 6) * s, (1180 - dy) * s);
      ctx.bezierCurveTo((40 + i * 6) * s, (940 - dy) * s, (90 + i * 10) * s, (700 - dy) * s, (150 + i * 12) * s, (560 - dy) * s);
      ctx.bezierCurveTo((210 + i * 14) * s, (420 - dy) * s, (300 + i * 12) * s, (330 - dy) * s, (400 + i * 8) * s, (300 - dy) * s);
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(4,16,32,.28)';
      ctx.lineWidth = (10 + (i % 3) * 7) * s;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    // curl shading
    ctx.beginPath();
    ctx.moveTo(356 * s, 436 * s);
    ctx.bezierCurveTo(330 * s, 500 * s, 360 * s, 560 * s, 384 * s, 600 * s);
    ctx.bezierCurveTo(400 * s, 640 * s, 420 * s, 700 * s, 436 * s, 760 * s);
    ctx.strokeStyle = 'rgba(4,16,32,.3)'; ctx.lineWidth = 46 * s; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
    ctx.restore();

    // the black keyline stays aligned — that is what misregistration exposes
    ctx.save();
    waveBody(ctx, s);
    ctx.strokeStyle = 'rgba(18,24,32,.55)';
    ctx.lineWidth = 2.2 * s;
    ctx.stroke();
    ctx.restore();

    // foam along the crest
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(CREST[0][0] * s, CREST[0][1] * s);
    for (let i = 1; i < CREST.length; i++) ctx.lineTo(CREST[i][0] * s, CREST[i][1] * s);
    ctx.strokeStyle = '#f7f0dd';
    ctx.lineWidth = 17 * s; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = 'rgba(247,240,221,.55)';
    ctx.lineWidth = 27 * s; ctx.stroke();

    // scalloped bubbles
    for (let i = 0; i < 46; i++) {
      const p = CREST[Math.floor(rnd() * (CREST.length - 1))];
      const r = (2 + rnd() * 5.5) * s;
      ctx.beginPath();
      ctx.arc((p[0] + (rnd() - 0.5) * 26) * s, (p[1] + (rnd() - 0.5) * 16) * s, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(247,240,221,' + (0.4 + rnd() * 0.5) + ')';
      ctx.fill();
    }
    ctx.restore();

    // claws or blunt tips
    const lip = [[498, 300], [508, 330], [500, 352], [478, 364], [452, 368], [424, 360], [398, 344]];
    if (claw) {
      for (let i = 0; i < lip.length; i++) {
        const p = lip[i];
        const ang = 0.55 + i * 0.13 + (rnd() - 0.5) * 0.1;
        const len = (92 + rnd() * 46) * (i > 3 ? 0.82 : 1);
        clawFinger(ctx, p[0] * s, p[1] * s, len * s, ang, (17 + rnd() * 7) * s, '#f7f0dd');
      }
      // deeper fangs under the lip
      for (let i = 0; i < 3; i++) {
        clawFinger(ctx, (470 + i * 14) * s, (392 + i * 6) * s, (56 + i * 10) * s, 1.15, 11 * s, 'rgba(247,240,221,.9)');
      }
    } else {
      for (let i = 0; i < lip.length; i++) {
        const p = lip[i];
        ctx.beginPath();
        ctx.ellipse(p[0] * s, (p[1] + 6) * s, (20 - i) * s, (15 - i * 0.8) * s, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f7f0dd'; ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(392 * s, 352 * s);
      ctx.bezierCurveTo(420 * s, 400 * s, 452 * s, 404 * s, 486 * s, 380 * s);
      ctx.strokeStyle = 'rgba(247,240,221,.75)'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.stroke();
    }

    // spray
    for (let i = 0; i < 70; i++) {
      const a = rnd() * Math.PI * 2;
      const r = (20 + rnd() * 120) * s;
      const x = (430 + Math.cos(a) * r) * s;
      const y = (300 + Math.sin(a) * r * 0.7) * s;
      if (x < 60 * s || y < 40 * s) continue;
      ctx.beginPath();
      ctx.arc(x, y, (0.9 + rnd() * 2.4) * s, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(247,240,221,' + (0.3 + rnd() * 0.6) + ')';
      ctx.fill();
    }
    ctx.restore();

    // ink mottling / dry patches from the pressing
    ctx.save();
    const dryCount = Math.round((1 - press) * 90);
    for (let i = 0; i < dryCount; i++) {
      const x = rnd() * W, y = rnd() * H;
      const r = (18 + rnd() * 60) * s;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(240,229,206,' + (0.16 + rnd() * 0.18) + ')');
      g.addColorStop(1, 'rgba(240,229,206,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = 0; i < 14; i++) {
      const x = rnd() * W, y = rnd() * H;
      ctx.strokeStyle = 'rgba(8,20,36,.07)';
      ctx.lineWidth = (1 + rnd() * 2) * s;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + rnd() * 90 * s, y + (rnd() - 0.5) * 14 * s); ctx.stroke();
    }
    ctx.restore();

    // seal
    ctx.save();
    const sx = 742 * s, sy = 1074 * s, sz = 76 * s;
    ctx.fillStyle = '#ac4230';
    ctx.fillRect(sx, sy, sz, sz);
    ctx.fillStyle = 'rgba(246,232,212,.92)';
    ctx.font = (34 * s) + 'px ' + SERIF;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('旅', sx + sz / 2, sy + sz * 0.29);
    ctx.fillText('人', sx + sz / 2, sy + sz * 0.72);
    ctx.restore();

    // caption
    ctx.save();
    ctx.fillStyle = 'rgba(40,36,28,.6)';
    ctx.font = (13 * s) + 'px ' + LAT;
    ctx.textAlign = 'left';
    ctx.fillText((o.caption || 'YOUR PRINT · 1831').toUpperCase(), 52 * s, 1104 * s);
    ctx.font = (12 * s) + 'px ' + SANS;
    ctx.fillStyle = 'rgba(40,36,28,.42)';
    ctx.fillText(o.caption2 || '', 52 * s, 1130 * s);
    ctx.restore();

    return canvas;
  }

  /* ---------------------------------------------------------------- sheet */

  function drawSheet(canvas, o) {
    const W = canvas.width, H = canvas.height;
    const s = W / 900;
    const ctx = canvas.getContext('2d');
    const rnd = mulberry32(o.seed || 11);
    const nights = o.nights || [];
    const rec = o.records || {};

    ctx.clearRect(0, 0, W, H);
    paper(ctx, W, H, rnd, '#f3ead6');

    ctx.save();
    ctx.strokeStyle = 'rgba(25,23,19,.16)';
    ctx.lineWidth = 1 * s;
    ctx.strokeRect(30 * s, 30 * s, W - 60 * s, H - 60 * s);
    ctx.restore();

    // header
    ctx.save();
    ctx.fillStyle = '#241f17';
    ctx.font = (46 * s) + 'px ' + SERIF;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(o.title || '木星旁，六夜', 66 * s, 132 * s);
    ctx.fillStyle = 'rgba(60,54,44,.55)';
    ctx.font = (13 * s) + 'px ' + LAT;
    ctx.fillText('GALILEO · PADUA · JANUARY 1610', 68 * s, 162 * s);
    ctx.strokeStyle = 'rgba(25,23,19,.25)';
    ctx.beginPath(); ctx.moveTo(66 * s, 184 * s); ctx.lineTo(834 * s, 184 * s); ctx.stroke();
    ctx.restore();

    const top = 236, step = 122;
    const jx = 300 * s;   // strip origin x
    const cx = 516 * s;   // Jupiter x
    const unit = 46 * s;

    for (let i = 0; i < nights.length; i++) {
      const n = nights[i];
      const y = (top + i * step) * s;
      const r = rec[n.id] || { taps: [], cloud: false };

      ctx.save();
      ctx.fillStyle = 'rgba(40,36,28,.72)';
      ctx.font = (20 * s) + 'px ' + SERIF;
      ctx.textAlign = 'left';
      ctx.fillText(o.lang === 'en' ? n.en : n.label, 66 * s, y + 6 * s);

      // baseline, hand-drawn wobble
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(40,36,28,.24)';
      ctx.lineWidth = 1 * s;
      for (let x = jx; x <= 834 * s; x += 6 * s) {
        const yy = y + Math.sin(x * 0.02) * 0.6 * s;
        if (x === jx) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();

      // Jupiter
      ctx.beginPath();
      ctx.arc(cx, y, 12 * s, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40,36,28,.82)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, y, 19 * s, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(201,162,75,.5)';
      ctx.lineWidth = 1 * s;
      ctx.stroke();

      if (n.cloudy) {
        if (r.cloud) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(40,36,28,.5)';
          ctx.lineWidth = 1.4 * s;
          for (let k = 0; k <= 20; k++) {
            const x = (jx + k * 26) * s;
            const yy = y + Math.sin(k * 1.1) * 6 * s;
            if (k === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
          }
          ctx.stroke();
          ctx.fillStyle = 'rgba(40,36,28,.7)';
          ctx.font = (22 * s) + 'px ' + SERIF;
          ctx.textAlign = 'center';
          ctx.fillText(o.lang === 'en' ? 'cloud' : '云', cx, y + 58 * s);
        }
        ctx.restore();
        continue;
      }

      for (const m of r.taps || []) {
        const moon = n.moons.find(mm => mm.id === m);
        if (!moon) continue;
        const x = cx + moon.x * unit;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y - 30 * s);
        ctx.strokeStyle = 'rgba(40,36,28,.34)';
        ctx.lineWidth = 0.9 * s;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - 32 * s, 5.4 * s, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(30,27,22,.92)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y - 32 * s, 9 * s, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(30,27,22,.16)';
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(60,54,44,.45)';
      ctx.font = (13 * s) + 'px ' + LAT;
      ctx.textAlign = 'right';
      ctx.fillText((r.taps || []).length + '/' + n.moons.length, 836 * s, y + 6 * s);
      ctx.restore();
    }

    // conclusion
    const cy = (top + nights.length * step + 26) * s;
    ctx.save();
    ctx.strokeStyle = 'rgba(25,23,19,.22)';
    ctx.beginPath(); ctx.moveTo(66 * s, cy); ctx.lineTo(834 * s, cy); ctx.stroke();
    ctx.fillStyle = 'rgba(60,54,44,.55)';
    ctx.font = (13 * s) + 'px ' + LAT;
    ctx.textAlign = 'left';
    ctx.fillText('WHAT I THINK THIS IS', 66 * s, cy + 34 * s);
    ctx.fillStyle = '#241f17';
    ctx.font = (34 * s) + 'px ' + SERIF;
    ctx.fillText(o.conclusion || '它们在绕木星转。', 66 * s, cy + 80 * s);
    ctx.fillStyle = 'rgba(60,54,44,.5)';
    ctx.font = (15 * s) + 'px ' + SANS;
    ctx.fillText(o.subline || '', 66 * s, cy + 112 * s);
    ctx.restore();

    // seal
    ctx.save();
    const sz = 74 * s, sx = 744 * s, sy = cy + 34 * s;
    ctx.fillStyle = '#ac4230';
    ctx.fillRect(sx, sy, sz, sz);
    ctx.fillStyle = 'rgba(246,232,212,.94)';
    ctx.font = (33 * s) + 'px ' + SERIF;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('旅', sx + sz / 2, sy + sz * 0.29);
    ctx.fillText('人', sx + sz / 2, sy + sz * 0.72);
    ctx.restore();

    return canvas;
  }

  /* ---------------------------------------------------------------- glyphs */

  function drawGlyph(canvas, o) {
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    const blue = BLUES[o.blue] || BLUES.bero;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#efe4cc';
    ctx.fillRect(0, 0, W, H);
    const k = Math.min(W / 300, H / 180);
    ctx.save();
    ctx.translate(W * 0.06, H * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, 150 * k);
    ctx.bezierCurveTo(20 * k, 120 * k, 30 * k, 70 * k, 62 * k, 40 * k);
    ctx.bezierCurveTo(90 * k, 16 * k, 130 * k, 12 * k, 154 * k, 26 * k);
    ctx.bezierCurveTo(176 * k, 40 * k, 172 * k, 58 * k, 156 * k, 62 * k);
    ctx.bezierCurveTo(140 * k, 66 * k, 128 * k, 56 * k, 120 * k, 66 * k);
    ctx.bezierCurveTo(108 * k, 86 * k, 128 * k, 120 * k, 146 * k, 150 * k);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, 0, 150 * k, 150 * k);
    g.addColorStop(0, blue.light); g.addColorStop(0.5, blue.mid); g.addColorStop(1, blue.deep);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#f7f0dd'; ctx.lineWidth = 7 * k; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(62 * k, 40 * k);
    ctx.bezierCurveTo(90 * k, 16 * k, 130 * k, 12 * k, 154 * k, 26 * k);
    ctx.bezierCurveTo(176 * k, 40 * k, 172 * k, 58 * k, 156 * k, 62 * k);
    ctx.stroke();
    if (o.claw !== 'plain') {
      for (let i = 0; i < 5; i++) {
        const x = (150 - i * 7) * k, y = (56 + i * 5) * k;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 16 * k, y + 18 * k, x + 22 * k, y + 34 * k);
        ctx.strokeStyle = '#f7f0dd'; ctx.lineWidth = 3.4 * k; ctx.lineCap = 'round'; ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(150 * k, 66 * k, 9 * k, 7 * k, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#f7f0dd'; ctx.fill();
    }
    ctx.restore();
  }

  function drawShare(canvas, o) {
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0b0f18';
    ctx.fillRect(0, 0, W, H);
    const pad = W * 0.06;
    if (o.img) {
      const iw = o.img.width, ih = o.img.height;
      const maxW = W - pad * 2, maxH = H - pad * 2 - 150;
      const k = Math.min(maxW / iw, maxH / ih);
      const dw = iw * k, dh = ih * k;
      ctx.drawImage(o.img, (W - dw) / 2, pad, dw, dh);
      ctx.strokeStyle = 'rgba(201,162,75,.35)';
      ctx.strokeRect((W - dw) / 2 - 1, pad - 1, dw + 2, dh + 2);
    }
    ctx.fillStyle = 'rgba(238,226,201,.92)';
    ctx.font = (W * 0.036) + 'px ' + SERIF;
    ctx.textAlign = 'left';
    ctx.fillText(o.title || '', pad, H - 96);
    ctx.fillStyle = 'rgba(238,226,201,.45)';
    ctx.font = (W * 0.022) + 'px ' + SANS;
    ctx.fillText(o.line || '', pad, H - 62);
    ctx.fillStyle = 'rgba(201,162,75,.9)';
    ctx.font = (W * 0.02) + 'px ' + LAT;
    ctx.textAlign = 'right';
    ctx.fillText('历史旅人 · HISTORY TRAVELER', W - pad, H - 62);
    return canvas;
  }

  global.HTArt = { drawPrint, drawSheet, drawGlyph, drawShare, BLUES, mulberry32 };
})(window);
