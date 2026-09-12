import React from 'react';
import { Shuffle, SlidersHorizontal, Grid, Unlock, Zap } from 'lucide-react';
import { LayoutPreset } from '../types/seating';

interface ActionBarProps {
  onShuffle: (immediate: boolean) => void;
  onOpenSettings: () => void;
  layoutPreset: LayoutPreset;
  onToggleLayout: () => void;
  lockedCount: number;
  onUnlockAll: () => void;
  isShuffling: boolean;
}

export const ActionBar: React.FC<ActionBarProps> = ({
  onShuffle,
  onOpenSettings,
  layoutPreset,
  onToggleLayout,
  lockedCount,
  onUnlockAll,
  isShuffling,
}) => {
  return (
    <div className="floating-action-bar">
      <button
        type="button"
        className="action-btn-main"
        onClick={() => onShuffle(false)}
        disabled={isShuffling}
        title="1~2초 카운트다운과 함께 자리를 무작위로 섞습니다"
      >
        <Shuffle size={18} />
        <span>자리 섞기</span>
      </button>

      <button
        type="button"
        className="action-btn-sub"
        onClick={() => onShuffle(true)}
        disabled={isShuffling}
        title="카운트다운 없이 즉시 자리를 섞습니다"
      >
        <Zap size={15} />
        <span>즉시 섞기</span>
      </button>

      <div className="action-divider" />

      <button
        type="button"
        className="action-btn-sub"
        onClick={onToggleLayout}
        title="2열 짝꿍 배열과 1열 단독 배열을 전환합니다"
      >
        <Grid size={15} />
        <span>{layoutPreset === 'pair' ? '짝꿍(2-2) 배치' : '단독(1-1) 배치'}</span>
      </button>

      {lockedCount > 0 && (
        <button
          type="button"
          className="action-btn-sub"
          onClick={onUnlockAll}
          title="모든 자리의 고정(핀)을 해제합니다"
        >
          <Unlock size={15} />
          <span>고정 해제 ({lockedCount})</span>
        </button>
      )}

      <div className="action-divider" />

      <button
        type="button"
        className="action-btn-sub"
        onClick={onOpenSettings}
        title="학생 수, 교실 크기(행/열), 학생 명단을 설정합니다"
      >
        <SlidersHorizontal size={15} />
        <span>교실 설정</span>
      </button>
    </div>
  );
};
