import { useState } from "react";
import {
  BookOpen,
  LayoutDashboard,
  Book,
  Cpu,
  LineChart,
  MapPin,
  Users,
  Layers,
  LogOut,
  Menu,
  X,
  Plus,
  Search,
  Play,
  Info,
  CheckCheck,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import {
  GRADIENTS,
  E_RESOURCES_STATS,
  ZONA_RAK_MASTER,
} from "../data/initialData";
import { computeClustering } from "../utils/kmeansEngine";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

const STAFF_TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "databuku", label: "Data Buku", icon: Book },
  { id: "proses", label: "Proses K-Means", icon: Cpu },
  { id: "hasil", label: "Hasil Clustering", icon: LineChart },
  { id: "rekomendasi", label: "Rekomendasi Rak", icon: MapPin },
  { id: "pengunjung", label: "Pengunjung & Login", icon: Users },
  { id: "zonarak", label: "Zona dan Rak", icon: Layers },
];

const TAB_HEADERS = {
  dashboard: [
    "Dashboard Petugas",
    "Ringkasan data buku, hasil K-Means clustering, pengunjung, dan rak",
  ],
  databuku: [
    "Data Buku",
    "Kelola koleksi buku Perpusnas RI sebagai input nyata K-Means Clustering",
  ],
  proses: [
    "Proses K-Means Clustering",
    "Normalisasi Min-Max, iterasi Euclidean, WCSS, dan Silhouette Score",
  ],
  hasil: [
    "Hasil Clustering & Evaluasi Nilai K",
    "Grafik Metode Elbow, Silhouette Score, dan jarak centroid",
  ],
  rekomendasi: [
    "Rekomendasi Penempatan Buku",
    "Pemetaan otomatis aturan IF-THEN ke zona dan nomor rak",
  ],
  pengunjung: [
    "Pengunjung & Login Mahasiswa",
    "Statistik e-Resources Perpusnas RI (2019–2026) & log aktivitas mahasiswa",
  ],
  zonarak: [
    "Zona dan Rak",
    "Master data zona (A, B, C, D), nomor rak, lantai, dan keterangan area",
  ],
};

export default function StaffDashboard({
  books,
  setBooks,
  visitors,
  clusteringHistory,
  setClusteringHistory,
  lastClusteringResult,
  setLastClusteringResult,
  showToast,
  onLogoutToStudent,
}) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // State Data Buku
  const [bookSearch, setBookSearch] = useState("");
  const [bookCatFilter, setBookCatFilter] = useState("ALL");
  const [bookModal, setBookModal] = useState({ open: false, index: -1 });
  const [bookForm, setBookForm] = useState({
    id: "",
    ddc: "005.1",
    judul: "",
    pengarang: "",
    penerbit: "",
    isbn: "978-602-0000-00-0",
    kategori: "Ilmu Komputer",
    tahun: 2025,
    eksemplar: 3,
    frekuensi_pinjam: 25,
    halaman: 350,
  });

  // State Proses K-Means
  const [kValue, setKValue] = useState(4);
  const [attrs, setAttrs] = useState({
    frekuensi_pinjam: true,
    tahun: true,
    halaman: false,
    eksemplar: false,
  });
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [iterStatus, setIterStatus] = useState("-");
  const [logs, setLogs] = useState([
    "[LOG SISTEM K-MEANS]",
    "> Menunggu perintah mulai clustering...",
  ]);

  // State Rekomendasi & Sesuaikan Rak
  const [recSearch, setRecSearch] = useState("");
  const [recClusterFilter, setRecClusterFilter] = useState("ALL");
  const [recZonaFilter, setRecZonaFilter] = useState("ALL");
  const [adjustModal, setAdjustModal] = useState({
    open: false,
    index: -1,
    zona: "Zona A",
    rak: "",
  });

  // State Pengunjung
  const [visitorSearch, setVisitorSearch] = useState("");
  const [visitorStatus, setVisitorStatus] = useState("ALL");

  const onlineVisitorsCount = visitors.filter(
    (v) => v.status === "Online"
  ).length;
  const categories = ["ALL", ...new Set(books.map((b) => b.kategori))];

  // ==================== HANDLER DATA BUKU ====================
  const openAddBook = () => {
    setBookForm({
      id: `BK-${String(books.length + 1).padStart(3, "0")}`,
      ddc: "005.1",
      judul: "",
      pengarang: "",
      penerbit: "",
      isbn: "978-602-0000-00-0",
      kategori: "Ilmu Komputer",
      tahun: 2025,
      eksemplar: 3,
      frekuensi_pinjam: 25,
      halaman: 350,
    });
    setBookModal({ open: true, index: -1 });
  };

  const openEditBook = (idx) => {
    const b = books[idx];
    setBookForm({
      id: b.id,
      ddc: b.ddc,
      judul: b.judul,
      pengarang: b.pengarang,
      penerbit: b.penerbit,
      isbn: b.isbn,
      kategori: b.kategori,
      tahun: b.tahun,
      eksemplar: b.eksemplar,
      frekuensi_pinjam: b.frekuensi_pinjam,
      halaman: b.halaman,
    });
    setBookModal({ open: true, index: idx });
  };

  const handleSaveBook = (e) => {
    e.preventDefault();
    const eks = Number(bookForm.eksemplar);
    const existing = bookModal.index >= 0 ? books[bookModal.index] : null;
    const newBook = {
      ...bookForm,
      tahun: Number(bookForm.tahun),
      eksemplar: eks,
      frekuensi_pinjam: Number(bookForm.frekuensi_pinjam),
      halaman: Number(bookForm.halaman),
      status: eks > 0 ? "Tersedia" : "Dipinjam",
      gradient: existing
        ? existing.gradient
        : GRADIENTS[books.length % GRADIENTS.length],
      zona: existing ? existing.zona : "Zona A",
      zonaDesc: existing ? existing.zonaDesc : "Prioritas",
      rak: existing ? existing.rak : "Rak A-01",
      lantai: existing ? existing.lantai : "Lantai 1",
      cluster: existing ? existing.cluster : 0,
      clusterName: existing ? existing.clusterName : "Cluster 1",
      clusterLabel: existing ? existing.clusterLabel : "Baru",
      jarak_centroid: existing ? existing.jarak_centroid : "0.000",
    };

    if (bookModal.index === -1) {
      setBooks([newBook, ...books]);
      showToast(`Buku "${newBook.judul}" ditambahkan.`);
    } else {
      const updated = [...books];
      updated[bookModal.index] = newBook;
      setBooks(updated);
      showToast(`Buku "${newBook.judul}" diperbarui.`);
    }
    setBookModal({ open: false, index: -1 });
  };

  const handleDeleteBook = (idx) => {
    const target = books[idx];
    setBooks(books.filter((_, i) => i !== idx));
    showToast(`Buku "${target.judul}" dihapus.`, "warning");
  };

  // ==================== HANDLER K-MEANS & CSV ====================
  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const lines = evt.target.result
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        showToast("File CSV tidak valid.", "warning");
        return;
      }
      const start = lines[0].toLowerCase().includes("judul") ? 1 : 0;
      const imported = [];
      for (let i = start; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        if (cols.length >= 2) {
          const eks = parseInt(cols[4], 10) || 2;
          imported.push({
            id: `CSV-${String(i).padStart(3, "0")}`,
            isbn: "978-CSV-DATA",
            ddc: "000",
            judul: cols[0] || `Buku CSV #${i}`,
            pengarang: cols[1] || "Anonim",
            penerbit: "CSV Upload",
            kategori: cols[2] || "Umum",
            tahun: parseInt(cols[3], 10) || 2022,
            eksemplar: eks,
            frekuensi_pinjam:
              parseInt(cols[5], 10) || Math.floor(Math.random() * 45) + 5,
            halaman: parseInt(cols[6], 10) || 300,
            status: eks > 0 ? "Tersedia" : "Dipinjam",
            gradient: GRADIENTS[i % GRADIENTS.length],
            zona: "Zona B",
            zonaDesc: "Umum",
            rak: "Rak B-01",
            lantai: "Lantai 2",
            cluster: 0,
            clusterName: "Cluster 1",
            clusterLabel: "Baru",
            jarak_centroid: "0.000",
          });
        }
      }
      setBooks((prev) => [...prev, ...imported]);
      showToast(`${imported.length} data buku berhasil diimpor dari CSV!`);
    };
    reader.readAsText(file);
  };

  const handleRunKMeans = () => {
    const k = Math.max(2, Math.min(6, Number(kValue) || 4));
    const selectedAttrs = Object.keys(attrs).filter((key) => attrs[key]);
    const finalAttrs =
      selectedAttrs.length > 0 ? selectedAttrs : ["frekuensi_pinjam", "tahun"];

    setIsRunning(true);
    setProgress(0);

    const { updatedBooks, record } = computeClustering(
      books,
      k,
      finalAttrs,
      clusteringHistory.length
    );

    const initialLogs = [
      `[LOG K-MEANS • ${record.id}]`,
      `> Atribut: ${finalAttrs.join(", ")} (${books.length} data)`,
      `> Normalisasi Min-Max [0, 1] selesai.`,
    ];
    setLogs(initialLogs);

    let step = 0;
    const total = record.logs.length;
    const timer = setInterval(() => {
      if (step < total) {
        const currentStepLog = `> ${record.logs[step]}`;
        setLogs((prev) => [...prev, currentStepLog]);
        step++;
        setProgress(Math.round((step / total) * 100));
        setIterStatus(`${step} / ${total}`);
      } else {
        clearInterval(timer);
        setIsRunning(false);
        setBooks(updatedBooks);
        setLastClusteringResult(record);
        setClusteringHistory((prev) => [record, ...prev]);
        setLogs((prev) => [
          ...prev,
          `> ✓ Konvergen! Silhouette=${record.silhouette.toFixed(3)}`,
        ]);
        showToast(
          `K-Means (K=${k}) selesai! Silhouette Score: ${record.silhouette.toFixed(
            3
          )}`
        );
      }
    }, 200);
  };

  // ==================== HANDLER SESUAIKAN RAK ====================
  const handleSaveAdjustRack = () => {
    const floorMap = {
      "Zona A": "Lantai 1",
      "Zona B": "Lantai 2",
      "Zona C": "Lantai 2",
      "Zona D": "Lantai 3",
    };
    const updated = [...books];
    const target = updated[adjustModal.index];
    target.zona = adjustModal.zona;
    target.lantai = floorMap[adjustModal.zona] || "Lantai 2";
    target.rak = adjustModal.rak.trim() || target.rak;
    setBooks(updated);
    setAdjustModal({ ...adjustModal, open: false });
    showToast(
      `Lokasi "${target.judul}" diperbarui ke ${target.zona} (${target.rak}).`
    );
  };

  // ==================== DATA GRAFIK ====================
  const evals = lastClusteringResult?.evalResults || [];
  const elbowData = {
    labels: evals.map((e) => `K = ${e.k}`),
    datasets: [
      {
        label: "WCSS",
        data: evals.map((e) => Number(e.wcss.toFixed(3))),
        borderColor: "#1e3a8a",
        backgroundColor: "rgba(37, 99, 235, 0.12)",
        borderWidth: 2.5,
        pointRadius: 5,
        pointBackgroundColor: "#d97706",
        fill: true,
        tension: 0.25,
      },
    ],
  };

  const silhouetteData = {
    labels: evals.map((e) => `K = ${e.k}`),
    datasets: [
      {
        label: "Silhouette",
        data: evals.map((e) => Number(e.silhouette.toFixed(3))),
        backgroundColor: evals.map((e) =>
          e.k === lastClusteringResult?.k ? "#10b981" : "#94a3b8"
        ),
        borderRadius: 8,
      },
    ],
  };

  const eResourcesChartData = {
    labels: E_RESOURCES_STATS.labels,
    datasets: [
      {
        label: "Jumlah Pengunjung",
        data: E_RESOURCES_STATS.data,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37, 99, 235, 0.12)",
        borderWidth: 3,
        pointRadius: 5,
        pointBackgroundColor: [
          "#1e3a8a",
          "#1e3a8a",
          "#1e3a8a",
          "#1e3a8a",
          "#1e3a8a",
          "#d97706",
          "#10b981",
          "#d97706",
        ],
        fill: true,
        tension: 0.3,
      },
    ],
  };

  // Ringkasan per Cluster
  const clusterGroups = books.reduce((acc, b) => {
    if (!acc[b.clusterName]) {
      acc[b.clusterName] = {
        count: 0,
        sum: 0,
        label: b.clusterLabel,
        zona: b.zona,
      };
    }
    acc[b.clusterName].count++;
    acc[b.clusterName].sum += Number(b.frekuensi_pinjam) || 0;
    return acc;
  }, {});

  const clusterBorders = [
    "border-l-emerald-500",
    "border-l-royal",
    "border-l-amberAccent",
    "border-l-slate-600",
    "border-l-indigo-500",
    "border-l-rose-500",
  ];

  return (
    <div className="min-h-screen flex bg-bgLight">
      {/* Backdrop Mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-navy-900 text-slate-200 flex flex-col transition-transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } shrink-0 shadow-xl`}
      >
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-royal flex items-center justify-center text-amber-300 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="leading-tight overflow-hidden">
            <div className="font-bold text-white text-sm truncate">
              Panel Petugas
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Perpusnas RI • K-Means
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Menu Utama
          </div>
          {STAFF_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  isActive
                    ? "font-semibold bg-royal text-white shadow-sm"
                    : "font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={onLogoutToStudent}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-600 text-white text-sm font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4" /> Logout / Kembali
          </button>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-navy-900 leading-tight">
                {TAB_HEADERS[activeTab][0]}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                {TAB_HEADERS[activeTab][1]}
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="w-8 h-8 rounded-full bg-navy-900 text-amber-400 flex items-center justify-center text-xs font-bold">
              AD
            </div>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-slate-800">
                Admin Pustakawan
              </div>
              <div className="text-[11px] text-slate-500">Perpusnas RI</div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">
          {/* 1. DASHBOARD */}
          {activeTab === "dashboard" && (
            <section className="animate-fade-in space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Total Buku
                    </p>
                    <p className="text-3xl font-extrabold text-navy-900 mt-1">
                      {books.length}
                    </p>
                    <p className="text-xs text-royal font-medium mt-1">
                      Koleksi aktif Perpusnas RI
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-navy-50 text-royal flex items-center justify-center">
                    <Book className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Cluster Aktif (K)
                    </p>
                    <p className="text-3xl font-extrabold text-navy-900 mt-1">
                      {lastClusteringResult?.k || 4}
                    </p>
                    <p className="text-xs text-emerald-600 font-medium mt-1">
                      Silhouette:{" "}
                      {lastClusteringResult
                        ? lastClusteringResult.silhouette.toFixed(3)
                        : "-"}
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <LineChart className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Pengunjung Login
                    </p>
                    <p className="text-3xl font-extrabold text-navy-900 mt-1">
                      {visitors.length}
                    </p>
                    <p className="text-xs text-amberAccent font-medium mt-1">
                      {onlineVisitorsCount} sedang online
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amberAccent flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Total Zona / Rak
                    </p>
                    <p className="text-3xl font-extrabold text-navy-900 mt-1">
                      4 / 12
                    </p>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      Lantai 1 s.d. Lantai 3
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-navy-900">
                      Kelola {books.length} Data Buku
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Tambah, ubah, atau hapus buku sebagai sumber data
                      clustering.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("databuku")}
                    className="w-full py-2.5 rounded-xl border border-royal text-royal hover:bg-navy-50 text-xs font-semibold transition-colors"
                  >
                    Buka Data Buku →
                  </button>
                </div>

                <div className="bg-gradient-to-br from-navy-900 to-royal text-white rounded-2xl p-5 shadow-md flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-bold">Proses K-Means Nyata</h3>
                    <p className="text-xs text-slate-100/90 mt-1">
                      Jalankan iterasi Euclidean, grafik Elbow & Silhouette
                      Score.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("proses")}
                    className="w-full py-2.5 rounded-xl bg-white text-navy-900 hover:bg-slate-100 text-xs font-semibold transition-colors"
                  >
                    Mulai Clustering →
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-navy-900">
                      Pantau Login Mahasiswa
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Lihat grafik tren 2019–2026 & log aktivitas pengunjung.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("pengunjung")}
                    className="w-full py-2.5 rounded-xl border border-amberAccent text-amberAccent hover:bg-amber-50 text-xs font-semibold transition-colors"
                  >
                    Lihat Pengunjung →
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-navy-900">
                    Ringkasan Aktivitas Clustering Terbaru
                  </h3>
                  <button
                    onClick={() => setActiveTab("hasil")}
                    className="text-xs font-semibold text-royal hover:underline"
                  >
                    Lihat Grafik & Detail
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3.5">ID Proses</th>
                        <th className="px-6 py-3.5">Waktu Eksekusi</th>
                        <th className="px-6 py-3.5">Jumlah Data</th>
                        <th className="px-6 py-3.5">Nilai K</th>
                        <th className="px-6 py-3.5">WCSS</th>
                        <th className="px-6 py-3.5">Silhouette</th>
                        <th className="px-6 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clusteringHistory.slice(0, 5).map((h) => (
                        <tr key={h.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5 font-mono font-semibold text-navy-900">
                            {h.id}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {h.time}
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">
                            {h.count} buku
                          </td>
                          <td className="px-6 py-3.5 font-mono">K = {h.k}</td>
                          <td className="px-6 py-3.5 font-mono text-royal">
                            {h.wcss.toFixed(3)}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-emerald-600">
                            {h.silhouette.toFixed(3)}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                              Konvergen ({h.iter} iter)
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 2. DATA BUKU */}
          {activeTab === "databuku" && (
            <section className="animate-fade-in space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row gap-3 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bookSearch}
                      onChange={(e) => setBookSearch(e.target.value)}
                      placeholder="Cari ID, judul, pengarang, ISBN, atau DDC..."
                      className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                    />
                  </div>
                  <select
                    value={bookCatFilter}
                    onChange={(e) => setBookCatFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-royal"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c === "ALL" ? "Semua Kategori" : c}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={openAddBook}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> Tambah Buku
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3.5">ID / DDC</th>
                        <th className="px-4 py-3.5">Judul & ISBN</th>
                        <th className="px-4 py-3.5">Pengarang</th>
                        <th className="px-4 py-3.5">Kategori</th>
                        <th className="px-4 py-3.5">Tahun</th>
                        <th className="px-4 py-3.5">Pinjam/Bln</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {books
                        .map((b, idx) => ({ b, idx }))
                        .filter(({ b }) => {
                          const q = bookSearch.toLowerCase();
                          return (
                            (b.id.toLowerCase().includes(q) ||
                              b.judul.toLowerCase().includes(q) ||
                              b.pengarang.toLowerCase().includes(q) ||
                              b.isbn.toLowerCase().includes(q) ||
                              b.ddc.toLowerCase().includes(q)) &&
                            (bookCatFilter === "ALL" ||
                              b.kategori === bookCatFilter)
                          );
                        })
                        .map(({ b, idx }) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-mono text-xs">
                              <div className="font-bold text-navy-900">
                                {b.id}
                              </div>
                              <div className="text-slate-400">DDC {b.ddc}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900 line-clamp-1">
                                {b.judul}
                              </div>
                              <div className="text-xs font-mono text-slate-400">
                                {b.isbn}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-slate-600 text-xs">
                              {b.pengarang}
                            </td>
                            <td className="px-4 py-3 text-slate-600 text-xs">
                              {b.kategori}
                            </td>
                            <td className="px-4 py-3 text-slate-600">
                              {b.tahun}
                            </td>
                            <td className="px-4 py-3 font-semibold text-navy-900">
                              {b.frekuensi_pinjam}x
                            </td>
                            <td className="px-4 py-3">
                              {b.status === "Tersedia" ? (
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                  Tersedia
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                                  Dipinjam
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                              <button
                                onClick={() => openEditBook(idx)}
                                className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteBook(idx)}
                                className="px-2.5 py-1 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                              >
                                Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 3. PROSES K-MEANS */}
          {activeTab === "proses" && (
            <section className="animate-fade-in space-y-6">
              <div className="bg-navy-50 border border-royal/20 rounded-2xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-royal mt-0.5 shrink-0" />
                <p className="text-xs sm:text-sm text-navy-900 leading-relaxed">
                  <strong>Mesin K-Means Clustering Nyata:</strong> Menjalankan{" "}
                  <em>Min-Max Normalization</em> [0,1], inisialisasi centroid,
                  iterasi jarak <em>Euclidean</em> hingga konvergen, serta
                  perhitungan <strong>WCSS (Elbow)</strong> dan{" "}
                  <strong>Silhouette Coefficient</strong> untuk K = 2..6.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-5">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-navy-900">
                      1. Pilih Sumber Data
                    </h3>
                    <div className="space-y-3">
                      <label className="flex items-start gap-3 p-4 rounded-xl border border-royal bg-navy-50/40 cursor-pointer">
                        <input
                          type="radio"
                          name="datasetSrc"
                          defaultChecked
                          className="mt-1 accent-royal"
                        />
                        <div>
                          <div className="text-sm font-semibold text-navy-900">
                            Gunakan Dataset Aktif Perpusnas RI
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {books.length} judul buku siap dikelompokkan.
                          </div>
                        </div>
                      </label>

                      <div className="p-4 rounded-xl border border-slate-200 hover:bg-slate-50">
                        <div className="text-sm font-semibold text-slate-800">
                          Unggah File Dataset Baru (.CSV)
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 mb-2">
                          Format kolom:{" "}
                          <code>
                            judul,pengarang,kategori,tahun,eksemplar,frekuensi,halaman
                          </code>
                        </p>
                        <input
                          type="file"
                          accept=".csv"
                          onChange={handleCSVUpload}
                          className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-navy-50 file:text-royal hover:file:bg-blue-100 cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <p className="text-sm font-semibold text-slate-800 mb-2.5">
                        Pilih Atribut Numerik Clustering:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          {
                            key: "frekuensi_pinjam",
                            label: "Frekuensi Peminjaman",
                          },
                          { key: "tahun", label: "Tahun Terbit" },
                          { key: "halaman", label: "Jumlah Halaman" },
                          { key: "eksemplar", label: "Jumlah Eksemplar" },
                        ].map((item) => (
                          <label
                            key={item.key}
                            className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={attrs[item.key]}
                              onChange={(e) =>
                                setAttrs({
                                  ...attrs,
                                  [item.key]: e.target.checked,
                                })
                              }
                              className="accent-royal w-4 h-4 rounded"
                            />
                            {item.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                    <h3 className="font-bold text-navy-900">
                      2. Parameter Nilai K
                    </h3>
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                      <div className="w-full sm:w-44">
                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
                          Jumlah Cluster (2 – 6)
                        </label>
                        <input
                          type="number"
                          min={2}
                          max={6}
                          value={kValue}
                          onChange={(e) => setKValue(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-lg font-bold text-navy-900 focus:outline-none focus:ring-2 focus:ring-royal"
                        />
                      </div>
                      <button
                        disabled={isRunning}
                        onClick={handleRunKMeans}
                        className="flex-1 py-3 px-6 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" /> Mulai K-Means Clustering
                      </button>
                    </div>
                  </div>
                </div>

                {/* Panel Progress & Log */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    <h3 className="font-bold text-navy-900">
                      Progress & Log Iterasi
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Status</span>
                        <span
                          className={`font-semibold ${
                            isRunning
                              ? "text-amberAccent"
                              : progress === 100
                              ? "text-emerald-600"
                              : "text-royal"
                          }`}
                        >
                          {isRunning
                            ? "Menghitung..."
                            : progress === 100
                            ? "Selesai (Konvergen)"
                            : "Siap"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Nilai K</span>
                        <span className="font-semibold text-slate-800">
                          {kValue} Cluster
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Iterasi</span>
                        <span className="font-mono font-semibold text-slate-800">
                          {iterStatus}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">WCSS Akhir</span>
                        <span className="font-mono font-semibold text-royal">
                          {lastClusteringResult
                            ? lastClusteringResult.wcss.toFixed(3)
                            : "-"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Silhouette</span>
                        <span className="font-mono font-semibold text-emerald-600">
                          {lastClusteringResult
                            ? lastClusteringResult.silhouette.toFixed(3)
                            : "-"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-royal transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="text-xs text-slate-500 mt-1 text-right font-medium">
                        {progress}%
                      </div>
                    </div>
                    <div className="h-60 overflow-y-auto rounded-xl bg-navy-950 text-emerald-300 font-mono text-[11px] p-3.5 leading-relaxed space-y-1">
                      {logs.map((line, i) => (
                        <div
                          key={i}
                          className={
                            i === 0
                              ? "text-slate-400"
                              : line.includes("Konvergen")
                              ? "text-white font-bold"
                              : ""
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab("hasil")}
                    className="w-full py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    Lihat Hasil & Grafik Elbow →
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* 4. HASIL CLUSTERING */}
          {activeTab === "hasil" && (
            <section className="animate-fade-in space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    Nilai K
                  </div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-1">
                    {lastClusteringResult?.k || 4}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    Total Iterasi
                  </div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-1">
                    {lastClusteringResult?.iter || "-"}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    WCSS Akhir
                  </div>
                  <div className="text-2xl font-extrabold text-royal mt-1">
                    {lastClusteringResult
                      ? lastClusteringResult.wcss.toFixed(3)
                      : "-"}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    Silhouette Score
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                    {lastClusteringResult
                      ? lastClusteringResult.silhouette.toFixed(3)
                      : "-"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="font-bold text-navy-900 text-sm mb-1">
                    Grafik Metode Elbow (WCSS vs K)
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Menentukan titik tekuk optimal jumlah cluster.
                  </p>
                  <div className="h-64">
                    <Line
                      data={elbowData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true } },
                      }}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="font-bold text-navy-900 text-sm mb-1">
                    Grafik Silhouette Score vs K (2..6)
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Nilai mendekati 1 menandakan kualitas pemisahan cluster yang
                    baik.
                  </p>
                  <div className="h-64">
                    <Bar
                      data={silhouetteData}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { min: 0, max: 1 } },
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {Object.keys(clusterGroups)
                  .sort()
                  .map((key, i) => {
                    const g = clusterGroups[key];
                    return (
                      <div
                        key={key}
                        className={`bg-white rounded-2xl border border-slate-200 border-l-4 ${
                          clusterBorders[i % clusterBorders.length]
                        } p-4 shadow-sm`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-bold text-navy-900">{key}</h4>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {g.count} buku
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-royal">
                          {g.label}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          Rata-rata pinjam:{" "}
                          <strong>{(g.sum / g.count).toFixed(1)}x/bln</strong> •
                          → {g.zona}
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-navy-900">
                    Tabel Jarak Euclidean Tiap Buku ke Centroid
                  </h3>
                  <button
                    onClick={() => setActiveTab("rekomendasi")}
                    className="text-xs font-semibold text-royal hover:underline"
                  >
                    Lanjut ke Rekomendasi Rak →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3.5">ID</th>
                        <th className="px-5 py-3.5">Judul Buku</th>
                        <th className="px-5 py-3.5">Frekuensi</th>
                        <th className="px-5 py-3.5">Tahun</th>
                        <th className="px-5 py-3.5">Jarak Centroid</th>
                        <th className="px-5 py-3.5">Cluster</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {books.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs font-semibold text-navy-900">
                            {b.id}
                          </td>
                          <td className="px-5 py-3 font-semibold text-slate-900">
                            {b.judul}
                          </td>
                          <td className="px-5 py-3 text-slate-700">
                            {b.frekuensi_pinjam}x/bln
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {b.tahun}
                          </td>
                          <td className="px-5 py-3 font-mono text-royal">
                            {b.jarak_centroid}
                          </td>
                          <td className="px-5 py-3">
                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-navy-50 text-navy-900">
                              {b.clusterName}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 5. REKOMENDASI RAK */}
          {activeTab === "rekomendasi" && (
            <section className="animate-fade-in space-y-5">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs sm:text-sm text-amber-900">
                  <strong>Aturan IF-THEN:</strong> Cluster frekuensi tinggi
                  diarahkan ke <strong>Zona A / B</strong> (mudah dijangkau),
                  sedang ke <strong>Zona C</strong>, dan rendah ke{" "}
                  <strong>Zona D</strong> (belakang/khusus).
                </div>
                <button
                  onClick={() =>
                    showToast(
                      "Seluruh rekomendasi penempatan telah sinkron dengan Katalog Mahasiswa!"
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-royal hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shrink-0 transition-colors flex items-center gap-1.5"
                >
                  <CheckCheck className="w-4 h-4" /> Terapkan ke Katalog
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={recSearch}
                  onChange={(e) => setRecSearch(e.target.value)}
                  placeholder="Cari judul buku..."
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                />
                <select
                  value={recClusterFilter}
                  onChange={(e) => setRecClusterFilter(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  <option value="ALL">Semua Cluster</option>
                  {[...new Set(books.map((b) => b.clusterName))]
                    .sort()
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
                <select
                  value={recZonaFilter}
                  onChange={(e) => setRecZonaFilter(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-royal"
                >
                  <option value="ALL">Semua Zona</option>
                  <option value="Zona A">Zona A</option>
                  <option value="Zona B">Zona B</option>
                  <option value="Zona C">Zona C</option>
                  <option value="Zona D">Zona D</option>
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3.5">Judul Buku</th>
                        <th className="px-5 py-3.5">Cluster (Label)</th>
                        <th className="px-5 py-3.5">Rekomendasi Zona</th>
                        <th className="px-5 py-3.5">Nomor Rak</th>
                        <th className="px-5 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {books
                        .map((b, idx) => ({ b, idx }))
                        .filter(
                          ({ b }) =>
                            b.judul
                              .toLowerCase()
                              .includes(recSearch.toLowerCase()) &&
                            (recClusterFilter === "ALL" ||
                              b.clusterName === recClusterFilter) &&
                            (recZonaFilter === "ALL" || b.zona === recZonaFilter)
                        )
                        .map(({ b, idx }) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="px-5 py-3.5">
                              <div className="font-semibold text-navy-900">
                                {b.judul}
                              </div>
                              <div className="text-xs text-slate-400">
                                DDC {b.ddc} • {b.frekuensi_pinjam}x/bln
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-navy-50 text-navy-900">
                                {b.clusterName}
                              </span>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {b.clusterLabel}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 font-medium">
                              {b.zona}{" "}
                              <span className="text-xs text-slate-400">
                                ({b.lantai})
                              </span>
                            </td>
                            <td className="px-5 py-3.5 font-mono font-bold text-navy-900">
                              {b.rak}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <button
                                onClick={() =>
                                  setAdjustModal({
                                    open: true,
                                    index: idx,
                                    zona: b.zona,
                                    rak: b.rak,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                              >
                                Sesuaikan Rak
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 6. PENGUNJUNG & LOGIN */}
          {activeTab === "pengunjung" && (
            <section className="animate-fade-in space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    Total Log Login
                  </div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-1">
                    {visitors.length}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Mahasiswa terdaftar sesi
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    Sedang Online
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                    {onlineVisitorsCount}
                  </div>
                  <div className="text-[11px] text-emerald-600 mt-0.5">
                    Aktif di katalog web
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    e-Resources 2025
                  </div>
                  <div className="text-2xl font-extrabold text-royal mt-1">
                    351.058
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Naik +28,4% dari 2024
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div className="text-xs text-slate-500 font-semibold uppercase">
                    e-Resources 2026
                  </div>
                  <div className="text-2xl font-extrabold text-amberAccent mt-1">
                    160.272
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Data parsial sementara
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-bold text-navy-900">
                      Tren Pengunjung e-Resources Perpusnas RI (2019–2026)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Sumber: Statistik e-Resources Perpusnas RI (data Tabel 1.1
                      Tugas Akhir).
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amberAccent border border-amber-200 w-fit">
                    2026: Data Parsial
                  </span>
                </div>
                <div className="h-72">
                  <Line
                    data={eResourcesChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: { y: { beginAtZero: true } },
                    }}
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="font-bold text-navy-900">
                    Riwayat Login & Kunjungan Mahasiswa
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={visitorSearch}
                      onChange={(e) => setVisitorSearch(e.target.value)}
                      placeholder="Cari nama, NIM, atau prodi..."
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-royal"
                    />
                    <select
                      value={visitorStatus}
                      onChange={(e) => setVisitorStatus(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-royal"
                    >
                      <option value="ALL">Semua Status</option>
                      <option value="Online">Online</option>
                      <option value="Selesai">Selesai</option>
                    </select>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3.5">Nama Mahasiswa</th>
                        <th className="px-5 py-3.5">NIM</th>
                        <th className="px-5 py-3.5">
                          Program Studi / Universitas
                        </th>
                        <th className="px-5 py-3.5">Waktu Login</th>
                        <th className="px-5 py-3.5">Aktivitas Terakhir</th>
                        <th className="px-5 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {visitors
                        .filter((v) => {
                          const q = visitorSearch.toLowerCase();
                          return (
                            (v.nama.toLowerCase().includes(q) ||
                              v.nim.toLowerCase().includes(q) ||
                              v.prodi.toLowerCase().includes(q)) &&
                            (visitorStatus === "ALL" ||
                              v.status === visitorStatus)
                          );
                        })
                        .map((v, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="px-5 py-3.5 font-semibold text-navy-900">
                              {v.nama}
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-700">
                              {v.nim}
                            </td>
                            <td className="px-5 py-3.5 text-slate-600 text-xs">
                              {v.prodi}
                            </td>
                            <td className="px-5 py-3.5 text-slate-500 text-xs">
                              {v.waktu_login}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 text-xs">
                              {v.aktivitas_terakhir}
                            </td>
                            <td className="px-5 py-3.5">
                              {v.status === "Online" ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Online
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                                  Selesai
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 7. ZONA DAN RAK */}
          {activeTab === "zonarak" && (
            <section className="animate-fade-in space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h3 className="font-bold text-navy-900">
                    Master Data Zona & Rak Perpustakaan Nasional RI
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-3.5">Nama Zona</th>
                        <th className="px-6 py-3.5">Nomor Rak</th>
                        <th className="px-6 py-3.5">Lokasi Lantai</th>
                        <th className="px-6 py-3.5">Keterangan Area</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ZONA_RAK_MASTER.map((z) => (
                        <tr key={z.rak} className="hover:bg-slate-50">
                          <td className="px-6 py-3.5 font-bold text-navy-900">
                            {z.zona}
                          </td>
                          <td className="px-6 py-3.5 font-mono font-semibold text-slate-800">
                            {z.rak}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {z.lantai}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {z.desc}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* MODAL TAMBAH/EDIT BUKU */}
      {bookModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-navy-900 text-lg">
                {bookModal.index === -1
                  ? "Tambah Data Buku"
                  : "Edit Data Buku"}
              </h3>
              <button
                onClick={() => setBookModal({ open: false, index: -1 })}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveBook} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ID Buku
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.id}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, id: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    No. Panggil / DDC
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.ddc}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, ddc: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Judul Buku
                </label>
                <input
                  type="text"
                  required
                  value={bookForm.judul}
                  onChange={(e) =>
                    setBookForm({ ...bookForm, judul: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Pengarang
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.pengarang}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, pengarang: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Penerbit
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.penerbit}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, penerbit: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ISBN
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.isbn}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, isbn: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kategori
                  </label>
                  <input
                    type="text"
                    required
                    value={bookForm.kategori}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, kategori: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tahun
                  </label>
                  <input
                    type="number"
                    required
                    value={bookForm.tahun}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, tahun: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Eksemplar
                  </label>
                  <input
                    type="number"
                    required
                    value={bookForm.eksemplar}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, eksemplar: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Pinjam/Bln
                  </label>
                  <input
                    type="number"
                    required
                    value={bookForm.frekuensi_pinjam}
                    onChange={(e) =>
                      setBookForm({
                        ...bookForm,
                        frekuensi_pinjam: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Halaman
                  </label>
                  <input
                    type="number"
                    required
                    value={bookForm.halaman}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, halaman: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBookModal({ open: false, index: -1 })}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL SESUAIKAN RAK */}
      {adjustModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-navy-900 text-lg">
                Sesuaikan Lokasi Rak
              </h3>
              <button
                onClick={() =>
                  setAdjustModal({ ...adjustModal, open: false })
                }
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm font-semibold text-slate-700 mb-4">
              Buku: {books[adjustModal.index]?.judul}
            </p>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pilih Zona
                </label>
                <select
                  value={adjustModal.zona}
                  onChange={(e) =>
                    setAdjustModal({ ...adjustModal, zona: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                >
                  <option value="Zona A">
                    Zona A — Lantai 1 (Prioritas / Populer)
                  </option>
                  <option value="Zona B">
                    Zona B — Lantai 2 (Umum / Frekuensi Tinggi-Sedang)
                  </option>
                  <option value="Zona C">
                    Zona C — Lantai 2 (Akademik / Frekuensi Sedang)
                  </option>
                  <option value="Zona D">
                    Zona D — Lantai 3 (Koleksi Khusus / Rendah)
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nomor Rak
                </label>
                <input
                  type="text"
                  value={adjustModal.rak}
                  onChange={(e) =>
                    setAdjustModal({ ...adjustModal, rak: e.target.value })
                  }
                  placeholder="Contoh: Rak B-02"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300"
                />
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  onClick={() =>
                    setAdjustModal({ ...adjustModal, open: false })
                  }
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveAdjustRack}
                  className="px-5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold"
                >
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
