import React, { useState } from 'react';
import { X, Users, LayoutGrid, ClipboardCheck, AlertCircle } from 'lucide-react';
import { GridConfig, Student } from '../types/seating';

interface SettingsModalProps {
  isOpen: boolean;
  config: GridConfig;
  students: Student[];
  onClose: () => void;
  onSave: (newConfig: GridConfig, newStudentNames: { id: number; name: string }[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  config,
  students,
  onClose,
  onSave,
}) => {
  const [rows, setRows] = useState(config.rows);
  const [cols, setCols] = useState(config.cols);
  const [totalStudents, setTotalStudents] = useState(config.totalStudents);
  const [activeTab, setActiveTab] = useState<'grid' | 'paste' | 'list'>('grid');

  // Textarea for bulk student names pasting
  const [pasteText, setPasteText] = useState(() =>
    students.map((s) => s.name).join('\n')
  );

  // Individual student names map
  const [studentNames, setStudentNames] = useState<Record<number, string>>(() => {
    const map: Record<number, string> = {};
    students.forEach((s) => {
      map[s.id] = s.name;
    });
    return map;
  });

  if (!isOpen) return null;

  const totalSeats = rows * cols;
  const isSeatShortage = totalSeats < totalStudents;

  const handleBulkPasteApply = () => {
    const lines = pasteText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length > 0) {
      const updatedNames: Record<number, string> = { ...studentNames };
      lines.forEach((line, idx) => {
        const studentId = idx + 1;
        // Clean out leading numbers like "1.", "1)", "1번"
        const cleanName = line.replace(/^\d+[\.\)\번\s\-]+/, '').trim() || line;
        updatedNames[studentId] = cleanName;
      });

      setStudentNames(updatedNames);
      if (lines.length > totalStudents) {
        setTotalStudents(lines.length);
        if (rows * cols < lines.length) {
          // Auto adjust rows if needed
          setRows(Math.ceil(lines.length / cols));
        }
      }
      alert(`${lines.length}명의 학생 이름이 명단에 적용되었습니다.`);
    }
  };

  const handleSave = () => {
    const namesList: { id: number; name: string }[] = [];
    for (let i = 1; i <= totalStudents; i++) {
      namesList.push({
        id: i,
        name: studentNames[i] && studentNames[i].trim() ? studentNames[i].trim() : `${i}번`,
      });
    }

    onSave(
      {
        ...config,
        rows,
        cols,
        totalStudents,
      },
      namesList
    );
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">교실 및 학생 설정</h2>
          <button type="button" className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: '12px' }}>
          <button
            type="button"
            className={`header-btn ${activeTab === 'grid' ? 'active' : ''}`}
            onClick={() => setActiveTab('grid')}
          >
            <LayoutGrid size={15} />
            <span>교실 크기 & 인원</span>
          </button>
          <button
            type="button"
            className={`header-btn ${activeTab === 'paste' ? 'active' : ''}`}
            onClick={() => setActiveTab('paste')}
          >
            <ClipboardCheck size={15} />
            <span>명단 일괄 등록</span>
          </button>
          <button
            type="button"
            className={`header-btn ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            <Users size={15} />
            <span>학생 이름 수정</span>
          </button>
        </div>

        {/* Tab 1: Grid & Student Count */}
        {activeTab === 'grid' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="form-group">
              <label className="form-label">학생 수 (명)</label>
              <input
                type="number"
                className="form-input"
                min={1}
                max={60}
                value={totalStudents}
                onChange={(e) => setTotalStudents(Math.max(1, parseInt(e.target.value) || 1))}
              />
              <span className="form-helper">학급 전체 학생 수입니다. (기본: 24명)</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">교실 세로 (행)</label>
                <input
                  type="number"
                  className="form-input"
                  min={2}
                  max={10}
                  value={rows}
                  onChange={(e) => setRows(Math.max(2, parseInt(e.target.value) || 2))}
                />
                <span className="form-helper">앞뒤 줄 수 (기본: 4행)</span>
              </div>

              <div className="form-group">
                <label className="form-label">교실 가로 (열)</label>
                <input
                  type="number"
                  className="form-input"
                  min={2}
                  max={12}
                  value={cols}
                  onChange={(e) => setCols(Math.max(2, parseInt(e.target.value) || 2))}
                />
                <span className="form-helper">좌우 줄 수 (기본: 6열)</span>
              </div>
            </div>

            {isSeatShortage && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--color-danger-light)',
                  color: 'var(--color-danger)',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                }}
              >
                <AlertCircle size={18} />
                <span>
                  총 좌석 수({totalSeats}자리)가 학생 수({totalStudents}명)보다 적습니다. 행 또는 열을 늘려주세요.
                </span>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Bulk paste */}
        {activeTab === 'paste' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">출석부 명단 붙여넣기</label>
              <textarea
                className="form-input form-textarea"
                placeholder={`학생 이름을 한 줄에 한 명씩 입력하거나 복사해 붙여넣으세요. 예시:\n김철수\n이영희\n박민수`}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={8}
              />
              <span className="form-helper">
                '1. 김철수' 또는 '1번 김철수'와 같이 번호가 적혀 있어도 자동으로 이름만 추출됩니다.
              </span>
            </div>
            <button
              type="button"
              className="btn-secondary"
              style={{ alignSelf: 'flex-start' }}
              onClick={handleBulkPasteApply}
            >
              명단 일괄 적용하기
            </button>
          </div>
        )}

        {/* Tab 3: Individual list */}
        {activeTab === 'list' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '320px', overflowY: 'auto' }}>
            <span className="form-helper" style={{ marginBottom: '4px' }}>
              학생별 이름을 확인하고 직접 변경할 수 있습니다.
            </span>
            {Array.from({ length: totalStudents }, (_, i) => i + 1).map((num) => (
              <div
                key={num}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '6px 0',
                  borderBottom: '1px solid var(--color-border-light)',
                }}
              >
                <span className="student-num-badge" style={{ minWidth: '40px', textAlign: 'center' }}>
                  {num}번
                </span>
                <input
                  type="text"
                  className="form-input"
                  style={{ padding: '6px 12px', flex: 1 }}
                  value={studentNames[num] || ''}
                  placeholder={`${num}번`}
                  onChange={(e) =>
                    setStudentNames({
                      ...studentNames,
                      [num]: e.target.value,
                    })
                  }
                />
              </div>
            ))}
          </div>
        )}

        {/* Modal Footer */}
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            취소
          </button>
          <button type="button" className="btn-primary" onClick={handleSave}>
            설정 저장
          </button>
        </div>
      </div>
    </div>
  );
};
