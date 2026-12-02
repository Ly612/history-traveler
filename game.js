// 历史旅人 · History Traveler — home shelf, notebook and boot.
// Episodes live in galileo.js / hokusai.js / zhangheng.js / cailun.js / nightingale.js;
// the hero lives in heroart.js. This file only lists, orders and opens them.

import { EPISODE_IDS, dailyCode } from './logic.js';
import { S, save, t, A, $, mount, bar, showImage, APP, nav, IMG } from './core.js';
import { startGalileo } from './galileo.js';
import { startHokusai } from './hokusai.js';
import { startZhangHeng, zhangText, drawZhangThumb } from './zhangheng.js';
import { startCaiLun, caiText, drawCaiThumb } from './cailun.js';
import { startNightingale, nightText, drawNightThumb } from './nightingale.js';
import { playHero } from './heroart.js';

const pad2 = (n) => (n < 10 ? '0' + n : '' + n);
const yr = (y) => (y >= 1000 ? '' + y : y + ' CE');

/* --------------------------------------------------------------- thumbs */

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
// episode means adding an entry here, not editing markup. `isNew` marks the latest
// release — it is pinned first regardless of year, and drops back into the year order
// once a newer episode sets isNew instead.
const EPISODES = [
  {
    id: 'nightingale', year: 1854, dateLabel: 'NIGHTINGALE · SCUTARI 1854',
    title: () => nightText('title'), subtitle: () => nightText('sub'),
    start: () => startNightingale(),
    drawThumb: (c) => drawNightThumb(c),
    isNew: true,
  },
  {
    id: 'hokusai', year: 1831, dateLabel: 'HOKUSAI · EDO 1831',
    title: () => t('ep2'), subtitle: () => t('ep2s'),
    start: () => startHokusai(),
    drawThumb: (c) => HTArt.drawGlyph(c, { blue: 'bero', claw: 'claw' }),
    isNew: false,
  },
  {
    id: 'galileo', year: 1610, dateLabel: 'GALILEO · PADUA 1610',
    title: () => t('ep1'), subtitle: () => t('ep1s'),
    start: () => startGalileo(),
    drawThumb: (c) => drawGalileoThumb(c),
    isNew: false,
  },
  {
    id: 'zhangheng', year: 132, dateLabel: 'ZHANG HENG · LUOYANG c. 132 CE',
    title: () => zhangText('title'), subtitle: () => zhangText('sub'),
    start: () => startZhangHeng(),
    drawThumb: (c) => drawZhangThumb(c),
    isNew: false,
  },
  {
    id: 'cailun', year: 105, dateLabel: 'CAI LUN · LUOYANG c. 105 CE',
    title: () => caiText('title'), subtitle: () => caiText('sub'),
    start: () => startCaiLun(),
    drawThumb: (c) => drawCaiThumb(c),
    isNew: false,
  },
];

// Everything sorted newest year first; the latest release (isNew) is then pinned ahead.
const ALL = EPISODES.slice().sort((a, b) => b.year - a.year);
const byId = (id) => ALL.find((e) => e.id === id);

// The pinned card: the latest release if one is flagged, else the date-driven daily.
function featuredEpisode() {
  const latest = ALL.find((e) => e.isNew);
  if (latest) return latest;
  const d = new Date();
  const key = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  return byId(dailyCode(key).episode) || ALL[0];
}
// The grid shows the rest, in year order. Total shown = pinned + grid = ALL.length.
function restEpisodes(feat) { return ALL.filter((e) => e !== feat); }

function pickHTML(ep) {
  const done = !!S.seen[ep.id];
  const tag = ep.isNew ? (S.lang === 'zh' ? '新篇' : 'NEW') : (S.lang === 'zh' ? '今日推荐' : "Today's pick");
  return '<button class="pick' + (done ? ' done' : '') + '" data-ep="' + ep.id + '">' +
    '<div class="pk-thumb"><canvas id="pickc" width="160" height="160"></canvas></div>' +
    '<div class="pk-main">' +
      '<div class="pk-k"><span>' + tag + '</span><span class="yr">' + yr(ep.year) + '</span></div>' +
      '<div class="pk-t">' + ep.title() + '</div>' +
      '<div class="pk-s">' + ep.subtitle() + '</div>' +
    '</div>' +
    '<div class="pk-go">→</div></button>';
}

function tileHTML(ep) {
  const done = !!S.seen[ep.id];
  return '<button class="tile" data-ep="' + ep.id + '">' +
    '<div class="tl-thumb">' +
      '<canvas width="200" height="200" data-thumb="' + ep.id + '"></canvas>' +
      (ep.isNew ? '<span class="tl-new">NEW</span>' : '') +
      (done ? '<span class="tl-done">✓</span>' : '') +
      '<div class="tl-cap"><b>' + ep.title() + '</b><i>' + yr(ep.year) + '</i></div>' +
    '</div></button>';
}

/* ---------------------------------------------------------------- home */

function goHome() {
  APP.screen = 'home';
  const feat = featuredEpisode();
  const rest = restEpisodes(feat);
  mount((root) => {
    root.className = 'screen home';
    root.innerHTML =
      '<div class="hero">' +
        '<img id="heroimg" class="hero-bg" alt="">' +
        '<canvas id="heroart" class="hero-art"></canvas>' +
        '<div class="hero-actions">' +
          '<div class="kicker">HISTORY TRAVELER</div>' +
          '<button class="hbtn" id="albumBtn">' + t('album') + '<b>' + S.album.length + '</b></button>' +
          '<button class="hbtn" id="langBtn">' + (S.lang === 'zh' ? '中 / EN' : 'EN / 中') + '</button>' +
        '</div>' +
        '<div class="hero-in" style="justify-content:flex-end">' +
          '<div class="hero-title"><div class="vtitle">历史旅人</div></div>' +
        '</div>' +
        '<div class="hero-foot">' +
          '<div class="zh">' + t('tagline') + '</div>' +
          '<div class="en">' + t('taglineEn') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="shelf">' +
        pickHTML(feat) +
        '<div class="epgrid">' + rest.map(tileHTML).join('') + '</div>' +
        '<div class="shelfhint" id="hint"><span>' +
          (S.lang === 'zh' ? '下滑看更多 · 共 ' + ALL.length + ' 集' : 'scroll · ' + ALL.length + ' episodes') +
          '</span><i>⌄</i></div>' +
      '</div>';

    const img = $('#heroimg', root);
    img.onload = () => { img.classList.add('on'); };
    img.onerror = () => { img.remove(); };
    img.src = IMG.print;

    try { playHero($('#heroart', root)); } catch (e) { /* the hero is decoration */ }

    rest.forEach((ep) => {
      const c = root.querySelector('canvas[data-thumb="' + ep.id + '"]');
      if (c) { try { ep.drawThumb(c); } catch (e) { /* thumb only */ } }
    });
    const pc = $('#pickc', root);
    if (pc) { try { feat.drawThumb(pc); } catch (e) { /* thumb only */ } }

    const hint = $('#hint', root);
    const upd = () => {
      if (!hint || !root.isConnected) return;
      const more = root.scrollHeight - root.clientHeight - root.scrollTop > 10;
      hint.classList.toggle('off', !more);
    };
    root.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    requestAnimationFrame(upd);

    root.addEventListener('click', (ev) => {
      A.boot();
      const card = ev.target.closest('[data-ep]');
      if (card) {
        const ep = byId(card.dataset.ep);
        if (ep) { A.click(); ep.start(); }
        return;
      }
      if (ev.target.closest('#albumBtn')) { A.click(); goAlbum(); return; }
      if (ev.target.closest('#langBtn')) { S.lang = S.lang === 'zh' ? 'en' : 'zh'; save(); goHome(); }
    });
  });
  APP.driver = {
    begin: (a) => {
      const ep = byId(a.episode) || featuredEpisode();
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
      episodes: ALL.map((e) => e.id), featured: featuredEpisode().id,
      seen: Object.keys(S.seen).filter((k) => S.seen[k]),
    };
  },
  getStats() {
    return { screen: APP.screen, album: S.album.length, sound: S.sound, episodes: ALL.length };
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
    out.push({ name: 'five episodes listed', pass: ALL.length >= 5 });
    out.push({ name: 'episode ids match the rotation list', pass: ALL.length === EPISODE_IDS.length && ALL.every((e) => EPISODE_IDS.includes(e.id)) });
    out.push({ name: 'every episode has a start', pass: ALL.every((e) => typeof e.start === 'function') });
    out.push({ name: 'every episode has a title', pass: ALL.every((e) => typeof e.title() === 'string' && e.title().length > 1) });

    const f = featuredEpisode();
    out.push({ name: 'featured pick is Nightingale (the newest)', pass: f.id === 'nightingale' });
    const rest = restEpisodes(f);
    out.push({ name: 'grid is the rest in year order', pass: rest.every((e, i) => i === 0 || rest[i - 1].year > e.year) && !rest.includes(f) });
    out.push({ name: 'pinned + grid show all five', pass: 1 + rest.length === ALL.length });

    const days = ['2026-05-01', '2026-05-02', '2026-05-03', '2026-05-04', '2026-05-05'].map((s) => dailyCode(s).episode);
    out.push({ name: 'daily rotates across every episode', pass: new Set(days).size === EPISODE_IDS.length });

    try {
      const c = document.createElement('canvas'); c.width = 200; c.height = 200;
      drawNightThumb(c);
      const d = c.getContext('2d').getImageData(0, 0, 200, 200).data;
      let nz = 0; for (let i = 3; i < d.length; i += 400) if (d[i] > 0) nz++;
      out.push({ name: 'nightingale thumb draws', pass: nz > 20 });
    } catch (e) { out.push({ name: 'nightingale thumb draws', pass: false }); }

    try {
      const c = document.createElement('canvas'); c.width = 200; c.height = 200;
      drawCaiThumb(c);
      const d = c.getContext('2d').getImageData(0, 0, 200, 200).data;
      let nz = 0; for (let i = 3; i < d.length; i += 400) if (d[i] > 0) nz++;
      out.push({ name: 'cai lun thumb draws', pass: nz > 20 });
    } catch (e) { out.push({ name: 'cai lun thumb draws', pass: false }); }

    try {
      const c = document.createElement('canvas'); c.width = 300; c.height = 400;
      HTArt.drawPrint(c, { blue: 'bero', claw: 'claw', reg: 8, press: 0.9, seed: 1 });
      const d = c.getContext('2d').getImageData(0, 0, 300, 400).data;
      let nz = 0; for (let i = 3; i < d.length; i += 400) if (d[i] > 0) nz++;
      out.push({ name: 'print renderer draws', pass: nz > 50 });
    } catch (e) { out.push({ name: 'print renderer draws', pass: false }); }
    return out;
  },
};
