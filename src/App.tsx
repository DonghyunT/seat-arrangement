import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { SeatingAppState, GridConfig, Seat, Student } from './types/seating';
import {
  loadSavedState,
  saveStateToStorage,
  getDefaultState,
} from './utils/storage';
import {
  shuffleSeats,
  swapSeats,
  updateClassroomDimensions,
} from './utils/seatingLogic';
import { sound } from './utils/sound';

import { Header } from './components/Header';
import { BoardBar } from './components/BoardBar';
import { SeatingGrid } from './components/SeatingGrid';
import { ActionBar } from './components/ActionBar';
import { CountdownOverlay } from './components/CountdownOverlay';
import { SettingsModal } from './components/SettingsModal';

import './styles/index.css';
import './styles/animations.css';

export const App: React.FC = () => {
  const [appState, setAppState] = useState<SeatingAppState>(() => loadSavedState());
  const [history, setHistory] = useState<{ past: Seat[][]; future: Seat[][] }>({
    past: [],
    future: [],
  });

  const [isShuffling, setIsShuffling] = useState(false);
  const [showCountdown, setShowCountdown] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sync sound manager enabled state
  useEffect(() => {
    sound.setEnabled(appState.soundEnabled);
  }, [appState.soundEnabled]);

  // Persist state to local storage
  useEffect(() => {
    saveStateToStorage(appState);
  }, [appState]);

  // Push seats snapshot to undo history
  const pushHistory = useCallback((currentSeats: Seat[]) => {
    setHistory((prev) => ({
      past: [...prev.past.slice(-20), currentSeats], // Keep last 20 steps
      future: [],
    }));
  }, []);

  const handleUndo = useCallback(() => {
    if (history.past.length === 0) return;
    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);

    setHistory((prev) => ({
      past: newPast,
      future: [appState.seats, ...prev.future],
    }));

    setAppState((prev) => ({
      ...prev,
      seats: previous,
    }));
    sound.playClick('low');
  }, [history.past, appState.seats]);

  const handleRedo = useCallback(() => {
    if (history.future.length === 0) return;
    const next = history.future[0];
    const newFuture = history.future.slice(1);

    setHistory((prev) => ({
      past: [...prev.past, appState.seats],
      future: newFuture,
    }));

    setAppState((prev) => ({
      ...prev,
      seats: next,
    }));
    sound.playClick('high');
  }, [history.future, appState.seats]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid firing shortcuts when typing in inputs/textareas
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Execute random seating shuffle
  const executeShuffle = useCallback(() => {
    pushHistory(appState.seats);
    setIsShuffling(true);
    sound.playShuffle();

    const newSeats = shuffleSeats(appState.seats, appState.students);

    // Short card animation duration
    setTimeout(() => {
      setAppState((prev) => ({
        ...prev,
        seats: newSeats,
      }));
      setIsShuffling(false);

      // Cheerful subtle confetti pop
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.75 },
          colors: ['#3182F6', '#60A5FA', '#93C5FD', '#FCD34D'],
        });
      } catch {
        // ignore
      }
    }, 550);
  }, [appState.seats, appState.students, pushHistory]);

  const handleShuffleClick = (immediate: boolean) => {
    if (immediate) {
      executeShuffle();
    } else {
      setShowCountdown(true);
    }
  };

  const handleCountdownComplete = () => {
    setShowCountdown(false);
    executeShuffle();
  };

  // Seat Swap
  const handleSwapSeats = (seatAId: string, seatBId: string) => {
    pushHistory(appState.seats);
    const updated = swapSeats(appState.seats, seatAId, seatBId);
    setAppState((prev) => ({ ...prev, seats: updated }));
    sound.playClick('high');
  };

  // Toggle seat lock/pin
  const handleToggleLock = (seatId: string) => {
    pushHistory(appState.seats);
    setAppState((prev) => ({
      ...prev,
      seats: prev.seats.map((seat) => {
        if (seat.id === seatId) {
          const nextLocked = !seat.isLocked;
          sound.playClick(nextLocked ? 'high' : 'low');
          return { ...seat, isLocked: nextLocked };
        }
        return seat;
      }),
    }));
  };

  // Toggle aisle / walkway
  const handleToggleAisle = (seatId: string) => {
    pushHistory(appState.seats);
    setAppState((prev) => ({
      ...prev,
      seats: prev.seats.map((seat) => {
        if (seat.id === seatId) {
          const nextAisle = !seat.isAisle;
          return {
            ...seat,
            isAisle: nextAisle,
            studentId: nextAisle ? null : seat.studentId,
            isLocked: nextAisle ? false : seat.isLocked,
          };
        }
        return seat;
      }),
    }));
    sound.playClick('low');
  };

  // Assign specific student to a seat
  const handleAssignStudent = (seatId: string, studentId: number | null) => {
    pushHistory(appState.seats);
    setAppState((prev) => {
      // If student was already assigned elsewhere, swap or clear previous seat
      return {
        ...prev,
        seats: prev.seats.map((s) => {
          if (s.id === seatId) {
            return { ...s, studentId, isAisle: false };
          }
          if (studentId !== null && s.studentId === studentId) {
            return { ...s, studentId: null };
          }
          return s;
        }),
      };
    });
    sound.playClick('high');
  };

  // Unlock all seats
  const handleUnlockAll = () => {
    pushHistory(appState.seats);
    setAppState((prev) => ({
      ...prev,
      seats: prev.seats.map((s) => ({ ...s, isLocked: false })),
    }));
    sound.playClick('low');
  };

  // Toggle view mode: teacher vs student
  const handleToggleViewMode = () => {
    setAppState((prev) => ({
      ...prev,
      viewMode: prev.viewMode === 'teacher' ? 'student' : 'teacher',
    }));
    sound.playClick('high');
  };

  // Toggle pair layout (2-2-2) vs single layout (1-1-1)
  const handleToggleLayout = () => {
    setAppState((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        layoutPreset: prev.config.layoutPreset === 'pair' ? 'single' : 'pair',
      },
    }));
    sound.playClick('high');
  };

  // Reset to initial clean state
  const handleReset = () => {
    if (window.confirm('모든 자리 배치를 초기화하고 새로 시작하시겠습니까?')) {
      pushHistory(appState.seats);
      const fresh = getDefaultState();
      setAppState({
        ...fresh,
        soundEnabled: appState.soundEnabled,
      });
      sound.playClick('low');
    }
  };

  // Print current layout
  const handlePrint = () => {
    window.print();
  };

  // Save settings from modal
  const handleSaveSettings = (
    newConfig: GridConfig,
    newStudentNames: { id: number; name: string }[]
  ) => {
    pushHistory(appState.seats);
    const namesMap = new Map(newStudentNames.map((n) => [n.id, n.name]));

    const updatedStudentsList: Student[] = Array.from(
      { length: newConfig.totalStudents },
      (_, idx) => {
        const id = idx + 1;
        return {
          id,
          number: id,
          name: namesMap.get(id) || `${id}번`,
        };
      }
    );

    const { seats: updatedSeats, students: finalStudents } = updateClassroomDimensions(
      appState.seats,
      updatedStudentsList,
      newConfig
    );

    setAppState((prev) => ({
      ...prev,
      config: newConfig,
      students: finalStudents,
      seats: updatedSeats,
    }));
    sound.playClick('high');
  };

  const lockedCount = appState.seats.filter((s) => s.isLocked).length;

  return (
    <div className="app-container">
      {/* Header */}
      <Header
        config={appState.config}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onPrint={handlePrint}
        onReset={handleReset}
        soundEnabled={appState.soundEnabled}
        onToggleSound={() =>
          setAppState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
      />

      {/* Blackboard & Teacher Desk */}
      <BoardBar
        viewMode={appState.viewMode}
        onToggleViewMode={handleToggleViewMode}
      />

      {/* Seating Grid */}
      <SeatingGrid
        config={appState.config}
        seats={appState.seats}
        students={appState.students}
        viewMode={appState.viewMode}
        isShuffling={isShuffling}
        onSwapSeats={handleSwapSeats}
        onToggleLock={handleToggleLock}
        onToggleAisle={handleToggleAisle}
        onAssignStudent={handleAssignStudent}
      />

      {/* Floating Action Bar */}
      <ActionBar
        onShuffle={handleShuffleClick}
        onOpenSettings={() => setIsSettingsOpen(true)}
        layoutPreset={appState.config.layoutPreset}
        onToggleLayout={handleToggleLayout}
        lockedCount={lockedCount}
        onUnlockAll={handleUnlockAll}
        isShuffling={isShuffling}
      />

      {/* Countdown Overlay on Shuffle */}
      {showCountdown && (
        <CountdownOverlay
          onComplete={handleCountdownComplete}
          onCancel={() => setShowCountdown(false)}
        />
      )}

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        config={appState.config}
        students={appState.students}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
};
