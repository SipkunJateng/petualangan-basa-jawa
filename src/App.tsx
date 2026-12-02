import React, { useEffect, useRef, useState } from 'react';
import { AreaId, CutsceneStep, GameMode, InteractionTarget, StudentProfile, TrashCategory, ShoppingItemState, GraphicsQuality } from './types/game';
import { JavaneseQuizQuestion } from './data/javaneseContent';
import { GameEngine, detectIsMobile } from './engine/GameEngine';
import { HUD } from './components/HUD';
import { TouchControls } from './components/TouchControls';
import { CutsceneOverlay } from './components/CutsceneOverlay';
import { MainMenu } from './components/MainMenu';
import { PauseMenu } from './components/PauseMenu';
import { GameOverModal } from './components/GameOverModal';
import { TeacherDashboard } from './components/TeacherDashboard';
import { JavaneseDialogModal } from './components/JavaneseDialogModal';
import { sound } from './utils/audio';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // High-level App State
  const [gameMode, setGameMode] = useState<GameMode>('menu');
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [currentArea, setCurrentArea] = useState<AreaId>('sekolah');

  // Gameplay State
  const [score, setScore] = useState(0);
  const [scoreBreakdown, setScoreBreakdown] = useState({
    total: 0,
    sekolah: 40,
    rumah: 30,
    pasar: 30
  });
  const [missionLabel, setMissionLabel] = useState('Pasinaon Basa Jawa');
  const [missionCurrent, setMissionCurrent] = useState(0);
  const [missionTotal, setMissionTotal] = useState(4);
  const [heldItemName, setHeldItemName] = useState<string | null>(null);
  const [heldCategory, setHeldCategory] = useState<TrashCategory | 'tool' | undefined>();
  const [target, setTarget] = useState<InteractionTarget | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; isSuccess: boolean; id: number } | null>(null);
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Javanese Dialog & Shopping List State
  const [activeJavaneseDialog, setActiveJavaneseDialog] = useState<{
    question: JavaneseQuizQuestion;
    index: number;
    total: number;
  } | null>(null);
  const [shoppingList, setShoppingList] = useState<ShoppingItemState[]>([]);

  // Time & Stats
  const [elapsedTime, setElapsedTime] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakeCount, setMistakeCount] = useState(0);

  // Cutscene State
  const [cutsceneStep, setCutsceneStep] = useState<CutsceneStep | null>(null);
  const [cutsceneIndex, setCutsceneIndex] = useState(0);
  const [cutsceneTotal, setCutsceneTotal] = useState(0);

  // Graphics Quality State (auto-defaults to 'ringan' on phones for maximum smooth performance)
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>(() => {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('jawa3d_quality') as GraphicsQuality | null;
      if (saved === 'ringan' || saved === 'seimbang' || saved === 'tinggi') return saved;
    }
    return detectIsMobile() ? 'ringan' : 'seimbang';
  });

  const handleQualityChange = (newQuality: GraphicsQuality) => {
    setGraphicsQuality(newQuality);
    engineRef.current?.setQuality(newQuality);
    setFeedback({
      message: `Kualitas Grafis: ${newQuality === 'ringan' ? 'Ringan (Optimal HP & Hemat Baterai)' : newQuality === 'seimbang' ? 'Seimbang (Standar 60 FPS)' : 'Tinggi (Efek Penuh)'}`,
      isSuccess: true,
      id: Date.now()
    });
  };

  const handleToggleQuality = () => {
    const next: Record<GraphicsQuality, GraphicsQuality> = {
      ringan: 'seimbang',
      seimbang: 'tinggi',
      tinggi: 'ringan'
    };
    handleQualityChange(next[graphicsQuality]);
  };

  // Timer interval effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (gameMode === 'gameplay') {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameMode]);

  // Global ESC key listener for Pause Menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (gameMode === 'gameplay' && !activeJavaneseDialog) {
          sound.playClick();
          engineRef.current?.fpsController.setEnabled(false);
          setGameMode('paused');
        } else if (gameMode === 'cutscene') {
          // Skip cutscene
          engineRef.current?.cutsceneController.skip();
        } else if (gameMode === 'paused') {
          handleResume();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameMode, activeJavaneseDialog]);

  // Initialize or teardown 3D engine
  const initEngine = () => {
    if (!containerRef.current) return;
    if (engineRef.current) {
      engineRef.current.destroy();
      engineRef.current = null;
    }

    const engine = new GameEngine(containerRef.current, {
      onScoreChange: (newScore, delta, message, isSuccess) => {
        setScore(newScore);
        if (delta > 0 && isSuccess) {
          setCorrectCount((prev) => prev + 1);
        } else if (delta < 0) {
          setMistakeCount((prev) => prev + 1);
        }

        setFeedback({
          message,
          isSuccess,
          id: Date.now()
        });

        setTimeout(() => {
          setFeedback((current) => (current?.id === current?.id ? null : current));
        }, 3200);
      },

      onMissionProgress: (curr, total, label) => {
        setMissionCurrent(curr);
        setMissionTotal(total);
        setMissionLabel(label);
      },

      onHeldItemChange: (heldName, category) => {
        setHeldItemName(heldName);
        setHeldCategory(category);
      },

      onCutsceneChange: (step, index, total) => {
        setCutsceneStep(step);
        setCutsceneIndex(index);
        setCutsceneTotal(total);
        if (step) {
          setGameMode('cutscene');
        } else {
          setGameMode('gameplay');
        }
      },

      onAreaChange: (area) => {
        setCurrentArea(area);
      },

      onGameComplete: () => {
        setGameMode('game_over');
      },

      onTargetChange: (t) => {
        setTarget(t);
      },

      onOpenJavaneseDialog: (question, index, total) => {
        if (document.pointerLockElement) {
          try {
            document.exitPointerLock();
          } catch (e) {
            // Ignore exit lock errors
          }
        }
        setActiveJavaneseDialog({ question, index, total });
      },

      onCloseJavaneseDialog: () => {
        setActiveJavaneseDialog(null);
      },

      onShoppingListUpdate: (list) => {
        setShoppingList(list);
      },

      onFinalScoreSummary: (summary) => {
        setScoreBreakdown(summary);
      }
    });

    engine.fpsController.onLockChange = (locked) => {
      setIsPointerLocked(locked);
    };

    engineRef.current = engine;
  };

  // Start game from Main Menu
  const handleStartGame = (profile: StudentProfile) => {
    setStudentProfile(profile);
    setScore(0);
    setElapsedTime(0);
    setCorrectCount(0);
    setMistakeCount(0);
    setGameMode('cutscene');

    setTimeout(() => {
      initEngine();
      engineRef.current?.startArea('sekolah', true);
    }, 50);
  };

  const handleResume = () => {
    setGameMode('gameplay');
    engineRef.current?.fpsController.setEnabled(true);
    engineRef.current?.fpsController.requestPointerLock();
  };

  const handleRestartArea = () => {
    setGameMode('gameplay');
    engineRef.current?.startArea(currentArea, false);
    engineRef.current?.fpsController.setEnabled(true);
  };

  const handleSwitchArea = (area: AreaId) => {
    setCurrentArea(area);
    setGameMode('gameplay');
    engineRef.current?.startArea(area, false);
    engineRef.current?.fpsController.setEnabled(true);
  };

  const handleExitToMenu = () => {
    if (engineRef.current) {
      engineRef.current.destroy();
      engineRef.current = null;
    }
    setGameMode('menu');
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.setMuted(next);
  };

  const handleVirtualInteract = () => {
    engineRef.current?.handleInteraction();
  };

  const handleRequestPointerLock = () => {
    engineRef.current?.fpsController.requestPointerLock();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans select-none">
      {/* 3D WebGL Canvas Container */}
      <div
        ref={containerRef}
        className={`w-full h-full ${gameMode === 'menu' || gameMode === 'teacher_dashboard' ? 'hidden' : 'block'}`}
      />

      {/* Main Menu Screen */}
      {gameMode === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onOpenTeacherDashboard={() => setGameMode('teacher_dashboard')}
        />
      )}

      {/* Teacher Dashboard View */}
      {gameMode === 'teacher_dashboard' && (
        <TeacherDashboard onBackToMenu={() => setGameMode('menu')} />
      )}

      {/* Gameplay HUD */}
      {gameMode === 'gameplay' && (
        <>
          <HUD
            score={score}
            missionLabel={missionLabel}
            missionCurrent={missionCurrent}
            missionTotal={missionTotal}
            areaId={currentArea}
            heldItemName={heldItemName}
            heldCategory={heldCategory}
            shoppingList={shoppingList}
            target={target}
            feedback={feedback}
            timeSeconds={elapsedTime}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onPause={() => {
              engineRef.current?.fpsController.setEnabled(false);
              setGameMode('paused');
            }}
            onVirtualInteract={handleVirtualInteract}
            isPointerLocked={isPointerLocked}
            onRequestPointerLock={handleRequestPointerLock}
          />
          <TouchControls
            onVirtualInteract={handleVirtualInteract}
            onMove={(x, z, sprint) => engineRef.current?.fpsController.setVirtualMovement(x, z, sprint)}
            onRotate={(dx, dy) => engineRef.current?.fpsController.rotateBy(dx, dy)}
            hasTarget={!!target}
            targetPrompt={target?.prompt}
          />
        </>
      )}

      {/* Javanese Quiz Dialog Modal (Sekolah blackboard, Rumah Ibu, Pasar merchants) */}
      {activeJavaneseDialog && (
        <JavaneseDialogModal
          question={activeJavaneseDialog.question}
          questionIndex={activeJavaneseDialog.index}
          totalQuestions={activeJavaneseDialog.total}
          onAnswerSelected={(isCorrect, points) => {
            engineRef.current?.onJavaneseAnswer(isCorrect, points);
            if (isCorrect) {
              setScore(engineRef.current?.score ?? (score + points));
              setCorrectCount((prev) => prev + 1);
            } else {
              setMistakeCount((prev) => prev + 1);
            }
          }}
          onQuestionCompleted={() => {
            engineRef.current?.onJavaneseStepComplete();
          }}
          onClose={() => {
            setActiveJavaneseDialog(null);
            engineRef.current?.fpsController.setEnabled(true);
          }}
        />
      )}

      {/* Cinematic Cutscene Overlay */}
      {gameMode === 'cutscene' && (
        <CutsceneOverlay
          step={cutsceneStep}
          stepIndex={cutsceneIndex}
          totalSteps={cutsceneTotal}
          onSkip={() => engineRef.current?.cutsceneController.skip()}
        />
      )}

      {/* Pause Menu Modal */}
      {gameMode === 'paused' && (
        <PauseMenu
          onResume={handleResume}
          onRestartArea={handleRestartArea}
          onSwitchArea={handleSwitchArea}
          onExitToMenu={handleExitToMenu}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          currentArea={currentArea}
          graphicsQuality={graphicsQuality}
          onChangeQuality={handleQualityChange}
        />
      )}

      {/* Game Over / Victory Modal */}
      {gameMode === 'game_over' && studentProfile && (
        <GameOverModal
          profile={studentProfile}
          score={score}
          scoreSekolah={scoreBreakdown.sekolah}
          scoreRumah={scoreBreakdown.rumah}
          scorePasar={scoreBreakdown.pasar}
          correctCount={correctCount}
          mistakeCount={mistakeCount}
          totalSeconds={elapsedTime}
          missionsCount={3}
          onRestart={() => {
            setScore(0);
            setElapsedTime(0);
            setCorrectCount(0);
            setMistakeCount(0);
            setGameMode('cutscene');
            engineRef.current?.resetGame();
          }}
          onOpenDashboard={() => {
            if (engineRef.current) {
              engineRef.current.destroy();
              engineRef.current = null;
            }
            setGameMode('teacher_dashboard');
          }}
        />
      )}
    </div>
  );
}
