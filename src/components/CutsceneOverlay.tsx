import React from 'react';
import { CutsceneStep } from '../types/game';
import { FastForward } from 'lucide-react';
import { sound } from '../utils/audio';

interface CutsceneOverlayProps {
  step: CutsceneStep | null;
  stepIndex: number;
  totalSteps: number;
  onSkip: () => void;
}

export const CutsceneOverlay: React.FC<CutsceneOverlayProps> = ({
  step,
  stepIndex,
  totalSteps,
  onSkip
}) => {
  if (!step) return null;

  return (
    <div className="absolute inset-0 pointer-events-none select-none flex flex-col justify-between z-30 overflow-hidden">
      {/* Top Cinematic Letterbox Bar */}
      <div className="h-14 sm:h-20 bg-slate-950/95 border-b border-slate-900 w-full flex items-center justify-between px-6 sm:px-12 pointer-events-auto">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
          <span>Mode Sinematik</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-400 font-normal">
            Bagian {stepIndex + 1} dari {totalSteps}
          </span>
        </div>

        {/* Skip button */}
        <button
          onClick={() => {
            sound.playClick();
            onSkip();
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs font-medium transition-colors cursor-pointer"
        >
          <span>Lewati</span>
          <FastForward className="w-3.5 h-3.5 text-amber-400" />
        </button>
      </div>

      {/* Subtitle / Narration Panel (Bottom Bar) */}
      <div className="bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pt-12 pb-8 sm:pb-12 px-6 sm:px-16 flex flex-col items-center justify-end text-center pointer-events-auto">
        {step.title && (
          <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase mb-2">
            {step.title}
          </span>
        )}

        <div className="max-w-3xl">
          <p className="text-base sm:text-xl font-medium text-slate-100 leading-relaxed drop-shadow-md text-balance">
            "{step.narration}"
          </p>
        </div>

        {/* Progress dots */}
        <div className="flex items-center gap-1.5 mt-4">
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === stepIndex ? 'w-6 bg-amber-400' : 'w-1.5 bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
