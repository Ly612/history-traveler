// 历史旅人 · History Traveler — home shelf, notebook and boot.
// Episodes live in galileo.js / hokusai.js / zhangheng.js; this file only lists and opens them.

import { EPISODE_IDS, dailyCode } from './logic.js';
import { S, save, t, A, $, mount, bar, showImage, APP, nav, IMG } from './core.js';
import { startGalileo } from './galileo.js';
import { startHokusai } from './hokusai.js';
import { startZhangHeng, zhangText, drawZhangThumb } from './zhangheng.js';

const pad2 = (n) => (n < 10 ? '0' + n : '' + n);

/* --------------------------------------------------------------- shelf */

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

// One entry per episode. The home screen renders from this list only; adding an
// episode means adding an entry here, not editing markup.
const EPISODES = [
  {
    id: 'hokusai', year: 1831, dateLabel: 'HOKUSAI · EDO 1831',
    titleKey: 'ep2', subtitleKey: 'ep2s',
    title: () => t('ep2'), subtitle: () => t('ep2s'),
    start: () => startHokusai(),
    drawThumb: (c) => HTArt.drawGlyph(c, { blue: 'bero', claw: 'claw' }),
    isNew: false,
  },
  {
    id: 'galileo', year: 1610, dateLabel: 'GALILEO · PADUA 1610',
    titleKey: 'ep1', subtitleKey: 'ep1s',
    title: () => t('ep1'), subtitle: () => t('ep1s'),
    start: () => startGalileo(),
    drawThumb: (c) => drawGalileoThumb(c),
    isNew: false,
  },
  {
    id: 'zhangheng', year: 132, dateLabel: 'ZHANG HENG · LUOYANG c. 132 CE',
    titleKey: 'zh_title', subtitleKey: 'zh_sub',
    title: () => zhangText('title'), subtitle: () => zhangText('sub'),
    start: () => startZhangHeng(),
    drawThumb: (c) => drawZhangThumb(c),
    isNew: true,
  },
];

// newest first: Hokusai 1831, Galileo 1610, Zhang Heng 132
const SHELF = EPISODES.slice().sort((a, b) => b.year - a.year);
const byId = (id) => SHELF.find((e) => e.id === id);

function dailyInfo() {
  const d = new Date();
  const key = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  const c = dailyCode(key);
  return { date: key, n: c.n, episode: byId(c.episode) || SHELF[0] };
}

function cardHTML(ep) {
  const done = !!S.seen[ep.id];
  return '<button class="card' + (done ? ' done' : '') + '" data-ep="' + ep.id + '">' +
    '<div class="thumb"><canvas width="120" height="120" data-thumb="' + ep.id + '"></canvas></div>' +
    '<div class="txt">' +
      '<div class="t1">' + ep.title() + '</div>' +
      '<div class="t2">' + ep.subtitle() + '</div>' +
      '<div class="t3">' + ep.dateLabel + (ep.isNew ? '<span class="new">NEW</span>' : '') + '</div>' +
    '</div>' +
    '<div class="arrow">→</div></button>';
}

/* ---------------------------------------------------------------- home */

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
      '<div class="shelf">' +
        '<div class="cards">' +
          '<div class="daily" id="daily" role="button" tabindex="0">' +
            '<span class="no">' + t('dailyN', d.n) + '</span>' +
            '<span class="lbl">' + t('daily') + ' · ' + d.episode.title() + '</span>' +
            '<span class="go">' + t('dailyGo') + ' →</span>' +
          '</div>' +
          SHELF.map(cardHTML).join('') +
        '</div>' +
        '<div class="shelfhint">' + SHELF.length + ' · ' + (S.lang === 'zh' ? '往下的还在' : 'more below') + '</div>' +
        '<div class="home-foot">' +
          '<button class="linkbtn" id="albumBtn">' + t('album') + ' <b>' + S.album.length + '</b></button>' +
          '<button class="lang" id="langBtn">' + (S.lang === 'zh' ? '中文 / EN' : 'EN / 中文') + '</button>' +
        '</div>' +
      '</div>';

    const img = $('#heroimg', root);
    img.style.opacity = '0';
    img.style.transition = 'opacity 1.2s ease';
    img.onload = () => { img.style.opacity = '0.92'; };
    img.onerror = () => { img.remove(); };
    img.src = IMG.print;

    SHELF.forEach((ep) => {
      const c = root.querySelector('canvas[data-thumb="' + ep.id + '"]');
      if (c) { try { ep.drawThumb(c); } catch (e) { /* thumb only */ } }
    });

    root.addEventListener('click', (ev) => {
      A.boot();
      const card = ev.target.closest('[data-ep]');
      if (card) {
        const ep = byId(card.dataset.ep);
        if (ep) { A.click(); ep.start(); }
        return;
      }
      if (ev.target.closest('#daily')) { A.click(); d.episode.start(); return; }
      if (ev.target.closest('#albumBtn')) { A.click(); goAlbum(); return; }
      if (ev.target.closest('#langBtn')) { S.lang = S.lang === 'zh' ? 'en' : 'zh'; save(); goHome(); }
    });
  });
  APP.driver = {
    begin: (a) => {
      const ep = byId(a.episode) || byId('galileo');
      if (ep) ep.start();
    },
    home: goHome,
    album: goAlbum,
  };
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

/* ---------------------------------------------------------------- boot */

nav.home = goHome;
goHome();

window.__omGame = {
  getState() {
    return {
      screen: APP.screen, phase: 'ready', lang: S.lang, album: S.album.length,
      episodes: SHELF.map((e) => e.id), seen: Object.keys(S.seen).filter((k) => S.seen[k]),
    };
  },
  getStats() {
    return { screen: APP.screen, album: S.album.length, sound: S.sound, episodes: SHELF.length };
  },
  sendAction(a) {
    try {
      if (!a || !a.type) return false;
      const fn = APP.driver[a.type];
      if (fn) { fn(a); return true; }
      return false;
    } catch (e) { return false; }
  },
  runSelfTests() {
    const out = [];
    out.push({ name: 'three episodes on the shelf', pass: SHELF.length >= 3 });
    out.push({ name: 'shelf sorted newest first', pass: SHELF.every((e, i) => i === 0 || SHELF[i - 1].year > e.year) });
    out.push({ name: 'every episode has a start', pass: SHELF.every((e) => typeof e.start === 'function') });
    out.push({ name: 'episode ids match the rotation list', pass: SHELF.every((e) => EPISODE_IDS.includes(e.id)) });

    const days = ['2026-05-01', '2026-05-02', '2026-05-03'].map((s) => dailyCode(s).episode);
    out.push({ name: 'daily rotates across every episode', pass: new Set(days).size === EPISODE_IDS.length });
    const same = dailyCode('2026-05-01').episode === dailyCode('2026-05-01').episode;
    out.push({ name: 'daily is stable within a day', pass: same });

    try {
      const c = document.createElement('canvas'); c.width = 120; c.height = 120;
      drawZhangThumb(c);
      const d = c.getContext('2d').getImageData(0, 0, 120, 120).data;
      let nz = 0;
      for (let i = 3; i < d.length; i += 400) if (d[i] > 0) nz++;
      out.push({ name: 'zhang heng thumb draws', pass: nz > 20 });
    } catch (e) { out.push({ name: 'zhang heng thumb draws', pass: false }); }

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
