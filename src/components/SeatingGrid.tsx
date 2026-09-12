import React, { useState } from 'react';
import { Seat, Student, GridConfig, ViewMode } from '../types/seating';
import { SeatCard } from './SeatCard';
import { SeatPopover } from './SeatPopover';
import { ArrowRightLeft } from 'lucide-react';

interface SeatingGridProps {
  config: GridConfig;
  seats: Seat[];
  students: Student[];
  viewMode: ViewMode;
  isShuffling: boolean;
  onSwapSeats: (seatAId: string, seatBId: string) => void;
  onToggleLock: (seatId: string) => void;
  onToggleAisle: (seatId: string) => void;
  onAssignStudent: (seatId: string, studentId: number | null) => void;
}

export const SeatingGrid: React.FC<SeatingGridProps> = ({
  config,
  seats,
  students,
  viewMode,
  isShuffling,
  onSwapSeats,
  onToggleLock,
  onToggleAisle,
  onAssignStudent,
}) => {
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [draggedSeatId, setDraggedSeatId] = useState<string | null>(null);
  const [popoverState, setPopoverState] = useState<{
    seatId: string;
    position: { x: number; y: number };
  } | null>(null);

  // Student map for fast lookup
  const studentMap = React.useMemo(() => {
    const map = new Map<number, Student>();
    students.forEach((s) => map.set(s.id, s));
    return map;
  }, [students]);

  // Set of already assigned student IDs
  const assignedStudentIds = React.useMemo(() => {
    const set = new Set<number>();
    seats.forEach((seat) => {
      if (seat.studentId !== null) set.add(seat.studentId);
    });
    return set;
  }, [seats]);

  // Click-to-swap handling
  const handleSeatClick = (seat: Seat) => {
    // If shift key or right click is used, or user clicked an aisle, handle gracefully
    if (selectedSeatId === null) {
      // First seat selected
      setSelectedSeatId(seat.id);
    } else if (selectedSeatId === seat.id) {
      // Unselect if clicked again
      setSelectedSeatId(null);
    } else {
      // Second seat selected: perform swap!
      onSwapSeats(selectedSeatId, seat.id);
      setSelectedSeatId(null);
    }
  };

  const handleContextMenu = (seat: Seat, e: React.MouseEvent) => {
    e.preventDefault();
    setPopoverState({
      seatId: seat.id,
      position: { x: e.clientX, y: e.clientY },
    });
  };

  // Drag and drop handlers
  const handleDragStart = (seatId: string, e: React.DragEvent) => {
    setDraggedSeatId(seatId);
    e.dataTransfer.setData('text/plain', seatId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (targetSeatId: string, e: React.DragEvent) => {
    e.preventDefault();
    const sourceSeatId = e.dataTransfer.getData('text/plain') || draggedSeatId;
    if (sourceSeatId && sourceSeatId !== targetSeatId) {
      onSwapSeats(sourceSeatId, targetSeatId);
    }
    setDraggedSeatId(null);
  };

  // Organize seats in grid rows/cols according to viewMode
  const displayedSeats = React.useMemo(() => {
    const grid: Seat[][] = [];
    for (let r = 0; r < config.rows; r++) {
      grid[r] = [];
    }

    seats.forEach((seat) => {
      if (seat.row < config.rows && seat.col < config.cols) {
        grid[seat.row][seat.col] = seat;
      }
    });

    if (viewMode === 'student') {
      // Flip view: Invert rows and cols for student's forward-looking perspective
      return grid
        .map((row) => [...row].reverse())
        .reverse();
    }

    return grid;
  }, [seats, config.rows, config.cols, viewMode]);

  const activePopoverSeat = popoverState
    ? seats.find((s) => s.id === popoverState.seatId)
    : null;

  return (
    <div className="seating-wrapper">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        {selectedSeatId && (
          <div className="swap-banner">
            <ArrowRightLeft size={16} />
            <span>맞바꿀 다른 좌석을 클릭하세요. (선택 취소: 선택한 좌석 다시 클릭)</span>
            <button
              type="button"
              onClick={() => setSelectedSeatId(null)}
              style={{
                marginLeft: '12px',
                fontSize: '0.8rem',
                textDecoration: 'underline',
                color: 'var(--color-primary-hover)',
              }}
            >
              취소
            </button>
          </div>
        )}

        <div
          className={`seating-grid ${config.layoutPreset === 'pair' ? 'layout-pair' : 'layout-single'}`}
          style={{
            gridTemplateColumns: `repeat(${config.cols}, auto)`,
          }}
        >
          {displayedSeats.map((rowSeats) =>
            rowSeats.map((seat) => {
              if (!seat) return null;
              const student = seat.studentId ? studentMap.get(seat.studentId) || null : null;
              const isSelected = selectedSeatId === seat.id;

              // In pair layout, add gap after every 2nd col (col 1, col 3, col 5...)
              const isPairBreak =
                config.layoutPreset === 'pair' &&
                (viewMode === 'student'
                  ? (config.cols - 1 - seat.col) % 2 === 1 && seat.col !== 0
                  : seat.col % 2 === 1 && seat.col !== config.cols - 1);

              return (
                <div
                  key={seat.id}
                  className={isPairBreak ? 'seat-col-pair-break' : ''}
                >
                  <SeatCard
                    seat={seat}
                    student={student}
                    isSelected={isSelected}
                    isShuffling={isShuffling}
                    onSelect={() => handleSeatClick(seat)}
                    onToggleLock={(e) => {
                      e.stopPropagation();
                      onToggleLock(seat.id);
                    }}
                    onDragStart={(e) => handleDragStart(seat.id, e)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragLeave={() => {}}
                    onDrop={(e) => handleDrop(seat.id, e)}
                    onContextMenu={(e) => handleContextMenu(seat, e)}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>

      {activePopoverSeat && (
        <SeatPopover
          seat={activePopoverSeat}
          student={activePopoverSeat.studentId ? studentMap.get(activePopoverSeat.studentId) || null : null}
          allStudents={students}
          assignedStudentIds={assignedStudentIds}
          position={popoverState!.position}
          onClose={() => setPopoverState(null)}
          onAssignStudent={(studentId) => onAssignStudent(activePopoverSeat.id, studentId)}
          onToggleLock={() => onToggleLock(activePopoverSeat.id)}
          onToggleAisle={() => onToggleAisle(activePopoverSeat.id)}
        />
      )}
    </div>
  );
};
