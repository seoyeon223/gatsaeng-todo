import { useState } from 'react';
import { RESISTANCE_CONFIG, RESISTANCE_ORDER, TODO_BASE_POINTS, type Resistance, type Todo } from '../types';

export default function AddTodoForm({
  todo,
  onAdd,
  onEdit,
  onClose,
}: {
  todo?: Todo;
  onAdd: (title: string, resistance: Resistance) => void;
  onEdit: (id: string, title: string, resistance: Resistance) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(todo?.title ?? '');
  const [resistance, setResistance] = useState<Resistance>(todo?.resistance ?? 'normal');
  const isEditing = !!todo;

  const submit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    if (isEditing) {
      onEdit(todo.id, trimmed, resistance);
    } else {
      onAdd(trimmed, resistance);
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <h2>{isEditing ? '할 일 수정' : '할 일 추가'}</h2>
        <input
          autoFocus
          className="text-input"
          placeholder="예: 설거지하기"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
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
                <span className="grade-option-points">+{TODO_BASE_POINTS[key]}p</span>
                <span className="grade-option-examples">{cfg.examples.join(' · ')}</span>
              </button>
            );
          })}
        </div>

        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose} type="button">
            취소
          </button>
          <button className="btn-primary" onClick={submit} type="button" disabled={!title.trim()}>
            {isEditing ? '수정하기' : '추가하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
