// Shared state, text, audio and screen helpers for 历史旅人.

const KEY = 'ht.v3';
export const IMG = {
  print: './_shared-assets/1833510c-a5d0-4c10-9b44-de5921c3af48-69d3d784-a10c-46cc-8567-5a38b0ba3bb9.webp',
};

// English is the default language for a first visit, regardless of the browser locale.
// Only the 中 / EN button changes it, and that choice is saved for later visits.
export const S = { lang: 'en', sound: true, album: [], seen: {}, record: {}, langSet: false };
try {
  const raw = localStorage.getItem(KEY);
  if (raw) Object.assign(S, JSON.parse(raw));
} catch (e) { /* first run */ }
if (!Array.isArray(S.album)) S.album = [];
if (!S.seen || typeof S.seen !== 'object') S.seen = {};
if (!S.record || typeof S.record !== 'object') S.record = {};
if (!S.langSet) S.lang = 'en';
if (S.lang !== 'zh' && S.lang !== 'en') S.lang = 'en';
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* quota */ } }

// Switching language is a deliberate choice; remember it for later visits.
export function setLang(lang) { S.lang = lang === 'zh' ? 'zh' : 'en'; S.langSet = true; save(); }
export function toggleLang() { setLang(S.lang === 'zh' ? 'en' : 'zh'); return S.lang; }

export const APP = { screen: 'home', driver: {}, ep: null, from: 'home' };
export const nav = { home: () => {} };

const view = document.getElementById('view');
const overlay = document.getElementById('overlay');
const toastEl = document.getElementById('toast');
export const $ = (s, r) => (r || document).querySelector(s);

let toastTimer = 0;
export function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), 1900);
}

/* ================================================================== i18n */

const T = {
  zh: {
    tagline: '每一局，成为一个还不知道结局的历史人物。',
    taglineEn: 'Make one judgment with their tools. Leave with something only you would have made.',
    daily: '今日同题',
    dailyN: (n) => '第 ' + n + ' 号',
    dailyGo: '看今天的',
    ep1: '伽利略 · 木星的第四颗',
    ep1s: '六夜，一本手记，和一个你得自己讲清楚的判断。',
    ep2: '北斋 · 浪的第三十七次',
    ep2s: '对見当、选藍、摺一张只属于你的浪。',
    album: '手记',
    albumEmpty: '手记还是空的。\n做完一集，你自己那一页会收在这里。',
    back: '返回',
    gxBar: '伽利略 · 1610',
    night: (i) => '第 ' + i + ' 夜',
    ofN: '共六夜',
    aim: '拖动，把木星收进圆环',
    tap: '点亮你看见的每一点',
    rec: '记下今夜',
    recN: (n) => '记下今夜 · ' + n + ' 点',
    cloudRec: '记下：云',
    cloudNone: '云没有散。今夜什么也没有。',
    one: '只有一颗。',
    overlayOn: (d) => '叠上 ' + d + ' 的草图',
    overlayOff: '收起草图',
    sameQ: '又是三颗。——还在原来的位置吗？',
    wagerT: '在手记上圈一句',
    wagerS: '今夜只有一颗。明晚呢？先写下来，不必有把握。',
    w1: '明晚还会只见一颗',
    w2: '其他光点会再出现',
    w3: '证据还不够',
    wagerGo: '圈定，等明晚',
    noteHead: '昨夜你圈了',
    n6hint: '把看见的记下。别急着合上本子。',
    look: '再看一会',
    rv1: '不止一颗。',
    rv2: '它们回来了。',
    rv3: '现在，多了一条证据。',
    jQ: '六夜了。木星旁那些点，是什么？',
    j1t: '固定的恒星', j1s: '它们只是恰好在那里。',
    j2t: '绕木星转的东西', j2s: '像月亮绕着地球。',
    j3t: '镜片上的污点', j3s: '是这根管子自己的毛病。',
    cont: '继续',
    evPick: '有人不信。',
    evPickS: '你只能给他看两张草图。挑哪两张？',
    evGo: '给他看',
    skeptic: '怀疑者',
    skCloud: '这一张是空的。空白不能替你说话。',
    skCount: (a, b) => '一张 ' + a + ' 颗，一张 ' + b + ' 颗。连数目都对不上，你凭什么说是同一批？',
    skSide: '数目一样，可它们换了边。',
    skSame: '这两张看起来差不多。它们能说明什么？',
    fq_orbit: '你怎么知道它们是绕过去了，而不只是没看见？',
    fa_orbit1: '它们总排在穿过木星的一条线上，只在线上来回换边。',
    fa_orbit2: '少掉的那几颗又回来了，而且回到了那条线上。',
    fa_orbit3: '我还不能确定。',
    fq_stars: '恒星彼此之间不动。你这两张上，它们动了没有？',
    fa_stars1: '动了。我得改口。',
    fa_stars2: '也许是木星自己在走，它们没动。',
    fa_stars3: '我还不能确定。',
    fq_lens: '污点会跟着镜子走。你把镜筒挪开再对回来，它们还在木星旁吗？',
    fa_lens1: '还在，而且每夜位置不同。那就不是镜子。',
    fa_lens2: '别的星旁边，没有这样的点。',
    fa_lens3: '我还不能确定。',
    answerGo: '就这样回答',
    rTitle: '他也是这样一夜一夜改口的。',
    r1: '一六一〇年一月七日，伽利略把新做的管子对准木星，看见三颗小星排在它旁边。他记下的是「恒星」。',
    r2: '第二夜，三颗都跑到了木星的西边。九日是云。十日只见两颗，他猜第三颗躲到了木星背后。十三日，他第一次同时看见四颗。',
    r3: '他一直看到三月初，然后在威尼斯印出《星际信使》：这几颗星绕着木星转，就像月亮绕着地球。',
    cl_orbit: '这也是他用的理由：那几点始终贴着穿过木星的一条线，时而在东，时而在西，时而少掉一颗。',
    cl_stars1: '伽利略也改了口。一月七日夜里，他写下的是「三颗恒星」。',
    cl_stars2: '他在一月八日也这样疑心过：也许是木星走的方向和星表算的不一样。再看几夜，这个解释撑不住了。',
    cl_lens: '当时确实有人说，那是镜片造出来的假象。可污点不会只跟着木星，也不会一夜换一个位置。',
    cl_unsure: '你说还不能确定。他也没有急：一月十日他只写下一个猜测，然后又看了将近两个月，才把书付印。',
    argT: '你的论证',
    argClaim: '你的判断',
    argEv: '你拿出的两张',
    argAns: '被追问时，你说',
    argWager: '第五夜你圈的那句',
    c_orbit: '它们在绕木星转。',
    c_stars: '我想，它们是恒星。',
    c_lens: '也许是镜子的毛病。',
    c_changed: '我原以为是恒星。我改口了。',
    evT: '史实边界',
    ev1: '游戏里的六夜为了可玩性压缩、改写过：每夜光点的位置、只剩一颗的那一夜、以及那位怀疑者，都不是照录。真实的逐夜记录在《星际信使》里。',
    take: '取下这一页',
    kept: '已收进手记',
    artG: '木星旁，六夜',
    artGS: '你的观测表 · 帕多瓦 1610',
    origin: '这页的来历',
    hBar: '北斋 · 1831',
    hReg: '对見当',
    hRegS: '把纸推到刻痕上。差一点，颜色就会跑出去。',
    hRegOk: '对上了',
    hRegGo: '按下去',
    hBlue: '选藍',
    hBlueS: '蓝决定这道浪是深还是亮。',
    hBlueGo: '就它',
    hCarve: '刻',
    hCarveS: '浪的爪，刻不刻？',
    hCarveGo: '下刀',
    hPress: '摺り',
    hPressS: '用摺刷一遍遍压。压不到的地方，墨就上不去。',
    hPressGo: '掀起来',
    hPressLow: '再压一压',
    hBlueAI: '藍', hBlueAIs: '自家制的藍。温、稳、贵。',
    hBlueBE: 'ベロ藍', hBlueBEs: '从长崎进来的新蓝。冷、亮。',
    hBlueSU: '墨＋藍', hBlueSUs: '墨里调一点藍。近于夜。',
    hClaw: '刻出爪', hClawS: '浪像手一样抓住船。',
    hPlain: '留作钝头', hPlainS: '浪只是落下，不抓。',
    hrTitle: '第七十一年，他还在改那道浪。',
    hr1: '一八三一年前后，七十岁上下的北斋开始刻《富嶽三十六景》。他自称「画狂老人」，说自己要到一百岁才敢说懂得了画。',
    hr2: '《神奈川沖浪裏》里，浪从左边立起来，爪一样的泡沫压向三条押送船；富士在浪的缺口里，小得像一个句号。',
    hr3: '那道蓝是「ベロ藍」——普鲁士蓝，十九世纪二十年代经长崎进来的新颜料。比传统的藍更冷、更亮，也更便宜。没有它，这道浪不会是那种蓝。',
    hr4: '你刚才刻的那一刀、选的那一色、压出的那些斑，都不在博物馆的那张里。这张是你的。',
    hrEv: '刻刀次序、这一「第三十七次」的设定、以及你摺出的墨色，都是重构。真实的浮世绘是绘师、彫师、摺师分工完成的，不是一个人一夜做完的。',
    artH: '浪的另一副爪',
    artHS: '你的摺り · 江户 1831',
    history: '这浪的来历',
    share: '存为图片',
    homeBtn: '回首页',
    saved: '已收进手记',
    keep: '收进手记',
    shareHint: '长按图片保存。',
    close: '关闭',
    albumTitle: '手记',
    albumSub: (n) => n + ' 页',
    scoreLine: (p, m) => p + ' / ' + m + ' 分',
    cloudWord: '云',
  },
  en: {
    tagline: 'Every round, become someone who does not yet know how it ends.',
    taglineEn: 'Make one judgment with their tools. Leave with something only you would have made.',
    daily: 'Today’s question',
    dailyN: (n) => 'No. ' + n,
    dailyGo: 'Open',
    ep1: 'Galileo · The Fourth Star',
    ep1s: 'Six nights, one notebook, and a judgment you must argue yourself.',
    ep2: 'Hokusai · The 37th Wave',
    ep2s: 'Register the paper, choose the blue, pull a wave that is yours.',
    album: 'Notebook',
    albumEmpty: 'Your notebook is empty.\nFinish an episode and your own page is kept here.',
    back: 'Back',
    gxBar: 'GALILEO · 1610',
    night: (i) => 'Night ' + i,
    ofN: 'of six',
    aim: 'Drag until Jupiter sits in the ring',
    tap: 'Ink every point you can see',
    rec: 'Record tonight',
    recN: (n) => 'Record tonight · ' + n + ' pts',
    cloudRec: 'Write: cloud',
    cloudNone: 'The cloud did not lift. Nothing tonight.',
    one: 'Only one.',
    overlayOn: (d) => 'Lay the ' + d + ' sketch over',
    overlayOff: 'Lift the sketch',
    sameQ: 'Three again. But are they where they were?',
    wagerT: 'Circle one line in your notebook',
    wagerS: 'Only one tonight. And tomorrow? Write it down; you need not be sure.',
    w1: 'Tomorrow, still only one',
    w2: 'The other points will return',
    w3: 'Not enough evidence yet',
    wagerGo: 'Circle it and wait',
    noteHead: 'Last night you circled',
    n6hint: 'Ink what you see. Do not close the book yet.',
    look: 'Keep looking',
    rv1: 'More than one.',
    rv2: 'They came back.',
    rv3: 'Now there is one more piece of evidence.',
    jQ: 'Six nights. What are those points beside Jupiter?',
    j1t: 'Fixed stars', j1s: 'They simply happen to be there.',
    j2t: 'Bodies going around Jupiter', j2s: 'As the Moon goes around the Earth.',
    j3t: 'Dirt on the lens', j3s: 'A fault of this tube.',
    cont: 'Continue',
    evPick: 'Someone does not believe you.',
    evPickS: 'You may show him only two sketches. Which two?',
    evGo: 'Show him',
    skeptic: 'The sceptic',
    skCloud: 'This one is blank. A blank cannot speak for you.',
    skCount: (a, b) => a + ' on one, ' + b + ' on the other. The count does not even match. Why call them the same ones?',
    skSide: 'Same number. But they have changed sides.',
    skSame: 'These two look much alike. What do they show?',
    fq_orbit: 'How do you know they went around, and that you did not simply fail to see them?',
    fa_orbit1: 'They always sit on one line through Jupiter, only trading sides along it.',
    fa_orbit2: 'The missing ones came back, and came back onto that line.',
    fa_orbit3: 'I cannot be sure yet.',
    fq_stars: 'Fixed stars keep their places. On these two sheets, did they move?',
    fa_stars1: 'They moved. I must change my answer.',
    fa_stars2: 'Perhaps Jupiter itself moved, and they stayed.',
    fa_stars3: 'I cannot be sure yet.',
    fq_lens: 'Dirt travels with the glass. Swing the tube away and back: are they still beside Jupiter?',
    fa_lens1: 'Still there, and in new places each night. So not the glass.',
    fa_lens2: 'No other star has points like these beside it.',
    fa_lens3: 'I cannot be sure yet.',
    answerGo: 'Answer that',
    rTitle: 'He, too, changed his answer night by night.',
    r1: 'On 7 January 1610 Galileo pointed his new tube at Jupiter and saw three small stars beside it. He wrote them down as fixed stars.',
    r2: 'The next night all three stood west of Jupiter. The ninth was cloud. On the tenth he saw only two and guessed the third was hidden behind the planet. On the thirteenth he saw four at once for the first time.',
    r3: 'He kept watching until early March, then printed Sidereus Nuncius in Venice: these stars go around Jupiter as the Moon goes around the Earth.',
    cl_orbit: 'That was his reasoning as well: the points always keep to one line through Jupiter, now east, now west, now one fewer.',
    cl_stars1: 'Galileo changed his answer too. On the night of 7 January he wrote “three fixed stars”.',
    cl_stars2: 'He suspected the same on 8 January: perhaps Jupiter was moving contrary to the tables. A few more nights and that explanation would not hold.',
    cl_lens: 'Some did say it was an illusion made by the glass. But dirt does not follow Jupiter alone, nor change place every night.',
    cl_unsure: 'You said you could not be sure. He did not hurry either: on 10 January he wrote down only a guess, then watched for nearly two more months before printing.',
    argT: 'Your argument',
    argClaim: 'Your judgment',
    argEv: 'The two sheets you showed',
    argAns: 'When pressed, you said',
    argWager: 'What you circled on the fifth night',
    c_orbit: 'They go around Jupiter.',
    c_stars: 'Fixed stars, I think.',
    c_lens: 'A fault of the glass, perhaps.',
    c_changed: 'I took them for fixed stars. I have changed my answer.',
    evT: 'Where the record ends',
    ev1: 'The six nights here are compressed and rearranged for play: the positions, the night with a single point, and the sceptic are not transcriptions. The real night-by-night record is in Sidereus Nuncius.',
    take: 'Take this page',
    kept: 'Kept in notebook',
    artG: 'Six Nights Beside Jupiter',
    artGS: 'Your observation sheet · Padua 1610',
    origin: 'Where this page comes from',
    hBar: 'HOKUSAI · 1831',
    hReg: 'Registration',
    hRegS: 'Push the paper onto the marks. Miss, and the colour walks off.',
    hRegOk: 'Aligned',
    hRegGo: 'Press down',
    hBlue: 'The blue',
    hBlueS: 'The blue decides whether this wave is deep or bright.',
    hBlueGo: 'That one',
    hCarve: 'Carve',
    hCarveS: 'The claw: carve it, or not?',
    hCarveGo: 'Cut',
    hPress: 'Printing',
    hPressS: 'Rub the baren over and over. Where you miss, no ink.',
    hPressGo: 'Lift it',
    hPressLow: 'Rub more',
    hBlueAI: 'Indigo', hBlueAIs: 'Made at home. Warm, steady, costly.',
    hBlueBE: 'Prussian blue', hBlueBEs: 'The new blue from Nagasaki. Cold, bright.',
    hBlueSU: 'Ink + blue', hBlueSUs: 'Ink cut with blue. Nearly night.',
    hClaw: 'Carve the claws', hClawS: 'The wave grips the boats like a hand.',
    hPlain: 'Leave it blunt', hPlainS: 'It only falls. It does not grip.',
    hrTitle: 'In his seventy-first year he was still changing that wave.',
    hr1: 'Around 1831, Hokusai — then about seventy — began the Thirty-Six Views of Mount Fuji, signing himself “the old man mad about painting”.',
    hr2: 'In The Great Wave off Kanagawa the sea rises from the left, foam breaking into claws above three narrow boats, while Fuji sits in the gap, small as a full stop.',
    hr3: 'That blue is Prussian blue, a pigment that reached Nagasaki through trade in the 1820s: colder, brighter and cheaper than traditional indigo. Without it the wave would not be that blue.',
    hr4: 'The cut you just made, the colour you chose, the mottling your hands pressed in — none of that is in the museum’s copy. This one is yours.',
    hrEv: 'The order of carving, the fiction of a “thirty-seventh pull”, and your ink are reconstruction. A real ukiyo-e print was a division of labour between designer, carver and printer, not one night’s work by one hand.',
    artH: 'Another Set of Claws',
    artHS: 'Your pull · Edo 1831',
    history: 'The history',
    share: 'Save image',
    homeBtn: 'Home',
    saved: 'Kept in notebook',
    keep: 'Keep it',
    shareHint: 'Long-press the image to save.',
    close: 'Close',
    albumTitle: 'Notebook',
    albumSub: (n) => n + ' pages',
    scoreLine: (p, m) => p + ' / ' + m,
    cloudWord: 'cloud',
  },
};

export const t = (k, ...a) => {
  const table = T[S.lang] || T.zh;
  const v = table[k] != null ? table[k] : T.zh[k];
  return typeof v === 'function' ? v(...a) : (v == null ? k : v);
};

/* ================================================================= audio */

export const A = {
  ctx: null, master: null, noise: null, bgmTimer: 0, scrub: null,
  boot() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    try { this.ctx = new C(); } catch (e) { return; }
    this.master = this.ctx.createGain();
    this.master.gain.value = S.sound ? 0.9 : 0;
    this.master.connect(this.ctx.destination);
    const len = Math.floor(this.ctx.sampleRate * 2);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    this.startWind();
    this.startBgm();
  },
  setOn(on) {
    S.sound = on; save();
    if (this.master) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.1);
  },
  startWind() {
    const c = this.ctx;
    const src = c.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340; f.Q.value = 0.6;
    const g = c.createGain(); g.gain.value = 0.05;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start();
    const lfo = c.createOscillator(); lfo.frequency.value = 0.06;
    const lg = c.createGain(); lg.gain.value = 0.02;
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
  },
  startBgm() {
    const scale = [196, 220, 261.6, 293.7, 349.2, 392];
    let i = 0;
    const step = () => {
      if (!this.ctx || !S.sound) { this.bgmTimer = setTimeout(step, 4000); return; }
      const c = this.ctx;
      const f = scale[(i * 3 + (i % 2)) % scale.length];
      const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
      const g = c.createGain();
      const now = c.currentTime;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.026, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
      o.connect(g); g.connect(this.master);
      o.start(now); o.stop(now + 3.8);
      i++;
      this.bgmTimer = setTimeout(step, 2600 + Math.random() * 2400);
    };
    this.bgmTimer = setTimeout(step, 1600);
  },
  tone(freq, dur, type, gain, glide) {
    if (!this.ctx) return;
    const c = this.ctx, now = c.currentTime;
    const o = c.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, now + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain || 0.08, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(g); g.connect(this.master);
    o.start(now); o.stop(now + dur + 0.02);
  },
  noiseHit(dur, f, q, gain) {
    if (!this.ctx) return;
    const c = this.ctx, now = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noise;
    const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f; bf.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain || 0.1, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    s.connect(bf); bf.connect(g); g.connect(this.master);
    s.start(now); s.stop(now + dur + 0.02);
  },
  ink() { this.noiseHit(0.09, 1800, 1.2, 0.07); this.tone(320, 0.09, 'sine', 0.03, 180); },
  bell() { this.tone(660, 1.5, 'sine', 0.06); this.tone(990, 1.2, 'sine', 0.025); },
  gong() { this.tone(110, 2.6, 'sine', 0.09, 96); this.tone(165, 2.0, 'sine', 0.04); },
  paper() { this.noiseHit(0.16, 2600, 0.9, 0.06); },
  click() { this.tone(520, 0.06, 'square', 0.02); },
  startScrub() {
    if (!this.ctx || this.scrub) return;
    const c = this.ctx;
    const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
    this.scrub = { s, g };
  },
  scrubLevel(v) {
    if (!this.scrub) return;
    this.scrub.g.gain.setTargetAtTime(Math.min(0.12, v), this.ctx.currentTime, 0.05);
  },
  stopScrub() {
    if (!this.scrub) return;
    const sc = this.scrub;
    sc.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    setTimeout(() => { try { sc.s.stop(); } catch (e) {} }, 400);
    this.scrub = null;
  },
};

window.addEventListener('pointerdown', () => A.boot(), { once: true });

/* =============================================================== helpers */

let current = null;

// Every screen change mounts a new element. After it is in the tree we notify the shell,
// which uses it to keep a per-chapter "you were here" note for the home page's
// "continue journey" row. A shell that does not define the hook (the simulator, the
// self-tests) simply skips it.
export function mount(build) {
  const el = document.createElement('div');
  el.className = 'screen';
  build(el);
  view.appendChild(el);
  const prev = current;
  current = el;
  if (prev && prev !== el) {
    prev.classList.remove('on');
    prev.classList.add('out');
    setTimeout(() => { if (prev.parentNode) prev.parentNode.removeChild(prev); }, 420);
  }
  requestAnimationFrame(() => el.classList.add('on'));
  if (typeof window.__htProgress === 'function') { try { window.__htProgress(); } catch (e) { /* shell hook */ } }
  return el;
}

export function bar(el, title, opts) {
  const o = opts || {};
  const b = document.createElement('div');
  b.className = 'bar' + (o.dark ? ' dark' : '');
  b.innerHTML =
    '<button class="iconbtn" data-act="back" aria-label="' + t('back') + '">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<div class="center">' + title + '</div>' +
    '<button class="iconbtn" data-act="sound" aria-label="sound">' + (S.sound ? '♪' : '×') + '</button>';
  b.addEventListener('click', (ev) => {
    const a = ev.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'back') { A.click(); nav.home(); }
    if (a.dataset.act === 'sound') {
      A.boot(); A.setOn(!S.sound);
      a.textContent = S.sound ? '♪' : '×';
    }
  });
  el.insertBefore(b, el.firstChild);
  return b;
}

export function saveArtifact(canvas, meta) {
  let url = '';
  try {
    const c2 = document.createElement('canvas');
    c2.width = 620; c2.height = 826;
    c2.getContext('2d').drawImage(canvas, 0, 0, 620, 826);
    url = c2.toDataURL('image/jpeg', 0.82);
  } catch (e) { return null; }
  const item = {
    id: Date.now() + '-' + Math.floor(Math.random() * 999),
    ep: meta.ep, title: meta.title, sub: meta.sub, img: url, t: Date.now(),
  };
  S.album.unshift(item);
  if (S.album.length > 12) S.album.length = 12;
  S.seen[meta.ep] = true;
  save();
  return item;
}

export function showImage(src) {
  overlay.innerHTML =
    '<img src="' + src + '" alt="">' +
    '<div class="hint">' + t('shareHint') + '</div>' +
    '<div class="row"><button class="btn ghost sm" style="color:#eee2c9;border-color:rgba(238,226,201,.4)" data-close>' + t('close') + '</button></div>';
  overlay.classList.add('on');
  overlay.onclick = (e) => {
    if (e.target.closest('[data-close]') || e.target === overlay) {
      overlay.classList.remove('on');
      overlay.onclick = null;
    }
  };
}

export function downloadCanvas(canvas, name) {
  try {
    const a = document.createElement('a');
    a.download = name;
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(t('share'));
  } catch (e) {
    try { showImage(canvas.toDataURL('image/png')); } catch (e2) { /* tainted */ }
  }
}
