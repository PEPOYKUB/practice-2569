// ภาพปกของแต่ละวิชา วาดด้วย SVG ใช้สีของวิชาเอง  --c สีวิชา  --c1 เข้ม  --c2 อ่อน  --c3 จาง
{
const W = '#fff', INK = '#12172b', SUN = '#ffc94d';
const wrap = (k, s) => `<svg class="art-${k}" viewBox="0 0 600 400" preserveAspectRatio="xMid${k === 'waves' ? 'YMax' : 'YMid'} slice" aria-hidden="true">${s}</svg>`;

// แผ่นสี่เหลี่ยมมุมเฉียง ใช้วางซ้อนเป็นชั้นของระบบ
const slab = (y, i, top, left, right, led) => {
  const x = 300, w = 152, h = 70, t = 26;
  const lights = [.14, .24, .34].map((k, j) => `<path d="M${x - w + w * k} ${y + h * k + 10}l9 4.2v9l-9-4.2z" fill="${j === i % 3 ? SUN : led}"/>`).join('');
  const slot = `<path d="M${x - w + w * .56} ${y + h * .56 + 12}l${w * .32} ${h * .32}v6l${-w * .32} ${-h * .32}z" fill="${led}" opacity=".75"/>`;
  return `<g class="u${i}"><path d="M${x} ${y - h}l${w} ${h}-${w} ${h}-${w}-${h}z" fill="${top}"/><path d="M${x - w} ${y}l${w} ${h}v${t}l-${w}-${h}z" fill="${left}"/><path d="M${x + w} ${y}l-${w} ${h}v${t}l${w}-${h}z" fill="${right}"/>${lights}${slot}</g>`;
};
const shield = (k, f) => `<path transform="translate(300 200) scale(${[1, .76, .53][k - 1]}) translate(-300 -200)" d="M300 14c44 34 96 52 154 54v120c0 96-58 160-154 200-96-40-154-104-154-200V68c58-2 110-20 154-54z" fill="${f}"/>`;

const net = () => {
  const A = [[96, 110], [96, 290]], B = [[232, 60], [232, 200], [232, 340]], C = [[368, 60], [368, 200], [368, 340]], D = [[486, 200]];
  const join = (P, Q) => P.flatMap(p => Q.map(q => `M${p}L${q}`)).join('');
  const dot = (P, r, f) => P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');
  return `<path d="${join(A, B)}${join(B, C)}${join(C, D)}" stroke="var(--c2)" stroke-width="4" opacity=".7"/><path class="u1" d="M96 290L232 200 368 60 486 200" fill="none" stroke="${SUN}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
  ${dot(A, 32, W)}${dot(B, 32, 'var(--c2)')}${dot(C, 32, 'var(--c2)')}<g class="u2">${dot([B[1], C[0]], 32, SUN)}</g><g class="u3"><circle cx="486" cy="200" r="62" fill="var(--c1)"/><circle cx="486" cy="200" r="44" fill="${W}"/><circle cx="486" cy="200" r="18" fill="${INK}"/></g>`;
};

window.ART = {
  waves: () => wrap('waves', `${[[430, 'var(--c1)', .45], [345, 'var(--c1)', .8], [262, 'var(--c2)', .55], [180, 'var(--c3)', 1], [104, W, 1]].map(([r, f, o], i) => `<circle class="u${i + 1}" cx="300" cy="400" r="${r}" fill="${f}" opacity="${o}"/>`).join('')}<circle cx="300" cy="400" r="48" fill="${SUN}"/>
    <g class="d1"><rect x="92" y="118" width="70" height="118" rx="15" fill="${W}"/><rect x="101" y="130" width="52" height="82" rx="6" fill="${INK}"/><path d="M114 178c8-8 18-8 26 0M106 168c12-13 30-13 42 0" stroke="${SUN}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="127" cy="190" r="4" fill="${SUN}"/><path d="M119 224h16" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>
    <g class="d2"><g transform="translate(0 78)"><rect x="264" y="26" width="72" height="72" rx="16" fill="${SUN}"/><rect x="284" y="46" width="32" height="32" rx="6" fill="${INK}"/><path d="M282 26V12M300 26V12M318 26V12M282 112V98M300 112V98M318 112V98M264 44h-14M264 62h-14M264 80h-14M350 44h-14M350 62h-14M350 80h-14" stroke="${SUN}" stroke-width="5" stroke-linecap="round"/></g></g>
    <g class="d3"><path d="M446 138h30l7 26h-44zM446 236h30l7-26h-44z" fill="var(--c3)"/><circle cx="461" cy="187" r="40" fill="${W}"/><circle cx="461" cy="187" r="28" fill="${INK}"/><path d="M461 170v18l12 8" stroke="${SUN}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`),
  stack: () => wrap('stack', slab(264, 1, '#1d2747', INK, '#0b0f20', 'var(--c2)') + slab(213, 2, 'var(--c2)', '#a8542f', '#8a3d1b', W) + slab(162, 3, W, 'var(--c3)', '#e9b7a1', INK) + slab(111, 4, SUN, '#e79f1c', '#cc850c', INK) + `<path class="u4" d="M300 80l66 31-66 31-66-31z" fill="${INK}"/><path class="u4" d="M300 96l32 15-32 15-32-15z" fill="${SUN}"/>`),
  shield: () => wrap('shield', `<g fill="var(--c2)" opacity=".4">${Array.from({length: 84}, (_, i) => `<circle cx="${25 + i % 12 * 50}" cy="${32 + Math.floor(i / 12) * 56}" r="5"/>`).join('')}</g>${shield(1, 'var(--c1)')}${shield(2, 'var(--c2)')}${shield(3, W)}<g class="u4"><circle cx="300" cy="180" r="30" fill="${INK}"/><path d="M288 194h24l12 64h-48z" fill="${INK}"/></g><circle cx="175" cy="32" r="11" fill="${SUN}"/><circle cx="525" cy="256" r="11" fill="${SUN}"/><circle cx="75" cy="312" r="11" fill="${SUN}"/>`),
  cloud: () => { const cl = f => `<g fill="${f}"><circle cx="212" cy="186" r="66"/><circle cx="300" cy="138" r="92"/><circle cx="394" cy="180" r="72"/><rect x="146" y="180" width="320" height="72" rx="36"/></g>`;
    return wrap('cloud', `<g class="u1" transform="translate(40 -26)">${cl('var(--c1)')}</g>${[[196, 318, SUN], [248, 356, W], [300, 330, 'var(--c2)'], [352, 362, SUN], [404, 312, W]].map(([x, y, f], i) => `<g class="d${i % 3 + 1}"><path d="M${x} 240V${y}" stroke="${W}" stroke-width="7"/><rect x="${x - 18}" y="${y - 10}" width="36" height="36" rx="9" fill="${f}"/></g>`).join('')}${cl(W)}<g class="u2">${['var(--c)', SUN, 'var(--c2)', 'var(--c2)', 'var(--c)', SUN].map((f, i) => `<rect x="${244 + i % 3 * 40}" y="${128 + Math.floor(i / 3) * 40}" width="32" height="32" rx="7" fill="${f}"/>`).join('')}</g>`); },
  net: () => wrap('net', net()),
  talk: () => wrap('talk', `<g class="u1"><rect x="96" y="44" width="316" height="226" rx="48" fill="${W}"/><path d="M150 250v84l92-72z" fill="${W}"/><text x="254" y="216" text-anchor="middle" font-family="Anuphan,Leelawadee UI,sans-serif" font-weight="700" font-size="176" fill="${INK}">Aa</text></g><g class="u2"><rect x="336" y="196" width="180" height="130" rx="38" fill="${INK}"/><path d="M474 306v64l-76-52z" fill="${INK}"/><g fill="var(--c)"><circle cx="384" cy="261" r="13"/><circle cx="426" cy="261" r="13"/><circle cx="468" cy="261" r="13"/></g></g>`),
  pills: () => wrap('pills', `<circle cx="486" cy="92" r="54" fill="var(--c2)"/><path d="M448 92h76" stroke="var(--c)" stroke-width="9" stroke-linecap="round"/><circle cx="118" cy="312" r="46" fill="var(--c1)"/><path d="M96 290l44 44" stroke="var(--c2)" stroke-width="8" stroke-linecap="round"/><circle cx="120" cy="96" r="22" fill="${SUN}"/><circle cx="492" cy="318" r="28" fill="var(--c3)"/>
    <g transform="rotate(-34 300 204)"><g class="u1"><path d="M300 136H164a68 68 0 000 136h136z" fill="${W}"/><path d="M164 160h96" stroke="var(--c3)" stroke-width="13" stroke-linecap="round"/></g><g class="u2"><path d="M300 136h136a68 68 0 010 136H300z" fill="${SUN}"/><path d="M326 160h96" stroke="#ffe3a1" stroke-width="13" stroke-linecap="round"/></g></g>`),
  // ลายกลาง สำหรับวิชาที่ยังไม่ได้วาดภาพ
  tiles: () => wrap('tiles', Array.from({length: 24}, (_, i) => { const x = i % 6 * 100, y = Math.floor(i / 6) * 100, k = (i * 7 + Math.floor(i / 6) * 3) % 5, f = [W, 'var(--c1)', 'var(--c2)', SUN, 'var(--c3)'][k]; return [`<path d="M${x} ${y}h100a100 100 0 01-100 100z" fill="${f}"/>`, `<circle cx="${x + 50}" cy="${y + 50}" r="34" fill="${f}"/>`, `<path d="M${x + 100} ${y}v100H${x}a100 100 0 01100-100z" fill="${f}"/>`][(i + Math.floor(i / 6)) % 3]; }).join(''))
};
}
