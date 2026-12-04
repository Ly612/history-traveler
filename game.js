// 历史旅人 · History Traveler — boot, home, archive, notebook.
//
// Navigation is a tiny hash router, so every chapter has a real, shareable URL:
//   #/                 home
//   #/chapters         archive (timeline by historical year)
//   #/chapters/<slug>  the chapter itself; it also answers to its bare id, for old links
// Back closes whatever is open before it leaves the site, and returning to the archive
// restores the view, the filters and the scroll position you left it at.
// The chapter list itself lives in episodes.js — this file only renders it.

import { EPISODE_IDS } from './logic.js';
import { S, save, t, A, $, mount, showImage, APP, nav, IMG } from './core.js';
import { playHero } from './heroart.js';
import {
  EPISODES, bySlug, byEpisodeId, archiveOrder, featuredEpisode, recentEpisodes,
  filterEpisodes, countActiveFilters, TOTAL,
  ERAS, REGIONS, THEMES, eraName, regionName, themeName,
} from './episodes.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const zh = () => S.lang !== 'en';
const pick = (zText, eText) => (zh() ? zText : eText);
const DPR = () => Math.min(2, window.devicePixelRatio || 1);

/* -------------------------------------------------------------- saved UI */

// Archive state survives going into a chapter and coming back (the spec asks that the
// filters, the view and the scroll position all be kept). It is deliberately not written
// to localStorage: a fresh visit should start at the timeline.
let arc = { view: 'timeline', era: '', region: '', theme: '', q: '', scroll: 0 };

/* ------------------------------------------------------------ progress */

function record(ep) { return (S.record && S.record[ep.id]) || null; }
const isDone = (ep) => !!(S.seen && S.seen[ep.id]);

function progressLabel(ep) {
  if (isDone(ep)) return pick('已完成', 'Completed');
  const r = record(ep);
  if (r && r.label) return pick('进行中 · ' + r.label, 'In progress · ' + r.label);
  return pick('未开始', 'Not started');
}
function progressClass(ep) {
  if (isDone(ep)) return 'done';
  return record(ep) ? 'mid' : 'new';
}
function ctaFor(ep) {
  if (isDone(ep)) return pick('再看一遍', 'Replay');
  if (record(ep)) return pick('继续', 'Continue');
  return pick('开始', 'Begin');
}

/* ------------------------------------------------------------- artwork */

// Every canvas is painted once, after it is in the DOM, at the size authored in the
// markup, so a 200px drawing is never stretched over a 2× screen.
function paintAll(root, selector) {
  root.querySelectorAll(selector).forEach((c) => {
    const ep = byEpisodeId(c.dataset.ep);
    if (!ep) return;
    try { ep.draw(c); } catch (e) { /* the art is decoration; the card still works */ }
  });
}

/* ---------------------------------------------------------------- home */

function goHome() {
  APP.screen = 'home';
  APP.ep = null;
  const feat = featuredEpisode();
  const recent = recentEpisodes(4);
  const cont = EPISODES.filter((e) => record(e) && !isDone(e))
    .sort((a, b) => (record(b).at || 0) - (record(a).at || 0)).slice(0, 2);

  mount((el) => {
    el.className = 'screen home';
    el.innerHTML =
      // The hero is pure artwork — no title or tagline over the drawing. The brand and
      // the line sit in their own block beneath it.
      '<div class="hero">' +
        '<img id="heroimg" class="hero-bg" alt="">' +
        '<canvas id="heroart" class="hero-art"></canvas>' +
        '<div class="hero-actions">' +
          '<button class="hbtn" id="albumBtn">' + esc(t('album')) + '<b>' + S.album.length + '</b></button>' +
          '<button class="hbtn" id="langBtn">' + (zh() ? '中 / EN' : 'EN / 中') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="shelf">' +
        '<div class="brandblock">' +
          '<h1 class="brand">' + (zh() ? '历史旅人' : 'History Traveler') + '</h1>' +
          '<div class="brandk">HISTORY TRAVELER</div>' +
          '<div class="tagstrip"><span class="tz">' + esc(t('tagline')) + '</span><span class="te">' + esc(t('taglineEn')) + '</span></div>' +
        '</div>' +
        featuredHTML(feat) +
        (cont.length ? continueHTML(cont) : '') +
        recentHTML(recent) +
        '<button class="alllink" id="allBtn">' +
          '<span class="al-t">' + pick('按年代浏览全部 ', 'Browse all ') + TOTAL + pick(' 篇', ' by year') + ' <b>→</b></span>' +
          '<canvas class="al-tl" id="tlpre"></canvas>' +
        '</button>' +
        '<div class="shelfend">' + pick('每一篇独立成局 · 按故事发生的年份排列', 'Each chapter stands alone · ordered by the year each story happens') + '</div>' +
      '</div>';

    const img = $('#heroimg', el);
    img.onload = () => img.classList.add('on');
    img.onerror = () => { img.remove(); };
    img.src = IMG.print;

    try { playHero($('#heroart', el)); } catch (e) { /* decoration */ }

    paintAll(el, 'canvas[data-ep]');

    // The year ruler is drawn after layout, at the element's real CSS width × DPR, so
    // the numerals are crisp instead of a small bitmap stretched across the shelf.
    const tl = $('#tlpre', el);
    if (tl) {
      const paint = () => { try { drawTimeline(tl, archiveOrder()); } catch (e) { /* decoration */ } };
      paint();
      requestAnimationFrame(paint);
      window.addEventListener('resize', paint);
    }

    el.addEventListener('click', (ev) => {
      A.boot();
      const again = ev.target.closest('[data-again]');
      const card = ev.target.closest('[data-ep]');
      if (card) { A.click(); openEpisode(byEpisodeId(card.dataset.ep), 'home'); return; }
      if (again) { A.click(); openEpisode(byEpisodeId(again.dataset.again), 'home'); return; }
      if (ev.target.closest('#albumBtn')) { A.click(); goAlbum(); return; }
      if (ev.target.closest('#langBtn')) { S.lang = zh() ? 'en' : 'zh'; S.langSet = true; save(); goHome(); return; }
      if (ev.target.closest('#allBtn')) { A.click(); goChapters(); return; }
    });
  });

  APP.driver = {
    begin: (a) => { const ep = byEpisodeId(a.episode) || feat; openEpisode(ep, 'home'); },
    home: () => goHome(),
    album: goAlbum,
    chapters: (a) => goChapters(a && a.filters ? a.filters : null),
  };
}

function featuredHTML(ep) {
  return '<button class="feat" data-ep="' + ep.id + '">' +
    '<div class="ft-art"><canvas width="240" height="240" data-ep="' + ep.id + '"></canvas>' +
      '<span class="ft-tag">' + pick('新篇', 'NEW') + '</span>' +
      '<span class="ft-yr">' + esc(ep.yearText()) + '</span>' +
    '</div>' +
    '<div class="ft-main">' +
      '<div class="ft-k">' + esc(ep.kicker) + '</div>' +
      '<div class="ft-person">' + esc(ep.personName) + '</div>' +
      '<div class="ft-title">' + esc(ep.title()) + '</div>' +
      '<div class="ft-sub">' + esc(ep.sub()) + '</div>' +
      '<div class="ft-row">' +
        '<span class="ft-meta">' + pick('约 ', '~') + ep.duration + pick(' 分钟', ' min') + ' · ' + esc(regionName(ep.region)) + '</span>' +
        '<span class="ft-cta">' + pick('开始编排', 'Start') + '<i>→</i></span>' +
      '</div>' +
    '</div>' +
  '</button>';
}

function continueHTML(list) {
  return '<div class="sec"><div class="sech"><span>' + pick('继续旅程', 'CONTINUE') + '</span></div>' +
    list.map((ep) => {
      const r = record(ep);
      return '<div class="controw">' +
        '<button class="ct-main" data-ep="' + ep.id + '">' +
          '<b>' + esc(ep.personName) + '</b>' +
          '<i>' + esc(ep.title()) + '</i>' +
          '<span>' + esc(r && r.label ? r.label : pick('尚未完成', 'Not finished')) + '</span>' +
        '</button>' +
        '<button class="ct-again" data-again="' + ep.id + '">' + pick('重开', 'Restart') + '</button>' +
      '</div>';
    }).join('') + '</div>';
}

function recentHTML(list) {
  // QA: name the ordering so “Recent” (by release) is not read as contradicting the
  // timeline below it (by historical year).
  return '<div class="sec"><div class="sech"><span>' + pick('最近发布', 'RECENTLY RELEASED') + '</span>' +
      '<i>' + pick('按发布顺序', 'by release') + '</i></div>' +
    '<div class="sechint">' + pick('这里按发布先后；下方「按年代浏览」则是故事发生的年份。', 'Ordered by when each chapter shipped; the timeline below is ordered by when each story happened.') + '</div>' +
    '<div class="epgrid">' + list.map(tileHTML).join('') + '</div></div>';
}

function tileHTML(ep) {
  return '<button class="tile ' + progressClass(ep) + '" data-ep="' + ep.id + '">' +
    '<div class="tl-thumb">' +
      '<canvas width="200" height="200" data-ep="' + ep.id + '"></canvas>' +
      (isDone(ep) ? '<span class="tl-done">✓</span>' : '') +
      '<div class="tl-caption"><b>' + esc(ep.personName) + '</b><i>' + esc(ep.yearText()) + '</i></div>' +
    '</div></button>';
}

/* ---------------------------------------------------- timeline preview */

// One chronological ruler. It sizes itself to its container × DPR and draws at CSS
// pixel scale, so the year numerals stay sharp at any width.
function drawTimeline(canvas, order) {
  const cssW = Math.max(160, canvas.clientWidth || (canvas.parentNode && canvas.parentNode.clientWidth) || 300);
  const cssH = 52;
  const dpr = DPR();
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  canvas.style.height = cssH + 'px';
  const x = canvas.getContext('2d');
  if (!x) return;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, cssW, cssH);

  const W = cssW, H = cssH;
  const n = order.length;
  // evenly spaced nodes (QA: do not stretch by real year gaps — 1610→132 would tear open)
  const step = (W - 40) / Math.max(1, n - 1);
  const axisY = H * 0.66;

  x.strokeStyle = 'rgba(201,162,75,.46)';
  x.lineWidth = 1;
  x.beginPath(); x.moveTo(20, axisY); x.lineTo(W - 20, axisY); x.stroke();

  const sorted = order.slice().sort((a, b) => a.historicalYear - b.historicalYear);
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  sorted.forEach((e, i) => {
    const px = 20 + i * step;
    x.fillStyle = e.isFeatured ? '#f0d79b' : 'rgba(232,206,150,.9)';
    x.beginPath(); x.arc(px, axisY, e.isFeatured ? 3.8 : 2.6, 0, 7); x.fill();
    if (e.isFeatured) {
      x.strokeStyle = 'rgba(226,192,122,.5)'; x.lineWidth = 1;
      x.beginPath(); x.arc(px, axisY, 7, 0, 7); x.stroke();
    }
    x.font = (e.isFeatured ? '700 ' : '600 ') + '12.5px ui-monospace,Georgia,serif';
    x.fillStyle = e.isFeatured ? '#f6e6ba' : 'rgba(240,222,186,.92)';
    const label = e.yearNote === 'c.' ? 'c.' + e.historicalYear : String(e.historicalYear);
    x.fillText(label, px, axisY - 12);
  });
}

/* ------------------------------------------------------------- archive */

function goChapters(filters) {
  if (filters) Object.assign(arc, filters);
  APP.screen = 'chapters';
  APP.ep = null;
  const rows = filterEpisodes(arc);
  const active = countActiveFilters(arc);
  mount((el) => {
    el.className = 'screen chapters';
    el.innerHTML =
      '<div class="archead">' +
        '<button class="iconbtn" id="backHome" aria-label="' + esc(t('back')) + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<div class="ah-t"><b>' + pick('全部篇章', 'All chapters') + '</b><span>' + TOTAL + pick(' 篇 · 约 ', ' · about ') +
          EPISODES.reduce((n, e) => n + e.duration, 0) + pick(' 分钟', ' min') + '</span></div>' +
        '<button class="lang" id="langBtn">' + (zh() ? '中 / EN' : 'EN / 中') + '</button>' +
      '</div>' +
      '<div class="arcctl">' +
        '<div class="seg" id="viewSeg"><button data-v="timeline" class="' + (arc.view === 'timeline' ? 'on' : '') + '">' + pick('时间线', 'Timeline') + '</button>' +
          '<button data-v="grid" class="' + (arc.view === 'grid' ? 'on' : '') + '">' + pick('网格', 'Grid') + '</button></div>' +
        '<input id="q" class="q" type="search" autocomplete="off" placeholder="' + pick('搜人物、标题、年份、主题', 'Search name, title, year, theme') + '" value="' + esc(arc.q) + '">' +
      '</div>' +
      '<div class="chips" id="chips">' +
        chipsHTML('era', ERAS, arc.era) + chipsHTML('region', REGIONS, arc.region) + chipsHTML('theme', THEMES, arc.theme) +
      '</div>' +
      '<div class="arcbar">' +
        '<span class="cnt">' + rows.length + ' / ' + TOTAL + pick(' 篇', '') + '</span>' +
        (active ? '<button class="clear" id="clear">' + pick('清除筛选', 'Clear filters') + '</button>' : '') +
      '</div>' +
      '<div class="arclist ' + arc.view + '" id="arclist"></div>';
    $('#arclist', el).innerHTML = rows.length
      ? rows.map(arc.view === 'timeline' ? arcRowHTML : arcCardHTML).join('')
      : '<div class="arcnone"><p>' + pick('没有符合条件的篇章。', 'No chapter matches.') + '</p>' +
          '<button class="btn dark sm" id="clear2" style="max-width:210px;margin:0 auto">' + pick('清除筛选', 'Clear filters') + '</button></div>';
    paintAll(el, 'canvas[data-ep]');

    const list = $('#arclist', el);
    list.scrollTop = arc.scroll || 0;
    list.addEventListener('scroll', () => { arc.scroll = list.scrollTop; }, { passive: true });

    el.addEventListener('click', (ev) => {
      A.boot();
      if (ev.target.closest('#backHome')) { A.click(); arc.scroll = 0; goHome(); return; }
      if (ev.target.closest('#langBtn')) { S.lang = zh() ? 'en' : 'zh'; S.langSet = true; save(); goChapters(); return; }
      const v = ev.target.closest('[data-v]');
      if (v) { arc.view = v.dataset.v; arc.scroll = 0; goChapters(); return; }
      const ch = ev.target.closest('[data-fk]');
      if (ch) {
        const k = ch.dataset.fk, val = ch.dataset.fv;
        arc[k] = arc[k] === val ? '' : val; arc.scroll = 0;
        A.click(); goChapters(); return;
      }
      if (ev.target.closest('#clear') || ev.target.closest('#clear2')) {
        arc.era = arc.region = arc.theme = arc.q = ''; arc.scroll = 0; A.click(); goChapters(); return;
      }
      const card = ev.target.closest('[data-ep]');
      if (card) { A.click(); openEpisode(byEpisodeId(card.dataset.ep), 'chapters'); return; }
    });
    let qt = 0;
    const q = $('#q', el);
    q.addEventListener('input', () => {
      clearTimeout(qt);
      qt = setTimeout(() => {
        arc.q = q.value; arc.scroll = 0; goChapters();
        const q2 = $('#q', el);
        if (q2) { q2.focus(); const n = q2.value.length; q2.setSelectionRange(n, n); }
      }, 260);
    });
  });
  APP.driver = { home: () => goHome(), chapters: (a) => goChapters(a && a.filters ? a.filters : null), album: goAlbum };
}

function chipsHTML(k, opts, cur) {
  return '<div class="chipgrp" data-k="' + k + '">' + opts.map((o) => {
    const name = k === 'era' ? eraName(o.id) : k === 'region' ? regionName(o.id) : themeName(o.id);
    return '<button class="chip' + (cur === o.id ? ' on' : '') + '" data-fk="' + k + '" data-fv="' + o.id + '">' + esc(name) + '</button>';
  }).join('') + '</div>';
}

function arcRowHTML(ep) {
  return '<button class="aro ' + progressClass(ep) + '" data-ep="' + ep.id + '">' +
    '<span class="aro-yr">' + esc(ep.yearText()) + '</span>' +
    '<span class="aro-line"><i></i></span>' +
    '<canvas class="aro-art" width="118" height="118" data-ep="' + ep.id + '"></canvas>' +
    '<span class="aro-body">' +
      '<span class="aro-p">' + esc(ep.personName) + (ep.isFeatured ? '<em>' + pick('新篇', 'NEW') + '</em>' : '') + '</span>' +
      '<span class="aro-t">' + esc(ep.title()) + '</span>' +
      '<span class="aro-m">' + esc(regionName(ep.region)) + ' · ' + esc(ep.themes.map(themeName).join(' · ')) + '</span>' +
      '<span class="aro-s">' + esc(progressLabel(ep)) + '</span>' +
    '</span>' +
    '<span class="aro-go">' + esc(ctaFor(ep)) + '</span>' +
  '</button>';
}

function arcCardHTML(ep) {
  return '<button class="arc ' + progressClass(ep) + '" data-ep="' + ep.id + '">' +
    '<div class="arc-art"><canvas width="200" height="200" data-ep="' + ep.id + '"></canvas>' +
      (isDone(ep) ? '<span class="tl-done">✓</span>' : '') + (ep.isFeatured ? '<span class="arc-new">' + pick('新篇', 'NEW') + '</span>' : '') +
    '</div>' +
    '<div class="arc-body">' +
      '<div class="arc-p">' + esc(ep.personName) + '</div>' +
      '<div class="arc-t">' + esc(ep.title()) + '</div>' +
      '<div class="arc-m"><b>' + esc(ep.yearText()) + '</b> · ' + esc(regionName(ep.region)) + '</div>' +
      '<div class="arc-th">' + ep.themes.slice(0, 2).map((th) => '<i>' + esc(themeName(th)) + '</i>').join('') + '</div>' +
      '<div class="arc-f"><span>' + esc(progressLabel(ep)) + '</span><b>' + esc(ctaFor(ep)) + '</b></div>' +
    '</div></button>';
}

/* ------------------------------------------------------------ notebook */

function goAlbum() {
  APP.screen = 'album';
  const back = APP.ep;
  mount((root) => {
    root.className = 'screen paper';
    root.innerHTML =
      '<div class="sheethead" style="padding-top:4px"><h2>' + esc(t('albumTitle')) + '</h2><span>' + esc(t('albumSub', S.album.length)) + '</span></div>' +
      (S.album.length
        ? '<div class="scroll grow"><div class="albumgrid">' + S.album.map((a) =>
            '<div class="acell" data-id="' + a.id + '"><img src="' + a.img + '" alt=""><span>' + esc(a.title) + '</span></div>').join('') + '</div></div>'
        : '<div class="empty"><p>' + esc(t('albumEmpty')).split('\n').join('<br>') + '</p></div>');
    const b = document.createElement('div');
    b.className = 'bar';
    b.innerHTML = '<button class="iconbtn" data-act="back" aria-label="' + esc(t('back')) + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<div class="center">NOTEBOOK</div><button class="iconbtn" data-act="sound">' + (S.sound ? '♪' : '×') + '</button>';
    b.addEventListener('click', (ev) => {
      const a = ev.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'back') { A.click(); APP.ep = back; nav.home(); }
      if (a.dataset.act === 'sound') { A.boot(); A.setOn(!S.sound); a.textContent = S.sound ? '♪' : '×'; }
    });
    root.insertBefore(b, root.firstChild);
    root.addEventListener('click', (ev) => {
      const c = ev.target.closest('.acell');
      if (!c) return;
      const item = S.album.find((a) => a.id === c.dataset.id);
      if (item) showImage(item.img);
    });
  });
  APP.driver = { home: goHome, album: goAlbum };
}

/* ---------------------------------------------------------------- router */

function parseHash(h) {
  const s = String(h == null ? location.hash : h).replace(/^#/, '');
  const m = /^\/chapters(?:\/([\w-]+))?\/?$/.exec(s);
  if (m) return { page: 'chapters', slug: m[1] || '' };
  return { page: 'home' };
}

// Real route changes on native back/forward; a re-render without touching the URL otherwise.
function setRoute(hash) {
  if (location.hash === hash) return false;
  try { location.hash = hash; } catch (e) { return false; }
  return true;
}

// True while a chapter is on screen (its own screens, not the shell's three).
const inChapter = () => APP.screen !== 'home' && APP.screen !== 'chapters' && APP.screen !== 'album';

function renderRoute() {
  const r = parseHash();
  // The URL a chapter pushes is its own slug; that hashchange must not tear the chapter
  // down and re-open it. Anything else (back to #/ or #/chapters) does close it.
  if (r.slug && inChapter()) {
    const ep = bySlug(r.slug);
    if (ep && APP.ep === ep.id) return;
  }
  if (r.page === 'chapters') {
    goChapters();
    if (r.slug) {
      const ep = bySlug(r.slug);
      if (ep) setTimeout(() => { if (APP.screen === 'chapters' && !inChapter()) openEpisode(ep, 'chapters', true); }, 30);
    }
  } else {
    goHome();
  }
}

// `fromRoute` = the URL already is the chapter's own (a direct link or a hash change);
// in that case we must not push another history entry.
function openEpisode(ep, from, fromRoute) {
  if (!ep) return;
  APP.from = from === 'chapters' ? 'chapters' : 'home';
  APP.ep = ep.id;
  if (typeof window.__htReset === 'function') { try { window.__htReset(ep.id); } catch (e) { /* shell hook */ } }
  S.record = S.record || {};
  if (!S.record[ep.id] && !isDone(ep)) {
    S.record[ep.id] = { label: pick('开头', 'start'), at: Date.now() };
    save();
  } else if (S.record[ep.id]) { S.record[ep.id].at = Date.now(); save(); }
  if (!fromRoute) setRoute(ep.route);
  try { ep.start(); } catch (e) { /* the chapter owns its own boot errors */ }
}

// A chapter's own back button calls nav.home(). If we came in from the archive, go back
// there (filters and scroll intact); otherwise go to the home page.
nav.home = () => {
  const wasChapter = inChapter();
  const cameFromArchive = APP.from === 'chapters';
  APP.ep = null;
  if (wasChapter && cameFromArchive) { if (!setRoute('#/chapters')) goChapters(); return; }
  if (location.hash === '#/' || location.hash === '') { goHome(); return; }
  if (!setRoute('#/')) goHome();
};

window.addEventListener('hashchange', renderRoute);

/* ---------------------------------------------------------------- boot */

if (!location.hash) { try { history.replaceState(null, '', '#/'); } catch (e) { /* file:// */ } }
renderRoute();

window.__omGame = {
  getState() {
    return {
      screen: APP.screen, phase: 'ready', lang: S.lang, album: S.album.length,
      count: TOTAL,
      episodes: EPISODES.map((e) => e.id),
      slugs: EPISODES.map((e) => e.slug),
      featured: featuredEpisode().id,
      recent: recentEpisodes(4).map((e) => e.id),
      archive: archiveOrder().map((e) => e.id),
      seen: Object.keys(S.seen || {}).filter((k) => S.seen[k]),
      route: location.hash,
      open: APP.ep,
    };
  },
  getStats() {
    return { screen: APP.screen, album: S.album.length, sound: S.sound, episodes: TOTAL, route: location.hash };
  },
  sendAction(a) {
    try {
      if (!a || !a.type) return false;
      const fn = APP.driver[a.type];
      if (fn) { fn(a); return true; }
      return false;
    } catch (e) { return false; }
  },
  _test: { archiveOrder, featuredEpisode, recentEpisodes, filterEpisodes, bySlug, parseHash, openEpisode, goChapters, goHome, arc: () => arc },
  runSelfTests() {
    const out = [];
    const ok = (name, cond) => out.push({ name, pass: !!cond });

    ok('six chapters are listed', TOTAL === 6);
    ok('chapter ids match the rotation list', TOTAL === EPISODE_IDS.length && EPISODES.every((e) => EPISODE_IDS.includes(e.id)));
    ok('slugs are unique', new Set(EPISODES.map((e) => e.slug)).size === TOTAL);
    ok('release order is unique', new Set(EPISODES.map((e) => e.releaseOrder)).size === TOTAL);
    ok('every chapter starts', EPISODES.every((e) => typeof e.start === 'function'));
    ok('every chapter has a title in both languages', EPISODES.every((e) => {
      const l = S.lang; S.lang = 'zh'; const a = e.title(); S.lang = 'en'; const b = e.title(); S.lang = l;
      return typeof a === 'string' && a.length > 1 && typeof b === 'string' && b.length > 1;
    }));
    ok('every chapter has a route and a duration', EPISODES.every((e) => e.route === '#/chapters/' + e.slug && e.duration > 0));
    ok('year label localises for early-CE chapters', (function () {
      const l = S.lang; S.lang = 'zh'; const z = byEpisodeId('zhangheng').yearText(); S.lang = 'en'; const en = byEpisodeId('zhangheng').yearText(); S.lang = l;
      return z.indexOf('公元') === 0 && en.indexOf('CE') > 0;
    })());
    ok('every chapter has a valid theme', EPISODES.every((e) => Array.isArray(e.themes) && e.themes.length >= 1 && e.themes.every((x) => THEMES.some((s) => s.id === x))));
    ok('every chapter has a region and an era', EPISODES.every((e) => REGIONS.some((r) => r.id === e.region) && ERAS.some((r) => r.id === e.era)));

    const f = featuredEpisode();
    ok('featured is Lovelace (the newest release)', f.id === 'lovelace');
    ok('exactly one chapter is featured', EPISODES.filter((e) => e.isFeatured).length === 1);

    const rec = recentEpisodes(4);
    ok('home shows four recent chapters', rec.length === 4 && !rec.includes(f));
    ok('recent chapters are newest release first', rec.every((e, i) => i === 0 || rec[i - 1].releaseOrder > e.releaseOrder));
    ok('featured + recent is five of six', new Set([f.id, ...rec.map((e) => e.id)]).size === 5 && archiveOrder().length === TOTAL);

    const a = archiveOrder();
    ok('archive is newest historical year first', a.every((e, i) => i === 0 || a[i - 1].historicalYear >= e.historicalYear));
    ok('Nightingale, Lovelace, Hokusai is the archive head', a[0].id === 'nightingale' && a[1].id === 'lovelace' && a[2].id === 'hokusai');
    ok('archive ends at Cai Lun', a[TOTAL - 1].id === 'cailun');
    ok('Lovelace sits in her real 1843 place', a.findIndex((e) => e.id === 'lovelace') === 1);

    ok('filter: Europe keeps three chapters', filterEpisodes({ region: 'europe' }).length === 3);
    ok('filter: ancient China keeps two chapters', filterEpisodes({ era: 'ancient', region: 'china' }).length === 2);
    ok('filter: medicine keeps only Nightingale', filterEpisodes({ theme: 'medicine' }).map((e) => e.id).join() === 'nightingale');
    ok('filters intersect', filterEpisodes({ era: 'modern', region: 'china' }).length === 0);
    ok('filters keep archive order', filterEpisodes({ region: 'europe' }).map((e) => e.id).join() === 'nightingale,lovelace,galileo');
    ok('search by name finds Lovelace', filterEpisodes({ q: '洛' }).some((e) => e.id === 'lovelace'));
    ok('search by year finds Galileo', filterEpisodes({ q: '1610' }).some((e) => e.id === 'galileo'));
    ok('search by theme finds computing', filterEpisodes({ q: '计算' }).some((e) => e.id === 'lovelace'));
    ok('search matches nothing gracefully', filterEpisodes({ q: 'zzzz' }).length === 0);

    ok('parse: home', parseHash('#/').page === 'home' && parseHash('').page === 'home');
    ok('parse: archive', parseHash('#/chapters').page === 'chapters' && parseHash('#/chapters').slug === '');
    ok('parse: chapter', parseHash('#/chapters/ada-lovelace').slug === 'ada-lovelace');
    ok('every slug parses to its chapter', EPISODES.every((e) => bySlug(parseHash(e.route).slug) === e));
    ok('old bare ids still resolve', EPISODES.every((e) => bySlug(e.id) === e));
    ok('default language is English before a choice', S.langSet ? true : S.lang === 'en');

    try {
      let bad = 0;
      EPISODES.forEach((e) => {
        try {
          [[62, 62], [200, 200], [240, 240], [118, 118]].forEach((sz) => {
            const d = document.createElement('canvas'); d.width = sz[0]; d.height = sz[1]; e.draw(d);
            const px = d.getContext('2d').getImageData(0, 0, sz[0], sz[1]).data;
            let nz = 0; for (let i = 3; i < px.length; i += 400) if (px[i] > 0) nz++;
            if (nz < 10) bad++;
          });
        } catch (err) { bad++; }
      });
      ok('every chapter cover draws at every size', bad === 0);
    } catch (e) { ok('every chapter cover draws at every size', false); }

    return out;
  },
};
