import React, { useState, useEffect, useRef } from 'react';
import { JavaneseQuizQuestion } from '../data/javaneseContent';
import { CheckCircle2, AlertCircle, Sparkles, BookOpen, User, ShoppingBag, X, Shuffle, GraduationCap } from 'lucide-react';
import { sound } from '../utils/audio';

interface JavaneseDialogModalProps {
  question: JavaneseQuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  onAnswerSelected: (isCorrect: boolean, points: number) => void;
  onQuestionCompleted: () => void;
  onClose?: () => void;
}

export const JavaneseDialogModal: React.FC<JavaneseDialogModalProps> = ({
  question,
  questionIndex,
  totalQuestions,
  onAnswerSelected,
  onQuestionCompleted,
  onClose
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const advanceTimerRef = useRef<number | null>(null);

  // Reset state whenever question changes
  useEffect(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setSelectedIndex(null);
    setHasAnswered(false);
    setIsCorrect(false);
    setFeedbackText('');
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, [question]);

  const handleSelectOption = (index: number) => {
    if (hasAnswered) return; // Prevent double-clicking or changing answers

    const chosen = question.options[index];
    setSelectedIndex(index);
    setHasAnswered(true);
    setIsCorrect(chosen.isCorrect);

    if (chosen.isCorrect) {
      sound.playCorrect();
      setFeedbackText(question.feedbackCorrect);
      onAnswerSelected(true, question.points);
    } else {
      sound.playError();
      setFeedbackText(question.feedbackIncorrect);
      onAnswerSelected(false, 0);
    }

    // Rule 6: Otomatis lanjut ke soal berikutnya setelah respons selesai (delay 2.8 detik)
    // Rule 7: Tanpa tombol "Coba Lagi"
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      onQuestionCompleted();
    }, 2800);
  };

  const getHeaderIcon = () => {
    switch (question.category) {
      case 'aksara':
        return <BookOpen className="w-5 h-5 text-amber-400" />;
      case 'unggah_ungguh':
        return <User className="w-5 h-5 text-emerald-400" />;
      case 'pasar_hitung':
        return <ShoppingBag className="w-5 h-5 text-sky-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200 pointer-events-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl relative flex flex-col max-h-[92vh] overflow-y-auto">
        {/* Top Header & Speaker */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center">
              {getHeaderIcon()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white">{question.speaker}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                  {question.speakerRole}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-700/60 text-indigo-300 font-semibold">
                  <GraduationCap className="w-3 h-3" />
                  SMA / SMK
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-700/60 text-amber-300">
                  <Shuffle className="w-2.5 h-2.5" />
                  Soal & Pilihan Diacak
                </span>
              </div>
              <span className="text-xs text-slate-400">{question.title}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-xs font-mono font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-1 rounded-full">
              {questionIndex + 1} / {totalQuestions}
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Tutup Pasinaon"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Aksara Jawa Display Banner (if present) */}
        {question.aksaraDisplay && (
          <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-950/80 to-teal-950/60 border border-emerald-500/40 text-center shadow-inner">
            <div className="text-3xl sm:text-4xl font-serif tracking-widest text-emerald-300 drop-shadow-[0_2px_12px_rgba(16,185,129,0.5)] select-all py-1">
              {question.aksaraDisplay}
            </div>
          </div>
        )}

        {/* Prompt Question */}
        <div className="mb-5 space-y-1">
          <p className="text-sm sm:text-base font-semibold text-slate-100 leading-snug">
            {question.promptJawa}
          </p>
          {question.promptIndo && (
            <p className="text-xs text-slate-400 italic">
              Artinya: "{question.promptIndo}"
            </p>
          )}
        </div>

        {/* Options List */}
        <div className="space-y-2.5 mb-4">
          {question.options.map((opt, idx) => {
            const isSelected = selectedIndex === idx;
            let btnStyle = 'bg-slate-950/70 hover:bg-slate-800/80 border-slate-800 text-slate-200';

            if (hasAnswered) {
              if (opt.isCorrect) {
                btnStyle = 'bg-emerald-950/90 border-emerald-500 text-emerald-200 shadow-md shadow-emerald-500/20';
              } else if (isSelected && !opt.isCorrect) {
                btnStyle = 'bg-rose-950/90 border-rose-500 text-rose-200';
              } else {
                btnStyle = 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${btnStyle} ${hasAnswered ? 'cursor-default' : 'hover:scale-[1.01] active:scale-95'}`}
              >
                <span className="w-6 h-6 rounded-lg bg-slate-800/80 border border-slate-700/80 text-xs font-bold font-mono flex items-center justify-center shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <div className="flex-1">
                  <div className="text-sm font-semibold leading-relaxed">{opt.textJawa}</div>
                </div>
                {hasAnswered && opt.isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                )}
                {hasAnswered && isSelected && !opt.isCorrect && (
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate Feedback Box (Rule 4 & 5) */}
        {hasAnswered && (
          <div
            className={`p-4 rounded-2xl border transition-all animate-in fade-in duration-200 mb-2 ${
              isCorrect
                ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-200'
                : 'bg-amber-950/80 border-amber-500/80 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isCorrect ? 'Wangsulanmu Bener! (+10 Poin)' : 'Pangeling-eling saka Guru/Karakter:'}</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">{feedbackText}</p>
            <div className="text-[11px] text-slate-400 mt-2 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span>Nglanjutake kanthi otomatis menyang langkah sabanjure...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
