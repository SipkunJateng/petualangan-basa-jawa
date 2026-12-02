import React, { useState } from 'react';
import { StudentProfile } from '../types/game';
import { Play, HelpCircle, GraduationCap, Sparkles, BookOpen, Home, Store, Volume2, VolumeX, BookMarked, ShieldCheck, User, X } from 'lucide-react';
import { sound } from '../utils/audio';

interface MainMenuProps {
  onStartGame: (profile: StudentProfile) => void;
  onOpenTeacherDashboard: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenTeacherDashboard
}) => {
  const [showForm, setShowForm] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showMaterialGuide, setShowMaterialGuide] = useState(false);
  const [isMuted, setIsMuted] = useState(sound.isMuted());

  // Student input (Nama Siswa)
  const [nama, setNama] = useState('');
  const [formError, setFormError] = useState('');

  const handleToggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
    sound.playClick();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setFormError('Nyuwun tulung asma jangkep dipunisi rumiyin (Silakan masukkan nama lengkap).');
      return;
    }

    sound.playClick();
    onStartGame({
      nama: nama.trim(),
      kelas: '-',
      nomor_absen: 1
    });
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0c0906] text-amber-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8 overflow-x-hidden selection:bg-amber-600 selection:text-white">
      {/* 1. Atmospheric Traditional Javanese Ambient Background */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
        {/* Deep Nocturnal Teak & Keraton Emerald Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#120904] via-[#1a0f07] to-[#0a120e]" />
        
        {/* Subtle Traditional Batik Kawung & Parang Pattern Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.06] mix-blend-screen"
          style={{
            backgroundImage: `radial-gradient(circle at 25px 25px, #f59e0b 2.5%, transparent 3%), radial-gradient(circle at 75px 75px, #f59e0b 2.5%, transparent 3%)`,
            backgroundSize: '100px 100px'
          }}
        />

        {/* Traditional Batik Geometric Watermark SVG */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.035]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="batikKawung" width="80" height="80" patternUnits="userSpaceOnUse">
              <circle cx="40" cy="40" r="28" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="0" cy="0" r="28" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="80" cy="0" r="28" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="0" cy="80" r="28" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="80" cy="80" r="28" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
              <circle cx="40" cy="40" r="6" fill="#f59e0b" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#batikKawung)" />
        </svg>

        {/* Ambient Warm Golden Glowing Lantern Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-gradient-to-tr from-amber-600/15 via-yellow-500/10 to-transparent rounded-full blur-[110px]" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-950/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 -right-24 w-96 h-96 bg-amber-900/30 rounded-full blur-3xl" />

        {/* Subtle Vignette */}
        <div className="absolute inset-0 bg-radial-[circle_at_center] from-transparent via-[#0c0906]/60 to-[#0c0906]/95" />
      </div>

      {/* 2. Top Header Bar (Keraton Styled Navigation) */}
      <header className="relative z-10 flex items-center justify-between border border-amber-600/30 backdrop-blur-md bg-[#18110a]/80 px-4 sm:px-6 py-3 rounded-2xl shadow-xl shadow-black/40">
        <div className="flex items-center gap-3.5">
          {/* Traditional Gunungan Wayang Badge */}
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/25 to-yellow-600/15 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-md shadow-amber-950/50">
            {/* Gunungan Silhouette SVG */}
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" stroke="currentColor" strokeWidth="0.5">
              <path d="M12 2L4 16C4 19 7 21 12 22C17 21 20 19 20 16L12 2Z" fill="currentColor" fillOpacity="0.85" />
              <path d="M12 4L7 15C8 18 10 19 12 20C14 19 16 18 17 15L12 4Z" fill="#18110a" />
              <path d="M12 6L9 14H15L12 6Z" fill="currentColor" fillOpacity="0.9" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-serif font-bold tracking-wide text-amber-100">
                Media Pasinaon Basa Jawa 3D
              </h2>
              <span className="hidden sm:inline-block px-2.5 py-0.5 text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded-full font-serif tracking-wider">
                ꦱꦶꦤꦲꦸꦧꦱꦗꦮ
              </span>
            </div>
            <p className="text-xs text-amber-200/70 font-sans">
              Sekolah (Aksara) • Omah (Krama) • Pasar Tradisional (Pitungan)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Sound Mute Toggle */}
          <button
            onClick={handleToggleSound}
            className="p-2.5 rounded-xl bg-stone-900/80 border border-amber-700/40 hover:bg-stone-800 text-amber-300 hover:text-white transition-all shadow-md cursor-pointer active:scale-95"
            title={isMuted ? 'Uripake Swara (Unmute)' : 'Patèni Swara (Mute)'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>

          {/* Teacher Dashboard Button */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenTeacherDashboard();
            }}
            className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-amber-950/80 to-stone-900/90 border border-amber-600/50 hover:border-amber-400/80 hover:bg-amber-900/60 text-xs font-semibold text-amber-200 hover:text-white transition-all shadow-md cursor-pointer active:scale-95"
          >
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Dashboard Guru & Rapor</span>
            <span className="sm:hidden">Guru</span>
          </button>
        </div>
      </header>

      {/* 3. Center Content - Majestic Javanese Joglo Style Hero Card */}
      <main className="relative z-10 my-auto py-4 sm:py-8 flex flex-col items-center text-center max-w-4xl w-full mx-auto">
        {/* Ornate Royal Card Container */}
        <div className="relative w-full backdrop-blur-xl bg-[#140d07]/85 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-10 shadow-[0_25px_60px_rgba(0,0,0,0.9)] flex flex-col items-center">
          
          {/* Decorative Corner Filigree Accents (Ukiran Pojok Emas) */}
          <div className="absolute top-2 left-2 text-amber-500/40 pointer-events-none select-none text-xs font-serif">⌜ ꦯ ⌝</div>
          <div className="absolute top-2 right-2 text-amber-500/40 pointer-events-none select-none text-xs font-serif">⌜ ꦯ ⌝</div>
          <div className="absolute bottom-2 left-2 text-amber-500/40 pointer-events-none select-none text-xs font-serif">⌞ ꦯ ⌟</div>
          <div className="absolute bottom-2 right-2 text-amber-500/40 pointer-events-none select-none text-xs font-serif">⌞ ꦯ ⌟</div>

          {/* Golden Badge Header */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-yellow-500/25 to-amber-500/20 border border-amber-400/50 text-[11px] sm:text-xs font-bold uppercase tracking-widest text-amber-300 mb-4 shadow-sm shadow-amber-950/60">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>GAME EDUKASI 3D BASA JAWA INTERAKTIF</span>
          </div>

          {/* Structured Game Title with Calligraphic Aksara Jawa */}
          <div className="mb-4 space-y-1">
            <span className="block text-xs sm:text-sm font-serif font-bold tracking-[0.3em] text-amber-400/90 uppercase drop-shadow">
              PETUALANGAN & PASINAON
            </span>

            {/* Main Gold Title */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-500 drop-shadow-[0_4px_24px_rgba(245,158,11,0.5)] leading-tight">
              BASA JAWA 3D
            </h1>

            {/* Aksara Jawa Ribbon */}
            <div className="text-xl sm:text-2xl md:text-3xl font-serif text-amber-300/95 tracking-[0.18em] py-1 select-all drop-shadow-[0_2px_12px_rgba(245,158,11,0.35)]">
              ꦥꦱꦶꦤꦲꦺꦴꦤ꧀ ꦧꦱ ꦗꦮ ꧇꧓ꦢ꧇
            </div>

            <p className="text-xs sm:text-sm font-semibold tracking-wider text-amber-300/90 uppercase pt-1">
              EDISI SEKOLAH • DALEM OMAH • PASAR TRADISIONAL
            </p>
          </div>

          {/* Description in Natural Javanese & Indonesian context */}
          <p className="text-xs sm:text-sm md:text-base text-amber-100/90 max-w-2xl mb-7 leading-relaxed font-normal text-balance">
            Sugeng rawuh ing petualangan 3D interaktif! Sinau maca lan nulis <span className="text-amber-300 font-semibold">Aksara Jawa</span> ing sekolah, 
            trapsila matur <span className="text-amber-300 font-semibold">basa krama</span> marang Ibu ing omah, 
            sarta gladhi blanja lan ngetung <span className="text-amber-300 font-semibold">dhuwit susuk</span> ing pasar tradisional kanthi cermat.
          </p>

          {/* 3 Thematic Mission Stage Cards (Babak Pasinaon) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-2xl mb-7 text-left">
            {/* Stage 1: Sekolah */}
            <div className="p-3.5 rounded-2xl bg-[#1f140a]/90 border border-amber-600/40 hover:border-amber-400/70 transition-colors shadow-md">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">Babak 1</span>
                  <span className="font-serif font-bold text-sm text-white block">Ruang Kelas</span>
                </div>
              </div>
              <p className="text-[11px] text-amber-200/70 leading-snug">
                Aksara Jawa, Murda, Swara, Sandhangan, & Tembang Macapat.
              </p>
            </div>

            {/* Stage 2: Rumah */}
            <div className="p-3.5 rounded-2xl bg-[#1f140a]/90 border border-amber-600/40 hover:border-amber-400/70 transition-colors shadow-md">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                  <Home className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">Babak 2</span>
                  <span className="font-serif font-bold text-sm text-white block">Dalem Omah</span>
                </div>
              </div>
              <p className="text-[11px] text-amber-200/70 leading-snug">
                Unggah-ungguh, tata krama, & basa krama santun marang tiyang sepuh.
              </p>
            </div>

            {/* Stage 3: Pasar */}
            <div className="p-3.5 rounded-2xl bg-[#1f140a]/90 border border-amber-600/40 hover:border-amber-400/70 transition-colors shadow-md">
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <div className="leading-tight">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">Babak 3</span>
                  <span className="font-serif font-bold text-sm text-white block">Pasar Tradisional</span>
                </div>
              </div>
              <p className="text-[11px] text-amber-200/70 leading-snug">
                Blanja sembako, pacelathon pedagang, & pitungan dhuwit Basa Jawa.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 w-full max-w-lg">
            {/* Primary Start Game Button (Mulai Petualangan) */}
            <button
              onClick={() => {
                sound.playClick();
                setShowForm(true);
              }}
              className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-600 hover:from-amber-400 hover:via-amber-500 hover:to-yellow-500 text-stone-950 font-black text-sm tracking-wider shadow-xl shadow-amber-950/60 hover:shadow-amber-500/30 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-95 border border-amber-300/40"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>MULAI PETUALANGAN</span>
            </button>

            {/* Secondary Guide Button (Pandom Dolanan) */}
            <button
              onClick={() => {
                sound.playClick();
                setShowHowToPlay(true);
              }}
              className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-[#1c1209] hover:bg-[#27190d] text-amber-200 hover:text-white border border-amber-600/50 hover:border-amber-400/80 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>CARA BERMAIN</span>
            </button>

            {/* Material Guide Button (Ringkesan Materi) */}
            <button
              onClick={() => {
                sound.playClick();
                setShowMaterialGuide(true);
              }}
              className="py-4 px-4 rounded-2xl bg-[#1c1209] hover:bg-[#27190d] text-amber-200 hover:text-white border border-amber-600/50 hover:border-amber-400/80 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-md"
              title="Ringkesan Materi Basa Jawa"
            >
              <BookMarked className="w-4 h-4 text-emerald-400" />
              <span className="sm:hidden">Materi</span>
            </button>
          </div>
        </div>
      </main>

      {/* 4. Bottom Footer Info Bar */}
      <footer className="relative z-10 pt-3 border-t border-amber-600/30 backdrop-blur-md bg-[#18110a]/80 px-4 py-2.5 rounded-xl flex flex-col sm:flex-row items-center justify-between text-xs text-amber-200/70 gap-2">
        <span className="font-serif">
          © 2026 Pasinaon Basa Jawa 3D — Media Pembelajaran Interaktif Jenjang SMA/SMK
        </span>
        <div className="flex items-center gap-4 text-[11px] sm:text-xs">
          <span className="flex items-center gap-1.5 text-amber-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Integrasi Database Supabase
          </span>
          <span aria-hidden="true" className="text-amber-700">·</span>
          <span className="text-amber-200/80">Three.js 3D Engine & Web Audio</span>
        </div>
      </footer>

      {/* Modal: Student Data Input (Data Dhiri Siswa) */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#18110a] border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <User className="w-4 h-4" />
                </div>
                <h3 className="text-xl font-serif font-bold text-amber-100">Data Diri Siswa</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-amber-200/70 mb-5 leading-relaxed">
              Data asil pasinaon panjenengan bakal kacathet ing rapor evaluasi guru lan kasimpen ing database nilai.
            </p>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/70 border border-rose-800 text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>Nama Lengkap Siswa</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Tuladha: Budi Santoso"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0804] border border-amber-700/50 text-white placeholder-stone-500 text-sm focus:outline-none focus:border-amber-400 transition-colors"
                />
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl border border-stone-700 text-stone-300 hover:bg-stone-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-stone-950 text-xs font-black tracking-wide transition-all shadow-md shadow-amber-950/60 cursor-pointer"
                >
                  Mlebu Petualangan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: How To Play (Pandom Cara Dolanan) */}
      {showHowToPlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#18110a] border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h3 className="text-xl font-serif font-bold text-amber-100">Pandom Cara Dolanan</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHowToPlay(false)}
                className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-amber-200/70 mb-5 leading-relaxed">
              Gunakan kontrol mouse, keyboard, utawa tombol layar sentuh (HP) kanggo njelajahi jagad 3D first-person.
            </p>

            <div className="space-y-3 mb-6 text-sm">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <span className="px-2.5 py-1 bg-amber-950 border border-amber-700/60 font-mono text-xs font-bold text-amber-300 rounded-lg shrink-0">
                  WASD / Arah
                </span>
                <span className="text-amber-100 text-xs leading-relaxed">
                  Lumaku maju, mundur, sarta geser ngiwa lan nengen (ing HP gunakake joystick layar).
                </span>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <span className="px-2.5 py-1 bg-amber-950 border border-amber-700/60 font-mono text-xs font-bold text-amber-300 rounded-lg shrink-0">
                  Mouse / Geser
                </span>
                <span className="text-amber-100 text-xs leading-relaxed">
                  Muter paningal sesawangan kanthi bebas ing lingkungan 3D.
                </span>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <span className="px-2.5 py-1 bg-amber-950 border border-amber-700/60 font-mono text-xs font-bold text-amber-300 rounded-lg shrink-0">
                  E / Klik Kiri
                </span>
                <span className="text-amber-100 text-xs leading-relaxed">
                  Interaksi: nyaketi papan tulis ing kelas, matur krama marang Ibu ing omah, sarta blanja marang bakul pasar.
                </span>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <span className="px-2.5 py-1 bg-amber-950 border border-amber-700/60 font-mono text-xs font-bold text-amber-300 rounded-lg shrink-0">
                  ESC
                </span>
                <span className="text-amber-100 text-xs leading-relaxed">
                  Mbukak menu jeda (pause), panduan materi, utawa kondur menyang menu utama.
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-950/60 to-stone-950 border border-amber-600/40 text-amber-200 text-xs mb-6 space-y-2">
              <strong className="text-amber-300 font-serif text-sm block">Misi Pasinaon 3 Babak:</strong>
              <div className="space-y-1.5 text-[11px] text-amber-100/80">
                <div>• <strong className="text-amber-300">Babak 1 - Sekolah</strong>: Wangsulana kuis Aksara Jawa, Murda, Swara, Sandhangan, lan Tembang Macapat ing papan tulis.</div>
                <div>• <strong className="text-amber-300">Babak 2 - Omah</strong>: Terapkan unggah-ungguh basa krama alus marang Ibu lan tampani dhaptar blanjaan.</div>
                <div>• <strong className="text-amber-300">Babak 3 - Pasar</strong>: Tumbas gula, endhog, lan lenga marang bakul pasar sarta etungen dhuwit susuk nganggo Basa Jawa kanthi cermat.</div>
              </div>
            </div>

            <button
              onClick={() => setShowHowToPlay(false)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors cursor-pointer"
            >
              Kula Sampun Mangertos (Saya Mengerti)
            </button>
          </div>
        </div>
      )}

      {/* Modal: Material Reference Guide (Ringkesan Materi Basa Jawa) */}
      {showMaterialGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#18110a] border-2 border-amber-500/50 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                  <BookMarked className="w-4 h-4" />
                </div>
                <h3 className="text-xl font-serif font-bold text-amber-100">Ringkesan Pasinaon Basa Jawa</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMaterialGuide(false)}
                className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-amber-200/70 mb-5 leading-relaxed">
              Panduan ringkes materi Aksara Jawa, unggah-ungguh basa, lan wilangan dhuwit Basa Jawa sadurunge miwiti dolanan.
            </p>

            <div className="space-y-4 mb-6 text-xs text-amber-100/90">
              {/* Aksara Jawa Nglegena */}
              <div className="p-3.5 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <h4 className="font-bold text-amber-300 font-serif text-sm mb-1.5">1. Aksara Jawa Nglegena (20 Carakan)</h4>
                <p className="font-serif tracking-widest text-base text-amber-200/95 leading-relaxed mb-1">
                  ꦲ ꦤ ꦕ ꦂ ꦏ — ꦢ ꦠ ꦱ ꦮ ꦭ — ꦥ ꦝ ꦪ ꦚ ꦩ — ꦒ ꦧ ꦛ ꦔ
                </p>
                <p className="text-[11px] text-amber-300/70">
                  Ha-Na-Ca-Ra-Ka, Da-Ta-Sa-Wa-La, Pa-Dha-Ja-Ya-Nya, Ma-Ga-Ba-Tha-Nga.
                </p>
              </div>

              {/* Unggah-Ungguh Basa */}
              <div className="p-3.5 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <h4 className="font-bold text-amber-300 font-serif text-sm mb-1.5">2. Unggah-Ungguh Basa marang Tiyang Sepuh</h4>
                <div className="space-y-1 text-[11px] text-amber-100/80">
                  <div>• <strong>Ngoko</strong>: Kanggo kanca sebaya utawa sing luwih enom.</div>
                  <div>• <strong>Krama Alus</strong>: Kanggo matur marang wong tuwa (Ibu/Bapak), guru, lan tiyang ingkang kinurmatan.</div>
                  <div>• <em>Tuladha</em>: "Kula badhe bidhal sekolah" (bukan "aku arep mangkat").</div>
                </div>
              </div>

              {/* Wilangan & Dhuwit Basa Jawa */}
              <div className="p-3.5 rounded-2xl bg-[#0e0804] border border-amber-800/40">
                <h4 className="font-bold text-amber-300 font-serif text-sm mb-1.5">3. Wilangan Dhuwit Basa Jawa ing Pasar</h4>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-amber-100/80">
                  <div>• <strong>10.000</strong>: Sepuluh ewu</div>
                  <div>• <strong>14.000</strong>: Patbelas ewu</div>
                  <div>• <strong>20.000</strong>: Rong puluh ewu</div>
                  <div>• <strong>25.000</strong>: Selawé ewu</div>
                  <div>• <strong>50.000</strong>: Seket ewu</div>
                  <div>• <strong>100.000</strong>: Satus ewu</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowMaterialGuide(false)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-colors cursor-pointer"
            >
              Tutup Ringkesan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
