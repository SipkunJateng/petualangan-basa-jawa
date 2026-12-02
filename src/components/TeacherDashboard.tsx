import React, { useState, useEffect } from 'react';
import { GameScoreResult } from '../types/game';
import { 
  fetchAllResults, 
  clearLocalResults, 
  deleteLocalResult,
  restoreMockData,
  SUPABASE_SQL_SCHEMA, 
  isSupabaseConfigured, 
  SUPABASE_URL 
} from '../config/supabase';
import { 
  ArrowLeft, Search, RefreshCw, Download, Database, CheckCircle2, 
  AlertTriangle, Eye, Trash2, Code2, Users, Award, Clock
} from 'lucide-react';
import { sound } from '../utils/audio';

interface TeacherDashboardProps {
  onBackToMenu: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onBackToMenu }) => {
  const [results, setResults] = useState<GameScoreResult[]>([]);
  const [source, setSource] = useState<'supabase' | 'local'>('local');
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'date_desc' | 'score_desc' | 'score_asc'>('date_desc');

  // Detail Modal & Action Modals
  const [selectedStudent, setSelectedStudent] = useState<GameScoreResult | null>(null);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchAllResults();
    setResults(data.results);
    setSource(data.source);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteRow = (e: React.MouseEvent, item: GameScoreResult) => {
    e.stopPropagation();
    sound.playClick();
    if (item.id) {
      deleteLocalResult(item.id);
    }
    setResults((prev) => prev.filter((r) => r.id !== item.id));
    setActionFeedback(`Catatan ${item.nama} berhasil dihapus.`);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleConfirmReset = () => {
    sound.playClick();
    clearLocalResults();
    setResults([]);
    setShowResetConfirmModal(false);
    setActionFeedback('Semua data lokal berhasil direset dan dikosongkan!');
    setTimeout(() => setActionFeedback(null), 3500);
  };

  // Filtered and sorted data
  const filteredResults = results
    .filter((r) => {
      const matchName = r.nama.toLowerCase().includes(searchQuery.toLowerCase());
      const matchClass = classFilter === 'ALL' || r.kelas === classFilter;
      return matchName && matchClass;
    })
    .sort((a, b) => {
      if (sortBy === 'score_desc') return b.skor - a.skor;
      if (sortBy === 'score_asc') return a.skor - b.skor;
      return new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime();
    });

  // Unique classes for filter dropdown
  const uniqueClasses = Array.from(new Set(results.map((r) => r.kelas))).filter(Boolean);

  // Export CSV
  const handleExportCSV = () => {
    sound.playClick();
    if (filteredResults.length === 0) return;

    const headers = ['Nama', 'Kelas', 'No. Absen', 'Skor', 'Nilai Akhir', 'Jumlah Misi', 'Jawaban Benar', 'Jawaban Salah', 'Waktu Bermain', 'Tanggal'];
    const rows = filteredResults.map((r) => [
      `"${r.nama}"`,
      `"${r.kelas}"`,
      r.nomor_absen,
      r.skor,
      `"${r.nilai_akhir}"`,
      r.jumlah_misi,
      r.jawaban_benar,
      r.jawaban_salah,
      `"${r.waktu_bermain}"`,
      `"${new Date(r.tanggal).toLocaleDateString('id-ID')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap_hasil_basa_jawa_3d_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Stats calculation
  const totalStudents = results.length;
  const avgScore = totalStudents > 0 ? Math.round(results.reduce((acc, c) => acc + c.skor, 0) / totalStudents) : 0;
  const highestScore = totalStudents > 0 ? Math.max(...results.map((r) => r.skor)) : 0;

  return (
    <div className="fixed inset-0 z-40 bg-slate-950 text-slate-100 flex flex-col font-sans overflow-y-auto select-text">
      {/* Top Bar Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              sound.playClick();
              onBackToMenu();
            }}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            aria-label="Kembali ke Menu"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Dashboard Evaluasi Guru</h1>
            <p className="text-xs text-slate-400">
              Rekapitulasi Hasil Asesmen Basa Jawa — Sekolah, Omah, lan Pasar Tradisional
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Supabase Status Indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Penyimpanan:</span>
            <span className="font-semibold text-white">
              {source === 'supabase' ? 'Supabase Cloud' : 'Browser Database'}
            </span>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              setShowSqlModal(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Skema SQL Supabase</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 sm:p-8 pb-24 space-y-6">
        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Siswa Bermain
              </span>
              <div className="text-2xl font-black font-mono tabular-nums text-white mt-1">
                {totalStudents} <span className="text-sm font-sans font-normal text-slate-400">Siswa</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Rata-rata Skor
              </span>
              <div className="text-2xl font-black font-mono tabular-nums text-amber-400 mt-1">
                {avgScore} <span className="text-sm font-sans font-normal text-slate-400">Poin</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Skor Tertinggi
              </span>
              <div className="text-2xl font-black font-mono tabular-nums text-emerald-400 mt-1">
                {highestScore} <span className="text-sm font-sans font-normal text-slate-400">Poin</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Action Controls & Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900 border border-slate-800">
          {/* Search box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama siswa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Filters and Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Class filter */}
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">Semua Kelas</option>
              {uniqueClasses.map((cls) => (
                <option key={cls} value={cls}>
                  Kelas {cls}
                </option>
              ))}
            </select>

            {/* Sort filter */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="date_desc">Tanggal Terbaru</option>
              <option value="score_desc">Skor Tertinggi</option>
              <option value="score_asc">Skor Terendah</option>
            </select>

            {/* Refresh */}
            <button
              onClick={() => {
                sound.playClick();
                loadData();
              }}
              title="Refresh Data"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Export CSV */}
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-sm shadow-emerald-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-950/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Nama Siswa</th>
                  <th className="px-4 py-4">Kelas</th>
                  <th className="px-4 py-4 font-mono text-center">Absen</th>
                  <th className="px-4 py-4 font-mono text-right">Skor</th>
                  <th className="px-6 py-4">Nilai Akhir</th>
                  <th className="px-4 py-4 text-center">Misi</th>
                  <th className="px-4 py-4 font-mono text-center">Waktu</th>
                  <th className="px-6 py-4">Tanggal</th>
                  <th className="px-4 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-14 text-center">
                      <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-400">
                          <Users className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-200">
                            {loading ? 'Memuat data siswa...' : results.length === 0 ? 'Data Lokal Masih Kosong' : 'Tidak Ada Data Sesuai Filter'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {results.length === 0 
                              ? 'Riwayat evaluasi akan otomatis tercatat setiap kali siswa menyelesaikan permainan.'
                              : 'Coba ubah kata kunci pencarian atau filter kelas.'}
                          </p>
                        </div>
                        {results.length === 0 && !loading && (
                          <button
                            onClick={() => {
                              sound.playClick();
                              const restored = restoreMockData();
                              setResults(restored);
                              setActionFeedback('Data contoh guru berhasil dimuat!');
                              setTimeout(() => setActionFeedback(null), 3000);
                            }}
                            className="mt-2 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 hover:text-white transition-colors cursor-pointer flex items-center gap-2"
                          >
                            <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Muat Data Contoh Guru</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((r, index) => (
                    <tr
                      key={r.id || index}
                      className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                      onClick={() => setSelectedStudent(r)}
                    >
                      <td className="px-6 py-4 font-medium text-white flex items-center gap-2">
                        <span>{r.nama}</span>
                      </td>
                      <td className="px-4 py-4 text-emerald-400 font-medium">{r.kelas}</td>
                      <td className="px-4 py-4 font-mono text-center tabular-nums text-slate-300">
                        {r.nomor_absen}
                      </td>
                      <td className="px-4 py-4 font-mono text-right font-bold text-amber-400 tabular-nums">
                        {r.skor}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-200">{r.nilai_akhir}</td>
                      <td className="px-4 py-4 text-center text-xs text-slate-400">
                        {r.jumlah_misi} Area
                      </td>
                      <td className="px-4 py-4 font-mono text-center text-xs tabular-nums text-slate-400">
                        {r.waktu_bermain}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">
                        {new Date(r.tanggal).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </td>
                      <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedStudent(r)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                            title="Lihat Detail Siswa"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteRow(e, r)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                            title="Hapus Catatan Ini"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clear Data Helper & Notification */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 pt-2">
          <span>Menampilkan {filteredResults.length} dari {totalStudents} catatan</span>
          <div className="flex items-center gap-3">
            {results.length > 0 && (
              <button
                onClick={() => {
                  sound.playClick();
                  setShowResetConfirmModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/40 border border-rose-900/60 hover:bg-rose-900/60 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reset Data Lokal</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Floating Action Feedback Toast */}
      {actionFeedback && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-900 border border-emerald-500/50 text-emerald-300 text-xs font-semibold shadow-2xl animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{actionFeedback}</span>
        </div>
      )}

      {/* Modal: Confirmation Reset Data Lokal */}
      {showResetConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-2xl relative">
            <div className="w-12 h-12 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-400 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-white mb-2">Kosongkan Riwayat Lokal?</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Semua catatan hasil evaluasi siswa yang tersimpan di penyimpanan lokal peramban ini akan dihapus bersih. Data yang tersimpan di cloud Supabase (jika ada) tidak terpengaruh.
            </p>

            <div className="flex gap-2.5">
              <button
                onClick={() => setShowResetConfirmModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmReset}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md shadow-rose-900/30 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Ya, Kosongkan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Student Detail */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <h3 className="text-xl font-bold text-white mb-1">Rincian Evaluasi Siswa</h3>
            <p className="text-xs text-slate-400 mb-6">
              Dicatat pada {new Date(selectedStudent.tanggal).toLocaleString('id-ID')}
            </p>

            <div className="space-y-4 mb-6">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-sm font-bold text-white">{selectedStudent.nama}</div>
                <div className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                  <span>Kelas: {selectedStudent.kelas}</span>
                  <span aria-hidden="true">·</span>
                  <span>No. Absen: {selectedStudent.nomor_absen}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-semibold text-slate-500">Skor Akhir</span>
                  <div className="text-2xl font-black font-mono text-amber-400 tabular-nums mt-0.5">
                    {selectedStudent.skor}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-semibold text-slate-500">Nilai</span>
                  <div className="text-sm font-bold text-emerald-400 mt-1 truncate">
                    {selectedStudent.nilai_akhir}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Jawaban Benar (Kuis & Pasar):</span>
                  <span className="font-mono font-bold text-emerald-400">{selectedStudent.jawaban_benar}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Jawaban Kurang Tepat:</span>
                  <span className="font-mono font-bold text-rose-400">{selectedStudent.jawaban_salah}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Durasi Bermain:</span>
                  <span className="font-mono text-slate-200">{selectedStudent.waktu_bermain}</span>
                </div>
              </div>

              {selectedStudent.catatan && (
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/60 text-xs text-emerald-300">
                  <strong>Catatan Perkembangan:</strong> {selectedStudent.catatan}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (selectedStudent.id) {
                    deleteLocalResult(selectedStudent.id);
                    setResults((prev) => prev.filter((r) => r.id !== selectedStudent.id));
                  }
                  setSelectedStudent(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-950/60 border border-rose-800/80 hover:bg-rose-900 text-rose-300 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Data</span>
              </button>
              <button
                onClick={() => setSelectedStudent(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Supabase SQL Setup */}
      {showSqlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative max-h-[90vh] flex flex-col">
            <h3 className="text-xl font-bold text-white mb-1">Konfigurasi Database Supabase</h3>
            <p className="text-xs text-slate-400 mb-4">
              Jalankan query SQL berikut di menu SQL Editor pada Dashboard Supabase Anda:
            </p>

            <div className="flex-1 overflow-auto bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-emerald-400 mb-4 selection:bg-emerald-500 selection:text-slate-950">
              <pre className="whitespace-pre-wrap">{SUPABASE_SQL_SCHEMA}</pre>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-slate-400">
                Variabel: VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
                  setCopiedSql(true);
                  setTimeout(() => setCopiedSql(false), 2200);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                {copiedSql ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Query Tersalin!</span>
                  </>
                ) : (
                  <span>Salin Query SQL</span>
                )}
              </button>
              <button
                onClick={() => setShowSqlModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
