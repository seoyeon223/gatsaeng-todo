import { RESISTANCE_CONFIG, TODO_BASE_POINTS, type Todo } from '../types';

export default function TodoCard({
  todo,
  onComplete,
  onEdit,
  onDelete,
}: {
  todo: Todo;
  onComplete: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
}) {
  const cfg = RESISTANCE_CONFIG[todo.resistance];

  const handleDelete = () => {
    if (window.confirm(`'${todo.title}'을(를) 삭제할까요?`)) {
      onDelete(todo.id);
    }
  };

  return (
    <div className="todo-card" style={{ '--grade-color': cfg.color, '--grade-glow': cfg.glow } as React.CSSProperties}>
      <button className="todo-check" onClick={() => onComplete(todo.id)} aria-label="완료">
        <span className="todo-check-ring" />
      </button>
      <button className="todo-body" onClick={() => onEdit(todo)} type="button">
        <span className="todo-grade-badge">{cfg.label}</span>
        <span className="todo-title">{todo.title}</span>
      </button>
      <div className="todo-points">+{TODO_BASE_POINTS[todo.resistance]}p</div>
      <button className="todo-delete" onClick={handleDelete} aria-label="삭제">
        ×
      </button>
    </div>
  );
}
