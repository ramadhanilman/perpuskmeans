export const GRADIENTS = [
  "from-navy-900 to-royal",
  "from-navy-800 to-sky-600",
  "from-slate-800 to-navy-800",
  "from-amber-600 to-orange-500",
  "from-indigo-800 to-blue-600",
  "from-teal-700 to-emerald-600",
  "from-rose-700 to-pink-600",
];

const RAW_BOOKS = [
  { id: "BK-001", isbn: "978-602-6232-11-3", ddc: "005.1", judul: "Algoritma dan Pemrograman", pengarang: "Rinaldi Munir", penerbit: "Informatika", tahun: 2023, halaman: 682, eksemplar: 5, frekuensi_pinjam: 54, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-002", isbn: "978-623-7131-24-2", ddc: "006.3", judul: "Artificial Intelligence: Konsep dan Penerapan", pengarang: "Suyanto", penerbit: "Informatika", tahun: 2022, halaman: 452, eksemplar: 4, frekuensi_pinjam: 48, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-003", isbn: "978-979-29-4210-1", ddc: "005.74", judul: "Sistem Basis Data Relasional", pengarang: "Abdul Kadir", penerbit: "Andi Offset", tahun: 2021, halaman: 488, eksemplar: 0, frekuensi_pinjam: 43, kategori: "Ilmu Komputer", status: "Dipinjam" },
  { id: "BK-004", isbn: "978-602-6232-99-1", ddc: "005.73", judul: "Struktur Data", pengarang: "Rosa A.S.", penerbit: "Modula", tahun: 2023, halaman: 380, eksemplar: 6, frekuensi_pinjam: 51, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-005", isbn: "978-623-01-1182-2", ddc: "006.312", judul: "Data Mining: Konsep dan Aplikasi", pengarang: "Eko Prasetyo", penerbit: "Andi Offset", tahun: 2021, halaman: 320, eksemplar: 3, frekuensi_pinjam: 45, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-006", isbn: "978-602-444-112-8", ddc: "004.019", judul: "Interaksi Manusia dan Komputer", pengarang: "Paulus Insap Santosa", penerbit: "Andi Offset", tahun: 2020, halaman: 296, eksemplar: 5, frekuensi_pinjam: 42, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-007", isbn: "978-602-6232-55-7", ddc: "004.6", judul: "Jaringan Komputer", pengarang: "Iwan Sofana", penerbit: "Informatika", tahun: 2022, halaman: 510, eksemplar: 4, frekuensi_pinjam: 36, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-008", isbn: "978-623-01-3344-2", ddc: "005.133", judul: "Pemrograman Python untuk Sains Data", pengarang: "Budi Raharjo", penerbit: "Informatika", tahun: 2024, halaman: 410, eksemplar: 5, frekuensi_pinjam: 58, kategori: "Ilmu Komputer", status: "Tersedia" },
  { id: "BK-009", isbn: "978-979-29-3109-9", ddc: "005.12", judul: "Rekayasa Perangkat Lunak", pengarang: "Roger S. Pressman", penerbit: "Andi Offset", tahun: 2021, halaman: 760, eksemplar: 3, frekuensi_pinjam: 39, kategori: "Teknik", status: "Tersedia" },
  { id: "BK-010", isbn: "978-979-061-822-0", ddc: "658.404", judul: "Manajemen Proyek TI", pengarang: "Kathy Schwalbe", penerbit: "Salemba Empat", tahun: 2022, halaman: 492, eksemplar: 0, frekuensi_pinjam: 25, kategori: "Teknik", status: "Dipinjam" },
  { id: "BK-011", isbn: "978-979-075-111-1", ddc: "621.3", judul: "Rangkaian Listrik Jilid 1", pengarang: "William H. Hayt", penerbit: "Erlangga", tahun: 2019, halaman: 520, eksemplar: 3, frekuensi_pinjam: 18, kategori: "Teknik", status: "Tersedia" },
  { id: "BK-012", isbn: "978-979-075-222-2", ddc: "624.1", judul: "Mekanika Teknik Statika", pengarang: "R.C. Hibbeler", penerbit: "Erlangga", tahun: 2020, halaman: 640, eksemplar: 4, frekuensi_pinjam: 20, kategori: "Teknik", status: "Tersedia" },
  { id: "BK-013", isbn: "978-979-075-333-3", ddc: "620.1", judul: "Ilmu dan Teknologi Bahan", pengarang: "Lawrence H. Van Vlack", penerbit: "Erlangga", tahun: 2017, halaman: 490, eksemplar: 2, frekuensi_pinjam: 11, kategori: "Teknik", status: "Tersedia" },
  { id: "BK-014", isbn: "978-979-033-851-7", ddc: "519.5", judul: "Pengantar Statistika", pengarang: "Ronald E. Walpole", penerbit: "Erlangga", tahun: 2020, halaman: 540, eksemplar: 4, frekuensi_pinjam: 31, kategori: "Sains & Matematika", status: "Tersedia" },
  { id: "BK-015", isbn: "978-979-075-888-9", ddc: "530", judul: "Fisika Dasar Jilid 1", pengarang: "Halliday & Resnick", penerbit: "Erlangga", tahun: 2018, halaman: 648, eksemplar: 3, frekuensi_pinjam: 19, kategori: "Sains & Matematika", status: "Tersedia" },
  { id: "BK-016", isbn: "978-979-075-999-2", ddc: "515", judul: "Kalkulus Edisi Kesembilan", pengarang: "Edwin J. Purcell", penerbit: "Erlangga", tahun: 2019, halaman: 590, eksemplar: 4, frekuensi_pinjam: 26, kategori: "Sains & Matematika", status: "Tersedia" },
  { id: "BK-017", isbn: "978-979-011-445-6", ddc: "540", judul: "Kimia Dasar: Prinsip dan Aplikasi", pengarang: "Ralph H. Petrucci", penerbit: "Erlangga", tahun: 2016, halaman: 690, eksemplar: 2, frekuensi_pinjam: 9, kategori: "Sains & Matematika", status: "Tersedia" },
  { id: "BK-018", isbn: "978-979-011-555-7", ddc: "570", judul: "Biologi Edisi Kedelapan", pengarang: "Neil A. Campbell", penerbit: "Erlangga", tahun: 2018, halaman: 710, eksemplar: 3, frekuensi_pinjam: 22, kategori: "Sains & Matematika", status: "Tersedia" },
  { id: "BK-019", isbn: "978-979-061-754-4", ddc: "330.1", judul: "Pengantar Ekonomi Mikro", pengarang: "Sadono Sukirno", penerbit: "Rajawali Pers", tahun: 2019, halaman: 412, eksemplar: 5, frekuensi_pinjam: 28, kategori: "Ekonomi & Manajemen", status: "Tersedia" },
  { id: "BK-020", isbn: "978-979-061-901-2", ddc: "658", judul: "Manajemen Pemasaran", pengarang: "Philip Kotler", penerbit: "Erlangga", tahun: 2021, halaman: 480, eksemplar: 3, frekuensi_pinjam: 29, kategori: "Ekonomi & Manajemen", status: "Tersedia" },
  { id: "BK-021", isbn: "978-979-061-650-9", ddc: "657", judul: "Pengantar Akuntansi Berbasis IFRS", pengarang: "Weygandt & Kieso", penerbit: "Salemba Empat", tahun: 2020, halaman: 560, eksemplar: 3, frekuensi_pinjam: 21, kategori: "Ekonomi & Manajemen", status: "Tersedia" },
  { id: "BK-022", isbn: "978-602-03-8591-4", ddc: "658.4", judul: "Atomic Habits (Edisi Indonesia)", pengarang: "James Clear", penerbit: "Gramedia", tahun: 2023, halaman: 356, eksemplar: 5, frekuensi_pinjam: 59, kategori: "Ekonomi & Manajemen", status: "Tersedia" },
  { id: "BK-023", isbn: "978-979-061-444-1", ddc: "332", judul: "Manajemen Keuangan Perusahaan", pengarang: "Eugene F. Brigham", penerbit: "Salemba Empat", tahun: 2018, halaman: 580, eksemplar: 2, frekuensi_pinjam: 15, kategori: "Ekonomi & Manajemen", status: "Tersedia" },
  { id: "BK-024", isbn: "978-979-421-988-3", ddc: "342.598", judul: "Hukum Tata Negara Indonesia", pengarang: "Jimly Asshiddiqie", penerbit: "Rajawali Pers", tahun: 2020, halaman: 520, eksemplar: 3, frekuensi_pinjam: 17, kategori: "Hukum & Sosial", status: "Tersedia" },
  { id: "BK-025", isbn: "978-979-421-333-1", ddc: "301", judul: "Sosiologi Suatu Pengantar", pengarang: "Soerjono Soekanto", penerbit: "Rajawali Pers", tahun: 2017, halaman: 428, eksemplar: 3, frekuensi_pinjam: 14, kategori: "Hukum & Sosial", status: "Tersedia" },
  { id: "BK-026", isbn: "978-602-424-885-7", ddc: "150", judul: "Filosofi Teras", pengarang: "Henry Manampiring", penerbit: "Kompas", tahun: 2022, halaman: 320, eksemplar: 6, frekuensi_pinjam: 55, kategori: "Hukum & Sosial", status: "Tersedia" },
  { id: "BK-027", isbn: "978-979-421-777-5", ddc: "340.1", judul: "Pengantar Ilmu Hukum", pengarang: "Sudikno Mertokusumo", penerbit: "Liberty", tahun: 2016, halaman: 310, eksemplar: 0, frekuensi_pinjam: 12, kategori: "Hukum & Sosial", status: "Dipinjam" },
  { id: "BK-028", isbn: "978-979-421-888-2", ddc: "320", judul: "Dasar-Dasar Ilmu Politik", pengarang: "Miriam Budiardjo", penerbit: "Gramedia", tahun: 2019, halaman: 500, eksemplar: 3, frekuensi_pinjam: 23, kategori: "Hukum & Sosial", status: "Tersedia" },
  { id: "BK-029", isbn: "978-979-97312-3-4", ddc: "899.221", judul: "Bumi Manusia", pengarang: "Pramoedya Ananta Toer", penerbit: "Lentera Dipantara", tahun: 2018, halaman: 535, eksemplar: 4, frekuensi_pinjam: 52, kategori: "Sejarah & Sastra", status: "Tersedia" },
  { id: "BK-030", isbn: "978-979-3062-79-2", ddc: "899.221", judul: "Laskar Pelangi", pengarang: "Andrea Hirata", penerbit: "Bentang Pustaka", tahun: 2017, halaman: 529, eksemplar: 0, frekuensi_pinjam: 47, kategori: "Sejarah & Sastra", status: "Dipinjam" },
  { id: "BK-031", isbn: "978-979-416-777-9", ddc: "959.8", judul: "Sejarah Nasional Indonesia Jilid IV", pengarang: "Sartono Kartodirdjo", penerbit: "Balai Pustaka", tahun: 2016, halaman: 610, eksemplar: 2, frekuensi_pinjam: 10, kategori: "Sejarah & Sastra", status: "Tersedia" },
  { id: "BK-032", isbn: "978-602-424-123-0", ddc: "959.8", judul: "Api Sejarah", pengarang: "Ahmad Mansur Suryanegara", penerbit: "Salamadani", tahun: 2018, halaman: 584, eksemplar: 2, frekuensi_pinjam: 16, kategori: "Sejarah & Sastra", status: "Tersedia" },
  { id: "BK-033", isbn: "978-979-433-112-5", ddc: "100", judul: "Dunia Sophie", pengarang: "Jostein Gaarder", penerbit: "Mizan", tahun: 2017, halaman: 800, eksemplar: 2, frekuensi_pinjam: 13, kategori: "Sejarah & Sastra", status: "Tersedia" },
  { id: "BK-034", isbn: "978-602-241-101-7", ddc: "611", judul: "Atlas Anatomi Manusia Sobotta", pengarang: "F. Paulsen & J. Waschke", penerbit: "EGC", tahun: 2020, halaman: 820, eksemplar: 2, frekuensi_pinjam: 32, kategori: "Kedokteran & Kesehatan", status: "Tersedia" },
  { id: "BK-035", isbn: "978-979-044-888-1", ddc: "616", judul: "Buku Ajar Ilmu Penyakit Dalam", pengarang: "Siti Setiati dkk.", penerbit: "Interna Publishing", tahun: 2019, halaman: 950, eksemplar: 1, frekuensi_pinjam: 24, kategori: "Kedokteran & Kesehatan", status: "Tersedia" },
  { id: "BK-036", isbn: "978-979-044-777-8", ddc: "614", judul: "Ilmu Kesehatan Masyarakat", pengarang: "Soekidjo Notoatmodjo", penerbit: "Rineka Cipta", tahun: 2018, halaman: 430, eksemplar: 4, frekuensi_pinjam: 19, kategori: "Kedokteran & Kesehatan", status: "Tersedia" },
  { id: "BK-037", isbn: "978-602-289-515-2", ddc: "001.42", judul: "Metode Penelitian Kuantitatif, Kualitatif & R&D", pengarang: "Sugiyono", penerbit: "Alfabeta", tahun: 2023, halaman: 444, eksemplar: 8, frekuensi_pinjam: 60, kategori: "Referensi & Metodologi", status: "Tersedia" },
  { id: "BK-038", isbn: "978-602-441-210-4", ddc: "020", judul: "Ilmu Perpustakaan dan Informasi", pengarang: "Sulistyo-Basuki", penerbit: "Universitas Terbuka", tahun: 2015, halaman: 340, eksemplar: 2, frekuensi_pinjam: 8, kategori: "Referensi & Metodologi", status: "Tersedia" },
  { id: "BK-039", isbn: "978-602-289-900-6", ddc: "001.4", judul: "Metodologi Penelitian Kesehatan", pengarang: "Soekidjo Notoatmodjo", penerbit: "Rineka Cipta", tahun: 2021, halaman: 360, eksemplar: 4, frekuensi_pinjam: 34, kategori: "Referensi & Metodologi", status: "Tersedia" },
  { id: "BK-040", isbn: "978-979-075-100-4", ddc: "039.992", judul: "Kamus Besar Bahasa Indonesia Edisi V", pengarang: "Tim Penyusun KBBI", penerbit: "Balai Pustaka", tahun: 2016, halaman: 1680, eksemplar: 3, frekuensi_pinjam: 7, kategori: "Referensi & Metodologi", status: "Tersedia" }
];

export const INITIAL_BOOKS = RAW_BOOKS.map((b, i) => ({
  ...b,
  gradient: GRADIENTS[i % GRADIENTS.length],
  zona: "Zona B",
  zonaDesc: "Koleksi Umum",
  rak: "Rak B-01",
  lantai: "Lantai 2",
  cluster: 0,
  clusterName: "Cluster 1",
  clusterLabel: "Sedang",
  jarak_centroid: "0.000",
}));

export const INITIAL_VISITORS = [
  { nama: "Fadlika Fierli A.S", nim: "25040700015", prodi: "Teknik Informatika - UMJ", waktu_login: "21 Des 2026, 00:45", aktivitas_terakhir: "Melihat lokasi Rak A-01 (Algoritma)", status: "Online" },
  { nama: "Khairu Ulil Albaab", nim: "25040700033", prodi: "Teknik Informatika - UMJ", waktu_login: "21 Des 2026, 00:38", aktivitas_terakhir: "Mencari buku Artificial Intelligence", status: "Online" },
  { nama: "Ramadan Ilman Hakim", nim: "25040700047", prodi: "Teknik Informatika - UMJ", waktu_login: "21 Des 2026, 00:22", aktivitas_terakhir: "Membuka detail Sistem Basis Data", status: "Selesai" },
  { nama: "Andi Alfian Saputra", nim: "25040700063", prodi: "Teknik Informatika - UMJ", waktu_login: "21 Des 2026, 00:10", aktivitas_terakhir: "Cek panduan rak Metode Penelitian", status: "Selesai" },
  { nama: "Siti Rahma Aulia", nim: "23010100112", prodi: "Ilmu Komputer - UI", waktu_login: "20 Des 2026, 16:40", aktivitas_terakhir: "Mencari buku Python Sains Data", status: "Selesai" },
  { nama: "Dimas Pratama Putra", nim: "24020300089", prodi: "Sistem Informasi - UIN", waktu_login: "20 Des 2026, 15:15", aktivitas_terakhir: "Melihat lokasi Rak B-02", status: "Selesai" },
  { nama: "Nadia Kusuma Wardani", nim: "22050400201", prodi: "Manajemen - UNJ", waktu_login: "20 Des 2026, 14:30", aktivitas_terakhir: "Mencari buku Manajemen Pemasaran", status: "Selesai" },
  { nama: "Rizky Aditya Nugroho", nim: "23060200045", prodi: "Teknik Sipil - ITB", waktu_login: "20 Des 2026, 13:50", aktivitas_terakhir: "Membuka detail Mekanika Teknik", status: "Selesai" },
  { nama: "Ayu Lestari Ningrum", nim: "24070100134", prodi: "Ilmu Hukum - Unpad", waktu_login: "20 Des 2026, 11:20", aktivitas_terakhir: "Cek status Hukum Tata Negara", status: "Selesai" },
  { nama: "Bagus Setiawan", nim: "22030500077", prodi: "Kedokteran - UI", waktu_login: "20 Des 2026, 10:05", aktivitas_terakhir: "Melihat lokasi Atlas Anatomi Sobotta", status: "Selesai" },
  { nama: "Putri Maharani", nim: "25040800019", prodi: "Psikologi - UMJ", waktu_login: "19 Des 2026, 16:12", aktivitas_terakhir: "Mencari buku Filosofi Teras", status: "Selesai" },
  { nama: "Hendra Gunawan", nim: "23090100066", prodi: "Ilmu Sejarah - UGM", waktu_login: "19 Des 2026, 14:48", aktivitas_terakhir: "Mencari buku Bumi Manusia", status: "Selesai" }
];

export const E_RESOURCES_STATS = {
  labels: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026*'],
  data: [536758, 448809, 444023, 432422, 370206, 273423, 351058, 160272],
};

export const ZONA_RAK_MASTER = [
  { zona: "Zona A", rak: "Rak A-01", lantai: "Lantai 1", desc: "Prioritas / Buku Sangat Populer (Dekat Lobi Utama)" },
  { zona: "Zona A", rak: "Rak A-02", lantai: "Lantai 1", desc: "Prioritas / Koleksi Sering Dipinjam & Terbaru" },
  { zona: "Zona A", rak: "Rak A-03", lantai: "Lantai 1", desc: "Prioritas / Referensi Utama Mahasiswa" },
  { zona: "Zona B", rak: "Rak B-01", lantai: "Lantai 2", desc: "Koleksi Populer / Frekuensi Tinggi-Sedang" },
  { zona: "Zona B", rak: "Rak B-02", lantai: "Lantai 2", desc: "Koleksi Umum & Teknologi" },
  { zona: "Zona B", rak: "Rak B-03", lantai: "Lantai 2", desc: "Koleksi Umum & Ekonomi" },
  { zona: "Zona C", rak: "Rak C-01", lantai: "Lantai 2", desc: "Koleksi Akademik & Sains (Sedang)" },
  { zona: "Zona C", rak: "Rak C-02", lantai: "Lantai 2", desc: "Koleksi Sains Terapan & Hukum" },
  { zona: "Zona C", rak: "Rak C-03", lantai: "Lantai 2", desc: "Koleksi Kedokteran & Kesehatan" },
  { zona: "Zona D", rak: "Rak D-01", lantai: "Lantai 3", desc: "Koleksi Khusus / Jarang Dipinjam" },
  { zona: "Zona D", rak: "Rak D-02", lantai: "Lantai 3", desc: "Arsip Klasik & Edisi Lama" },
  { zona: "Zona D", rak: "Rak D-03", lantai: "Lantai 3", desc: "Referensi Khusus & Kamus" }
];
