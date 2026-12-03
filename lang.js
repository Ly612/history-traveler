// 历史旅人 — language helpers (separate so the default can change without touching core.js).
import { S, save } from './core.js';

export function setLang(lang) { S.lang = lang === 'zh' ? 'zh' : 'en'; S.langSet = true; save(); }
export function toggleLang() { setLang(S.lang === 'zh' ? 'en' : 'zh'); return S.lang; }
