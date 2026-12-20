import { useState } from "react";
import {
  BookOpen,
  Search,
  MapPin,
  UserCircle,
  ShieldCheck,
  LogOut,
  GraduationCap,
  X,
  Compass,
  Signpost,
} from "lucide-react";

export default function StudentPortal({
  books,
  currentStudent,
  onStudentLogin,
  onStudentLogout,
  onLogActivity,
  onSwitchToStaff,
}) {
  const [activeTab, setActiveTab] = useState("katalog"); // 'katalog' | 'rekomendasi'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedRecIndex, setSelectedRecIndex] = useState(0);

  // Modals state
  const [detailBook, setDetailBook] = useState(null);
  const [showStudentLogin, setShowStudentLogin] = useState(false);
  const [showStaffLogin, setShowStaffLogin] = useState(false);

  // Form states
  const [stuForm, setStuForm] = useState({
    nama: "",
    nim: "",
    prodi: "Teknik Informatika - UMJ",
  });
  const [staffForm, setStaffForm] = useState({ username: "", password: "" });

  const categories = ["ALL", ...new Set(books.map((b) => b.kategori))];

  const filteredBooks = books.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchQuery =
      b.judul.toLowerCase().includes(q) ||
      b.pengarang.toLowerCase().includes(q) ||
      b.kategori.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q) ||
      b.ddc.toLowerCase().includes(q);
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    const matchCat =
      selectedCategory === "ALL" || b.kategori === selectedCategory;
    return matchQuery && matchStatus && matchCat;
  });

  const currentRecBook = books[selectedRecIndex] || books[0];

  const handleOpenDetail = (book) => {
    setDetailBook(book);
    onLogActivity(`Membuka detail buku ${book.judul}`);
  };

  const handleGoToShelf = (book) => {
    const idx = books.findIndex((b) => b.id === book.id);
    setDetailBook(null);
    setSelectedRecIndex(idx >= 0 ? idx : 0);
    setActiveTab("rekomendasi");
    onLogActivity(`Melihat lokasi ${book.rak} (${book.judul})`);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div
            onClick={() => setActiveTab("katalog")}
            className="flex items-center gap-3 cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-navy-900 flex items-center justify-center text-amber-400 shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-navy-900 text-sm sm:text-base tracking-tight">
                Perpusnas RI
              </div>
              <div className="text-[11px] text-slate-500 hidden sm:block">
                Katalog & Lokasi Rak Pintar (K-Means)
              </div>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab("katalog")}
              className={`px-4 py-2 rounded-xl text-sm transition-colors flex items-center gap-1.5 ${
                activeTab === "katalog"
                  ? "font-semibold bg-navy-50 text-royal"
                  : "font-medium text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Search className="w-4 h-4" /> Katalog Buku
            </button>
            <button
              onClick={() => {
                setActiveTab("rekomendasi");
                if (currentRecBook) {
                  onLogActivity(
                    `Melihat lokasi ${currentRecBook.rak} (${currentRecBook.judul})`
                  );
                }
              }}
              className={`px-4 py-2 rounded-xl text-sm transition-colors flex items-center gap-1.5 ${
                activeTab === "rekomendasi"
                  ? "font-semibold bg-navy-50 text-royal"
                  : "font-medium text-slate-600 hover:bg-slate-100"
              }`}
            >
              <MapPin className="w-4 h-4" /> Rekomendasi Lokasi
            </button>
          </nav>

          {/* Auth Buttons */}
          <div className="flex items-center gap-2">
            {currentStudent ? (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>
                    {currentStudent.nama} ({currentStudent.nim})
                  </span>
                </div>
                <button
                  onClick={onStudentLogout}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  title="Keluar Mahasiswa"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowStudentLogin(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-all"
              >
                <UserCircle className="w-4 h-4 text-royal" />
                <span className="hidden sm:inline">
                  Login Mahasiswa (Opsional)
                </span>
                <span className="sm:hidden">Mhs</span>
              </button>
            )}

            <button
              onClick={() => setShowStaffLogin(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Login Petugas</span>
              <span className="sm:hidden">Petugas</span>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex gap-2 bg-slate-50">
          <button
            onClick={() => setActiveTab("katalog")}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
              activeTab === "katalog"
                ? "bg-navy-900 text-white"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            Katalog Buku
          </button>
          <button
            onClick={() => setActiveTab("rekomendasi")}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold ${
              activeTab === "rekomendasi"
                ? "bg-navy-900 text-white"
                : "bg-white text-slate-600 border border-slate-200"
            }`}
          >
            Rekomendasi Lokasi
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        {activeTab === "katalog" ? (
          <section className="animate-fade-in space-y-6">
            {/* Hero Search */}
            <div className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-royal text-white p-6 sm:p-9 shadow-lg relative overflow-hidden">
              <div className="relative z-10 max-w-3xl">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online Public Access Catalog (OPAC) • {books.length} Koleksi
                  Aktif
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2.5">
                  Cari Koleksi & Lokasi Rak Secara Akurat
                </h1>
                <p className="text-slate-100/90 text-sm sm:text-base mb-5 leading-relaxed">
                  Telusuri buku Perpustakaan Nasional RI berdasarkan judul,
                  pengarang, subjek, ISBN, atau nomor panggil DDC. Penempatan rak
                  dioptimalkan menggunakan <strong>K-Means Clustering</strong>.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 bg-white p-2 rounded-2xl shadow-md">
                  <div className="flex-1 flex items-center gap-3 px-3">
                    <Search className="w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari judul, pengarang, subjek, ISBN, atau DDC (mis. 005.1)..."
                      className="w-full py-2.5 text-slate-800 text-sm focus:outline-none placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-navy-900">
                  Daftar Koleksi Perpustakaan
                </h2>
                <p className="text-xs text-slate-500">
                  Menampilkan {filteredBooks.length} dari {books.length} judul
                  buku
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c === "ALL" ? "Semua Kategori" : c}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1.5">
                  {["ALL", "Tersedia", "Dipinjam"].map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                        statusFilter === st
                          ? "bg-navy-900 text-white"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {st === "ALL" ? "Semua" : st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Grid Buku */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredBooks.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div
                    className={`h-36 bg-gradient-to-br ${b.gradient} p-4 text-white flex flex-col justify-between`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded">
                        {b.id}
                      </span>
                      <span className="text-[10px] font-mono bg-black/25 px-2 py-0.5 rounded">
                        DDC {b.ddc}
                      </span>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-white/80">
                        {b.kategori}
                      </div>
                      <div className="font-bold text-sm leading-snug line-clamp-2 mt-0.5">
                        {b.judul}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-navy-900 text-sm line-clamp-1">
                        {b.judul}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {b.pengarang} • {b.tahun}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        {b.status === "Tersedia" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Tersedia
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Dipinjam
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-navy-800 bg-navy-50 px-2 py-0.5 rounded">
                          {b.rak}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleOpenDetail(b)}
                      className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-navy-900 hover:text-white hover:border-navy-900 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      Detail & Lokasi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          /* TAB REKOMENDASI PENEMPATAN */
          <section className="animate-fade-in space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-navy-50 text-royal flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-navy-900">
                  Rekomendasi Penempatan & Panduan Rak
                </h1>
              </div>
              <p className="text-sm text-slate-600 mb-6">
                Pilih judul buku untuk mengetahui kelompok <em>cluster</em>{" "}
                K-Means, rekomendasi zona, nomor rak fisik, lokasi lantai, serta
                panduan langkah demi langkah menemukannya.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Cari atau Pilih Judul Buku
                </label>
                <select
                  value={selectedRecIndex}
                  onChange={(e) => {
                    const idx = Number(e.target.value);
                    setSelectedRecIndex(idx);
                    onLogActivity(
                      `Melihat lokasi ${books[idx].rak} (${books[idx].judul})`
                    );
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  {books.map((b, i) => (
                    <option key={b.id} value={i}>
                      {b.judul} — {b.pengarang} ({b.rak})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {currentRecBook && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-100">
                  <div>
                    <h2 className="text-xl font-extrabold text-navy-900">
                      {currentRecBook.judul}
                    </h2>
                    <p className="text-sm text-slate-500">
                      Pengarang: {currentRecBook.pengarang} • DDC{" "}
                      {currentRecBook.ddc} • ISBN {currentRecBook.isbn}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 w-fit">
                    ID: {currentRecBook.id}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-2xl bg-navy-50 border border-royal/20">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-royal">
                      Cluster K-Means
                    </div>
                    <div className="text-2xl font-extrabold text-navy-900 mt-1">
                      {currentRecBook.clusterName}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {currentRecBook.clusterLabel}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Rekomendasi Zona
                    </div>
                    <div className="text-2xl font-extrabold text-emerald-800 mt-1">
                      {currentRecBook.zona}
                    </div>
                    <div className="text-xs text-emerald-700/80 mt-1">
                      {currentRecBook.zonaDesc}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                      Nomor Rak
                    </div>
                    <div className="text-2xl font-extrabold text-amber-800 mt-1">
                      {currentRecBook.rak}
                    </div>
                    <div className="text-xs text-amber-700/80 mt-1">
                      Kode label rak fisik
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Lokasi Lantai
                    </div>
                    <div className="text-2xl font-extrabold text-slate-800 mt-1">
                      {currentRecBook.lantai}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Gedung Utama Perpusnas
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6">
                  <h3 className="font-bold text-navy-900 text-sm mb-3 flex items-center gap-2">
                    <Signpost className="w-4 h-4 text-royal" /> Panduan
                    Menemukan Buku di Rak
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700">
                    <li>
                      Menuju ke <strong>{currentRecBook.lantai}</strong> Gedung
                      Layanan Perpustakaan Nasional RI.
                    </li>
                    <li>
                      Ikuti papan penunjuk menuju{" "}
                      <strong>
                        {currentRecBook.zona} ({currentRecBook.zonaDesc})
                      </strong>
                      .
                    </li>
                    <li>
                      Periksa label rak dan temukan{" "}
                      <strong>{currentRecBook.rak}</strong>.
                    </li>
                    <li>
                      Ambil buku kode <strong>{currentRecBook.id}</strong> (No.
                      Panggil <strong>{currentRecBook.ddc}</strong>) pada
                      kelompok <strong>{currentRecBook.clusterName}</strong>.
                    </li>
                  </ol>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div>
            &copy; 2026 Perpustakaan Nasional Republik Indonesia — Katalog &
            Lokasi Rak Pintar
          </div>
          <div>
            Prototipe High-Fidelity Tugas Akhir IMK • K-Means Clustering &
            User-Centered Design
          </div>
        </div>
      </footer>

      {/* MODAL DETAIL BUKU */}
      {detailBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                  {detailBook.id}
                </span>
                <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-lg bg-navy-50 text-royal">
                  DDC {detailBook.ddc}
                </span>
              </div>
              <button
                onClick={() => setDetailBook(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-6">
              <div
                className={`w-full sm:w-44 h-60 rounded-xl shrink-0 flex flex-col justify-between p-4 text-white bg-gradient-to-br ${detailBook.gradient} book-cover-shadow`}
              >
                <div className="text-[10px] font-mono bg-white/20 px-2 py-0.5 rounded w-fit">
                  PERPUSNAS RI
                </div>
                <div>
                  <div className="font-bold text-sm leading-tight">
                    {detailBook.judul}
                  </div>
                  <div className="text-xs text-white/80 mt-1">
                    {detailBook.pengarang}
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <div>
                  {detailBook.status === "Tersedia" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Tersedia ({detailBook.eksemplar} Eksemplar)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      Sedang Dipinjam
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-extrabold text-navy-900 leading-snug">
                  {detailBook.judul}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block">Pengarang</span>
                    <span className="font-semibold text-slate-800">
                      {detailBook.pengarang}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Penerbit</span>
                    <span className="font-semibold text-slate-800">
                      {detailBook.penerbit}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">ISBN</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {detailBook.isbn}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">
                      Tahun / Halaman
                    </span>
                    <span className="font-semibold text-slate-800">
                      {detailBook.tahun} • {detailBook.halaman} hlm
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Koleksi kategori {detailBook.kategori} di Perpustakaan
                  Nasional RI. Frekuensi peminjaman tercatat{" "}
                  {detailBook.frekuensi_pinjam} kali/bulan dengan rekomendasi
                  penempatan di {detailBook.zona} ({detailBook.rak}).
                </p>
                <div className="pt-3 flex flex-wrap gap-2.5">
                  <button
                    onClick={() => handleGoToShelf(detailBook)}
                    className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    <MapPin className="w-4 h-4" /> Lihat Panduan Rak
                  </button>
                  <button
                    onClick={() => setDetailBook(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL LOGIN MAHASISWA */}
      {showStudentLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-navy-50 text-royal flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-navy-900 text-lg">
                    Login Mahasiswa
                  </h3>
                  <p className="text-xs text-slate-500">
                    Opsional — tercatat di Panel Petugas
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowStudentLogin(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onStudentLogin(stuForm.nama, stuForm.nim, stuForm.prodi);
                setShowStudentLogin(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={stuForm.nama}
                  onChange={(e) =>
                    setStuForm({ ...stuForm, nama: e.target.value })
                  }
                  placeholder="Contoh: Fadlika Fierli A.S"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  NIM
                </label>
                <input
                  type="text"
                  required
                  value={stuForm.nim}
                  onChange={(e) =>
                    setStuForm({ ...stuForm, nim: e.target.value })
                  }
                  placeholder="Contoh: 25040700015"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Program Studi / Universitas
                </label>
                <input
                  type="text"
                  value={stuForm.prodi}
                  onChange={(e) =>
                    setStuForm({ ...stuForm, prodi: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
              <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-600">Gunakan data contoh</span>
                <button
                  type="button"
                  onClick={() =>
                    setStuForm({
                      nama: "Ramadan Ilman Hakim",
                      nim: "25040700047",
                      prodi: "Teknik Informatika - UMJ",
                    })
                  }
                  className="text-royal font-semibold hover:underline"
                >
                  Isi Otomatis Contoh
                </button>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-royal hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Masuk & Catat Kunjungan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL LOGIN PETUGAS */}
      {showStaffLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-navy-900 text-amber-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-navy-900 text-lg">
                    Login Petugas
                  </h3>
                  <p className="text-xs text-slate-500">
                    Akses Panel K-Means & Pengunjung
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowStaffLogin(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowStaffLogin(false);
                onSwitchToStaff();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={staffForm.username}
                  onChange={(e) =>
                    setStaffForm({ ...staffForm, username: e.target.value })
                  }
                  placeholder="admin"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={staffForm.password}
                  onChange={(e) =>
                    setStaffForm({ ...staffForm, password: e.target.value })
                  }
                  placeholder="password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
              </div>
              <div className="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-slate-600">
                  Demo: <strong>admin</strong> / <strong>password</strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setStaffForm({ username: "admin", password: "password" })
                  }
                  className="text-royal font-semibold hover:underline"
                >
                  Isi Otomatis
                </button>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Masuk ke Dashboard Petugas
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
