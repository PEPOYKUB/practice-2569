{
const LIST = window.LIST;
let COURSES = [];
const MODES = [['quiz', 'ควิซ'], ['cards', 'บัตรคำ'], ['calc', 'คำนวณ'], ['slides', 'สไลด์']];
const KEY = 'practice-2569-v1', THEME = 'practice-theme', ABC = 'กขคง', LOCAL = location.protocol === 'file:', ROOT = document.documentElement;

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const n = (x, d = 4) => Number.isFinite(x) ? (+x.toPrecision(d)).toLocaleString('en-US', {maximumFractionDigits: 8}).replace('-', '−') : '–';
const find = (A, id) => A.find(x => x.id === id), by = (A, ch) => ch ? A.filter(x => x.c === ch) : A;

// ส่วนประกอบฟอร์มที่ไฟล์เครื่องคำนวณเรียกใช้
window.UI = {
  n,
  num: (k, l, v) => `<label>${l}<input name="${k}" id="f-${k}" inputmode="decimal" autocomplete="off" value="${esc(v)}"></label>`,
  text: (k, l, v) => `<label>${l}<input name="${k}" id="f-${k}" autocomplete="off" value="${esc(v)}"></label>`,
  sel: (k, l, v, o) => `<label>${l}<select name="${k}" id="f-${k}">${o.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`,
  seg: (k, l, v, o) => `<fieldset><legend>${l}</legend><div class="seg">${o.map(x => `<label><input type="radio" name="${k}" id="f-${k}-${x}" value="${x}"${x === v ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`,
  top: rows => { const m = Math.max(...rows.map(r => (r[2] || 0) + r[1])); return rows.map(([l, v, o = 0, t, h]) => ({l, o: o / m * 100, w: v / m * 100, t, h})); }
};

// S เก็บความคืบหน้า  R คือหน้าที่เปิดอยู่  R.m = '' คือหน้ารวมของวิชา
let S = {by: {}}, R = {c: null, ch: 0, m: ''};
let undo = null, drill = null, back = null;
const view = {tab: null, dock: null, full: null};
const C = () => find(COURSES, R.c), my = (id = R.c) => S.by[id];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const link = (c, ch, m) => `#${c}-${ch}-${m}`;
const chName = (c, ch) => ch ? `บทที่ ${ch} ${c.ch[ch].n}` : 'รวมทุกบท';
const chs = c => Object.keys(c.ch).map(Number);

// วิชาหรือบทไหนมีอะไรให้ฝึก เว็บแสดงเฉพาะที่มีจริง
const deck = (c, ch) => window.SLIDES?.[`${c}-${ch}`];
const last = L => L[L.length - 1];
const count = {
  quiz: (c, ch) => by(c.quiz, ch).length, cards: (c, ch) => by(c.cards, ch).length, calc: (c, ch) => by(c.calc, ch).length,
  slides: (c, ch) => ch ? (deck(c.id, ch) ? last(deck(c.id, ch)) : 0) : chs(c).filter(k => deck(c.id, k)).length
};
const amount = (c, ch, m) => { const x = count[m](c, ch); return m === 'quiz' ? (!ch && x > 20 ? 'สุ่ม 20 ข้อ' : x + ' ข้อ') : m === 'cards' ? x + ' คำ' : m === 'calc' ? x + ' เรื่อง' : x + (ch ? ' หน้า' : ' บท'); };
const modes = (c, ch) => MODES.filter(([m]) => count[m](c, ch));
const to = (c, ch, m) => { const A = modes(c, ch); return A.length ? link(c.id, ch, (A.find(x => x[0] === m) || A[0])[0]) : '#' + c.id; };
const ready = c => modes(c, 0).length > 0;

const art = c => (window.ART[c.art] || window.ART.tiles)();
const icon = k => window.ICONS?.[k] ? `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${window.ICONS[k]}</g></svg>` : '';
const GLYPH = {
  quiz: 'M4 6l2 2 3-4M4 15l2 2 3-4M13 6h7M13 16h7', cards: 'M8 3h10a2 2 0 012 2v11M5 7h9a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z',
  calc: 'M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01', slides: 'M3 4h18v12H3zM12 16v4M8 20h8',
  back: 'M15 5l-7 7 7 7', next: 'M5 12h14M13 6l6 6-6 6', moon: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'
};
const g = k => `<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[k]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const dark = () => (ROOT.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark';
const themeBtn = () => `<button class="ib" data-do="theme" aria-label="${dark() ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}">${g(dark() ? 'sun' : 'moon')}</button>`;
const swap = c => `<details class="sw"><summary>เปลี่ยนวิชา</summary><div>${COURSES.map(o => `<a href="#${o.id}" data-c="${o.id}"${o === c ? ' aria-current="true"' : ''}><i></i><span>${o.th}<small>${o.code}${ready(o) ? '' : ' ยังไม่มีแบบฝึก'}</small></span></a>`).join('')}</div></details>`;

// ---------- หน้าแรก ----------
const quizState = (c, ch) => {
  const s = my(c.id), b = s.best[ch], z = s.quiz[ch], did = z && !z.redo ? z.items.filter(i => i.a !== null).length : 0;
  return b != null ? `ควิซดีสุด ${b}%` : did ? `ทำไปแล้ว ${did}/${z.items.length} ข้อ` : '';
};
const doneCh = c => chs(c).filter(k => my(c.id).best[k] != null);
function resume(c) {
  const L = c && ready(c) && my(c.id).last;
  if (!L || L.ch && !c.ch[L.ch] || !count[L.m]?.(c, L.ch)) return null;
  const z = my(c.id).quiz[L.ch], did = z?.items.filter(i => i.a !== null).length, D = deck(c.id, L.ch);
  const at = L.m === 'quiz' && did && z.at < z.items.length ? `ทำไปแล้ว ${did} จาก ${z.items.length} ข้อ` : L.m === 'slides' && D ? `หน้า ${D[my(c.id).page[L.ch] || 0]} จาก ${last(D)}` : '';
  return {href: link(c.id, L.ch, L.m), m: L.m, t: MODES.find(x => x[0] === L.m)[1], ch: L.ch, at};
}
function home() {
  const ok = COURSES.filter(ready), no = COURSES.filter(c => !ready(c)), rc = find(COURSES, S.recent), r = resume(rc);
  $('#app').innerHTML = `<div class="home w"><header class="bar"><a class="logo" href="#home">แบบฝึกทบทวน</a>${themeBtn()}</header>
  <div class="hero"><div><h1>วันนี้ทบทวนวิชาไหนดี</h1><p>เลือกวิชา แล้วเลือกบทที่อยากฝึก</p></div>
  ${r ? `<a class="resume" data-c="${rc.id}" href="${r.href}"><i>${g(r.m)}</i><span><small>ทำต่อจากครั้งก่อน</small><b>${r.t}${r.ch ? 'บทที่ ' + r.ch : 'รวมทุกบท'}</b><small>${rc.code}${r.at ? ' ' + r.at : ''}</small></span>${g('next')}</a>` : ''}</div>
  <main class="shelf">${ok.map((c, i) => { const d = doneCh(c), K = chs(c); return `<a class="cover" data-c="${c.id}" href="#${c.id}" style="--i:${i};view-transition-name:v-${c.id}"><div class="art">${art(c)}</div><div class="ct"><p class="code">${c.code}</p><h2>${c.th}</h2>
    <div class="seg5" aria-hidden="true">${K.map(k => `<i${d.includes(k) ? ' class="on"' : ''}></i>`).join('')}</div><p class="stat"><span>${K.length} บท ควิซ ${c.quiz.length} ข้อ</span><span>${d.length ? `ทำจบแล้ว ${d.length} บท` : 'ยังไม่ได้เริ่ม'}</span></p></div></a>`; }).join('')}</main>
  ${no.length ? `<section class="soon"><h2>วิชาที่ยังไม่มีแบบฝึก</h2><div class="minis">${no.map((c, i) => `<a class="cover mini" data-c="${c.id}" href="#${c.id}" style="--i:${i + ok.length};view-transition-name:v-${c.id}"><div class="art">${art(c)}</div><div class="ct"><p class="code">${c.code}</p><h3>${c.th}</h3></div></a>`).join('')}</div></section>` : ''}
  <footer>คำถามเรียบเรียงจากสไลด์ของแต่ละวิชา ใช้ทบทวน ไม่ใช่ข้อสอบจริง ความคืบหน้าเก็บไว้ในเบราว์เซอร์ของเครื่องนี้ เปิดจากเครื่องอื่นจะเริ่มใหม่</footer></div>`;
}

// ---------- หน้ารวมของวิชา ----------
function course() {
  const c = C(), r = resume(c), K = chs(c), s = my();
  const acts = ch => modes(c, ch).map(([m, t]) => `<a class="act" href="${link(c.id, ch, m)}" aria-label="${t} ${esc(chName(c, ch))}">${g(m)}<span>${t}<small>${amount(c, ch, m)}</small></span></a>`).join('');
  $('#app').innerHTML = `<div class="course" data-c="${c.id}"><header class="band" style="view-transition-name:v-${c.id}"><div class="art">${art(c)}</div><div class="w"><nav class="bar"><a class="back" href="#home">${g('back')}ทุกวิชา</a><div class="tools">${swap(c)}${themeBtn()}</div></nav>
  <div class="bt"><p class="code">${c.code}</p><h1>${c.th}</h1>${c.en ? `<p>${c.en}</p>` : ''}${ready(c) ? `<div class="row"><a class="btn inv" href="${r ? r.href : to(c, K[0], 'quiz')}">${r ? `ทำต่อ ${r.t}${r.ch ? 'บทที่ ' + r.ch : 'รวมทุกบท'}` : 'เริ่มบทแรก'}${g('next')}</a></div>` : ''}</div></div></header>
  <main class="w" id="panel" tabindex="-1">${ready(c) ? `<div class="sum"><h2>เลือกบทที่จะฝึก</h2><p>ทำควิซจบ ${doneCh(c).length} จาก ${K.length} บท${c.cards.length ? ` จำคำศัพท์ได้ ${s.known.length} จาก ${c.cards.length} คำ` : ''}</p></div>
  <div class="chaps">${K.map(k => { const q = quizState(c, k), b = s.best[k]; return `<article class="chap">${deck(c.id, k) ? `<a class="th" href="${link(c.id, k, 'slides')}" aria-label="เปิดสไลด์บทที่ ${k}"><img src="slides/${c.id}-${k}/01.webp" alt="" loading="lazy" width="1440" height="810"></a>` : `<div class="th no" aria-hidden="true">${k}</div>`}
    <div class="cb"><p class="no"><b>บทที่ ${k}</b>${q ? `<span class="${b >= 80 ? 'hi' : ''}">${q}</span>` : ''}</p><h3>${c.ch[k].n}</h3><div class="acts">${acts(k)}</div></div></article>`; }).join('')}
  ${K.length > 1 ? `<article class="chap all"><div class="cb"><h3>รวมทุกบท</h3><p>ทบทวนก่อนสอบ คละเนื้อหาทั้งวิชา</p><div class="acts">${acts(0)}</div></div></article>` : ''}</div>`
  : `<div class="empty"><h2>วิชานี้ยังไม่มีแบบฝึก</h2><p>เมื่อมีสไลด์หรือเอกสารของวิชานี้แล้ว ควิซ บัตรคำ และสไลด์สรุปจะขึ้นที่หน้านี้</p><a class="btn go" href="#home">เลือกวิชาอื่น</a></div>`}</main></div>`;
}

// ---------- หน้าฝึก ----------
function page() {
  const c = C();
  $('#app').innerHTML = `<div class="play" data-c="${c.id}"><header class="pbar" style="view-transition-name:v-${c.id}"><div class="w"><a class="back" href="#${c.id}" aria-label="กลับไปหน้ารวมวิชา ${esc(c.th)}">${g('back')}<span><small>${c.code}</small>${c.th}</span></a><nav class="tabs" aria-label="วิธีฝึก" id="tabs"></nav><div class="tools">${swap(c)}${themeBtn()}</div></div></header>
  <div class="w body"><nav class="rail" aria-label="เลือกบท" id="rail"></nav><main id="panel" tabindex="-1"></main></div></div>`;
  panel();
}
function rail() {
  const c = C();
  $('#tabs').innerHTML = modes(c, R.ch).map(([m, t]) => `<a id="m-${m}" href="${link(c.id, R.ch, m)}"${m === R.m ? ' aria-current="page"' : ''}>${g(m)}${t}</a>`).join('');
  $('#rail').innerHTML = [0, ...chs(c)].map(k => `<a href="${to(c, k, R.m)}"${k === R.ch ? ' aria-current="page"' : ''} aria-label="${esc(chName(c, k))}"><b>${k || 'รวม'}</b><span>${k ? c.ch[k].n : 'ทุกบท'}<small>${k ? quizState(c, k) || (count[R.m](c, k) ? amount(c, k, R.m) : '') : ''}</small></span></a>`).join('');
  const on = $('#rail [aria-current]'), box = $('#rail'); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + 30;
}
function panel(focus) {
  rail();
  const c = C(), slides = R.m === 'slides', can = count.slides(c, R.ch);
  $('#panel').innerHTML = `<div class="ph"><h2>${chName(c, R.ch)}</h2>${slides ? (R.ch && count.quiz(c, R.ch) ? `<a class="btn go" href="${link(c.id, R.ch, 'quiz')}">ทำควิซบทนี้</a>` : '') : can ? `<button data-do="dock" id="open">${view.dock ? 'ปิดสไลด์' : 'เปิดสไลด์'}</button>` : ''}</div>` + {quiz, cards, calc, slides: slidesTab}[R.m]();
  if (R.m === 'calc') { const k = tool(); if (!k.w) $$('#panel [data-k]').forEach(e => { e.value = my().vals[k.id][e.dataset.k]; }); out(); }
  my().last = {ch: R.ch, m: R.m}; S.recent = R.c; save();
  if (focus) $(focus)?.focus({preventScroll: true});
}
const src = x => x.p && deck(R.c, x.c) ? `<button data-do="ref" data-v="${x.c}:${x.p}">${g('slides')}ดูสไลด์บท ${x.c} หน้า ${x.p}</button>${x.pdf ? `<span class="meta">PDF อาจารย์หน้า ${x.pdf}</span>` : ''}` : '';

// ---------- ควิซ ----------
const newQuiz = (ids, redo) => { my().quiz[R.ch] = {at: 0, redo: !!redo, items: mix(ids || by(C().quiz, R.ch).map(q => q.id)).slice(0, 20).map(id => ({id, p: mix(find(C().quiz, id).a.map((_, i) => i)), a: null}))}; };
function quiz() {
  if (!my().quiz[R.ch]) newQuiz();
  const z = my().quiz[R.ch], N = z.items.length, good = z.items.filter(i => i.a === 0).length, done = z.items.filter(i => i.a !== null).length;
  const dots = `<div class="dots" role="group" aria-label="เลือกข้อ">${z.items.map((i, k) => `<button data-do="jump" data-v="${k}" class="${i.a === null ? '' : i.a === 0 ? 'r' : 'x'}"${k === z.at ? ' aria-current="true"' : ''} aria-label="ข้อ ${k + 1}${i.a === null ? '' : i.a === 0 ? ' ถูก' : ' ผิด'}">${k + 1}</button>`).join('')}</div>`;
  if (z.at >= N) {
    const bad = z.items.filter(i => i.a !== 0), pc = Math.round(good / N * 100);
    return `${dots}<div class="score"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50"/><circle class="v" cx="60" cy="60" r="50" pathLength="100" style="--v:${pc}"/></svg><p class="big">${good}/${N}</p><div><h3>${pc === 100 ? 'ถูกทุกข้อ เก่งมาก' : pc >= 80 ? 'แม่นแล้ว เหลืออีกนิดเดียว' : pc >= 50 ? 'มาถูกทางแล้ว ทบทวนข้อที่ผิดอีกรอบ' : 'ลองอ่านสไลด์ของข้อที่ผิด แล้วทำใหม่'}</h3><p class="meta">ตอบถูก ${pc}%</p><div class="row">${bad.length ? `<button class="go" data-do="redo">ทำเฉพาะข้อที่ผิด ${bad.length} ข้อ</button>` : ''}<button data-do="again">เริ่มชุดใหม่</button></div></div></div>
    ${bad.length ? `<ul class="miss">${bad.map(i => { const q = find(C().quiz, i.id); return `<li><b>${q.q}</b><p>คำตอบ: <strong>${q.a[0]}</strong><br>${q.w}</p><div class="row">${src(q)}</div></li>`; }).join('')}</ul>` : ''}`;
  }
  const i = z.items[z.at], q = find(C().quiz, i.id), an = i.a !== null, left = z.items.some(x => x.a === null);
  return `${dots}<p class="meta">ข้อ ${z.at + 1} จาก ${N}${R.ch ? '' : ` (บทที่ ${q.c})`}${done ? `<span>ตอบถูก ${good} จาก ${done}</span>` : ''}</p><h3 class="q" id="q" tabindex="-1">${q.q}</h3>
  <div class="opts${an ? ' an' : ''}">${i.p.map((o, k) => { const x = an && o === 0 ? 'r' : an && o === i.a ? 'x' : ''; return `<button data-do="ans" data-v="${o}"${an ? ' disabled' : ''} class="${x}"><b>${ABC[k]}</b><span>${q.a[o]}</span>${x ? `<em>${x === 'r' ? 'ถูก' : 'ผิด'}</em>` : ''}</button>`; }).join('')}</div>
  ${an ? `<div class="why${i.a === 0 ? '' : ' no'}" id="why"><strong>${i.a === 0 ? 'ถูกต้อง' : `ยังไม่ใช่ ข้อที่ถูกคือ ${ABC[i.p.indexOf(0)]}`}</strong><p>${q.w}</p><div class="row">${src(q)}</div></div>` : ''}
  <div class="row">${an ? `<button class="go" id="next" data-do="next" aria-describedby="why">${left ? 'ข้อต่อไป' : 'ดูผล'}${g('next')}</button>` : '<button data-do="next">ข้ามไปก่อน</button>'}<button class="quiet" data-do="again">เริ่มชุดใหม่</button></div>`;
}

// ---------- บัตรคำ ----------
const pile = () => my().cards[R.ch] || (my().cards[R.ch] = {ids: mix(by(C().cards, R.ch).filter(w => !my().known.includes(w.id)).map(w => w.id)), flip: false});
function cards() {
  const all = by(C().cards, R.ch), d = pile(), kn = all.filter(w => my().known.includes(w.id)).length, w = find(C().cards, d.ids[0]);
  return `<p class="meta">จำได้แล้ว ${kn} จาก ${all.length} คำ</p><div class="prog"><i style="width:${kn / all.length * 100}%"></i></div>
  ${w ? `<button class="flash${d.flip ? ' f' : ''}${d.ids.length > 1 ? ' more1' : ''}" data-do="flip" id="flash"><span class="face"${d.flip ? ' aria-hidden="true"' : ''}>${w.ic ? icon(w.ic) : ''}<strong>${w.t}</strong><small>นึกความหมายก่อน แล้วกดเพื่อพลิก</small></span><span class="face bk"${d.flip ? '' : ' aria-hidden="true"'}><small>${w.t}</small><b>${w.m}</b>${w.l ? `<em>นึกภาพ: ${w.l}</em>` : ''}</span></button>
  <div class="row fr"><button class="know" data-do="know">จำได้แล้ว</button><button data-do="later">ยังไม่แม่น ขอดูอีก</button><button class="quiet" data-do="undo"${undo ? '' : ' disabled'}>ย้อนกลับ</button><span id="fref" class="row"${d.flip ? '' : ' hidden'}>${src(w)}</span></div>`
  : `<div class="empty"><h3 id="flash" tabindex="-1">จำได้ครบทุกคำแล้ว</h3><div class="row"><button class="go" data-do="reset">ทวนใหม่ทั้งหมด</button><button data-do="undo"${undo ? '' : ' disabled'}>ย้อนกลับ</button></div></div>`}
  <section class="terms"><div class="row"><h3>คำทั้งหมด</h3><input id="find" type="search" placeholder="ค้นหาคำ" aria-label="ค้นหาคำ" autocomplete="off"></div><div id="rows">${rows('')}</div></section>`;
}
const rows = t => {
  t = t.trim().toLowerCase();
  const A = by(C().cards, R.ch).filter(w => !t || (w.t + ' ' + w.m + ' ' + (w.l || '')).toLowerCase().includes(t));
  return A.length ? A.map(w => { const k = my().known.includes(w.id); return `<div class="term"><b>${w.t}</b><div>${w.m}${w.l ? `<i>นึกภาพ: ${w.l}</i>` : ''}</div><button data-do="mark" data-v="${C().cards.indexOf(w)}" aria-pressed="${k}">${k ? 'จำได้แล้ว' : 'ยังไม่จำ'}</button></div>`; }).join('') : '<p class="meta">ไม่เจอคำนี้ ลองพิมพ์สั้นลง</p>';
};
const keep = () => { undo = JSON.stringify({k: my().known, c: my().cards}); };

// ---------- คำนวณ ----------
const init = k => k.w ? {...k.w.init} : Object.fromEntries(k.i.map(([a,, v]) => [a, String(v)]));
function tool() {
  const A = by(C().calc, R.ch), s = my(); let k = find(A, s.calc[R.ch]) || A[0];
  s.calc[R.ch] = k.id; s.vals[k.id] = {...init(k), ...s.vals[k.id]}; return k;
}
function work(k) {
  const t = my().vals[k.id]; if (k.w) return k.w.fn(t);
  const v = {};
  for (const [a, lb,, o] of k.i) {
    const x = String(t[a]).trim(); if (Array.isArray(o) || o === 'digits') { v[a] = x; continue; }
    const y = Number(x.replace(/[−–]/, '-').replace(/,/g, '')), min = o ?? (k.id === 'sinr' ? -200 : 0);
    if (x === '' || !Number.isFinite(y)) return {e: `ใส่ตัวเลขในช่อง “${lb}”`};
    if (y < min) return {e: `ช่อง “${lb}” ต้องไม่น้อยกว่า ${min}`};
    v[a] = y;
  }
  return k.fn(v);
}
function out() {
  const k = tool(), r = work(k), el = $('#out'), hide = drill && !drill.show;
  if (k.w?.say) $('#say').textContent = k.w.say(my().vals[k.id], hide);
  if (r.e) { el.innerHTML = `<p class="err" style="margin:0">${r.e}</p>`; return; }
  if (hide) {
    el.innerHTML = `<h3>${k.q}</h3><form id="chk" class="row" style="margin-top:12px"><input id="myans" ${k.w && r.u === '' ? '' : 'inputmode="decimal"'} autocomplete="off" aria-label="คำตอบของฉัน" placeholder="คำตอบ" style="width:190px" value="${esc(drill.my ?? '')}"><span>${k.w ? k.u : r.u}</span><button class="go">ตรวจ</button><button type="button" data-do="show">ดูวิธีทำ</button></form><p id="told" aria-live="polite" style="margin-top:10px;font-weight:600">${drill.say || ''}</p>`;
    return;
  }
  el.innerHTML = `${drill?.say ? `<h3 style="color:var(--ok)">${drill.say}</h3>` : ''}<p class="meta">${r.l}</p><p class="big">${typeof r.a === 'string' ? r.a : n(r.a)} <small>${r.u}</small></p>${r.html || ''}${r.b ? `<div class="bars">${r.b.map(b => `<span>${b.l}</span><i><u class="${b.h ? 'hi' : ''}" style="margin-left:${b.o}%;width:${b.w}%"></u></i><em>${b.t}</em>`).join('')}</div>` : ''}<ol class="steps">${r.s.map(([a, b]) => `<li><small>${a}</small><b>${b}</b></li>`).join('')}</ol>`;
}
function calc() {
  const k = tool(), A = by(C().calc, R.ch), v = my().vals[k.id], hide = drill && !drill.show;
  const form = k.w ? k.w.form(v, hide) : k.i.map(([a, l,, o]) => `<label for="f-${a}">${l}${Array.isArray(o) ? `<select id="f-${a}" data-k="${a}">${o.map(([x, y]) => `<option value="${x}">${y}</option>`).join('')}</select>` : `<input id="f-${a}" data-k="${a}" inputmode="${k.id === 'sinr' ? 'text' : o === 'digits' ? 'numeric' : 'decimal'}" autocomplete="off">`}</label>`).join('');
  return `${A.length > 1 ? `<label class="pick">เลือกเรื่องที่จะคำนวณ<select id="pick">${A.map(x => `<option value="${x.id}"${x === k ? ' selected' : ''}>${R.ch ? '' : `บท ${x.c}  `}${x.n}</option>`).join('')}</select></label>` : ''}
  <div class="calc"><div><h3>${k.n}</h3><p>${k.f}</p>${k.h ? `<p class="meta">${k.h}</p>` : ''}<div class="form" id="fields">${form}</div>${(k.p0 || []).length ? `<div class="row" style="margin-bottom:10px">${k.p0.map(([t], i) => `<button data-do="preset" data-v="${i}">${t}</button>`).join('')}</div>` : ''}
  <div class="row"><button class="go" data-do="drill">สุ่มโจทย์ให้คิดเอง</button><button data-do="reset0">กลับค่าเริ่มต้น</button></div>${k.w?.extra ? `<div class="extra" id="extra">${k.w.extra(v)}<p id="say" class="why" aria-live="polite" style="margin:0"></p></div>` : ''}</div>
  <div><div class="res" id="out"></div><div class="row" style="margin-top:14px">${src(k)}</div></div></div>`;
}

// ---------- สไลด์ ----------
const pic = (k, i) => `slides/${k}/${String(i + 1).padStart(2, '0')}.webp`;
const cell = (k, i, r) => `background-image:url(slides/${k}/all.webp);background-position:${i % 6 * 20}% ${r > 1 ? Math.floor(i / 6) / (r - 1) * 100 : 0}%`;
const box = {tab: '#panel', dock: '#dock', full: '#full'};
function viewer(k) {
  const v = view[k], c = find(COURSES, v.c), D = c.ch[v.ch], full = k === 'full';
  return `<div class="sv" data-k="${k}"><button class="pic" data-do="${full ? 'zoom' : 'full'}" aria-label="${full ? 'ซูม' : 'ขยายเต็มจอ'}"><img id="pic-${k}" alt=""></button>
  <div class="svb"><button class="nx" data-do="prev">${g('back')}ก่อนหน้า</button><p aria-live="polite"></p><button class="nx" data-do="fwd">ถัดไป<span class="fl">${g('back')}</span></button>${full ? '<button data-do="unfull" id="unfull">ปิดเต็มจอ</button>' : ''}</div>
  ${full ? '' : `<div class="more"><button data-do="full">เต็มจอ</button><button data-do="grid" aria-expanded="${!!v.grid}">ดูทุกหน้า</button>${LOCAL && D.url ? `<a href="${D.url}" target="_blank" rel="noopener">เปิดสไลด์ต้นฉบับบนเว็บ</a>` : ''}${LOCAL && D.file ? `<a href="${encodeURI(D.file)}" target="_blank" rel="noopener">เปิดไฟล์ PDF</a>` : ''}</div><div class="grid"${v.grid ? '' : ' hidden'}>${v.grid ? thumbs(v) : ''}</div>`}</div>`;
}
const thumbs = v => { const L = deck(v.c, v.ch), r = Math.ceil(L.length / 6); return L.map((p, i) => `<button data-do="at" data-v="${i}" aria-label="ไปหน้า ${p}"${i === v.i ? ' aria-current="true"' : ''}><i style="${cell(`${v.c}-${v.ch}`, i, r)}"></i>${p}</button>`).join(''); };
function paint(k) {
  const v = view[k], L = v && deck(v.c, v.ch), el = $(box[k] + ' .sv'); if (!v || !el) return;
  v.i = Math.max(0, Math.min(L.length - 1, v.i));
  const im = $('img', el), t = `หน้า ${L[v.i]} จาก ${last(L)}`, key = `${v.c}-${v.ch}`;
  im.src = pic(key, v.i); im.alt = `สไลด์บทที่ ${v.ch} ${t}`; $('.svb p', el).textContent = t;
  $('[data-do=prev]', el).disabled = v.i === 0; $('[data-do=fwd]', el).disabled = v.i === L.length - 1;
  $$('.grid button', el).forEach((b, i) => i === v.i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  for (const j of [v.i + 1, v.i - 1]) if (L[j]) new Image().src = pic(key, j);
  if (k === 'full') { const f = view[v.from]; f.i = v.i; paint(v.from); }
  else { my(v.c).page[v.ch] = v.i; save(); }
}
function slidesTab() {
  const c = C();
  if (!R.ch) { view.tab = null; return `<div class="decks">${chs(c).filter(k => deck(c.id, k)).map(k => `<a href="${link(c.id, k, 'slides')}"><img src="${pic(`${c.id}-${k}`, 0)}" alt="" loading="lazy" width="1440" height="810">บทที่ ${k} ${c.ch[k].n}<small>${last(deck(c.id, k))} หน้า</small></a>`).join('')}</div>`; }
  view.tab = {c: c.id, ch: R.ch, i: my().page[R.ch] || 0, grid: view.tab?.grid};
  queueMicrotask(() => paint('tab'));
  return viewer('tab');
}
function openDock(ch, i, from) {
  const d = $('#dock'), c = C(); back = from;
  view.dock = {c: c.id, ch, i: i ?? my().page[ch] ?? 0, grid: false};
  d.dataset.c = c.id; d.hidden = false; document.body.classList.add('docked');
  d.innerHTML = `<div class="ph"><h2>สไลด์บทที่ ${ch} ${c.ch[ch].n}</h2><button data-do="undock" id="undock">ปิดสไลด์</button></div>${viewer('dock')}`;
  d.scrollTop = 0; paint('dock'); lock(); label(); $('#undock').focus({preventScroll: true});
}
const label = () => { const b = $('#open'); if (b) b.textContent = view.dock ? 'ปิดสไลด์' : 'เปิดสไลด์'; };
function closeDock() { view.dock = null; $('#dock').hidden = true; $('#dock').innerHTML = ''; document.body.classList.remove('docked'); lock(); label(); if (back) $(back)?.focus({preventScroll: true}); }
function openFull(k) { view.full = {...view[k], from: k}; const f = $('#full'); f.hidden = false; f.innerHTML = viewer('full'); paint('full'); lock(); $('#unfull').focus(); }
function closeFull() { const k = view.full.from; view.full = null; $('#full').hidden = true; $('#full').innerHTML = ''; lock(); $(`${box[k]} .pic`)?.focus({preventScroll: true}); }
const lock = () => ROOT.classList.toggle('shut', !!view.full || !!view.dock && innerWidth < 1000);
const step = (k, d) => { view[k].i += d; paint(k); };

// ---------- ปุ่มทั้งหมด ----------
const DO = {
  ans(v) { const z = my().quiz[R.ch], i = z.items[z.at]; if (i.a !== null) return; i.a = +v; panel('#next'); },
  next() {
    const z = my().quiz[R.ch], N = z.items.length; let k = 1;
    while (k <= N && z.items[(z.at + k) % N].a !== null) k++;
    if (k <= N) z.at = (z.at + k) % N;
    else { z.at = N; if (R.ch && !z.redo) my().best[R.ch] = Math.max(my().best[R.ch] || 0, Math.round(z.items.filter(i => i.a === 0).length / N * 100)); }
    panel(z.at < N ? '#q' : '#panel'); top0();
  },
  jump(v) { my().quiz[R.ch].at = +v; panel('#q'); },
  again() { newQuiz(); panel('#q'); },
  redo() { newQuiz(my().quiz[R.ch].items.filter(i => i.a !== 0).map(i => i.id), true); panel('#q'); top0(); },
  theme() { const t = dark() ? 'light' : 'dark'; ROOT.dataset.theme = t; try { localStorage.setItem(THEME, t); } catch {} $$('[data-do=theme]').forEach(b => { b.outerHTML = themeBtn(); }); $('[data-do=theme]')?.focus({preventScroll: true}); },
  flip() { const d = pile(), f = $('#flash'); d.flip = !d.flip; f.classList.toggle('f', d.flip); $$('.face', f).forEach((e, i) => d.flip === !i ? e.setAttribute('aria-hidden', 'true') : e.removeAttribute('aria-hidden')); $('#fref').hidden = !d.flip; save(); },
  know() { keep(); const id = pile().ids[0]; my().known.push(id); for (const d of Object.values(my().cards)) { d.ids = d.ids.filter(x => x !== id); d.flip = false; } panel('#flash'); },
  later() { keep(); const d = pile(); d.ids.push(d.ids.shift()); d.flip = false; panel('#flash'); },
  undo() { if (!undo) return; const u = JSON.parse(undo); my().known = u.k; my().cards = u.c; undo = null; panel('#flash'); },
  reset() { keep(); const A = by(C().cards, R.ch).map(w => w.id); my().known = my().known.filter(x => !A.includes(x)); my().cards = {}; panel('#flash'); },
  mark(v) { keep(); const id = C().cards[v].id, s = my(), q = $('#find').value; s.known = s.known.includes(id) ? s.known.filter(x => x !== id) : [...s.known, id]; s.cards = {}; panel(); $('#find').value = q; $('#rows').innerHTML = rows(q); $(`[data-do=mark][data-v="${v}"]`)?.focus({preventScroll: true}); },
  preset(v) { const k = tool(); Object.assign(my().vals[k.id], Object.fromEntries(Object.entries(k.p0[v][1]).map(([a, b]) => [a, String(b)]))); drill = null; panel(`[data-do=preset][data-v="${v}"]`); },
  reset0() { const k = tool(); my().vals[k.id] = init(k); drill = null; panel('[data-do=reset0]'); },
  drill() {
    const k = tool(), was = JSON.stringify(my().vals[k.id]);
    for (let i = 0; i < 40; i++) {
      const t = my().vals[k.id];
      if (k.w) k.w.rand(t); else for (const [a, A] of Object.entries(k.r)) t[a] = String(A[Math.floor(Math.random() * A.length)]);
      if (!work(k).e && JSON.stringify(t) !== was) break;
    }
    drill = {}; panel('#myans'); $('#out').scrollIntoView({block: 'nearest'});
  },
  show() { drill.show = true; drill.say = ''; panel(); },
  dock() { if (view.dock) return closeDock(); const z = my().quiz[R.ch]; openDock(R.ch || (R.m === 'quiz' && z?.items[z.at] ? find(C().quiz, z.items[z.at].id).c : R.m === 'calc' ? tool().c : 1), null, '#open'); },
  ref(v) { const [ch, p] = v.split(':').map(Number); openDock(ch, deck(R.c, ch).lastIndexOf(p), `[data-do=ref][data-v="${v}"]`); },
  undock: closeDock, unfull: closeFull,
  full(v, b) { openFull(b.closest('.sv').dataset.k); },
  zoom(v, b) { b.closest('.sv').classList.toggle('z'); },
  prev(v, b) { step(b.closest('.sv').dataset.k, -1); }, fwd(v, b) { step(b.closest('.sv').dataset.k, 1); },
  grid(v, b) { const k = b.closest('.sv').dataset.k, g = $('.grid', b.closest('.sv')), o = view[k]; o.grid = !o.grid; g.hidden = !o.grid; g.innerHTML = o.grid ? thumbs(o) : ''; b.setAttribute('aria-expanded', o.grid); },
  at(v, b) { const e = b.closest('.sv'), k = e.dataset.k; view[k].i = +v; paint(k); e.scrollIntoView({block: 'nearest'}); }
};
const top0 = () => { if ($('#panel').getBoundingClientRect().top < 0) scrollTo(0, 0); };

document.addEventListener('click', e => { const b = e.target.closest('button[data-do]'); if (b && !b.disabled) DO[b.dataset.do](b.dataset.v, b); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'find') $('#rows').innerHTML = rows(t.value);
  else if (t.id === 'myans') drill.my = t.value;
  else if (t.dataset.k) { my().vals[tool().id][t.dataset.k] = t.value; if (drill?.show) drill = null; out(); save(); }
  else if (t.name && t.closest('#fields,#extra')) {
    const k = tool(), v = my().vals[k.id], F = {};
    for (const x of $$('#fields [name],#extra [name]')) if (x.type === 'checkbox') F[x.name] = x.checked; else if (x.type !== 'radio' || x.checked) F[x.name] = x.value;
    k.w.read(v, F, t.name);
    if (t.closest('#fields')) drill = null;
    if (k.w.sync) for (const [a, b] of Object.entries(k.w.sync(v))) { const x = $(`#fields [name="${a}"]`); if (x && x !== t) x.type === 'checkbox' ? x.checked = b : x.value = b; }
    out(); save();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'pick') { my().calc[R.ch] = e.target.value; drill = null; panel('#pick'); } });
document.addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id !== 'chk') return;
  const k = tool(), t = $('#myans').value.trim(); drill.my = t; let ok;
  if (!t) { drill.say = 'พิมพ์คำตอบก่อน'; out(); $('#myans').focus(); return; }
  if (k.w) ok = k.w.ok(my().vals[k.id], t);
  else { const x = Number(t.replace(/[−–]/, '-').replace(/,/g, '')), a = work(k).a; ok = Number.isFinite(x) && Math.abs(x - a) <= Math.max(Math.abs(a) * .015, .005); }
  if (ok) { drill.say = 'ถูกต้อง'; drill.show = true; panel('[data-do=drill]'); } else { drill.say = 'ยังไม่ใช่ ลองอีกครั้ง หรือกดดูวิธีทำ'; out(); $('#myans').focus(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (view.full) closeFull(); else if (view.dock) closeDock(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT/.test(e.target.tagName)) return;
  const d = {ArrowLeft: -1, ArrowRight: 1}[e.key], k = view.full ? 'full' : view.dock ? 'dock' : R.c && R.m === 'slides' && view.tab ? 'tab' : null;
  if (d && k) { e.preventDefault(); step(k, d); }
  else if (R.c && R.m === 'quiz' && !view.full && /^[1-4]$/.test(e.key)) $$('.opts button')[e.key - 1]?.click();
});
let x0 = null;
document.addEventListener('touchstart', e => { x0 = e.touches.length === 1 && e.target.closest('.pic') && !e.target.closest('.z') ? e.touches[0].clientX : null; }, {passive: true});
document.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0, s = e.target.closest('.sv'); x0 = null; if (s && Math.abs(d) > 50) step(s.dataset.k, d < 0 ? 1 : -1); });
addEventListener('resize', lock);

// ---------- เปลี่ยนหน้า ----------
const kind = r => !r.c ? 'home' : r.m ? 'play' : 'course';
function goal() {
  const h = /^#([a-z0-9]+)(?:-(\d+)-(quiz|cards|calc|slides))?$/.exec(location.hash), c = h && find(COURSES, h[1]), ch = h && h[2] ? +h[2] : 0;
  return !c ? {c: null, ch: 0, m: ''} : h[3] && (ch === 0 || c.ch[ch]) && count[h[3]](c, ch) ? {c: c.id, ch, m: h[3]} : {c: c.id, ch: 0, m: ''};
}
const moves = (next, first) => first === true || next.c !== R.c || kind(next) !== kind(R);
let turning = false;
// อ่านลิงก์ใหม่ตอนวาดเสมอ กดเร็วแค่ไหนหน้าก็ตรงกับลิงก์ล่าสุด
function draw(first) {
  const next = goal(), moved = moves(next, first); turning = false;
  if (view.full) closeFull();
  if (view.dock && (moved || next.m === 'slides' || innerWidth < 1000)) { back = null; closeDock(); }
  R = next; undo = drill = null; if (R.m !== 'slides') view.tab = null;
  if (!moved) { if (R.m) { panel(); $('#m-' + R.m)?.focus({preventScroll: true}); top0(); } }
  else { ({home, course, play: page})[kind(R)](); scrollTo(0, 0); }
  document.title = (R.c ? `${C().code} ${R.m ? chName(C(), R.ch) : C().th}` : 'แบบฝึกทบทวน') + (R.c ? ' | แบบฝึกทบทวน' : '');
}
function route(first) {
  if (turning) return;
  if (first === true || !moves(goal()) || !document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return draw(first);
  turning = true; const v = document.startViewTransition(() => draw());
  v.ready.catch(() => {}); v.finished.catch(() => {});
  setTimeout(() => { if (turning) v.skipTransition(); }, 250);
}
document.addEventListener('click', e => { for (const d of $$('details.sw[open]')) if (!d.contains(e.target) || e.target.closest('a')) d.open = false; });

function start(kept) {
  COURSES = LIST.map(l => ({ch: {}, quiz: [], cards: [], calc: [], ...(window.COURSES || []).find(x => x.id === l.id), ...l}));
  document.head.insertAdjacentHTML('beforeend', `<style>${LIST.map(l => `[data-c=${l.id}]{--c:${l.color};--fg:${l.fg || '#fff'}${l.a ? `;--a:light-dark(${l.a[0]},${l.a[1]})` : ''}}`).join('')}</style>`);
  let o = kept?.by ? kept : null;
  if (!o) try { o = JSON.parse(localStorage.getItem(KEY)); } catch {}
  S.recent = o?.recent;
  for (const c of COURSES) {
    const s = S.by[c.id] = {best: {}, quiz: {}, known: [], cards: {}, calc: {}, vals: {}, page: {}, ...o?.by?.[c.id]};
    s.known = s.known.filter(id => find(c.cards, id));
    for (const k in s.quiz) if (!s.quiz[k].items?.length || !s.quiz[k].items.every(i => find(c.quiz, i.id))) delete s.quiz[k];
    for (const k in s.cards) if (!s.cards[k].ids?.every(id => find(c.cards, id))) delete s.cards[k];
  }
  addEventListener('hashchange', route); route(true);
  ROOT.classList.add('first'); setTimeout(() => ROOT.classList.remove('first'), 1400);
}

// โหลดเนื้อหาตามทะเบียนวิชา ไฟล์ไหนเปิดไม่ได้ข้ามไป วิชาอื่นยังใช้ได้
const files = [...new Set(['slides', ...LIST.flatMap(l => l.data || [])])];
Promise.all(files.map(f => new Promise(ok => { const s = document.createElement('script'); s.src = `data/${f}.js`; s.async = false; s.onload = ok; s.onerror = ok; document.head.append(s); }))).then(() => start());
}
