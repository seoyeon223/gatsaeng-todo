import { useState } from 'react';
import {
  HABIT_BASE_POINTS,
  HABIT_EXAMPLES,
  RESISTANCE_CONFIG,
  RESISTANCE_ORDER,
  type Habit,
  type Resistance,
} from '../types';

export default function AddHabitForm({
  habit,
  onAdd,
  onEdit,
  onClose,
}: {
  habit?: Habit;
  onAdd: (name: string, resistance: Resistance) => void;
  onEdit: (id: string, name: string, resistance: Resistance) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(habit?.name ?? '');
  const [resistance, setResistance] = useState<Resistance>(habit?.resistance ?? 'normal');
  const isEditing = !!habit;

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (isEditing) {
      onEdit(habit.id, trimmed, resistance);
    } else {
      onAdd(trimmed, resistance);
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <h2>{isEditing ? '습관 수정' : '참을 습관 등록'}</h2>
        <input
          autoFocus
          className="text-input"
          placeholder="예: 야식 참기"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />

        <div className="grade-picker">
          {RESISTANCE_ORDER.map((key) => {
            const cfg = RESISTANCE_CONFIG[key];
            return (
              <button
                key={key}
                className={`grade-option ${resistance === key ? 'selected' : ''}`}
                style={{ '--grade-color': cfg.color } as React.CSSProperties}
                onClick={() => setResistance(key)}
                type="button"
              >
                <span className="grade-option-label">{cfg.label}</span>
                <span className="grade-option-points">+{HABIT_BASE_POINTS[key]}p</span>
                <span className="grade-option-examples">{HABIT_EXAMPLES[key].join(' · ')}</span>
              </button>
            );
          })}
        </div>

        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose} type="button">
            취소
          </button>
          <button className="btn-primary" onClick={submit} type="button" disabled={!name.trim()}>
            {isEditing ? '수정하기' : '등록하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
