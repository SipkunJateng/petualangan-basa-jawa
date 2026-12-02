import React, { useState } from 'react';
import { AreaId, GraphicsQuality } from '../types/game';
import { Play, RotateCcw, Volume2, VolumeX, LogOut, MapPin, BookOpen, Zap } from 'lucide-react';
import { sound } from '../utils/audio';

interface PauseMenuProps {
  onResume: () => void;
  onRestartArea: () => void;
  onSwitchArea: (area: AreaId) => void;
  onExitToMenu: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  currentArea: AreaId;
  graphicsQuality?: GraphicsQuality;
  onChangeQuality?: (quality: GraphicsQuality) => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onRestartArea,
  onSwitchArea,
  onExitToMenu,
  isMuted,
  onToggleMute,
  currentArea,
  graphicsQuality = 'ringan',
  onChangeQuality
}) => {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl">
        <div className="text-center mb-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">Game Dijeda</span>
          <h2 className="text-2xl font-bold text-white mt-1">Menu Petualangan</h2>
        </div>

        {showGuide ? (
          <div className="mb-6 space-y-3">
            <h4 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Pedoman Pasinaon Basa Jawa
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-800/80 text-amber-200">
                <strong>1. Aksara Jawa:</strong> Gatekna sandhangan swara (wulu, suku, taling), sandhangan panyigeg (layar, wignyan, cecak), lan pasangane.
              </div>
              <div className="p-2.5 rounded-lg bg-emerald-950/50 border border-emerald-800/80 text-emerald-200">
                <strong>2. Unggah-Ungguh:</strong> Gunakake Basa Krama Alus nalika matur marang wong tuwa (Ibu & Bapak) minangka subasita.
              </div>
              <div className="p-2.5 rounded-lg bg-sky-950/50 border border-sky-800/80 text-sky-200">
                <strong>3. Transaksi Pasar:</strong> Rembugan kaliyan bakul, etung rega total barang lan dhuwit susuk kanthi teliti.
              </div>
            </div>
            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition-colors"
            >
              Kembali ke Menu
            </button>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {/* Resume button */}
            <button
              onClick={() => {
                sound.playClick();
                onResume();
              }}
              className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Lanjutkan Permainan</span>
            </button>

            {/* Quick guide button */}
            <button
              onClick={() => {
                sound.playClick();
                setShowGuide(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Pedoman Pasinaon Basa Jawa</span>
            </button>

            {/* Area selection */}
            <div className="pt-2 border-t border-slate-800">
              <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Pilih Area Pasinaon (3 Babak)
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => {
                    sound.playClick();
                    onSwitchArea('sekolah');
                  }}
                  className={`py-2 px-2 rounded-lg border text-xs font-medium flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                    currentArea === 'sekolah'
                      ? 'bg-amber-500/15 border-amber-500 text-amber-400 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 mb-1" />
                  <span>1. Sekolah</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    onSwitchArea('rumah');
                  }}
                  className={`py-2 px-2 rounded-lg border text-xs font-medium flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                    currentArea === 'rumah'
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 mb-1" />
                  <span>2. Omah</span>
                </button>

                <button
                  onClick={() => {
                    sound.playClick();
                    onSwitchArea('pasar');
                  }}
                  className={`py-2 px-2 rounded-lg border text-xs font-medium flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                    currentArea === 'pasar'
                      ? 'bg-sky-500/15 border-sky-500 text-sky-400 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 mb-1" />
                  <span>3. Pasar</span>
                </button>
              </div>
            </div>

            {/* Restart current area */}
            <button
              onClick={() => {
                sound.playClick();
                onRestartArea();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Mulai Ulang Area Ini</span>
            </button>

            {/* Graphics Quality (Mode Ringan HP / Hemat Baterai) */}
            {onChangeQuality && (
              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Kualitas Grafis (Performa HP)
                  </span>
                  {graphicsQuality === 'ringan' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                      Anti-Lag HP
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      onChangeQuality('ringan');
                    }}
                    className={`py-2 px-1.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                      graphicsQuality === 'ringan'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="font-bold">⚡ Ringan</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Rekomendasi HP</span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      onChangeQuality('seimbang');
                    }}
                    className={`py-2 px-1.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                      graphicsQuality === 'seimbang'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="font-bold">⚖️ Seimbang</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">Standar 60 FPS</span>
                  </button>

                  <button
                    onClick={() => {
                      sound.playClick();
                      onChangeQuality('tinggi');
                    }}
                    className={`py-2 px-1.5 rounded-lg border text-xs font-medium flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                      graphicsQuality === 'tinggi'
                        ? 'bg-sky-500/20 border-sky-500 text-sky-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="font-bold">✨ Tinggi</span>
                    <span className="text-[9px] text-slate-400 mt-0.5">PC Spek Kuat</span>
                  </button>
                </div>
              </div>
            )}

            {/* Sound toggle */}
            <button
              onClick={() => {
                sound.playClick();
                onToggleMute();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{isMuted ? 'Nyalakan Efek Suara' : 'Matikan Efek Suara'}</span>
            </button>

            {/* Exit to menu */}
            <button
              onClick={() => {
                sound.playClick();
                onExitToMenu();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-rose-950/20 border border-rose-900/40 hover:bg-rose-950/40 text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar ke Menu Utama</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
