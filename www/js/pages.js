// Renderer HTML (string) untuk semua layar. Tidak menyentuh DOM langsung.
import * as E from './engine.js';
import { NPC, PHASES, KATEGORI, PROGRAMS, BANK } from './data.js';
import { rp, rpShort, dateLabel, monthLabel, clamp, tpl, tahunKe, jt } from './util.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const A = (p) => `assets/${p}`;
export const ic = (n, cls = '', set = 'navy') => `<img class="ic ${cls}" src="${A(`icons/${set}/${n}.png`)}" alt="">`;
const bar = (v, col = 'green') => `<div class="bar ${col}"><i style="width:${clamp(v)}%"></i></div>`;
const colOf = (v) => (v >= 60 ? 'green' : v >= 40 ? 'gold' : 'red');
const sapa = (S) => tpl(S, '{sapa}');

const PROP_IMG = { Draft: 'proposal_draft', Submitted: 'proposal_submitted', Revision: 'proposal_revision', Approved: 'proposal_approved', 'Partially Approved': 'proposal_partially_approved', Rejected: 'proposal_rejected', Funded: 'proposal_funded', Completed: 'proposal_completed', Audited: 'proposal_audited' };
const LOAN_IMG = { Draft: 'loan_draft', Submitted: 'loan_submitted', 'Under Review': 'loan_under_review', Approved: 'loan_approved', Rejected: 'loan_rejected', Active: 'loan_active', Overdue: 'loan_overdue', Settled: 'loan_settled' };
const AUDIT_IMG = { 'Clean': 'audit_clean', 'Administrative Notes': 'audit_administrative_notes', 'Correction Required': 'audit_correction_required', 'Refund': 'audit_refund', 'Investigation': 'audit_investigation', 'Legal Consequences': 'audit_legal_consequences' };
const stImg = (f) => `<img class="statusimg" src="${A(`ui/status/${f}.png`)}" alt="">`;
const propSt = (s) => stImg(PROP_IMG[s]);
const loanSt = (s) => stImg(LOAN_IMG[s]);
export const auditSt = (s) => stImg(AUDIT_IMG[s]);
const TXN_PILL = { Terverifikasi: 'ok', Menunggu: 'wait', Bermasalah: 'bad', Dikoreksi: 'info' };

// ---------- HUD ----------
export function hud(S, phaseIdx) {
  const ph = PHASES[phaseIdx] || PHASES[0];
  const sun = ph.tod === 'malam' ? 'ic_moon' : 'ic_sun';
  return `
  <div class="hud-pill" id="h-desa">${ic('ic_building', '', 'gold')}<div><b>${esc(S.desa.nama)}</b><small>${esc(S.desa.kec)}</small></div></div>
  <div class="hud-pill" id="h-date"><div style="display:flex;gap:12px;align-items:center">${ic('ic_calendar', 's', 'white')}<span>${dateLabel(S.day)}</span></div><div style="display:flex;gap:12px;align-items:center">${ic(sun, 's', 'gold')}<span>${ph.tod[0].toUpperCase() + ph.tod.slice(1)} | ${ph.jam}</span></div></div>
  <div class="hud-pill gold" id="h-kas">${ic('ic_coins', 's', 'gold')}<b>${rp(S.desa.kas)}</b></div>
  <div class="hud-pill gold" id="h-pri">${ic('ic_wallet', 's', 'gold')}<b>${rp(S.pribadi.uang)}</b></div>
  <div class="hud-pill" id="h-trust">${ic('ic_heart', 's', 'white')}<b style="font-size:28px">${Math.round(S.ind.trust)} / 100</b><div class="hud-meter"><i style="width:${S.ind.trust}%"></i></div></div>
  <button id="h-gear" data-act="settings">${ic('ic_gear', 's', 'white')}</button>`;
}

// ---------- NAV ----------
export function nav(S, tab) {
  const badges = { warga: S.bansos.open ? '!' : (S.queue.filter((q) => q.phase === 1).length || ''), desa: S.proposals.filter((p) => ['Draft', 'Revision'].includes(p.status) || (p.status === 'Funded' && !p.run) || (p.status === 'Completed' && !p.lpj)).length || '', keuangan: (E.problemTxns(S).length + S.pribadi.loans.filter((l) => l.status === 'Overdue').length) || '' };
  const tabs = ['beranda', 'warga', 'desa', 'keuangan', 'profil'];
  return `<img src="${A(`ui/nav_${tab}.png`)}" alt="">` + tabs.map((t, i) => `<button class="hit" data-act="tab" data-v="${t}" style="left:${i * 20}%"></button>`).join('') +
    tabs.map((t, i) => (badges[t] ? `<span class="badge" style="left:calc(${i * 20 + 20}% - 78px);right:auto">${badges[t]}</span>` : '')).join('');
}

// ---------- SPRITE ----------
export function sprite(key, expr, enter = false) {
  const n = NPC[key] || NPC.budi; const sp = n.sprite;
  const cls = `sprite ${n.sil ? 'sil' : ''} ${enter ? 'enter' : ''}`;
  if (expr === 'netral') return `<div class="${cls} idle" style="background-image:url(${A(`characters/${sp}/${sp}_idle_sheet_4f.png`)})"></div>`;
  return `<div class="${cls}"><img src="${A(`characters/${sp}/${sp}_${expr}.png`)}" alt=""></div>`;
}
export function speakerName(S, spk) {
  if (spk === 'narasi') return '';
  if (spk === 'budi') return S.player.nama;
  if (spk === 'sari') return S.player.pasangan;
  if (spk === 'dika') return S.player.anak;
  return NPC[spk]?.nama || spk;
}

// ---------- PAGE helper ----------
const page = (title, sub, body, right = '') => `<div class="page"><div class="page-head"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="sp"></div>${right}<button class="xbtn" data-act="settings">${ic('ic_gear', 's', 'white')}</button></div><div class="page-body">${body}</div></div>`;
const seg = (opts, cur, act) => `<div class="seg">${opts.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-act="${act}" data-v="${k}">${l}</button>`).join('')}</div>`;

// ---------- BERANDA (hub di atas latar kantor) ----------
export function beranda(S) {
  const rem = [0, 0, 0, 0, 0]; for (const q of S.queue) rem[q.phase]++;
  const cur = S.cur ? S.cur.phase : -1;
  const rows = PHASES.map((p, i) => {
    const total = S.plan?.[i] ?? 0; const left = rem[i] + (cur === i ? 1 : 0); const done = total - left;
    const st = total === 0 ? '<span class="pill grey">Tenang</span>' : left === 0 ? '<span class="pill ok">Selesai</span>' : (cur === i || (cur < 0 && rem.slice(0, i).every((x) => x === 0))) ? `<span class="pill wait">${done}/${total}</span>` : `<span class="pill info">${total} agenda</span>`;
    return `<div class="row" style="padding:10px 0">${ic(p.ic, 's')}<div class="grow"><b>${p.nama}</b><small>${p.jam}</small></div>${st}</div>`;
  }).join('');
  const kabar = S.inbox.slice(0, 1).map((m) => `<div class="row" style="padding:8px 0;font-size:25px">${ic(m.kind === 'warn' ? 'ic_warn' : m.kind === 'ok' ? 'ic_check' : 'ic_mail', 'xs')}<div class="grow"><b>${esc(m.title)}</b></div></div>`).join('') || '<div class="hint">Belum ada kabar baru.</div>';
  const left = S.queue.length + (S.cur ? 1 : 0);
  const btn = S.cur ? `<button class="btn block" data-act="next">${ic('ic_arrow', 's')} Lanjutkan kasus</button>` : left ? `<button class="btn block" data-act="next">${ic('ic_arrow', 's')} Mulai: ${PHASES[S.queue[0].phase].nama}</button>` : `<button class="btn green block" data-act="endday">${ic('ic_moon', 's')} Akhiri hari</button>`;
  return `${sprite('budi', 'netral')}
  <div class="scene-panel"><div class="card" style="padding:22px 28px"><h2>${ic('ic_calendar', 's')} Agenda hari ini<span class="r">${S.done.length} keputusan</span></h2>${rows}</div>
  <div class="card" style="padding:16px 28px"><h2 style="margin-bottom:4px;font-size:30px">${ic('ic_mail', 's')} Kabar terbaru<span class="r" data-act="inbox">Lihat semua</span></h2>${kabar}</div>${S.ap > 0 ? `<button class="btn navy block" data-act="giat">${ic('ic_clock', 's', 'white')} Waktu luang: ${'●'.repeat(S.ap)}${'○'.repeat(Math.max(0, 3 - S.ap))} • Rapat, sidak, verifikasi</button>` : ''}${btn}</div>`;
}

// ---------- WARGA ----------
export function warga(S) {
  const nWarga = S.queue.filter((q) => q.phase === 1).length + (S.cur?.phase === 1 ? 1 : 0);
  const b = S.bansos;
  const bansos = b.open
    ? `<div class="hint" style="margin-bottom:14px">Penyaluran BLT dibuka sampai hari ke-${b.until}. Kuota <b>${b.kuota} KK</b>. Data tidak selalu sesuai kondisi lapangan.</div><button class="btn block" data-act="bansos">${ic('ic_people', 's')} Buka daftar penerima</button>`
    : `<div class="hint">Penyaluran berikutnya sekitar hari ke-${Math.max(b.next, S.day + 1)}.</div>`;
  const hist = b.history.slice(0, 3).map((h) => `<div class="row"><div class="grow">Hari ${h.day}<small>${h.n} KK • tepat ${h.benar} • salah sasaran ${h.salah} • terlewat ${h.lewat}</small></div></div>`).join('');
  const bansosCard = `<div class="card"><h2>${ic('ic_wheat', 's')} Bantuan sosial</h2>${bansos}${hist ? `<div style="margin-top:14px">${hist}</div>` : ''}</div>`;
  const nisa = S.staff.nisa;
  return page('Masyarakat', 'Pengaduan, pendataan, bantuan', `
  <div class="card"><h2>${ic('ic_chat', 's')} Pengaduan hari ini</h2>
    <div class="row"><div class="grow"><b>${nWarga ? `${nWarga} warga menunggu` : 'Tidak ada antrean warga'}</b><small>Warga dilayani sesuai urutan agenda harian.</small></div></div>
    ${nWarga ? `<button class="btn block" data-act="next">${ic('ic_arrow', 's')} Terima warga</button>` : ''}</div>
  <div class="card"><h2>${ic('ic_magnify_doc', 's')} Pendataan penduduk</h2>
    <div class="row"><div class="grow">Akurasi data penduduk<small>Data bisa berbeda dari kondisi lapangan.</small></div><b>${Math.round(S.data.akurasi)}%</b></div>${bar(S.data.akurasi, colOf(S.data.akurasi))}
    <div style="height:16px"></div>
    <button class="btn navy block ${nisa.tugas ? 'off' : ''}" data-act="datatask">${ic('ic_people', 's', 'white')} ${nisa.tugas ? 'Pendataan sedang berjalan…' : 'Tugaskan pendataan lapangan (Rp300 rb)'}</button></div>
  ${bansosCard}`);
}

// ---------- DESA ----------
export function desa(S, UI) {
  const sub = UI.sub.desa;
  let body = seg([['dash', 'Ringkas'], ['prop', 'Proposal'], ['staff', 'Perangkat'], ['giat', 'Kegiatan']], sub, 'sub-desa');
  if (sub === 'dash') body += dashboard(S); else if (sub === 'prop') body += proposals(S); else if (sub === 'staff') body += staffPage(S); else body += giat(S);
  return page('Desa', S.desa.nama + ' • Tahun ' + tahunKe(S.day), body);
}
function dashboard(S) {
  const fin = E.finIndex(S);
  const ind = [['ic_people', 'Kepercayaan masyarakat', S.ind.trust], ['ic_coins', 'Kondisi keuangan', fin], ['ic_building', 'Kinerja perangkat', S.ind.perangkat], ['ic_hand', 'Stabilitas politik', S.ind.politik], ['ic_heart', 'Pelayanan publik', S.ind.layanan]];
  const run = S.proposals.filter((p) => !['Rejected', 'Audited'].includes(p.status));
  return `<div class="card"><h2>${ic('ic_check', 's')} Indikator terlihat<span class="r">Jabatan: ${E.statusJabatan(S)}</span></h2>${ind.map(([i, l, v]) => `<div class="row">${ic(i, 's')}<div class="grow">${l}</div><b>${Math.round(v)}</b></div>${bar(v, colOf(v))}`).join('')}</div>
  <div class="card"><h2>${ic('ic_lock', 's')} Indikator tersembunyi</h2><div class="hint" style="margin-bottom:8px">Tidak ditampilkan dalam angka. Simpulkan dari petunjuk.</div>${E.clues(S).map(([i, t]) => `<div class="locked">${ic(i, 's')}<span>${esc(t)}</span></div>`).join('')}</div>
  <div class="card"><h2>${ic('ic_note', 's')} Program berjalan</h2>${run.length ? run.map((p) => `<div class="row"><div class="grow"><b>${esc(p.nama)}</b></div>${propSt(p.status)}</div>`).join('') : '<div class="hint">Belum ada program. Buat proposal dari tab Proposal.</div>'}</div>
  ${S.stats.audits.length ? `<div class="card"><h2>${ic('ic_magnify_doc', 's')} Riwayat pemeriksaan</h2>${S.stats.audits.slice(-3).reverse().map((a) => `<div class="row"><div class="grow">Hari ${a.day}<small>${a.kind}</small></div>${auditSt(a.hasil)}</div>`).join('')}</div>` : ''}`;
}
function proposals(S) {
  const list = S.proposals.slice().reverse();
  return `<button class="btn block" data-act="newprop">${ic('ic_plus', 's')} Buat proposal baru</button>` + (list.length ? list.map((p) => `
  <button class="card paper" style="text-align:left;width:100%" data-act="prop" data-id="${p.id}"><div style="display:flex;gap:14px;align-items:flex-start"><div style="flex:1"><b style="font-size:31px;color:var(--ink)">${esc(p.nama)}</b><div class="muted" style="color:var(--ink-s);margin-top:6px">${esc(PROGRAMS[p.tpl].pengusul)}<br>RAB: ${rp(E.proposalTotal(p))} • ${esc(PROGRAMS[p.tpl].penerima)}</div></div>${propSt(p.status)}</div>${p.catatan ? `<div class="hint" style="margin-top:10px;color:var(--red-d)">${esc(p.catatan)}</div>` : ''}</button>`).join('') : '<div class="card"><div class="hint">Belum ada proposal. Proposal juga muncul dari pengaduan warga.</div></div>');
}
function staffPage(S) {
  return ['hendra', 'ratna', 'nisa'].map((k) => {
    const st = S.staff[k]; const n = NPC[k]; const kin = E.staffKinerja(st); const lap = st.laporan[0];
    const q = (v, known) => (known ? `<b>${Math.round(v)}</b>` : '<b class="muted">??</b>');
    return `<div class="card"><div style="display:flex;gap:22px;align-items:center"><div class="avatar" style="width:130px;height:130px"><img src="${A(`characters/${k}/${k}_netral.png`)}" alt=""></div><div style="flex:1"><b style="font-size:36px;color:var(--navy)">${n.nama}</b><div class="muted">${n.peran}</div><div class="muted">${st.tugas ? 'Tugas: ' + E.TUGAS[st.tugas.kind].nama : 'Tidak ada tugas'}</div></div></div>
    <div style="margin-top:14px">
    <div class="row"><div class="grow">Kompetensi</div><b>${Math.round(st.komp)}</b></div>${bar(st.komp, colOf(st.komp))}
    <div class="row"><div class="grow">Beban kerja</div><b>${Math.round(st.beban)}%</b></div>${bar(st.beban, st.beban > 75 ? 'red' : st.beban > 55 ? 'orange' : 'blue')}
    <div class="row"><div class="grow">Kinerja</div><b>${Math.round(kin)}</b></div>
    <div class="row"><div class="grow">Integritas</div>${q(st.integ, st.known.integ)}</div>
    <div class="row"><div class="grow">Loyalitas</div>${q(st.loy, st.known.integ)}</div>
    <div class="row"><div class="grow">Hubungan politik</div>${q(st.politik, st.known.rahasia)}</div>
    <div class="row"><div class="grow">Rahasia pribadi</div><span class="muted" style="text-align:right;max-width:420px">${st.known.rahasia ? esc(st.rahasia) : 'Belum diketahui'}</span></div></div>
    ${lap ? `<div class="hint" style="margin:8px 0">Laporan terakhir (hari ${lap.day}): ${esc(lap.txt)} ${lap.checked ? (lap.manip && st.known.manip ? '⚠ dikoreksi' : '✓ diperiksa') : ''}</div>` : ''}
    <div class="chips" style="margin-top:6px"><button class="btn sm navy ${st.tugas ? 'off' : ''}" data-act="task" data-w="${k}">Beri tugas</button><button class="btn sm navy" data-act="evalstaff" data-w="${k}">Evaluasi</button><button class="btn sm navy" data-act="klarif" data-w="${k}">Klarifikasi</button>${lap && !lap.checked ? `<button class="btn sm green" data-act="checkrep" data-w="${k}">Periksa hasil</button>` : ''}<button class="btn sm red" data-act="tegur" data-w="${k}">Teguran</button><button class="btn sm ${S.tangan === k ? 'green' : 'navy'}" data-act="tangan" data-w="${k}">${S.tangan === k ? '★ Tangan kanan' : 'Jadikan tangan kanan'}</button></div></div>`;
  }).join('');
}

function giat(S) {
  const run = S.proposals.filter((p) => p.run);
  const cmp = S.cmp.slice(0, 5);
  return `<div class="card navy"><div class="muted">Waktu luang hari ini</div><div class="big" style="font-size:56px">${'●'.repeat(S.ap)}${'○'.repeat(Math.max(0, 3 - S.ap))}</div><div class="muted">Dipakai untuk rapat, sidak, dan verifikasi proposal. Pulih setiap pagi.</div></div>
  <div class="card"><h2>${ic('ic_people', 's')} Rapat</h2>
   <button class="opt" data-act="rapat-p"><b>Rapat perangkat desa</b><span>Bagi ulang beban kerja, naikkan loyalitas. Rp100 rb • 1 waktu</span></button>
   <button class="opt" style="margin-top:10px" data-act="rapat-e"><b>Rapat evaluasi laporan</b><span>Bandingkan laporan petugas dan pertanyakan selisih. 1 waktu</span></button>
   <div class="hint" style="margin-top:10px">Musyawarah pengesahan Perdes pendapatan ada di Keuangan → Kas Desa.</div></div>
  <div class="card"><h2>${ic('ic_wheat', 's')} Kunjungan lapangan</h2><div class="hint" style="margin-bottom:10px">Turun langsung: warga merasa didengar, dan Anda bisa menemukan kebutuhan baru. 1 waktu.</div><div class="chips" style="margin-top:0"><button class="btn sm" data-act="kunj" data-k="sawah">Sawah</button><button class="btn sm" data-act="kunj" data-k="posyandu">Posyandu</button><button class="btn sm" data-act="kunj" data-k="jalan">Jalan dusun</button></div></div>
  <div class="card"><h2>${ic('ic_search', 's')} Hasil pekerjaan</h2>${run.length ? run.map((p) => `<div class="row" style="flex-wrap:wrap"><div class="grow"><b>${esc(p.nama)}</b><small>Selesai hari ke-${p.selesai}${p.mutuKnown ? ' • mutu terverifikasi' : ''}${p.lapMutu ? ` • laporan petugas: ${p.lapMutu}` : ''}</small></div><button class="btn sm" data-act="sidak" data-id="${p.id}">Sidak</button><button class="btn sm navy" data-act="sv-open" data-id="${p.id}" data-kind="proyek">Tugaskan cek</button><button class="btn sm navy" data-act="sv-open" data-id="${p.id}" data-kind="laporan">Laporan tertulis</button></div>`).join('') : '<div class="hint">Belum ada program berjalan.</div>'}</div>
  <div class="card"><h2>${ic('ic_magnify_doc', 's')} Bandingkan laporan${cmp.length ? `<span class="r">${cmp.filter((c) => !c.resolved).length} belum selesai</span>` : ''}</h2>${cmp.length ? cmp.map((c) => { const p = S.proposals.find((x) => x.id === c.propId); const d = E.cmpDiff(c); const flag = c.kind === 'harga' ? d > 0.12 : d > 0.12;
    const side = (x) => c.kind === 'harga' ? `total ${rp(x.vals.reduce((a, v) => a + v, 0))}` : `skor ${x.val}`;
    return `<div class="card paper" style="padding:18px 22px"><b>${c.kind === 'harga' ? 'Survei harga' : 'Mutu proyek'}: ${esc(p?.nama || '-')}</b><div class="row"><div class="grow">${NPC[c.a.who].nama}</div><b>${side(c.a)}</b></div><div class="row"><div class="grow">${NPC[c.b.who].nama}${c.b.who === S.tangan ? ' (tangan kanan)' : ''}</div><b>${side(c.b)}</b></div><div class="${flag ? 'neg' : 'pos'}" style="font-weight:700">${flag ? 'Ada selisih mencolok — pertanyakan.' : 'Selisih wajar.'}</div>${c.resolved ? `<div class="hint">${esc(c.hasil)}</div>` : `<div class="chips"><button class="btn sm red" data-act="pertanya" data-id="${c.id}" data-w="${c.a.who}">Tanya ${NPC[c.a.who].nama.replace('Pak ', '').replace('Bu ', '')}</button><button class="btn sm red" data-act="pertanya" data-id="${c.id}" data-w="${c.b.who}">Tanya ${NPC[c.b.who].nama.replace('Pak ', '').replace('Bu ', '')}</button></div>`}</div>`; }).join('') : '<div class="hint">Beri tugas yang sama ke petugas dan tangan kanan (kroscek rahasia) dari Proposal atau Hasil pekerjaan. Hasilnya dibandingkan di sini.</div>'}</div>`;
}

// ---------- KEUANGAN ----------
export function keuangan(S, UI) {
  const sub = UI.sub.keuangan; const d = S.desa;
  let body = seg([['kas', 'Kas Desa'], ['pri', 'Pribadi']], sub, 'sub-keu');
  if (sub === 'kas') {
    body += `<div class="card navy"><div class="muted">Saldo kas (tersedia)</div><div class="big">${rp(d.kas)}</div><div class="grid3" style="margin-top:16px"><div class="stat"><small>Saldo awal</small><b>${rpShort(d.saldoAwal)}</b></div><div class="stat"><small>Pemasukan</small><b>${rpShort(d.masuk)}</b></div><div class="stat"><small>Pengeluaran</small><b>${rpShort(d.keluar)}</b></div></div></div>
    <div class="grid3"><div class="stat"><small>Dialokasikan</small><b>${rpShort(E.dialokasikan(S))}</b></div><div class="stat"><small>Belum dicairkan</small><b>${rpShort(d.belumCair)}</b></div><div class="stat"><small>Kewajiban</small><b style="color:${d.kewajiban > 0 ? 'var(--red-d)' : 'var(--navy)'}">${rpShort(d.kewajiban)}</b></div></div>
    ${padCard(S)}
    <div class="card"><h2>${ic('ic_coins', 's')} Anggaran per kategori</h2>${Object.entries(d.alok).map(([k, v]) => `<div class="row" style="border:0;padding:8px 0 2px"><div class="grow">${KATEGORI[k]}</div><small style="display:inline">${rpShort(v.pakai)} / ${rpShort(v.pagu)}</small></div>${bar((v.pakai / v.pagu) * 100, v.pakai > v.pagu ? 'red' : 'blue')}`).join('')}</div>
    <div class="card"><h2>${ic('ic_note', 's')} Riwayat transaksi<span class="r">${E.problemTxns(S).length} bermasalah</span></h2>${d.txns.slice(0, 14).map((t) => `<button class="row" style="width:100%;text-align:left" data-act="txn" data-id="${t.id}"><div class="grow"><b>${esc(t.tujuan)}</b><small>Hari ${t.day} • ${KATEGORI[t.kat] || t.kat}</small></div><div style="text-align:right"><b class="${t.nominal >= 0 ? 'pos' : 'neg'}">${t.nominal >= 0 ? '+' : ''}${rpShort(t.nominal)}</b><br><span class="pill ${TXN_PILL[t.status] || 'grey'}">${t.status}</span></div></button>`).join('') || '<div class="hint">Belum ada transaksi.</div>'}</div>`;
  } else body += pribadi(S);
  return page('Keuangan', sub === 'kas' ? 'Kas Desa ' + d.nama.replace('Desa ', '') : 'Keuangan pribadi & keluarga', body);
}
function padCard(S) {
  return `<div class="card"><h2>${ic('ic_building', 's')} Pendapatan sah (kas balai)</h2><div class="hint" style="margin-bottom:10px">Iuran warga, retribusi UMKM, pajak tanah, dan izin pembangunan. Pungutan tanpa Perdes dianggap tidak resmi dan jadi temuan.</div>${Object.entries(E.SUMBER).map(([k, v]) => { const g = S.pad[k]; return `<div style="padding:12px 0;border-bottom:2px dashed var(--panel-d)"><div class="row" style="border:0;padding:0 0 8px">${ic(v.ic, 's')}<div class="grow"><b>${v.nama}</b><small>Perkiraan ${rpShort(E.padEst(S, k))}/bulan</small></div><span class="pill ${g.sah ? 'ok' : 'bad'}">${g.sah ? 'Sah (Perdes)' : 'Belum Perdes'}</span></div><div class="chipsel">${E.LV.map((l, i) => `<button class="${g.lv === i ? 'on' : ''}" style="font-size:24px;padding:10px 16px" data-act="pad" data-k="${k}" data-lv="${i}">${l}</button>`).join('')}</div>${!g.sah ? `<button class="btn sm navy" style="margin-top:10px" data-act="rapat-m" data-k="${k}">Sahkan lewat musyawarah (1 waktu)</button>` : ''}</div>`; }).join('')}</div>`;
}
function pribadi(S) {
  const p = S.pribadi; const inc = E.incomePribadi(S), out = E.pengeluaranPribadi(S), ang = E.angsuranBulanan(S), sisa = E.sisaBulan(S);
  return `<div class="card navy"><div class="muted">Uang pribadi</div><div class="big">${rp(p.uang)}</div><div class="muted" style="margin-top:6px">Kewajiban pribadi: <b style="color:var(--red-l)">${rp(E.kewajibanPribadi(S))}</b> • Pinjaman bukan pendapatan.</div></div>
  <div class="card"><h2>${ic('ic_wallet', 's')} Bulan ini</h2>
   <div class="row"><div class="grow">Gaji kepala desa</div><b class="pos">+${rp(p.gaji)}</b></div><div class="row"><div class="grow">Penghasilan pasangan</div><b class="pos">+${rp(p.pasangan)}</b></div>${S.flags.usaha_sari ? `<div class="row"><div class="grow">Usaha keluarga (jahit)</div><b class="pos">+${rp(600000)}</b></div>` : ''}
   <div class="row"><div class="grow">Cicilan rumah</div><b class="neg">-${rp(p.rumah)}</b></div><div class="row"><div class="grow">Kebutuhan rumah tangga</div><b class="neg">-${rp(p.rt)}</b></div><div class="row"><div class="grow">Sekolah ${esc(S.player.anak)}</div><b class="neg">-${rp(p.sekolah)}</b></div><div class="row"><div class="grow">Listrik, air, transport</div><b class="neg">-${rp(p.lain)}</b></div>
   ${ang ? `<div class="row"><div class="grow">Angsuran pinjaman</div><b class="neg">-${rp(ang)}</b></div>` : ''}${p.tunggakan ? `<div class="row"><div class="grow">Tunggakan</div><b class="neg">${rp(p.tunggakan)}</b></div>` : ''}
   <div class="row" style="border-top:3px solid var(--navy);margin-top:8px"><div class="grow"><b>Sisa bulan ini</b></div><b class="${sisa >= 0 ? 'pos' : 'neg'}" style="font-size:34px">${rp(sisa)}</b></div></div>
  <div class="card"><h2>${ic('ic_bank', 's')} Pinjaman & gadai</h2>
   ${p.loans.filter((l) => !['Rejected', 'Settled'].includes(l.status) || S.day - l.step < 8).map((l) => `<button class="row" style="width:100%;text-align:left" data-act="loan" data-id="${l.id}"><div class="grow"><b>${esc(l.nama)}</b><small>${rp(l.pokok)} • ${l.tenor} bln • angsuran ${rp(l.angsuran)}</small></div>${loanSt(l.status)}</button>`).join('')}
   ${p.gadai.filter((a) => a.status !== 'Tersedia').map((a) => `<div class="row">${ic(a.ic, 's')}<div class="grow"><b>${a.nama}</b><small>${a.status === 'Digadaikan' ? `Tebus ${rp(a.tebus)} • batas hari ke-${a.batas}` : 'Tidak ditebus'}</small></div><span class="pill ${a.status === 'Hilang' ? 'bad' : 'wait'}">${a.status}</span></div>`).join('')}
   ${!p.loans.length && !p.gadai.some((a) => a.status !== 'Tersedia') ? '<div class="hint">Tidak ada pinjaman atau gadai aktif.</div>' : ''}
   <div class="chips"><button class="btn sm navy" data-act="newloan">${ic('ic_plus', 'xs', 'white')} Ajukan pinjaman</button><button class="btn sm navy" data-act="gadai">${ic('ic_ring', 'xs', 'white')} Gadai aset</button></div></div>`;
}

// ---------- PROFIL ----------
export function profil(S) {
  const P = S.player; const ket = (S.pribadi.uang < jt(2) ? 'Cemas soal cicilan' : 'Cukup tenang'); const ket2 = S.flags.dika_seragam ? 'Senang di sekolah' : 'Butuh seragam baru';
  const sisa = E.sisaBulan(S);
  return page('Profil', 'Identitas, keluarga, keuangan pribadi', `
  <div class="card"><div style="display:flex;gap:26px;align-items:center"><div class="avatar"><img src="${A('characters/budi/budi_senang.png')}" alt=""></div><div style="flex:1"><b style="font-size:40px;color:var(--navy)">${esc(P.nama)}</b><div class="muted">Kepala Desa ${esc(S.desa.nama.replace('Desa ', ''))}</div><div class="muted">Panggilan: ${esc(sapa(S))} • Periode ${S.periode} • Tahun ke-${tahunKe(S.day)}</div></div></div>
   <div class="row" style="margin-top:12px"><div class="grow">Reputasi</div><b>${S.ind.trust >= 70 ? 'Dipercaya warga' : S.ind.trust >= 45 ? 'Cukup diterima' : 'Diragukan warga'}</b></div></div>
  <div class="card"><h2>${ic('ic_family', 's')} Keluarga<span class="r">Harmoni ${Math.round(S.keluarga)}</span></h2>${bar(S.keluarga, colOf(S.keluarga))}<div style="height:14px"></div>
   <div class="grid3" style="grid-template-columns:1fr 1fr"><div class="stat" style="display:flex;gap:14px;align-items:center"><div class="avatar" style="width:80px;height:80px;border-width:4px"><img src="${A('characters/sari/sari_netral.png')}" alt=""></div><div><b>${esc(P.pasangan)}</b><small>${ket}</small></div></div><div class="stat" style="display:flex;gap:14px;align-items:center"><div class="avatar" style="width:80px;height:80px;border-width:4px"><img src="${A('characters/dika/dika_netral.png')}" alt=""></div><div><b>${esc(P.anak)}</b><small>${ket2}</small></div></div></div></div>
  <div class="card"><h2>${ic('ic_wallet', 's')} Keuangan pribadi</h2><div class="row"><div class="grow">Uang pribadi</div><b>${rp(S.pribadi.uang)}</b></div><div class="row"><div class="grow">Sisa bulan ini (perkiraan)</div><b class="${sisa >= 0 ? 'pos' : 'neg'}">${rp(sisa)}</b></div><div class="row"><div class="grow">Kewajiban pinjaman & tunggakan</div><b class="neg">${rp(E.kewajibanPribadi(S))}</b></div><button class="btn navy block" style="margin-top:12px" data-act="tab" data-v="keuangan" data-sub="pri">${ic('ic_bank', 's', 'white')} Pinjaman & gadai</button></div>
  <div class="card"><h2>${ic('ic_shield', 's')} Kepemimpinan</h2><div class="hint" style="margin-bottom:12px">Pratinjau penilaian perjalanan Anda sejauh ini. Bukan akhir cerita.</div><button class="btn block" data-act="preview">${ic('ic_stamp', 's')} Evaluasi sementara</button></div>
  <div class="card"><h2>${ic('ic_note', 's')} Riwayat keputusan</h2>${S.log.slice(0, 8).map((l) => `<div class="row"><div class="grow">${esc(l.kasus.replace(/_/g, ' '))}<small>${esc(l.pilihan)}</small></div><small>Hari ${l.day}</small></div>`).join('') || '<div class="hint">Belum ada keputusan.</div>'}</div>`);
}

// ---------- MODAL ----------
const sheet = (title, body, foot = '') => `<div class="sheet"><div class="sheet-head"><h1>${esc(title)}</h1><button class="xbtn" data-act="close">${ic('ic_close', 's', 'white')}</button></div><div class="sheet-body">${body}</div>${foot ? `<div class="sheet-foot">${foot}</div>` : ''}</div>`;
export const modalMsg = (title, body, btn = 'Tutup') => sheet(title, `<div class="hint" style="font-size:30px">${body}</div>`, `<button class="btn" data-act="close">${btn}</button>`);
export function modalDoc(doc) { return sheet(doc.title, `<div class="card paper"><table class="paper-table">${doc.rows.map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>`, '<button class="btn" data-act="close">Tutup</button>'); }
export function modalInbox(S) { return sheet('Surat & kabar', S.inbox.map((m) => `<div class="card" style="padding:18px 24px"><b>${esc(m.title)}</b><div class="hint">Hari ${m.day} • ${esc(m.text)}</div></div>`).join('') || '<div class="hint">Kosong.</div>'); }
export function modalSettings(S, sound, hasGame) {
  return sheet('Pengaturan', `<button class="btn navy block" data-act="togglesound">${sound ? 'Suara: Hidup' : 'Suara: Mati'}</button>${hasGame ? `<button class="btn green block" data-act="savegame">${ic('ic_save', 's')} Simpan sekarang</button><button class="btn navy block" data-act="totitle">Ke menu utama</button><button class="btn red block" data-act="newgame">Mulai pemerintahan baru</button>` : ''}<div class="hint">Simpan otomatis setiap keputusan penting dan pergantian hari.</div>`);
}
export function modalProgramPick(S) {
  const avail = Object.entries(PROGRAMS).filter(([k]) => !S.proposals.some((p) => p.tpl === k && !['Audited', 'Rejected'].includes(p.status)));
  return sheet('Buat proposal', avail.length ? avail.map(([k, T]) => { const tot = T.rab.reduce((a, r) => a + r[1] * r[3], 0) + T.flaw[1] * T.flaw[3]; return `<button class="opt" data-act="mkprop" data-id="${k}"><b>${T.nama}</b><span>${T.pengusul} • ${T.penerima} • perkiraan ${rp(tot)}</span></button>`; }).join('') : '<div class="hint">Semua program sudah diajukan.</div>');
}
export function modalProposal(S, id) {
  const p = S.proposals.find((x) => x.id === id); if (!p) return '';
  const T = PROGRAMS[p.tpl];
  const stamp = ['Approved', 'Partially Approved', 'Funded', 'Completed', 'Audited'].includes(p.status) ? 'stamp_disetujui' : p.status === 'Rejected' ? 'stamp_ditolak' : p.status === 'Revision' ? 'stamp_revisi' : '';
  const rows = p.rab.map((r) => `<tr class="${r[0] === T.flaw[0] && p.flaw ? 'flaw' : ''}"><td>${esc(r[0])}<br><small style="color:var(--ink-s)">${r[1]} ${r[2]} × ${rp(r[3])}</small></td><td>${rp(r[1] * r[3])}</td></tr>`).join('');
  const acts = [];
  if (p.status === 'Draft') acts.push(`<button class="btn" data-act="pr-submit" data-id="${p.id}">Ajukan ke kecamatan</button>`);
  if (p.status === 'Revision') acts.push(`<button class="btn" data-act="pr-revise" data-id="${p.id}">Revisi RAB</button>`);
  if (p.status === 'Funded' && !p.run) acts.push(`<button class="btn green" data-act="pr-start" data-id="${p.id}">Laksanakan program</button>`);
  if (p.status === 'Completed' && !p.lpj) acts.push(`<button class="btn green" data-act="pr-lpj" data-id="${p.id}">Susun LPJ</button>`);
  if (p.lpj && p.lapor === undefined) acts.push(`<button class="btn green" data-act="pr-lapor" data-id="${p.id}">Lapor ke kecamatan (insentif)</button>`);
  if ((p.run || p.status === 'Completed') && !p.lpj) acts.push(`<button class="btn navy" data-act="sv-open" data-id="${p.id}" data-kind="laporan">Minta laporan tertulis</button>`);
  const info = p.run ? `Sedang dilaksanakan. Selesai hari ke-${p.selesai}.` : p.status === 'Submitted' ? `Menunggu evaluasi sekitar hari ke-${p.eta}.` : p.status === 'Funded' ? `Dana ${rp(p.dana)} tersedia di kas.` : p.insentifDone ? (p.insentif ? `Insentif kecamatan diterima: ${rp(p.insentif)}.` : 'Kecamatan tidak memberi insentif.') : p.lapor !== undefined ? 'LPJ dilaporkan; menunggu penilaian kecamatan.' : p.lpj ? `LPJ siap (kelengkapan ${Math.round(p.lpjSkor)}/100). Laporkan ke kecamatan untuk insentif.` : '';
  const ver = ['Draft', 'Revision'].includes(p.status) ? verifSection(S, p) : '';
  return sheet(p.nama, `<div class="card paper" style="position:relative"><div class="muted" style="color:var(--ink-s)">Pengusul: ${esc(T.pengusul)}<br>Penerima manfaat: ${esc(T.penerima)}</div><table class="paper-table" style="margin-top:12px">${rows}<tr><th>Total RAB</th><th>${rp(E.proposalTotal(p))}</th></tr></table>${stamp ? `<img src="${A(`ui/stamps/${stamp}.png`)}" style="position:absolute;right:10px;top:10px;width:240px;opacity:.9;transform:rotate(-8deg);animation:slam .5s">` : ''}</div><div style="display:flex;gap:14px;align-items:center">${propSt(p.status)}<span class="hint">${esc(info)}</span></div>${p.catatan ? `<div class="hint" style="color:var(--red-d)">Catatan: ${esc(p.catatan)}</div>` : ''}${ver}${p.run || p.status === 'Completed' ? `<div class="hint">Laporan tertulis: <b>${p.laporan.filter((l) => !l.batal).length}</b> (bahan LPJ). Makin lengkap, makin besar peluang insentif pribadi dari camat bila mutu baik dan harga bersih.</div>` : ''}<div class="hint">Riwayat: ${p.hist.map((h) => `${h.s} (h${h.day})`).join(' → ')}</div>`, acts.join(''));
}
function verifSection(S, p) {
  const pj = NPC[E.PJ[p.tpl].k];
  const sv = p.survei.filter((x) => !x.batal);
  const rows = p.rab.map((r, i) => {
    const cells = [`<td>${esc(r[0])}<br><small>${rp(r[3])}</small></td>`, `<td>${p.known[i] ? `<b class="neg">${rp(p.known[i])}</b>` : '<span class="muted">?</span>'}</td>`, `<td style="font-size:22px">${sv.map((x) => `${NPC[x.who].nama.split(' ').pop()}: ${x.vals[i] ? rp(x.vals[i]) : '-'}`).join('<br>') || '<span class="muted">-</span>'}</td>`];
    return `<tr>${cells.join('')}</tr>`;
  }).join('');
  const whos = [...new Set(sv.map((x) => x.who))];
  return `<div class="card"><h2>${ic('ic_magnify_doc', 's')} Verifikasi sebelum diajukan<span class="r">Waktu: ${S.ap}</span></h2>
  <div class="hint">Anda verifikator pertama; camat memeriksa setelahnya. Penanggung jawab: <b>${pj.nama}</b>. Tanyakan penggunaan uang dan bandingkan harga di lapangan.</div>
  <div class="chips"><button class="btn sm navy" data-act="ask" data-id="${p.id}" data-q="uang">Ke mana uangnya?</button><button class="btn sm navy" data-act="ask" data-id="${p.id}" data-q="harga">Bandingkan harga</button><button class="btn sm navy" data-act="ask" data-id="${p.id}" data-q="nota">Minta nota</button></div>
  ${p.tanya.length ? `<div style="margin-top:14px">${p.tanya.slice(-4).map((t) => `<div class="row"><div class="grow"><b>${{ uang: 'Penggunaan uang', harga: 'Perbandingan harga', nota: 'Nota' }[t.q]}</b><small style="font-size:25px;color:var(--navy)">${esc(t.a)}</small></div></div>`).join('')}</div>` : ''}
  <table class="paper-table" style="margin-top:12px;color:var(--navy)"><tr><th>Item (diajukan)</th><th style="text-align:left">Info PJ</th><th style="text-align:left">Survei</th></tr>${rows}</table>
  <div class="chips"><button class="btn sm" data-act="sv-open" data-id="${p.id}" data-kind="harga">Survei harga lapangan</button>${Object.keys(p.known).length ? `<button class="btn sm green" data-act="kor" data-id="${p.id}" data-m="tanya">Koreksi: info PJ</button>` : ''}${whos.map((w) => `<button class="btn sm green" data-act="kor" data-id="${p.id}" data-m="${w}">Koreksi: ${NPC[w].nama.split(' ').pop()}</button>`).join('')}${whos.length > 1 ? `<button class="btn sm green" data-act="kor" data-id="${p.id}" data-m="min">Harga terendah</button>` : ''}</div>
  <div class="hint" style="margin-top:8px">Bandingkan hasil dua petugas di Desa → Kegiatan. Survei yang sudah dibatalkan tidak dipakai.</div></div>`;
}
export function modalSvPick(S, id, kind, kros) {
  const p = S.proposals.find((x) => x.id === id);
  return sheet(kind === 'harga' ? 'Survei harga lapangan' : kind === 'laporan' ? 'Minta laporan tertulis' : 'Periksa hasil pekerjaan', `<div class="hint">${esc(p?.nama || '')}. Pilih petugas. Tangan kanan Anda: <b>${NPC[S.tangan].nama}</b>.</div>
  ${kind === 'laporan' ? '' : `<button class="opt ${kros ? 'on' : ''}" data-act="kros-toggle"><b>${kros ? '✔ ' : ''}Kroscek rahasia</b><span>Tangan kanan mengerjakan hal yang sama; hasil keduanya dibandingkan.</span></button>`}
  ${['nisa', 'ratna', 'hendra'].map((k) => `<button class="opt ${S.staff[k].tugas ? '' : ''}" data-act="sv-go" data-w="${k}" data-id="${id}" data-kind="${kind}"><b>${NPC[k].nama}</b><span>${S.staff[k].tugas ? 'Sedang ada tugas' : `Beban ${Math.round(S.staff[k].beban)}% • 2 hari`}</span></button>`).join('')}`);
}
export function modalTxn(S, id) {
  const t = S.desa.txns.find((x) => x.id === id); if (!t) return '';
  const st = t.status === 'Bermasalah' ? 'stamp_bermasalah' : t.status === 'Terverifikasi' ? 'stamp_terverifikasi' : '';
  return sheet('Detail transaksi', `<div class="card paper" style="position:relative"><table class="paper-table"><tr><td>Tanggal</td><td>${dateLabel(t.day)}</td></tr><tr><td>Kategori</td><td>${KATEGORI[t.kat] || t.kat}</td></tr><tr><td>Nominal</td><td>${rp(t.nominal)}</td></tr><tr><td>Sumber dana</td><td>${esc(t.sumber)}</td></tr><tr><td>Tujuan</td><td>${esc(t.tujuan)}</td></tr><tr><td>Bukti transaksi</td><td>${t.bukti ? 'Ada' : 'Tidak ada'}</td></tr><tr><td>Status verifikasi</td><td>${t.status}</td></tr></table>${st ? `<img src="${A(`ui/stamps/${st}.png`)}" style="position:absolute;right:6px;bottom:6px;width:230px;opacity:.9;transform:rotate(-8deg);animation:slam .5s">` : ''}</div>${t.status === 'Bermasalah' ? '<div class="hint">Transaksi tanpa bukti sah akan jadi temuan saat pemeriksaan.</div>' : ''}`, t.status === 'Bermasalah' ? `<button class="btn navy" data-act="txn-bukti" data-id="${t.id}">Minta Bu Ratna lengkapi bukti</button>` : '');
}
export function modalLoan(S, L) {
  const q = E.loanQuote(L.pokok, L.tenor, L.bank); const inc = E.incomePribadi(S); const ratio = (E.angsuranBulanan(S) + q.angsuran) / inc;
  return sheet('Ajukan pinjaman pribadi', `
  <div><label>Pemberi pinjaman</label>${BANK.map((b) => `<button class="opt ${L.bank === b.id ? 'on' : ''}" data-act="loan-bank" data-v="${b.id}" style="margin-bottom:10px"><b>${b.nama}</b><span>Bunga ${b.bunga}%/bln • admin ${b.admin * 100}% • ${b.ket}</span></button>`).join('')}</div>
  <div><label>Nominal</label><div class="chipsel">${[2, 5, 10, 20].map((n) => `<button class="${L.pokok === jt(n) ? 'on' : ''}" data-act="loan-pokok" data-v="${jt(n)}">${n} jt</button>`).join('')}</div></div>
  <div><label>Jangka waktu</label><div class="chipsel">${[6, 12, 24].map((n) => `<button class="${L.tenor === n ? 'on' : ''}" data-act="loan-tenor" data-v="${n}">${n} bulan</button>`).join('')}</div></div>
  <div class="card"><div class="row"><div class="grow">Diterima (setelah admin)</div><b>${rp(q.bersih)}</b></div><div class="row"><div class="grow">Total yang harus dibayar</div><b>${rp(q.total)}</b></div><div class="row"><div class="grow">Angsuran per bulan</div><b class="neg">${rp(q.angsuran)}</b></div><div class="row"><div class="grow">Beban terhadap penghasilan</div><b class="${ratio > 0.5 ? 'neg' : ''}">${Math.round(ratio * 100)}%</b></div><div class="hint">Pinjaman menambah uang tersedia, tetapi menciptakan kewajiban. Persetujuan butuh 2–3 hari.</div></div>`,
  `<button class="btn navy" data-act="loan-draft">Simpan draft</button><button class="btn" data-act="loan-submit">Ajukan</button>`);
}
export function modalLoanDetail(S, id) {
  const l = S.pribadi.loans.find((x) => x.id === id); if (!l) return '';
  return sheet(l.nama, `<div class="card"><div style="margin-bottom:12px">${loanSt(l.status)}</div><div class="row"><div class="grow">Pokok</div><b>${rp(l.pokok)}</b></div><div class="row"><div class="grow">Bunga</div><b>${l.bunga}%/bln</b></div><div class="row"><div class="grow">Angsuran</div><b>${rp(l.angsuran)}</b></div><div class="row"><div class="grow">Sisa kewajiban</div><b class="neg">${rp(l.sisa)}</b></div></div>`,
    (l.status === 'Draft' ? `<button class="btn" data-act="loan-go" data-id="${l.id}">Ajukan sekarang</button>` : '') + (['Active', 'Overdue'].includes(l.status) ? `<button class="btn green" data-act="loan-pay" data-id="${l.id}">Lunasi (${rp(l.sisa)})</button>` : ''));
}
export function modalGadai(S) {
  return sheet('Gadai aset pribadi', S.pribadi.gadai.map((a) => `<div class="card"><div class="row" style="border:0">${ic(a.ic)}<div class="grow"><b>${a.nama}</b><small>Nilai taksiran ${rp(a.nilai)} • pinjaman ${rp(E.gadaiOffer(a))} • biaya simpan 2%/bln</small></div>${a.status === 'Tersedia' ? `<button class="btn sm" data-act="gd-go" data-id="${a.id}">Gadai</button>` : a.status === 'Digadaikan' ? `<button class="btn sm green" data-act="gd-tebus" data-id="${a.id}">Tebus ${rpShort(a.tebus)}</button>` : '<span class="pill bad">Hilang</span>'}</div>${a.status === 'Digadaikan' ? `<div class="hint">Batas tebus hari ke-${a.batas}. Jika lewat, aset hilang.</div>` : ''}</div>`).join(''));
}
export function modalBansos(S) {
  const b = S.bansos; const n = b.kandidat.filter((k) => k.pilih).length;
  return sheet('Daftar penerima BLT', `<div class="hint">Pilih maksimal <b>${b.kuota} KK</b> (Rp600 rb/KK). Verifikasi lapangan Rp50 rb per KK.</div>` + b.kandidat.map((k) => `<div class="card" style="padding:20px 24px"><div class="row" style="border:0;padding:0"><div class="grow"><b>${k.nama}</b> <span class="muted">• ${k.anggota} jiwa • ${k.kerja}</span><small>Penghasilan tercatat: ${rp(k.listedGaji)}/bln</small>${k.verified ? `<small style="color:${k.salah ? 'var(--red-d)' : 'var(--green-d)'}">Lapangan: ${rp(k.gaji)}/bln — ${k.layak ? 'LAYAK' : 'TIDAK layak'}${k.salah ? ' (data keliru)' : ''}</small>` : ''}${k.titipan ? '<small style="color:var(--orange)">Titipan Pak Hendra</small>' : ''}</div>
  <div style="display:flex;flex-direction:column;gap:8px"><button class="btn sm ${k.pilih ? 'green' : 'navy'}" data-act="bs-pick" data-id="${k.id}">${k.pilih ? 'Dipilih' : 'Pilih'}</button>${k.verified ? '' : `<button class="btn sm" data-act="bs-ver" data-id="${k.id}">Periksa</button>`}</div></div></div>`).join(''),
  `<button class="btn green ${n ? '' : 'off'}" data-act="bs-go">Salurkan (${n}/${b.kuota})</button>`);
}
export function modalTugas(S, who) {
  return sheet(`Beri tugas: ${NPC[who].nama}`, Object.entries(E.TUGAS).map(([k, t]) => `<button class="opt" data-act="task-go" data-w="${who}" data-v="${k}"><b>${t.nama}</b><span>${t.ket} • ${t.d} hari${k === 'data' ? ' • Rp300 rb' : ''}</span></button>`).join(''));
}

// ---------- JUDUL, IDENTITAS ----------
export function title(hasSave) {
  return `<div class="title-wrap"><div class="logo">KURSI<br>PANAS</div><div class="tag">Jabatan tertinggi di desa,<br>belum tentu kekuasaan tertinggi.</div>
  ${hasSave ? `<button class="btn block" data-act="continue">${ic('ic_arrow', 's')} Lanjutkan</button>` : ''}<button class="btn ${hasSave ? 'navy' : ''} block" data-act="newgame">${ic('ic_stamp', 's', hasSave ? 'white' : 'navy')} Mulai pemerintahan baru</button><div class="tag" style="font-size:24px;opacity:.75;margin:0">Simulasi kepemimpinan desa • Visual Novel • Satire sosial</div></div>`;
}
export function identity(F) {
  return `<div class="page" style="background:var(--page)"><div class="page-head"><div><h1>Identitas Kepala Desa</h1><p>Nama dipakai dalam dokumen dan percakapan</p></div></div><div class="page-body" style="padding-bottom:40px">
  <div class="field"><label>Nama lengkap</label><input id="f-nama" value="${esc(F.nama)}" maxlength="40" autocomplete="off"></div>
  <div class="field"><label>Nama panggilan</label><input id="f-panggilan" value="${esc(F.panggilan)}" maxlength="20" autocomplete="off"></div>
  <div class="field"><label>Jenis kelamin (variasi sapaan)</label><select id="f-gender"><option value="L" ${F.gender === 'L' ? 'selected' : ''}>Laki-laki (Pak)</option><option value="P" ${F.gender === 'P' ? 'selected' : ''}>Perempuan (Bu)</option></select></div>
  <div class="field"><label>Gelar atau sapaan (opsional)</label><input id="f-gelar" value="${esc(F.gelar)}" maxlength="16" placeholder="mis. Haji, Dr." autocomplete="off"></div>
  <div class="field"><label>Nama pasangan</label><input id="f-pasangan" value="${esc(F.pasangan)}" maxlength="20" autocomplete="off"></div>
  <div class="field"><label>Nama anak</label><input id="f-anak" value="${esc(F.anak)}" maxlength="20" autocomplete="off"></div>
  <button class="btn block" data-act="startgame">${ic('ic_check', 's')} Dilantik</button><button class="btn navy block" data-act="totitle">Kembali</button></div></div>`;
}

// ---------- EVALUASI ----------
export function over(S, ev, preview) {
  const sad = ['Akhir Sebuah Jabatan', 'Kepala Desa Boneka', 'Kursi yang Sepi'].includes(ev.kelas);
  const title = preview ? 'EVALUASI SEMENTARA' : S.over?.reason === 'audit' ? 'DIBERHENTIKAN' : S.over?.reason === 'makzul' ? 'DIMAKZULKAN WARGA' : S.over?.reason === 'pemilu' ? 'KALAH PEMILIHAN' : 'EVALUASI KEPEMIMPINAN';
  return `${sprite('budi', sad ? 'sedih' : 'senang')}<div class="over-wrap"><h3>${title}</h3><div class="bigstamp" style="${sad ? '' : 'border-color:var(--green-l);color:var(--green-l);background:rgba(42,110,63,.55)'}">${ev.kelas.toUpperCase()}</div>
  <div class="card paper" style="margin-top:auto"><b style="font-size:34px">${ev.tag}</b><div class="hint" style="color:var(--ink-s);margin:6px 0 16px">${ev.desc}</div><h2 style="color:var(--ink);font-size:30px">Catatan akhir jabatan</h2>${ev.catatan.map(([k, v]) => `<div class="row" style="color:var(--ink)"><div class="grow">${k}</div><b>${v}</b></div>`).join('')}<div class="hint" style="margin-top:12px">Klasifikasi ini evaluasi perjalanan, bukan akhir cerita yang wajib.</div></div>
  ${preview ? `<button class="btn block" data-act="close-preview">${ic('ic_back', 's')} Kembali bermain</button>` : `<button class="btn block" data-act="newgame">${ic('ic_arrow', 's')} Mulai pemerintahan baru</button><button class="btn navy block" data-act="totitle">Menu utama</button>`}</div>`;
}

// ---------- RINGKASAN HARI ----------
export function summary(S, sm) {
  const f = (r) => (r.money ? rpShort(r.to) : Math.round(r.to));
  const dlt = (r) => { const v = r.money ? r.d : Math.round(r.d * 10) / 10; if (!v) return '<span class="muted">—</span>'; return `<b class="${v > 0 ? 'pos' : 'neg'}">${v > 0 ? '▲' : '▼'} ${r.money ? rpShort(Math.abs(v)) : Math.abs(v)}</b>`; };
  return page('Evaluasi harian', dateLabel(sm.day), `<div class="card"><h2>${ic('ic_check', 's')} Perubahan hari ini</h2>${sm.rows.map((r) => `<div class="row"><div class="grow">${r.label}</div><span>${f(r)}</span>${dlt(r)}</div>`).join('')}<div class="hint" style="margin-top:8px">${sm.keputusan} keputusan dibuat hari ini.</div></div>
  <div class="card"><h2>${ic('ic_mail', 's')} Kabar & tindak lanjut</h2>${sm.berita.length ? sm.berita.map((t) => `<div class="row"><div class="grow">${esc(t)}</div></div>`).join('') : '<div class="hint">Tidak ada kabar penting hari ini.</div>'}</div>
  <button class="btn block" data-act="nextday">${ic('ic_sun', 's')} Hari berikutnya</button>`);
}
