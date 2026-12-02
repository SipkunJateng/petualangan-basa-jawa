import React, { useEffect, useState } from 'react';
import { GameScoreResult, StudentProfile } from '../types/game';
import { saveGameResult } from '../config/supabase';
import confetti from 'canvas-confetti';
import { Award, CheckCircle, RotateCcw, GraduationCap, Clock, Check, X, ShieldAlert, Sparkles, BookOpen, Home, ShoppingBag } from 'lucide-react';
import { sound } from '../utils/audio';

interface GameOverModalProps {
  profile: StudentProfile;
  score: number;
  scoreSekolah?: number;
  scoreRumah?: number;
  scorePasar?: number;
  correctCount: number;
  mistakeCount: number;
  totalSeconds: number;
  missionsCount: number;
  onRestart: () => void;
  onOpenDashboard: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  profile,
  score,
  scoreSekolah = 40,
  scoreRumah = 30,
  scorePasar = 30,
  correctCount,
  mistakeCount,
  totalSeconds,
  missionsCount,
  onRestart,
  onOpenDashboard
}) => {
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved_supabase' | 'saved_local' | 'error'>('saving');
  const [saveMessage, setSaveMessage] = useState<string>('');
  const hasSavedRef = React.useRef(false);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateGrade = (pts: number) => {
    if (pts >= 95) return 'A+ (Wasista & Wicaksana)';
    if (pts >= 85) return 'A (Pinter & Trep)';
    if (pts >= 75) return 'B+ (Prigel)';
    if (pts >= 60) return 'B (Cukup Mumpuni)';
    return 'C (Kudu Sinau Maneh)';
  };

  const finalGrade = calculateGrade(score);
  const timeFormatted = formatTime(totalSeconds);

  useEffect(() => {
    // Fire celebratory confetti
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch (e) {}

    // Ensure save only executes once per game completion
    if (hasSavedRef.current) return;
    hasSavedRef.current = true;

    // Save result to Supabase / Local storage
    const resultPayload: GameScoreResult = {
      nama: profile.nama,
      kelas: profile.kelas,
      nomor_absen: profile.nomor_absen,
      skor: score,
      skor_sekolah: scoreSekolah,
      skor_rumah: scoreRumah,
      skor_pasar: scorePasar,
      jumlah_misi: missionsCount,
      jawaban_benar: correctCount,
      jawaban_salah: mistakeCount,
      waktu_bermain: timeFormatted,
      waktu_detik: totalSeconds,
      nilai_akhir: finalGrade,
      tanggal: new Date().toISOString(),
      status_selesai: true,
      catatan: `Sekolah: ${scoreSekolah}/40 | Rumah: ${scoreRumah}/30 | Pasar: ${scorePasar}/30`
    };

    saveGameResult(resultPayload).then((res) => {
      if (res.source === 'supabase') {
        setSaveStatus('saved_supabase');
        setSaveMessage('Tersimpan di Cloud Database Supabase');
      } else {
        setSaveStatus('saved_local');
        setSaveMessage('Tersimpan di Penyimpanan Lokal (Offline Ready)');
      }
    });
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl relative my-auto">
        {/* Certificate Header */}
        <div className="text-center mb-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-400 mx-auto flex items-center justify-center mb-2.5 shadow-lg shadow-amber-500/10">
            <Award className="w-8 h-8" />
          </div>
          <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
            Piwulang Luhur Basa Jawa
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
            RAPOR ASESMEN BASA JAWA
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Evaluasi pamahaman Aksara Jawa, Unggah-Ungguh marang Wong Tuwa, lan Transaksi ing Pasar
          </p>
        </div>

        {/* Student Metadata Card */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 mb-5">
          {profile.kelas && profile.kelas !== '-' ? (
            <div className="grid grid-cols-3 gap-2 text-center divide-x divide-slate-800">
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Nama Siswa
                </span>
                <span className="text-xs sm:text-sm font-bold text-white truncate block">
                  {profile.nama}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Kelas
                </span>
                <span className="text-xs sm:text-sm font-bold text-emerald-400">
                  {profile.kelas}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  No. Absen
                </span>
                <span className="text-xs sm:text-sm font-bold font-mono text-white">
                  {profile.nomor_absen}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center py-1">
              <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Nama Siswa
              </span>
              <span className="text-base font-bold text-amber-300 block">
                {profile.nama}
              </span>
            </div>
          )}
        </div>

        {/* Total Score Spotlight */}
        <div className="bg-gradient-to-br from-emerald-950/60 via-slate-950 to-teal-950/60 border border-emerald-500/40 rounded-2xl p-4 text-center mb-5 shadow-inner">
          <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-400">
            Predikat Capaian Pasinaon
          </span>
          <div className="text-xl sm:text-2xl font-black text-white my-1">
            {finalGrade}
          </div>
          <div className="text-3xl sm:text-4xl font-black font-mono tabular-nums text-amber-400 mt-1">
            {score} <span className="text-xs font-sans text-slate-400 uppercase">/ 100 Poin</span>
          </div>
        </div>

        {/* Area Score Breakdown (Section 8 Mandatory Requirements) */}
        <div className="grid grid-cols-3 gap-2.5 mb-5 text-center">
          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-amber-300 mb-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Sekolah</span>
            </div>
            <div className="text-base sm:text-lg font-black font-mono text-white">
              {scoreSekolah} <span className="text-[10px] text-slate-500 font-normal">/ 40</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Aksara Jawa</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-emerald-300 mb-1">
              <Home className="w-3.5 h-3.5" />
              <span>Omah</span>
            </div>
            <div className="text-base sm:text-lg font-black font-mono text-white">
              {scoreRumah} <span className="text-[10px] text-slate-500 font-normal">/ 30</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Unggah-Ungguh</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-sky-300 mb-1">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Pasar</span>
            </div>
            <div className="text-base sm:text-lg font-black font-mono text-white">
              {scorePasar} <span className="text-[10px] text-slate-500 font-normal">/ 30</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-0.5">Pitungan Blanja</span>
          </div>
        </div>

        {/* Competencies Mastered & Recommendations */}
        <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 mb-5 text-left text-xs space-y-2">
          <div className="font-bold text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ringkesan Kawruh Basa sing Wis Dikuwasani:</span>
          </div>
          <ul className="space-y-1 text-slate-300 text-[11px] list-disc list-inside">
            <li>Maca carakan, pasangan, lan sandhangan swara/panyigeg kanthi trep.</li>
            <li>Ngetrapake Basa Krama marang wong tuwa minangka subasita lan tata krama.</li>
            <li>Tembung pasar, tawar-menawar, sarta ngetung rega lan dhuwit susuk belanjaan.</li>
          </ul>

          <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 italic">
            {score === 100
              ? 'Luar biasa! Sampeyan wis nguwasani kabeh pasinaon kanthi sampurna. Tetep tresnani lan lestarekake Basa Jawa!'
              : 'Saran: Sinaoni maneh sandhangan aksara Jawa lan latihan ngetung susuk dhuwit supaya luwih prigel!'}
          </div>
        </div>

        {/* Database Status indicator */}
        <div className="flex items-center justify-center gap-2 text-xs mb-5 text-slate-400">
          {saveStatus === 'saving' && (
            <div className="flex items-center gap-2 text-slate-400">
              <div className="w-3 h-3 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />
              <span>Menyimpan nilai ke database...</span>
            </div>
          )}
          {(saveStatus === 'saved_supabase' || saveStatus === 'saved_local') && (
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{saveMessage}</span>
            </div>
          )}
          {saveStatus === 'error' && (
            <div className="flex items-center gap-1.5 text-amber-400">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Nilai tersimpan di memori browser</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Baleni Petualangan</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onOpenDashboard();
            }}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-emerald-400" />
            <span>Dashboard Guru</span>
          </button>
        </div>
      </div>
    </div>
  );
};
