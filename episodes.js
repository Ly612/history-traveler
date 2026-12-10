// 历史旅人 — the episode catalogue.
//
// One entry per chapter, and nothing else in the app hard-codes which chapters exist:
// the home page, the archive, the timeline preview and the self-tests all read this file.
// Adding a chapter means adding an entry here (plus its module) — not editing markup.

import { startGalileo } from './galileo.js';
import { startHokusai } from './hokusai.js';
import { startZhangHeng, zhangText, drawZhangThumb } from './zhangheng.js';
import { startCaiLun, caiText, drawCaiThumb } from './cailun.js';
import { startNightingale, nightText, drawNightThumb } from './nightingale.js';
import { startLovelace, laceText, drawLaceThumb } from './lovelace.js';
import { startWright, wrightText, drawWrightThumb } from './wright.js';
import { t, S } from './core.js';

const en = () => S.lang === 'en';

export const ERAS = [
  { id: 'ancient', zh: '古代', en: 'Ancient' },
  { id: 'earlymodern', zh: '近世', en: 'Early modern' },
  { id: 'modern', zh: '近现代', en: 'Modern' },
];

export const REGIONS = [
  { id: 'china', zh: '中国', en: 'China' },
  { id: 'japan', zh: '日本', en: 'Japan' },
  { id: 'europe', zh: '欧洲', en: 'Europe' },
  { id: 'americas', zh: '美洲', en: 'Americas' },
];

export const THEMES = [
  { id: 'science', zh: '科学与观察', en: 'Science & observation' },
  { id: 'craft', zh: '工艺与艺术', en: 'Craft & art' },
  { id: 'computing', zh: '工程与计算', en: 'Engineering & computing' },
  { id: 'medicine', zh: '医疗与社会', en: 'Medicine & society' },
];

const byId = (list, id) => list.find((x) => x.id === id);
const nameOf = (list, id) => { const e = byId(list, id); return e ? (en() ? e.en : e.zh) : id; };

export const eraName = (id) => nameOf(ERAS, id);
export const regionName = (id) => nameOf(REGIONS, id);
export const themeName = (id) => nameOf(THEMES, id);

// Localised year label (early-CE years should not read as a bare, ambiguous number).
const yr = (y, note) => {
  if (en()) return (note === 'c.' ? 'c. ' : '') + (y >= 1000 ? '' + y : y + ' CE');
  if (y >= 1000) return (note === 'c.' ? '约 ' : '') + y + ' 年';
  return (note === 'c.' ? '约公元 ' : '公元 ') + y + ' 年';
};
export const yearLabel = yr;

/* ------------------------------------------------------- thumbnails */

function drawGalileoThumb(c) {
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.fillStyle = '#080d18'; x.fillRect(0, 0, W, H);
  const rnd = HTArt.mulberry32(9);
  for (let i = 0; i < 40; i++) {
    x.fillStyle = 'rgba(223,230,242,' + (0.2 + rnd() * 0.6) + ')';
    x.fillRect(rnd() * W, rnd() * H, 1.4, 1.4);
  }
  const k = W / 200;
  const g = x.createRadialGradient(W * 0.5, H * 0.5, 2, W * 0.5, H * 0.5, 26 * k);
  g.addColorStop(0, '#fff6e2'); g.addColorStop(0.5, '#e9cd93'); g.addColorStop(1, 'rgba(180,140,70,0)');
  x.fillStyle = g; x.beginPath(); x.arc(W * 0.5, H * 0.5, 26 * k, 0, 7); x.fill();
  x.strokeStyle = 'rgba(201,162,75,.5)'; x.lineWidth = 1.2 * k;
  x.beginPath(); x.arc(W * 0.5, H * 0.5, 30 * k, 0, 7); x.stroke();
  [[-0.34, 0.02], [-0.22, -0.08], [0.28, 0.07]].forEach((p) => {
    x.fillStyle = '#f7efd9';
    x.beginPath(); x.arc(W * 0.5 + p[0] * W, H * 0.5 + p[1] * H, 2.6 * k, 0, 7); x.fill();
  });
}

function drawHokusaiThumb(c) { HTArt.drawGlyph(c, { blue: 'bero', claw: 'claw' }); }

/* ------------------------------------------------------- catalogue */

const raw = [
  {
    id: 'galileo', slug: 'galileo', releaseOrder: 1,
    historicalYear: 1610, yearNote: '',
    era: 'earlymodern', region: 'europe', themes: ['science'],
    duration: 6,
    title: () => t('ep1'), sub: () => t('ep1s'),
    person: { zh: '伽利略·伽利雷', en: 'Galileo Galilei' },
    personNote: { zh: '木星的第四颗', en: 'The fourth star of Jupiter' },
    kicker: 'PADUA · 1610',
    draw: (c) => drawGalileoThumb(c), start: () => startGalileo(),
  },
  {
    id: 'hokusai', slug: 'hokusai', releaseOrder: 2,
    historicalYear: 1831, yearNote: '',
    era: 'earlymodern', region: 'japan', themes: ['craft'],
    duration: 5,
    title: () => t('ep2'), sub: () => t('ep2s'),
    person: { zh: '葛饰北斋', en: 'Katsushika Hokusai' },
    personNote: { zh: '浪的第三十七次', en: 'The 37th wave' },
    kicker: 'EDO · 1831',
    draw: (c) => drawHokusaiThumb(c), start: () => startHokusai(),
  },
  {
    id: 'zhangheng', slug: 'zhang-heng', releaseOrder: 3,
    historicalYear: 132, yearNote: '',
    era: 'ancient', region: 'china', themes: ['science'],
    duration: 6,
    title: () => zhangText('title'), sub: () => zhangText('sub'),
    person: { zh: '张衡', en: 'Zhang Heng' },
    personNote: { zh: '龙口落下', en: 'The dragon’s mouth' },
    kicker: 'LUOYANG · c. 132 CE',
    draw: (c) => drawZhangThumb(c), start: () => startZhangHeng(),
  },
  {
    id: 'cailun', slug: 'cai-lun', releaseOrder: 4,
    historicalYear: 105, yearNote: 'c.',
    era: 'ancient', region: 'china', themes: ['craft'],
    duration: 5,
    title: () => caiText('title'), sub: () => caiText('sub'),
    person: { zh: '蔡伦', en: 'Cai Lun' },
    personNote: { zh: '百张纸', en: 'A hundred sheets' },
    kicker: 'LUOYANG · c. 105 CE',
    draw: (c) => drawCaiThumb(c), start: () => startCaiLun(),
  },
  {
    id: 'nightingale', slug: 'florence-nightingale', releaseOrder: 5,
    historicalYear: 1854, yearNote: '',
    era: 'modern', region: 'europe', themes: ['medicine'],
    duration: 9,
    title: () => nightText('title'), sub: () => nightText('sub'),
    person: { zh: '弗洛伦斯·南丁格尔', en: 'Florence Nightingale' },
    personNote: { zh: '看不见的敌人', en: 'The invisible enemy' },
    kicker: 'SCUTARI · 1854',
    draw: (c) => drawNightThumb(c), start: () => startNightingale(),
  },
  {
    id: 'lovelace', slug: 'ada-lovelace', releaseOrder: 6,
    historicalYear: 1843, yearNote: '',
    era: 'modern', region: 'europe', themes: ['computing'],
    duration: 7,
    title: () => laceText('title'), sub: () => laceText('sub'),
    person: { zh: '阿达·洛芙莱斯', en: 'Ada Lovelace' },
    personNote: { zh: '第一段程序', en: 'The first program' },
    kicker: 'LONDON · 1843',
    draw: (c) => drawLaceThumb(c), start: () => startLovelace(),
  },
  {
    id: 'wright', slug: 'wright-brothers', releaseOrder: 7,
    historicalYear: 1903, yearNote: '',
    era: 'modern', region: 'americas', themes: ['computing', 'science'],
    duration: 11,
    title: () => wrightText('title'), sub: () => wrightText('sub'),
    person: { zh: '莱特兄弟', en: 'Wright Brothers' },
    personNote: { zh: '十二秒', en: 'Twelve seconds' },
    kicker: 'KITTY HAWK · 1903',
    draw: (c) => drawWrightThumb(c), start: () => startWright(),
  },
];

// The featured (pinned) chapter.
const FEATURED_ID = 'wright';

export const EPISODES = raw.map((e) => ({
  ...e,
  route: '#/chapters/' + e.slug,
  isFeatured: e.id === FEATURED_ID,
  get personName() { return en() ? e.person.en : e.person.zh; },
  get note() { return en() ? e.personNote.en : e.personNote.zh; },
  yearText() { return yr(e.historicalYear, e.yearNote); },
}));

export const bySlug = (slug) => EPISODES.find((e) => e.slug === slug) || EPISODES.find((e) => e.id === slug);
export const byEpisodeId = (id) => EPISODES.find((e) => e.id === id);

export const archiveOrder = () => EPISODES.slice().sort((a, b) =>
  b.historicalYear - a.historicalYear || b.releaseOrder - a.releaseOrder);

export const releaseOrder = () => EPISODES.slice().sort((a, b) => b.releaseOrder - a.releaseOrder);

export function featuredEpisode() {
  return EPISODES.find((e) => e.isFeatured) || releaseOrder()[0];
}

export function recentEpisodes(n) {
  const f = featuredEpisode();
  return releaseOrder().filter((e) => e !== f).slice(0, n || 4);
}

/* --------------------------------------------- filtering + searching */

export function filterEpisodes(f) {
  const q = (f && f.q ? f.q : '').trim().toLowerCase();
  return archiveOrder().filter((e) => {
    if (f && f.era && e.era !== f.era) return false;
    if (f && f.region && e.region !== f.region) return false;
    if (f && f.theme && !e.themes.includes(f.theme)) return false;
    if (!q) return true;
    const hay = [
      e.person.zh, e.person.en, e.personNote.zh, e.personNote.en,
      e.title(), e.sub(), e.yearText(), String(e.historicalYear), e.kicker,
      e.themes.map((th) => byId(THEMES, th).zh + ' ' + byId(THEMES, th).en).join(' '),
      byId(ERAS, e.era).zh + ' ' + byId(ERAS, e.era).en,
      byId(REGIONS, e.region).zh + ' ' + byId(REGIONS, e.region).en,
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

export function countActiveFilters(f) {
  if (!f) return 0;
  return (f.era ? 1 : 0) + (f.region ? 1 : 0) + (f.theme ? 1 : 0) + ((f.q || '').trim() ? 1 : 0);
}

export const TOTAL = EPISODES.length;
