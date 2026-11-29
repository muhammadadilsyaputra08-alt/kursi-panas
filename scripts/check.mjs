// Quality gate: sintaks, integritas asset, dan simulasi headless engine (tanpa DOM).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../www/js/engine.js';
import { CASES, NPC, PROGRAMS, PHASES } from '../www/js/data.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const www = path.join(root, 'www');
let fail = 0;
const bad = (m) => { console.error('GAGAL:', m); fail++; };

// 1) integritas asset
const exprs = ['netral', 'senang', 'sedih', 'marah', 'khawatir', 'bingung', 'curiga', 'terkejut'];
const locs = ['kantor', 'rapat', 'rumah', 'desa', 'tani', 'kecamatan', 'posyandu', 'balai'];
for (const [k, n] of Object.entries(NPC)) for (const e of exprs) if (!fs.existsSync(path.join(www, `assets/characters/${n.sprite}/${n.sprite}_${e}.png`))) bad(`sprite ${n.sprite}_${e}`);
for (const l of locs) for (const t of ['', 'pagi', 'sore', 'malam']) {
  const f = t ? `assets/backgrounds/tod/bg_${l}_${t}.png` : `assets/backgrounds/bg_${l}.png`;
  if (!fs.existsSync(path.join(www, f))) bad('background ' + f);
}
for (const f of fs.readdirSync(path.join(www, 'js')).filter((x) => x.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(www, 'js', f), 'utf8');
  for (const m of src.matchAll(/\bic_[a-z_]+/g)) {
    if (!fs.existsSync(path.join(www, `assets/icons/navy/${m[0]}.png`))) bad(`ikon ${m[0]} di ${f}`);
  }
}
for (const c of Object.values(CASES)) {
  if (!locs.includes(c.loc) && !c.dynamic) bad(`lokasi ${c.id}`);
  if (!NPC[c.npc]) bad(`npc ${c.id}`);
  for (const ch of c.choices || []) {
    if (!ch.res) bad(`res ${c.id}`);
    if (ch.ic && !fs.existsSync(path.join(www, `assets/icons/navy/${ch.ic}.png`))) bad(`ikon ${c.id}:${ch.ic}`);
    if (ch.fx?.proposal && !PROGRAMS[ch.fx.proposal]) bad(`program ${c.id}`);
    for (const l of ch.fx?.later || []) if (!CASES[l.id]) bad(`later ${c.id}->${l.id}`);
  }
  for (const t of Object.keys(PROGRAMS)) if (!E.PJ[t] || !NPC[E.PJ[t].k]) bad('PJ program ' + t);
  for (const l of c.lines || []) if (!NPC[l[0]] && l[0] !== 'narasi') bad(`speaker ${c.id}:${l[0]}`);
}

// 2) simulasi headless dengan kebijakan acak, beberapa seed
const sim = (seed, policy, days) => {
  const S = E.newGame({ nama: 'Budi Santoso', panggilan: 'Budi' }, seed);
  let n = 0; const seen = new Set();
  let guard = 0;
  while (S.day < days && !S.over && guard++ < 50000) {
    let enc;
    while ((enc = E.nextEncounter(S))) {
      seen.add(S.cur.id);
      const opts = enc.choices.map((c, i) => [c, i]).filter(([c]) => E.choiceOk(S, c));
      if (!opts.length) { bad(`tak ada pilihan aktif: ${S.cur.id}`); S.cur = null; break; }
      let pick;
      if (policy === 'bersih') pick = opts.find(([c]) => c.style === 'good') || opts[0];
      else if (policy === 'korup') pick = opts.find(([c]) => c.style === 'danger') || opts[opts.length - 1];
      else pick = opts[Math.floor(((S.seed >>> 0) + n * 7919) % opts.length)];
      E.choose(S, pick[1]); n++;
      // simulasi aksi UI: ajukan proposal/mulai program secara otomatis
      for (const p of S.proposals) { if (p.status === 'Draft' && policy !== 'korup') { E.askPJ(S, p.id, 'harga'); if (!p.survei.length && !S.staff.nisa.tugas) E.assignKroscek(S, 'harga', p.id, 'hendra', true); E.koreksiHarga(S, p.id, 'tanya'); }
        if (p.run && S.ap > 0 && n % 5 === 0) E.sidak(S, p.id);
        if (p.status === 'Draft') E.submitProposal(S, p.id); if (p.status === 'Revision') E.reviseProposal(S, p.id); if (p.status === 'Funded' && !p.run) E.startProgram(S, p.id); if (p.run && !p.laporan.length && !S.staff.nisa.tugas) E.assignTask(S, 'nisa', 'laporan', { propId: p.id });
        if (p.status === 'Completed') { E.makeLPJ(S, p.id); E.laporKec(S, p.id); } }
      if (S.over) break;
    }
    if (S.over) break;
    for (const cm of S.cmp) if (!cm.resolved) E.pertanyakan(S, cm.id, cm.a.who);
    if (S.day % 6 === 0) E.kunjungan(S, ['sawah', 'posyandu', 'jalan'][S.day % 3]);
    E.rapat(S, 'perangkat'); for (const k of ['umkm', 'bangunan']) if (policy === 'bersih') { E.rapat(S, 'musyawarah', k); if (S.pad[k].sah) E.padSet(S, k, 2); }
    E.endDay(S);
    // invarian
    const nums = [S.desa.kas, S.pribadi.uang, S.desa.kewajiban, ...Object.values(S.ind), S.keluarga, S.hid.risk, S.hid.susp];
    if (nums.some((x) => !Number.isFinite(x))) { bad(`NaN/Infinity hari ${S.day}`); break; }
    if (S.desa.kas < 0 || S.pribadi.uang < 0) { bad(`saldo negatif hari ${S.day}`); break; }
    if (Object.values(S.ind).some((x) => x < 0 || x > 100)) { bad('indikator di luar 0..100'); break; }
  }
  return { S, n, seen };
};
const summary = [];
for (const policy of ['acak', 'bersih', 'korup']) for (const seed of [1, 2, 3]) {
  const { S, n, seen } = sim(seed * 977, policy, 400);
  const ev = E.evaluate(S);
  summary.push(`${policy.padEnd(6)} seed=${seed} hari=${S.day} kep=${n} kas=${Math.round(S.desa.kas / 1e5) / 10}jt kelas=${ev.kelas}${S.over ? ' (over:' + S.over.reason + ')' : ''} kasus=${seen.size} insentif=${Math.round(S.proposals.reduce((a, p) => a + (p.insentif || 0), 0) / 1000)}rb`);
}
console.log(summary.join('\n'));
if (fail) { console.error(`\n${fail} masalah ditemukan.`); process.exit(1); }
console.log('\nSemua pemeriksaan lulus.');
