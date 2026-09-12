import React from 'react';
import { Pin, PinOff, Armchair } from 'lucide-react';
import { Seat, Student } from '../types/seating';

interface SeatCardProps {
  seat: Seat;
  student: Student | null;
  isSelected: boolean;
  isShuffling: boolean;
  onSelect: () => void;
  onToggleLock: (e: React.MouseEvent) => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const SeatCard: React.FC<SeatCardProps> = ({
  seat,
  student,
  isSelected,
  isShuffling,
  onSelect,
  onToggleLock,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onContextMenu,
}) => {
  const [isDragOver, setIsDragOver] = React.useState(false);

  // If marked as aisle (walkway / empty spot)
  if (seat.isAisle) {
    return (
      <div
        className="seat-card aisle"
        onClick={onSelect}
        onContextMenu={onContextMenu}
        title="통로 / 빈 공간 (클릭 시 일반 좌석으로 변경)"
      >
        <div className="seat-top">
          <span className="aisle-seat-text">통로</span>
        </div>
        <div className="seat-body">
          <Armchair size={18} style={{ color: '#b0b8c1' }} />
          <span className="aisle-seat-text" style={{ marginTop: '4px' }}>빈 공간</span>
        </div>
        <div className="seat-footer">
          <span>{seat.row + 1}-{seat.col + 1}</span>
        </div>
      </div>
    );
  }

  const handleDragOverInternal = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
    onDragOver(e);
  };

  const handleDragLeaveInternal = (e: React.DragEvent) => {
    setIsDragOver(false);
    onDragLeave(e);
  };

  const handleDropInternal = (e: React.DragEvent) => {
    setIsDragOver(false);
    onDrop(e);
  };

  const cardClasses = [
    'seat-card',
    student ? '' : 'empty',
    seat.isLocked ? 'locked' : '',
    isSelected ? 'selected' : '',
    isDragOver ? 'drag-over' : '',
    isShuffling ? 'card-shuffling' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cardClasses}
      draggable={!seat.isAisle}
      onDragStart={onDragStart}
      onDragOver={handleDragOverInternal}
      onDragLeave={handleDragLeaveInternal}
      onDrop={handleDropInternal}
      onClick={onSelect}
      onContextMenu={onContextMenu}
      title={student ? `${student.number}번 ${student.name} (클릭: 좌석 변경/스왑)` : '빈 좌석 (클릭: 학생 배정)'}
    >
      <div className="seat-top">
        {student ? (
          <span className="student-num-badge">{student.number}번</span>
        ) : (
          <span className="student-num-badge" style={{ background: '#f2f4f6', color: '#8b95a1' }}>
            빈자리
          </span>
        )}

        {student && (
          <button
            type="button"
            className={`lock-toggle-btn ${seat.isLocked ? 'is-locked' : ''}`}
            onClick={onToggleLock}
            title={seat.isLocked ? '자리 고정 해제 (랜덤 셔플 시 이동됨)' : '자리 고정하기 (랜덤 셔플 시에도 이 자리 유지)'}
          >
            {seat.isLocked ? <Pin size={13} fill="currentColor" /> : <PinOff size={13} />}
          </button>
        )}
      </div>

      <div className="seat-body">
        {student ? (
          <span className="student-name">{student.name}</span>
        ) : (
          <span className="empty-seat-text">빈 좌석</span>
        )}
      </div>

      <div className="seat-footer">
        <span>{seat.row + 1}행 {seat.col + 1}열</span>
      </div>
    </div>
  );
};
