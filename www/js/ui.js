// Pengendali UI: mode layar, adegan visual novel, aksi sentuh.
import * as E from './engine.js';
import * as P from './pages.js';
import { CASES, NPC, PHASES, PROGRAMS } from './data.js';
import { tpl, rp, rpShort } from './util.js';
import { sfx, soundOn, setSound } from './sfx.js';

const $ = (id) => document.getElementById(id);
let S = null;
const UI = { mode: 'title', tab: 'beranda', sub: { desa: 'dash', keuangan: 'kas' }, scene: null, modal: null, sm: null, loan: { bank: 'kop', pokok: 5_000_000, tenor: 12 }, form: { nama: '', panggilan: '', gender: 'L', gelar: '', pasangan: 'Sari', anak: 'Dika' }, preview: false, type: null };

export function fit() {
  const s = Math.min(innerWidth / 1080, innerHeight / 1920);
  $('stage').style.transform = `translate(-50%,-50%) scale(${s})`;
}
export function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms); }

const todOf = () => PHASES[S?.cur ? S.cur.phase : (S?.queue[0]?.phase ?? 4)].tod;
const phaseIdx = () => (S?.cur ? S.cur.phase : (S?.queue[0]?.phase ?? 4));
function setBg(loc, tod) {
  const f = tod === 'siang' ? `bg_${loc}.png` : `tod/bg_${loc}_${tod}.png`;
  $('bg').style.backgroundImage = `url(assets/backgrounds/${f})`;
}
const txt = (t) => P.esc(tpl(S, t));

// ---------------- render utama ----------------
export function render() {
  const hud = $('hud'), nav = $('nav'), scr = $('screen');
  if (UI.mode === 'title') { setBg('desa', 'pagi'); hud.hidden = true; nav.hidden = true; scr.innerHTML = P.title(!!E.load()); }
  else if (UI.mode === 'identity') { setBg('kantor', 'pagi'); hud.hidden = true; nav.hidden = true; scr.innerHTML = P.identity(UI.form); }
  else if (UI.mode === 'over') { setBg('kantor', 'malam'); hud.hidden = true; nav.hidden = true; scr.innerHTML = P.over(S, E.evaluate(S), UI.preview); }
  else if (UI.mode === 'summary') { hud.hidden = true; nav.hidden = false; nav.innerHTML = P.nav(S, 'beranda'); scr.innerHTML = P.summary(S, UI.sm); }
  else if (UI.mode === 'scene') renderScene();
  else {
    nav.hidden = false; nav.innerHTML = P.nav(S, UI.tab);
    if (UI.tab === 'beranda') { setBg('kantor', todOf()); hud.hidden = false; hud.innerHTML = P.hud(S, phaseIdx()); scr.innerHTML = P.beranda(S); }
    else { hud.hidden = true; scr.innerHTML = { warga: P.warga, desa: P.desa, keuangan: P.keuangan, profil: P.profil }[UI.tab](S, UI); }
  }
  renderModal();
}
function renderModal() {
  const m = $('modal'); const M = UI.modal;
  if (!M) { m.hidden = true; m.innerHTML = ''; return; }
  const h = {
    msg: () => P.modalMsg(M.title, M.body), doc: () => P.modalDoc(M.doc), inbox: () => P.modalInbox(S), settings: () => P.modalSettings(S, soundOn(), !!S && UI.mode !== 'title' && UI.mode !== 'identity'),
    pick: () => P.modalProgramPick(S), prop: () => P.modalProposal(S, M.id), txn: () => P.modalTxn(S, M.id), loan: () => P.modalLoan(S, UI.loan), loand: () => P.modalLoanDetail(S, M.id),
    svpick: () => P.modalSvPick(S, M.id, M.kind, UI.kros), gadai: () => P.modalGadai(S), bansos: () => P.modalBansos(S), tugas: () => P.modalTugas(S, M.who),
  }[M.type];
  m.hidden = false; m.innerHTML = h();
}
const modal = (type, o = {}) => { UI.modal = { type, ...o }; renderModal(); };
const closeModal = () => { UI.modal = null; renderModal(); };

// ---------------- adegan ----------------
function sceneSprite(enc, line) {
  const [spk, expr] = line;
  let key = enc.npc || 'budi';
  if (spk !== 'budi' && spk !== 'narasi' && NPC[spk]) key = spk;
  return P.sprite(key, expr === 'netral' || NPC[key]?.sil && false ? expr : expr);
}
function renderScene() {
  const sc = UI.scene; const enc = sc.enc || E.getEnc(S); const ph = sc.phase ?? S.cur.phase; const hud = $('hud'), nav = $('nav'), scr = $('screen');
  setBg(enc.loc, PHASES[ph].tod);
  hud.hidden = false; hud.innerHTML = P.hud(S, ph); nav.hidden = false; nav.innerHTML = P.nav(S, enc.tab || 'beranda');
  let line, body = '', chips = '';
  const lines = enc.lines.map((l) => [l[0], l[1], l[2]]);
  if (sc.stage === 'result') {
    line = sc.result.res; chips = (sc.result.deltas || []).filter((d) => d.k !== 'prop').map((d) => `<span class="dchip ${d.val > 0 ? 'up' : 'down'}">${d.label} ${d.val > 0 ? '+' : ''}${d.money ? rpShort(d.val) : d.val}</span>`).join('') + (sc.result.deltas || []).filter((d) => d.k === 'prop').map((d) => `<span class="dchip up">${P.esc(d.label)}</span>`).join('');
  } else line = lines[sc.i];
  const name = P.speakerName(S, line[0]);
  const last = sc.stage === 'dialog' && sc.i === lines.length - 1;
  const docBtn = enc.doc ? `<button class="docchip" data-act="doc">${P.ic('ic_doc', 'xs')} Dokumen</button>` : '';
  const opts = last ? `<div id="choices" style="display:none;flex-direction:column;gap:12px">${enc.choices.map((c, i) => { const ok = E.choiceOk(S, c); return `<button class="choice ${ok ? (c.style || '') : 'off'}" data-act="${ok ? 'choice' : 'nop'}" data-i="${i}">${c.ic ? P.ic(c.ic, 's') : ''}<span>${txt(c.t)}${!ok && c.hint ? `<small>${P.esc(c.hint)}</small>` : ''}</span></button>`; }).join('')}</div>` : '';
  const next = sc.stage === 'result' ? `<button class="btn block" data-act="resnext">${P.ic('ic_arrow', 's')} Lanjut</button>` : '';
  scr.innerHTML = `${sceneSprite(enc, line)}<div class="scene-panel">
    <div class="nametag">${name ? `<span>${P.esc(name)}</span>` : ''}${NPC[line[0]]?.peran && !['budi', 'sari', 'dika'].includes(line[0]) ? `<small>${NPC[line[0]].peran}</small>` : ''}${docBtn}</div>
    <div class="dialog ${line[0] === 'narasi' ? 'narasi' : ''}" data-act="dlg"><span id="dtext"></span><div class="arrow" id="darrow" style="display:none"></div>${chips ? `<div class="chips">${chips}</div>` : ''}</div>${opts}${next}</div>`;
  typeText(tpl(S, line[2]), () => { const c = $('choices'); if (c) c.style.display = 'flex'; const a = $('darrow'); if (a && !c && sc.stage === 'dialog') a.style.display = 'block'; });
}
function typeText(full, done) {
  const el = $('dtext'); clearInterval(UI.timer); let i = 0;
  UI.finish = () => { clearInterval(UI.timer); if (el) el.textContent = full; UI.typing = false; UI.finish = null; done?.(); };
  UI.typing = true;
  UI.timer = setInterval(() => { i += 2; if (el) el.textContent = full.slice(0, i); if (i >= full.length) UI.finish(); }, 20);
}

// ---- lompatan waktu (layar hitam) ----
const JAM = [8, 10, 13, 16, 19.5];
function skipText(from, to) {
  if (from == null) return UI.newDay ? (to === 0 ? 'Keesokan paginya' : 'Keesokan harinya') : null;
  if (to <= from) return null;
  const dh = JAM[to] - JAM[from];
  if (dh % 1 !== 0 || Math.random() < 0.3) return to === 4 ? 'Malam harinya' : 'Beberapa jam kemudian';
  return `${dh} jam kemudian`;
}
export function timeSkip(text, cb) {
  const el = $('skip'); if (!text) { cb(); return; }
  el.querySelector('span').textContent = text; el.classList.add('on'); UI.busy = true; clearTimeout(timeSkip.t);
  let done = false; const fin = () => { if (done) return; done = true; UI.busy = false; el.removeEventListener('click', fin); cb(); setTimeout(() => el.classList.remove('on'), 80); };
  el.addEventListener('click', fin); timeSkip.t = setTimeout(fin, 1700);
}
function startNext() {
  const enc = E.nextEncounter(S);
  if (!enc) { UI.mode = 'game'; UI.tab = 'beranda'; render(); return; }
  const ph = S.cur.phase; const txt = skipText(UI.lastPhase, ph); const first = UI.newDay; UI.lastPhase = ph; UI.newDay = false;
  const go = () => { UI.mode = 'scene'; UI.scene = { i: 0, stage: 'dialog' }; sfx(ph === 0 ? 'door' : 'paper'); E.save(S); render(); };
  if (txt && !(first && S.day === 0)) timeSkip(txt, go); else go();
}
function afterScene(ctx) {
  if (S.over) { UI.mode = 'over'; UI.preview = false; sfx('bad'); render(); return; }
  if (ctx?.openLoan) { UI.mode = 'game'; UI.tab = 'keuangan'; UI.sub.keuangan = 'pri'; render(); modal('loan'); return; }
  if (ctx?.openGadai) { UI.mode = 'game'; UI.tab = 'keuangan'; UI.sub.keuangan = 'pri'; render(); modal('gadai'); return; }
  if (S.queue.length) startNext(); else { UI.mode = 'game'; UI.tab = 'beranda'; render(); }
}
function endDay() {
  UI.sm = E.daySummary(S); E.endDay(S);
  if (S.over) { UI.mode = 'over'; UI.preview = false; } else UI.mode = 'summary';
  sfx('notif'); render();
  const mr = S.day > 0 && S.todayNews?.length === 0; void mr;
}

// ---------------- aksi ----------------
const refresh = () => render();
const note = (r) => { toast(r.msg); sfx(r.ok ? 'good' : 'bad'); refresh(); };
const prop = (id) => S.proposals.find((p) => p.id === +id);

// aktivitas dengan layar hitam "Setelah ..." (hanya bila waktu luang cukup)
const act = (txt, fn) => { if (S.ap < 1) { fn(); return; } timeSkip(txt, fn); };
const ACT = {
  nop: () => {},
  continue: () => { S = E.load(); UI.lastPhase = null; UI.newDay = false; UI.mode = S.cur ? 'scene' : 'game'; UI.tab = 'beranda'; UI.scene = { i: 0, stage: 'dialog' }; render(); },
  newgame: () => { closeModal(); UI.mode = 'identity'; render(); },
  totitle: () => { closeModal(); if (S) E.save(S); UI.mode = 'title'; render(); },
  startgame: () => {
    const g = (id) => document.getElementById(id)?.value ?? '';
    const F = UI.form = { nama: g('f-nama'), panggilan: g('f-panggilan'), gender: g('f-gender') || 'L', gelar: g('f-gelar'), pasangan: g('f-pasangan'), anak: g('f-anak') };
    if (!F.nama.trim()) { F.nama = 'Budi Santoso'; }
    S = E.newGame(F); E.save(S); UI.mode = 'game'; UI.tab = 'beranda'; sfx('stamp'); render();
  },
  tab: (el) => { if (UI.mode === 'summary') UI.mode = 'game'; if (UI.mode === 'scene') UI.mode = 'game'; closeModal(); UI.tab = el.dataset.v; if (el.dataset.sub) UI.sub.keuangan = el.dataset.sub; sfx('tap'); render(); },
  'sub-desa': (el) => { UI.sub.desa = el.dataset.v; render(); },
  'sub-keu': (el) => { UI.sub.keuangan = el.dataset.v; render(); },
  next: () => { if (UI.mode !== 'scene' && S.cur) { UI.mode = 'scene'; UI.scene = { i: 0, stage: 'dialog' }; render(); } else startNext(); },
  endday: endDay,
  nextday: () => { timeSkip('Keesokan paginya', () => { UI.mode = 'game'; UI.tab = 'beranda'; UI.lastPhase = 0; UI.newDay = false; render(); }); const m = S.inbox[0]; if (m && m.day === S.day && m.title === 'Laporan bulanan') setTimeout(() => toast(m.text, 4200), 2200); },
  dlg: () => {
    if (UI.busy || !S.cur) return;
    if (UI.typing) { UI.finish(); return; }
    const sc = UI.scene, enc = E.getEnc(S);
    if (sc.stage === 'dialog' && sc.i < enc.lines.length - 1) { sc.i++; sfx('tap'); renderScene(); }
  },
  doc: () => modal('doc', { doc: E.getEnc(S).doc }),
  choice: (el) => {
    const enc = E.getEnc(S); const ph = S.cur.phase; const c = enc.choices[+el.dataset.i];
    const r = E.choose(S, +el.dataset.i); if (!r) return;
    sfx(c.style === 'danger' ? 'bad' : c.style === 'good' ? 'good' : r.deltas.some((d) => d.k === 'kas' && d.val > 0) ? 'coin' : 'tap');
    UI.scene = { stage: 'result', enc, phase: ph, result: { res: r.res, deltas: r.deltas, ctx: r.ctx }, i: 0 }; renderScene();
  },
  resnext: () => { const ctx = UI.scene.result.ctx; sfx('tap'); afterScene(ctx); },
  settings: () => modal('settings'),
  inbox: () => modal('inbox'),
  close: closeModal,
  togglesound: () => { setSound(!soundOn()); renderModal(); },
  savegame: () => { E.save(S); toast('Tersimpan.'); },
  preview: () => { UI.mode = 'over'; UI.preview = true; render(); },
  'close-preview': () => { UI.mode = 'game'; UI.tab = 'profil'; UI.preview = false; render(); },
  // warga / data
  datatask: () => note(E.assignTask(S, 'nisa', 'data')),
  bansos: () => modal('bansos'),
  'bs-pick': (el) => { const k = S.bansos.kandidat.find((x) => x.id === +el.dataset.id); const n = S.bansos.kandidat.filter((x) => x.pilih).length; if (!k.pilih && n >= S.bansos.kuota) { toast('Kuota penuh.'); return; } k.pilih = !k.pilih; sfx('tap'); renderModal(); },
  'bs-ver': (el) => { const r = E.verifyKandidat(S, +el.dataset.id); toast(r.msg); sfx(r.ok ? 'paper' : 'bad'); render(); },
  'bs-go': () => { const r = E.salurkanBansos(S); toast(r.msg, 4200); sfx(r.ok ? 'good' : 'bad'); if (r.ok) closeModal(); render(); },
  // proposal
  prop: (el) => modal('prop', { id: +el.dataset.id }),
  newprop: () => modal('pick'),
  mkprop: (el) => { E.createProposal(S, el.dataset.id); sfx('paper'); closeModal(); render(); },
  'pr-submit': (el) => { if (!prop(el.dataset.id).verified) toast('Belum diverifikasi: camat bisa menolak atau meminta revisi.', 3500); E.submitProposal(S, +el.dataset.id); sfx('stamp'); toast('Proposal diajukan.'); render(); },
  'pr-revise': (el) => { E.reviseProposal(S, +el.dataset.id); sfx('stamp'); toast('RAB direvisi dan diajukan ulang.'); render(); },
  'pr-start': (el) => { const r = E.startProgram(S, +el.dataset.id); note(r); },
  'pr-lpj': (el) => { const r = E.makeLPJ(S, +el.dataset.id); sfx('stamp'); toast(r.msg, 4000); render(); },
  // keuangan
  txn: (el) => modal('txn', { id: +el.dataset.id }),
  'txn-bukti': (el) => { const t = S.desa.txns.find((x) => x.id === +el.dataset.id); if (Math.random() < 0.4) { t.status = 'Menunggu'; t.bukti = true; toast('Bu Ratna menemukan bukti pendukung.'); } else { S.rel.ratna -= 2; toast('Bukti tidak ditemukan. Transaksi tetap bermasalah.'); } render(); },
  newloan: () => modal('loan'),
  'loan-bank': (el) => { UI.loan.bank = el.dataset.v; renderModal(); },
  'loan-pokok': (el) => { UI.loan.pokok = +el.dataset.v; renderModal(); },
  'loan-tenor': (el) => { UI.loan.tenor = +el.dataset.v; renderModal(); },
  'loan-draft': () => { E.createLoan(S, { ...UI.loan, draft: true }); toast('Draft pinjaman disimpan.'); closeModal(); render(); },
  'loan-submit': () => { E.createLoan(S, { ...UI.loan }); sfx('paper'); toast('Pengajuan dikirim. Keputusan dalam 2–3 hari.'); closeModal(); render(); },
  loan: (el) => modal('loand', { id: +el.dataset.id }),
  'loan-go': (el) => { E.submitLoan(S, +el.dataset.id); closeModal(); render(); },
  'loan-pay': (el) => { const r = E.settleLoan(S, +el.dataset.id); note(r); if (r.ok) closeModal(); },
  gadai: () => modal('gadai'),
  'gd-go': (el) => { note(E.gadaiAsset(S, el.dataset.id)); sfx('coin'); renderModal(); },
  'gd-tebus': (el) => { note(E.tebusAsset(S, el.dataset.id)); renderModal(); },
  // waktu luang, verifikasi, rapat
  giat: () => { UI.mode = 'game'; UI.tab = 'desa'; UI.sub.desa = 'giat'; closeModal(); render(); },
  ask: (el) => { const pp = prop(el.dataset.id); const go = () => { const r = E.askPJ(S, +el.dataset.id, el.dataset.q); if (!r.ok) { toast(r.msg); sfx('bad'); } else sfx('paper'); renderModal(); }; if (pp.sesiDay !== S.day) act('Setelah berbincang dengan penanggung jawab proposal…', go); else go(); },
  kor: (el) => { const r = E.koreksiHarga(S, +el.dataset.id, el.dataset.m); toast(r.msg); sfx(r.ok ? 'stamp' : 'bad'); renderModal(); },
  'sv-open': (el) => { UI.kros = true; modal('svpick', { id: +el.dataset.id, kind: el.dataset.kind }); },
  'kros-toggle': () => { UI.kros = !UI.kros; renderModal(); },
  'sv-go': (el) => { const r = el.dataset.kind === 'laporan' ? E.assignTask(S, el.dataset.w, 'laporan', { propId: +el.dataset.id }) : E.assignKroscek(S, el.dataset.kind, +el.dataset.id, el.dataset.w, UI.kros); closeModal(); note(r); },
  sidak: (el) => act('Setelah meninjau lokasi pekerjaan secara mendadak…', () => { const r = E.sidak(S, +el.dataset.id); note(r); if (r.ok) UI.modal = { type: 'msg', title: 'Hasil sidak', body: P.esc(r.msg) }, render(); }),
  pertanya: (el) => { const r = E.pertanyakan(S, +el.dataset.id, el.dataset.w); toast(r.msg, 4200); sfx(r.ok ? 'stamp' : 'bad'); render(); },
  tangan: (el) => { toast(E.setTangan(S, el.dataset.w)); render(); },
  'rapat-p': () => act('Setelah rapat perangkat desa selesai…', () => note(E.rapat(S, 'perangkat'))),
  'rapat-e': () => act('Setelah membahas laporan satu per satu…', () => note(E.rapat(S, 'evaluasi'))),
  'rapat-m': (el) => { const k = el.dataset.k; act('Setelah musyawarah desa berakhir…', () => note(E.rapat(S, 'musyawarah', k))); },
  kunj: (el) => { const k = el.dataset.k; act({ sawah: 'Setelah menyusuri pematang sawah…', posyandu: 'Setelah mengunjungi posyandu dan menyapa para kader…', jalan: 'Setelah berkeliling jalan dusun bersama Pak RT…' }[k], () => note(E.kunjungan(S, k))); },
  'pr-lapor': (el) => act('Setelah berkas LPJ diantar ke kantor kecamatan…', () => { note(E.laporKec(S, +el.dataset.id)); renderModal(); }),
  pad: (el) => { toast(E.padSet(S, el.dataset.k, +el.dataset.lv)); render(); },
  // perangkat
  task: (el) => modal('tugas', { who: el.dataset.w }),
  'task-go': (el) => { const r = E.assignTask(S, el.dataset.w, el.dataset.v); closeModal(); note(r); },
  evalstaff: (el) => { UI.modal = { type: 'msg', title: `Evaluasi ${NPC[el.dataset.w].nama}`, body: P.esc(E.evaluasiStaff(S, el.dataset.w)) }; render(); },
  klarif: (el) => { UI.modal = { type: 'msg', title: `Klarifikasi ${NPC[el.dataset.w].nama}`, body: P.esc(E.klarifikasi(S, el.dataset.w)) }; render(); },
  checkrep: (el) => note(E.checkReport(S, el.dataset.w)),
  tegur: (el) => { toast(E.teguran(S, el.dataset.w)); sfx('stamp'); render(); },
};

export function init() {
  fit(); addEventListener('resize', fit);
  $('stage').addEventListener('click', (e) => {
    if (UI.busy) return;
    const el = e.target.closest('[data-act]'); if (!el) return;
    const f = ACT[el.dataset.act]; if (f) { try { f(el); } catch (err) { console.error(err); toast('Terjadi kesalahan: ' + err.message); } }
  });
  render();
}
export const _debug = { get S() { return S; }, UI, ACT, render };
if (typeof window !== 'undefined') window.__kp = _debug;
