import React from 'react';
import { ArrowLeftRight, Monitor, School } from 'lucide-react';
import { ViewMode } from '../types/seating';

interface BoardBarProps {
  viewMode: ViewMode;
  onToggleViewMode: () => void;
}

export const BoardBar: React.FC<BoardBarProps> = ({
  viewMode,
  onToggleViewMode,
}) => {
  return (
    <div className="board-container">
      <div className="board-bar">
        <div className="board-label">
          <School size={18} />
          <span>칠 판 (앞쪽)</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: '840px', padding: '0 8px' }}>
        <div style={{ flex: 1 }} />
        
        <div className="teacher-desk">
          <span>교 탁</span>
        </div>

        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="view-toggle-btn"
            onClick={onToggleViewMode}
            title="교사 시점과 학생 시점을 전환합니다"
          >
            <ArrowLeftRight size={14} />
            <Monitor size={14} />
            <span>{viewMode === 'teacher' ? '교사 시점 (교탁 기준)' : '학생 시점 (칠판 기준)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
