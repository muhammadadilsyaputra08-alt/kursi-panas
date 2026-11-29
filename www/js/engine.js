// Mesin simulasi KURSI PANAS: keadaan, siklus hari, keuangan, proposal, pinjaman, audit, evaluasi.
import { clamp, jt, rnd, chance, randInt, pickWeighted, dayOfMonth, dateOfDay, tpl, rp } from './util.js';
import { CASES, NPC, PHASES, KATEGORI, PAGU_AWAL, PROGRAMS, GADAI_AWAL, BANK } from './data.js';

export const SAVE_KEY = 'kursipanas_save_v1';
const TERM_DAYS = 365 * 6;

// ---------------- state ----------------
export function newGame(player, seed = (Math.random() * 2 ** 31) | 0) {
  const nama = (player.nama || 'Budi Santoso').trim();
  const S = {
    v: 1, seed, day: 0, queue: [], cur: null, done: [], recent: [], later: [], seen: {}, flags: {}, inbox: [], log: [],
    player: {
      nama, panggilan: (player.panggilan || nama.split(' ')[0]).trim(), gender: player.gender || 'L', gelar: (player.gelar || '').trim(),
      pasangan: (player.pasangan || 'Sari').trim(), anak: (player.anak || 'Dika').trim(),
    },
    desa: {
      nama: 'Desa Harapan Jaya', kec: 'Kecamatan Maju Bersama', kas: 8_500_000, saldoAwal: 10_200_000, masuk: 4_300_000, keluar: 6_000_000,
      belumCair: 0, kewajiban: 2_100_000, hutangAwal: 2_100_000,
      alok: Object.fromEntries(Object.entries(PAGU_AWAL).map(([k, v]) => [k, { pagu: v, pakai: 0 }])), txns: [],
    },
    pribadi: {
      uang: 3_000_000, gaji: 2_700_000, pasangan: 1_800_000, usaha: 0, rumah: 1_600_000, rt: 1_500_000, sekolah: 600_000, lain: 600_000,
      tunggakan: 0, loans: [], gadai: GADAI_AWAL.map((a) => ({ ...a, status: 'Tersedia', pinjam: 0, tebus: 0, batas: 0 })), bulanLalu: null,
    },
    ind: { trust: 72, layanan: 69, politik: 47, perangkat: 64 },
    keluarga: 70,
    hid: { susp: 12, darma: 35, konflik: 0, risk: 8, invest: false, lowTrustDays: 0 },
    rel: { hendra: 50, ratna: 50, darma: 40, surya: 50, nisa: 55, rahman: 50 },
    staff: {
      hendra: { komp: 70, integ: 45, loy: 55, sosial: 60, beban: 40, politik: 70, rahasia: 'Melapor ke Pak Darma', tugas: null, laporan: [], known: {} },
      ratna: { komp: 78, integ: 62, loy: 50, sosial: 40, beban: 45, politik: 30, rahasia: 'Menutupi selisih kas lama', tugas: null, laporan: [], known: {} },
      nisa: { komp: 66, integ: 80, loy: 60, sosial: 30, beban: 70, politik: 5, rahasia: 'Tertekan beban kerja dari Pak Hendra', tugas: null, laporan: [], known: {} },
    },
    proposals: [], data: { akurasi: 62 }, bansos: { open: false, kuota: 5, kandidat: [], history: [], next: 20 },
    stats: { korup: 0, lapor: 0, bersih: 0, keputusan: 0, audits: [] }, nextAudit: 75, termEnd: TERM_DAYS, periode: 1,
    snap: null, over: null, uid: 1,
  };
  startDay(S);
  return S;
}

export const dateObj = (S) => dateOfDay(S.day);
export const phaseOf = (S, id) => CASES[id]?.phase ?? 0;
const nid = (S) => S.uid++;

// ---------------- util keadaan ----------------
export function incomePribadi(S) { const p = S.pribadi; return p.gaji + p.pasangan + (S.flags.usaha_sari ? 600_000 : 0) + p.usaha; }
export function pengeluaranPribadi(S) { const p = S.pribadi; return p.rumah + p.rt + p.sekolah + p.lain; }
export function angsuranBulanan(S) { return S.pribadi.loans.filter((l) => ['Active', 'Overdue', 'Approved'].includes(l.status)).reduce((a, l) => a + l.angsuran, 0); }
export function kewajibanPribadi(S) { return S.pribadi.loans.filter((l) => ['Active', 'Overdue', 'Approved'].includes(l.status)).reduce((a, l) => a + l.sisa, 0) + S.pribadi.tunggakan; }
export function finIndex(S) { const d = S.desa; return clamp(32 + d.kas / 360_000 - d.kewajiban / 600_000); }
export function problemTxns(S) { return S.desa.txns.filter((t) => t.status === 'Bermasalah'); }
export function sisaBulan(S) { return incomePribadi(S) - pengeluaranPribadi(S) - angsuranBulanan(S); }
export function proposalTotal(p) { return p.rab.reduce((a, r) => a + r[1] * r[3], 0); }
export const staffKinerja = (st) => clamp(st.komp * 0.6 + (100 - st.beban) * 0.2 + st.loy * 0.2);
export function dialokasikan(S) { return Object.values(S.desa.alok).reduce((a, k) => a + k.pagu, 0); }

export function inbox(S, title, text, kind = 'info') {
  S.inbox.unshift({ day: S.day, title, text, kind });
  if (S.inbox.length > 30) S.inbox.length = 30;
  (S.todayNews ||= []).push(title);
}

// ---------------- transaksi ----------------
function addTxn(S, t) {
  const bukti = t.bukti !== false;
  const status = t.status || (bukti ? (chance(S, 0.15) ? 'Menunggu' : 'Terverifikasi') : 'Bermasalah');
  S.desa.txns.unshift({ id: nid(S), day: S.day, kat: t.kat || 'operasional', nominal: t.nominal, sumber: t.sumber || (t.nominal >= 0 ? 'Kas desa' : 'Kas desa'), tujuan: t.tujuan, bukti, status, pinjaman: !!t.pinjaman });
  if (S.desa.txns.length > 80) S.desa.txns.length = 80;
}
export function applyKas(S, amt, info = {}) {
  if (!amt) return;
  let a = amt;
  if (S.desa.kas + a < 0) { S.desa.kewajiban += -(S.desa.kas + a); a = -S.desa.kas; }
  S.desa.kas += a;
  if (!info.pinjaman) { if (a > 0) S.desa.masuk += a; else S.desa.keluar += -a; }
  if (a < 0 && info.kat && S.desa.alok[info.kat]) S.desa.alok[info.kat].pakai += -a;
  addTxn(S, { kat: info.kat, nominal: a, sumber: info.masuk, tujuan: info.tujuan || (a > 0 ? 'Penerimaan' : 'Pengeluaran'), bukti: info.bukti, pinjaman: info.pinjaman });
}
export function applyPri(S, amt) { S.pribadi.uang += amt; if (S.pribadi.uang < 0) { S.pribadi.tunggakan += -S.pribadi.uang; S.pribadi.uang = 0; } }

// ---------------- efek keputusan ----------------
const IND_LABEL = { trust: 'Kepercayaan masyarakat', layanan: 'Pelayanan publik', politik: 'Stabilitas politik', perangkat: 'Kinerja perangkat', keluarga: 'Keharmonisan keluarga' };

export function applyFx(S, fx, ctx = {}) {
  const D = [];
  const num = (v) => (typeof v === 'function' ? v(S) : v);
  if (fx.kas) {
    const a = num(fx.kas);
    const t = fx.txn || {};
    applyKas(S, a, { kat: t.kat, tujuan: t.tujuan, bukti: t.bukti, masuk: t.masuk, pinjaman: t.pinjaman });
    D.push({ k: 'kas', label: 'Kas desa', val: a, money: true });
  }
  if (fx.kewajiban) { S.desa.kewajiban = Math.max(0, S.desa.kewajiban + fx.kewajiban); }
  if (fx.settleLoan) { S.desa.kewajiban = Math.max(0, S.desa.kewajiban - (ctx.paid ?? 0)); }
  if (fx.pri) { applyPri(S, fx.pri); D.push({ k: 'pri', label: 'Uang pribadi', val: fx.pri, money: true }); }
  for (const k of ['trust', 'layanan', 'politik', 'perangkat']) if (fx[k]) { S.ind[k] = clamp(S.ind[k] + fx[k]); D.push({ k, label: IND_LABEL[k], val: fx[k] }); }
  if (fx.keluarga) { S.keluarga = clamp(S.keluarga + fx.keluarga); D.push({ k: 'keluarga', label: IND_LABEL.keluarga, val: fx.keluarga }); }
  if (fx.susp) S.hid.susp = clamp(S.hid.susp + fx.susp);
  if (fx.darma) S.hid.darma = clamp(S.hid.darma + fx.darma);
  if (fx.konflik) S.hid.konflik = Math.max(0, S.hid.konflik + fx.konflik);
  if (fx.risk) S.hid.risk = clamp(S.hid.risk + fx.risk, 0, 120);
  for (const k of ['korup', 'lapor', 'bersih']) if (fx[k]) S.stats[k] += fx[k];
  if (fx.data) S.data.akurasi = clamp(S.data.akurasi + fx.data);
  if (fx.rel) for (const [k, v] of Object.entries(fx.rel)) S.rel[k] = clamp((S.rel[k] ?? 50) + v);
  if (fx.load) for (const [k, v] of Object.entries(fx.load)) if (S.staff[k]) S.staff[k].beban = clamp(S.staff[k].beban + v);
  if (fx.flag) for (const [k, v] of Object.entries(fx.flag)) S.flags[k] = v;
  if (fx.later) for (const l of fx.later) S.later.push({ due: S.day + l.d, id: l.id });
  if (fx.proposal) { const p = createProposal(S, fx.proposal); if (p) D.push({ k: 'prop', label: 'Draft proposal dibuat', val: 0, text: PROGRAMS[fx.proposal].nama }); }
  if (fx.submitProp) submitProposal(S, fx.submitProp);
  if (fx.fixProp) { const p = findProp(S, fx.fixProp); if (p) fixFlaw(p); }
  if (fx.markProp) { const p = findProp(S, fx.markProp); if (p) { p.rab.push(['Penyesuaian harga', 1, 'ls', Math.round(proposalTotal(p) * 0.15)]); p.markup = true; } }
  if (fx.fast) for (const p of S.proposals) if (p.status === 'Submitted') { p.eta = Math.min(p.eta, S.day + 1); p.fast = true; }
  if (fx.delay) for (const p of S.proposals) if (p.status === 'Submitted') p.eta += fx.delay;
  if (fx.loan) createLoan(S, { ...fx.loan, bank: 'fin', direct: true });
  if (fx.notif) inbox(S, fx.notif, fx.notif, 'warn');
  if (fx.openLoan) ctx.openLoan = true;
  if (fx.openGadai) ctx.openGadai = true;
  return D;
}

// ---------------- proposal ----------------
const findProp = (S, id) => S.proposals.find((p) => p.id === id);
export function createProposal(S, tid) {
  const T = PROGRAMS[tid]; if (!T) return null;
  if (S.proposals.some((p) => p.tpl === tid && !['Audited', 'Rejected'].includes(p.status))) return null;
  const rab = T.rab.map((r) => [...r]);
  if (S.flags.markup_irigasi && tid === 'irigasi') rab.push(['Penyesuaian harga', 1, 'ls', jt(6)]);
  rab.push([...T.flaw]);
  const p = { id: nid(S), tpl: tid, nama: T.nama, kat: T.kat, status: 'Draft', rab, flaw: true, markup: !!(S.flags.markup_irigasi && tid === 'irigasi'), hist: [{ day: S.day, s: 'Draft' }], eta: 0, approved: 0, run: false };
  S.proposals.push(p);
  return p;
}
function setStatus(S, p, s) { p.status = s; p.hist.push({ day: S.day, s }); }
export function fixFlaw(p) { if (!p.flaw) return; p.flaw = false; const i = p.rab.findIndex((r) => r[0] === PROGRAMS[p.tpl].flaw[0] && r[3] === PROGRAMS[p.tpl].flaw[3]); if (i >= 0) p.rab.splice(i, 1); }
export function submitProposal(S, id) {
  const p = findProp(S, id); if (!p || !['Draft', 'Revision'].includes(p.status)) return false;
  setStatus(S, p, 'Submitted'); p.eta = S.day + 3 + randInt(S, 0, 3) - (S.rel.surya > 65 ? 1 : 0);
  inbox(S, `Proposal diajukan: ${p.nama}`, 'Menunggu evaluasi kecamatan.', 'doc');
  return true;
}
export function reviseProposal(S, id) {
  const p = findProp(S, id); if (!p || p.status !== 'Revision') return false;
  fixFlaw(p); S.staff.nisa.beban = clamp(S.staff.nisa.beban + 4); submitProposal(S, id); p.eta = S.day + 2; return true;
}
export function startProgram(S, id) {
  const p = findProp(S, id); if (!p || p.status !== 'Funded' || p.run) return { ok: false, msg: 'Program belum bisa dimulai.' };
  const part = Math.round(p.dana * 0.4);
  if (S.desa.kas < part) return { ok: false, msg: 'Kas tidak cukup untuk tahap pertama.' };
  applyKas(S, -part, { kat: p.kat, tujuan: `Tahap 1 (40%): ${p.nama}`, bukti: true });
  p.run = true; p.mulai = S.day; p.selesai = S.day + PROGRAMS[p.tpl].hari; p.bayar = part;
  return { ok: true, msg: 'Program dimulai. Perangkat desa memantau pelaksanaan.' };
}
export function makeLPJ(S, id) {
  const p = findProp(S, id); if (!p || p.status !== 'Completed' || p.lpj) return false;
  p.lpj = true; S.hid.risk = clamp(S.hid.risk - 4, 0, 120); S.staff.nisa.beban = clamp(S.staff.nisa.beban + 5); S.stats.bersih++; return true;
}
function tickProposals(S) {
  for (const p of S.proposals) {
    if (p.status === 'Submitted' && S.day >= p.eta) {
      const tot = proposalTotal(p);
      let roll = rnd(S);
      const bonus = (S.rel.surya - 50) / 250 + (p.fast ? 0.4 : 0) + (S.ind.politik - 50) / 400;
      if (p.flaw && !p.fast && roll < 0.7) {
        setStatus(S, p, 'Revision'); p.catatan = `Pos "${PROGRAMS[p.tpl].flaw[0]}" tidak terperinci. Mohon revisi RAB.`;
        inbox(S, `Revisi: ${p.nama}`, p.catatan, 'doc');
      } else if (roll + bonus > 0.9 && !p.markup) { setStatus(S, p, 'Rejected'); inbox(S, `Ditolak: ${p.nama}`, 'Kecamatan menolak proposal.', 'warn'); S.ind.trust = clamp(S.ind.trust - 1); }
      else {
        const partial = !p.fast && !p.markup ? (roll + bonus < 0.35 ? 1 : 0) : p.markup ? 1 : 0;
        p.approved = Math.round(tot * (partial ? 0.8 : 1));
        setStatus(S, p, partial ? 'Partially Approved' : 'Approved'); p.cair = S.day + 3; S.desa.belumCair += p.approved;
        p.catatan = partial ? 'Disetujui sebagian: volume dikurangi hasil evaluasi.' : 'Disetujui.';
        inbox(S, `${partial ? 'Disetujui sebagian' : 'Disetujui'}: ${p.nama}`, `Dana ${rp(p.approved)} akan dicairkan.`, 'ok');
      }
    }
    if (['Approved', 'Partially Approved'].includes(p.status) && S.day >= p.cair) {
      S.desa.belumCair = Math.max(0, S.desa.belumCair - p.approved);
      applyKas(S, p.approved, { kat: p.kat, tujuan: `Dana program: ${p.nama}`, bukti: true, masuk: 'Bantuan pemerintah' });
      p.dana = p.approved; setStatus(S, p, 'Funded'); inbox(S, `Dana cair: ${p.nama}`, `${rp(p.dana)} masuk ke kas desa.`, 'ok');
    }
    if (p.status === 'Funded' && p.run && S.day >= p.selesai) {
      const sisa = p.dana - p.bayar;
      applyKas(S, -sisa, { kat: p.kat, tujuan: `Pelunasan (60%): ${p.nama}`, bukti: !S.flags.proyek_tak_sesuai || chance(S, 0.5) });
      setStatus(S, p, 'Completed'); p.run = false;
      for (const [k, v] of Object.entries(PROGRAMS[p.tpl].dampak)) S.ind[k] = clamp(S.ind[k] + v);
      inbox(S, `Selesai: ${p.nama}`, 'Program rampung. Susun laporan realisasi (LPJ).', 'ok');
    }
  }
}

// ---------------- pinjaman & gadai ----------------
export function loanQuote(pokok, tenor, bankId) {
  const b = BANK.find((x) => x.id === bankId) || BANK[1];
  const bungaTot = pokok * (b.bunga / 100) * tenor, admin = Math.round(pokok * b.admin);
  const total = Math.round(pokok + bungaTot);
  return { bank: b, admin, total, angsuran: Math.round(total / tenor), bersih: pokok - admin };
}
export function createLoan(S, o) {
  const q = loanQuote(o.pokok, o.tenor, o.bank === 'fin' && o.bunga ? 'fin' : o.bank);
  const bunga = o.bunga ?? q.bank.bunga, adminR = o.admin ?? q.bank.admin;
  const total = Math.round(o.pokok * (1 + (bunga / 100) * o.tenor));
  const l = { id: nid(S), nama: o.nama || q.bank.nama, bank: o.bank, pokok: o.pokok, tenor: o.tenor, bunga, admin: Math.round(o.pokok * adminR), total, angsuran: Math.round(total / o.tenor), sisa: total, status: o.draft ? 'Draft' : o.direct ? 'Active' : 'Submitted', since: S.day, step: S.day, telat: 0 };
  S.pribadi.loans.push(l);
  if (o.direct) applyPri(S, l.pokok - l.admin);
  return l;
}
export function submitLoan(S, id) { const l = S.pribadi.loans.find((x) => x.id === id); if (l?.status === 'Draft') { l.status = 'Submitted'; l.step = S.day; } }
export function settleLoan(S, id) {
  const l = S.pribadi.loans.find((x) => x.id === id); if (!l || !['Active', 'Overdue'].includes(l.status)) return { ok: false, msg: 'Pinjaman tidak aktif.' };
  if (S.pribadi.uang < l.sisa) return { ok: false, msg: 'Uang pribadi tidak cukup untuk pelunasan.' };
  S.pribadi.uang -= l.sisa; l.sisa = 0; l.status = 'Settled'; return { ok: true, msg: 'Pinjaman lunas.' };
}
function tickLoans(S) {
  const income = incomePribadi(S);
  for (const l of S.pribadi.loans) {
    if (l.status === 'Submitted' && S.day > l.step) { l.status = 'Under Review'; l.step = S.day; }
    else if (l.status === 'Under Review' && S.day >= l.step + 2) {
      const ratio = (angsuranBulanan(S) + l.angsuran) / income;
      const lim = l.bank === 'bpr' ? 0.35 : l.bank === 'kop' ? 0.5 : 0.75;
      if (ratio > lim) { l.status = 'Rejected'; inbox(S, `Pinjaman ditolak: ${l.nama}`, 'Rasio angsuran terhadap penghasilan terlalu tinggi.', 'warn'); }
      else { l.status = 'Approved'; applyPri(S, l.pokok - l.admin); inbox(S, `Pinjaman disetujui: ${l.nama}`, `${rp(l.pokok - l.admin)} dicairkan (setelah biaya admin). Ini kewajiban, bukan pendapatan.`, 'ok'); }
      l.step = S.day;
    } else if (l.status === 'Approved' && S.day > l.step) l.status = 'Active';
  }
}
export function gadaiOffer(a) { return Math.round(a.nilai * 0.7); }
export function gadaiAsset(S, id) {
  const a = S.pribadi.gadai.find((x) => x.id === id); if (!a || a.status !== 'Tersedia') return { ok: false, msg: 'Aset tidak tersedia.' };
  a.status = 'Digadaikan'; a.pinjam = gadaiOffer(a); a.tebus = a.pinjam; a.batas = S.day + 90; applyPri(S, a.pinjam);
  return { ok: true, msg: `${a.nama} digadaikan: ${rp(a.pinjam)} cair. Batas tebus 90 hari.` };
}
export function tebusAsset(S, id) {
  const a = S.pribadi.gadai.find((x) => x.id === id); if (!a || a.status !== 'Digadaikan') return { ok: false, msg: 'Aset tidak sedang digadaikan.' };
  if (S.pribadi.uang < a.tebus) return { ok: false, msg: 'Uang tidak cukup untuk menebus.' };
  S.pribadi.uang -= a.tebus; a.status = 'Tersedia'; a.pinjam = 0; a.tebus = 0; return { ok: true, msg: `${a.nama} berhasil ditebus.` };
}
function tickGadai(S) {
  for (const a of S.pribadi.gadai) if (a.status === 'Digadaikan' && S.day > a.batas) {
    a.status = 'Hilang'; S.keluarga = clamp(S.keluarga - 8); inbox(S, `Aset hilang: ${a.nama}`, 'Tidak ditebus sesuai batas waktu.', 'warn');
  }
}

// ---------------- perangkat ----------------
export const TUGAS = {
  lapangan: { nama: 'Pemeriksaan lapangan', d: 3, ket: 'Verifikasi kondisi nyata di dusun.' },
  kas: { nama: 'Telusuri buku kas', d: 3, ket: 'Rekonsiliasi transaksi bermasalah.' },
  admin: { nama: 'Rapikan administrasi', d: 3, ket: 'Lengkapi berkas dan bukti.' },
  data: { nama: 'Pendataan penduduk', d: 4, ket: 'Perbarui data keluarga.' },
};
export function assignTask(S, who, kind) {
  const st = S.staff[who];
  if (!st || st.tugas) return { ok: false, msg: 'Perangkat sedang mengerjakan tugas lain.' };
  if (kind === 'data' && S.desa.kas < 300_000) return { ok: false, msg: 'Kas tidak cukup (Rp300 rb).' };
  if (kind === 'data') applyKas(S, -300_000, { kat: 'admin', tujuan: 'Biaya pendataan', bukti: true });
  st.tugas = { kind, due: S.day + TUGAS[kind].d }; st.beban = clamp(st.beban + 8);
  return { ok: true, msg: `${NPC[who].nama} ditugaskan: ${TUGAS[kind].nama}.` };
}
function tickStaff(S) {
  for (const [who, st] of Object.entries(S.staff)) {
    st.beban = clamp(st.beban - 0.4);
    if (st.tugas && S.day >= st.tugas.due) {
      const k = st.tugas.kind; st.tugas = null;
      const manip = st.integ < 55 && st.politik > 50 && chance(S, 0.5);
      const f = manip ? 0.4 : 1;
      let txt = '';
      if (k === 'data') { S.data.akurasi = clamp(S.data.akurasi + 15 * f); txt = 'Pendataan selesai, data penduduk diperbarui.'; }
      else if (k === 'admin') { S.hid.risk = clamp(S.hid.risk - 5 * f, 0, 120); txt = 'Berkas sudah dirapikan dan dilengkapi.'; }
      else if (k === 'kas') { let n = 0; for (const t of problemTxns(S)) if (n < 2 && chance(S, 0.6 * f)) { t.status = 'Menunggu'; n++; } S.hid.risk = clamp(S.hid.risk - n * 2, 0, 120); txt = n ? `${n} transaksi bermasalah berhasil dilengkapi buktinya.` : 'Tidak ada transaksi yang bisa dilengkapi.'; }
      else { S.ind.trust = clamp(S.ind.trust + 1.5 * f); S.ind.layanan = clamp(S.ind.layanan + 1.5 * f); txt = 'Pemeriksaan lapangan selesai; laporan lengkap.'; }
      if (manip) S.hid.risk = clamp(S.hid.risk + 3, 0, 120);
      const lap = { day: S.day, kind: k, txt, manip, checked: false };
      st.laporan.unshift(lap); if (st.laporan.length > 6) st.laporan.length = 6;
      inbox(S, `Laporan ${NPC[who].nama}`, txt, 'doc');
    }
  }
  const avg = Object.values(S.staff).reduce((a, s) => a + staffKinerja(s), 0) / 3;
  S.ind.perangkat = clamp(S.ind.perangkat + (avg - S.ind.perangkat) * 0.05);
}
export function checkReport(S, who) {
  const st = S.staff[who]; const lap = st.laporan.find((l) => !l.checked); if (!lap) return { ok: false, msg: 'Tidak ada laporan baru untuk diperiksa.' };
  lap.checked = true; S.rel[who] = clamp((S.rel[who] ?? 50) - 2);
  if (lap.manip && chance(S, 0.85)) { st.known.manip = true; S.hid.risk = clamp(S.hid.risk - 3, 0, 120); return { ok: true, msg: 'Ada ketidaksesuaian: laporan dilebih-lebihkan. Hasil dikoreksi.' }; }
  return { ok: true, msg: 'Hasil pemeriksaan sesuai laporan.' };
}
export function teguran(S, who) { const st = S.staff[who]; st.loy = clamp(st.loy - 8); st.komp = clamp(st.komp + 1); st.beban = clamp(st.beban + 4); S.rel[who] = clamp((S.rel[who] ?? 50) - 6); return `${NPC[who].nama} menerima teguran. Loyalitas menurun.`; }
export function evaluasiStaff(S, who) {
  const st = S.staff[who]; const k = staffKinerja(st);
  const hint = st.integ < 50 ? 'Ada gelagat kurang terbuka.' : st.integ < 70 ? 'Cukup jujur, namun tidak selalu terbuka.' : 'Terlihat jujur dan teliti.';
  st.known.integ = true;
  return `Kinerja ${Math.round(k)}/100. Beban kerja ${Math.round(st.beban)}%. ${hint}`;
}
export function klarifikasi(S, who) {
  const st = S.staff[who];
  if (st.integ < 50 && chance(S, 0.6)) return 'Menjawab berbelit-belit dan menghindari pertanyaan.';
  if (!st.known.rahasia && chance(S, 0.3 + (S.rel[who] - 50) / 150)) { st.known.rahasia = true; return `Mengaku: "${st.rahasia}".`; }
  return 'Memberi penjelasan formal; belum ada hal baru.';
}

// ---------------- bantuan sosial ----------------
const NAMA_KK = ['Pak Slamet', 'Bu Aminah', 'Pak Warno', 'Bu Tini', 'Pak Karto', 'Bu Murni', 'Pak Jarwo', 'Bu Parni', 'Pak Sugiman', 'Bu Yuli', 'Pak Mahfud', 'Bu Dewi'];
function openBansos(S) {
  const b = S.bansos; const names = [...NAMA_KK].sort(() => rnd(S) - 0.5).slice(0, 8);
  const bad = S.data.akurasi > 80 ? 1 : S.data.akurasi > 55 ? 2 : 3;
  b.kandidat = names.map((n, i) => {
    const layak = i < 5;
    const titipan = !layak && i === 5 && S.staff.hendra.politik > 50;
    const salah = (layak && i === 4 && bad >= 3) || (!layak && i < 8 && i - 5 < bad);
    return {
      id: i, nama: n, anggota: randInt(S, 2, 6), kerja: layak ? ['Buruh tani', 'Pemulung', 'Pedagang kecil', 'Buruh harian', 'Janda tanpa penghasilan'][i] : ['Pedagang toko', 'PNS pensiunan', 'Pemilik penggilingan'][i - 5] || 'Pengusaha',
      gaji: layak ? randInt(S, 3, 7) * 100_000 : randInt(S, 5, 9) * 1_000_000,
      listedGaji: layak ? (salah ? randInt(S, 6, 9) * 1_000_000 : randInt(S, 3, 7) * 100_000) : (salah ? randInt(S, 3, 6) * 100_000 : randInt(S, 5, 9) * 1_000_000),
      layak, salah, titipan, verified: false, pilih: false,
    };
  }).sort(() => rnd(S) - 0.5);
  b.open = true; b.until = S.day + 7;
  inbox(S, 'Penyaluran BLT dibuka', `Kuota ${b.kuota} KK. Verifikasi data sebelum menyalurkan.`, 'ok');
}
export function verifyKandidat(S, id) {
  const k = S.bansos.kandidat.find((x) => x.id === id); if (!k || k.verified) return { ok: false, msg: 'Sudah diverifikasi.' };
  if (S.desa.kas < 50_000) return { ok: false, msg: 'Kas tidak cukup.' };
  applyKas(S, -50_000, { kat: 'admin', tujuan: `Verifikasi lapangan ${k.nama}`, bukti: true }); k.verified = true;
  return { ok: true, msg: k.salah ? 'Data administrasi tidak sesuai kondisi lapangan!' : 'Data sesuai kondisi lapangan.' };
}
export function salurkanBansos(S) {
  const b = S.bansos; const pil = b.kandidat.filter((k) => k.pilih);
  if (pil.length === 0) return { ok: false, msg: 'Pilih penerima dahulu.' };
  if (pil.length > b.kuota) return { ok: false, msg: `Kuota hanya ${b.kuota} KK.` };
  const biaya = pil.length * 600_000;
  if (S.desa.kas < biaya) return { ok: false, msg: 'Kas tidak cukup.' };
  applyKas(S, -biaya, { kat: 'bantuan', tujuan: `BLT ${pil.length} KK`, bukti: true });
  const benar = pil.filter((k) => k.layak).length, salah = pil.length - benar, lewat = b.kandidat.filter((k) => k.layak && !k.pilih).length;
  const titip = pil.filter((k) => k.titipan).length;
  S.ind.trust = clamp(S.ind.trust + benar * 1.5 - salah * 3 - lewat * 1.5); S.hid.risk = clamp(S.hid.risk + salah * 4 + titip * 3 - (salah === 0 ? 3 : 0), 0, 120);
  S.ind.layanan = clamp(S.ind.layanan + benar);
  if (titip) { S.rel.hendra = clamp(S.rel.hendra + 6); S.hid.darma = clamp(S.hid.darma + 3); S.stats.korup++; }
  if (salah === 0 && lewat === 0) S.stats.bersih += 2;
  if (lewat > 0) S.later.push({ due: S.day + 2, id: 'bansos_tidak_masuk' });
  if (salah > 0) S.later.push({ due: S.day + 3, id: 'bansos_tidak_layak' });
  b.history.unshift({ day: S.day, n: pil.length, benar, salah, lewat }); b.open = false; b.kandidat = []; b.next = S.day + 30;
  return { ok: true, msg: `BLT tersalur ke ${pil.length} KK. Tepat sasaran: ${benar}, salah sasaran: ${salah}, terlewat: ${lewat}.` };
}

// ---------------- siklus hari ----------------
function monthProcess(S) {
  const d = S.desa, p = S.pribadi, d0 = d.kas;
  const rep = { desa: [], pribadi: [] };
  d.saldoAwal = d.kas; d.masuk = 0; d.keluar = 0;
  for (const k of Object.values(d.alok)) k.pakai = 0;
  applyKas(S, 4_300_000, { kat: 'operasional', tujuan: 'Alokasi Dana Desa (ADD)', bukti: true, masuk: 'ADD' });
  applyKas(S, 400_000, { kat: 'admin', tujuan: 'Pendapatan Asli Desa (sewa balai, retribusi)', bukti: true, masuk: 'PADes' });
  if ([2, 5, 8, 11].includes(dateOfDay(S.day).getUTCMonth()) ) applyKas(S, jt(12), { kat: 'infra', tujuan: 'Dana Desa tahap berjalan', bukti: true, masuk: 'Dana Desa' });
  applyKas(S, -3_600_000, { kat: 'operasional', tujuan: 'Honor perangkat, listrik, ATK', bukti: true });
  if (d.hutangAwal > 0) { const pay = Math.min(d.hutangAwal, d.kas); if (pay > 0) { applyKas(S, -pay, { kat: 'operasional', tujuan: 'Pelunasan tunggakan honor/ATK', bukti: true }); d.hutangAwal -= pay; d.kewajiban = Math.max(0, d.kewajiban - pay); } }
  if (S.flags.utang_desa_gelap || S.flags.aset_digadai) d.kewajiban = Math.round(d.kewajiban * 1.03);
  rep.desa.push(`Kas: ${rp(d0)} → ${rp(d.kas)}`);
  // pribadi
  const inc = incomePribadi(S); applyPri(S, inc);
  let out = pengeluaranPribadi(S);
  if (p.tunggakan > 0) { const den = Math.round(p.tunggakan * 0.05); p.tunggakan += den; }
  const bayarKebutuhan = Math.min(p.uang, out); p.uang -= bayarKebutuhan;
  if (bayarKebutuhan < out) { p.tunggakan += out - bayarKebutuhan; S.keluarga = clamp(S.keluarga - 8); inbox(S, 'Kebutuhan rumah tangga menunggak', 'Penghasilan tidak cukup menutup pengeluaran bulan ini.', 'warn'); }
  else if (p.tunggakan > 0) { const lunas = Math.min(p.uang, p.tunggakan); p.uang -= lunas; p.tunggakan -= lunas; }
  for (const l of p.loans) if (['Active', 'Overdue'].includes(l.status)) {
    if (p.uang >= l.angsuran) { p.uang -= l.angsuran; l.sisa = Math.max(0, l.sisa - l.angsuran); l.status = l.sisa <= 0 ? 'Settled' : 'Active'; }
    else { l.status = 'Overdue'; l.sisa = Math.round(l.sisa + l.angsuran * 0.05); l.telat++; S.keluarga = clamp(S.keluarga - 5); S.ind.trust = clamp(S.ind.trust - 1); inbox(S, `Angsuran terlambat: ${l.nama}`, 'Denda 5% dikenakan.', 'warn'); }
  }
  for (const a of p.gadai) if (a.status === 'Digadaikan') a.tebus = Math.round(a.tebus + a.pinjam * 0.02);
  rep.pribadi.push(`Gaji dan penghasilan: ${rp(inc)}. Sisa uang: ${rp(p.uang)}`);
  S.hid.risk = clamp(S.hid.risk, 0, 120);
  inbox(S, `Laporan bulanan`, `${rep.desa[0]}. ${rep.pribadi[0]}.`, 'doc');
  S.monthReport = rep;
}

export function startDay(S) {
  if (S.day > 0 && dayOfMonth(S.day) === 1) monthProcess(S);
  if (!S.bansos.open && S.day >= S.bansos.next && S.day >= 20) openBansos(S);
  if (S.bansos.open && S.day > S.bansos.until) { S.bansos.open = false; S.bansos.kandidat = []; S.bansos.next = S.day + 30; S.ind.trust = clamp(S.ind.trust - 3); inbox(S, 'BLT tidak tersalur', 'Periode penyaluran habis tanpa keputusan.', 'warn'); }
  S.snap = { kas: S.desa.kas, pri: S.pribadi.uang, trust: S.ind.trust, layanan: S.ind.layanan, politik: S.ind.politik, perangkat: S.ind.perangkat, keluarga: S.keluarga };
  S.todayNews = []; S.done = [];
  S.queue = buildQueue(S);
  S.plan = [0, 0, 0, 0, 0]; for (const q of S.queue) S.plan[q.phase]++;
}

function buildQueue(S) {
  const q = []; const day = S.day;
  const recentIds = new Set(S.recent.filter((r) => day - r.d < 8).map((r) => r.id));
  const quiet = day > 0 && chance(S, 0.12);
  for (let ph = 0; ph < 5; ph++) {
    const picked = [];
    // 1) tindak lanjut jatuh tempo
    const due = S.later.filter((l) => l.due <= day && CASES[l.id] && CASES[l.id].phase === ph && (!CASES[l.id].cond || CASES[l.id].cond(S)) && !(CASES[l.id].once && S.seen[l.id]));
    for (const l of due) { picked.push(l.id); S.later.splice(S.later.indexOf(l), 1); }
    S.later = S.later.filter((l) => !(l.due <= day && CASES[l.id] && CASES[l.id].once && S.seen[l.id]));
    // 2) skrip hari pertama
    if (day === 0) { if (ph === 0) picked.push('prolog_pelantikan'); if (ph === 1) picked.push('irigasi'); if (ph === 4) picked.push('kebutuhan_sari'); }
    // 3) terjadwal & terpicu
    if (ph === 3) {
      if (day >= S.nextAudit) picked.push('@audit');
      else if (day > 0 && day % 90 === 0) picked.push('rapat_prioritas');
      if (day >= S.termEnd) picked.push('@pemilu');
      if (!recentIds.has('pungli_kecamatan') && S.proposals.some((p) => p.status === 'Submitted') && chance(S, 0.3)) picked.push('pungli_kecamatan');
    }
    if (ph === 2 && S.proposals.some((p) => p.status === 'Draft') && chance(S, 0.55) && !recentIds.has('@rab')) picked.push('@rab');
    if (ph === 1 && S.ind.trust < 35 && !recentIds.has('demo_warga') && chance(S, 0.6)) picked.push('demo_warga');
    // 4) acak
    if (day > 0 || ph === 0 || ph === 3) {
      const baseP = [0.5, 0.9, 0.6, 0.55, 0.6][ph];
      if (!quiet && picked.length < 2 && chance(S, baseP)) {
        const pool = Object.values(CASES).filter((c) => c.phase === ph && (c.w ?? 1) > 0 && !picked.includes(c.id) && !recentIds.has(c.id) && !(c.once && S.seen[c.id]) && (c.minDay ?? 0) <= day && (!c.cond || c.cond(S)) && !c.first);
        const c = pickWeighted(S, pool, (x) => (x.w ?? 1) * (x.id === 'cicilan_mepet' ? 1.5 : 1));
        if (c) picked.push(c.id);
      }
      if (ph === 1 && !quiet && day > 0 && chance(S, 0.3) && picked.length < 2) {
        const pool = Object.values(CASES).filter((c) => c.phase === 1 && (c.w ?? 1) > 0 && !picked.includes(c.id) && !recentIds.has(c.id) && !(c.once && S.seen[c.id]) && (c.minDay ?? 0) <= day && (!c.cond || c.cond(S)));
        const c = pickWeighted(S, pool, (x) => x.w ?? 1); if (c) picked.push(c.id);
      }
    }
    for (const id of picked) q.push({ id, phase: ph });
  }
  return q;
}

// ---------------- encounter (kasus) ----------------
export function getEnc(S) {
  if (!S.cur) return null;
  return S.cur.dyn || CASES[S.cur.id];
}
export function nextEncounter(S) {
  if (S.cur) return getEnc(S);
  const item = S.queue.shift(); if (!item) return null;
  let id = item.id, dyn = null;
  if (id === '@rab') dyn = buildRab(S);
  else if (id === '@audit') dyn = buildAudit(S);
  else if (id === '@pemilu') dyn = buildPemilu(S);
  if (dyn) { S.cur = { id: dyn.id, phase: item.phase, dyn }; }
  else S.cur = { id, phase: item.phase };
  if (!getEnc(S)) { S.cur = null; return nextEncounter(S); }
  return getEnc(S);
}
export const choiceOk = (S, c) => !c.cond || c.cond(S);

export function choose(S, idx) {
  const enc = getEnc(S); const c = enc.choices[idx];
  if (!c || !choiceOk(S, c)) return null;
  const ctx = {};
  const fx = { ...c.fx };
  if (fx.settleLoan) ctx.paid = Math.min(S.desa.kewajiban, S.desa.kas);
  const D = applyFx(S, fx, ctx);
  S.stats.keputusan++;
  S.seen[S.cur.id] = (S.seen[S.cur.id] || 0) + 1;
  S.recent.push({ id: S.cur.id, d: S.day }); if (S.recent.length > 40) S.recent.shift();
  S.log.unshift({ day: S.day, kasus: enc.judul || S.cur.id, pilihan: c.t }); if (S.log.length > 60) S.log.length = 60;
  S.done.push(S.cur.id);
  S.cur = null;
  postChoose(S, enc);
  save(S);
  return { res: c.res, deltas: D, ctx, enc };
}

// ----- dinamis: RAB, audit, pemilu -----
function buildRab(S) {
  const p = S.proposals.find((x) => x.status === 'Draft'); if (!p) return null;
  const T = PROGRAMS[p.tpl];
  const lines = [['nisa', 'netral', `Draf RAB "${p.nama}" sudah siap, {sapa}. Total ${rp(proposalTotal(p))}.`]];
  if (p.flaw) lines.push(['nisa', 'khawatir', `Hanya saja pos "${T.flaw[0]}" ${rp(T.flaw[1] * T.flaw[3])} belum ada rinciannya. Kecamatan biasanya mempermasalahkan ini.`]);
  const choices = [];
  choices.push({ t: 'Ajukan ke kecamatan sekarang.', ic: 'ic_check', fx: { submitProp: p.id }, res: ['nisa', p.flaw ? 'khawatir' : 'senang', p.flaw ? 'Baik... semoga tidak dikembalikan.' : 'Siap, saya kirim hari ini.'] });
  if (p.flaw) choices.push({ t: 'Minta Nisa merinci pos tak jelas dulu.', ic: 'ic_magnify_doc', fx: { fixProp: p.id, submitProp: p.id, load: { nisa: 8 }, bersih: 1, risk: -1 }, res: ['nisa', 'senang', 'Terima kasih, {sapa}. Lebih aman begini.'], style: 'good' });
  choices.push({ t: 'Naikkan RAB 15% "sebagai ruang gerak".', ic: 'ic_warn', fx: { markProp: p.id, submitProp: p.id, risk: 12, korup: 1, rel: { nisa: -4 } }, res: ['nisa', 'sedih', 'Baik, {sapa}... tapi itu berisiko.'], style: 'danger' });
  choices.push({ t: 'Simpan sebagai draft dulu.', ic: 'ic_save', fx: {}, res: ['nisa', 'netral', 'Baik, saya simpan.'] });
  return { id: '@rab_' + p.id, judul: 'Review RAB', phase: 2, loc: 'kantor', npc: 'nisa', tab: 'desa', lines, choices, doc: { title: p.nama, rows: p.rab.map((r) => [r[0], rp(r[1] * r[3])]) } };
}

const AUDIT_KIND = ['administrasi', 'keuangan', 'pembangunan', 'bantuan sosial', 'kinerja perangkat'];
function auditScore(S, kind) {
  const prob = problemTxns(S).length;
  let s = S.hid.risk + prob * 5 + S.hid.susp * 0.35 + (S.flags.lpj_telat ? 6 : 0) - (S.flags.lpj_ok ? 8 : 0) + (rnd(S) * 12 - 6);
  if (kind === 'keuangan') s += prob * 3;
  if (kind === 'pembangunan') s += (S.flags.proyek_tak_sesuai ? 12 : 0) + (S.proposals.some((p) => p.markup) ? 8 : 0);
  if (kind === 'bantuan sosial') s += S.bansos.history.reduce((a, h) => a + h.salah, 0) * 3;
  if (kind === 'administrasi') s += S.flags.tt_kosong ? 8 : 0;
  if (kind === 'kinerja perangkat') s += S.stats.korup > 2 ? 5 : 0;
  return s;
}
export const HASIL = ['Clean', 'Administrative Notes', 'Correction Required', 'Refund', 'Investigation', 'Legal Consequences'];
const HASIL_ID = { 'Clean': 'Tidak ditemukan masalah berarti', 'Administrative Notes': 'Terdapat catatan administrasi', 'Correction Required': 'Memerlukan perbaikan', 'Refund': 'Ada kewajiban pengembalian', 'Investigation': 'Memerlukan pemeriksaan lanjutan', 'Legal Consequences': 'Berpotensi menimbulkan konsekuensi hukum' };
export { HASIL_ID };
function buildAudit(S) {
  const kind = AUDIT_KIND[S.stats.audits.length % AUDIT_KIND.length];
  const skor = auditScore(S, kind);
  let h = skor < 18 ? 0 : skor < 32 ? 1 : skor < 46 ? 2 : skor < 60 ? 3 : skor < 74 ? 4 : 5;
  if (S.hid.invest && h < 4 && skor >= 50) h = 5; // pemeriksaan lanjutan yang masih bermasalah
  const prob = problemTxns(S);
  const refund = h === 3 ? Math.max(500_000, Math.round(prob.reduce((a, t) => a + Math.abs(t.nominal), 0) * 0.8)) : 0;
  const nama = HASIL[h];
  const lines = [['surya', 'netral', `Pemeriksaan ${kind} hari ini. Pemeriksa membandingkan buku kas, RAB, bukti transaksi, dan riwayat keputusan.`]];
  const ex = ['surya', h === 0 ? 'senang' : h <= 2 ? 'netral' : h === 3 ? 'curiga' : 'marah'];
  const bodies = [
    'Hasil: Clean. Tidak ditemukan masalah berarti. Pertahankan ketertiban ini, {sapa}.',
    'Hasil: Administrative Notes. Ada beberapa catatan administrasi yang perlu dirapikan.',
    'Hasil: Correction Required. Ada temuan yang harus diperbaiki dalam waktu dekat.',
    `Hasil: Refund. Ada transaksi tanpa bukti sah. Anda wajib mengembalikan ${rp(refund)}.`,
    'Hasil: Investigation. Temuan memerlukan pemeriksaan lanjutan oleh Inspektorat. Siapkan seluruh dokumen.',
    'Hasil: Legal Consequences. Temuan berpotensi pidana dan jabatan Anda diberhentikan sementara untuk proses hukum.',
  ];
  lines.push([ex[0], ex[1], bodies[h]]);
  const choices = h === 5
    ? [{ t: 'Terima hasil pemeriksaan.', ic: 'ic_back', fx: {}, res: ['surya', 'netral', 'Proses akan berlanjut sesuai ketentuan.'] }]
    : h === 0 ? [{ t: 'Terima kasih atas penilaiannya.', ic: 'ic_check', fx: {}, res: ['surya', 'senang', 'Teruskan.'], style: 'good' }]
    : [{ t: 'Tindak lanjuti sesuai catatan.', ic: 'ic_note', fx: { risk: -4 }, res: ['surya', 'netral', 'Baik. Saya tunggu tindak lanjutnya.'], style: 'good' },
       { t: 'Ajukan keberatan.', ic: 'ic_hand', fx: { risk: 4, politik: -2, susp: 4 }, res: ['surya', 'curiga', 'Keberatan dicatat. Itu tidak mengubah hasilnya.'] }];
  return { id: '@audit', dynKind: 'audit', judul: `Pemeriksaan ${kind}`, phase: 3, loc: 'kecamatan', npc: 'surya', tab: 'desa', lines, choices, auditH: h, auditKind: kind, refund, skor: Math.round(skor) };
}

function applyAuditEffects(S, enc) {
  const h = enc.auditH; const prob = problemTxns(S);
  for (const t of prob) t.status = 'Dikoreksi';
  for (const p of S.proposals) if (p.status === 'Completed' && p.lpj) { p.status = 'Audited'; p.hist.push({ day: S.day, s: 'Audited' }); }
  S.stats.audits.push({ day: S.day, kind: enc.auditKind, hasil: HASIL[h], skor: enc.skor });
  S.nextAudit = S.day + 90 + randInt(S, 0, 20);
  if (h === 0) { S.ind.trust = clamp(S.ind.trust + 2); S.hid.risk = clamp(S.hid.risk - 12, 0, 120); S.hid.susp = clamp(S.hid.susp - 15); S.hid.invest = false; }
  if (h === 1) { S.hid.risk = clamp(S.hid.risk - 6, 0, 120); S.hid.susp = clamp(S.hid.susp - 6); S.hid.invest = false; }
  if (h === 2) { S.hid.risk = clamp(S.hid.risk - 4, 0, 120); S.ind.politik = clamp(S.ind.politik - 2); for (const s of Object.values(S.staff)) s.beban = clamp(s.beban + 8); S.hid.invest = false; }
  if (h === 3) { applyPri(S, -enc.refund); S.hid.risk = clamp(S.hid.risk - 10, 0, 120); S.ind.trust = clamp(S.ind.trust - 4); S.hid.invest = false; inbox(S, 'Pengembalian temuan', `Anda mengembalikan ${rp(enc.refund)}.`, 'warn'); }
  if (h === 4) { S.hid.susp = clamp(S.hid.susp + 15); S.ind.trust = clamp(S.ind.trust - 6); S.ind.politik = clamp(S.ind.politik - 5); S.hid.invest = true; S.nextAudit = S.day + 30; inbox(S, 'Pemeriksaan lanjutan', 'Inspektorat menjadwalkan pemeriksaan ulang dalam 30 hari.', 'warn'); }
  if (h === 5) S.over = { reason: 'audit', day: S.day };
  if (h <= 2) inbox(S, `Hasil pemeriksaan: ${HASIL[h]}`, HASIL_ID[HASIL[h]], h === 0 ? 'ok' : 'doc');
}

function buildPemilu(S) {
  const skor = S.ind.trust * 0.6 + S.ind.politik * 0.2 + S.ind.layanan * 0.2 - S.hid.darma * 0.08 + (rnd(S) * 14 - 7);
  const menang = skor >= 52 && !S.hid.invest;
  const lines = [['narasi', 'netral', `Enam tahun berlalu. Hari pemilihan kepala desa.`], ['hendra', menang ? 'senang' : 'sedih', menang ? 'Hasilnya masuk, {sapa}: Anda terpilih kembali.' : 'Hasilnya masuk, {sapa}... warga memilih orang lain.']];
  return { id: '@pemilu', dynKind: 'pemilu', judul: 'Pemilihan kepala desa', phase: 3, loc: 'balai', npc: 'hendra', tab: 'beranda', lines, menang, choices: [{ t: menang ? 'Mulai periode berikutnya.' : 'Terima hasil dengan lapang dada.', ic: 'ic_check', fx: {}, res: ['hendra', 'netral', menang ? 'Kursi ini masih panas, tapi sekarang Anda tahu rasanya.' : 'Terima kasih atas pengabdiannya, {sapa}.'] }] };
}

// hook: terapkan efek audit/pemilu setelah pilihan
export function postChoose(S, enc) {
  if (enc.dynKind === 'audit') applyAuditEffects(S, enc);
  if (enc.dynKind === 'pemilu') { if (enc.menang) { S.periode++; S.termEnd += TERM_DAYS; S.ind.trust = clamp(S.ind.trust + 4); } else S.over = { reason: 'pemilu', day: S.day }; }
}

// ---------------- akhir hari ----------------
export function daySummary(S) {
  const sn = S.snap || {};
  const keys = [['kas', 'Kas desa', true, S.desa.kas], ['pri', 'Uang pribadi', true, S.pribadi.uang], ['trust', 'Kepercayaan', false, S.ind.trust], ['layanan', 'Pelayanan', false, S.ind.layanan], ['politik', 'Stabilitas politik', false, S.ind.politik], ['perangkat', 'Kinerja perangkat', false, S.ind.perangkat]];
  return { day: S.day, rows: keys.map(([k, l, m, v]) => ({ k, label: l, money: m, from: sn[k] ?? v, to: v, d: v - (sn[k] ?? v) })), keputusan: S.done.length, berita: S.todayNews || [] };
}
export function endDay(S) {
  S.queue = []; S.cur = null;
  tickProposals(S); tickLoans(S); tickGadai(S); tickStaff(S);
  for (const t of S.desa.txns) if (t.status === 'Menunggu' && S.day - t.day >= 3) t.status = 'Terverifikasi';
  S.hid.risk = clamp(S.hid.risk - 0.06, 6, 120);
  S.ind.trust = clamp(S.ind.trust + (S.ind.layanan > 60 ? 0.05 : -0.08) - (S.hid.konflik > 0 ? 0.04 : 0));
  S.keluarga = clamp(S.keluarga + (S.pribadi.tunggakan > 0 ? -0.3 : 0.05));
  S.hid.lowTrustDays = S.ind.trust <= 8 ? S.hid.lowTrustDays + 1 : 0;
  if (S.hid.lowTrustDays >= 10 && !S.over) S.over = { reason: 'makzul', day: S.day };
  S.day++;
  if (!S.over) startDay(S);
  save(S);
}

// ---------------- klasifikasi & hint ----------------
export function clues(S) {
  const c = []; const h = S.hid;
  if (h.susp >= 55) c.push(['ic_shield', 'Auditor mulai menanyakan transaksi lama.']);
  else if (h.susp >= 28) c.push(['ic_calendar', 'Kecamatan menjadwalkan pemeriksaan tahun ini.']);
  if (h.darma >= 70) c.push(['ic_hand', 'Perangkat menunggu arahan Pak Darma lebih dulu.']);
  else if (h.darma >= 45) c.push(['ic_building', 'Pak Darma sering datang ke kantor kecamatan.']);
  if (h.konflik >= 1) c.push(['ic_note', 'Ada keluhan kecil di buku kas yang belum selesai.']);
  if (problemTxns(S).length) c.push(['ic_warn', 'Sebagian transaksi belum punya bukti sah.']);
  if (h.risk >= 55) c.push(['ic_search', 'Seseorang mulai mengumpulkan catatan keputusan lama.']);
  else if (h.risk >= 30) c.push(['ic_chat', 'Perangkat mulai membicarakan dana bantuan.']);
  if (S.hid.invest) c.push(['ic_lock', 'Inspektorat sedang menunggu bukti lanjutan.']);
  if (S.staff.hendra.known.manip) c.push(['ic_people', 'Pak Hendra pernah melebihkan laporannya.']);
  if (!c.length) c.push(['ic_check', 'Belum ada tanda yang mencolok. Tetap waspada.']);
  return c.slice(0, 5);
}
export function statusJabatan(S) {
  if (S.over) return 'Berakhir'; if (S.hid.invest) return 'Diperiksa'; if (S.ind.trust < 25) return 'Genting'; return 'Aman';
}
export function evaluate(S) {
  const o = S.over, st = S.stats, h = S.hid;
  let kelas, tag, desc;
  if (o && o.reason !== 'pemilu') { kelas = 'Akhir Sebuah Jabatan'; tag = 'Kegagalan kepemimpinan'; desc = 'Kehilangan jabatan akibat kegagalan berat atau pelanggaran serius.'; }
  else if (o && o.reason === 'pemilu') { kelas = 'Kursi yang Sepi'; tag = 'Integritas dengan dukungan lemah'; desc = 'Mempertahankan prinsip, tetapi kehilangan sebagian dukungan politik dan sosial.'; }
  else if (h.darma >= 70 || (h.darma >= 55 && S.ind.politik < 35)) { kelas = 'Kepala Desa Boneka'; tag = 'Kehilangan kendali'; desc = 'Pemerintahan lebih banyak dikendalikan oleh pihak lain.'; }
  else if (st.korup >= 3 || h.risk >= 45) { kelas = 'Bagian dari Sistem'; tag = 'Kompromi dengan kepentingan'; desc = 'Mulai mengikuti praktik dan kepentingan yang sebelumnya ditentang.'; }
  else if (st.korup === 0 && S.ind.trust >= 65 && (st.lapor + st.bersih) >= 4) { kelas = 'Pelayan Rakyat'; tag = 'Pemerintahan bersih'; desc = 'Mengutamakan pelayanan masyarakat dan menjaga integritas.'; }
  else if (st.korup <= 1 && S.ind.trust >= 50 && st.bersih >= 2) { kelas = 'Reformis'; tag = 'Pembawa perubahan'; desc = 'Berusaha memperbaiki sistem dan menghadapi hambatan birokrasi.'; }
  else { kelas = 'Kursi yang Sepi'; tag = 'Integritas dengan dukungan lemah'; desc = 'Mempertahankan prinsip, tetapi kehilangan sebagian dukungan politik dan sosial.'; }
  const last = st.audits[st.audits.length - 1];
  const thn = Math.floor(S.day / 365), bln = Math.floor((S.day % 365) / 30);
  return { kelas, tag, desc, catatan: [
    ['Masa jabatan', `${thn} tahun ${bln} bulan`], ['Kepercayaan warga', `${Math.round(S.ind.trust)} / 100`], ['Saldo kas desa', rp(S.desa.kas)],
    ['Hasil pemeriksaan', last ? last.hasil : 'Belum ada'], ['Keputusan penting', `${st.keputusan} keputusan`],
  ] };
}

// ---------------- save / load ----------------
export function save(S) { try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* abaikan */ } }
export function load() { try { if (typeof localStorage === 'undefined') return null; const s = localStorage.getItem(SAVE_KEY); if (!s) return null; const S = JSON.parse(s); return S.v === 1 ? S : null; } catch (e) { return null; } }
export function wipe() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* abaikan */ } }
