import React from 'react';
import { RotateCcw, RotateCw, Printer, Volume2, VolumeX, Rotate3d, Users } from 'lucide-react';
import { GridConfig } from '../types/seating';

interface HeaderProps {
  config: GridConfig;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onPrint: () => void;
  onReset: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onPrint,
  onReset,
  soundEnabled,
  onToggleSound,
}) => {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="header-icon">
          <Users size={24} />
        </div>
        <div className="header-title-group">
          <h1 className="header-title">학급 자리 배치</h1>
          <span className="header-subtitle">
            학생 {config.totalStudents}명 · {config.rows}행 {config.cols}열
          </span>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="header-btn"
          onClick={onUndo}
          disabled={!canUndo}
          title="실행 취소 (Ctrl+Z)"
        >
          <RotateCcw size={15} />
          <span>되돌리기</span>
        </button>

        <button
          type="button"
          className="header-btn"
          onClick={onRedo}
          disabled={!canRedo}
          title="다시 실행 (Ctrl+Y)"
        >
          <RotateCw size={15} />
          <span>다시</span>
        </button>

        <button
          type="button"
          className="header-btn"
          onClick={onToggleSound}
          title={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{soundEnabled ? '소리 켬' : '음소거'}</span>
        </button>

        <button
          type="button"
          className="header-btn"
          onClick={onPrint}
          title="A4 용지로 인쇄"
        >
          <Printer size={16} />
          <span>인쇄하기</span>
        </button>

        <button
          type="button"
          className="header-btn"
          onClick={onReset}
          title="처음 상태로 좌석 초기화"
        >
          <Rotate3d size={16} />
          <span>초기화</span>
        </button>
      </div>
    </header>
  );
};
