import React, { useEffect, useRef } from 'react';
import { Pin, PinOff, UserX, Armchair, Check } from 'lucide-react';
import { Seat, Student } from '../types/seating';

interface SeatPopoverProps {
  seat: Seat;
  student: Student | null;
  allStudents: Student[];
  assignedStudentIds: Set<number>;
  position: { x: number; y: number };
  onClose: () => void;
  onAssignStudent: (studentId: number | null) => void;
  onToggleLock: () => void;
  onToggleAisle: () => void;
}

export const SeatPopover: React.FC<SeatPopoverProps> = ({
  seat,
  student,
  allStudents,
  assignedStudentIds,
  position,
  onClose,
  onAssignStudent,
  onToggleLock,
  onToggleAisle,
}) => {
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Adjust coordinates to prevent overflow off-screen
  const left = Math.min(Math.max(16, position.x - 110), window.innerWidth - 240);
  const top = Math.min(position.y + 10, window.innerHeight - 320);

  return (
    <div
      ref={popoverRef}
      className="popover-menu"
      style={{
        position: 'fixed',
        left: `${left}px`,
        top: `${top}px`,
        width: '220px',
        zIndex: 1100,
      }}
    >
      <div style={{ padding: '6px 10px', borderBottom: '1px solid var(--color-border)', marginBottom: '4px' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text-main)' }}>
          {seat.row + 1}행 {seat.col + 1}열 좌석 설정
        </div>
        <div style={{ fontSize: '0.725rem', color: 'var(--color-text-muted)' }}>
          {seat.isAisle ? '현재 통로' : student ? `${student.number}번 ${student.name}` : '현재 빈자리'}
        </div>
      </div>

      {!seat.isAisle && student && (
        <button
          type="button"
          className="popover-item"
          onClick={() => {
            onToggleLock();
            onClose();
          }}
        >
          {seat.isLocked ? <PinOff size={15} /> : <Pin size={15} />}
          <span>{seat.isLocked ? '자리 고정 해제' : '이 자리 고정하기'}</span>
        </button>
      )}

      <button
        type="button"
        className="popover-item"
        onClick={() => {
          onToggleAisle();
          onClose();
        }}
      >
        <Armchair size={15} />
        <span>{seat.isAisle ? '일반 좌석으로 복구' : '통로/빈공간으로 전환'}</span>
      </button>

      {!seat.isAisle && student && (
        <button
          type="button"
          className="popover-item danger"
          onClick={() => {
            onAssignStudent(null);
            onClose();
          }}
        >
          <UserX size={15} />
          <span>좌석 비우기</span>
        </button>
      )}

      {!seat.isAisle && (
        <div style={{ marginTop: '6px', borderTop: '1px solid var(--color-border)', paddingTop: '6px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-sub)', padding: '4px 10px' }}>
            학생 직접 배정
          </div>
          <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
            {allStudents.map((st) => {
              const isCurrent = seat.studentId === st.id;
              const isAssignedElsewhere = assignedStudentIds.has(st.id) && !isCurrent;

              return (
                <button
                  key={st.id}
                  type="button"
                  className="popover-item"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    opacity: isAssignedElsewhere ? 0.65 : 1,
                  }}
                  onClick={() => {
                    onAssignStudent(st.id);
                    onClose();
                  }}
                >
                  <span>
                    {st.number}번 {st.name}
                  </span>
                  {isCurrent && <Check size={14} color="var(--color-primary)" />}
                  {isAssignedElsewhere && (
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>배치중</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
