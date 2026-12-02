// 历史旅人 · 第四篇 — 蔡伦 · 百张纸 / Cai Lun · A Hundred Sheets, Luoyang c. 105 CE
//
// You are not inventing paper. Paper already exists and already has faults.
// You are an apprentice trying to make it cheap enough and steady enough to leave the workshop.
//
// 竹简/缣帛/旧纸 → 选料 → 捣浆 → 抄纸 → 压榨与揭纸 → 书吏试写 → 调整 → 百张纸 → 一条路

import { S, A, $, mount, bar, toast, saveArtifact, downloadCanvas, APP, nav, t } from './core.js';

export const CAILUN_YEAR = 105;
const BUDGET = 12;
const SLOTS = 10;
const POUND_CENTER = 0.58;

const MATS = [
  { id: 'bark', cost: 2, s: 1.00, f: 0.30, imp: 0.06, max: 10 },
  { id: 'hemp', cost: 2, s: 0.78, f: 0.92, imp: 0.05, max: 4 },
  { id: 'rag',  cost: 1, s: 0.52, f: 0.62, imp: 0.22, max: 10 },
  { id: 'net',  cost: 1, s: 0.80, f: 0.22, imp: 0.72, max: 10 },
];
const MAT = Object.fromEntries(MATS.map((m) => [m.id, m]));
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const unitWord = () => (S.lang === 'en' ? ' coins' : ' 钱');

/* ------------------------------------------------------------------ text */

const T = {
  zh: {
    title: '蔡伦 · 百张纸',
    sub: '洛阳，尚方工坊。纸已经有了，只是还不能用。',
    bar: '蔡伦 · 105',
    oHead: '先看看手里的东西',
    oLead: '把这三样都试一遍。',
    bBamboo: '竹简', bBambooH: '一捆一捆地写，一捆一捆地搬。',
    bSilk: '缣帛', bSilkH: '写是写得上，一匹抵得上几口人的口粮。',
    bOld: '旧纸', bOldH: '已经有了。可纤维不匀，一折就裂。',
    nBamboo: '<b>沉。</b>一箱简的份量，顶得上一个书童半天。抄错一个字，整片整片地重削。',
    nSilk: '<b>贵。</b>缣帛好用，但一匹帛值几百钱。宫里写一部书，能掏空半个库房。',
    nOld: '<b>糙。</b>纸是有的——麻头、破布早就有人试着捣过。可纤维粗细不一，墨落下去就往四处散。',
    oTask: '<b>蔡伦</b>：那就把它变成能用的东西。要写得上去，要做得出来，还要买得起。',
    oGo: '进工坊',
    rHead: '选料',
    rLead: '十份料，十二枚钱。至少用两种。',
    rSlots: (n) => n + ' / 10 份',
    rConfirm: '就这个配比',
    rPoor: '钱不够了。',
    rS: '强韧', rF: '细腻', rC: '成本',
    mBark: '树皮', mBarkH: '纤维最粗最硬。韧，但难捣，多了发粗。',
    mHemp: '麻头', mHempH: '纤维匀细，最好写。但库里只剩四份。',
    mRag: '破布', mRagH: '便宜，吸墨适中。不捣透就成窟窿。',
    mNet: '旧渔网', mNetH: '便宜，极韧。杂质最重，多了出孔洞。',
    sayOld: '老工匠：树皮压得住，麻头写得出。少掺那些乱七八糟的。',
    sayKid: '学童：破布渔网堆在墙角没人要，为什么不用？',
    sayMix: '混着来。老工匠和学童都不太满意。',
    sayOne: '一种料不算配比。再加一种。',
    sayZero: '至少挑两种。',
    pHead: '捣浆',
    pLead: '按住就捣。捣到合适就松手。',
    pHold: '按住，开始捣',
    pHolding: '捣…',
    pStopHint: '松手定粗细',
    pFine: '捣过头了。纤维断了，纸会软塌塌的。',
    pCoarse: '捣得不够。粗纤维还没散开，纸会涩。',
    pGood: '就这样。浆里摸不到硬块。',
    fHead: '抄纸',
    fLead: '按住帘子，从池底匀速提起。左右轻晃，让纤维散开。',
    fDrag: '按住，向上提',
    fThin: '太薄', fThick: '太厚', fEven: '均匀',
    fRetry: '重新抄一张',
    fAccept: '就这样',
    fPulp: '浆料用掉一份。',
    fNotLifted: '没提起来。',
    fUneven: '不匀。',
    fClean: '这张稳。',
    prHead: '压榨',
    prLead: '把水压出去。压轻了揭起来会塌，压重了纸面会压伤。',
    prBand: '压在这条带里',
    prHold: '按住在带内',
    prWait: '等水渗出来',
    prLift: '揭纸',
    prMoist: '水气',
    prBad: '压得太轻，水还太多。',
    prCrush: '压得太重，纤维被压伤了。',
    prGood: '干湿正好。',
    tHead: '书吏试写',
    tLead: '一位宫中书吏接了这张纸。',
    tSay: '书吏：我写两个字就知道了。',
    tBleed: '洇墨', tTorn: '破裂', tRough: '粗糙', tHole: '孔洞', tCostly: '成本过高',
    tGood: '好纸',
    tClean: '这张写得上。',
    aHead: '调整',
    aLead: '改配比，或者改手艺。',
    aCur: '你的配比',
    aUnit: '每份工本 ',
    aPound: '多捣一道',
    aPoundS: '纤维更细，纸会软一点。',
    aForm: '多晃两道',
    aFormS: '抄得更匀，多用一份浆。',
    aPress: '多压一遍',
    aPressS: '压得更干，纤维会紧一点。',
    aGo: '开造',
    bHead: '百张纸',
    bLead: '一张好不算数。三张一样，才算这百张立得住。',
    bStroke: (n) => '第 ' + n + ' 张',
    bGo: '抄这一张',
    bDone: (n) => n + ' / 3',
    bTable: '三张摊在案上。',
    cHead: '三张纸，三条路',
    cLead: '宫里只给你一次。',
    ch1: '呈上一张近乎完美的纸',
    ch1s: '让书吏先看看这纸能写到什么地步。',
    ch2: '制成稳定的一百张',
    ch2s: '不惊艳，但每一张都一样。',
    ch3: '制成买得起的一百张',
    ch3s: '粗一些，但县里的学舍也买得起。',
    artT: '百张纸',
    artS: '你的工坊手记 · 洛阳 105',
    origin: '这一刀的来历',
    rTitle: '他不是第一个做纸的人。',
    r1: '《后汉书》里写：「自古书契多编以竹简，其用缣帛者谓之为纸。缣贵而简重，并不便于人。」帛太贵，简太重，两样都不方便。',
    r2: '蔡伦用的是树皮、麻头、破布、旧渔网。他把这些废料捣成浆，抄成薄片，晾干。元兴元年（公元一〇五年）奏上去，皇帝赞许，从此天下都跟着用，叫它「蔡侯纸」。',
    r3: '但他不是从零把纸造出来的。更早的西汉墓里已经出过纸——放马滩、灞桥，都比蔡伦早一两百年。他的功劳是把它做成了能写、能做、能买的东西。',
    r4: '这一条比「发明」难得多。发明只需要一张，能用需要一百万张都一样。',
    r5: '后来他封了龙亭侯。再后来，旧宫里的一桩旧案追了上来，安帝要他到廷尉那里去。他洗了澡，换好衣服，喝了药。',
    evT: '史实边界',
    ev1: '竹简与缣帛的痛点、《后汉书》的那几句、公元一〇五年奏上，都有出处。但「学徒」这个身份、十份料十二枚钱、三下手的捣、抄、压，以及那位书吏，都是为了让工艺能被玩而造的。真实的造纸是几十道工序、几十个人的事。',
    gS: '强韧', gF: '细腻', gC: '可负担',
    gGrade: '评级',
    eSingle: '你把那张纸呈了上去。书吏写了两个字，没说话，又写了一个。',
    eStable: '一百张摊在案上，像一张。蔡伦捡起最上面和最下面那张，对着光看了看，放下。',
    eCheap: '一百张包成一捆，算下来一张不到三文钱。县学买了一捆，第二个月又来买。',
    eWeak: '可这纸还太软，一沾墨就散。蔡伦把它按在案上，没说好，也没说不好。',
    presented: '我交了什么',
    furnish: '配比',
    gradeLat: 'GRADE',
  },
  en: {
    title: 'Cai Lun · A Hundred Sheets',
    sub: 'Luoyang, the Shangfang workshop. Paper exists. It is not yet usable.',
    bar: 'CAI LUN · 105',
    oHead: 'Look at what you have',
    oLead: 'Try all three.',
    bBamboo: 'Bamboo slips', bBambooH: 'Written by the bundle, carried by the bundle.',
    bSilk: 'Silk', bSilkH: 'Takes ink beautifully. Costs a household’s food.',
    bOld: 'Old paper', bOldH: 'It exists. The fibres are uneven and it splits when folded.',
    nBamboo: '<b>Heavy.</b> A box of slips weighs as much as a boy’s half-day. One wrong stroke and you shave the whole strip back.',
    nSilk: '<b>Dear.</b> Silk writes well, but a bolt runs to hundreds of coins. One book for the palace can empty half a treasury.',
    nOld: '<b>Coarse.</b> Paper exists — people have pounded hemp and rags for years. But the fibres are uneven and the ink wanders.',
    oTask: '<b>Cai Lun</b>: Then make it into something usable. It must take ink, be made in numbers, and be affordable.',
    oGo: 'Enter the workshop',
    rHead: 'The furnish',
    rLead: 'Ten portions, twelve coins. At least two materials.',
    rSlots: (n) => n + ' / 10 portions',
    rConfirm: 'Use this furnish',
    rPoor: 'Not enough coin.',
    rS: 'Strength', rF: 'Fineness', rC: 'Cost',
    mBark: 'Mulberry bark', mBarkH: 'Coarsest, hardest fibre. Tough, but stubborn to pound; too much and it goes rough.',
    mHemp: 'Hemp ends', mHempH: 'Even and fine, the easiest to write on. Only four portions left in the store.',
    mRag: 'Old cloth', mRagH: 'Cheap, takes ink moderately. Pound it badly and you get holes.',
    mNet: 'Old fishing net', mNetH: 'Cheap and very tough. Heaviest in impurities; too much and the sheet riddles.',
    sayOld: 'The old craftsman: Bark holds it together, hemp lets it write. Leave out the rubbish.',
    sayKid: 'The boy: The rags and nets are piled in the corner and nobody wants them. Why not?',
    sayMix: 'Mixed. Neither the old man nor the boy is pleased.',
    sayOne: 'One material is not a furnish. Add another.',
    sayZero: 'Pick at least two.',
    pHead: 'Pounding',
    pLead: 'Hold to pound. Let go when it is right.',
    pHold: 'Hold to start',
    pHolding: 'Pounding…',
    pStopHint: 'Release to fix the fibre',
    pFine: 'Over-pounded. The fibres are cut, and the sheet will go limp.',
    pCoarse: 'Not enough. The coarse fibres never opened, and the sheet will be scratchy.',
    pGood: 'That is it. No hard lumps left in the pulp.',
    fHead: 'Forming',
    fLead: 'Press the mould, lift it evenly from the bottom. Sway a little so the fibres spread.',
    fDrag: 'Press and lift',
    fThin: 'Too thin', fThick: 'Too thick', fEven: 'Evenness',
    fRetry: 'Pull another',
    fAccept: 'Keep it',
    fPulp: 'One portion of pulp spent.',
    fNotLifted: 'You barely lifted it.',
    fUneven: 'Uneven.',
    fClean: 'Clean.',
    prHead: 'Pressing',
    prLead: 'Push the water out. Too light and it slumps when lifted; too hard and the surface is bruised.',
    prBand: 'Press inside the band',
    prHold: 'Hold inside the band',
    prWait: 'Let the water drain',
    prLift: 'Lift the sheet',
    prMoist: 'Water',
    prBad: 'Barely pressed. Far too wet.',
    prCrush: 'Too hard. The fibres are bruised.',
    prGood: 'Dry enough, not crushed.',
    tHead: 'The clerk writes',
    tLead: 'A palace clerk takes the sheet.',
    tSay: 'The clerk: Two characters and I will know.',
    tBleed: 'Ink bleeds', tTorn: 'Torn', tRough: 'Rough', tHole: 'Holes', tCostly: 'Too costly',
    tGood: 'Good paper',
    tClean: 'This one will take writing.',
    aHead: 'Adjust',
    aLead: 'Change the furnish, or change the work.',
    aCur: 'YOUR FURNISH',
    aUnit: 'unit cost ',
    aPound: 'Pound once more',
    aPoundS: 'Finer fibre; the sheet softens a little.',
    aForm: 'Sway twice more',
    aFormS: 'Better spread; costs one more portion.',
    aPress: 'Press again',
    aPressS: 'Drier sheet; slightly compresses the fibres.',
    aGo: 'Begin the run',
    bHead: 'A hundred sheets',
    bLead: 'One good sheet proves nothing. Three the same, and the batch holds.',
    bStroke: (n) => 'Sheet ' + n,
    bGo: 'Pull this one',
    bDone: (n) => n + ' / 3',
    bTable: 'Three on the table.',
    cHead: 'Three sheets, three roads',
    cLead: 'The palace gives you one.',
    ch1: 'Present one near-perfect sheet',
    ch1s: 'Let the clerk see how far this paper can go.',
    ch2: 'Make a steady hundred',
    ch2s: 'Nothing dazzling. Every sheet the same.',
    ch3: 'Make a hundred people can afford',
    ch3s: 'Coarser, but a county school can buy them.',
    artT: 'A Hundred Sheets',
    artS: 'Your workshop notebook · Luoyang 105',
    origin: 'Where this comes from',
    rTitle: 'He was not the first to make paper.',
    r1: 'The Book of the Later Han: “Since ancient times documents were bound on bamboo slips, and what was written on silk was called zhi. Silk was dear and slips were heavy; neither suited people.”',
    r2: 'Cai Lun used mulberry bark, hemp ends, old cloth and old fishing nets. He pounded them to pulp, formed thin sheets, dried them. In the first year of Yuanxing — 105 CE — he presented them. The emperor approved, everyone followed, and it was called Marquis Cai’s paper.',
    r3: 'But he did not invent paper from nothing. Paper has come out of earlier Western Han tombs — Fangmatan, Baqiao — a century or two before him. What he did was make it write, make it in numbers, and make it affordable.',
    r4: 'That is harder than inventing. Inventing needs one sheet. Being usable needs a million sheets that are all the same.',
    r5: 'He was later made Marquis of Longting. Later still an old case from the palace caught up with him, and the emperor summoned him before the judge. He bathed, dressed, and drank poison.',
    evT: 'Where the record ends',
    ev1: 'The complaints about silk and slips, the words from the Book of the Later Han, and the presentation in 105 CE are all sourced. The apprentice you play, the ten portions and twelve coins, the three-step pound, pull and press, and the clerk are reconstruction so the craft can be played. Real papermaking was dozens of steps and dozens of hands.',
    gS: 'Strength', gF: 'Fineness', gC: 'Affordability',
    gGrade: 'Grade',
    eSingle: 'You presented the sheet. The clerk wrote two characters, said nothing, and wrote a third.',
    eStable: 'A hundred sheets on the table looked like one. Cai Lun took the top and the bottom, held them to the light, and set them down.',
    eCheap: 'A hundred sheets bundled, under three coins apiece. The county school bought a bundle, and came back the next month.',
    eWeak: 'But the paper is still limp and the ink runs. Cai Lun pressed it to the table and said neither yes nor no.',
    presented: 'WHAT I PRESENTED',
    furnish: 'FURNISH',
    gradeLat: 'GRADE',
  },
};

export const caiText = (k, ...a) => {
  const tab = T[S.lang] || T.zh;
  const v = tab[k] != null ? tab[k] : T.zh[k];
  return typeof v === 'function' ? v(...a) : (v == null ? k : v);
};
const z = caiText;
const matName = (id) => z('m' + id[0].toUpperCase() + id.slice(1));
const matHint = (id) => z('m' + id[0].toUpperCase() + id.slice(1) + 'H');

/* ------------------------------------------------------------- the model */

function evalRecipe(r) {
  let n = 0, cost = 0, s = 0, f = 0, imp = 0, kinds = 0;
  for (const m of MATS) {
    const c = r[m.id] || 0;
    if (c > 0) kinds += 1;
    n += c; cost += c * m.cost; s += c * m.s; f += c * m.f; imp += c * m.imp;
  }
  if (!n) return null;
  const unit = cost / n;
  return {
    n, cost, kinds,
    S: s / n, F: f / n, imp: imp / n,
    cheap: clamp01((2.0 - unit) / 1.0),
    unit,
  };
}

function makeSheet(R, ps, over, form, press, timing) {
  const even = form.even, thick = form.thick;
  const strength = clamp01(0.30 + 0.60 * R.S + 0.22 * (ps * 0.55 + press * 0.45)
    - 0.42 * over - 0.30 * R.imp * (1 - even) - 0.26 * (1 - timing));
  const writable = clamp01(0.20 + 0.62 * R.F + 0.26 * ps - 0.30 * R.imp * (0.5 + 0.5 * (1 - even))
    - 0.34 * Math.abs(thick - 0.5) * 2);
  const holey = (thick < 0.30 ? 0.45 : 0) + R.imp * 0.5 + (1 - even) * 0.45 > 0.62;
  return {
    R, ps, over, even, thick, press, timing,
    strength, writable, holey,
    bleed: writable < 0.55,
    torn: strength < 0.46 || timing < 0.34,
    rough: ps < 0.45,
    costly: R.cheap < 0.35,
  };
}

const quality = (sh) => clamp01(0.45 * sh.strength + 0.55 * sh.writable) * (sh.holey ? 0.72 : 1) * (sh.torn ? 0.6 : 1);

function symptoms(sh) {
  const out = [];
  if (sh.bleed) out.push('tBleed');
  if (sh.torn) out.push('tTorn');
  if (sh.rough) out.push('tRough');
  if (sh.holey) out.push('tHole');
  if (sh.costly) out.push('tCostly');
  return out;
}

/* ----------------------------------------------------------- draw helpers */

function paperBase(ctx, W, H, tone) {
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, tone || '#f1e7d0');
  g.addColorStop(0.5, '#ebe0c4');
  g.addColorStop(1, '#ddcfae');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function fibreField(ctx, W, H, n, rnd, alpha) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * H;
    const len = 2 + rnd() * 9;
    const a = (rnd() - 0.5) * 0.5;
    ctx.strokeStyle = rnd() > 0.5
      ? 'rgba(120,100,68,' + (alpha || 0.05) + ')'
      : 'rgba(255,252,242,' + ((alpha || 0.05) * 6) + ')';
    ctx.lineWidth = 0.5 + rnd() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
}

function drawSheetCanvas(canvas, sh, opts) {
  const o = opts || {};
  const W = canvas.width, H = canvas.height;
  const x = canvas.getContext('2d');
  let seed = 1000 + Math.round(sh.strength * 100 + sh.writable * 100 + sh.even * 37);
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  x.clearRect(0, 0, W, H);
  paperBase(x, W, H, sh.holey ? '#e6dcc4' : '#f1e7d0');

  if (sh.thick > 0.55) {
    x.fillStyle = 'rgba(190,178,150,' + clamp01((sh.thick - 0.55) * 1.4) + ')';
    x.fillRect(0, 0, W, H);
  }
  if (sh.thick < 0.42) {
    x.fillStyle = 'rgba(255,252,240,' + clamp01((0.42 - sh.thick) * 1.6) + ')';
    x.fillRect(0, 0, W, H);
  }

  const clouds = Math.round((1 - sh.even) * 16);
  for (let i = 0; i < clouds; i++) {
    const cx = rnd() * W, cy = rnd() * H, r = 20 + rnd() * W * 0.2;
    const rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    rg.addColorStop(0, 'rgba(160,142,108,' + (0.08 + rnd() * 0.1) + ')');
    rg.addColorStop(1, 'rgba(160,142,108,0)');
    x.fillStyle = rg; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
  }

  fibreField(x, W, H, Math.round(160 + sh.ps * 260), rnd, sh.rough ? 0.16 : 0.055);

  if (sh.holey) {
    const hn = 3 + Math.round((1 - sh.even) * 6);
    for (let i = 0; i < hn; i++) {
      const cx = W * (0.12 + rnd() * 0.76), cy = H * (0.12 + rnd() * 0.76), r = 2 + rnd() * 6;
      x.beginPath(); x.arc(cx, cy, r, 0, 7);
      x.fillStyle = 'rgba(60,52,40,.55)'; x.fill();
      x.strokeStyle = 'rgba(120,104,76,.5)'; x.lineWidth = 1; x.stroke();
    }
  }

  if (o.ink) {
    x.save();
    x.translate(W * 0.5, H * 0.5);
    const s = Math.min(W, H) / 300;
    x.strokeStyle = 'rgba(28,24,20,' + (sh.bleed ? 0.55 : 0.86) + ')';
    x.lineWidth = 7 * s;
    x.lineCap = 'round';
    x.lineJoin = 'round';
    if (sh.bleed && 'filter' in x) x.filter = 'blur(' + (3 * s) + 'px)';
    x.beginPath();
    x.moveTo(-70 * s, -50 * s);
    x.bezierCurveTo(-40 * s, -46 * s, -10 * s, -42 * s, 20 * s, -48 * s);
    x.stroke();
    x.beginPath();
    x.moveTo(10 * s, -52 * s);
    x.bezierCurveTo(-6 * s, -10 * s, -16 * s, 14 * s, -40 * s, 46 * s);
    x.stroke();
    x.beginPath();
    x.bezierCurveTo(-30 * s, 20 * s, 10 * s, 18 * s, 44 * s, 26 * s);
    x.bezierCurveTo(58 * s, 30 * s, 66 * s, 40 * s, 64 * s, 52 * s);
    x.stroke();
    if ('filter' in x) x.filter = 'none';
    if (sh.rough) {
      x.strokeStyle = 'rgba(241,231,208,.7)';
      x.lineWidth = 2 * s;
      for (let i = 0; i < 9; i++) {
        const y = -40 * s + rnd() * 84 * s;
        x.beginPath(); x.moveTo(-60 * s, y); x.lineTo(46 * s, y + (rnd() - 0.5) * 6 * s); x.stroke();
      }
    }
    x.restore();
  }

  if (sh.torn) {
    x.save();
    x.strokeStyle = 'rgba(241,231,208,1)';
    x.lineWidth = 6;
    x.beginPath();
    let yy = 0;
    x.moveTo(W * 0.72, 0);
    while (yy < H) { yy += 18; x.lineTo(W * 0.72 + Math.sin(yy * 0.09) * 12, yy); }
    x.stroke();
    x.strokeStyle = 'rgba(150,130,98,.35)'; x.lineWidth = 1.2; x.stroke();
    x.restore();
  }

  x.strokeStyle = 'rgba(120,102,74,.22)';
  x.lineWidth = 1;
  x.strokeRect(0.5, 0.5, W - 1, H - 1);
  return canvas;
}

/* --------------------------------------------------------------- objects */

function drawObj(c, kind) {
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.clearRect(0, 0, W, H);
  x.save();
  x.translate(W / 2, H / 2);
  const s = Math.min(W / 140, H / 90);
  if (kind === 'bamboo') {
    for (let i = 0; i < 7; i++) {
      const dx = (i - 3) * 10 * s;
      x.fillStyle = '#8a6a3e';
      x.fillRect(dx - 4 * s, -32 * s, 8 * s, 64 * s);
      x.fillStyle = 'rgba(0,0,0,.22)';
      x.fillRect(dx - 4 * s, -4 * s, 8 * s, 2 * s);
      x.fillStyle = 'rgba(40,30,16,.5)';
      x.fillRect(dx - 2.6 * s, -26 * s, 1.4 * s, 22 * s);
    }
    x.strokeStyle = 'rgba(201,162,75,.5)'; x.lineWidth = 2 * s;
    x.beginPath(); x.moveTo(-42 * s, 22 * s); x.lineTo(42 * s, 22 * s); x.stroke();
  } else if (kind === 'silk') {
    const g = x.createLinearGradient(-30 * s, -30 * s, 30 * s, 30 * s);
    g.addColorStop(0, '#efe2c4'); g.addColorStop(0.5, '#f7efdb'); g.addColorStop(1, '#d8c7a1');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(-34 * s, -26 * s); x.bezierCurveTo(-10 * s, -34 * s, 12 * s, -20 * s, 34 * s, -28 * s);
    x.lineTo(34 * s, 26 * s); x.bezierCurveTo(10 * s, 34 * s, -12 * s, 20 * s, -34 * s, 28 * s);
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(160,140,100,.4)'; x.lineWidth = 1; x.stroke();
  } else {
    x.fillStyle = '#e9dcbe';
    x.beginPath();
    let a = 0;
    x.moveTo(-32 * s, -30 * s);
    for (let i = 0; i <= 12; i++) { a = i / 12; x.lineTo(-32 * s + a * 64 * s, -30 * s + Math.sin(i * 2.1) * 1.5 * s); }
    for (let i = 0; i <= 12; i++) { a = i / 12; x.lineTo(32 * s - a * 64 * s, 30 * s + Math.sin(i * 1.7) * 1.5 * s); }
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(120,102,74,.3)'; x.lineWidth = 1; x.stroke();
    x.strokeStyle = 'rgba(60,50,34,.5)'; x.lineWidth = 1.6 * s;
    x.beginPath(); x.moveTo(-30 * s, -2 * s); x.lineTo(26 * s, -4 * s); x.stroke();
    x.beginPath(); x.moveTo(-6 * s, -24 * s); x.lineTo(-8 * s, 24 * s); x.stroke();
  }
  x.restore();
}

// roundRect is recent; fall back to a plain rect so the mallet never breaks a screen.
function rrect(x, px, py, w, h, r) {
  if (typeof x.roundRect === 'function') { x.beginPath(); x.roundRect(px, py, w, h, r); return; }
  x.beginPath();
  x.moveTo(px + r, py); x.lineTo(px + w - r, py); x.quadraticCurveTo(px + w, py, px + w, py + r);
  x.lineTo(px + w, py + h - r); x.quadraticCurveTo(px + w, py + h, px + w - r, py + h);
  x.lineTo(px + r, py + h); x.quadraticCurveTo(px, py + h, px, py + h - r);
  x.lineTo(px, py + r); x.quadraticCurveTo(px, py, px + r, py);
  x.closePath();
}

/* ---------------------------------------------------------------- episode */

export function startCaiLun() {
  APP.screen = 'cailun';
  const st = {
    stage: 'opening',
    seen: { bamboo: false, silk: false, old: false },
    recipe: { bark: 0, hemp: 0, rag: 0, net: 0 },
    coins: BUDGET,
    ps: 0, over: 0,
    form: { even: 0, thick: 0.5 },
    press: 0, timing: 0,
    sheet: null, R: null,
    boost: null,
    pulls: [],
    choice: null,
    value: 0,
    grade: '丙',
  };

  opening();

  /* ------------------------------------------------------------ opening */
  function opening() {
    st.stage = 'opening';
    const noteFor = { bamboo: 'nBamboo', silk: 'nSilk', old: 'nOld' };
    const names = ['Bamboo', 'Silk', 'Old'];
    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">LUOYANG · c. 105 CE</div>' +
        '<h2 class="cl-t">' + z('title') + '</h2><p class="cl-p">' + z('sub') + '</p></div>' +
        '<div class="objrow">' +
          ['bamboo', 'silk', 'old'].map((k, i) =>
            '<button class="obj" data-k="' + k + '"><canvas width="150" height="90"></canvas>' +
            '<b>' + z('b' + names[i]) + '</b><i>' + z('b' + names[i] + 'H') + '</i></button>').join('') +
        '</div>' +
        '<div class="cl-note" id="note">' + z('oLead') + '</div>' +
        '<div class="grow"></div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('oGo') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });

    el.querySelectorAll('.obj').forEach((b) => {
      drawObj($('canvas', b), b.dataset.k);
      b.addEventListener('click', () => {
        A.click();
        b.classList.add('on');
        st.seen[b.dataset.k] = true;
        $('#note', el).innerHTML = z(noteFor[b.dataset.k]);
        if (st.seen.bamboo && st.seen.silk && st.seen.old) {
          setTimeout(() => {
            if (!el.isConnected) return;
            A.gong();
            $('#note', el).innerHTML = z('oTask');
            const go = $('#go', el);
            if (go) go.disabled = false;
          }, 700);
        }
      });
    });
    $('#go', el).addEventListener('click', () => { A.paper(); recipe(); });

    APP.driver = {
      opening: (a) => {
        const k = a && a.object;
        if (['bamboo', 'silk', 'old'].includes(k)) {
          st.seen[k] = true;
          if (st.seen.bamboo && st.seen.silk && st.seen.old) recipe();
        } else recipe();
      },
    };
  }

  /* ------------------------------------------------------------- recipe */
  function recipe() {
    st.stage = 'recipe';
    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('rHead') + '</h2><p class="cl-p">' + z('rLead') + '</p></div>' +
        '<div class="slotbar" id="slots"></div>' +
        '<div class="coins"><div><b id="cn">12</b><span id="cnl"></span></div>' +
          '<span id="sll"></span></div>' +
        '<div class="matlist" id="mats">' +
          MATS.map((m) =>
            '<button class="mat" data-id="' + m.id + '">' +
            '<canvas class="icon" width="60" height="60" data-i="' + m.id + '"></canvas>' +
            '<div class="info"><b>' + matName(m.id) + '</b><i>' + matHint(m.id) + '</i></div>' +
            '<span class="cost">' + (m.cost === 1 ? (S.lang === 'en' ? '1' : '一文') : (S.lang === 'en' ? '2' : '二文')) + '</span>' +
            '<span class="cnt" data-c="' + m.id + '">0</span></button>').join('') +
        '</div>' +
        '<div class="meters">' +
          '<div class="mrow s"><span>' + z('rS') + '</span><div class="mtr"><i id="ms"></i></div></div>' +
          '<div class="mrow f"><span>' + z('rF') + '</span><div class="mtr"><i id="mf"></i></div></div>' +
          '<div class="mrow c"><span>' + z('rC') + '</span><div class="mtr"><i id="mc"></i></div></div>' +
        '</div>' +
        '<div class="cl-say" id="say"></div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('rConfirm') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });

    const slotsEl = $('#slots', el), cnEl = $('#cn', el), cnlEl = $('#cnl', el), sllEl = $('#sll', el);
    const ms = $('#ms', el), mf = $('#mf', el), mc = $('#mc', el), sayEl = $('#say', el), go = $('#go', el);

    const tone = { bark: '#6b5227', hemp: '#b8a878', rag: '#8fa1a8', net: '#5d6f63' };
    el.querySelectorAll('.mat canvas').forEach((c) => {
      const id = c.dataset.i;
      const x = c.getContext('2d');
      x.clearRect(0, 0, 60, 60);
      x.beginPath(); x.arc(30, 30, 26, 0, 7);
      x.fillStyle = tone[id]; x.fill();
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.2;
      if (id === 'net') {
        for (let i = -3; i <= 3; i++) {
          x.beginPath(); x.moveTo(12 + i * 8, 8); x.lineTo(48 + i * 8, 52); x.stroke();
          x.beginPath(); x.moveTo(48 + i * 8, 8); x.lineTo(12 + i * 8, 52); x.stroke();
        }
      } else {
        for (let i = 0; i < 7; i++) {
          x.beginPath();
          x.moveTo(10 + i * 3, 14 + i * 4);
          x.quadraticCurveTo(30, 26 + i * 2, 50 - i * 2, 44 - i * 3);
          x.stroke();
        }
      }
    });

    function render() {
      const R = evalRecipe(st.recipe);
      const n = R ? R.n : 0;
      let sh = '';
      for (let i = 0; i < SLOTS; i++) {
        let label = '';
        if (R && i < n) {
          let acc = 0;
          for (const m of MATS) {
            acc += st.recipe[m.id] || 0;
            if (i < acc) { label = matName(m.id).slice(0, 1); break; }
          }
        }
        sh += '<i class="' + (i < n ? 'f' : '') + '"><span>' + label + '</span></i>';
      }
      slotsEl.innerHTML = sh;
      cnEl.textContent = st.coins;
      cnlEl.textContent = unitWord();
      sllEl.textContent = z('rSlots', n);
      el.querySelectorAll('[data-c]').forEach((c) => { c.textContent = st.recipe[c.dataset.c] || 0; });
      el.querySelectorAll('.mat').forEach((b) => {
        const m = MAT[b.dataset.id];
        const full = (st.recipe[b.dataset.id] || 0) >= m.max;
        b.classList.toggle('out', full || st.coins < m.cost || n >= SLOTS);
      });

      if (R) {
        ms.style.width = (R.S * 100).toFixed(0) + '%';
        mf.style.width = (R.F * 100).toFixed(0) + '%';
        mc.style.width = (R.cheap * 100).toFixed(0) + '%';
      } else {
        ms.style.width = mf.style.width = mc.style.width = '0%';
      }

      const ok = R && R.kinds >= 2 && R.n >= 2;
      go.disabled = !ok;
      if (!R || R.n === 0) sayEl.innerHTML = '<b>' + z('sayZero') + '</b>';
      else if (!ok) sayEl.innerHTML = z('sayOne');
      else if (R.S > 0.85) sayEl.innerHTML = z('sayOld');
      else if (R.cheap > 0.8) sayEl.innerHTML = z('sayKid');
      else sayEl.innerHTML = z('sayMix');
    }

    el.querySelectorAll('.mat').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.id, m = MAT[id];
        const R = evalRecipe(st.recipe);
        const n = R ? R.n : 0;
        const cur = st.recipe[id] || 0;
        if (cur >= m.max) { toast(S.lang === 'en' ? 'Supply is limited.' : '库里就这么多。'); return; }
        if (n >= SLOTS) { toast(S.lang === 'en' ? 'Ten portions only.' : '只有十份。'); return; }
        if (st.coins < m.cost) { toast(z('rPoor')); return; }
        st.recipe[id] = cur + 1;
        st.coins -= m.cost;
        A.paper();
        render();
      });
      b.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const id = b.dataset.id;
        if ((st.recipe[id] || 0) > 0) {
          st.recipe[id] -= 1;
          st.coins += MAT[id].cost;
          A.click();
          render();
        }
      });
    });

    render();
    go.addEventListener('click', () => { A.click(); pound(); });

    APP.driver = {
      recipe: (a) => {
        if (a && a.recipe) {
          st.recipe = Object.assign({ bark: 0, hemp: 0, rag: 0, net: 0 }, a.recipe);
          st.coins = BUDGET - evalRecipe(st.recipe).cost;
        }
        pound();
      },
    };
  }

  /* -------------------------------------------------------------- pound */
  function pound() {
    st.stage = 'pound';
    const R = evalRecipe(st.recipe);
    const halfW = Math.max(0.06, 0.17 - 0.10 * R.imp);
    let pos = 0, holding = false, raf = 0, last = 0, done = false;

    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('pHead') + '</h2><p class="cl-p">' + z('pLead') + '</p></div>' +
        '<div class="gauge"><div class="track"></div>' +
          '<div class="zone" style="left:' + ((POUND_CENTER - halfW) * 100).toFixed(1) + '%;width:' + (halfW * 200).toFixed(1) + '%"></div>' +
          '<div class="needle" id="nd" style="left:0%"></div>' +
          '<div class="tick" style="left:2%">' + (S.lang === 'en' ? 'coarse' : '粗') + '</div>' +
          '<div class="tick" style="right:2%">' + (S.lang === 'en' ? 'cut' : '断') + '</div>' +
        '</div>' +
        '<div class="poundpad" id="pad"><div><canvas id="mal" width="150" height="150"></canvas>' +
          '<div class="lbl" id="lbl">' + z('pHold') + '</div></div></div>' +
        '<div class="zh-cue" id="cue">' + z('pStopHint') + '</div>' +
        '<div class="grow"></div>';
      bar(root, z('bar'), { dark: true });
    });

    const nd = $('#nd', el), pad = $('#pad', el), lbl = $('#lbl', el), cue = $('#cue', el);
    const mal = $('#mal', el);

    function drawMallet(swing) {
      const x = mal.getContext('2d');
      x.clearRect(0, 0, 150, 150);
      x.save();
      x.translate(75, 78 + swing * 12);
      x.rotate(-0.5 + swing * 0.5);
      x.fillStyle = '#8a6a3e';
      x.fillRect(-6, -10, 12, 66);
      x.fillStyle = '#5c452a';
      rrect(x, -30, -40, 60, 36, 6); x.fill();
      x.fillStyle = 'rgba(255,255,255,.14)';
      rrect(x, -30, -40, 60, 10, 5); x.fill();
      x.restore();
    }
    drawMallet(0);

    function paint() {
      nd.style.left = (pos * 100).toFixed(1) + '%';
      pad.classList.toggle('hit', Math.abs(pos - POUND_CENTER) <= halfW);
    }

    function step(ts) {
      if (!el.isConnected || done) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts;
      if (holding) {
        pos = Math.min(1, pos + dt * 0.62);
        paint();
        drawMallet(Math.abs(Math.sin(ts / 90)) * 0.9);
        if (pos >= 1) { release(); return; }
      }
      raf = requestAnimationFrame(step);
    }

    function press() {
      if (done) return;
      holding = true;
      lbl.textContent = z('pHolding');
      A.tone(110, 0.06, 'square', 0.03);
      last = 0;
      if (!raf) raf = requestAnimationFrame(step);
    }
    function release() {
      if (!holding) return;
      holding = false;
      done = true;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      finish();
    }

    function finish() {
      const d = Math.abs(pos - POUND_CENTER);
      st.ps = clamp01(1 - d / (halfW * 2.2));
      st.over = clamp01((pos - (POUND_CENTER + halfW)) * 1.1);
      A.noiseHit(0.12, 600, 1.1, 0.08);
      if (d <= halfW) { cue.textContent = z('pGood'); A.bell(); }
      else if (pos > POUND_CENTER) { cue.textContent = z('pFine'); toast(z('pFine')); }
      else { cue.textContent = z('pCoarse'); toast(z('pCoarse')); }
      setTimeout(() => { if (el.isConnected) form(); }, d <= halfW ? 900 : 1300);
    }

    pad.addEventListener('pointerdown', (e) => { try { pad.setPointerCapture(e.pointerId); } catch (err) {} press(); });
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);

    APP.driver = {
      pound: (a) => {
        pos = clamp01(a && Number.isFinite(a.pos) ? a.pos : POUND_CENTER);
        paint();
        finish();
      },
    };

    paint();
  }

  /* --------------------------------------------------------------- form */
  function form() {
    st.stage = 'form';
    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('fHead') + '</h2><p class="cl-p">' + z('fLead') + '</p></div>' +
        '<div class="vatwrap"><div class="vat" id="vat"><canvas id="vc" width="320" height="340"></canvas>' +
          '<div class="liftlbl" id="ll">' + z('fDrag') + '</div></div></div>' +
        '<div class="qmeters">' +
          '<div class="qm"><span>' + z('fThick') + '</span><div class="mtr"><i id="qt"></i></div></div>' +
          '<div class="qm"><span>' + z('fEven') + '</span><div class="mtr"><i id="qe"></i></div></div>' +
        '</div>' +
        '<div class="footpad" id="fb"><div class="zh-cue" id="cue">' + z('fDrag') + '</div></div>';
      bar(root, z('bar'), { dark: true });
    });

    const cvs = $('#vc', el), vat = $('#vat', el), ll = $('#ll', el), cue = $('#cue', el);
    const qt = $('#qt', el), qe = $('#qe', el), fb = $('#fb', el);
    const x = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;

    let prog = 0, dragging = false, startT = 0, lastX = 0, sway = 0, lastDir = 0;
    let speeds = [], lastY = 0, lastTs = 0, liveEven = 0, liveThick = 0.2;
    let finished = false;

    function draw() {
      x.clearRect(0, 0, W, H);
      x.fillStyle = '#14100b';
      x.fillRect(20, 40, W - 40, H - 80);
      x.strokeStyle = 'rgba(201,162,75,.22)';
      x.lineWidth = 2;
      x.strokeRect(20, 40, W - 40, H - 80);

      const pv = H - 60;
      const lg = x.createLinearGradient(0, 120, 0, pv);
      lg.addColorStop(0, 'rgba(150,145,120,.30)');
      lg.addColorStop(1, 'rgba(120,115,92,.62)');
      x.fillStyle = lg;
      x.fillRect(24, 120, W - 48, pv - 120);
      for (let i = 0; i < 40; i++) {
        const px = 30 + ((i * 71) % (W - 60));
        const py = 126 + ((i * 53) % (pv - 132));
        x.fillStyle = 'rgba(220,215,190,.16)';
        x.beginPath(); x.arc(px, py, 1.6, 0, 7); x.fill();
      }

      const fy = pv - prog * (pv - 132);
      const fh = 74;
      x.save();
      x.globalAlpha = 0.95;
      const sg = x.createLinearGradient(0, fy - fh, 0, fy);
      const thickTone = liveThick > 0.55 ? 0.86 : liveThick < 0.3 ? 0.55 : 0.72;
      sg.addColorStop(0, 'rgba(238,230,210,' + thickTone + ')');
      sg.addColorStop(1, 'rgba(214,204,180,' + thickTone + ')');
      x.fillStyle = sg;
      x.fillRect(34, fy - fh, W - 68, fh);
      const streaks = Math.round(26 + (1 - liveEven) * 40);
      for (let i = 0; i < streaks; i++) {
        const yy = fy - fh + ((i * 37) % fh);
        x.strokeStyle = 'rgba(140,124,94,' + (0.05 + (1 - liveEven) * 0.16) + ')';
        x.lineWidth = 1 + ((i % 3) * 0.5);
        x.beginPath();
        x.moveTo(36, yy);
        x.lineTo(W - 36, yy + Math.sin(i * 1.9) * 2);
        x.stroke();
      }
      x.strokeStyle = 'rgba(138,106,62,.95)';
      x.lineWidth = 5;
      x.strokeRect(34, fy - fh, W - 68, fh);
      x.restore();

      x.strokeStyle = 'rgba(226,192,122,.35)';
      x.lineWidth = 1;
      x.beginPath(); x.moveTo(24, fy); x.lineTo(W - 24, fy); x.stroke();

      qt.style.width = (liveThick * 100).toFixed(0) + '%';
      qe.style.width = (liveEven * 100).toFixed(0) + '%';
    }

    vat.addEventListener('pointerdown', (e) => {
      if (finished) return;
      const r = vat.getBoundingClientRect();
      dragging = true;
      lastX = e.clientX;
      lastY = (e.clientY - r.top) / r.height;
      startT = performance.now();
      lastTs = startT;
      speeds = [];
      sway = 0;
      lastDir = 0;
      prog = 0;
      try { vat.setPointerCapture(e.pointerId); } catch (err) {}
      A.startScrub();
      cue.textContent = z('fDrag');
    });

    vat.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const r = vat.getBoundingClientRect();
      const ny = (e.clientY - r.top) / r.height;
      const now = performance.now();
      const dt = Math.max(8, now - lastTs);
      lastTs = now;

      prog = clamp01(prog + Math.max(0, lastY - ny) * 1.55);
      const inst = Math.max(0, lastY - ny) * 1.55 / (dt / 1000);
      if (inst > 0.001) speeds.push(inst);
      lastY = ny;

      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 2) {
        const dir = Math.sign(dx);
        if (lastDir && dir !== lastDir) sway += 1;
        lastDir = dir;
      }
      lastX = e.clientX;

      liveThick = clamp01(0.14 + (now - startT) / 2400 * 0.82);
      const vEven = speeds.length > 3
        ? clamp01(1 - (Math.max(...speeds) - Math.min(...speeds)) / (Math.max(...speeds) + 0.001) * 0.9)
        : 0.55;
      const hEven = clamp01(1 - Math.abs(sway - 3) / 5);
      liveEven = clamp01(0.62 * vEven + 0.38 * hEven) * clamp01(prog * 1.3);
      A.scrubLevel(0.03 + Math.abs(dx) / 600);
      draw();
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      A.stopScrub();
      if (finished) return;
      finished = true;
      const ok = prog >= 0.85;
      st.form = {
        even: ok ? liveEven : clamp01(liveEven * 0.5),
        thick: ok ? liveThick : clamp01(liveThick * 0.6),
      };
      const bad = !ok || st.form.even < 0.45 || st.form.thick < 0.28 || st.form.thick > 0.74;
      if (!ok) cue.textContent = z('fNotLifted');
      else if (bad) cue.textContent = st.form.thick < 0.3 ? z('fThin') : st.form.thick > 0.72 ? z('fThick') : z('fUneven');
      else cue.textContent = z('fClean');
      finishPanel(bad);
    }
    vat.addEventListener('pointerup', endDrag);
    vat.addEventListener('pointercancel', endDrag);

    function finishPanel(bad) {
      if (!bad) {
        setTimeout(() => { if (el.isConnected) pressStage(); }, 700);
        return;
      }
      fb.innerHTML =
        '<div style="display:flex;gap:10px">' +
          '<button class="btn ghost sm" id="retry" style="border-color:rgba(238,226,201,.35);color:var(--paper)">' + z('fRetry') + '</button>' +
          '<button class="btn gold sm" id="keep">' + z('fAccept') + '</button>' +
        '</div>';
      $('#retry', fb).addEventListener('click', () => {
        if (st.coins <= 0) { toast(z('rPoor')); return; }
        st.coins -= 1;
        toast(z('fPulp'));
        form();
      });
      $('#keep', fb).addEventListener('click', () => pressStage());
    }

    draw();
    ll.textContent = z('fDrag');

    APP.driver = {
      form: (a) => {
        prog = 1;
        st.form = {
          even: clamp01(a && Number.isFinite(a.even) ? a.even : 0.85),
          thick: clamp01(a && Number.isFinite(a.thick) ? a.thick : 0.52),
        };
        finished = true;
        pressStage();
      },
    };
  }

  /* -------------------------------------------------------------- press */
  function pressStage() {
    st.stage = 'press';
    let force = 0, dragging = false, sy = 0, locked = false;
    let moist = 1, running = false, t0 = 0, raf = 0, lifted = false;
    const LO = 0.52, HI = 0.74;

    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('prHead') + '</h2><p class="cl-p">' + z('prLead') + '</p></div>' +
        '<div class="presswrap"><div class="pband" id="band">' +
          '<div class="okzone" style="left:' + (LO * 100) + '%;width:' + ((HI - LO) * 100) + '%"></div>' +
          '<div class="mark" id="mk" style="left:0%"></div>' +
          '<div class="lbl">' + z('prBand') + '</div></div></div>' +
        '<div class="cpresspad" id="pad"><canvas id="pc" width="300" height="220"></canvas></div>' +
        '<div class="moist"><span>' + z('prMoist') + '</span><div class="mtr"><i id="mb"></i></div></div>' +
        '<div class="liftrow"><button class="btn gold" id="lift" disabled>' + z('prLift') + '</button></div>' +
        '<div class="footpad" style="padding-top:6px"><div class="zh-cue" id="cue">' + z('prHold') + '</div></div>';
      bar(root, z('bar'), { dark: true });
    });

    const mk = $('#mk', el), pad = $('#pad', el);
    const pc = $('#pc', el), mb = $('#mb', el), lift = $('#lift', el), cue = $('#cue', el);

    function drawPress() {
      const x = pc.getContext('2d');
      const W = pc.width, H = pc.height;
      x.clearRect(0, 0, W, H);
      x.fillStyle = 'rgba(0,0,0,.25)';
      x.fillRect(0, 0, W, H);
      x.fillStyle = '#cdbf9d';
      x.fillRect(50, 130, 200, 46);
      x.fillStyle = 'rgba(160,142,108,.5)';
      x.fillRect(50, 130, 200, 8);
      const py = 40 + force * 40;
      x.fillStyle = '#4b4029';
      x.fillRect(40, py, 220, 22);
      x.fillStyle = 'rgba(226,192,122,.35)';
      x.fillRect(40, py, 220, 4);
      const w = (1 - moist) * 200;
      x.fillStyle = 'rgba(120,150,168,.45)';
      x.fillRect(48, 180, w, 4);
      for (let i = 0; i < 6; i++) {
        const dx = 56 + i * 32;
        const dy = 186 + (i % 3) * 4 * (1 - moist);
        x.fillStyle = 'rgba(140,170,188,.5)';
        x.beginPath(); x.arc(dx, dy, 1.8, 0, 7); x.fill();
      }
    }

    function paintMeters() {
      mk.style.left = (force * 100).toFixed(1) + '%';
      mb.style.width = (moist * 100).toFixed(0) + '%';
      drawPress();
    }

    function loop(ts) {
      if (!el.isConnected) return;
      if (running) {
        if (!t0) t0 = ts;
        moist = clamp01(1 - (ts - t0) / 3400);
        mb.style.width = (moist * 100).toFixed(0) + '%';
        drawPress();
        if (moist <= 0.14) cue.textContent = S.lang === 'en' ? 'The workshop is waiting.' : '工坊在等着。';
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    pad.addEventListener('pointerdown', (e) => {
      if (locked) return;
      dragging = true;
      sy = e.clientY;
      try { pad.setPointerCapture(e.pointerId); } catch (err) {}
      A.noiseHit(0.1, 500, 1.2, 0.05);
    });
    pad.addEventListener('pointermove', (e) => {
      if (!dragging || locked) return;
      force = clamp01(force + (e.clientY - sy) / 160);
      sy = e.clientY;
      paintMeters();
      const inBand = force >= LO && force <= HI;
      cue.textContent = inBand ? z('prGood') : (force < LO ? z('prBad') : z('prCrush'));
    });
    function release() {
      if (!dragging || locked) return;
      dragging = false;
      locked = true;
      running = true;
      t0 = 0;
      A.bell();
      lift.disabled = false;
      cue.textContent = z('prWait');
    }
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);

    lift.addEventListener('click', () => {
      if (lifted) return;
      lifted = true;
      cancelAnimationFrame(raf);
      const inBand = force >= LO && force <= HI;
      st.press = inBand
        ? 1 - Math.abs(force - (LO + HI) / 2) / ((HI - LO) / 2) * 0.5
        : clamp01(1 - Math.abs(force - (LO + HI) / 2) * 2.2);
      st.timing = clamp01(1 - Math.abs(moist - 0.35) / 0.42);
      A.paper();
      finalize();
    });

    APP.driver = {
      press: (a) => {
        force = clamp01(a && Number.isFinite(a.force) ? a.force : 0.63);
        locked = true; running = false;
        const inBand = force >= LO && force <= HI;
        st.press = inBand
          ? 1 - Math.abs(force - (LO + HI) / 2) / ((HI - LO) / 2) * 0.5
          : clamp01(1 - Math.abs(force - (LO + HI) / 2) * 2.2);
        st.timing = clamp01(a && Number.isFinite(a.timing) ? a.timing : 0.9);
        finalize();
      },
    };

    paintMeters();
  }

  /* -------------------------------------------------------- finalise sheet */
  function finalize() {
    const R = evalRecipe(st.recipe);
    const sheet = makeSheet(R, st.ps, st.over, st.form, st.press, st.timing);
    st.sheet = sheet;
    st.R = R;
    trial();
  }

  /* -------------------------------------------------------------- trial */
  function trial() {
    st.stage = 'trial';
    const sh = st.sheet;
    const sy = symptoms(sh);
    mount((root) => {
      root.className = 'screen paper';
      root.innerHTML =
        '<div class="sheethead"><h2>' + z('tHead') + '</h2><span>105 CE</span></div>' +
        '<div class="trialsheet"><canvas id="tc" width="420" height="540"></canvas></div>' +
        '<div class="symp" id="sym"></div>' +
        '<div class="revbody" style="flex:0 0 auto;overflow:visible;padding:8px 24px 0">' +
          '<p style="margin:0">' + (sy.length ? z('tSay') : z('tClean')) + '</p>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="go">' + z('aHead') + '</button></div>';
      bar(root, 'YOUR SHEET');
      drawSheetCanvas($('#tc', root), sh, { ink: true });
      const sym = $('#sym', root);
      sym.innerHTML = sy.length
        ? sy.map((k) => '<span>' + z(k) + '</span>').join('')
        : '<span class="good">' + z('tGood') + '</span>';
      $('#go', root).addEventListener('click', () => { A.paper(); adjust(); });
    });
    APP.driver = { adjust: () => adjust(), trial: () => adjust() };
  }

  /* ------------------------------------------------------------- adjust */
  function adjust() {
    st.stage = 'adjust';
    let pick = st.boost;
    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('aHead') + '</h2><p class="cl-p">' + z('aLead') + '</p></div>' +
        '<div class="cl-say" id="cur"></div>' +
        '<div class="choice" id="opts">' +
          ['pound', 'form', 'press'].map((k, i) =>
            '<button class="ch" data-b="' + k + '"><b>' + z(['aPound', 'aForm', 'aPress'][i]) + '</b>' +
            '<i>' + z(['aPoundS', 'aFormS', 'aPressS'][i]) + '</i></button>').join('') +
        '</div>' +
        '<div class="grow"></div>' +
        '<div class="footpad"><button class="btn gold" id="go">' + z('aGo') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });

    const R = st.R || evalRecipe(st.recipe);
    $('#cur', el).innerHTML = '<small>' + z('aCur') + '</small>' +
      MATS.filter((m) => st.recipe[m.id] > 0).map((m) => matName(m.id) + ' ×' + st.recipe[m.id]).join(' · ') +
      ' — ' + z('aUnit') + R.unit.toFixed(1);

    el.querySelectorAll('.ch').forEach((b) => {
      b.classList.toggle('sel', pick === b.dataset.b);
      b.addEventListener('click', () => {
        A.click();
        pick = b.dataset.b;
        el.querySelectorAll('.ch').forEach((o) => o.classList.toggle('sel', o === b));
      });
    });
    $('#go', el).addEventListener('click', () => { A.paper(); st.boost = pick; batch(); });

    APP.driver = {
      adjust: (a) => { st.boost = a && ['pound', 'form', 'press'].includes(a.boost) ? a.boost : null; batch(); },
    };
  }

  /* -------------------------------------------------------------- batch */
  function batch() {
    st.stage = 'batch';
    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('bHead') + '</h2><p class="cl-p">' + z('bLead') + '</p></div>' +
        '<div class="bcount" id="bc"></div>' +
        '<div class="vatwrap"><div class="vat" id="vat"><canvas id="vc" width="320" height="310"></canvas>' +
          '<div class="liftlbl" id="ll">' + z('bGo') + '</div></div></div>' +
        '<div class="qmeters">' +
          '<div class="qm"><span>' + z('fThick') + '</span><div class="mtr"><i id="qt"></i></div></div>' +
          '<div class="qm"><span>' + z('fEven') + '</span><div class="mtr"><i id="qe"></i></div></div>' +
        '</div>' +
        '<div class="footpad"><div class="zh-cue" id="cue"></div></div>';
      bar(root, z('bar'), { dark: true });
    });

    const vat = $('#vat', el), cvs = $('#vc', el), ll = $('#ll', el), cue = $('#cue', el);
    const qt = $('#qt', el), qe = $('#qe', el), bc = $('#bc', el);
    const x = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;

    let dragging = false, startT = 0, lastX = 0, lastDir = 0, sway = 0, prog = 0;
    let speeds = [], lastY = 0, lastTs = 0, thick = 0.5, even = 0;

    function renderCount() {
      let h = '';
      for (let i = 0; i < 3; i++) h += '<i class="' + (i < st.pulls.length ? 'd' : '') + '"></i>';
      bc.innerHTML = h;
      ll.textContent = st.pulls.length >= 3 ? z('bDone', 3) : z('bStroke', st.pulls.length + 1);
    }

    function drawFrame(pg, th, ev) {
      x.clearRect(0, 0, W, H);
      x.fillStyle = '#14100b';
      x.fillRect(20, 30, W - 40, H - 60);
      x.strokeStyle = 'rgba(201,162,75,.2)'; x.lineWidth = 2;
      x.strokeRect(20, 30, W - 40, H - 60);
      const pv = H - 46;
      const lg = x.createLinearGradient(0, 110, 0, pv);
      lg.addColorStop(0, 'rgba(150,145,120,.28)');
      lg.addColorStop(1, 'rgba(120,115,92,.6)');
      x.fillStyle = lg;
      x.fillRect(24, 110, W - 48, pv - 110);
      const fy = pv - pg * (pv - 120);
      const fh = 66;
      x.fillStyle = 'rgba(238,230,210,' + (th > 0.55 ? 0.9 : th < 0.3 ? 0.55 : 0.75) + ')';
      x.fillRect(34, fy - fh, W - 68, fh);
      for (let i = 0; i < 22 + (1 - ev) * 30; i++) {
        const yy = fy - fh + ((i * 31) % fh);
        x.strokeStyle = 'rgba(140,124,94,' + (0.04 + (1 - ev) * 0.14) + ')';
        x.beginPath(); x.moveTo(36, yy); x.lineTo(W - 36, yy + Math.sin(i) * 2); x.stroke();
      }
      x.strokeStyle = 'rgba(138,106,62,.95)'; x.lineWidth = 4.5;
      x.strokeRect(34, fy - fh, W - 68, fh);
      qt.style.width = (th * 100).toFixed(0) + '%';
      qe.style.width = (ev * 100).toFixed(0) + '%';
    }
    drawFrame(0, 0.5, 0);
    renderCount();

    function strokeDone() {
      if (st.pulls.length >= 3) return;
      const R = evalRecipe(st.recipe);
      let ps = st.ps, over = st.over, formV = { even, thick }, pr = st.press, ti = st.timing;
      if (st.boost === 'pound') { ps = clamp01(ps + 0.18); over = over * 0.5; }
      if (st.boost === 'form') { formV = { even: clamp01(even + 0.18), thick }; }
      if (st.boost === 'press') { pr = clamp01(pr + 0.2); ti = clamp01(ti + 0.15); }
      const sh = makeSheet(R, ps, over, formV, pr, ti);
      st.pulls.push({ even: sh.even, thick: sh.thick, q: quality(sh), sh });
      A.paper();
      renderCount();
      if (st.pulls.length >= 3) {
        cue.textContent = z('bTable');
        setTimeout(() => { if (el.isConnected) choice(); }, 900);
      } else {
        cue.textContent = '';
        prog = 0; even = 0; thick = 0.5;
        drawFrame(0, 0.5, 0);
      }
    }

    vat.addEventListener('pointerdown', (e) => {
      if (st.pulls.length >= 3) return;
      const r = vat.getBoundingClientRect();
      dragging = true;
      lastX = e.clientX;
      lastY = (e.clientY - r.top) / r.height;
      startT = performance.now(); lastTs = startT;
      speeds = []; sway = 0; prog = 0; lastDir = 0;
      try { vat.setPointerCapture(e.pointerId); } catch (err) {}
      A.startScrub();
    });
    vat.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const r = vat.getBoundingClientRect();
      const ny = (e.clientY - r.top) / r.height;
      const now = performance.now();
      const dt = Math.max(8, now - lastTs); lastTs = now;
      prog = clamp01(prog + Math.max(0, lastY - ny) * 1.55);
      const inst = Math.max(0, lastY - ny) * 1.55 / (dt / 1000);
      if (inst > 0.001) speeds.push(inst);
      lastY = ny;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 2) { const d = Math.sign(dx); if (lastDir && d !== lastDir) sway += 1; lastDir = d; }
      lastX = e.clientX;
      thick = clamp01(0.14 + (now - startT) / 2200 * 0.78);
      const vE = speeds.length > 3 ? clamp01(1 - (Math.max(...speeds) - Math.min(...speeds)) / (Math.max(...speeds) + 0.001) * 0.9) : 0.55;
      const hE = clamp01(1 - Math.abs(sway - 3) / 5);
      even = clamp01(0.62 * vE + 0.38 * hE) * clamp01(prog * 1.3);
      A.scrubLevel(0.03 + Math.abs(dx) / 600);
      drawFrame(prog, thick, even);
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      A.stopScrub();
      if (prog < 0.8) { cue.textContent = z('fNotLifted'); return; }
      strokeDone();
    }
    vat.addEventListener('pointerup', end);
    vat.addEventListener('pointercancel', end);

    APP.driver = {
      batch: (a) => {
        const want = a && Array.isArray(a.pulls)
          ? a.pulls
          : [{ even: 0.85, thick: 0.5 }, { even: 0.85, thick: 0.5 }, { even: 0.85, thick: 0.5 }];
        const R = evalRecipe(st.recipe);
        let ps = st.ps, over = st.over, pr = st.press, ti = st.timing;
        if (st.boost === 'pound') { ps = clamp01(ps + 0.18); over = over * 0.5; }
        if (st.boost === 'press') { pr = clamp01(pr + 0.2); ti = clamp01(ti + 0.15); }
        st.pulls = want.slice(0, 3).map((p) => {
          let ev = clamp01(p.even);
          if (st.boost === 'form') ev = clamp01(ev + 0.18);
          const sh = makeSheet(R, ps, over, { even: ev, thick: clamp01(p.thick) }, pr, ti);
          return { even: sh.even, thick: sh.thick, q: quality(sh), sh };
        });
        choice();
      },
    };
  }

  /* ------------------------------------------------------------- choice */
  function batchMetrics() {
    const ps = st.pulls;
    if (!ps.length) return { single: 0, stable: 0, cheap: 0 };
    const single = Math.max(...ps.map((p) => p.q));
    const th = ps.map((p) => p.thick);
    const ev = ps.map((p) => p.even);
    const sd = (arr) => {
      const m = arr.reduce((a, b) => a + b, 0) / arr.length;
      return Math.sqrt(arr.reduce((a, b) => a + (b - m) * (b - m), 0) / arr.length);
    };
    const avgQ = ps.reduce((a, p) => a + p.q, 0) / ps.length;
    const stable = clamp01(1 - (sd(th) * 2.4 + sd(ev) * 1.4)) * (0.6 + 0.4 * avgQ);
    const R = evalRecipe(st.recipe);
    const cheap = clamp01(R.cheap * 0.75 + avgQ * 0.25);
    return { single: clamp01(single), stable: clamp01(stable), cheap: clamp01(cheap) };
  }

  function choice() {
    st.stage = 'choice';
    const m = batchMetrics();
    let pick = null;
    const el = mount((root) => {
      root.className = 'screen cl workshop';
      root.innerHTML =
        '<div class="cl-head"><div class="kicker">' + z('bar') + '</div>' +
        '<h2 class="cl-t">' + z('cHead') + '</h2><p class="cl-p">' + z('cLead') + '</p></div>' +
        '<div class="choice" id="opts">' +
          [['single', 'ch1', 'ch1s', m.single], ['stable', 'ch2', 'ch2s', m.stable], ['cheap', 'ch3', 'ch3s', m.cheap]]
            .map(([k, t1, t2, v]) =>
              '<button class="ch" data-k="' + k + '"><b>' + z(t1) + '</b><i>' + z(t2) + '</i>' +
              '<em>' + Math.round(v * 100) + '%</em></button>').join('') +
        '</div>' +
        '<div class="grow"></div>' +
        '<div class="footpad"><button class="btn gold" id="go" disabled>' + z('aGo') + '</button></div>';
      bar(root, z('bar'), { dark: true });
    });

    const go = $('#go', el);
    el.querySelectorAll('.ch').forEach((b) => {
      b.addEventListener('click', () => {
        A.click();
        pick = b.dataset.k;
        el.querySelectorAll('.ch').forEach((o) => o.classList.toggle('sel', o === b));
        go.disabled = false;
      });
    });
    go.addEventListener('click', () => { if (pick) { st.choice = pick; A.gong(); artifact(); } });

    APP.driver = { choice: (a) => { st.choice = a && a.pick ? a.pick : 'stable'; artifact(); } };
  }

  /* ----------------------------------------------------------- artifact */
  function gradeOf(v) { return v >= 0.86 ? '甲' : v >= 0.72 ? '乙' : v >= 0.56 ? '丙' : '丁'; }

  function artifact() {
    st.stage = 'artifact';
    const m = batchMetrics();
    const v = m[st.choice] || m.stable;
    st.grade = gradeOf(v);
    st.value = v;

    mount((root) => {
      root.className = 'screen artscr';
      root.innerHTML =
        '<div class="artstage"><canvas id="artc" width="900" height="1200"></canvas></div>' +
        '<div class="artcap"><div class="t">' + z('artT') + '</div><div class="s">' + z('artS') + ' · ' + st.grade + '</div></div>' +
        '<div class="artbtns">' +
          '<button class="btn dark sm" id="save">' + t('share') + '</button>' +
          '<button class="btn gold sm" id="keep">' + t('keep') + '</button>' +
        '</div>' +
        '<div class="artbtns" style="padding-top:0">' +
          '<button class="btn dark sm" id="hist">' + z('origin') + '</button>' +
          '<button class="btn dark sm" id="home">' + t('homeBtn') + '</button>' +
        '</div>';
      bar(root, '105 CE');
      const c = $('#artc', root);
      drawChronicle(c, st, m);
      let kept = false;
      const keep = () => {
        if (kept) return true;
        kept = true;
        return !!saveArtifact(c, { ep: 'cailun', title: z('artT'), sub: z('artS') });
      };
      $('#save', root).addEventListener('click', () => downloadCanvas(c, 'history-traveler-cailun.png'));
      $('#keep', root).addEventListener('click', (ev) => {
        if (keep()) { A.bell(); toast(t('saved')); }
        ev.currentTarget.disabled = true;
        ev.currentTarget.textContent = t('kept');
      });
      $('#hist', root).addEventListener('click', () => { keep(); reveal(m); });
      $('#home', root).addEventListener('click', () => { keep(); nav.home(); });
    });
    APP.driver = { home: () => nav.home(), history: () => reveal(batchMetrics()) };
  }

  function reveal(m) {
    st.stage = 'reveal';
    const v = st.value || m.stable;
    const head = v >= 0.56
      ? (st.choice === 'single' ? z('eSingle') : st.choice === 'cheap' ? z('eCheap') : z('eStable'))
      : z('eWeak');
    mount((root) => {
      root.className = 'screen reveal';
      root.innerHTML =
        '<div class="revbody">' +
          '<h2>' + z('rTitle') + '</h2>' +
          '<div class="sub">LUOYANG · c. 105 CE</div>' +
          '<p style="font-weight:600;color:var(--ink)">' + head + '</p>' +
          '<p>' + z('r1') + '</p><p>' + z('r2') + '</p><p>' + z('r3') + '</p><p>' + z('r4') + '</p><p>' + z('r5') + '</p>' +
          '<div class="eviden"><h4>' + z('evT') + '</h4><p>' + z('ev1') + '</p></div>' +
        '</div>' +
        '<div class="footpad"><button class="btn" id="home">' + t('homeBtn') + '</button></div>';
      bar(root, 'HOU HAN SHU');
      $('#home', root).addEventListener('click', () => nav.home());
    });
    APP.driver = { home: () => nav.home() };
  }
}

/* ---------------------------------------------------------------- shelf */

export function drawCaiThumb(c) {
  const x = c.getContext('2d');
  const W = c.width, H = c.height;
  x.fillStyle = '#120d08'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) {
    const oy = H * (0.28 + i * 0.2);
    x.save();
    x.translate(W * 0.5, oy);
    x.rotate((i - 1) * 0.05);
    x.fillStyle = 'rgba(238,228,204,' + (0.85 - i * 0.14) + ')';
    x.fillRect(-W * 0.30, -H * 0.085, W * 0.60, H * 0.17);
    x.strokeStyle = 'rgba(120,102,74,.4)'; x.lineWidth = 1;
    x.strokeRect(-W * 0.30, -H * 0.085, W * 0.60, H * 0.17);
    x.restore();
  }
  x.strokeStyle = 'rgba(201,162,75,.35)';
  x.beginPath(); x.moveTo(W * 0.2, H * 0.86); x.lineTo(W * 0.8, H * 0.86); x.stroke();
}

/* ------------------------------------------------------------ the page */

function drawChronicle(c, st, m) {
  const W = c.width, H = c.height;
  const x = c.getContext('2d');
  const serif = '"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
  const sans = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif';
  const lat = 'Georgia,"Times New Roman",serif';
  const en = S.lang === 'en';
  let seed = 105 + Math.round((st.value || 0) * 100);
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  x.clearRect(0, 0, W, H);
  paperBase(x, W, H, '#f2e8d2');
  x.save();
  for (let i = 0; i < 420; i++) {
    const px = rnd() * W, py = rnd() * H, len = 2 + rnd() * 9;
    x.strokeStyle = rnd() > 0.5 ? 'rgba(120,100,70,.045)' : 'rgba(255,252,242,.34)';
    x.lineWidth = 0.6 + rnd();
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + len, py + (rnd() - 0.5) * 1.5); x.stroke();
  }
  x.restore();
  const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(90,70,40,.15)');
  x.fillStyle = vg; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(25,23,19,.16)'; x.lineWidth = 1; x.strokeRect(30, 30, W - 60, H - 60);

  x.fillStyle = '#241f17'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.font = '46px ' + serif;
  x.fillText(en ? 'A Hundred Sheets' : '百张纸', 66, 130);
  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '13px ' + lat;
  x.fillText('CAI LUN · LUOYANG · c. 105 CE', 68, 160);
  x.strokeStyle = 'rgba(25,23,19,.25)';
  x.beginPath(); x.moveTo(66, 182); x.lineTo(834, 182); x.stroke();

  for (let i = 0; i < 3; i++) {
    const p = st.pulls[i];
    x.save();
    x.translate(450 + (i - 1) * 60, 300 + i * 26);
    x.rotate((i - 1) * 0.045);
    x.fillStyle = p && p.thick > 0.55 ? '#e2d6b8' : '#f1e7d0';
    x.fillRect(-190, -110, 380, 220);
    x.strokeStyle = 'rgba(120,102,74,.35)'; x.lineWidth = 1.2;
    x.strokeRect(-190, -110, 380, 220);
    if (p) {
      const n = Math.round(40 + p.even * 60);
      for (let k = 0; k < n; k++) {
        x.strokeStyle = 'rgba(150,132,100,' + (0.04 + (1 - p.even) * 0.16) + ')';
        x.lineWidth = 1;
        const yy = -100 + (k % 20) * 10;
        x.beginPath(); x.moveTo(-180, yy); x.lineTo(180, yy + (k % 3 - 1) * 2); x.stroke();
      }
    }
    x.restore();
  }

  const rows = [
    [z('gS'), m.stable * 0.5 + m.single * 0.5],
    [z('gF'), m.single],
    [z('gC'), m.cheap],
  ];
  let y = 520;
  rows.forEach(([label, v]) => {
    x.fillStyle = 'rgba(60,54,44,.6)'; x.font = '12px ' + sans; x.textAlign = 'left';
    x.fillText(label, 66, y);
    x.fillStyle = 'rgba(25,23,19,.09)'; x.fillRect(160, y - 9, 600, 8);
    x.fillStyle = '#8a6a35'; x.fillRect(160, y - 9, 600 * clamp01(v), 8);
    y += 26;
  });

  const vy = 700;
  x.strokeStyle = 'rgba(25,23,19,.22)';
  x.beginPath(); x.moveTo(66, vy - 26); x.lineTo(834, vy - 26); x.stroke();
  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '11px ' + lat;
  x.fillText(z('presented'), 66, vy - 42);
  x.fillStyle = '#241f17'; x.font = '34px ' + serif;
  x.fillText(z(st.choice === 'single' ? 'ch1' : st.choice === 'cheap' ? 'ch3' : 'ch2'), 66, vy + 10);

  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '13px ' + sans;
  const furn = MATS.filter((mm) => st.recipe[mm.id] > 0).map((mm) => matName(mm.id) + ' ×' + st.recipe[mm.id]).join('  ·  ');
  x.fillText(furn, 66, vy + 46);
  x.fillStyle = 'rgba(60,54,44,.4)'; x.font = '12px ' + sans;
  x.fillText(z('aUnit') + (st.R ? st.R.unit.toFixed(1) : '—'), 66, vy + 70);

  x.fillStyle = 'rgba(60,54,44,.55)'; x.font = '11px ' + lat; x.textAlign = 'right';
  x.fillText(z('gradeLat'), 834, vy - 42);
  x.fillStyle = '#241f17'; x.font = '44px ' + serif;
  x.fillText(st.grade || '丙', 834, vy + 12);
  x.textAlign = 'left';

  const sz = 74, sx = 744, sy2 = vy + 108;
  x.fillStyle = '#ac4230'; x.fillRect(sx, sy2, sz, sz);
  x.fillStyle = 'rgba(246,232,212,.94)'; x.font = '33px ' + serif;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('旅', sx + sz / 2, sy2 + sz * 0.29);
  x.fillText('人', sx + sz / 2, sy2 + sz * 0.72);
}
