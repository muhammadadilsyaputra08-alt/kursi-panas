// Utilitas umum: format, RNG deterministik, templat dialog, tanggal.
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const jt = (n) => Math.round(n * 1_000_000);

export function rp(n) {
  const neg = n < 0;
  const s = Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (neg ? '-' : '') + 'Rp ' + s;
}
export function rpShort(n) {
  const a = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (a >= 1_000_000) return `${sign}Rp ${(a / 1_000_000).toFixed(a % 1_000_000 ? 1 : 0).replace('.', ',')} jt`;
  if (a >= 1000) return `${sign}Rp ${Math.round(a / 1000)} rb`;
  return `${sign}Rp ${a}`;
}

// mulberry32: RNG deterministik yang state-nya disimpan di save.
export function rnd(S) {
  let t = (S.seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const chance = (S, p) => rnd(S) < p;
export const randInt = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
export function pickWeighted(S, items, wf) {
  const ws = items.map(wf);
  const total = ws.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let r = rnd(S) * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const START = Date.UTC(2025, 6, 14); // Senin, 14 Juli 2025
export const dateOfDay = (day) => new Date(START + day * 86400000);
export function dateLabel(day) {
  const d = dateOfDay(day);
  return `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BULAN[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
}
export const monthLabel = (day) => { const d = dateOfDay(day); return `${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const dayOfMonth = (day) => dateOfDay(day).getUTCDate();
export const isMonday = (day) => dateOfDay(day).getUTCDay() === 1;
export function tahunKe(day) { return Math.floor(day / 365) + 1; }

// Templat dialog: {nama} {p} {sapa} {kades} {pasangan} {anak} {desa}
export function tpl(S, text) {
  if (!text) return '';
  const P = S.player;
  const hon = P.gelar?.trim() || (P.gender === 'P' ? 'Bu' : 'Pak');
  const map = {
    nama: P.nama,
    p: P.panggilan || P.nama.split(' ')[0],
    sapa: `${hon} ${P.panggilan || P.nama.split(' ')[0]}`,
    hon,
    kades: P.gender === 'P' ? 'Bu Kades' : 'Pak Kades',
    pasangan: P.pasangan,
    anak: P.anak,
    ortu: P.gender === 'P' ? 'Ibu' : 'Ayah',
    desa: S.desa.nama,
  };
  return text.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? `{${k}}`);
}
