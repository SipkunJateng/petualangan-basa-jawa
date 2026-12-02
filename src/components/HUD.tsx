import React from 'react';
import { AreaId, InteractionTarget, ShoppingItemState } from '../types/game';
import { Volume2, VolumeX, Pause, ShoppingCart, Check, Circle } from 'lucide-react';
import { sound } from '../utils/audio';

interface HUDProps {
  score: number;
  missionLabel: string;
  missionCurrent: number;
  missionTotal: number;
  areaId: AreaId;
  heldItemName?: string | null;
  heldCategory?: string | null;
  target: InteractionTarget | null;
  feedback: { message: string; isSuccess: boolean; id: number } | null;
  timeSeconds: number;
  isMuted: boolean;
  shoppingList?: ShoppingItemState[];
  onToggleMute: () => void;
  onPause: () => void;
  onVirtualInteract: () => void;
  isPointerLocked: boolean;
  onRequestPointerLock: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  missionLabel,
  missionCurrent,
  missionTotal,
  areaId,
  target,
  feedback,
  timeSeconds,
  isMuted,
  shoppingList = [],
  onToggleMute,
  onPause,
  onVirtualInteract,
  isPointerLocked,
  onRequestPointerLock
}) => {
  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getAreaName = (area: AreaId) => {
    switch (area) {
      case 'sekolah':
        return 'SMK/SMA — Ruang Kelas Basa Jawa';
      case 'rumah':
        return 'Dalem — Ruang Kulawarga';
      case 'pasar':
        return 'Pasar Tradisional — Los Pedagang';
      default:
        return 'Pasinaon Basa Jawa 3D';
    }
  };

  const progressPercent =
    missionTotal > 0 ? Math.min(100, Math.round((missionCurrent / missionTotal) * 100)) : 0;

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden font-sans">
      {/* Top Bar HUD */}
      <header className="absolute top-0 inset-x-0 p-4 sm:p-6 flex items-start justify-between z-10">
        {/* Left: Area & Mission Information */}
        <div className="flex flex-col gap-1.5 max-w-sm sm:max-w-md pointer-events-auto">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide uppercase text-slate-300">
            <span className="font-bold text-emerald-400">{getAreaName(areaId)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-300">{formatTime(timeSeconds)}</span>
          </div>

          <div className="bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-2xl p-3.5 shadow-xl">
            <div className="flex items-center justify-between gap-4 mb-2">
              <span className="text-xs sm:text-sm font-semibold text-white tracking-tight">
                {missionLabel}
              </span>
              <span className="text-xs font-mono font-bold tabular-nums text-emerald-400">
                {missionCurrent}/{missionTotal}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Pasar Shopping List Overlay (Always visible in Pasar area) */}
          {areaId === 'pasar' && shoppingList.length > 0 && (
            <div className="mt-2 bg-slate-950/85 backdrop-blur-md border border-emerald-500/40 rounded-2xl p-3 shadow-xl">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                <span>Daftar Blanjaan saka Ibu:</span>
              </div>
              <div className="space-y-1.5">
                {shoppingList.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs transition-colors ${
                      item.paid
                        ? 'bg-emerald-950/70 border-emerald-600/70 text-emerald-300 font-semibold'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {item.paid ? (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                      <span>{item.nameJawa}</span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-300">
                      {item.paid ? 'Lunas' : item.quantityStr}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Sound & Menu Controls (Score is intentionally hidden per instructions) */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          {/* Sound Toggle */}
          <button
            onClick={() => {
              sound.playClick();
              onToggleMute();
            }}
            aria-label={isMuted ? 'Nyalakan Suara' : 'Matikan Suara'}
            className="p-2.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 transition-colors cursor-pointer shadow-lg"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>

          {/* Pause / Menu Button */}
          <button
            onClick={() => {
              sound.playClick();
              onPause();
            }}
            aria-label="Buka Menu"
            className="px-3.5 py-2.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-900 transition-colors flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Pause className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">Jeda (ESC)</span>
          </button>
        </div>
      </header>

      {/* Floating Center Crosshair */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className={`relative transition-all duration-150 flex items-center justify-center ${
            target ? 'scale-125' : 'scale-100 opacity-70'
          }`}
        >
          {/* Outer Ring */}
          <div
            className={`w-7 h-7 rounded-full border transition-colors ${
              target ? 'border-amber-400 bg-amber-400/10' : 'border-white/50'
            }`}
          />
          {/* Center Dot */}
          <div
            className={`absolute w-1.5 h-1.5 rounded-full transition-colors ${
              target ? 'bg-amber-400' : 'bg-white'
            }`}
          />
        </div>
      </div>

      {/* Contextual Interaction Prompt (Center-Bottom, above footer and D-pad on mobile) */}
      {target && (
        <div className="absolute bottom-44 sm:bottom-16 inset-x-4 flex justify-center pointer-events-auto z-20">
          <button
            onClick={onVirtualInteract}
            className="bg-slate-950/95 border-2 border-emerald-400 text-white rounded-2xl px-5 py-2.5 sm:px-6 sm:py-3 shadow-2xl flex items-center gap-3 hover:scale-105 active:scale-95 transition-transform cursor-pointer max-w-[90vw]"
          >
            <span className="bg-emerald-400 text-slate-950 font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg shrink-0">
              E
            </span>
            <span className="text-xs sm:text-sm font-bold tracking-wide truncate">{target.prompt}</span>
          </button>
        </div>
      )}

      {/* Bottom Bar: Helper info / Pointer lock (kept clear of TouchControls D-pad & [E] button) */}
      <footer className="absolute bottom-4 sm:bottom-6 inset-x-0 pl-44 sm:pl-52 pr-24 sm:pr-32 flex items-end justify-between gap-3 pointer-events-none">
        <div className="hidden lg:block rounded-xl border border-slate-800/80 bg-slate-950/75 px-3.5 py-2 text-xs text-slate-300">
          WASD: Mlaku · Mouse: Sawang · E: Nyambung Rasa / Interaksi
        </div>

        {/* Pointer lock hint / Click to lock */}
        {!isPointerLocked && (
          <div className="ml-auto pointer-events-auto bg-slate-950/85 border border-emerald-500/50 rounded-xl px-3.5 py-2 shadow-lg text-xs text-slate-200 flex items-center gap-2">
            <button
              onClick={onRequestPointerLock}
              className="text-emerald-400 font-bold hover:underline cursor-pointer"
            >
              Klik Layar
            </button>
            <span className="hidden sm:inline">kanggo ngaktifake kamera 3D</span>
          </div>
        )}
      </footer>

      {/* Feedback Banner (Clean lower-third subtitle zone, never colliding with Mission Card or Interaction Prompt) */}
      {feedback && (
        <div
          key={feedback.id}
          className="absolute bottom-60 sm:bottom-36 inset-x-4 flex justify-center pointer-events-none z-30"
        >
          <div
            className={`rounded-2xl border px-5 py-3 shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-medium animate-in fade-in slide-in-from-bottom-2 duration-200 max-w-xl text-center ${
              feedback.isSuccess
                ? 'bg-emerald-950/95 border-emerald-500/80 text-emerald-100'
                : 'bg-amber-950/95 border-amber-500/80 text-amber-100'
            }`}
          >
            <span>{feedback.message}</span>
          </div>
        </div>
      )}
    </div>
  );
};
