// บัญชีผู้ใช้  ล็อกอินด้วย Google ผ่าน Firebase และเก็บความคืบหน้าไว้ในเอกสารของแต่ละคน
// ค่าเชื่อมต่ออยู่ใน data/firebase.js  ถ้าไม่มีไฟล์นั้น หรือเปิดจากไฟล์ในเครื่อง เว็บจะทำงานแบบไม่ล็อกอิน
// ใครอ่านหรือเขียนอะไรได้ กำหนดด้วยกฎใน firestore.rules ไม่ใช่ที่ไฟล์นี้
{
const CFG = window.FIREBASE, SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
const on = !!CFG && location.protocol !== 'file:';
let auth = null, boot = null;
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(Error('sdk')); }; document.head.append(s); });
const person = u => u && {uid: u.uid, name: u.displayName || u.email || 'ผู้เรียน', email: u.email || '', photo: u.photoURL || ''};
const ready = () => boot ||= (async () => {
  if (!window.firebase?.app) await script(SDK + 'firebase-app-compat.js');
  if (!window.firebase.auth) await script(SDK + 'firebase-auth-compat.js');
  if (!firebase.apps.length) firebase.initializeApp(CFG);
  auth = firebase.auth(); auth.languageCode = 'th'; return auth;
})().catch(e => { boot = null; throw e; });
const google = () => { const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({prompt: 'select_account'}); return p; };
async function call(method, body, last) {
  const u = auth?.currentUser; if (!u) throw Error('signed-out');
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents/users/${u.uid}`, {method, headers: {Authorization: 'Bearer ' + await u.getIdToken(), ...(body && {'Content-Type': 'application/json'})}, body: body && JSON.stringify(body), keepalive: !!last && !!body && JSON.stringify(body).length < 60000});
  if (r.status === 404 && method === 'GET') return null; if (!r.ok) throw Error('store ' + r.status); return r.json();
}
window.AUTH = {
  on, ready,
  // เรียก f ทุกครั้งที่สถานะล็อกอินเปลี่ยน รวมครั้งแรกตอนเปิดเว็บ
  watch: async f => { (await ready()).onAuthStateChanged(u => f(person(u))); },
  login: () => auth.signInWithPopup(google()), logout: () => auth.signOut(),
  load: async () => { const d = await call('GET'); return d ? JSON.parse(d.fields.data.stringValue) : null; },
  store: (text, at, last) => call('PATCH', {fields: {data: {stringValue: text}, at: {integerValue: String(at)}}}, last),
  // ลบความคืบหน้าก่อน แล้วลบบัญชี  Firebase ให้ยืนยันตัวตนอีกครั้งถ้าล็อกอินไว้นานแล้ว
  remove: async () => {
    const u = auth.currentUser; if (Date.now() - Date.parse(u.metadata.lastSignInTime) > 240000) await u.reauthenticateWithPopup(google());
    await call('DELETE'); await u.delete();
  }
};
}
