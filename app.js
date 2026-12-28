{
const LIST = window.LIST;
let COURSES = [];
const MODES = [['quiz', 'ควิซ'], ['cards', 'บัตรคำ'], ['calc', 'คำนวณ'], ['slides', 'สไลด์']];
const KEY = 'practice-2569-v1', THEME = 'practice-theme', WHO = 'practice-me', GUEST = 'practice-guest', SITE = 'https://pepoykub.github.io/practice-2569/', ABC = 'กขคง', LOCAL = location.protocol === 'file:', ROOT = document.documentElement;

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
let S = {by: {}, days: [], t: 0}, R = {c: null, ch: 0, m: ''};
let undo = null, drill = null, back = null;
const view = {tab: null, dock: null, full: null};
const C = () => find(COURSES, R.c), my = (id = R.c) => S.by[id];
const AUTH = window.AUTH || {on: false};
// ME = null ยังไม่เข้าเว็บ  {guest: true} ใช้แบบไม่ล็อกอิน  {uid, name, email, photo} ล็อกอินแล้ว
let ME = null;
const mem = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }, json: k => { try { return JSON.parse(mem.get(k)); } catch { return null; } }};
const slot = (u = ME) => u && !u.guest ? `${KEY}:${u.uid}` : KEY;
const save = () => { if (ME) mem.set(slot(), JSON.stringify(S)); };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// เรียกเมื่อผู้เรียนทำอะไรที่ต้องจำ  เวลาแยกตามวิชา ใช้ตัดสินว่าเครื่องไหนใหม่กว่า
const touch = () => { if (R.c) my().t = Date.now(); S.t = Date.now(); const d = today(); if (!S.days.includes(d)) S.days = [...S.days, d].slice(-400); save(); cloud.later(); };
const run = () => { const has = new Set(S.days), d = new Date(); let k = 0; const key = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!has.has(key())) d.setDate(d.getDate() - 1); while (has.has(key())) { k++; d.setDate(d.getDate() - 1); } return k; };

const blank = o => !o?.last && !Object.keys(o?.best || {}).length && !o?.known?.length;
const most = (a = {}, b = {}) => { const o = {...a}; for (const k in b) o[k] = Math.max(o[k] ?? 0, b[k]); return o; };
// รวมความคืบหน้าสองชุด วิชาไหนใหม่กว่าใช้ชุดนั้น คะแนนดีที่สุดไม่หายทั้งสองฝั่ง
function merge(a, b, both) {
  if (!a?.by) return b; if (!b?.by) return a; const by = {};
  for (const id of new Set([...Object.keys(a.by), ...Object.keys(b.by)])) {
    const x = a.by[id], y = b.by[id]; if (!x || !y) { by[id] = x || y; continue; }
    const w = blank(y) || !blank(x) && (x.t || 0) >= (y.t || 0) ? x : y;
    by[id] = {...w, best: most(x.best, y.best), known: both ? [...new Set([...(x.known || []), ...(y.known || [])])] : w.known};
  }
  const n = (a.t || 0) >= (b.t || 0) ? a : b;
  return {by, recent: n.recent || a.recent || b.recent, days: [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-400), t: Math.max(a.t || 0, b.t || 0)};
}
function hydrate(o) {
  S = {by: {}, recent: o?.recent, days: Array.isArray(o?.days) ? o.days : [], t: o?.t || 0};
  for (const c of COURSES) {
    const s = S.by[c.id] = {best: {}, quiz: {}, known: [], cards: {}, calc: {}, vals: {}, page: {}, ...o?.by?.[c.id]};
    s.known = s.known.filter(id => find(c.cards, id));
    for (const k in s.quiz) if (!s.quiz[k].items?.length || !s.quiz[k].items.every(i => find(c.quiz, i.id))) delete s.quiz[k];
    for (const k in s.cards) if (!s.cards[k].ids?.every(id => find(c.cards, id))) delete s.cards[k];
  }
}
const cloud = {
  id: 0, state: '', busy: false,
  say(s) { this.state = s; const e = $('#sync'); if (e) e.textContent = this.text(); },
  text() { return {wait: 'กำลังบันทึกเข้าบัญชี', ok: 'บันทึกเข้าบัญชีแล้ว', err: 'ยังบันทึกเข้าบัญชีไม่ได้ เก็บไว้ในเครื่องนี้ก่อน แล้วจะลองใหม่ให้เอง'}[this.state] || 'กำลังเชื่อมต่อบัญชี'; },
  later(ms = 2500) { if (!ME || ME.guest) return; if (this.state !== 'err') this.say('wait'); clearTimeout(this.id); this.id = setTimeout(() => this.push(), ms); },
  async push(last) { if (!ME || ME.guest) return true; clearTimeout(this.id); this.id = 0; const u = ME.uid; try { await AUTH.store(JSON.stringify(S), S.t || 0, last); if (ME?.uid === u && !this.id) this.say('ok'); return true; } catch { if (ME?.uid === u) { this.say('err'); this.id ||= setTimeout(() => this.push(), 20000); } return false; } },
  // ดึงของในบัญชีมารวมกับของในเครื่อง คืนค่า false ถ้าต่อไม่ได้
  async pull() {
    if (!ME || ME.guest || this.busy) return false; this.busy = true; const u = ME.uid;
    try {
      const got = await AUTH.load(); if (ME?.uid !== u) return false; const was = JSON.stringify(S), next = merge(S, got);
      hydrate(next); save(); if (JSON.stringify(S) !== was) { if (kind(R) !== 'play') draw(true); else if (!drill && !/INPUT|SELECT/.test(document.activeElement?.tagName)) panel(); }
      if (!got || (S.t || 0) > (got.t || 0)) await this.push(); else this.say('ok'); this.at = Date.now(); return true;
    } catch { if (ME?.uid === u) this.say('err'); return false; } finally { this.busy = false; }
  }
};
// กล่องถาม  คืนค่า true เมื่อกดปุ่มหลัก
const ask = (h, p, yes, no) => new Promise(ok => {
  const d = document.createElement('dialog'); d.innerHTML = `<h2>${h}</h2><p>${p}</p><form method="dialog" class="row"><button class="go" value="y">${yes}</button>${no ? `<button value="n">${no}</button>` : ''}</form>`;
  document.body.append(d); d.addEventListener('close', () => { d.remove(); ok(d.returnValue === 'y'); }); d.showModal();
});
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

// ภาพประจำวิชา เส้นเดียวเหมือนวาดด้วยปากกา
const SIGN = {
  waves: '<path d="M2 19c12-12 32-12 44 0M8 26c9-9 23-9 32 0M14 33c6-6 14-6 20 0M24 40h.01"/>',
  stack: '<rect x="8" y="6" width="32" height="10" rx="2"/><rect x="8" y="19" width="32" height="10" rx="2"/><rect x="8" y="32" width="32" height="10" rx="2"/><path d="M14 11h.1M14 24h.1M14 37h.1M24 11h10M24 24h10M24 37h10"/>',
  shield: '<path d="M24 5l15 6v12c0 10-6 16-15 20C15 39 9 33 9 23V11z"/><path d="M17 24l5 5 9-10"/>',
  cloud: '<path d="M14 36a9 9 0 01-1-18 12 12 0 0123-1 9.500 9.500 0 01-1 19z"/>',
  net: '<circle cx="24" cy="24" r="5"/><circle cx="8" cy="12" r="4"/><circle cx="40" cy="12" r="4"/><circle cx="8" cy="37" r="4"/><circle cx="40" cy="37" r="4"/><path d="M11 15l9 6M37 15l-9 6M11 34l9-6M37 34l-9-6"/>',
  talk: '<path d="M6 36L15 10l9 26M9 28h12"/><circle cx="34" cy="29" r="7"/><path d="M41 21v15"/>',
  pills: '<rect x="4" y="16" width="40" height="17" rx="8.500" transform="rotate(-35 24 24)"/><path d="M19 17l10 14"/>',
  book: '<path d="M24 12c-5-4-11-5-18-4v30c7-1 13 0 18 4 5-4 11-5 18-4V8c-7-1-13 0-18 4zM24 12v30"/>'
};
const sign = c => `<svg class="sign" viewBox="0 0 48 48" aria-hidden="true">${SIGN[c.art] || SIGN.book}</svg>`;
const icon = k => window.ICONS?.[k] ? `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="var(--ink)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${window.ICONS[k]}</g></svg>` : '';
const GLYPH = {
  quiz: 'M4 6l2 2 3-4M4 15l2 2 3-4M13 6h7M13 16h7', cards: 'M8 3h10a2 2 0 012 2v11M5 7h9a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9a2 2 0 012-2z',
  calc: 'M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01', slides: 'M3 4h18v12H3zM12 16v4M8 20h8',
  back: 'M15 5l-7 7 7 7', next: 'M5 12h14M13 6l6 6-6 6', moon: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c.6-4 3.800-6 8-6s7.400 2 8 6', sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'
};
const g = k => `<svg class="g" viewBox="0 0 24 24" aria-hidden="true"><path d="${GLYPH[k]}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const dark = () => ROOT.dataset.theme === 'dark';
const themeBtn = () => `<button class="ib" data-do="theme" aria-label="${dark() ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}">${g(dark() ? 'sun' : 'moon')}</button>`;
const swap = c => `<details class="sw"><summary>เปลี่ยนวิชา</summary><div>${COURSES.map(o => `<a href="#${o.id}" data-c="${o.id}"${o === c ? ' aria-current="true"' : ''}>${sign(o)}<span>${o.th}<small>${o.code}${ready(o) ? '' : ' ยังไม่มีแบบฝึก'}</small></span></a>`).join('')}</div></details>`;
const face = () => ME.photo ? `<img src="${esc(ME.photo)}" alt="" referrerpolicy="no-referrer" width="34" height="34">` : `<i>${esc([...ME.name][0] || '')}</i>`;
const account = () => !ME ? '' : ME.guest ? (AUTH.on ? `<button class="acc" data-do="login">${g('user')}<span>เข้าสู่ระบบ</span></button>` : '')
  : `<details class="sw me"><summary aria-label="บัญชีของ ${esc(ME.name)}">${face()}<span>${esc(ME.name.split(' ')[0])}</span></summary><div><p><b>${esc(ME.name)}</b><small>${esc(ME.email)}</small></p><p class="meta" id="sync" aria-live="polite">${cloud.text()}</p><button data-do="logout">ออกจากระบบ</button><button class="quiet" data-do="wipe">ลบบัญชีและข้อมูลของฉัน</button></div></details>`;

// ---------- สมุด ----------
const doneIn = c => chs(c).filter(k => my(c.id).best[k] != null).length;
// ช่องติ๊กบอกว่าทำควิซจบบทไหนแล้ว
const ticks = c => `<i class="tick" aria-hidden="true">${chs(c).map(k => `<u${my(c.id).best[k] != null ? ' class="on"' : ''}></u>`).join('')}</i>`;
// ปรับความสูงของแต่ละส่วนให้ลงตัวกับเส้นบรรทัดของสมุด
const LINE = 32;
function snap() { for (const e of $$('.bt>*,.ch,.play #panel>*')) { e.style.marginBottom = ''; const x = e.getBoundingClientRect().height % LINE; if (x > .5 && x < LINE - .5) e.style.marginBottom = LINE - x + 'px'; } }
// โพสต์อิตบอกว่าควรทำอะไรต่อ
function note(c) {
  if (!ready(c)) return '';
  const r = resume(c), K = chs(c), s = my(c.id), z = r?.m === 'quiz' && s.quiz[r.ch], end = z && z.at >= z.items.length;
  const paper = (h, p, href, b) => `<div class="note"><h3>${h}</h3><p>${p}</p><a class="btn go" data-c="${c.id}" href="${href}">${b}</a></div>`;
  if (!r) return paper('เริ่มจากตรงนี้', 'ควิซบทที่ ' + K[0], to(c, K[0], 'quiz'), 'เริ่มเลย');
  if (!end) return paper('ทำต่อจากคราวก่อน', `${r.t}${r.ch ? 'บทที่ ' + r.ch : 'รวมทุกบท'}${r.at ? `<br>${r.at}` : ''}`, r.href, 'ทำต่อ');
  // ควิซที่ทำค้างไว้จบแล้ว ชวนไปบทที่ยังไม่ได้ทำ
  const left = K.filter(k => s.best[k] == null && count.quiz(c, k)), k = left.find(k => k > r.ch) ?? left[0];
  return k ? paper('บทต่อไป', 'ควิซบทที่ ' + k, link(c.id, k, 'quiz'), 'เริ่มเลย') : paper('ทำควิซครบทุกบทแล้ว', K.length > 1 ? 'ลองควิซรวมทุกบทไว้ทวนก่อนสอบ' : 'ทวนอีกรอบก่อนสอบได้', link(c.id, K.length > 1 ? 0 : K[0], 'quiz'), 'ไปทำควิซ');
}
const DOODLE = `<svg class="doodle" viewBox="0 0 300 196" aria-hidden="true"><path class="f1" d="M20 150h176v34H20z"/><path class="f2" d="M36 118h146v32H36z"/><path class="f3" d="M16 86h158v32H16z"/><path class="f4" d="M214 122h58v44a18 18 0 01-18 18h-22a18 18 0 01-18-18z"/><g class="f5"><path d="M40 72l112-26 5 18-112 26z"/></g><path class="ln" d="M4 184h292M20 150h176v34H20zM36 118h146v32H36zM16 86h158v32H16zM40 150v34M56 118v32M34 86v32M88 167h70M96 134h54M74 102h62M214 122h58v44a18 18 0 01-18 18h-22a18 18 0 01-18-18zM272 134h6a13 13 0 010 26h-7M230 108c-7-10 7-14 0-26M252 108c-7-10 7-14 0-26M40 72l112-26 5 18-112 26-16-5zM138 49l5 18"/></svg>`;

// ---------- หน้าเข้าเว็บ ----------
const GG = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg>';
function gate(msg = '') {
  const deck = 'cp422013-1', pin = (n, h) => `<div class="pin s${n}">${h}</div>`, pen = (n, w, h, d) => `<svg class="scrawl n${n}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${d}</svg>`;
  $('#app').innerHTML = `<div class="gate"><div class="pins" aria-hidden="true">${SLIDES[deck] ? pin(1, `<img src="slides/${deck}/01.webp" alt="">`) : ''}${pin(2, '<b>DMA</b><p>อุปกรณ์ขนข้อมูลเข้าออก RAM เอง CPU ไม่ต้องคัดลอก</p>')}
  ${pen(1, 120, 60, '<path d="M6 44C24 10 36 10 42 30s14 20 22 0 18-22 24-4 12 18 26 2" stroke="#f58a5f"/>')}${pen(2, 64, 64, '<path d="M32 6l7 17 19 2-14 13 4 19-16-10-16 10 4-19L6 25l19-2z" fill="#ffd95e"/>')}</div>
  <main id="panel" tabindex="-1"><p class="logo">แบบฝึกทบทวน</p><h1>วันนี้<mark>ทบทวน</mark><br>บทไหนดี</h1><p class="lead">ควิซพร้อมเฉลย บัตรคำ เครื่องคำนวณ <span>และสไลด์สรุปของทุกวิชา</span></p>
  <button class="gg" data-do="login">${GG}<span>ลงชื่อเข้าใช้ด้วย Google</span></button><p class="err" id="told" role="status">${msg}</p><button class="quiet" data-do="guest">ลองใช้ก่อนโดยไม่ล็อกอิน</button>
  <p class="fine">เราเก็บชื่อ อีเมล และผลการฝึก <span>เพื่อให้เปิดเครื่องไหนก็ทำต่อได้</span> <span>ลบทั้งหมดได้เองในเมนูบัญชี</span></p></main>
  <div class="pins" aria-hidden="true">${pin(3, '<b>SINR ต่างจาก SNR ตรงไหน</b><p><i>ก</i><span>มีค่ามากกว่า SNR เสมอ</span></p><p class="r"><i>ข</i><span>คิดคลื่นรบกวนด้วย</span></p><p><i>ค</i><span>ใช้กับย่าน 5 GHz เท่านั้น</span></p>')}${pin(4, '<b>ทำควิซแล้ว 3 บท</b><span class="tick"><u class="on"></u><u class="on"></u><u class="on"></u><u></u><u></u></span>')}
  ${pen(3, 92, 72, '<path d="M6 60C10 26 40 10 80 14M66 4l16 10-12 14" stroke="#4d7cf3"/>')}${pen(4, 150, 54, '<path d="M14 16h100v22H14zM114 16l28 11-28 11zM30 16v22" fill="#ffd95e" transform="rotate(-10 75 27)"/>')}</div></div>`;
}

// ---------- หน้าแรก ----------
const quizState = (c, ch) => {
  const s = my(c.id), b = s.best[ch], z = s.quiz[ch], did = z && !z.redo ? z.items.filter(i => i.a !== null).length : 0;
  return b != null ? `ควิซดีสุด ${b}%` : did ? `ทำไปแล้ว ${did}/${z.items.length} ข้อ` : '';
};
function resume(c) {
  const L = c && ready(c) && my(c.id).last;
  if (!L || L.ch && !c.ch[L.ch] || !count[L.m]?.(c, L.ch)) return null;
  const z = my(c.id).quiz[L.ch], did = z?.items.filter(i => i.a !== null).length, D = deck(c.id, L.ch);
  const at = L.m === 'quiz' && did && z.at < z.items.length ? `ทำไปแล้ว ${did} จาก ${z.items.length} ข้อ` : L.m === 'slides' && D ? `หน้า ${D[my(c.id).page[L.ch] || 0]} จาก ${last(D)}` : '';
  return {href: link(c.id, L.ch, L.m), m: L.m, t: MODES.find(x => x[0] === L.m)[1], ch: L.ch, at};
}
function home() {
  const c = find(COURSES, S.recent), now = c && resume(c) ? c : COURSES.find(ready), d = run();
  $('#app').innerHTML = `<div class="home"><header class="bar w"><a class="logo" href="#home">แบบฝึกทบทวน</a><div class="tools">${themeBtn()}${account()}</div></header>
  <div class="w"><main class="sheet cols" id="main" tabindex="-1"><div class="bt"><h1>ทบทวนวิชาไหนดี</h1><p class="meta">${ME.guest ? 'เลือกวิชาแล้วเริ่มทำทีละบทได้เลย' : 'สวัสดี ' + esc(ME.name.split(' ')[0])}${d > 1 ? `<span>เรียนต่อเนื่อง ${d} วัน</span>` : ''}</p></div>
  <aside>${now ? note(now) : ''}${DOODLE}</aside>
  <nav class="list" aria-label="เลือกวิชา">${COURSES.map(c => `<a class="plot${ready(c) ? '' : ' off'}" data-c="${c.id}" href="#${c.id}">${sign(c)}<span><b>${c.th}</b></span><em>${ready(c) ? `${doneIn(c)} จาก ${chs(c).length} บท${ticks(c)}` : 'ยังไม่มีแบบฝึก'}</em></a>`).join('')}</nav>
  <footer>คำถามเรียบเรียงจากสไลด์ของแต่ละวิชา ใช้ทบทวน ไม่ใช่ข้อสอบจริง${ME.guest ? ` ตอนนี้ความคืบหน้าเก็บไว้ในเครื่องนี้เท่านั้น${LOCAL ? ` ถ้าอยากล็อกอินให้เปิดที่ <a href="${SITE}">เว็บจริง</a>` : ''}` : ''}</footer></main></div></div>`;
}

// ---------- หน้ารวมของวิชา ----------
function course() {
  const c = C(), K = chs(c), s = my();
  const acts = ch => modes(c, ch).map(([m, t]) => `<a class="act" href="${link(c.id, ch, m)}" aria-label="${t} ${esc(chName(c, ch))}">${t}<small>${amount(c, ch, m)}</small></a>`).join('');
  $('#app').innerHTML = `<div class="course" data-c="${c.id}"><header class="bar w"><a class="back" href="#home">${g('back')}<span>ทุกวิชา</span></a><div class="tools">${swap(c)}${themeBtn()}${account()}</div></header>
  <div class="w"><main class="sheet cols" id="main" tabindex="-1"><div class="bt"><h1><mark>${c.th}</mark></h1><p class="meta">${c.code}${c.en ? ' ' + c.en : ''}</p>${ready(c) ? `<p class="meta">ทำควิซแล้ว ${doneIn(c)} จาก ${K.length} บท${c.cards.length ? `<span>จำได้ ${s.known.length} จาก ${c.cards.length} คำ</span>` : ''}</p>` : ''}</div>
  <aside>${note(c)}</aside>
  ${ready(c) ? `<div class="list">${K.map(k => { const q = quizState(c, k), b = s.best[k]; return `<article class="ch${b != null ? ' on' : ''}">${deck(c.id, k) ? `<a class="th" href="${link(c.id, k, 'slides')}" aria-label="เปิดสไลด์บทที่ ${k}"><img src="slides/${c.id}-${k}/01.webp" alt="" loading="lazy" width="1440" height="810"></a>` : `<div class="th no" aria-hidden="true">${k}</div>`}
    <div class="cb"><h2>${k}. ${c.ch[k].n}</h2><p class="meta">${b != null ? '<i class="tick" aria-hidden="true"><u class="on"></u></i>' : ''}${q || 'ยังไม่ได้ทำ'}</p><div class="acts">${acts(k)}</div></div></article>`; }).join('')}
  ${K.length > 1 ? `<article class="ch all"><div class="cb"><h2>รวมทุกบท</h2><p class="meta">คละเนื้อหาทั้งวิชา ไว้ทวนก่อนสอบ</p><div class="acts">${acts(0)}</div></div></article>` : ''}</div>`
  : `<div class="list empty"><h2>หน้านี้ยังว่างอยู่</h2><p>เมื่อมีสไลด์หรือเอกสารของวิชานี้แล้ว ควิซ บัตรคำ และสไลด์สรุปจะขึ้นที่นี่</p><p class="row"><a class="btn go" href="#home">เลือกวิชาอื่น</a></p></div>`}</main></div></div>`;
}

// ---------- หน้าฝึก ----------
function page() {
  const c = C(), K = chs(c).length + 1;
  $('#app').innerHTML = `<div class="play" data-c="${c.id}"><header class="bar w"><a class="back" href="#${c.id}" aria-label="กลับไปหน้ารวมวิชา ${esc(c.th)}">${g('back')}<span>${c.th}</span></a><div class="tools">${swap(c)}${themeBtn()}${account()}</div></header>
  <div class="w desk"><div class="idx"><nav class="rail" aria-label="เลือกบท" id="rail" style="--n:${K}"></nav></div><div class="sheet"><nav class="tabs" aria-label="วิธีฝึก" id="tabs"></nav><main id="panel" tabindex="-1"></main></div></div></div>`;
  panel();
}
function rail() {
  const c = C();
  $('#tabs').innerHTML = modes(c, R.ch).map(([m, t]) => `<a id="m-${m}" href="${link(c.id, R.ch, m)}"${m === R.m ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  $('#rail').innerHTML = [0, ...chs(c)].map(k => `<a href="${to(c, k, R.m)}"${k === R.ch ? ' aria-current="page"' : ''} aria-label="${esc(chName(c, k))}" title="${esc(chName(c, k))}"><b>${k || 'รวม'}</b>${k && my().best[k] != null ? '<u></u>' : ''}</a>`).join('');
  const on = $('#rail [aria-current]'), box = $('#rail'); if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + 30;
}
function panel(focus) {
  $('.play').dataset.m = R.m; rail();
  const c = C(), slides = R.m === 'slides', can = count.slides(c, R.ch);
  $('#panel').innerHTML = `<div class="ph"><h2>${chName(c, R.ch)}</h2>${slides ? (R.ch && count.quiz(c, R.ch) ? `<a class="btn go" href="${link(c.id, R.ch, 'quiz')}">ทำควิซบทนี้</a>` : '') : can ? `<button data-do="dock" id="open">${view.dock ? 'ปิดสไลด์' : 'เปิดสไลด์'}</button>` : ''}</div>` + {quiz, cards, calc, slides: slidesTab}[R.m]();
  if (R.m === 'calc') { const k = tool(); if (!k.w) $$('#panel [data-k]').forEach(e => { e.value = my().vals[k.id][e.dataset.k]; }); out(); }
  my().last = {ch: R.ch, m: R.m}; S.recent = R.c; save(); snap();
  if (focus) $(focus)?.focus({preventScroll: true});
}
const src = x => x.p && deck(R.c, x.c) ? `<button data-do="ref" data-v="${x.c}:${x.p}">ดูสไลด์บท ${x.c} หน้า ${x.p}</button>${x.pdf ? `<span class="meta">PDF อาจารย์หน้า ${x.pdf}</span>` : ''}` : '';

// ---------- ควิซ ----------
const newQuiz = (ids, redo) => { my().quiz[R.ch] = {at: 0, redo: !!redo, items: mix(ids || by(C().quiz, R.ch).map(q => q.id)).slice(0, 20).map(id => ({id, p: mix(find(C().quiz, id).a.map((_, i) => i)), a: null}))}; };
function quiz() {
  if (!my().quiz[R.ch]) newQuiz();
  const z = my().quiz[R.ch], N = z.items.length, good = z.items.filter(i => i.a === 0).length, done = z.items.filter(i => i.a !== null).length;
  const dots = `<span class="dots" role="group" aria-label="เลือกข้อ">${z.items.map((i, k) => `<button data-do="jump" data-v="${k}" class="${i.a === null ? '' : i.a === 0 ? 'r' : 'x'}"${k === z.at ? ' aria-current="true"' : ''} aria-label="ข้อ ${k + 1}${i.a === null ? '' : i.a === 0 ? ' ถูก' : ' ผิด'}"></button>`).join('')}</span>`;
  if (z.at >= N) {
    const nx = R.ch && chs(C()).find(k => k > R.ch && count.quiz(C(), k)), bad = z.items.filter(i => i.a !== 0), pc = Math.round(good / N * 100);
    return `<div class="at"><p class="meta">ตรวจแล้ว ${N} ข้อ</p>${dots}</div><div class="score"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M62 7C94 4 117 27 114 60c-3 34-31 54-62 51C20 107 3 83 7 52 11 24 37 6 78 11" pathLength="100"/></svg><p class="big">${good}/${N}</p></div><div>${R.ch && !z.redo ? `<p class="lamp">ติ๊กบทที่ ${R.ch} ในสมุดให้แล้ว</p>` : ''}<h3>${pc === 100 ? 'ถูกทุกข้อ เก่งมาก' : pc >= 80 ? 'แม่นแล้ว เหลืออีกนิดเดียว' : pc >= 50 ? 'มาถูกทางแล้ว ทบทวนข้อที่ผิดอีกรอบ' : 'ลองอ่านสไลด์ของข้อที่ผิด แล้วทำใหม่'}</h3><p class="meta">ตอบถูก ${pc}%</p><div class="row">${bad.length ? `<button class="go" data-do="redo">ทำเฉพาะข้อที่ผิด ${bad.length} ข้อ</button>` : ''}${!z.redo && nx ? `<a class="btn${bad.length ? '' : ' go'}" href="${link(R.c, nx, 'quiz')}">ไปควิซบทที่ ${nx}</a>` : ''}<button${bad.length || nx ? ' class="quiet"' : ''} data-do="again">เริ่มชุดใหม่</button></div></div></div>
    ${bad.length ? `<ul class="miss">${bad.map(i => { const q = find(C().quiz, i.id); return `<li><b>${q.q}</b><p><strong>${q.a[0]}</strong><br><span class="pen">${q.w}</span></p><div class="row">${src(q)}</div></li>`; }).join('')}</ul>` : ''}`;
  }
  const i = z.items[z.at], q = find(C().quiz, i.id), an = i.a !== null, left = z.items.some(x => x.a === null);
  return `<div class="at"><p class="meta">ข้อ ${z.at + 1} จาก ${N}${R.ch ? '' : ` (บทที่ ${q.c})`}${done ? `<span>ตอบถูก ${good} จาก ${done}</span>` : ''}</p>${dots}</div><h3 class="q" id="q" tabindex="-1">${q.q}</h3>
  <div class="opts${an ? ' an' : ''}">${i.p.map((o, k) => { const x = an && o === 0 ? 'r' : an && o === i.a ? 'x' : ''; return `<button data-do="ans" data-v="${o}"${an ? ' disabled' : ''} class="${x}"><b>${ABC[k]}</b><span>${q.a[o]}</span>${x ? `<em>${x === 'r' ? 'ถูก' : 'ผิด'}</em>` : ''}</button>`; }).join('')}</div>
  ${an ? `<div class="why${i.a === 0 ? '' : ' no'}" id="why"><strong>${i.a === 0 ? (z.run > 2 ? `ถูกติดกัน ${z.run} ข้อ` : 'ถูกต้อง') : `ยังไม่ใช่ ข้อที่ถูกคือ ${ABC[i.p.indexOf(0)]}`}</strong><p>${q.w}</p><div class="row">${src(q)}</div></div>` : ''}
  <div class="row">${an ? `<button class="go" id="next" data-do="next" aria-describedby="why">${left ? 'ข้อต่อไป' : 'ดูผล'}</button>` : '<button data-do="next">ข้ามไปก่อน</button>'}<button class="quiet" data-do="again">เริ่มชุดใหม่</button></div>`;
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
const step = (k, d) => { view[k].i += d; paint(k); touch(); };

// ---------- ปุ่มทั้งหมด ----------
const DO = {
  ans(v) { const z = my().quiz[R.ch], i = z.items[z.at]; if (i.a !== null) return; i.a = +v; z.run = i.a === 0 ? (z.run || 0) + 1 : 0; panel('#next'); },
  next() {
    const z = my().quiz[R.ch], N = z.items.length; let k = 1;
    while (k <= N && z.items[(z.at + k) % N].a !== null) k++;
    if (k <= N) z.at = (z.at + k) % N;
    else { z.at = N; if (R.ch && !z.redo) { my().best[R.ch] = Math.max(my().best[R.ch] || 0, Math.round(z.items.filter(i => i.a === 0).length / N * 100)); } }
    panel(z.at < N ? '#q' : '#panel'); top0();
  },
  jump(v) { my().quiz[R.ch].at = +v; panel('#q'); },
  again() { newQuiz(); panel('#q'); },
  redo() { newQuiz(my().quiz[R.ch].items.filter(i => i.a !== 0).map(i => i.id), true); panel('#q'); top0(); },
  async login() {
    const say = t => { const e = $('#told'); if (e) e.textContent = t; else if (t) ask('เข้าสู่ระบบไม่สำเร็จ', t, 'ตกลง'); };
    // เบราว์เซอร์ในแอปแชต Google ไม่ให้ล็อกอิน ต้องเปิดในเบราว์เซอร์ของเครื่อง
    if (/\bLine\//i.test(navigator.userAgent)) { location.href = `${location.pathname}?openExternalBrowser=1${location.hash}`; return; }
    if (/FBAN|FBAV|Instagram|Messenger/i.test(navigator.userAgent)) return say('หน้านี้เปิดอยู่ในแอปแชต ให้กดเมนูแล้วเลือกเปิดใน Chrome หรือ Safari ก่อน แล้วค่อยเข้าสู่ระบบ');
    say(''); try { await AUTH.ready(); await AUTH.login(); } catch (e) {
      if (/popup-closed|cancelled-popup/.test(e.code)) return;
      say(e.code === 'auth/popup-blocked' ? 'เบราว์เซอร์บล็อกหน้าต่างล็อกอินไว้ อนุญาตป๊อปอัปของเว็บนี้ แล้วกดอีกครั้ง' : e.code === 'auth/network-request-failed' || e.message === 'sdk' ? 'เชื่อมต่อระบบล็อกอินไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' : 'ล็อกอินไม่สำเร็จ ลองกดอีกครั้ง ' + (e.code ? `(${e.code})` : ''));
    }
  },
  guest() { mem.set(GUEST, '1'); enter({guest: true}); },
  async logout() { const ok = await cloud.push(); if (!ok && !await ask('ออกจากระบบเลยไหม', 'ความคืบหน้าล่าสุดยังบันทึกเข้าบัญชีไม่ได้ ถ้าออกตอนนี้ส่วนที่เพิ่งทำจะหายไป', 'ออกเลย', 'อยู่ต่อ')) return; const k = slot(); leave(); mem.set(k, null); try { await AUTH.logout(); } catch {} },
  async wipe() { if (!await ask('ลบบัญชีและข้อมูลทั้งหมดไหม', 'คะแนน คำที่จำได้ และความคืบหน้าของทุกวิชาจะถูกลบถาวร กู้คืนไม่ได้', 'ลบถาวร', 'ไม่ลบ')) return; clearTimeout(cloud.id); const k = slot(); try { await AUTH.remove(); leave(); mem.set(k, null); } catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code)) ask('ลบไม่สำเร็จ', 'ตรวจอินเทอร์เน็ตแล้วลองใหม่ ถ้ายังไม่ได้ให้ออกจากระบบ เข้าใหม่ แล้วลบอีกครั้ง', 'ตกลง'); } },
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

const WRITES = new Set('ans next jump again redo flip know later undo reset mark preset reset0 drill show at'.split(' '));
document.addEventListener('click', e => { const b = e.target.closest('button[data-do]'); if (!b || b.disabled) return; const k = b.dataset.do; DO[k](b.dataset.v, b); if (WRITES.has(k) && R.c) touch(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'find') $('#rows').innerHTML = rows(t.value);
  else if (t.id === 'myans') drill.my = t.value;
  else if (t.dataset.k) { my().vals[tool().id][t.dataset.k] = t.value; if (drill?.show) drill = null; out(); touch(); }
  else if (t.name && t.closest('#fields,#extra')) {
    const k = tool(), v = my().vals[k.id], F = {};
    for (const x of $$('#fields [name],#extra [name]')) if (x.type === 'checkbox') F[x.name] = x.checked; else if (x.type !== 'radio' || x.checked) F[x.name] = x.value;
    k.w.read(v, F, t.name);
    if (t.closest('#fields')) drill = null;
    if (k.w.sync) for (const [a, b] of Object.entries(k.w.sync(v))) { const x = $(`#fields [name="${a}"]`); if (x && x !== t) x.type === 'checkbox' ? x.checked = b : x.value = b; }
    out(); touch();
  }
});
document.addEventListener('change', e => { if (e.target.id === 'pick') { my().calc[R.ch] = e.target.value; drill = null; panel('#pick'); } });
document.addEventListener('submit', e => {
  if (e.target.id !== 'chk') return; e.preventDefault();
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
function draw(first) {
  if (!ME) { document.title = 'แบบฝึกทบทวน'; return gate(); }
  const next = goal(), moved = first === true || next.c !== R.c || kind(next) !== kind(R);
  if (view.full) closeFull();
  if (view.dock && (moved || next.m === 'slides' || innerWidth < 1000)) { back = null; closeDock(); }
  R = next; undo = drill = null; if (R.m !== 'slides') view.tab = null;
  if (!moved) { if (R.m) { panel(); $('#m-' + R.m)?.focus({preventScroll: true}); top0(); } }
  else { ({home, course, play: page})[kind(R)](); scrollTo(0, 0); snap(); }
  document.title = R.c ? `${C().code} ${R.m ? chName(C(), R.ch) : C().th} | แบบฝึกทบทวน` : 'แบบฝึกทบทวน';
}
document.addEventListener('click', e => { const b = e.target.closest('.note .go'); if (b) S.recent = b.dataset.c; });
addEventListener('resize', () => snap()); document.fonts?.ready.then(() => snap());
document.addEventListener('click', e => { for (const d of $$('details.sw[open]')) if (!d.contains(e.target) || e.target.closest('a')) d.open = false; });

// เข้าเว็บด้วยบัญชี u  first = จำไว้จากครั้งก่อน ยังไม่ได้ยืนยันกับ Google
async function enter(u, first) {
  ME = u; hydrate(mem.json(slot())); if (u.guest) return draw(true);
  mem.set(WHO, JSON.stringify(u)); mem.set(GUEST, null);
  if (first) return draw(true);
  const b = $('.gate .gg span'); if (b) b.textContent = 'กำลังเปิดสมุด'; else draw(true);
  await cloud.pull(); if (ME !== u) return; if (b) draw(true);
  // เคยฝึกไว้ก่อนล็อกอินในเครื่องนี้ ถามครั้งเดียวว่าจะรวมไหม
  const old = mem.json(KEY), seen = `practice-asked:${u.uid}`;
  if (old?.by && !mem.get(seen) && Object.values(old.by).some(x => Object.keys(x.best || {}).length || x.known?.length || Object.values(x.quiz || {}).some(z => z.items?.some(i => i.a !== null)))) {
    const yes = await ask('รวมความคืบหน้าในเครื่องนี้เข้าบัญชีไหม', 'มีผลการฝึกที่ทำไว้ก่อนล็อกอิน ถ้าเป็นของคุณ รวมเข้าบัญชีได้เลย ถ้าเป็นของคนอื่นที่ใช้เครื่องนี้ ไม่ต้องรวม', 'รวมเข้าบัญชี', 'ไม่รวม');
    if (ME !== u) return; mem.set(seen, '1'); if (yes) { hydrate(merge(S, old, true)); S.t = Date.now(); save(); mem.set(KEY, null); cloud.later(0); draw(true); }
  }
}
function leave() { ME = null; mem.set(WHO, null); mem.set(GUEST, null); clearTimeout(cloud.id); cloud.id = 0; cloud.state = ''; S = {by: {}, days: [], t: 0}; draw(true); }
function start() {
  COURSES = LIST.map(l => ({ch: {}, quiz: [], cards: [], calc: [], ...(window.COURSES || []).find(x => x.id === l.id), ...l}));
  document.head.insertAdjacentHTML('beforeend', `<style>${LIST.map(l => `[data-c=${l.id}]{--c:${l.color}}`).join('')}</style>`);
  addEventListener('hashchange', draw);
  if (!AUTH.on) return enter({guest: true});
  const was = mem.json(WHO); if (was?.uid) enter(was, true); else if (mem.get(GUEST)) enter({guest: true}); else gate();
  AUTH.watch(u => {
    if (u) { if (ME?.uid === u.uid) { ME = u; mem.set(WHO, JSON.stringify(u)); cloud.pull(); } else enter(u); }
    else if (ME && !ME.guest) leave();
  }).catch(() => { if (ME && !ME.guest) cloud.say('err'); });
  document.addEventListener('visibilitychange', () => { if (!ME || ME.guest) return; if (document.hidden) { if (cloud.id) cloud.push(true); } else if (Date.now() - (cloud.at || 0) > 30000 && !cloud.id) cloud.pull(); });
}

// โหลดเนื้อหาตามทะเบียนวิชา ไฟล์ไหนเปิดไม่ได้ข้ามไป วิชาอื่นยังใช้ได้
const files = [...new Set(['slides', ...LIST.flatMap(l => l.data || [])])];
Promise.all(files.map(f => new Promise(ok => { const s = document.createElement('script'); s.src = `data/${f}.js`; s.async = false; s.onload = ok; s.onerror = ok; document.head.append(s); }))).then(() => start());
}
