// Data konten: NPC, lokasi, program, kasus & peristiwa. Semua dialog memakai variabel {sapa}, {p}, {pasangan}, {anak}.
import { jt } from './util.js';

export const NPC = {
  budi: { nama: 'Budi Santoso', sprite: 'budi' },
  hendra: { nama: 'Pak Hendra', peran: 'Sekretaris Desa', sprite: 'hendra' },
  ratna: { nama: 'Bu Ratna', peran: 'Bendahara Desa', sprite: 'ratna' },
  darma: { nama: 'Pak Darma', peran: 'Mantan Kepala Desa', sprite: 'darma' },
  surya: { nama: 'Pak Surya', peran: 'Camat', sprite: 'surya' },
  nisa: { nama: 'Nisa', peran: 'Staf Administrasi', sprite: 'nisa' },
  rahman: { nama: 'Pak Rahman', peran: 'Petani', sprite: 'rahman' },
  sari: { nama: 'Sari', peran: 'Pasangan', sprite: 'sari' },
  dika: { nama: 'Dika', peran: 'Anak', sprite: 'dika' },
  // warga tanpa sprite khusus: ditampilkan sebagai siluet
  rt: { nama: 'Pak RT Sugeng', peran: 'Ketua RT', sprite: 'rahman', sil: true },
  wati: { nama: 'Bu Wati', peran: 'Warga', sprite: 'nisa', sil: true },
  joko: { nama: 'Pak Joko', peran: 'Warga', sprite: 'rahman', sil: true },
  kader: { nama: 'Bu Lilis', peran: 'Kader Posyandu', sprite: 'nisa', sil: true },
  dani: { nama: 'Dani', peran: 'Pemuda Desa', sprite: 'rahman', sil: true },
  sri: { nama: 'Bu Sri', peran: 'Pedagang', sprite: 'nisa', sil: true },
  anto: { nama: 'Pak Anto', peran: 'Kontraktor', sprite: 'rahman', sil: true },
  joni: { nama: 'Pak Joni', peran: 'Staf Kecamatan', sprite: 'rahman', sil: true },
  wirya: { nama: 'Pak Wirya', peran: 'Dana Cepat Nusantara', sprite: 'rahman', sil: true },
  ustadz: { nama: 'Ustadz Hasan', peran: 'Tokoh Agama', sprite: 'rahman', sil: true },
  takmir: { nama: 'Pak Haji Ridwan', peran: 'Ketua Takmir', sprite: 'rahman', sil: true },
  auditor: { nama: 'Bu Maya', peran: 'Pemeriksa Inspektorat', sprite: 'nisa', sil: true },
};

export const PHASES = [
  { key: 'start', nama: 'Memulai hari', ic: 'ic_calendar', tod: 'pagi', jam: '08:00', tab: 'beranda' },
  { key: 'warga', nama: 'Menerima masyarakat', ic: 'ic_people', tod: 'pagi', jam: '10:00', tab: 'warga' },
  { key: 'admin', nama: 'Mengurus administrasi', ic: 'ic_doc', tod: 'siang', jam: '13:00', tab: 'desa' },
  { key: 'pemerintahan', nama: 'Mengelola pemerintahan', ic: 'ic_building', tod: 'sore', jam: '16:00', tab: 'desa' },
  { key: 'pribadi', nama: 'Kehidupan pribadi', ic: 'ic_house_fam', tod: 'malam', jam: '19:30', tab: 'profil' },
];

export const KATEGORI = {
  infra: 'Infrastruktur',
  bantuan: 'Bantuan masyarakat',
  operasional: 'Operasional pemerintahan',
  sosial: 'Kegiatan sosial',
  pemeliharaan: 'Pemeliharaan fasilitas',
  pemberdayaan: 'Program pemberdayaan',
  admin: 'Kegiatan administrasi',
};
export const PAGU_AWAL = { infra: jt(12), bantuan: jt(5.5), operasional: jt(6), sosial: jt(3), pemeliharaan: jt(2.5), pemberdayaan: jt(3), admin: jt(2) };

// Template program/proposal. rab: [uraian, volume, satuan, harga satuan]. flaw = pos tidak terperinci (memicu revisi).
export const PROGRAMS = {
  irigasi: { nama: 'Perbaikan Saluran Irigasi Dusun Selatan', kat: 'infra', pengusul: 'Pak Rahman (Kelompok Tani)', penerima: '34 KK petani', hari: 7, loc: 'tani',
    rab: [['Pasangan batu kali', 40, 'm²', 300000], ['Pintu air besi', 2, 'unit', 1500000], ['Upah tukang', 20, 'HOK', 100000]], flaw: ['Lain-lain', 1, 'ls', 1000000], dampak: { trust: 6, layanan: 7 } },
  jalan: { nama: 'Pengerasan Jalan Dusun Utara', kat: 'infra', pengusul: 'RT 03 / Dusun Utara', penerima: '120 KK', hari: 10, loc: 'desa',
    rab: [['Batu & pasir', 30, 'm³', 350000], ['Semen', 120, 'sak', 70000], ['Upah tukang', 40, 'HOK', 100000], ['Sewa alat', 3, 'hari', 600000]], flaw: ['Biaya tak terduga', 1, 'ls', 1500000], dampak: { trust: 7, layanan: 8 } },
  posyandu: { nama: 'Rehabilitasi Posyandu Melati', kat: 'pemeliharaan', pengusul: 'Kader Posyandu', penerima: '60 balita', hari: 6, loc: 'posyandu',
    rab: [['Cat & plafon', 1, 'paket', 4500000], ['Meja & kursi', 6, 'set', 450000], ['Upah tukang', 15, 'HOK', 100000]], flaw: ['Lain-lain', 1, 'ls', 800000], dampak: { trust: 5, layanan: 9 } },
  lampu: { nama: 'Penerangan Jalan Desa', kat: 'pemberdayaan', pengusul: 'Karang Taruna', penerima: 'Seluruh dusun', hari: 5, loc: 'desa',
    rab: [['Lampu LED jalan', 12, 'unit', 450000], ['Tiang & instalasi', 12, 'titik', 150000], ['Upah pasang', 8, 'HOK', 100000]], flaw: ['Lain-lain', 1, 'ls', 700000], dampak: { trust: 4, layanan: 5, politik: 2 } },
  balai: { nama: 'Rehabilitasi Balai Desa', kat: 'pemeliharaan', pengusul: 'Pemerintah Desa', penerima: 'Seluruh warga', hari: 12, loc: 'balai',
    rab: [['Atap & rangka', 1, 'paket', 9000000], ['Cat & lantai', 1, 'paket', 6000000], ['Upah tukang', 40, 'HOK', 100000]], flaw: ['Biaya tak terduga', 1, 'ls', 1500000], dampak: { trust: 3, layanan: 6, politik: 3 } },
};

Object.assign(PROGRAMS, {
  surau: { nama: 'Renovasi Surau Al-Hidayah', kat: 'pemeliharaan', pengusul: 'Pengurus Surau (Ustadz Hasan)', penerima: '80 KK jamaah', hari: 8, loc: 'desa',
    rab: [['Atap & plafon', 1, 'paket', 5500000], ['Keramik lantai', 40, 'm²', 120000], ['Tempat wudhu', 1, 'paket', 3000000], ['Upah tukang', 18, 'HOK', 100000]], flaw: ['Lain-lain', 1, 'ls', 900000], dampak: { trust: 5, layanan: 4, politik: 2 } },
  masjid: { nama: 'Pagar & Tempat Wudhu Masjid Jami', kat: 'pemeliharaan', pengusul: 'Takmir Masjid (Pak Haji Ridwan)', penerima: '200 KK jamaah', hari: 10, loc: 'desa',
    rab: [['Pagar besi', 60, 'm', 250000], ['Tempat wudhu', 1, 'paket', 6500000], ['Cat & paving', 1, 'paket', 4500000], ['Upah tukang', 25, 'HOK', 100000]], flaw: ['Biaya tak terduga', 1, 'ls', 1300000], dampak: { trust: 5, layanan: 5, politik: 3 } },
  tpq: { nama: 'Rehabilitasi TPQ / Madrasah Diniyah', kat: 'pemberdayaan', pengusul: 'Pengurus TPQ (Ustadz Hasan)', penerima: '70 santri', hari: 7, loc: 'desa',
    rab: [['Papan tulis & rak', 1, 'paket', 2500000], ['Meja belajar', 20, 'unit', 250000], ['Cat & atap', 1, 'paket', 4000000]], flaw: ['Lain-lain', 1, 'ls', 700000], dampak: { trust: 4, layanan: 6 } },
  pasar: { nama: 'Rehabilitasi Los Pasar Desa', kat: 'pemberdayaan', pengusul: 'Paguyuban Pedagang (Bu Sri)', penerima: '35 pedagang UMKM', hari: 9, loc: 'balai',
    rab: [['Atap seng', 1, 'paket', 6000000], ['Lantai semen', 50, 'm²', 90000], ['Lapak kayu', 15, 'unit', 300000], ['Upah tukang', 20, 'HOK', 100000]], flaw: ['Lain-lain', 1, 'ls', 1000000], dampak: { trust: 4, layanan: 5, politik: 2 } },
  air: { nama: 'Sumur Bor & Air Bersih Dusun Timur', kat: 'infra', pengusul: 'RT 05 / Dusun Timur', penerima: '90 KK', hari: 8, loc: 'desa',
    rab: [['Pengeboran sumur', 1, 'paket', 9000000], ['Pompa & tandon', 1, 'paket', 5500000], ['Pipa distribusi', 200, 'm', 35000], ['Upah tukang', 15, 'HOK', 100000]], flaw: ['Biaya tak terduga', 1, 'ls', 1200000], dampak: { trust: 7, layanan: 9 } },
  lapangan: { nama: 'Lapangan Olahraga & Pos Karang Taruna', kat: 'sosial', pengusul: 'Karang Taruna', penerima: 'Pemuda & warga', hari: 8, loc: 'desa',
    rab: [['Pengurukan & perataan', 1, 'paket', 5000000], ['Gawang & net', 1, 'set', 2500000], ['Pagar jaring', 40, 'm', 120000]], flaw: ['Lain-lain', 1, 'ls', 800000], dampak: { trust: 4, layanan: 3, politik: 2 } },
  jembatan: { nama: 'Jembatan Beton Kecil Dusun Selatan', kat: 'infra', pengusul: 'Kelompok Tani', penerima: '60 KK petani', hari: 11, loc: 'tani',
    rab: [['Beton & besi', 1, 'paket', 12000000], ['Pondasi batu', 18, 'm³', 350000], ['Upah tukang', 30, 'HOK', 100000]], flaw: ['Biaya tak terduga', 1, 'ls', 1500000], dampak: { trust: 6, layanan: 8 } },
});

export const GADAI_AWAL = [
  { id: 'cincin', nama: 'Cincin emas', ic: 'ic_ring', nilai: jt(3.5) },
  { id: 'motor', nama: 'Motor Beat', ic: 'ic_scooter', nilai: jt(9) },
  { id: 'hp', nama: 'Laptop & HP', ic: 'ic_phone', nilai: jt(2.5) },
  { id: 'jam', nama: 'Jam & barang berharga', ic: 'ic_gem', nilai: jt(1.8) },
];

export const BANK = [
  { id: 'bpr', nama: 'BPR Maju Tani', bunga: 1.1, admin: 0.01, ket: 'Bunga ringan, syarat ketat' },
  { id: 'kop', nama: 'Koperasi Simpan Pinjam', bunga: 1.8, admin: 0.02, ket: 'Menengah, cepat cair' },
  { id: 'fin', nama: 'Lembaga Pembiayaan Cepat', bunga: 3.5, admin: 0.04, ket: 'Mudah disetujui, bunga mahal' },
];

// ---------- helper pembuat kasus ----------
const ch = (t, ic, fx, res, o = {}) => ({ t, ic, fx: fx || {}, res, ...o });
const L = (spk, expr, text) => [spk, expr, text];

export const CASES = {};
const add = (o) => { CASES[o.id] = o; return o; };

// ================= FASE 0: MEMULAI HARI =================
add({ id: 'prolog_pelantikan', phase: 0, loc: 'kantor', npc: 'hendra', once: true, tab: 'beranda',
  lines: [
    L('narasi', 'netral', 'Hari pertama. Kursi kepala desa ternyata lebih keras daripada kelihatannya.'),
    L('hendra', 'netral', 'Selamat pagi, {sapa}. Selamat atas pelantikannya. Ini agenda hari ini, dan ini tumpukan berkas dari pemerintahan sebelumnya.'),
    L('budi', 'bingung', 'Tumpukan ini... memang selalu setinggi ini?'),
    L('hendra', 'senang', 'Itu baru separuhnya, {sapa}.'),
  ],
  choices: [
    ch('Terima kasih, Pak Hendra. Kita mulai pelan-pelan.', 'ic_check', { rel: { hendra: 4 } }, ['hendra', 'senang', 'Siap, {sapa}. Kami bantu semampu kami.']),
    ch('Saya mau baca semuanya sendiri.', 'ic_search', { rel: { hendra: -2 }, risk: -2 }, ['hendra', 'curiga', 'Baik... semoga cukup waktunya, {sapa}.']),
    ch('Pilihkan mana yang paling penting.', 'ic_hand', { rel: { hendra: 5 }, darma: 3 }, ['hendra', 'senang', 'Tentu. Yang lain biar saya yang urus, {sapa}.']),
  ] });

add({ id: 'surat_lpj', phase: 0, loc: 'kantor', npc: 'surya', once: true, minDay: 4, tab: 'beranda',
  lines: [
    L('narasi', 'netral', 'Surat dari kecamatan tiba pagi ini, berstempel basah.'),
    L('surya', 'netral', 'Kepada {sapa}: laporan pertanggungjawaban semester agar disampaikan paling lambat 14 hari. Tertib administrasi adalah tanggung jawab bersama.'),
  ],
  choices: [
    ch('Perintahkan Bu Ratna menyusun LPJ.', 'ic_note', { flag: { lpj_jalan: 1 }, rel: { ratna: -2 }, load: { ratna: 15 }, risk: -4, later: [{ d: 12, id: 'lpj_cek' }] }, ['ratna', 'netral', 'Baik, {sapa}. Tapi catatan bulan lalu belum rapi sepenuhnya.']),
    ch('Delegasikan ke Pak Hendra.', 'ic_people', { flag: { lpj_jalan: 1 }, rel: { hendra: 2 }, load: { hendra: 12 }, risk: -2, later: [{ d: 12, id: 'lpj_cek' }] }, ['hendra', 'netral', 'Siap. Nanti saya laporkan hasilnya.']),
    ch('Abaikan dulu, ada yang lebih mendesak.', 'ic_close', { risk: 7, flag: { lpj_telat: 1 } }, ['budi', 'khawatir', 'Semoga kecamatan tidak menagih cepat-cepat.']),
  ] });

add({ id: 'lpj_cek', phase: 0, loc: 'kantor', npc: 'nisa', once: true, tab: 'beranda',
  lines: [L('nisa', 'khawatir', 'Maaf, {sapa}. Draf LPJ sudah jadi, tapi ada dua bukti transaksi yang tidak ketemu. Tenggat tinggal sebentar.')],
  choices: [
    ch('Cari sampai ketemu, minta bantuan Bu Ratna.', 'ic_search', { risk: -6, load: { nisa: 10 }, flag: { lpj_ok: 1 } }, ['nisa', 'netral', 'Baik, {sapa}. Saya usahakan malam ini.']),
    ch('Tulis catatan apa adanya di LPJ.', 'ic_note', { risk: -2, flag: { lpj_ok: 1 }, politik: -1 }, ['nisa', 'netral', 'Jujur memang paling aman di atas kertas, {sapa}.']),
    ch('Buatkan bukti pengganti saja.', 'ic_warn', { risk: 12, korup: 1, flag: { lpj_ok: 1 }, rel: { nisa: -4 } }, ['nisa', 'sedih', '...Baik, {sapa}. Tapi saya tidak nyaman soal ini.']),
  ] });

add({ id: 'briefing_hendra', phase: 0, loc: 'kantor', npc: 'hendra', once: true, minDay: 1, tab: 'beranda',
  lines: [
    L('hendra', 'senang', 'Pak Darma titip salam, {sapa}. Beliau ingin berkunjung. Katanya hanya silaturahmi.'),
    L('budi', 'curiga', 'Silaturahmi... atau survei kondisi kursi?'),
  ],
  choices: [
    ch('Silakan, atur jadwalnya.', 'ic_check', { later: [{ d: 2, id: 'darma_visit' }], rel: { hendra: 2 } }, ['hendra', 'senang', 'Baik. Beliau pasti senang.']),
    ch('Tolak halus, saya sedang padat.', 'ic_close', { darma: -3, politik: -2, rel: { hendra: -2 } }, ['hendra', 'bingung', 'Baik, nanti saya sampaikan dengan sopan.']),
    ch('Minta agenda tertulis dulu.', 'ic_note', { later: [{ d: 4, id: 'darma_visit' }], risk: -1 }, ['hendra', 'curiga', 'Tertulis? ...Baik, {sapa}.']),
  ] });

add({ id: 'cek_kas_ratna', phase: 0, loc: 'kantor', npc: 'ratna', once: true, minDay: 2, tab: 'beranda',
  lines: [
    L('ratna', 'netral', 'Kas desa masih seperti kemarin, {sapa}. Hanya... ada selisih Rp 1,2 juta di buku kas lama yang belum bisa saya jelaskan.'),
    L('budi', 'bingung', 'Belum bisa... atau belum mau?'),
  ],
  choices: [
    ch('Minta rincian semua transaksi lama.', 'ic_magnify_doc', { rel: { ratna: -4 }, flag: { selisih_tahu: 1 }, konflik: 1, later: [{ d: 6, id: 'ratna_selisih' }] }, ['ratna', 'khawatir', 'Baik. Butuh waktu beberapa hari, {sapa}.']),
    ch('Percaya saja pada Bu Ratna.', 'ic_hand', { rel: { ratna: 5 }, risk: 5, flag: { selisih_diamkan: 1 } }, ['ratna', 'senang', 'Terima kasih atas kepercayaannya, {sapa}.']),
    ch('Periksa sendiri bukti kasnya.', 'ic_search', { flag: { selisih_tahu: 1 }, risk: 3, rel: { ratna: -2 }, susp: 2, notif: 'Ditemukan pengeluaran tanpa bukti di buku kas lama.' }, ['budi', 'curiga', 'Ada kegiatan "HUT desa" Rp 1,2 juta... tanpa satu pun kuitansi.']),
  ] });

add({ id: 'ratna_selisih', phase: 3, loc: 'kantor', npc: 'ratna', once: true, tab: 'desa', cond: (S) => S.flags.selisih_tahu,
  lines: [L('ratna', 'khawatir', 'Selisih itu... sebagian dipakai untuk menjamu tamu kecamatan di masa Pak Darma. Tidak ada buktinya, {sapa}.')],
  choices: [
    ch('Catat sebagai temuan dan perbaiki prosedur.', 'ic_note', { risk: 3, bersih: 1, rel: { ratna: 3 }, trust: 1 }, ['ratna', 'netral', 'Baik. Saya buatkan berita acara.']),
    ch('Tutup buku, anggap selesai.', 'ic_close', { risk: 8, rel: { ratna: 6 }, darma: 3 }, ['ratna', 'senang', 'Terima kasih, {sapa}. Saya tidak akan lupa.']),
    ch('Laporkan ke Inspektorat.', 'ic_shield', { lapor: 1, susp: 8, risk: -3, politik: -4, darma: -4, rel: { ratna: -8, surya: 3 }, trust: 3 }, ['ratna', 'terkejut', 'Anda yakin? Itu akan jadi besar...']),
  ] });

add({ id: 'undangan_kec', phase: 0, loc: 'kantor', npc: 'nisa', minDay: 3, w: 0.8, tab: 'beranda',
  lines: [L('nisa', 'netral', 'Ada undangan rapat koordinasi di kecamatan, {sapa}. Ongkos dan konsumsi tidak ditanggung.')],
  choices: [
    ch('Saya hadir sendiri.', 'ic_building', { pri: -150000, politik: 3, rel: { surya: 2 } }, ['nisa', 'senang', 'Baik, saya siapkan bahan paparan.']),
    ch('Utus Pak Hendra.', 'ic_people', { rel: { hendra: 1, surya: -1 }, politik: -1 }, ['nisa', 'netral', 'Baik, saya sampaikan.']),
    ch('Pakai kas operasional untuk transport.', 'ic_coins', { kas: -150000, txn: { kat: 'operasional', tujuan: 'Transport rapat kecamatan', bukti: true } }, ['nisa', 'netral', 'Baik, saya catat dengan kuitansi.']),
  ] });

add({ id: 'pagi_tenang', phase: 0, loc: 'kantor', npc: 'budi', w: 0.6, tab: 'beranda',
  lines: [L('narasi', 'netral', 'Pagi yang relatif tenang. Kopi di meja masih hangat, dan tidak ada satu pun surat bertanda "SEGERA".'), L('budi', 'senang', 'Hari seperti ini biasanya cuma jeda sebelum badai.')],
  choices: [
    ch('Manfaatkan untuk membaca laporan lama.', 'ic_doc', { risk: -2, perangkat: 1 }, ['budi', 'netral', 'Banyak catatan menarik di sini...']),
    ch('Keliling kantor menyapa perangkat.', 'ic_people', { rel: { hendra: 1, nisa: 2, ratna: 1 }, perangkat: 2 }, ['budi', 'senang', 'Suasana kantor jadi lebih cair.']),
  ] });

// ================= FASE 1: MENERIMA MASYARAKAT =================
add({ id: 'irigasi', phase: 1, loc: 'tani', npc: 'rahman', once: true, tab: 'warga', first: true,
  lines: [
    L('rahman', 'khawatir', 'Saluran irigasi rusak, {sapa}. Tiga puluh empat keluarga petani terancam gagal tanam.'),
    L('rahman', 'netral', 'Perbaikannya sekitar Rp18 juta. Saya tahu kas desa tidak banyak, tapi sawah tidak bisa menunggu.'),
  ],
  doc: { title: 'Pengaduan Irigasi Dusun Selatan', rows: [['Pelapor', 'Pak Rahman'], ['Terdampak', '34 KK petani'], ['Estimasi', 'Rp 18.000.000']] },
  choices: [
    ch('Perbaiki segera (Rp18 jt).', 'ic_check', { kas: -jt(18), txn: { kat: 'infra', tujuan: 'Perbaikan saluran irigasi', bukti: true }, trust: 8, layanan: 6, rel: { rahman: 10 }, flag: { irigasi_beres: 1 } }, ['rahman', 'senang', 'Terima kasih, {sapa}! Petani tidak akan lupa.'], { style: 'good', cond: (S) => S.desa.kas >= jt(18), hint: 'Kas tidak cukup' }),
    ch('Masukkan ke proposal berikutnya.', 'ic_note', { proposal: 'irigasi', trust: 2, rel: { rahman: 3 }, flag: { irigasi_prop: 1 } }, ['rahman', 'netral', 'Baik, asal benar-benar diajukan ya, {sapa}.']),
    ch('Periksa lapangan dulu.', 'ic_search', { later: [{ d: 3, id: 'irigasi_laporan' }], load: { hendra: 8 } }, ['rahman', 'netral', 'Silakan. Kami tunggu di sawah.']),
    ch('Tunda dan beri penjelasan ke warga.', 'ic_clock', { trust: -2, rel: { rahman: -3 }, later: [{ d: 10, id: 'irigasi_protes' }] }, ['rahman', 'sedih', 'Saya paham... tapi air tidak mau menunggu, {sapa}.']),
    ch('Tolak dengan alasan tertulis.', 'ic_close', { trust: -6, rel: { rahman: -9 }, darma: 4, politik: -2 }, ['rahman', 'marah', 'Alasan tertulis tidak bisa dipakai menyiram sawah!'], { style: 'danger' }),
  ] });

add({ id: 'irigasi_laporan', phase: 2, loc: 'kantor', npc: 'hendra', once: true, tab: 'desa',
  lines: [L('hendra', 'netral', 'Hasil pemeriksaan lapangan irigasi, {sapa}: kerusakan parah, perlu beton penuh. Estimasi kami Rp 24 juta.'), L('budi', 'curiga', 'Naik Rp6 juta dari laporan Pak Rahman... menarik.')],
  choices: [
    ch('Cek langsung ke Pak Rahman.', 'ic_search', { rel: { hendra: -3, rahman: 3 }, proposal: 'irigasi', trust: 1, flag: { hendra_kelebihan: 1 }, notif: 'Ternyata hanya pintu air dan 40 m saluran yang rusak.' }, ['budi', 'curiga', 'Rahman benar: cuma pintu air dan 40 meter saluran. Angka Hendra digelembungkan.']),
    ch('Setujui Rp24 juta, masukkan proposal.', 'ic_check', { proposal: 'irigasi', risk: 6, rel: { hendra: 4 }, flag: { markup_irigasi: 1 } }, ['hendra', 'senang', 'Bijaksana, {sapa}.']),
    ch('Minta laporan ulang yang rinci.', 'ic_note', { rel: { hendra: -1 }, proposal: 'irigasi', load: { hendra: 6 } }, ['hendra', 'khawatir', 'Baik, kami perbaiki.']),
  ] });

add({ id: 'irigasi_protes', phase: 1, loc: 'tani', npc: 'rahman', once: true, tab: 'warga', cond: (S) => !S.flags.irigasi_beres && !S.flags.irigasi_prop,
  lines: [L('rahman', 'marah', 'Sudah dua minggu, {sapa}. Tanaman mulai layu, dan warga mulai bertanya siapa yang sebenarnya mereka pilih.')],
  choices: [
    ch('Ambil dana darurat sebagian (Rp5 jt).', 'ic_coins', { kas: -jt(5), txn: { kat: 'infra', tujuan: 'Perbaikan darurat irigasi', bukti: true }, trust: 3, rel: { rahman: 6 } }, ['rahman', 'netral', 'Setidaknya airnya mengalir lagi.'], { cond: (S) => S.desa.kas >= jt(5), hint: 'Kas tidak cukup' }),
    ch('Janjikan proposal minggu ini.', 'ic_note', { proposal: 'irigasi', trust: -1, rel: { rahman: 1 } }, ['rahman', 'curiga', 'Janji lagi... baik, saya catat tanggalnya.']),
    ch('Tidak ada yang bisa dilakukan sekarang.', 'ic_close', { trust: -7, rel: { rahman: -8 }, darma: 5 }, ['rahman', 'marah', 'Pak Darma dulu setidaknya datang ke sawah!'], { style: 'danger' }),
  ] });

add({ id: 'jalan_rusak', phase: 1, loc: 'desa', npc: 'rt', w: 1, tab: 'warga',
  lines: [L('rt', 'netral', 'Jalan dusun utara berlubang, {sapa}. Kemarin ada yang jatuh dari motor. Perkiraan perbaikan Rp 25 juta.')],
  choices: [
    ch('Masukkan ke proposal pengerasan jalan.', 'ic_note', { proposal: 'jalan', trust: 2 }, ['rt', 'netral', 'Baik. Semoga tidak keburu ada korban lagi.']),
    ch('Tambal swadaya dengan dana kecil (Rp2 jt).', 'ic_coins', { kas: -jt(2), txn: { kat: 'pemeliharaan', tujuan: 'Tambal jalan dusun utara', bukti: true }, trust: 3, layanan: 3 }, ['rt', 'senang', 'Lumayan, setidaknya lubang terbesar tertutup.'], { cond: (S) => S.desa.kas >= jt(2), hint: 'Kas tidak cukup' }),
    ch('Ajak gotong royong warga.', 'ic_people', { trust: 2, layanan: 1, politik: 1 }, ['rt', 'senang', 'Warga siap kalau {sapa} ikut turun.']),
    ch('Tunda dulu.', 'ic_clock', { trust: -3 }, ['rt', 'sedih', 'Baik... kami bilang ke warga.']),
  ] });

add({ id: 'bansos_tidak_masuk', phase: 1, loc: 'balai', npc: 'wati', w: 1, minDay: 5, tab: 'warga',
  lines: [L('wati', 'sedih', 'Saya janda dengan tiga anak, {sapa}. Rumah sudah miring, tapi nama saya tidak ada di daftar bantuan.')],
  choices: [
    ch('Periksa data dan verifikasi lapangan.', 'ic_search', { trust: 3, bersih: 1, load: { nisa: 6 }, data: 6 }, ['wati', 'senang', 'Terima kasih, {sapa}. Silakan datang kapan saja.']),
    ch('Masukkan namanya langsung hari ini.', 'ic_check', { trust: 4, risk: 4, data: -3 }, ['wati', 'senang', 'Alhamdulillah.'], { style: 'good' }),
    ch('Minta RT memverifikasi dulu.', 'ic_people', { trust: 1, data: 3, rel: { hendra: 1 } }, ['wati', 'netral', 'Baik, saya tunggu kabarnya.']),
    ch('Kuota sudah penuh.', 'ic_close', { trust: -4 }, ['wati', 'sedih', 'Begitu ya...'], { style: 'danger' }),
  ] });

add({ id: 'bansos_tidak_layak', phase: 1, loc: 'balai', npc: 'joko', w: 0.9, minDay: 8, tab: 'warga',
  lines: [L('joko', 'curiga', 'Tetangga saya punya mobil, tapi tiap tahun terima bantuan. Itu kerabat Pak Hendra, kabarnya.')],
  choices: [
    ch('Verifikasi lapangan secara diam-diam.', 'ic_search', { data: 8, rel: { hendra: -2 }, trust: 2, flag: { data_dicek: 1 } }, ['budi', 'curiga', 'Benar, rumahnya bagus dan ada mobil. Datanya perlu dikoreksi.']),
    ch('Tegur Pak Hendra soal data.', 'ic_warn', { data: 4, rel: { hendra: -5 }, perangkat: 1 }, ['joko', 'netral', 'Semoga benar-benar ditindaklanjuti.']),
    ch('Abaikan, itu hanya desas-desus.', 'ic_close', { trust: -2, risk: 3 }, ['joko', 'sedih', 'Ya sudah, {sapa}.']),
    ch('Coret dari daftar tanpa dicek.', 'ic_warn', { trust: -1, risk: 5, rel: { hendra: -4 }, konflik: 1 }, ['joko', 'bingung', 'Cepat sekali... semoga tidak salah orang.'], { style: 'danger' }),
  ] });

add({ id: 'sengketa_batas', phase: 1, loc: 'tani', npc: 'rahman', w: 0.7, minDay: 10, tab: 'warga',
  lines: [L('rahman', 'marah', 'Pematang saya digeser tetangga setengah meter, {sapa}! Setengah meter itu satu karung gabah.')],
  choices: [
    ch('Mediasi dengan kedua pihak.', 'ic_hand', { trust: 3, rel: { rahman: 1 }, politik: 1 }, ['rahman', 'netral', 'Baik, asal adil.']),
    ch('Ukur ulang dengan petugas (Rp300 rb).', 'ic_search', { kas: -300000, txn: { kat: 'admin', tujuan: 'Pengukuran batas lahan', bukti: true }, trust: 4, bersih: 1 }, ['rahman', 'senang', 'Ukur saja, saya siap.']),
    ch('Berpihak ke Pak Rahman.', 'ic_check', { rel: { rahman: 6 }, trust: -3, politik: -2 }, ['rahman', 'senang', 'Terima kasih, {sapa}!'], { style: 'danger' }),
    ch('Serahkan ke BPD dan kecamatan.', 'ic_building', { trust: -1, rel: { surya: 1 } }, ['rahman', 'sedih', 'Lama lagi, ya...']),
  ] });

add({ id: 'posyandu_pmt', phase: 1, loc: 'posyandu', npc: 'kader', w: 0.9, minDay: 6, tab: 'warga',
  lines: [L('kader', 'netral', 'Makanan tambahan untuk 60 balita bulan ini belum ada, {sapa}. Kebutuhannya sekitar Rp 3 juta.')],
  choices: [
    ch('Alokasikan penuh Rp3 jt.', 'ic_heart', { kas: -jt(3), txn: { kat: 'sosial', tujuan: 'PMT balita posyandu', bukti: true }, trust: 3, layanan: 6 }, ['kader', 'senang', 'Alhamdulillah, anak-anak sehat lagi.'], { cond: (S) => S.desa.kas >= jt(3), hint: 'Kas tidak cukup' }),
    ch('Berikan separuh (Rp1,5 jt).', 'ic_coins', { kas: -jt(1.5), txn: { kat: 'sosial', tujuan: 'PMT balita (sebagian)', bukti: true }, trust: 1, layanan: 3 }, ['kader', 'netral', 'Kami atur supaya cukup.']),
    ch('Ajak donatur warga.', 'ic_people', { trust: 1, layanan: 2, politik: 1 }, ['kader', 'netral', 'Kami coba galang, {sapa}.']),
    ch('Tidak ada anggaran bulan ini.', 'ic_close', { trust: -3, layanan: -3 }, ['kader', 'sedih', 'Baik, {sapa}.']),
  ] });

add({ id: 'pemuda_lampu', phase: 1, loc: 'balai', npc: 'dani', w: 0.8, minDay: 12, tab: 'warga',
  lines: [L('dani', 'netral', 'Jalan desa gelap kalau malam, {sapa}. Kami dari karang taruna siap bantu pasang kalau ada lampunya.')],
  choices: [
    ch('Ajukan proposal penerangan.', 'ic_note', { proposal: 'lampu', trust: 2, politik: 1 }, ['dani', 'senang', 'Siap, nanti kami bantu susun!']),
    ch('Ajak diskusi di balai desa.', 'ic_people', { trust: 2, politik: 2 }, ['dani', 'senang', 'Kami datang bawa ide!']),
    ch('Belum ada dana, sabar dulu.', 'ic_clock', { trust: -2 }, ['dani', 'sedih', 'Ya sudah, {sapa}...']),
  ] });

add({ id: 'pedagang_retribusi', phase: 1, loc: 'balai', npc: 'sri', w: 0.7, minDay: 15, tab: 'warga',
  lines: [L('sri', 'khawatir', 'Retribusi pasar naik tanpa pemberitahuan, {sapa}. Bahkan ada yang tidak pakai karcis.')],
  choices: [
    ch('Tetapkan tarif resmi dan wajib karcis.', 'ic_note', { trust: 3, bersih: 1, kas: jt(0.4), txn: { kat: 'admin', tujuan: 'Retribusi pasar resmi', bukti: true }, risk: -2 }, ['sri', 'senang', 'Nah, begini lebih jelas.']),
    ch('Turunkan tarif demi pedagang kecil.', 'ic_heart', { trust: 4, politik: 1 }, ['sri', 'senang', 'Terima kasih, {sapa}!']),
    ch('Biarkan, itu urusan petugas.', 'ic_close', { trust: -3, risk: 4, konflik: 1 }, ['sri', 'marah', 'Itu urusan kami juga, {sapa}!'], { style: 'danger' }),
  ] });

add({ id: 'warga_sakit', phase: 1, loc: 'desa', npc: 'wati', w: 0.7, minDay: 9, tab: 'warga',
  lines: [L('wati', 'khawatir', 'Anak tetangga saya masuk rumah sakit, {sapa}. Biaya yang tidak ditanggung sekitar Rp 1,5 juta.')],
  choices: [
    ch('Bantuan darurat dari kas (Rp1,5 jt).', 'ic_medical', { kas: -jt(1.5), txn: { kat: 'bantuan', tujuan: 'Bantuan darurat kesehatan', bukti: true }, trust: 7, layanan: 3 }, ['wati', 'senang', 'Semoga Tuhan membalas, {sapa}.'], { cond: (S) => S.desa.kas >= jt(1.5), hint: 'Kas tidak cukup' }),
    ch('Bantu dari uang pribadi.', 'ic_heart', { pri: -jt(1.5), trust: 8, keluarga: -4 }, ['wati', 'senang', 'Mulia sekali, {sapa}.'], { cond: (S) => S.pribadi.uang >= jt(1.5), hint: 'Uang pribadi kurang' }),
    ch('Arahkan ke jaminan kesehatan dan posyandu.', 'ic_hand', { trust: 1 }, ['wati', 'netral', 'Baik, kami urus ke sana.']),
  ] });

add({ id: 'banjir', phase: 1, loc: 'desa', npc: 'rt', w: 0.55, minDay: 20, tab: 'warga',
  lines: [L('rt', 'terkejut', 'Banjir kecil merendam dua dusun, {sapa}! Beberapa rumah butuh bantuan segera.')],
  choices: [
    ch('Gunakan dana tak terduga (Rp4 jt).', 'ic_coins', { kas: -jt(4), txn: { kat: 'bantuan', tujuan: 'Penanganan banjir', bukti: true }, trust: 6, layanan: 5 }, ['rt', 'senang', 'Cepat sekali, terima kasih!'], { cond: (S) => S.desa.kas >= jt(4), hint: 'Kas tidak cukup' }),
    ch('Minta bantuan kecamatan.', 'ic_phone', { politik: 2, rel: { surya: 2 }, trust: 2, layanan: 1 }, ['rt', 'netral', 'Semoga cepat datang bantuannya.']),
    ch('Kerahkan gotong royong.', 'ic_people', { trust: 3, layanan: 2 }, ['rt', 'senang', 'Warga siap!']),
  ] });

add({ id: 'gagal_panen', phase: 1, loc: 'tani', npc: 'rahman', w: 0.5, minDay: 25, tab: 'warga',
  lines: [L('rahman', 'sedih', 'Harga gabah anjlok, {sapa}. Banyak petani merugi musim ini.')],
  choices: [
    ch('Bantu benih dan pupuk (Rp2 jt).', 'ic_wheat', { kas: -jt(2), txn: { kat: 'pemberdayaan', tujuan: 'Bantuan benih & pupuk', bukti: true }, trust: 5, layanan: 3 }, ['rahman', 'senang', 'Setidaknya ada modal tanam.'], { cond: (S) => S.desa.kas >= jt(2), hint: 'Kas tidak cukup' }),
    ch('Fasilitasi koperasi tani.', 'ic_building', { trust: 3, politik: 1, layanan: 2 }, ['rahman', 'netral', 'Ide bagus kalau bisa jalan.']),
    ch('Itu risiko usaha tani.', 'ic_close', { trust: -5, rel: { rahman: -5 } }, ['rahman', 'marah', 'Risiko kami, tapi pemilih juga kami.'], { style: 'danger' }),
  ] });

add({ id: 'demo_warga', phase: 1, loc: 'balai', npc: 'rahman', w: 0, minDay: 30, tab: 'warga',
  lines: [L('narasi', 'marah', 'Puluhan warga berkumpul di depan balai desa membawa spanduk.'), L('rahman', 'marah', 'Kami mau penjelasan, {sapa}! Kepercayaan itu bukan cek kosong!')],
  choices: [
    ch('Temui langsung dan dengar semuanya.', 'ic_people', { trust: 8, politik: 2 }, ['rahman', 'netral', 'Baik. Kami dengarkan juga.']),
    ch('Undang perwakilan masuk berdialog.', 'ic_hand', { trust: 4 }, ['rahman', 'curiga', 'Semoga bukan formalitas.']),
    ch('Abaikan, nanti juga bubar.', 'ic_close', { trust: -10, politik: -4, darma: 5 }, ['rahman', 'marah', 'Kami tidak akan bubar!'], { style: 'danger' }),
  ] });

// ================= FASE 2: ADMINISTRASI =================
add({ id: 'rab_review', phase: 2, loc: 'kantor', npc: 'nisa', w: 0, tab: 'desa', cond: (S) => S.proposals.some((p) => p.status === 'Draft'),
  dynamic: 'rab_review' });

add({ id: 'sign_kosong', phase: 2, loc: 'kantor', npc: 'hendra', w: 1, minDay: 5, tab: 'desa',
  lines: [L('hendra', 'netral', 'Kurang tanda tangan, {sapa}.'), L('budi', 'bingung', 'Tanda tangan siapa?'), L('hendra', 'senang', 'Nanti kami kabari, {sapa}. Yang penting tanda tangan dulu supaya cepat.')],
  choices: [
    ch('Tanda tangani saja.', 'ic_stamp', { risk: 6, rel: { hendra: 6 }, darma: 2, flag: { tt_kosong: 1 } }, ['hendra', 'senang', 'Terima kasih, {sapa}. Cepat dan efisien.']),
    ch('Baca dulu semua isinya.', 'ic_magnify_doc', { risk: -2, rel: { hendra: -2 }, perangkat: 1, bersih: 1 }, ['hendra', 'khawatir', 'Eh... baik. Ternyata ada beberapa yang kosong.']),
    ch('Tolak, minta berkas dilengkapi.', 'ic_close', { risk: -3, rel: { hendra: -4 }, perangkat: 2, load: { hendra: 6 } }, ['hendra', 'curiga', 'Baik, {sapa}. Nanti saya lengkapi.']),
  ] });

add({ id: 'kontraktor_komisi', phase: 2, loc: 'kantor', npc: 'anto', w: 0.9, minDay: 18, tab: 'desa',
  lines: [L('anto', 'senang', 'Kalau proyek desa dipercayakan ke kami, {sapa}, ada komisi 10 persen. Kita sama-sama untung.'), L('budi', 'curiga', 'Komisi. Kata yang sopan untuk hal yang tidak sopan.')],
  choices: [
    ch('Tolak tegas.', 'ic_close', { bersih: 1, trust: 2, rel: { hendra: -1 } }, ['anto', 'bingung', 'Baik, {sapa}. Mungkin lain kali.'], { style: 'good' }),
    ch('Terima komisi (Rp2,5 jt).', 'ic_coins', { pri: jt(2.5), korup: 1, risk: 14, susp: 6, flag: { anto_deal: 1 }, later: [{ d: 20, id: 'komisi_terbongkar' }] }, ['anto', 'senang', 'Senang bekerja sama, {sapa}.'], { style: 'danger' }),
    ch('Laporkan ke kecamatan.', 'ic_shield', { lapor: 1, politik: -3, susp: 4, trust: 3, rel: { surya: 4 }, darma: -3 }, ['anto', 'terkejut', 'Eh, {sapa}... jangan begitu.']),
    ch('Minta proposal resmi saja.', 'ic_note', { risk: -1, trust: 1 }, ['anto', 'netral', 'Baik, akan kami kirim.']),
  ] });

add({ id: 'komisi_terbongkar', phase: 3, loc: 'kecamatan', npc: 'surya', once: true, tab: 'beranda', cond: (S) => S.flags.anto_deal,
  lines: [L('surya', 'curiga', '{sapa}, ada pengaduan soal kontraktor yang disebut-sebut memberi "ucapan terima kasih" kepada pejabat desa.'), L('surya', 'netral', 'Apa ada yang ingin Anda sampaikan?')],
  choices: [
    ch('Saya mengembalikannya dan menjelaskan.', 'ic_back', { pri: -jt(2.5), risk: -8, susp: -3, trust: -2, politik: -2 }, ['surya', 'netral', 'Baik. Pengembalian akan saya catat.']),
    ch('Itu fitnah.', 'ic_warn', { risk: 10, susp: 14, politik: -4 }, ['surya', 'curiga', 'Kita lihat hasil pemeriksaannya.'], { style: 'danger' }),
    ch('Saya tidak tahu apa-apa.', 'ic_close', { risk: 6, susp: 8 }, ['surya', 'curiga', 'Begitu.']),
  ] });

add({ id: 'laporan_tak_sesuai', phase: 2, loc: 'kantor', npc: 'nisa', w: 0.8, minDay: 25, tab: 'desa', cond: (S) => S.proposals.some((p) => ['Funded', 'Completed'].includes(p.status)),
  lines: [L('nisa', 'khawatir', 'Laporan kegiatan proyek bilang selesai 100 persen, {sapa}. Tapi foto lapangan baru 70 persen.')],
  choices: [
    ch('Turun cek langsung.', 'ic_search', { risk: -3, trust: 2, load: { nisa: 6 }, bersih: 1 }, ['budi', 'netral', 'Benar, masih kurang. Kontraktor diminta menyelesaikan.']),
    ch('Perintahkan revisi laporan.', 'ic_note', { risk: -1, rel: { hendra: -2 } }, ['nisa', 'netral', 'Baik, {sapa}.']),
    ch('Tanda tangani apa adanya.', 'ic_stamp', { risk: 10, korup: 1, flag: { proyek_tak_sesuai: 1 } }, ['nisa', 'sedih', 'Baik... saya hanya mencatat.'], { style: 'danger' }),
  ] });

add({ id: 'nisa_tekanan', phase: 2, loc: 'kantor', npc: 'nisa', w: 0.8, minDay: 12, tab: 'desa', cond: (S) => S.staff.nisa.beban > 60,
  lines: [L('nisa', 'sedih', 'Maaf, {sapa}. Kerjaan menumpuk dan Pak Hendra sering menyuruh hal di luar tugas saya. Saya hampir tidak sanggup.')],
  choices: [
    ch('Kurangi bebanmu, bagi ke yang lain.', 'ic_hand', { load: { nisa: -25, hendra: 8 }, rel: { nisa: 6, hendra: -2 }, perangkat: 2 }, ['nisa', 'senang', 'Terima kasih, {sapa}.']),
    ch('Tambah honor lembur (Rp500 rb).', 'ic_coins', { kas: -500000, txn: { kat: 'operasional', tujuan: 'Honor lembur staf', bukti: true }, load: { nisa: -10 }, rel: { nisa: 4 } }, ['nisa', 'netral', 'Baik, {sapa}.']),
    ch('Itu bagian dari pekerjaan.', 'ic_close', { rel: { nisa: -7 }, perangkat: -3, load: { nisa: 6 } }, ['nisa', 'sedih', 'Baik...'], { style: 'danger' }),
  ] });

add({ id: 'data_ganda', phase: 2, loc: 'kantor', npc: 'hendra', w: 0.7, minDay: 14, tab: 'desa',
  lines: [L('hendra', 'bingung', 'Ada 17 KK yang tercatat ganda di data penduduk, {sapa}. Mungkin salah input.'), L('budi', 'curiga', 'Mungkin.')],
  choices: [
    ch('Tugaskan pendataan ulang lapangan.', 'ic_people', { data: 12, kas: -300000, txn: { kat: 'admin', tujuan: 'Pendataan ulang lapangan', bukti: true }, load: { nisa: 8 } }, ['hendra', 'netral', 'Baik, kami jadwalkan.']),
    ch('Koreksi dari kantor saja.', 'ic_note', { data: 4, risk: 2 }, ['hendra', 'senang', 'Tentu, lebih cepat.']),
    ch('Selidiki kemungkinan manipulasi.', 'ic_search', { data: 8, konflik: 1, rel: { hendra: -4 }, bersih: 1, susp: 2 }, ['hendra', 'terkejut', 'Manipulasi? Tidak mungkin, {sapa}!']),
  ] });

add({ id: 'surat_keterangan', phase: 2, loc: 'kantor', npc: 'nisa', w: 0.6, tab: 'desa',
  lines: [L('nisa', 'netral', 'Ada tujuh permohonan surat keterangan, {sapa}. Satu di antaranya tanpa lampiran lengkap.')],
  choices: [
    ch('Tanda tangani semua yang lengkap.', 'ic_stamp', { layanan: 2, perangkat: 1 }, ['nisa', 'senang', 'Siap, saya pilah.']),
    ch('Tolak yang tidak lengkap, jelaskan ke warga.', 'ic_note', { layanan: 1, risk: -1, trust: 1 }, ['nisa', 'netral', 'Baik, saya hubungi warganya.']),
    ch('Loloskan semua demi kecepatan.', 'ic_check', { layanan: 3, risk: 3, trust: 1 }, ['nisa', 'khawatir', 'Hmm... baik.']),
  ] });

// ================= FASE 3: PEMERINTAHAN =================
add({ id: 'darma_visit', phase: 3, loc: 'kantor', npc: 'darma', once: true, tab: 'desa',
  lines: [
    L('darma', 'senang', 'Saya hanya ingin membantu, {p}. Dulu saya juga pernah duduk di kursi itu.'),
    L('darma', 'netral', 'Kebetulan keponakan saya kontraktor. Kalau ada proyek, tolong diprioritaskan. Ya itung-itung berbagi.'),
  ],
  choices: [
    ch('Baik, Pak. Nanti kami prioritaskan.', 'ic_check', { darma: 14, politik: 5, risk: 8, korup: 1, flag: { darma_deal: 1 }, later: [{ d: 25, id: 'darma_proyek_masalah' }] }, ['darma', 'senang', 'Nah, begini baru namanya pemimpin yang tahu terima kasih.'], { style: 'danger' }),
    ch('Silakan ikut seleksi seperti kontraktor lain.', 'ic_note', { darma: -2, politik: -2, trust: 2, bersih: 1 }, ['darma', 'curiga', 'Tentu, tentu. Aturan harus ditaati...']),
    ch('Minta nasihat soal pemerintahan saja.', 'ic_chat', { darma: 6, rel: { hendra: 2 }, politik: 2 }, ['darma', 'senang', 'Nah! Pertama: jangan percaya sembarang orang.']),
    ch('Tolak tegas pengaruhnya di kantor ini.', 'ic_shield', { darma: -8, politik: -5, trust: 3, bersih: 1 }, ['darma', 'marah', 'Hati-hati bicara, {p}. Kursi itu bisa panas.'], { style: 'good' }),
  ] });

add({ id: 'darma_proyek_masalah', phase: 3, loc: 'kantor', npc: 'nisa', once: true, tab: 'desa', cond: (S) => S.flags.darma_deal,
  lines: [L('nisa', 'khawatir', 'Proyek yang dipegang keponakan Pak Darma bermasalah, {sapa}. Material tidak sesuai spesifikasi.')],
  choices: [
    ch('Tegur dan minta perbaiki.', 'ic_warn', { darma: -4, risk: -4, trust: 1 }, ['nisa', 'netral', 'Baik, saya sampaikan.']),
    ch('Biarkan. Jaga hubungan baik.', 'ic_hand', { darma: 6, risk: 10, flag: { proyek_tak_sesuai: 1 } }, ['nisa', 'sedih', '...Baik.'], { style: 'danger' }),
    ch('Putus kontrak dan lapor.', 'ic_shield', { darma: -12, lapor: 1, trust: 4, politik: -4 }, ['nisa', 'terkejut', 'Berani sekali, {sapa}.']),
  ] });

add({ id: 'pungli_kecamatan', phase: 3, loc: 'kecamatan', npc: 'joni', w: 0, tab: 'desa', cond: (S) => S.proposals.some((p) => p.status === 'Submitted'),
  lines: [L('joni', 'netral', 'Proposal {sapa} sedang antre, banyak sekali masuk. Kalau mau cepat, ada "uang administrasi" Rp 1,5 juta. Ya, uang rokok.'), L('budi', 'curiga', 'Tidak ada kuitansi, tidak ada dasar aturan.')],
  choices: [
    ch('Bayar Rp1,5 jt agar cepat.', 'ic_coins', { pri: -jt(1.5), korup: 1, risk: 10, flag: { pungli_bayar: 1 }, fast: 1 }, ['joni', 'senang', 'Siap, besok prosesnya jalan.'], { style: 'danger' }),
    ch('Tolak.', 'ic_close', { bersih: 1, trust: 1, delay: 3 }, ['joni', 'bingung', 'Ya sudah, antre saja seperti yang lain.']),
    ch('Minta penjelasan dasar aturannya.', 'ic_magnify_doc', { risk: -1, delay: 1 }, ['joni', 'khawatir', 'Eh... biaya fotokopi saja, {sapa}. Lupakan.']),
    ch('Laporkan ke Pak Surya.', 'ic_shield', { lapor: 1, susp: -2, politik: -3, trust: 3, rel: { surya: 6 }, delay: 4 }, ['surya', 'marah', 'Terima kasih sudah melapor. Saya akan tindak.'], { style: 'good' }),
  ] });

add({ id: 'pembiayaan_mencurigakan', phase: 3, loc: 'kantor', npc: 'wirya', once: true, minDay: 35, tab: 'desa', w: 0.9,
  lines: [L('wirya', 'senang', 'Pinjaman Rp 50 juta atas nama desa, {sapa}. Cair tiga hari, tanpa ribet. Jaminannya cukup mobil operasional desa.'), L('budi', 'curiga', 'Utang atas nama desa, jaminan aset publik, tanpa musyawarah. Ini jebakan.')],
  choices: [
    ch('Tolak tegas.', 'ic_close', { trust: 2, risk: -2, bersih: 1 }, ['wirya', 'bingung', 'Sayang sekali, {sapa}.']),
    ch('Tanya dasar hukum dan prosedurnya.', 'ic_magnify_doc', { later: [{ d: 5, id: 'pembiayaan_resmi' }], risk: -1 }, ['wirya', 'khawatir', 'Prosedur... nanti kami kirim berkasnya.']),
    ch('Terima tanpa prosedur (Rp50 jt).', 'ic_check', { kas: jt(50), kewajiban: jt(62), txn: { kat: 'infra', tujuan: 'Pinjaman Dana Cepat (kewajiban)', bukti: false, pinjaman: true }, risk: 22, susp: 10, korup: 1, flag: { utang_desa_gelap: 1 }, later: [{ d: 30, id: 'penagih_desa' }] }, ['wirya', 'senang', 'Dana cair besok, {sapa}!'], { style: 'danger' }),
    ch('Gadaikan mobil operasional (Rp15 jt).', 'ic_warn', { kas: jt(15), kewajiban: jt(18), txn: { kat: 'operasional', tujuan: 'Gadai aset desa (kewajiban)', bukti: false, pinjaman: true }, risk: 28, susp: 14, konflik: 2, korup: 1, flag: { aset_digadai: 1 }, later: [{ d: 30, id: 'penagih_desa' }] }, ['wirya', 'senang', 'Mobilnya kami titipkan dulu.'], { style: 'danger' }),
  ] });

add({ id: 'pembiayaan_resmi', phase: 3, loc: 'kecamatan', npc: 'surya', once: true, tab: 'desa',
  lines: [L('surya', 'netral', 'Desa tidak bisa berutang sembarangan, {sapa}. Perlu persetujuan musyawarah desa dan BPD, dan harus sesuai aturan. Pinjaman informal itu berbahaya.'), L('surya', 'netral', 'Alternatifnya: pembiayaan lewat BUMDes atau program resmi.')],
  choices: [
    ch('Terima saran, siapkan BUMDes.', 'ic_building', { trust: 2, politik: 3, rel: { surya: 4 }, risk: -3, proposal: 'balai' }, ['surya', 'senang', 'Bagus. Saya akan bantu pendampingan.']),
    ch('Terima kasih, urungkan rencana.', 'ic_check', { risk: -2, bersih: 1 }, ['surya', 'netral', 'Keputusan yang tepat.']),
  ] });

add({ id: 'penagih_desa', phase: 3, loc: 'kantor', npc: 'wirya', once: true, tab: 'beranda', cond: (S) => S.flags.utang_desa_gelap || S.flags.aset_digadai,
  lines: [L('wirya', 'marah', 'Jatuh tempo, {sapa}. Pokok dan bunga harus lunas, atau kami ambil jaminannya.')],
  choices: [
    ch('Lunasi dari kas desa.', 'ic_coins', { kas: (S) => -Math.min(S.desa.kewajiban, S.desa.kas), settleLoan: 1, risk: 6, trust: -4 }, ['wirya', 'netral', 'Baik, urusan selesai.']),
    ch('Minta perpanjangan.', 'ic_clock', { risk: 8, susp: 6, kewajiban: jt(6) }, ['wirya', 'curiga', 'Bisa, dengan denda.']),
    ch('Laporkan ke kecamatan dan penegak hukum.', 'ic_shield', { lapor: 1, risk: 6, susp: 14, politik: -6, trust: -2 }, ['wirya', 'terkejut', 'Jangan, {sapa}!'], { style: 'good' }),
  ] });

add({ id: 'rapat_prioritas', phase: 3, loc: 'rapat', npc: 'hendra', w: 0, tab: 'desa',
  lines: [L('hendra', 'netral', 'Musyawarah prioritas, {sapa}. Seluruh perwakilan sudah hadir. Apa arah desa tiga bulan ke depan?')],
  choices: [
    ch('Infrastruktur dulu.', 'ic_building', { flag: { prioritas: 'infra' }, layanan: 2, trust: 2 }, ['hendra', 'senang', 'Baik, dicatat.']),
    ch('Pertanian dan ekonomi warga.', 'ic_wheat', { flag: { prioritas: 'tani' }, trust: 3 }, ['hendra', 'netral', 'Baik, dicatat.']),
    ch('Kesehatan dan pendidikan.', 'ic_medical', { flag: { prioritas: 'sosial' }, layanan: 3, trust: 2 }, ['hendra', 'netral', 'Baik, dicatat.']),
    ch('Hemat dan perbaiki administrasi.', 'ic_note', { flag: { prioritas: 'hemat' }, risk: -4, trust: -1, perangkat: 2 }, ['hendra', 'bingung', 'Hemat... baik.']),
  ] });

add({ id: 'hendra_dua_muka', phase: 3, loc: 'kantor', npc: 'hendra', once: true, minDay: 40, tab: 'desa', cond: (S) => S.hid.darma >= 25,
  lines: [L('narasi', 'netral', 'Sebuah pesan tidak sengaja terbuka di ponsel kantor: "Laporan semalam sudah saya kirim, Pak Darma."'), L('hendra', 'terkejut', '{sapa}... itu tidak seperti kelihatannya.')],
  choices: [
    ch('Hadapi langsung.', 'ic_hand', { rel: { hendra: -8 }, flag: { hendra_darma_tahu: 1 }, darma: -4, politik: -1 }, ['hendra', 'khawatir', 'Saya... hanya dimintai kabar. Maaf.']),
    ch('Pura-pura tidak tahu, awasi diam-diam.', 'ic_search', { flag: { hendra_darma_tahu: 1 }, risk: -1, rel: { hendra: -1 } }, ['hendra', 'curiga', 'Ada apa, {sapa}?']),
    ch('Biarkan saja.', 'ic_close', { darma: 8 }, ['hendra', 'senang', 'Terima kasih atas pengertiannya, {sapa}.']),
  ] });

add({ id: 'perangkat_mundur', phase: 3, loc: 'kantor', npc: 'nisa', once: true, minDay: 50, tab: 'desa', cond: (S) => S.staff.nisa.beban > 85 || S.staff.nisa.loy < 25,
  lines: [L('nisa', 'sedih', 'Saya ingin mengajukan pengunduran diri, {sapa}. Saya sudah tidak kuat.')],
  choices: [
    ch('Tahan, saya akan perbaiki beban kerja.', 'ic_hand', { load: { nisa: -30 }, rel: { nisa: 8 }, perangkat: 2 }, ['nisa', 'sedih', 'Baik... saya coba bertahan.']),
    ch('Terima pengunduran diri.', 'ic_back', { perangkat: -8, flag: { nisa_mundur: 1 }, risk: 4 }, ['nisa', 'sedih', 'Terima kasih atas kesempatannya.']),
  ] });

add({ id: 'kecamatan_koordinasi', phase: 3, loc: 'kecamatan', npc: 'surya', w: 0.8, minDay: 7, tab: 'desa',
  lines: [L('surya', 'netral', 'Rapat koordinasi dimulai tepat waktu, {sapa}. Saya harap dokumen desa sudah rapi. Dan kasnya jelas.')],
  choices: [
    ch('Paparkan kondisi desa secara terbuka.', 'ic_chat', { politik: 3, risk: -2, rel: { surya: 3 } }, ['surya', 'netral', 'Baik. Terima kasih atas keterbukaannya.']),
    ch('Paparkan yang bagus-bagus saja.', 'ic_note', { politik: 2, risk: 3, susp: 2 }, ['surya', 'curiga', 'Hm. Saya tunggu laporan tertulis.']),
    ch('Minta tambahan bantuan program.', 'ic_hand', { politik: 1, later: [{ d: 14, id: 'bantuan_kecamatan' }] }, ['surya', 'netral', 'Ajukan secara resmi, nanti kami evaluasi.']),
  ] });

add({ id: 'bantuan_kecamatan', phase: 3, loc: 'kecamatan', npc: 'surya', once: true, tab: 'desa',
  lines: [L('surya', 'netral', 'Permintaan bantuan Anda disetujui sebagian, {sapa}: Rp 4 juta, harus dilaporkan dengan rinci.')],
  choices: [ch('Terima dan laporkan tertib.', 'ic_check', { kas: jt(4), txn: { kat: 'bantuan', tujuan: 'Bantuan kecamatan', bukti: true, masuk: 'Bantuan pemerintah' }, politik: 2 }, ['surya', 'senang', 'Bagus. Saya pegang janji tertib.'])] });

// ================= FASE 4: PRIBADI =================
add({ id: 'kebutuhan_sari', phase: 4, loc: 'rumah', npc: 'sari', once: true, minDay: 0, first: true, tab: 'profil',
  lines: [L('sari', 'khawatir', '{p}, jangan lupa bayar cicilan bulan ini. Gaji kades pas-pasan, dan tabungan kita tidak banyak.'), L('budi', 'sedih', 'Jabatan tertinggi di desa, tapi dompet masih jadi bos besar.')],
  choices: [
    ch('Tenang, kita atur bersama.', 'ic_heart', { keluarga: 5 }, ['sari', 'senang', 'Terima kasih, {p}. Aku bantu jahit lagi di rumah.']),
    ch('Aku akan cari penghasilan tambahan yang halal.', 'ic_wheat', { keluarga: 3, flag: { usaha_sari: 1 } }, ['sari', 'senang', 'Aku bisa terima jahitan, {p}.']),
    ch('Jangan terlalu dipikirkan.', 'ic_hand', { keluarga: -3 }, ['sari', 'sedih', 'Tapi kita harus memikirkannya...']),
  ] });

add({ id: 'cicilan_mepet', phase: 4, loc: 'rumah', npc: 'sari', w: 1.4, minDay: 6, tab: 'profil', cond: (S) => S.pribadi.uang < jt(2.2),
  lines: [L('sari', 'khawatir', '{p}, uang kita tinggal sedikit. Cicilan rumah bulan depan bagaimana?')],
  choices: [
    ch('Kurangi pengeluaran rumah tangga.', 'ic_down', { keluarga: -5, pri: jt(0.4) }, ['sari', 'sedih', 'Baik, aku hemat. Tapi {anak}...']),
    ch('Buka usaha jahit kecil di rumah.', 'ic_wheat', { keluarga: 3, flag: { usaha_sari: 1 } }, ['sari', 'senang', 'Aku coba, {p}.'], { cond: (S) => !S.flags.usaha_sari, hint: 'Sudah dilakukan' }),
    ch('Ajukan pinjaman pribadi ke bank.', 'ic_bank', { openLoan: 1 }, ['sari', 'khawatir', 'Hati-hati bunganya, {p}.']),
    ch('Gadaikan cincin emas.', 'ic_ring', { openGadai: 1 }, ['sari', 'sedih', 'Itu cincin dari ibumu... ya sudah.']),
  ] });

add({ id: 'dika_seragam', phase: 4, loc: 'rumah', npc: 'dika', w: 0.9, minDay: 5, tab: 'profil',
  lines: [L('dika', 'sedih', '{ortu}, seragam {anak} sudah kekecilan. Teman-teman sudah pakai yang baru.'), L('sari', 'khawatir', 'Harganya Rp 450 ribu, {p}.')],
  choices: [
    ch('Belikan seragam baru.', 'ic_heart', { pri: -450000, keluarga: 5, flag: { dika_seragam: 1 } }, ['dika', 'senang', 'Terima kasih! {anak} janji belajar rajin.']),
    ch('Tunda sampai gajian.', 'ic_clock', { keluarga: -4 }, ['dika', 'sedih', 'Iya...']),
    ch('Pakai kas desa, anggap perlengkapan kantor.', 'ic_warn', { kas: -450000, txn: { kat: 'operasional', tujuan: 'ATK kantor', bukti: false }, risk: 8, korup: 1, keluarga: 4 }, ['sari', 'curiga', '{p}, itu uang dari mana?'], { style: 'danger' }),
  ] });

add({ id: 'motor_rusak', phase: 4, loc: 'rumah', npc: 'sari', w: 0.7, minDay: 10, tab: 'profil',
  lines: [L('sari', 'khawatir', 'Motormu mogok, {p}. Montir bilang servisnya Rp 800 ribu.')],
  choices: [
    ch('Servis pakai uang sendiri.', 'ic_scooter', { pri: -800000 }, ['sari', 'netral', 'Ya, penting untuk dinas.']),
    ch('Pakai kas operasional desa.', 'ic_coins', { kas: -800000, txn: { kat: 'operasional', tujuan: 'Servis kendaraan pribadi', bukti: false }, risk: 8, korup: 1 }, ['sari', 'curiga', 'Itu boleh?'], { style: 'danger' }),
    ch('Jalan kaki/pinjam motor dulu.', 'ic_down', { keluarga: -2, layanan: -1 }, ['sari', 'sedih', 'Ya sudah.']),
  ] });

add({ id: 'sari_isu_uang', phase: 4, loc: 'rumah', npc: 'sari', w: 0.8, minDay: 45, tab: 'profil', cond: (S) => S.stats.korup > 0,
  lines: [L('sari', 'curiga', '{p}, ada desas-desus di warung soal uang desa. Aku nggak mau tanya... tapi aku harus tanya.')],
  choices: [
    ch('Jujur menceritakan semuanya.', 'ic_heart', { keluarga: 4, risk: -2 }, ['sari', 'sedih', 'Terima kasih sudah jujur. Perbaiki ya, {p}.']),
    ch('Menghindar dan mengalihkan.', 'ic_close', { keluarga: -6 }, ['sari', 'sedih', 'Baik. Aku tidak akan bertanya lagi.']),
    ch('Marah karena dicurigai.', 'ic_warn', { keluarga: -10 }, ['sari', 'marah', 'Aku pasanganmu, bukan musuhmu!'], { style: 'danger' }),
  ] });

add({ id: 'keluarga_hangat', phase: 4, loc: 'rumah', npc: 'dika', w: 0.8, tab: 'profil',
  lines: [L('narasi', 'senang', 'Makan malam sederhana, tapi ramai.'), L('dika', 'senang', '{ortu} kepala desa terbaik sedunia! Kata temanku begitu.'), L('sari', 'senang', 'Mereka belum tahu isi kasnya, {anak}.')],
  choices: [
    ch('Tertawa dan peluk keluarga.', 'ic_heart', { keluarga: 6 }, ['sari', 'senang', 'Capek pun hilang kalau begini.']),
    ch('Ceritakan beban pekerjaan.', 'ic_chat', { keluarga: 3 }, ['sari', 'netral', 'Pelan-pelan, {p}. Kami di sini.']),
  ] });

add({ id: 'tawaran_pinjol', phase: 4, loc: 'rumah', npc: 'wirya', w: 0.5, minDay: 20, tab: 'profil', cond: (S) => S.pribadi.uang < jt(3),
  lines: [L('wirya', 'senang', 'Halo, {sapa}. Pinjaman cepat Rp 5 juta, cair 10 menit, tanpa jaminan. Bunga ringan, kok.')],
  choices: [
    ch('Tolak.', 'ic_close', { bersih: 1 }, ['wirya', 'netral', 'Kalau berubah pikiran, hubungi kami.']),
    ch('Ambil Rp5 jt (bunga 4%/bulan).', 'ic_coins', { loan: { nama: 'Pinjaman Cepat', pokok: jt(5), tenor: 6, bunga: 4, admin: 0.05 }, keluarga: -2 }, ['wirya', 'senang', 'Cair, {sapa}. Jangan telat, ya.'], { style: 'danger' }),
  ] });


// ================= KASUS TAMBAHAN (hari lebih padat) =================
add({ id: 'umkm_keringanan', phase: 1, loc: 'balai', npc: 'sri', w: 0.9, minDay: 8, tab: 'warga',
  lines: [L('sri', 'khawatir', 'Dagangan sepi, {sapa}. Kalau retribusi UMKM diberlakukan, kami bisa tutup. Tapi desa juga butuh kas, saya mengerti.')],
  choices: [
    ch('Turunkan tarif retribusi UMKM.', 'ic_down', { pad: { umkm: -1 }, trust: 3 }, ['sri', 'senang', 'Terima kasih, {sapa}!']),
    ch('Pertahankan tapi buka rincian penggunaannya.', 'ic_note', { trust: 1, bersih: 1, risk: -1 }, ['sri', 'netral', 'Kalau jelas ke mana uangnya, kami ikhlas.']),
    ch('Naikkan satu tingkat demi kas desa.', 'ic_up', { pad: { umkm: 1 }, trust: -3 }, ['sri', 'sedih', 'Baik... kami cari akal.'], { style: 'danger' }),
  ] });
add({ id: 'iuran_ronda', phase: 1, loc: 'desa', npc: 'rt', w: 0.9, minDay: 6, tab: 'warga',
  lines: [L('rt', 'netral', 'Warga minta iuran ronda dan kebersihan dinaikkan supaya petugas dapat uang rokok, {sapa}. Sebagian setuju, sebagian tidak.')],
  choices: [
    ch('Bahas dalam musyawarah dulu.', 'ic_people', { trust: 2, politik: 1, bersih: 1 }, ['rt', 'senang', 'Itu yang adil, {sapa}.']),
    ch('Naikkan sepihak satu tingkat.', 'ic_up', { pad: { iuran: 1 }, trust: -4, risk: 3 }, ['rt', 'khawatir', 'Hati-hati, ada yang bakal protes.'], { style: 'danger' }),
    ch('Biarkan seperti sekarang.', 'ic_hand', {}, ['rt', 'netral', 'Baik.']),
  ] });
add({ id: 'pajak_tanah', phase: 1, loc: 'balai', npc: 'joko', w: 0.8, minDay: 10, tab: 'warga',
  lines: [L('joko', 'sedih', 'Pajak tanah saya nunggak dua tahun, {sapa}. Panen gagal. Apa ada keringanan?')],
  choices: [
    ch('Beri cicilan tanpa denda.', 'ic_calendar', { kas: 300000, txn: { kat: 'admin', tujuan: 'Cicilan pajak tanah warga', bukti: true, masuk: 'Pajak tanah' }, trust: 3 }, ['joko', 'senang', 'Terima kasih, {sapa}.'], { style: 'good' }),
    ch('Tagih tegas sesuai aturan.', 'ic_note', { kas: 600000, txn: { kat: 'admin', tujuan: 'Pelunasan pajak tanah', bukti: true, masuk: 'Pajak tanah' }, trust: -2 }, ['joko', 'sedih', 'Baik, saya usahakan.']),
    ch('Hapus tunggakannya diam-diam.', 'ic_warn', { risk: 6, trust: 2, korup: 1 }, ['joko', 'senang', 'Rahasia kita, {sapa}.'], { style: 'danger' }),
  ] });
add({ id: 'keluhan_sampah', phase: 1, loc: 'desa', npc: 'kader', w: 0.8, minDay: 5, tab: 'warga',
  lines: [L('kader', 'netral', 'Sampah di tepi sungai menumpuk, {sapa}. Anak-anak sering diare.')],
  choices: [
    ch('Alokasikan Rp500 rb untuk kerja bakti.', 'ic_coins', { kas: -500000, txn: { kat: 'sosial', tujuan: 'Kerja bakti kebersihan', bukti: true }, layanan: 3, trust: 2 }, ['kader', 'senang', 'Warga siap turun!']),
    ch('Ajak swadaya warga.', 'ic_people', { layanan: 1, trust: 1 }, ['kader', 'netral', 'Kami coba.']),
    ch('Nanti saja.', 'ic_clock', { layanan: -2, trust: -1 }, ['kader', 'sedih', 'Baik...']),
  ] });
add({ id: 'lomba_17an', phase: 1, loc: 'balai', npc: 'dani', once: true, w: 1.2, minDay: 3, tab: 'warga',
  lines: [L('dani', 'senang', 'Sebentar lagi tujuh belasan, {sapa}! Karang taruna mau bikin lomba. Butuh sekitar Rp 1,5 juta.')],
  choices: [
    ch('Danai penuh Rp1,5 jt.', 'ic_coins', { kas: -jt(1.5), txn: { kat: 'sosial', tujuan: 'Lomba 17 Agustus', bukti: true }, trust: 5, politik: 2 }, ['dani', 'senang', 'Merdeka! Desa kita meriah!'], { cond: (S) => S.desa.kas >= jt(1.5), hint: 'Kas tidak cukup' }),
    ch('Danai separuh, sisanya sponsor warga.', 'ic_hand', { kas: -750000, txn: { kat: 'sosial', tujuan: 'Lomba 17 Agustus (sebagian)', bukti: true }, trust: 3 }, ['dani', 'netral', 'Siap, kami cari sponsor.']),
    ch('Tidak ada anggaran.', 'ic_close', { trust: -3, politik: -1 }, ['dani', 'sedih', 'Ya sudah...']),
  ] });
add({ id: 'izin_bangunan', phase: 2, loc: 'kantor', npc: 'anto', w: 0.9, minDay: 12, tab: 'desa',
  lines: [L('anto', 'netral', 'Saya mau bangun ruko kecil di tepi jalan desa, {sapa}. Soal izin, bisa dibuat cepat... dan murah?')],
  choices: [
    ch('Proses resmi, retribusi Rp400 rb.', 'ic_note', { kas: 400000, txn: { kat: 'admin', tujuan: 'Retribusi izin pembangunan', bukti: true, masuk: 'Retribusi bangunan' }, bersih: 1, trust: 1 }, ['anto', 'netral', 'Baik, saya ikuti prosedur.'], { style: 'good' }),
    ch('Terima uang pelicin Rp1 jt.', 'ic_coins', { pri: jt(1), korup: 1, risk: 10, susp: 4 }, ['anto', 'senang', 'Cepat beres, ya.'], { style: 'danger' }),
    ch('Tolak karena melanggar tata ruang.', 'ic_close', { trust: 2, bersih: 1, risk: -1 }, ['anto', 'marah', 'Hmph, kita lihat saja.']),
  ] });
add({ id: 'pj_desak', phase: 2, loc: 'kantor', npc: 'rahman', w: 1, minDay: 4, tab: 'desa', cond: (S) => S.proposals.some((p) => p.status === 'Draft'),
  lines: [L('rahman', 'netral', 'Proposal kami kapan diajukan ke kecamatan, {sapa}? Saya siap ditanya soal harga dan nota, kapan pun.')],
  choices: [
    ch('Saya verifikasi dulu bersama Bapak.', 'ic_search', { rel: { rahman: 2 }, bersih: 1 }, ['rahman', 'senang', 'Silakan, buka-bukaan saja.']),
    ch('Segera diajukan minggu ini.', 'ic_check', { rel: { rahman: 3 } }, ['rahman', 'senang', 'Terima kasih!']),
    ch('Sabar, antre.', 'ic_clock', { rel: { rahman: -2 } }, ['rahman', 'sedih', 'Baik...']),
  ] });
add({ id: 'bpd_transparansi', phase: 3, loc: 'rapat', npc: 'rt', w: 0.8, minDay: 14, tab: 'desa',
  lines: [L('rt', 'netral', 'Perwakilan BPD meminta anggaran desa diumumkan di papan informasi, {sapa}. Warga ingin tahu ke mana uangnya.')],
  choices: [
    ch('Pasang papan informasi (Rp300 rb).', 'ic_note', { kas: -300000, txn: { kat: 'admin', tujuan: 'Papan informasi anggaran', bukti: true }, trust: 4, risk: -3, bersih: 1, politik: 2 }, ['rt', 'senang', 'Ini baru terbuka.'], { style: 'good' }),
    ch('Cukup laporan lisan di rapat.', 'ic_chat', { trust: 1 }, ['rt', 'netral', 'Ya, lumayan.']),
    ch('Itu urusan internal pemerintah desa.', 'ic_close', { trust: -3, politik: -2, risk: 3 }, ['rt', 'curiga', 'Kalau tak ada yang disembunyikan, kenapa takut?'], { style: 'danger' }),
  ] });
add({ id: 'hajatan_undangan', phase: 4, loc: 'rumah', npc: 'sari', w: 0.9, minDay: 3, tab: 'profil',
  lines: [L('sari', 'netral', '{p}, undangan hajatan tetangga datang. Amplop biasanya seratus ribu. Kita datang, kan?')],
  choices: [
    ch('Datang sekeluarga.', 'ic_family', { pri: -100000, trust: 2, keluarga: 3, politik: 1 }, ['sari', 'senang', 'Sekalian silaturahmi.']),
    ch('Titip salam saja.', 'ic_hand', { trust: -1, keluarga: -1 }, ['sari', 'bingung', 'Hmm, nanti dikira sombong.']),
  ] });
add({ id: 'arisan_ibu', phase: 4, loc: 'rumah', npc: 'sari', w: 0.7, minDay: 8, tab: 'profil',
  lines: [L('sari', 'curiga', 'Di arisan ibu-ibu, semua tanya proyek desa. Aku bilang tidak tahu apa-apa. Betul kan, {p}?')],
  choices: [
    ch('Ceritakan yang boleh diceritakan.', 'ic_chat', { keluarga: 3, trust: 1 }, ['sari', 'senang', 'Oke, aku jawab sesuai itu.']),
    ch('Jangan bahas urusan kantor di rumah.', 'ic_close', { keluarga: -2 }, ['sari', 'sedih', 'Baik...']),
  ] });

add({ id: 'surau_rusak', phase: 1, loc: 'desa', npc: 'ustadz', w: 0.9, minDay: 7, tab: 'warga',
  lines: [L('ustadz', 'netral', 'Atap surau bocor kalau hujan, {sapa}. Jamaah sampai harus mundur ke teras. Kami ingin mengajukan renovasi.')],
  choices: [
    ch('Buatkan proposal renovasi surau.', 'ic_note', { proposal: 'surau', trust: 2, politik: 1 }, ['ustadz', 'senang', 'Alhamdulillah. Kami siap menjelaskan setiap rupiahnya.']),
    ch('Bantu tambal atap dulu (Rp1 jt).', 'ic_coins', { kas: -jt(1), txn: { kat: 'pemeliharaan', tujuan: 'Tambal atap surau', bukti: true }, trust: 3 }, ['ustadz', 'senang', 'Setidaknya aman dari hujan.'], { cond: (S) => S.desa.kas >= jt(1), hint: 'Kas tidak cukup' }),
    ch('Dana desa tidak untuk rumah ibadah.', 'ic_close', { trust: -3, politik: -1 }, ['ustadz', 'sedih', 'Baik, kami cari jalan lain.']),
  ] });
add({ id: 'takmir_masjid', phase: 1, loc: 'desa', npc: 'takmir', w: 0.8, minDay: 12, tab: 'warga',
  lines: [L('takmir', 'netral', 'Masjid kami butuh pagar dan tempat wudhu yang layak, {sapa}. Kalau lewat proposal desa, kami ikut aturan.')],
  choices: [
    ch('Siapkan proposal masjid.', 'ic_note', { proposal: 'masjid', trust: 2 }, ['takmir', 'senang', 'Terima kasih, {sapa}.']),
    ch('Ajukan TPQ dulu, masjid menyusul.', 'ic_hand', { proposal: 'tpq', trust: 1 }, ['takmir', 'netral', 'Baik, bertahap tidak masalah.']),
    ch('Minta swadaya jamaah dulu.', 'ic_people', { trust: 0, politik: 1 }, ['takmir', 'netral', 'Kami coba galang dulu.']),
  ] });
add({ id: 'air_bersih', phase: 1, loc: 'desa', npc: 'rt', w: 0.8, minDay: 15, tab: 'warga',
  lines: [L('rt', 'khawatir', 'Sumur warga Dusun Timur mengering, {sapa}. Mereka harus beli air tangki.')],
  choices: [
    ch('Ajukan proposal sumur bor.', 'ic_note', { proposal: 'air', trust: 3 }, ['rt', 'senang', 'Semoga cepat cair.']),
    ch('Subsidi air tangki sementara (Rp600 rb).', 'ic_coins', { kas: -600000, txn: { kat: 'bantuan', tujuan: 'Subsidi air bersih', bukti: true }, trust: 3, layanan: 2 }, ['rt', 'netral', 'Lumayan untuk seminggu.']),
    ch('Tunggu musim hujan.', 'ic_clock', { trust: -3, layanan: -2 }, ['rt', 'sedih', 'Semoga hujan cepat datang...']),
  ] });
add({ id: 'pasar_los', phase: 1, loc: 'balai', npc: 'sri', w: 0.7, minDay: 20, tab: 'warga',
  lines: [L('sri', 'netral', 'Los pasar bocor, {sapa}. Kalau pasar bagus, pedagang betah dan retribusi juga lancar.')],
  choices: [
    ch('Buat proposal rehab pasar.', 'ic_note', { proposal: 'pasar', trust: 2, politik: 1 }, ['sri', 'senang', 'Kami dukung penuh.']),
    ch('Usul jembatan dusun lebih dulu.', 'ic_hand', { proposal: 'jembatan' }, ['sri', 'bingung', 'Terserah {sapa} saja.']),
    ch('Usul lapangan karang taruna.', 'ic_hand', { proposal: 'lapangan' }, ['sri', 'bingung', 'Hmm, baiklah.']),
  ] });

// ================= RAPAT & AUDIT DINAMIS: dibuat di engine =================
export const SCHEDULED = ['rapat_prioritas'];
