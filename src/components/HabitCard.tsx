import { computeRestraintPoints, isWithinRestraintWindow } from '../lib/points';
import { RESISTANCE_CONFIG, type Habit } from '../types';

export default function HabitCard({
  habit,
  onTrigger,
  onEdit,
  onDelete,
}: {
  habit: Habit;
  onTrigger: (id: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}) {
  const cfg = RESISTANCE_CONFIG[habit.resistance];
  const now = Date.now();
  const inWindow = isWithinRestraintWindow(habit.windowStartAt, now);
  const nextIndex = inWindow ? habit.triggerCountInWindow + 1 : 1;
  const nextPoints = computeRestraintPoints(habit.resistance, nextIndex);

  const handleDelete = () => {
    if (window.confirm(`'${habit.name}'을(를) 삭제할까요?`)) {
      onDelete(habit.id);
    }
  };

  return (
    <div className="habit-card" style={{ '--grade-color': cfg.color, '--grade-glow': cfg.glow } as React.CSSProperties}>
      <div className="habit-card-top">
        <span className="todo-grade-badge">{cfg.label}</span>
        <button className="habit-name" onClick={() => onEdit(habit)} type="button">
          {habit.name}
        </button>
        <button className="todo-delete" onClick={handleDelete} aria-label="삭제">
          ×
        </button>
      </div>
      <button className="habit-trigger-btn" onClick={() => onTrigger(habit.id)} type="button">
        <span>참기</span>
        <span className="habit-trigger-points">
          {inWindow && habit.triggerCountInWindow > 0
            ? `이번 시간 ${habit.triggerCountInWindow}번째 · 다음 +${nextPoints}p`
            : `+${nextPoints}p`}
        </span>
      </button>
    </div>
  );
}
