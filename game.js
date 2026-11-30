// 历史旅人 · History Traveler — home, notebook and boot. Episodes live in galileo.js / hokusai.js.

import { GALILEO_NIGHTS, dailyCode } from './logic.js';
import { S, save, t, A, $, mount, bar, showImage, APP, nav, IMG } from './core.js';
import { startGalileo } from './galileo.js';
import { startHokusai } from './hokusai.js';

const pad2 = (n) => (n < 10 ? '0' + n : '' + n);

function dailyInfo() {
  const d = new Date();
  const key = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const c = dailyCode(key);
  return { date: key, n: c.n, episode: c.episode };
}

function drawGalileoThumb(c) {
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.fillStyle = '#080d18'; x.fillRect(0, 0, W, H);
  const rnd = HTArt.mulberry32(9);
  for (let i = 0; i < 40; i++) {
    x.fillStyle = 'rgba(223,230,242,' + (0.2 + rnd() * 0.6) + ')';
    x.fillRect(rnd() * W, rnd() * H, 1.4, 1.4);
  }
  const g = x.createRadialGradient(W * 0.5, H * 0.5, 2, W * 0.5, H * 0.5, 26);
  g.addColorStop(0, '#fff6e2'); g.addColorStop(0.5, '#e9cd93'); g.addColorStop(1, 'rgba(180,140,70,0)');
  x.fillStyle = g; x.beginPath(); x.arc(W * 0.5, H * 0.5, 26, 0, 7); x.fill();
  x.strokeStyle = 'rgba(201,162,75,.5)'; x.lineWidth = 1.2;
  x.beginPath(); x.arc(W * 0.5, H * 0.5, 30, 0, 7); x.stroke();
  [[-0.34, 0.02], [-0.22, -0.08], [0.28, 0.07]].forEach((p) => {
    x.fillStyle = '#f7efd9';
    x.beginPath(); x.arc(W * 0.5 + p[0] * W, H * 0.5 + p[1] * H, 2.6, 0, 7); x.fill();
  });
}

function startEpisode(ep) {
  if (ep === 'hokusai') return startHokusai();
  return startGalileo();
}

function goHome() {
  APP.screen = 'home';
  const d = dailyInfo();
  mount((root) => {
    root.className = 'screen home';
    root.innerHTML =
      '<div class="hero">' +
        '<img id="heroimg" alt="">' +
        '<div class="hero-in" style="justify-content:flex-end">' +
          '<div class="hero-title">' +
            '<div class="kicker">HISTORY TRAVELER</div>' +
            '<div class="vtitle">历史旅人</div>' +
          '</div>' +
        '</div>' +
        '<div class="hero-foot">' +
          '<div class="zh">' + t('tagline') + '</div>' +
          '<div class="en">' + t('taglineEn') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cards">' +
        '<div class="daily" id="daily" role="button" tabindex="0">' +
          '<span class="no">' + t('dailyN', d.n) + '</span>' +
          '<span class="lbl">' + t('daily') + ' · ' + (d.episode === 'galileo' ? t('ep1') : t('ep2')) + '</span>' +
          '<span class="go">' + t('dailyGo') + ' →</span>' +
        '</div>' +
        '<button class="card" id="start" data-ep="galileo">' +
          '<div class="thumb"><canvas width="120" height="120"></canvas></div>' +
          '<div class="txt"><div class="t1">' + t('ep1') + '</div>' +
          '<div class="t2">' + t('ep1s') + '</div>' +
          '<div class="t3">GALILEO · PADUA 1610</div></div>' +
          '<div class="arrow">→</div>' +
        '</button>' +
        '<button class="card" id="ep2" data-ep="hokusai">' +
          '<div class="thumb"><canvas width="120" height="120"></canvas></div>' +
          '<div class="txt"><div class="t1">' + t('ep2') + '</div>' +
          '<div class="t2">' + t('ep2s') + '</div>' +
          '<div class="t3">HOKUSAI · EDO 1831</div></div>' +
          '<div class="arrow">→</div>' +
        '</button>' +
      '</div>' +
      '<div class="home-foot">' +
        '<button class="linkbtn" id="albumBtn">' + t('album') + ' <b>' + S.album.length + '</b></button>' +
        '<button class="lang" id="langBtn">' + (S.lang === 'zh' ? '中文 / EN' : 'EN / 中文') + '</button>' +
      '</div>';

    const img = $('#heroimg', root);
    img.style.opacity = '0';
    img.style.transition = 'opacity 1.2s ease';
    img.onload = () => { img.style.opacity = '0.92'; };
    img.onerror = () => { img.remove(); };
    img.src = IMG.print;

    const cans = root.querySelectorAll('canvas');
    if (cans[0]) drawGalileoThumb(cans[0]);
    if (cans[1]) HTArt.drawGlyph(cans[1], { blue: 'bero', claw: 'claw' });
    root.querySelectorAll('.card').forEach((c) => c.classList.toggle('done', !!S.seen[c.dataset.ep]));

    root.addEventListener('click', (ev) => {
      A.boot();
      const card = ev.target.closest('[data-ep]');
      if (card) { A.click(); startEpisode(card.dataset.ep); return; }
      if (ev.target.closest('#daily')) { A.click(); startEpisode(d.episode); return; }
      if (ev.target.closest('#albumBtn')) { A.click(); goAlbum(); return; }
      if (ev.target.closest('#langBtn')) { S.lang = S.lang === 'zh' ? 'en' : 'zh'; save(); goHome(); }
    });
  });
  APP.driver = { begin: (a) => startEpisode(a.episode || 'galileo'), home: goHome, album: goAlbum };
}

function goAlbum() {
  APP.screen = 'album';
  mount((root) => {
    root.className = 'screen paper';
    root.innerHTML =
      '<div class="sheethead" style="padding-top:4px"><h2>' + t('albumTitle') + '</h2><span>' + t('albumSub', S.album.length) + '</span></div>' +
      (S.album.length
        ? '<div class="scroll grow"><div class="albumgrid">' + S.album.map((a) =>
            '<div class="acell" data-id="' + a.id + '"><img src="' + a.img + '" alt=""><span>' + a.title + '</span></div>').join('') + '</div></div>'
        : '<div class="empty"><p>' + t('albumEmpty').split('\n').join('<br>') + '</p></div>');
    bar(root, 'NOTEBOOK');
    root.addEventListener('click', (ev) => {
      const c = ev.target.closest('.acell');
      if (!c) return;
      const item = S.album.find((a) => a.id === c.dataset.id);
      if (item) showImage(item.img);
    });
  });
  APP.driver = { home: goHome };
}

nav.home = goHome;
goHome();

window.__omGame = {
  getState() { return { screen: APP.screen, phase: 'ready', lang: S.lang, album: S.album.length }; },
  getStats() { return { screen: APP.screen, album: S.album.length, sound: S.sound }; },
  sendAction(a) {
    try {
      if (!a || !a.type) return false;
      const fn = APP.driver[a.type];
      if (fn) { fn(a); return true; }
      return false;
    } catch (e) { return false; }
  },
  runSelfTests() {
    const N = GALILEO_NIGHTS, out = [];
    out.push({ name: 'six nights, one clouded', pass: N.length === 6 && N.filter((n) => n.cloudy).length === 1 });
    out.push({ name: 'first two nights both show three points', pass: N[0].moons.length === 3 && N[1].moons.length === 3 });
    out.push({ name: 'night five has one point, night six has more', pass: N[4].moons.length === 1 && N[5].moons.length >= 2 });
    const a = dailyCode('2026-05-01'), b = dailyCode('2026-05-01');
    out.push({ name: 'daily code deterministic', pass: a.n === b.n && a.episode === b.episode });
    try {
      const c = document.createElement('canvas'); c.width = 300; c.height = 400;
      HTArt.drawPrint(c, { blue: 'bero', claw: 'claw', reg: 8, press: 0.9, seed: 1 });
      const d = c.getContext('2d').getImageData(0, 0, 300, 400).data;
      let nz = 0;
      for (let i = 3; i < d.length; i += 400) if (d[i] > 0) nz++;
      out.push({ name: 'print renderer draws', pass: nz > 50 });
    } catch (e) { out.push({ name: 'print renderer draws', pass: false }); }
    return out;
  },
};
