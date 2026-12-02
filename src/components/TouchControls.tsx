import React, { useState, useRef, useEffect } from 'react';
import { Hand, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface TouchControlsProps {
  onVirtualInteract: () => void;
  onMove: (moveX: number, moveZ: number, sprint: boolean) => void;
  onRotate: (deltaX: number, deltaY: number) => void;
  hasTarget: boolean;
  targetPrompt?: string;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onVirtualInteract,
  onMove,
  onRotate,
  hasTarget
}) => {
  const [moveVector, setMoveVector] = useState({ x: 0, z: 0 });
  const touchLookRef = useRef<{ id: number; x: number; y: number } | null>(null);

  // Send movement to FPS controller
  useEffect(() => {
    onMove(moveVector.x, moveVector.z, false);
  }, [moveVector, onMove]);

  // Touch look handling (swipe on right side of screen)
  const handleTouchStart = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.clientX > window.innerWidth / 2 && !touchLookRef.current) {
        touchLookRef.current = { id: t.identifier, x: t.clientX, y: t.clientY };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const current = touchLookRef.current;
    if (!current) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === current.id) {
        const deltaX = t.clientX - current.x;
        const deltaY = t.clientY - current.y;
        onRotate(deltaX, deltaY);
        current.x = t.clientX;
        current.y = t.clientY;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const current = touchLookRef.current;
    if (!current) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === current.id) {
        touchLookRef.current = null;
      }
    }
  };

  return (
    <div
      className="absolute inset-0 pointer-events-none select-none z-20 flex flex-col justify-between p-4 sm:p-6"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {/* Top Spacer (Interaction prompt is handled cleanly by HUD without overlapping toasts) */}
      <div />

      {/* Bottom Controls Bar */}
      <div className="flex items-end justify-between w-full pb-2 sm:pb-4">
        {/* Left: D-Pad Movement */}
        <div className="pointer-events-auto grid grid-cols-3 gap-1.5 w-36 h-36 sm:w-44 sm:h-44 bg-slate-950/40 backdrop-blur-md p-2 rounded-3xl border border-white/10 shadow-2xl touch-none select-none">
          <div />
          <button
            aria-label="Maju"
            onPointerDown={(e) => {
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, z: 1 }));
            }}
            onPointerUp={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, z: 0 }));
            }}
            onPointerCancel={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, z: 0 }));
            }}
            className="touch-none select-none flex items-center justify-center rounded-2xl bg-slate-800/80 hover:bg-emerald-600 active:bg-emerald-500 text-white shadow-md transition-all active:scale-90"
          >
            <ChevronUp className="w-7 h-7" />
          </button>
          <div />

          <button
            aria-label="Kiri"
            onPointerDown={(e) => {
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, x: -1 }));
            }}
            onPointerUp={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, x: 0 }));
            }}
            onPointerCancel={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, x: 0 }));
            }}
            className="touch-none select-none flex items-center justify-center rounded-2xl bg-slate-800/80 hover:bg-emerald-600 active:bg-emerald-500 text-white shadow-md transition-all active:scale-90"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>
          <div className="flex items-center justify-center text-[10px] font-bold text-slate-400 uppercase tracking-widest select-none">
            Gerak
          </div>
          <button
            aria-label="Tengen"
            onPointerDown={(e) => {
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, x: 1 }));
            }}
            onPointerUp={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, x: 0 }));
            }}
            onPointerCancel={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, x: 0 }));
            }}
            className="touch-none select-none flex items-center justify-center rounded-2xl bg-slate-800/80 hover:bg-emerald-600 active:bg-emerald-500 text-white shadow-md transition-all active:scale-90"
          >
            <ChevronRight className="w-7 h-7" />
          </button>

          <div />
          <button
            aria-label="Mundur"
            onPointerDown={(e) => {
              try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, z: -1 }));
            }}
            onPointerUp={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, z: 0 }));
            }}
            onPointerCancel={(e) => {
              try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (_) {}
              setMoveVector((v) => ({ ...v, z: 0 }));
            }}
            className="touch-none select-none flex items-center justify-center rounded-2xl bg-slate-800/80 hover:bg-emerald-600 active:bg-emerald-500 text-white shadow-md transition-all active:scale-90"
          >
            <ChevronDown className="w-7 h-7" />
          </button>
          <div />
        </div>

        {/* Right: Action Button (Interact) */}
        <div className="pointer-events-auto flex items-end pb-2">
          {/* Interact Button */}
          <button
            onClick={onVirtualInteract}
            aria-label="Interaksi"
            className={`w-18 h-18 sm:w-22 sm:h-22 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-xs sm:text-sm shadow-2xl border-2 flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all ${
              hasTarget
                ? 'border-amber-300 shadow-emerald-400/60 scale-105'
                : 'border-emerald-300/70 shadow-emerald-500/30 opacity-85'
            }`}
          >
            <Hand className="w-8 h-8" />
            <span>[E] PILIH</span>
          </button>
        </div>
      </div>
    </div>
  );
};
