import { useState, useEffect } from "react";
import { INITIAL_BOOKS, INITIAL_VISITORS } from "./data/initialData";
import { computeClustering } from "./utils/kmeansEngine";
import StudentPortal from "./pages/StudentPortal";
import StaffDashboard from "./pages/StaffDashboard";

export default function App() {
  const [mode, setMode] = useState("student"); // 'student' | 'staff'
  const [books, setBooks] = useState(INITIAL_BOOKS);
  const [visitors, setVisitors] = useState(INITIAL_VISITORS);
  const [currentStudent, setCurrentStudent] = useState(null);
  const [clusteringHistory, setClusteringHistory] = useState([]);
  const [lastClusteringResult, setLastClusteringResult] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Fungsi notifikasi toast
  const showToast = (msg, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // Jalankan K-Means awal saat pertama kali load (K=4)
  useEffect(() => {
    const { updatedBooks, record } = computeClustering(
      INITIAL_BOOKS,
      4,
      ["frekuensi_pinjam", "tahun"],
      0
    );
    setBooks(updatedBooks);
    setLastClusteringResult(record);
    setClusteringHistory([record]);
  }, []);

  // Login & Logout Mahasiswa
  const handleStudentLogin = (nama, nim, prodi) => {
    const waktu = new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    setCurrentStudent({ nama, nim, prodi });
    setVisitors((prev) => [
      {
        nama,
        nim,
        prodi: prodi || "Mahasiswa Umum",
        waktu_login: waktu,
        aktivitas_terakhir: "Baru saja login ke Katalog Buku",
        status: "Online",
      },
      ...prev,
    ]);
    showToast(`Selamat datang, ${nama}! Kunjungan tercatat di Panel Petugas.`);
  };

  const handleStudentLogout = () => {
    if (currentStudent) {
      setVisitors((prev) =>
        prev.map((v) =>
          v.nim === currentStudent.nim && v.status === "Online"
            ? { ...v, status: "Selesai" }
            : v
        )
      );
    }
    setCurrentStudent(null);
    showToast("Sesi mahasiswa selesai.");
  };

  const logStudentActivity = (text) => {
    if (!currentStudent) return;
    setVisitors((prev) =>
      prev.map((v) =>
        v.nim === currentStudent.nim && v.status === "Online"
          ? { ...v, aktivitas_terakhir: text }
          : v
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => {
          const bg =
            t.type === "success"
              ? "bg-emerald-600"
              : t.type === "warning"
              ? "bg-amber-600"
              : "bg-navy-900";
          return (
            <div
              key={t.id}
              className={`${bg} text-white px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium pointer-events-auto animate-fade-in`}
            >
              {t.msg}
            </div>
          );
        })}
      </div>

      {/* Mode Switcher */}
      {mode === "student" ? (
        <StudentPortal
          books={books}
          currentStudent={currentStudent}
          onStudentLogin={handleStudentLogin}
          onStudentLogout={handleStudentLogout}
          onLogActivity={logStudentActivity}
          onSwitchToStaff={() => {
            setMode("staff");
            showToast("Berhasil masuk ke Panel Petugas Perpusnas RI.");
          }}
        />
      ) : (
        <StaffDashboard
          books={books}
          setBooks={setBooks}
          visitors={visitors}
          clusteringHistory={clusteringHistory}
          setClusteringHistory={setClusteringHistory}
          lastClusteringResult={lastClusteringResult}
          setLastClusteringResult={setLastClusteringResult}
          showToast={showToast}
          onLogoutToStudent={() => setMode("student")}
        />
      )}
    </div>
  );
}
