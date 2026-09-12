import React, { useEffect, useState } from 'react';
import { sound } from '../utils/sound';

interface CountdownOverlayProps {
  onComplete: () => void;
  onCancel: () => void;
}

export const CountdownOverlay: React.FC<CountdownOverlayProps> = ({
  onComplete,
  onCancel,
}) => {
  const [step, setStep] = useState<number>(2);

  useEffect(() => {
    // Initial sound
    sound.playTick(600);

    const timer1 = setTimeout(() => {
      setStep(1);
      sound.playTick(800);
    }, 850);

    const timer2 = setTimeout(() => {
      setStep(0);
      sound.playChime();
    }, 1700);

    const timer3 = setTimeout(() => {
      onComplete();
    }, 2100);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete]);

  return (
    <div className="countdown-overlay" onClick={onCancel} title="클릭 시 건너뛰기">
      <div className="countdown-number">
        {step > 0 ? step : '✨'}
      </div>
      <div className="countdown-text">
        {step > 0 ? '자리를 섞고 있습니다...' : '새로운 자리 배치 완료!'}
      </div>
      <div style={{ marginTop: '20px', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)' }}>
        (화면을 클릭하면 바로 확인합니다)
      </div>
    </div>
  );
};
