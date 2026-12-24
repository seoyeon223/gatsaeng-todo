import { useState } from 'react';
import type { PointEvent, Resistance, Todo } from '../types';
import AddTodoForm from './AddTodoForm';
import TodoCard from './TodoCard';

function isToday(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export default function HomeTab({
  todos,
  events,
  totalPoints,
  onAdd,
  onEdit,
  onComplete,
  onDelete,
}: {
  todos: Todo[];
  events: PointEvent[];
  totalPoints: number;
  onAdd: (title: string, resistance: Resistance) => void;
  onEdit: (id: string, title: string, resistance: Resistance) => void;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const active = todos.filter((t) => !t.completedAt);
  const todayPoints = events.filter((e) => isToday(e.createdAt)).reduce((sum, e) => sum + e.points, 0);

  return (
    <div className="tab-panel">
      <div className="points-header">
        <div className="points-header-row">
          <div>
            <div className="points-header-label">오늘 획득</div>
            <div className="points-header-value">{todayPoints}p</div>
          </div>
          <div className="points-header-total">
            <div className="points-header-label">누적</div>
            <div className="points-header-value points-header-value-sm">{totalPoints}p</div>
          </div>
        </div>
      </div>

      <div className="todo-list">
        {active.length === 0 && (
          <div className="empty-state">
            오늘 할 일이 없어요.
            <br />
            아래 버튼으로 하나 추가해보세요.
          </div>
        )}
        {active.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            onComplete={onComplete}
            onEdit={setEditingTodo}
            onDelete={onDelete}
          />
        ))}
      </div>

      <button className="fab" onClick={() => setShowAdd(true)}>
        + 할 일 추가
      </button>

      {(showAdd || editingTodo) && (
        <AddTodoForm
          todo={editingTodo ?? undefined}
          onAdd={onAdd}
          onEdit={onEdit}
          onClose={() => {
            setShowAdd(false);
            setEditingTodo(null);
          }}
        />
      )}
    </div>
  );
}
