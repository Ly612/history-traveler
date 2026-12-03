// 历史旅人 — per-chapter progress notes.
//
// core.js calls window.__htProgress() after every screen mount. This module turns the
// current screen id of the chapter that is open into a short, human line, and keeps it
// in S.record so the home page's "continue journey" row can say where you stopped.
// Nothing here affects gameplay: if a chapter's screen is unknown it falls back to a
// plain step counter, and if no chapter is open the hook does nothing.

import { S, save, APP } from './core.js';

const L = {
  // lovelace — 8 acts
  weave: { zh: '花纹与指令', en: 'pattern & instruction' },
  parts: { zh: '认识分析机', en: 'the Analytical Engine' },
  arrange: { zh: '拆成四个步骤', en: 'four steps' },
  run: { zh: '第一次运行', en: 'the first run' },
  debug: { zh: '沿数字找错', en: 'tracing the error' },
  loop: { zh: '让程序循环', en: 'the loop' },
  imagine: { zh: '机器还能算什么', en: 'beyond numbers' },
  sign: { zh: '署名与发表', en: 'sign and publish' },
  ending: { zh: '已发表', en: 'published' },
  // nightingale — the eight acts
  n_arrive: { zh: '抵达斯库塔里', en: 'arriving at Scutari' },
  n_rounds: { zh: '提灯夜巡', en: 'night rounds' },
  n_testimony: { zh: '对照证词', en: 'weighing testimony' },
  n_allocate: { zh: '分配行动点', en: 'allocating action' },
  n_event: { zh: '七日后', en: 'seven days later' },
  n_rule: { zh: '写成规则', en: 'writing the rules' },
  n_data: { zh: '整理记录', en: 'sorting the records' },
  n_committee: { zh: '面对委员会', en: 'before the commission' },
  n_ending: { zh: '已呈报', en: 'presented' },
};

let steps = {};

window.__htProgress = function () {
  const id = APP.ep;
  if (!id) return;
  const scr = APP.screen;
  if (!scr || scr === 'home' || scr === 'chapters' || scr === 'album') return;
  steps[id] = (steps[id] || 0) + 1;
  const en = S.lang === 'en';
  const label = L[scr] ? (en ? L[scr].en : L[scr].zh) : (en ? 'step ' + steps[id] : '第 ' + steps[id] + ' 步');
  S.record = S.record || {};
  const prev = S.record[id];
  if (!prev || prev.label !== label) {
    S.record[id] = { label, at: Date.now() };
    save();
  } else {
    prev.at = Date.now();
  }
};

window.__htReset = function (id) { if (id) steps[id] = 0; else steps = {}; };
