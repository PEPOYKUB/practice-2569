// เครื่องคำนวณของ CP422013 บทละ 1 ตัว
// w.init ค่าเริ่มต้น  w.form ช่องกรอก  w.read เก็บค่าจากช่อง  w.rand สุ่มโจทย์  w.fn คืนคำตอบและวิธีทำ  w.ok ตรวจคำตอบ
{
const pick = a => a[Math.floor(Math.random() * a.length)];
const int = (v, a, b) => { const x = Number(v); return String(v).trim() !== '' && Number.isInteger(x) && x >= a && x <= b ? x : null; };
const same = (text, x) => { const v = Number(String(text).replace(/,/g, '')); return Number.isFinite(v) && Math.abs(v - x) <= Math.max(Math.abs(x) * .015, .005); };
const ipNum = s => { const m = /^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(s); if (!m) return null; const o = m.slice(1).map(Number); return o.some(x => x > 255) ? null : ((o[0] << 24 | o[1] << 16 | o[2] << 8 | o[3]) >>> 0); };
const ipStr = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255].join('.');
const maskOf = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
const oct3 = m => m.toString(8).padStart(3, '0');

const K = [
{id: 'risk', c: 1, p: 13, n: 'คะแนนความเสี่ยง', f: 'คะแนน = โอกาสเกิด × ผลกระทบ   ค่าละ 1 ถึง 3', q: 'ความเสี่ยงนี้ได้กี่คะแนน', u: 'คะแนน', w: {
  init: {l: '3', i: '2', ev: 'อดีตพนักงานเข้าระบบ', ca: 'บัญชียังไม่ถูกปิด', ef: 'เกรดถูกแก้'},
  form: t => UI.seg('l', 'โอกาสเกิด', t.l, ['1', '2', '3']) + UI.seg('i', 'ผลกระทบ', t.i, ['1', '2', '3']),
  read: (t, F) => { t.l = F.l; t.i = F.i; t.ev = F.ev ?? t.ev; t.ca = F.ca ?? t.ca; t.ef = F.ef ?? t.ef; },
  rand: t => { t.l = pick(['1', '2', '3']); t.i = pick(['1', '2', '3']); },
  ok: (t, x) => same(x, t.l * t.i),
  fn: t => {
    const s = t.l * t.i, lv = x => x >= 6 ? 'h' : x >= 3 ? 'm' : 'l';
    let g = ''; for (const i of [3, 2, 1]) for (const l of [1, 2, 3]) g += `<i class="${lv(l * i)}${l === +t.l && i === +t.i ? ' sel' : ''}">${l * i}</i>`;
    return {a: s, u: 'คะแนน', l: {h: 'ระดับสูง ต้องจัดการก่อน', m: 'ระดับกลาง วางแผนจัดการ', l: 'ระดับต่ำ เฝ้าดู'}[lv(s)],
      s: [['โอกาส × ผลกระทบ', `${t.l} × ${t.i} = ${s}`], ['เกณฑ์ในสไลด์', '6 ถึง 9 สูง,  3 ถึง 5 กลาง,  1 ถึง 2 ต่ำ']],
      html: `<div class="heat" role="img" aria-label="ตารางความเสี่ยง 3 คูณ 3 ช่องที่เลือกได้ ${s} คะแนน">${g}</div><p class="meta">แนวนอนคือโอกาส 1 ถึง 3 แนวตั้งคือผลกระทบ แถวบนสุดคือ 3</p>`}; },
  extra: t => `<h3>เขียนประโยคความเสี่ยง</h3><div class="form">${UI.text('ev', 'เหตุการณ์', t.ev)}${UI.text('ca', 'จุดอ่อน', t.ca)}${UI.text('ef', 'ผลกระทบ', t.ef)}</div>`,
  say: t => `หาก${t.ev || '…'} เนื่องจาก${t.ca || '…'} อาจทำให้${t.ef || '…'}`}},

{id: 'lcpu', c: 2, p: 7, n: 'นับ Logical CPU', f: 'จำนวนที่ OS มองเห็น = Socket × Core × Thread', q: 'OS มองเห็นกี่ Logical CPU', u: 'ตัว', w: {
  init: {s: '2', c: '8', t: '2'},
  form: t => UI.num('s', 'Socket (1–8)', t.s) + UI.num('c', 'Core ต่อ Socket (1–128)', t.c) + UI.seg('t', 'Thread ต่อ Core', t.t, ['1', '2']),
  read: (t, F) => { t.s = F.s; t.c = F.c; t.t = F.t; },
  rand: t => { t.s = pick(['1', '2', '4']); t.c = pick(['4', '6', '8', '10', '12', '16', '24', '32']); t.t = pick(['1', '2']); },
  ok: (t, x) => same(x, t.s * t.c * t.t),
  fn: t => {
    const s = int(t.s, 1, 8), c = int(t.c, 1, 128), h = +t.t;
    if (s === null || c === null) return {e: 'ใส่ Socket 1 ถึง 8 และ Core 1 ถึง 128'};
    const box = k => `<div class="sock">Socket ${k + 1}<div>${c <= 32 ? `<i${h === 2 ? ' class="two"' : ''}></i>`.repeat(c) : c + ' Core'}</div></div>`;
    return {a: s * c * h, u: 'Logical CPU', l: 'OS มองเห็น', s: [['Core จริง', `${s} × ${c} = ${s * c}`], ['คูณ Thread ต่อ Core', `${s * c} × ${h} = ${s * c * h}`]],
      html: `<div class="cores" aria-hidden="true">${Array.from({length: s}, (_, k) => box(k)).join('')}</div>${h === 2 ? '<p class="meta">1 ช่องคือ 1 Core ขีดกลางคือแบ่งเป็น 2 Thread ที่ใช้ Core ร่วมกัน</p>' : ''}`}; }}},

{id: 'raid', c: 3, p: 28, n: 'ความจุ RAID', f: 'ไล่ 5 ขั้น: ดิบ → หัก RAID → แปลงเป็น TiB → หัก File System → กันพื้นที่ว่าง', q: 'หลังหัก RAID เหลือกี่ TB', u: 'TB', w: {
  init: {lv: '6', n: '8', sz: '4', sp: '0', rs: '20'},
  form: t => UI.sel('lv', 'แบบ RAID', t.lv, ['0', '1', '5', '6', '10'].map(x => [x, 'RAID ' + x])) + UI.num('n', 'ดิสก์ทั้งหมด (ลูก)', t.n) + UI.num('sz', 'ลูกละ (TB)', t.sz) + UI.num('sp', 'Hot Spare (ลูก)', t.sp) + UI.num('rs', 'กันพื้นที่ว่าง (%)', t.rs),
  read: (t, F) => { for (const k of ['lv', 'n', 'sz', 'sp', 'rs']) t[k] = F[k]; },
  rand: t => { t.lv = pick(['0', '5', '6', '10']); t.n = pick(['4', '6', '8', '10', '12']); t.sz = pick(['2', '4', '8', '10', '16']); t.sp = '0'; t.rs = '20'; },
  ok(t, x) { const r = this.fn(t); return !r.e && same(x, r.a); },
  fn: t => {
    const all = int(t.n, 1, 48), sp = int(t.sp, 0, 8), rs = int(t.rs, 0, 90), z = Number(t.sz), lv = t.lv, f = UI.n;
    if (all === null || sp === null || rs === null || !(z > 0 && z <= 100)) return {e: 'ใส่ดิสก์ 1 ถึง 48 ลูก ลูกละไม่เกิน 100 TB  Hot Spare ไม่เกิน 8 ลูก และกันพื้นที่ไม่เกิน 90%'};
    const n = all - sp, min = {0: 2, 1: 2, 5: 3, 6: 4, 10: 4}[lv];
    if (n < min) return {e: `RAID ${lv} ต้องใช้ดิสก์อย่างน้อย ${min} ลูก ตอนนี้เหลือ ${Math.max(n, 0)} ลูก`};
    if (lv === '1' && n !== 2) return {e: 'RAID 1 ในบทนี้ใช้คู่ละ 2 ลูก ถ้ามีมากกว่านี้ให้ลอง RAID 10'};
    if (lv === '10' && n % 2) return {e: `RAID 10 ต้องใช้จำนวนคู่ ตอนนี้มี ${n} ลูก`};
    const [k, how, die, io] = {0: [n, `${n} × ${f(z)}`, 'เสียไม่ได้เลย', 1], 1: [1, `1 × ${f(z)}`, '1 ลูก', 2], 5: [n - 1, `(${n} − 1) × ${f(z)}`, '1 ลูก', 4], 6: [n - 2, `(${n} − 2) × ${f(z)}`, '2 ลูก', 6], 10: [n / 2, `${n} ÷ 2 × ${f(z)}`, 'คู่ละ 1 ลูก', 2]}[lv];
    const raw = all * z, cap = k * z, T = 1e12 / 2 ** 40, tib = cap * T, fs = tib * .98, use = fs * (1 - rs / 100), d = x => f(x, 3);
    return {a: cap, u: 'TB', l: `ความจุหลังหัก RAID ${lv}`,
      b: UI.top([['ดิบ', raw * T, 0, f(raw) + ' TB'], ['หัก RAID', tib, 0, f(cap) + ' TB'], ['เป็น TiB', tib, 0, d(tib) + ' TiB'], ['หัก FS', fs, 0, d(fs) + ' TiB'], ['ใช้ได้จริง', use, 0, d(use) + ' TiB', 1]]),
      s: [['หัก RAID', `${how} = ${f(cap)} TB`], ['แปลงเป็น TiB', `${f(cap)} × 0.909 = ${d(tib)} TiB`], ['หัก File System 2%', `${d(tib)} × 0.98 = ${d(fs)} TiB`], [`กันพื้นที่ว่าง ${rs}%`, `${d(fs)} × ${f(1 - rs / 100)} = ${d(use)} TiB`], ['ดิสก์เสียได้', die], ['I/O ต่อการเขียน 1 ครั้ง', String(io)]]}; }}},

{id: 'chmod', c: 4, p: 29, n: 'แปลงสิทธิ์ rwx เป็นเลข', f: 'r = 4   w = 2   x = 1   แล้วบวกกันทีละกลุ่ม', q: 'สิทธิ์ที่เลือกไว้ เขียนเป็นเลขอะไร', u: '', w: {
  init: {m: 0o640},
  form: (t, hide) => `<table class="perm"><thead><tr><td></td><th scope="col">อ่าน</th><th scope="col">เขียน</th><th scope="col">รัน</th></tr></thead><tbody>${['เจ้าของ', 'กลุ่ม', 'คนอื่น'].map((w, r) => `<tr><th scope="row">${w}</th>${['r', 'w', 'x'].map((x, c) => { const b = 8 - r * 3 - c; return `<td><label><input type="checkbox" name="b${b}" aria-label="${w} ${x}"${t.m >> b & 1 ? ' checked' : ''}><span aria-hidden="true">${x}</span></label></td>`; }).join('')}</tr>`).join('')}</tbody></table>${hide ? '' : UI.num('oct', 'หรือพิมพ์เลข 3 หลัก', oct3(t.m))}`,
  read: (t, F, name) => {
    if (name === 'oct') { t.bad = !/^[0-7]{3}$/.test(F.oct); if (!t.bad) t.m = parseInt(F.oct, 8); return; }
    t.bad = false; t.m = 0; for (let b = 0; b < 9; b++) if (F['b' + b]) t.m |= 1 << b; },
  sync: t => { if (t.bad) return {}; const o = {oct: oct3(t.m)}; for (let b = 0; b < 9; b++) o['b' + b] = !!(t.m >> b & 1); return o; },
  rand: t => { t.bad = false; t.m = pick([0o640, 0o750, 0o644, 0o755, 0o600, 0o700, 0o664, 0o775, 0o440, 0o710]); },
  ok: (t, x) => String(x).trim() === oct3(t.m),
  fn: t => {
    if (t.bad) return {e: 'ใส่เลข 3 หลัก แต่ละหลัก 0 ถึง 7'};
    const part = k => t.m >> k & 7, str = v => (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + (v & 1 ? 'x' : '-'), o = oct3(t.m);
    const line = v => `${str(v)}  =  ${v & 4} + ${v & 2} + ${v & 1} = ${v}`;
    return {a: o, u: '', l: str(part(6)) + str(part(3)) + str(part(0)), s: [['เจ้าของ', line(part(6))], ['กลุ่ม', line(part(3))], ['คนอื่น', line(part(0))], ['คำสั่ง', `chmod ${o} report.sh`]],
      html: part(0) & 2 ? '<p class="err">คนอื่นเขียนได้ เสี่ยงมาก ให้เฉพาะเมื่อจำเป็นจริง</p>' : ''}; }}},

{id: 'subnet', c: 5, p: 20, n: 'คำนวณ Subnet', f: 'Block = 256 − เลข Mask ชุดที่ไม่ใช่ 255', q: 'IP นี้อยู่ใน Network ใด', u: '', w: {
  init: {ip: '192.168.10.70', p: '26', ip2: '192.168.10.130'},
  form: t => UI.text('ip', 'IP Address', t.ip) + UI.sel('p', 'ขนาด', t.p, Array.from({length: 25}, (_, i) => [String(i + 8), '/' + (i + 8)])),
  read: (t, F) => { t.ip = F.ip; t.p = F.p; t.ip2 = F.ip2 ?? t.ip2; },
  rand: t => { t.ip = `192.168.${pick([10, 20, 30, 50])}.${1 + Math.floor(Math.random() * 254)}`; t.p = pick(['25', '26', '27', '28', '29']); },
  ok: (t, x) => { const m = /^\s*([\d.]+)\s*(?:\/\s*(\d+))?\s*$/.exec(x); return !!m && (!m[2] || m[2] === t.p) && ipNum(m[1]) === ((ipNum(t.ip) & maskOf(+t.p)) >>> 0); },
  fn: t => {
    const ip = ipNum(t.ip), p = +t.p;
    if (ip === null) return {e: 'IP ต้องเป็นเลข 4 ชุด ชุดละ 0 ถึง 255 เช่น 192.168.10.70'};
    const m = maskOf(p), net = (ip & m) >>> 0, bc = (net | ~m) >>> 0;
    if (p === 32) return {a: ipStr(ip) + '/32', u: '', l: 'เครื่องเดียว', s: [['ความหมาย', 'ไม่มีช่วงให้แบ่ง']]};
    if (p === 31) return {a: ipStr(net) + '/31', u: '', l: 'ลิงก์จุดต่อจุด', s: [['ใช้ได้ทั้ง 2 เบอร์', `${ipStr(net)} และ ${ipStr(bc)}`]]};
    const k = Math.floor(p / 8), at = x => x >>> (24 - 8 * k) & 255, mo = at(m), block = 256 - mo, v = at(ip), lo = at(net), cnt = 256 / block;
    const seq = Array.from({length: Math.min(cnt, 4)}, (_, i) => i * block).join(', ') + (cnt > 4 ? ', …' : '');
    return {a: `${ipStr(net)}/${p}`, u: '', l: 'อยู่ใน Network',
      html: cnt > 1 && cnt <= 8 ? `<div class="rng" role="img" aria-label="แบ่งได้ ${cnt} ช่วง อยู่ช่วงที่ ${lo / block + 1}">${Array.from({length: cnt}, (_, i) => `<i${i * block === lo ? ' class="on"' : ''}>.${i * block}</i>`).join('')}</div>` : '',
      s: [['Mask', ipStr(m)], ['หา Block', `256 − ${mo} = ${block}`], ['แบ่งช่วง', seq], ['Network', `${v} อยู่ในช่วงที่เริ่มด้วย ${lo}  ได้ ${ipStr(net)}`], ['Broadcast', `${lo} + ${block} − 1 = ${lo + block - 1}  ได้ ${ipStr(bc)}`], ['ใช้ได้จริง', `${ipStr(net + 1)} ถึง ${ipStr(bc - 1)}`], ['จำนวนเครื่อง', `2^${32 - p} − 2 = ${(2 ** (32 - p) - 2).toLocaleString('en-US')}`]]}; },
  extra: t => `<h3>ปลายทางอยู่วงเดียวกันไหม</h3><div class="form">${UI.text('ip2', 'IP ปลายทาง', t.ip2)}</div>`,
  say: (t, hide) => {
    const a = ipNum(t.ip), b = ipNum(t.ip2), m = maskOf(+t.p);
    if (a === null || b === null) return 'ใส่ IP ให้ครบทั้งสองช่อง';
    if (hide) return 'ตอบโจทย์ด้านบนก่อน แล้วจะบอกให้';
    const to = `${ipStr((b & m) >>> 0)}/${t.p}`;
    return ((a & m) >>> 0) === ((b & m) >>> 0) ? `วงเดียวกัน (${to}) ส่งตรงได้เลย` : `คนละวง ปลายทางอยู่ ${to} ต้องส่งผ่าน Gateway`; }}}
];
COURSES.find(c => c.id === 'cp422013').calc = K;
}
